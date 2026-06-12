/**
 * Minimal injectable command runner used by doctor preflight checks
 * (STEP-01-03).
 *
 * Safety contract: commands are argument arrays only — nothing is ever
 * passed through a shell, so user/PR-controlled values cannot be
 * interpolated. The full GhCli wrapper (STEP-01-04) may absorb this module.
 */
import { Effect } from "effect"

export interface CommandResult {
  readonly exitCode: number
  readonly stdout: string
  readonly stderr: string
}

/** Runs an argv array (no shell). Never fails; missing binaries become exit 127. */
export type CommandRunner = (
  argv: readonly [string, ...Array<string>]
) => Effect.Effect<CommandResult>

const decoder = new TextDecoder()

export const bunCommandRunner: CommandRunner = (argv) =>
  Effect.sync(() => {
    try {
      const proc = Bun.spawnSync({
        cmd: [...argv],
        stdin: "ignore",
        stdout: "pipe",
        stderr: "pipe"
      })
      return {
        exitCode: proc.exitCode ?? 1,
        stdout: decoder.decode(proc.stdout).trim(),
        stderr: decoder.decode(proc.stderr).trim()
      }
    } catch {
      // Bun.spawnSync throws when the executable does not exist.
      return {
        exitCode: 127,
        stdout: "",
        stderr: `command not found: ${argv[0]}`
      }
    }
  })
