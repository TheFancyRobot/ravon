import { describe, expect, test } from "bun:test"
import { Effect } from "effect"
import { doctor, runDoctorChecks, type DoctorCheck } from "../../src/cli/commands/doctor.ts"
import type { CommandResult, CommandRunner } from "../../src/proc/CommandRunner.ts"

const ok = (stdout = ""): CommandResult => ({ exitCode: 0, stdout, stderr: "" })
const fail = (exitCode: number, stderr = ""): CommandResult => ({ exitCode, stdout: "", stderr: "" + stderr })
const notFound: CommandResult = { exitCode: 127, stdout: "", stderr: "command not found: gh" }

/** Mock runner keyed by the joined argv prefix. */
const mockRunner =
  (responses: Record<string, CommandResult>): CommandRunner =>
  (argv) => {
    const key = argv.join(" ")
    const match = Object.keys(responses).find((prefix) => key.startsWith(prefix))
    if (match === undefined) throw new Error(`unexpected command: ${key}`)
    return Effect.succeed(responses[match] as CommandResult)
  }

const healthy = {
  "git rev-parse": ok("true"),
  "gh --version": ok("gh version 2.50.0 (2026-01-01)"),
  "gh auth status": ok("Logged in to github.com"),
  "gh repo view": ok("acme/ravon")
}

const byId = (checks: ReadonlyArray<DoctorCheck>, id: string): DoctorCheck => {
  const check = checks.find((c) => c.id === id)
  if (check === undefined) throw new Error(`missing check: ${id}`)
  return check
}

describe("runDoctorChecks", () => {
  test("all checks pass in a healthy environment", () => {
    const checks = Effect.runSync(runDoctorChecks(mockRunner(healthy)))
    expect(byId(checks, "bun").status).toBe("pass")
    expect(byId(checks, "git-repo").status).toBe("pass")
    expect(byId(checks, "gh-installed").status).toBe("pass")
    expect(byId(checks, "gh-installed").detail).toContain("gh version 2.50.0")
    expect(byId(checks, "gh-auth").status).toBe("pass")
    expect(byId(checks, "gh-repo").status).toBe("pass")
    expect(byId(checks, "gh-repo").detail).toContain("acme/ravon")
    expect(byId(checks, "provider-config").status).toBe("skip")
  })

  test("missing gh fails install check and skips auth/repo checks", () => {
    const checks = Effect.runSync(
      runDoctorChecks(
        mockRunner({
          "git rev-parse": ok("true"),
          "gh --version": notFound,
          "gh auth status": notFound,
          "gh repo view": notFound
        })
      )
    )
    expect(byId(checks, "gh-installed").status).toBe("fail")
    expect(byId(checks, "gh-installed").detail).toContain("not installed")
    expect(byId(checks, "gh-auth").status).toBe("skip")
    expect(byId(checks, "gh-repo").status).toBe("skip")
  })

  test("unauthenticated gh fails auth check and skips repo check", () => {
    const checks = Effect.runSync(
      runDoctorChecks(
        mockRunner({
          ...healthy,
          "gh auth status": fail(1, "You are not logged into any GitHub hosts.")
        })
      )
    )
    expect(byId(checks, "gh-auth").status).toBe("fail")
    expect(byId(checks, "gh-auth").detail).toContain("gh auth login")
    expect(byId(checks, "gh-repo").status).toBe("skip")
  })

  test("outside a git repository fails git check and skips repo resolution", () => {
    const checks = Effect.runSync(
      runDoctorChecks(
        mockRunner({
          ...healthy,
          "git rev-parse": fail(128, "fatal: not a git repository")
        })
      )
    )
    expect(byId(checks, "git-repo").status).toBe("fail")
    expect(byId(checks, "git-repo").detail).toContain("Not inside a git repository")
    expect(byId(checks, "gh-repo").status).toBe("skip")
  })
})

describe("doctor command output", () => {
  test("--json emits JSON-only stdout and exit 0 when healthy", () => {
    const output = Effect.runSync(doctor({ json: true, runner: mockRunner(healthy) }))
    expect(output.exitCode).toBe(0)
    expect(output.stderr).toBeNull()
    const parsed = JSON.parse(output.stdout ?? "")
    expect(parsed.command).toBe("doctor")
    expect(parsed.status).toBe("ok")
    expect(parsed.checks).toHaveLength(6)
  })

  test("--json keeps stdout JSON-only and exits 1 on failures", () => {
    const output = Effect.runSync(
      doctor({
        json: true,
        runner: mockRunner({ ...healthy, "gh --version": notFound })
      })
    )
    expect(output.exitCode).toBe(1)
    expect(output.stderr).toBeNull()
    const parsed = JSON.parse(output.stdout ?? "")
    expect(parsed.status).toBe("issues")
  })

  test("terminal mode keeps stdout empty with diagnostics on stderr", () => {
    const output = Effect.runSync(doctor({ json: false, runner: mockRunner(healthy) }))
    expect(output.exitCode).toBe(0)
    expect(output.stdout).toBeNull()
    expect(output.stderr).toContain("all checks passed")
  })

  test("terminal mode reports failures and exits 1", () => {
    const output = Effect.runSync(
      doctor({
        json: false,
        runner: mockRunner({ ...healthy, "git rev-parse": fail(128) })
      })
    )
    expect(output.exitCode).toBe(1)
    expect(output.stderr).toContain("1 check failed")
    expect(output.stderr).toContain("FAIL")
  })
})
