/**
 * Ravon CLI entry point: argv parsing and command routing (STEP-01-02).
 *
 * Output contract: machine-readable modes (`--json`) keep stdout JSON-only;
 * all diagnostics go to stderr. Usage errors exit non-zero with actionable
 * stderr messages. No GitHub access happens here yet (Phase 02).
 */
import { Effect } from "effect"
import type { CommandRunner } from "../proc/CommandRunner.ts"
import { CLI_NAME, CliArgsError, USAGE, parseArgs, type ParsedCommand } from "./args.ts"
import { doctor } from "./commands/doctor.ts"
import type { CommandOutput } from "./commands/output.ts"
import { reviewPr } from "./commands/review-pr.ts"

export { CLI_NAME, CliArgsError, USAGE, parseArgs }
export type { CommandOutput, ParsedCommand }

/** Optional dependencies, injectable for tests. */
export interface RunDeps {
  readonly runner?: CommandRunner
}

/** Route a parsed command to its handler. */
export const route = (
  command: ParsedCommand,
  deps: RunDeps = {}
): Effect.Effect<CommandOutput> => {
  switch (command._tag) {
    case "Help":
      return Effect.succeed({ stdout: USAGE, stderr: null, exitCode: 0 })
    case "Doctor":
      return doctor({ json: command.json, runner: deps.runner })
    case "ReviewPr":
      return reviewPr({
        prNumber: command.prNumber,
        mode: command.mode,
        dump: command.dump
      })
  }
}

/**
 * Full CLI program: parse argv, route, and render usage errors to stderr
 * with exit code 1. Never fails; failures become a CommandOutput.
 */
export const run = (
  argv: ReadonlyArray<string>,
  deps: RunDeps = {}
): Effect.Effect<CommandOutput> =>
  parseArgs(argv).pipe(
    Effect.flatMap((command) => route(command, deps)),
    Effect.catchTag("CliArgsError", (error) =>
      Effect.succeed<CommandOutput>({
        stdout: null,
        stderr: `${CLI_NAME}: ${error.message}\n\n${USAGE}`,
        exitCode: 1
      })
    )
  )

if (import.meta.main) {
  const output = Effect.runSync(run(process.argv.slice(2)))
  if (output.stdout !== null) console.log(output.stdout)
  if (output.stderr !== null) console.error(output.stderr)
  process.exitCode = output.exitCode
}
