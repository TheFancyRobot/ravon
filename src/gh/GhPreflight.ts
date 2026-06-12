/**
 * Read-only GitHub CLI preflight checks (STEP-01-03).
 *
 * Inspect-only: verifies that `gh` is installed, authenticated, and can
 * resolve the current repository. Never posts to GitHub or mutates anything.
 */
import { Effect } from "effect"
import type { CommandRunner } from "../proc/CommandRunner.ts"

export interface PreflightResult {
  readonly ok: boolean
  readonly detail: string
}

const firstLine = (text: string): string => text.split("\n", 1)[0] ?? ""

/** `gh --version` — is the GitHub CLI installed? */
export const checkGhInstalled = (run: CommandRunner): Effect.Effect<PreflightResult> =>
  run(["gh", "--version"]).pipe(
    Effect.map((result) =>
      result.exitCode === 0
        ? { ok: true, detail: firstLine(result.stdout) || "gh is installed." }
        : {
            ok: false,
            detail: "GitHub CLI (gh) is not installed. Install it from https://cli.github.com/."
          }
    )
  )

/** `gh auth status` — is the GitHub CLI authenticated? */
export const checkGhAuth = (run: CommandRunner): Effect.Effect<PreflightResult> =>
  run(["gh", "auth", "status"]).pipe(
    Effect.map((result) =>
      result.exitCode === 0
        ? { ok: true, detail: "gh is authenticated." }
        : {
            ok: false,
            detail: "gh is not authenticated. Run `gh auth login` to authenticate."
          }
    )
  )

/** `gh repo view` — can gh resolve the current repository? */
export const checkGhRepoView = (run: CommandRunner): Effect.Effect<PreflightResult> =>
  run(["gh", "repo", "view", "--json", "nameWithOwner", "--jq", ".nameWithOwner"]).pipe(
    Effect.map((result) =>
      result.exitCode === 0 && result.stdout.length > 0
        ? { ok: true, detail: `Repository resolved: ${firstLine(result.stdout)}.` }
        : {
            ok: false,
            detail:
              "gh could not resolve this repository. Check that the repo has a GitHub remote and gh has access."
          }
    )
  )
