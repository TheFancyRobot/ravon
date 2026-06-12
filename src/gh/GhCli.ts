/**
 * Safe `gh` process wrapper (STEP-01-04).
 *
 * Effect service exposing text and JSON calls to the GitHub CLI. All
 * invocations use argument arrays — never shell strings — so untrusted
 * PR/user data can never be interpolated into a command. Read-only by
 * design: this module spawns whatever `gh` arguments callers pass, but
 * Ravon callers must stay within the local-first safety rules (no posting,
 * no checkout, no mutation).
 */
import { Context, Data, Effect, Layer } from "effect"
import type { CommandRunner } from "../proc/CommandRunner.ts"
import { bunCommandRunner } from "../proc/CommandRunner.ts"

/** Options accepted by every GhCli call. */
export interface GhCallOptions {
  /** Working directory for the `gh` process. */
  readonly cwd?: string | undefined
  /** Kill the `gh` process after this many milliseconds. */
  readonly timeoutMs?: number | undefined
}

/** The `gh` binary is not installed (or not on PATH). */
export class GhNotInstalledError extends Data.TaggedError("GhNotInstalledError")<{
  readonly args: ReadonlyArray<string>
}> {
  override get message(): string {
    return "GitHub CLI (gh) is not installed. Install it from https://cli.github.com/."
  }
}

/** `gh` exited with a nonzero status. */
export class GhCommandError extends Data.TaggedError("GhCommandError")<{
  readonly args: ReadonlyArray<string>
  readonly exitCode: number
  readonly stderr: string
}> {
  override get message(): string {
    return `gh ${this.args.join(" ")} failed with exit code ${this.exitCode}: ${this.stderr}`
  }
}

/** `gh` was killed because it exceeded the configured timeout. */
export class GhTimeoutError extends Data.TaggedError("GhTimeoutError")<{
  readonly args: ReadonlyArray<string>
  readonly timeoutMs: number
}> {
  override get message(): string {
    return `gh ${this.args.join(" ")} timed out after ${this.timeoutMs}ms`
  }
}

/** `gh` succeeded but its stdout was not valid JSON. */
export class GhJsonParseError extends Data.TaggedError("GhJsonParseError")<{
  readonly args: ReadonlyArray<string>
  readonly stdout: string
  readonly cause: string
}> {
  override get message(): string {
    return `gh ${this.args.join(" ")} returned malformed JSON: ${this.cause}`
  }
}

export type GhTextError = GhNotInstalledError | GhCommandError | GhTimeoutError
export type GhCliError = GhTextError | GhJsonParseError

export interface GhCliService {
  /** Run `gh <args>` and return trimmed stdout text. */
  readonly text: (
    args: readonly [string, ...Array<string>],
    options?: GhCallOptions
  ) => Effect.Effect<string, GhTextError>
  /** Run `gh <args>` and parse stdout as JSON. */
  readonly json: (
    args: readonly [string, ...Array<string>],
    options?: GhCallOptions
  ) => Effect.Effect<unknown, GhCliError>
}

export class GhCli extends Context.Tag("ravon/GhCli")<GhCli, GhCliService>() {}

/** Build a GhCli service on top of an injectable CommandRunner. */
export const makeGhCli = (run: CommandRunner): GhCliService => {
  const text: GhCliService["text"] = (args, options) =>
    run(["gh", ...args], {
      cwd: options?.cwd,
      timeoutMs: options?.timeoutMs
    }).pipe(
      Effect.flatMap((result): Effect.Effect<string, GhTextError> => {
        if (result.timedOut === true) {
          return Effect.fail(new GhTimeoutError({ args, timeoutMs: options?.timeoutMs ?? 0 }))
        }
        if (result.exitCode === 127) {
          return Effect.fail(new GhNotInstalledError({ args }))
        }
        if (result.exitCode !== 0) {
          return Effect.fail(
            new GhCommandError({ args, exitCode: result.exitCode, stderr: result.stderr })
          )
        }
        return Effect.succeed(result.stdout)
      })
    )

  const json: GhCliService["json"] = (args, options) =>
    text(args, options).pipe(
      Effect.flatMap((stdout) =>
        Effect.try({
          try: (): unknown => JSON.parse(stdout),
          catch: (cause) =>
            new GhJsonParseError({
              args,
              stdout,
              cause: cause instanceof Error ? cause.message : String(cause)
            })
        })
      )
    )

  return { text, json }
}

/** Live layer backed by the real Bun subprocess runner. */
export const GhCliLive: Layer.Layer<GhCli> = Layer.succeed(GhCli, makeGhCli(bunCommandRunner))

/** Test helper: layer backed by an arbitrary (e.g. mocked) runner. */
export const ghCliLayer = (run: CommandRunner): Layer.Layer<GhCli> =>
  Layer.succeed(GhCli, makeGhCli(run))
