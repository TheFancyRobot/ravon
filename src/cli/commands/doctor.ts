/**
 * `ravon doctor` command handler.
 *
 * STEP-01-02 scope: routing and output-contract plumbing only. The real
 * preflight checks (gh installed, gh authenticated, inside a git repo)
 * arrive in STEP-01-03.
 */
import { Effect } from "effect"
import type { CommandOutput } from "./output.ts"

export interface DoctorInput {
  readonly json: boolean
}

export const doctor = (input: DoctorInput): Effect.Effect<CommandOutput> =>
  Effect.sync(() => {
    if (input.json) {
      return {
        stdout: JSON.stringify({
          command: "doctor",
          status: "not_implemented",
          checks: [],
          reason: "Preflight checks arrive in STEP-01-03."
        }),
        stderr: null,
        exitCode: 0
      }
    }

    return {
      stdout: null,
      stderr: "ravon doctor: preflight checks are not implemented yet (they arrive in STEP-01-03).",
      exitCode: 0
    }
  })
