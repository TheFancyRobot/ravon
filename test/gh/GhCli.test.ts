import { describe, expect, test } from "bun:test"
import { Effect, Exit } from "effect"
import {
  GhCommandError,
  GhJsonParseError,
  GhNotInstalledError,
  GhTimeoutError,
  makeGhCli
} from "../../src/gh/GhCli.ts"
import type { CommandOptions, CommandResult, CommandRunner } from "../../src/proc/CommandRunner.ts"
import { bunCommandRunner } from "../../src/proc/CommandRunner.ts"

interface RecordedCall {
  readonly argv: ReadonlyArray<string>
  readonly options: CommandOptions | undefined
}

/** Mock runner that records every call and returns a fixed result. */
const recordingRunner = (result: CommandResult): { calls: Array<RecordedCall>; run: CommandRunner } => {
  const calls: Array<RecordedCall> = []
  const run: CommandRunner = (argv, options) => {
    calls.push({ argv, options })
    return Effect.succeed(result)
  }
  return { calls, run }
}

const ok = (stdout: string): CommandResult => ({ exitCode: 0, stdout, stderr: "" })

const failureOf = <A, E>(exit: Exit.Exit<A, E>): E => {
  if (Exit.isFailure(exit) && exit.cause._tag === "Fail") return exit.cause.error
  throw new Error("expected a typed failure")
}

describe("GhCli.text", () => {
  test("returns stdout on success and prepends gh to the argv array", () => {
    const { calls, run } = recordingRunner(ok("acme/ravon"))
    const gh = makeGhCli(run)
    const result = Effect.runSync(gh.text(["repo", "view", "--json", "nameWithOwner"]))
    expect(result).toBe("acme/ravon")
    expect(calls).toHaveLength(1)
    expect(calls[0]?.argv).toEqual(["gh", "repo", "view", "--json", "nameWithOwner"])
  })

  test("passes untrusted values as single argv elements, never a shell string", () => {
    const hostile = `"; rm -rf / #$(whoami)`
    const { calls, run } = recordingRunner(ok(""))
    const gh = makeGhCli(run)
    Effect.runSync(gh.text(["pr", "view", hostile]))
    expect(calls[0]?.argv).toEqual(["gh", "pr", "view", hostile])
    // The hostile payload stays one element; nothing is joined into a string.
    expect(calls[0]?.argv).toHaveLength(3 + 1)
  })

  test("forwards cwd and timeoutMs options to the runner", () => {
    const { calls, run } = recordingRunner(ok(""))
    const gh = makeGhCli(run)
    Effect.runSync(gh.text(["pr", "list"], { cwd: "/tmp/repo", timeoutMs: 5000 }))
    expect(calls[0]?.options).toEqual({ cwd: "/tmp/repo", timeoutMs: 5000 })
  })

  test("nonzero exit becomes a typed GhCommandError with exit code and stderr", () => {
    const { run } = recordingRunner({ exitCode: 4, stdout: "", stderr: "auth required" })
    const gh = makeGhCli(run)
    const error = failureOf(Effect.runSyncExit(gh.text(["auth", "status"])))
    expect(error).toBeInstanceOf(GhCommandError)
    const failed = error as GhCommandError
    expect(failed.exitCode).toBe(4)
    expect(failed.stderr).toBe("auth required")
    expect(failed.message).toContain("gh auth status")
  })

  test("exit 127 becomes a typed GhNotInstalledError", () => {
    const { run } = recordingRunner({ exitCode: 127, stdout: "", stderr: "command not found: gh" })
    const gh = makeGhCli(run)
    const error = failureOf(Effect.runSyncExit(gh.text(["--version"])))
    expect(error).toBeInstanceOf(GhNotInstalledError)
    expect((error as GhNotInstalledError).message).toContain("not installed")
  })

  test("timed-out runs become a typed GhTimeoutError carrying the timeout", () => {
    const { run } = recordingRunner({ exitCode: 1, stdout: "", stderr: "", timedOut: true })
    const gh = makeGhCli(run)
    const error = failureOf(Effect.runSyncExit(gh.text(["pr", "diff"], { timeoutMs: 250 })))
    expect(error).toBeInstanceOf(GhTimeoutError)
    expect((error as GhTimeoutError).timeoutMs).toBe(250)
  })
})

describe("GhCli.json", () => {
  test("parses valid JSON stdout", () => {
    const { run } = recordingRunner(ok(`{"nameWithOwner":"acme/ravon"}`))
    const gh = makeGhCli(run)
    const value = Effect.runSync(gh.json(["repo", "view", "--json", "nameWithOwner"]))
    expect(value).toEqual({ nameWithOwner: "acme/ravon" })
  })

  test("malformed JSON becomes a typed GhJsonParseError with the raw stdout", () => {
    const { run } = recordingRunner(ok("not json {"))
    const gh = makeGhCli(run)
    const error = failureOf(Effect.runSyncExit(gh.json(["pr", "view", "1"])))
    expect(error).toBeInstanceOf(GhJsonParseError)
    expect((error as GhJsonParseError).stdout).toBe("not json {")
  })

  test("propagates command failures without attempting to parse", () => {
    const { run } = recordingRunner({ exitCode: 1, stdout: "partial", stderr: "boom" })
    const gh = makeGhCli(run)
    const error = failureOf(Effect.runSyncExit(gh.json(["pr", "view", "1"])))
    expect(error).toBeInstanceOf(GhCommandError)
  })
})

describe("bunCommandRunner options", () => {
  test("kills the process and reports timedOut when timeoutMs is exceeded", () => {
    const result = Effect.runSync(bunCommandRunner(["sleep", "5"], { timeoutMs: 100 }))
    expect(result.timedOut).toBe(true)
  })

  test("runs the process in the provided cwd", () => {
    const result = Effect.runSync(bunCommandRunner(["pwd"], { cwd: "/tmp" }))
    expect(result.exitCode).toBe(0)
    // macOS resolves /tmp to /private/tmp.
    expect(result.stdout.endsWith("/tmp")).toBe(true)
  })
})
