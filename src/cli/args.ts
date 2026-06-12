/**
 * Argv parsing for the Ravon CLI.
 *
 * Pure parsing only: no GitHub access, no filesystem access. CLI inputs are
 * untrusted, so PR numbers are validated strictly and unknown flags are
 * rejected with actionable errors.
 */
import { Data, Effect } from "effect"

export const CLI_NAME = "ravon"

/** Output mode for the review command. */
export type OutputMode = "terminal" | "json" | "markdown"

export type ParsedCommand =
  | { readonly _tag: "Help" }
  | { readonly _tag: "Doctor"; readonly json: boolean }
  | {
      readonly _tag: "ReviewPr"
      readonly prNumber: number
      readonly mode: OutputMode
      readonly dump: boolean
    }

/** Raised when argv cannot be parsed into a command. */
export class CliArgsError extends Data.TaggedError("CliArgsError")<{
  readonly message: string
}> {}

export const USAGE = `Usage: ${CLI_NAME} <command>

Commands:
  ${CLI_NAME} <pr-number> [--json | --markdown] [--dump]
                         Review a pull request by number (fetching arrives in Phase 02)
  ${CLI_NAME} doctor [--json]
                         Check local environment readiness (checks arrive in STEP-01-03)

Flags:
  --json                 Machine-readable output: stdout is JSON only
  --markdown             Markdown report on stdout (review command only)
  --dump                 Persist raw inputs under .ravon/ (takes effect in Phase 02)
  -h, --help             Show this help`

const fail = (message: string) => Effect.fail(new CliArgsError({ message }))

const isFlag = (arg: string) => arg.startsWith("-")

const PR_NUMBER_PATTERN = /^[1-9]\d{0,9}$/

/**
 * Parse process argv (already stripped of the runtime and script entries)
 * into a routed command.
 */
export const parseArgs = (
  argv: ReadonlyArray<string>
): Effect.Effect<ParsedCommand, CliArgsError> => {
  if (argv.some((arg) => arg === "--help" || arg === "-h" || arg === "help")) {
    return Effect.succeed({ _tag: "Help" })
  }

  const positionals = argv.filter((arg) => !isFlag(arg))
  const flags = argv.filter(isFlag)

  const known = new Set(["--json", "--markdown", "--dump"])
  const unknown = flags.find((flag) => !known.has(flag))
  if (unknown !== undefined) {
    if (/^-\d/.test(unknown)) {
      return fail(
        `Invalid PR number: "${unknown}". Expected a positive integer, e.g. \`${CLI_NAME} 123\`.`
      )
    }
    return fail(`Unknown flag: ${unknown}. Run \`${CLI_NAME} --help\` for usage.`)
  }

  const json = flags.includes("--json")
  const markdown = flags.includes("--markdown")
  const dump = flags.includes("--dump")

  if (positionals.length === 0) {
    return fail(`Missing command. Run \`${CLI_NAME} --help\` for usage.`)
  }
  if (positionals.length > 1) {
    return fail(
      `Unexpected extra argument: ${positionals[1]}. Run \`${CLI_NAME} --help\` for usage.`
    )
  }

  const command = positionals[0]!

  if (command === "doctor") {
    if (markdown || dump) {
      return fail(`\`${CLI_NAME} doctor\` only supports --json.`)
    }
    return Effect.succeed({ _tag: "Doctor", json })
  }

  if (!PR_NUMBER_PATTERN.test(command)) {
    return fail(
      `Invalid PR number: "${command}". Expected a positive integer, e.g. \`${CLI_NAME} 123\`.`
    )
  }
  if (json && markdown) {
    return fail("--json and --markdown are mutually exclusive.")
  }

  return Effect.succeed({
    _tag: "ReviewPr",
    prNumber: Number.parseInt(command, 10),
    mode: json ? "json" : markdown ? "markdown" : "terminal",
    dump
  })
}
