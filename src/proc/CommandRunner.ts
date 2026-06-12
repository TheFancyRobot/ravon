/**
 * Minimal injectable command runner (introduced in STEP-01-03, extended in
 * STEP-01-04 with cwd/timeout support for the GhCli wrapper).
 *
 * Safety contract: commands are argument arrays only — nothing is ever
 * passed through a shell, so user/PR-controlled values cannot be
 * interpolated.
 */
import { Effect } from "effect"

export interface CommandOptions {
  /** Working directory for the spawned process. */
  readonly cwd?: string | undefined
  /** Kill the process after this many milliseconds; reported as `timedOut`. */
  readonly timeoutMs?: number | undefined
}

export interface CommandResult {
  readonly exitCode: number
  readonly stdout: string
  readonly stderr: string
  /** True when the process was killed because it exceeded `timeoutMs`. */
  readonly timedOut?: boolean
}

/** Runs an argv array (no shell). Never fails; missing binaries become exit 127. */
export type CommandRunner = (
  argv: readonly [string, ...Array<string>],
  options?: CommandOptions
) => Effect.Effect<CommandResult>

const decoder = new TextDecoder()

export const bunCommandRunner: CommandRunner = (argv, options) =>
  Effect.sync(() => {
    try {
      const proc = Bun.spawnSync({
        cmd: [...argv],
        stdin: "ignore",
        stdout: "pipe",
        stderr: "pipe",
        ...(options?.cwd !== undefined ? { cwd: options.cwd } : {}),
        ...(options?.timeoutMs !== undefined ? { timeout: options.timeoutMs } : {})
      })
      if (proc.exitedDueToTimeout === true) {
        return {
          exitCode: 1,
          stdout: decoder.decode(proc.stdout).trim(),
          stderr: decoder.decode(proc.stderr).trim(),
          timedOut: true
        }
      }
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
