import { describe, expect, test } from "bun:test"
import { Effect } from "effect"
import { USAGE, run, type RunDeps } from "../../src/cli/main.ts"
import type { CommandRunner } from "../../src/proc/CommandRunner.ts"

/** Healthy-environment mock so routing tests do not depend on the host. */
const healthyRunner: CommandRunner = (argv) =>
  Effect.succeed({
    exitCode: 0,
    stdout: argv[0] === "git" ? "true" : "gh-ok",
    stderr: ""
  })

const exec = (argv: ReadonlyArray<string>, deps: RunDeps = { runner: healthyRunner }) =>
  Effect.runSync(run(argv, deps))

describe("run (parse + route)", () => {
  test("--help prints usage on stdout and exits 0", () => {
    const output = exec(["--help"])
    expect(output.exitCode).toBe(0)
    expect(output.stdout).toBe(USAGE)
    expect(output.stderr).toBeNull()
  })

  test("review PR in terminal mode keeps stdout empty, diagnostics on stderr", () => {
    const output = exec(["42"])
    expect(output.exitCode).toBe(0)
    expect(output.stdout).toBeNull()
    expect(output.stderr).toContain("PR #42")
  })

  test("review PR --json emits JSON-only stdout", () => {
    const output = exec(["42", "--json"])
    expect(output.exitCode).toBe(0)
    expect(output.stderr).toBeNull()
    const parsed = JSON.parse(output.stdout ?? "")
    expect(parsed).toMatchObject({
      command: "review-pr",
      prNumber: 42,
      dump: false,
      status: "not_implemented"
    })
  })

  test("review PR --markdown emits a markdown report on stdout", () => {
    const output = exec(["42", "--markdown"])
    expect(output.exitCode).toBe(0)
    expect(output.stdout).toContain("# Ravon review for PR #42")
    expect(output.stderr).toBeNull()
  })

  test("doctor in terminal mode keeps stdout empty, diagnostics on stderr", () => {
    const output = exec(["doctor"])
    expect(output.exitCode).toBe(0)
    expect(output.stdout).toBeNull()
    expect(output.stderr).toContain("doctor")
  })

  test("doctor --json emits JSON-only stdout", () => {
    const output = exec(["doctor", "--json"])
    expect(output.exitCode).toBe(0)
    expect(output.stderr).toBeNull()
    const parsed = JSON.parse(output.stdout ?? "")
    expect(parsed).toMatchObject({ command: "doctor", status: "ok" })
    expect(Array.isArray(parsed.checks)).toBe(true)
  })

  test("invalid PR number exits 1 with actionable stderr and usage", () => {
    const output = exec(["not-a-pr"])
    expect(output.exitCode).toBe(1)
    expect(output.stdout).toBeNull()
    expect(output.stderr).toContain("Invalid PR number")
    expect(output.stderr).toContain("Usage:")
  })

  test("missing command exits 1 with actionable stderr", () => {
    const output = exec([])
    expect(output.exitCode).toBe(1)
    expect(output.stderr).toContain("Missing command")
  })
})
