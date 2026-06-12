/**
 * Read-only git repository checks (STEP-01-03).
 *
 * Inspect-only: never mutates the working tree, branches, or index.
 */
import { Effect } from "effect"
import type { CommandRunner } from "../proc/CommandRunner.ts"

export interface GitCheckResult {
  readonly ok: boolean
  readonly detail: string
}

/** True when the (optionally given) working directory is inside a git work tree. */
export const checkGitRepo = (
  run: CommandRunner,
  options?: { readonly cwd?: string | undefined }
): Effect.Effect<GitCheckResult> =>
  run(["git", "rev-parse", "--is-inside-work-tree"], { cwd: options?.cwd }).pipe(
    Effect.map((result) => {
      if (result.exitCode === 127) {
        return { ok: false, detail: "git is not installed or not on PATH." }
      }
      if (result.exitCode === 0 && result.stdout === "true") {
        return { ok: true, detail: "Inside a git work tree." }
      }
      return {
        ok: false,
        detail: "Not inside a git repository. Run ravon from within a git work tree."
      }
    })
  )
