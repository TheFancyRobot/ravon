/**
 * `ravon doctor` command handler (STEP-01-03).
 *
 * Runs read-only preflight checks: Bun runtime, git repository presence,
 * gh installed, gh authenticated, gh repo resolution, and a provider-config
 * placeholder. Inspect-only — never mutates the repo or posts to GitHub.
 *
 * Output contract: `--json` keeps stdout JSON-only; terminal mode writes
 * human-readable diagnostics to stderr. Exit code 1 when any check fails.
 */
import { existsSync } from "node:fs"
import { Effect } from "effect"
import { checkGhAuth, checkGhInstalled, checkGhRepoView } from "../../gh/GhPreflight.ts"
import { checkGitRepo } from "../../git/GitService.ts"
import { bunCommandRunner, type CommandRunner } from "../../proc/CommandRunner.ts"
import type { CommandOutput } from "./output.ts"

export type DoctorCheckStatus = "pass" | "fail" | "skip"

export interface DoctorCheck {
  readonly id: string
  readonly label: string
  readonly status: DoctorCheckStatus
  readonly detail: string
}

export interface DoctorInput {
  readonly json: boolean
  /** Injectable for tests; defaults to the real Bun subprocess runner. */
  readonly runner?: CommandRunner | undefined
}

const checkBunRuntime = (): DoctorCheck =>
  typeof Bun !== "undefined"
    ? {
        id: "bun",
        label: "Bun runtime",
        status: "pass",
        detail: `Bun ${Bun.version} detected.`
      }
    : {
        id: "bun",
        label: "Bun runtime",
        status: "fail",
        detail: "Not running under Bun. Run ravon with `bun run`."
      }

const checkProviderConfig = (): DoctorCheck => ({
  id: "provider-config",
  label: "Provider config",
  status: "skip",
  detail: existsSync(".ravon.yml")
    ? "Found .ravon.yml; provider config loading arrives in a later phase."
    : "No .ravon.yml found; provider config is not required yet."
})

const skipped = (id: string, label: string, reason: string): DoctorCheck => ({
  id,
  label,
  status: "skip",
  detail: reason
})

/** Run all doctor checks in order with skip semantics for dependent checks. */
export const runDoctorChecks = (
  run: CommandRunner
): Effect.Effect<ReadonlyArray<DoctorCheck>> =>
  Effect.gen(function* () {
    const bun = checkBunRuntime()

    const git = yield* checkGitRepo(run)
    const gitCheck: DoctorCheck = {
      id: "git-repo",
      label: "Git repository",
      status: git.ok ? "pass" : "fail",
      detail: git.detail
    }

    const ghInstalled = yield* checkGhInstalled(run)
    const ghInstalledCheck: DoctorCheck = {
      id: "gh-installed",
      label: "GitHub CLI installed",
      status: ghInstalled.ok ? "pass" : "fail",
      detail: ghInstalled.detail
    }

    const ghAuthCheck: DoctorCheck = ghInstalled.ok
      ? yield* checkGhAuth(run).pipe(
          Effect.map(
            (auth): DoctorCheck => ({
              id: "gh-auth",
              label: "GitHub CLI authenticated",
              status: auth.ok ? "pass" : "fail",
              detail: auth.detail
            })
          )
        )
      : skipped("gh-auth", "GitHub CLI authenticated", "Skipped: gh is not installed.")

    const ghRepoCheck: DoctorCheck =
      ghInstalled.ok && ghAuthCheck.status === "pass" && git.ok
        ? yield* checkGhRepoView(run).pipe(
            Effect.map(
              (repo): DoctorCheck => ({
                id: "gh-repo",
                label: "GitHub repository resolved",
                status: repo.ok ? "pass" : "fail",
                detail: repo.detail
              })
            )
          )
        : skipped(
            "gh-repo",
            "GitHub repository resolved",
            "Skipped: requires gh installed, gh authenticated, and a git repository."
          )

    return [bun, gitCheck, ghInstalledCheck, ghAuthCheck, ghRepoCheck, checkProviderConfig()]
  })

const statusMark: Record<DoctorCheckStatus, string> = {
  pass: "ok",
  fail: "FAIL",
  skip: "skip"
}

const renderTerminal = (checks: ReadonlyArray<DoctorCheck>, failed: number): string => {
  const lines = checks.map(
    (check) => `[${statusMark[check.status].padEnd(4)}] ${check.label}: ${check.detail}`
  )
  lines.push(
    failed === 0
      ? "ravon doctor: all checks passed."
      : `ravon doctor: ${failed} check${failed === 1 ? "" : "s"} failed.`
  )
  return lines.join("\n")
}

export const doctor = (input: DoctorInput): Effect.Effect<CommandOutput> =>
  runDoctorChecks(input.runner ?? bunCommandRunner).pipe(
    Effect.map((checks) => {
      const failed = checks.filter((check) => check.status === "fail").length
      const exitCode = failed === 0 ? 0 : 1

      if (input.json) {
        return {
          stdout: JSON.stringify({
            command: "doctor",
            status: failed === 0 ? "ok" : "issues",
            checks
          }),
          stderr: null,
          exitCode
        }
      }

      return {
        stdout: null,
        stderr: renderTerminal(checks, failed),
        exitCode
      }
    })
  )
