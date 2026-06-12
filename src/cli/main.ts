/**
 * Ravon CLI entry point.
 *
 * Placeholder scaffold for STEP-01-01: exposes an importable Effect program
 * so tests can exercise the entry point without spawning a process.
 * Command parsing and routing arrive in STEP-01-02.
 *
 * Output contract: machine-readable output (e.g. `--json`) must keep stdout
 * JSON-only; all diagnostics go to stderr.
 */
import { Effect } from "effect"

export const CLI_NAME = "ravon"

/**
 * Placeholder CLI program. Succeeds with the CLI name and writes a
 * diagnostic line to stderr only, keeping stdout clean.
 */
export const program: Effect.Effect<string> = Effect.sync(() => {
  console.error(`${CLI_NAME}: CLI scaffold placeholder (commands arrive in a later step)`)
  return CLI_NAME
})

if (import.meta.main) {
  Effect.runSync(program)
}
