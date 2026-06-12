/**
 * `ravon <pr>` command handler.
 *
 * STEP-01-02 scope: routing and output-contract plumbing only. GitHub
 * fetching arrives with the Phase 02 services, so this handler reports a
 * structured "not implemented" result while preserving the contract that
 * machine-readable stdout stays JSON-only (diagnostics on stderr).
 */
import { Effect } from "effect"
import type { OutputMode } from "../args.ts"
import type { CommandOutput } from "./output.ts"

export interface ReviewPrInput {
  readonly prNumber: number
  readonly mode: OutputMode
  readonly dump: boolean
}

export const reviewPr = (input: ReviewPrInput): Effect.Effect<CommandOutput> =>
  Effect.sync(() => {
    const { prNumber, mode, dump } = input

    if (mode === "json") {
      return {
        stdout: JSON.stringify({
          command: "review-pr",
          prNumber,
          dump,
          status: "not_implemented",
          reason: "PR fetching and review arrive in Phase 02."
        }),
        stderr: null,
        exitCode: 0
      }
    }

    if (mode === "markdown") {
      return {
        stdout: [
          `# Ravon review for PR #${prNumber}`,
          "",
          "Review is not implemented yet; PR fetching arrives in Phase 02."
        ].join("\n"),
        stderr: null,
        exitCode: 0
      }
    }

    return {
      stdout: null,
      stderr: `ravon: review of PR #${prNumber} is not implemented yet (PR fetching arrives in Phase 02).${
        dump ? " --dump will persist raw inputs under .ravon/ once fetching exists." : ""
      }`,
      exitCode: 0
    }
  })
