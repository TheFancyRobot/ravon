import { describe, expect, test } from "bun:test"
import { Effect, Exit } from "effect"
import prView42 from "../fixtures/gh/pr-view-42.json"
import { makeGhCli } from "../../src/gh/GhCli.ts"
import {
  InvalidPrNumberError,
  PR_VIEW_FIELDS,
  PrFetchError,
  PrPayloadError,
  makeGhPrService
} from "../../src/gh/GhPrService.ts"
import type { CommandOptions, CommandResult, CommandRunner } from "../../src/proc/CommandRunner.ts"

interface RecordedCall {
  readonly argv: ReadonlyArray<string>
  readonly options: CommandOptions | undefined
}

/** Mock runner that returns a scripted result and records every call. */
const scriptedRunner = (
  result: CommandResult
): { calls: Array<RecordedCall>; run: CommandRunner } => {
  const calls: Array<RecordedCall> = []
  const run: CommandRunner = (argv, options) => {
    calls.push({ argv, options })
    return Effect.succeed(result)
  }
  return { calls, run }
}

const ghOk = (stdout: string): CommandResult => ({ exitCode: 0, stdout, stderr: "" })

const makeService = (result: CommandResult) => {
  const { calls, run } = scriptedRunner(result)
  return { calls, service: makeGhPrService(makeGhCli(run)) }
}

const failureOf = <A, E>(exit: Exit.Exit<A, E>): E => {
  if (Exit.isFailure(exit) && exit.cause._tag === "Fail") return exit.cause.error
  throw new Error("expected a typed failure")
}

describe("GhPrService.fetchPrMetadata", () => {
  test("maps the full gh pr view fixture to typed metadata and preserves the raw payload", () => {
    const { calls, service } = makeService(ghOk(JSON.stringify(prView42)))
    const result = Effect.runSync(service.fetchPrMetadata(42))
    expect(result.metadata).toEqual({
      number: 42,
      title: "Add login form validation",
      url: "https://github.com/acme/ravon/pull/42",
      state: "OPEN",
      baseRefName: "main",
      headRefName: "feature/login-form",
      author: "octocat",
      isDraft: false,
      additions: 120,
      deletions: 34,
      changedFiles: 5,
      createdAt: "2026-06-01T12:34:56Z",
      updatedAt: "2026-06-10T08:00:00Z"
    })
    // Raw payload preserved verbatim for cache/dump mode.
    expect(result.raw).toEqual(prView42)
    // Argument arrays only, with the exact spec field list.
    expect(calls).toHaveLength(1)
    expect(calls[0]?.argv).toEqual([
      "gh",
      "pr",
      "view",
      "42",
      "--json",
      PR_VIEW_FIELDS.join(",")
    ])
  })

  test("requests every spec field: number, title, url, state, refs, author, draft, counts, timestamps", () => {
    expect([...PR_VIEW_FIELDS]).toEqual([
      "number",
      "title",
      "url",
      "state",
      "baseRefName",
      "headRefName",
      "author",
      "isDraft",
      "additions",
      "deletions",
      "changedFiles",
      "createdAt",
      "updatedAt"
    ])
  })

  test.each([0, -7, 3.5, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects invalid PR number %p without calling gh",
    (input) => {
      const { calls, service } = makeService(ghOk("{}"))
      const error = failureOf(Effect.runSyncExit(service.fetchPrMetadata(input as number)))
      expect(error).toBeInstanceOf(InvalidPrNumberError)
      expect(error.message).toContain("positive integer")
      expect(calls).toHaveLength(0)
    }
  )

  test("wraps gh failures (e.g. PR not found) in PrFetchError including the PR number", () => {
    const { service } = makeService({
      exitCode: 1,
      stdout: "",
      stderr: "GraphQL: Could not resolve to a PullRequest with the number of 9999."
    })
    const error = failureOf(Effect.runSyncExit(service.fetchPrMetadata(9999)))
    expect(error).toBeInstanceOf(PrFetchError)
    expect(error.message).toContain("PR #9999")
    expect(error.message).toContain("gh auth status")
    expect((error as PrFetchError).cause._tag).toBe("GhCommandError")
  })

  test("wraps malformed JSON stdout in PrFetchError with a GhJsonParseError cause", () => {
    const { service } = makeService(ghOk("not-json{{"))
    const error = failureOf(Effect.runSyncExit(service.fetchPrMetadata(42)))
    expect(error).toBeInstanceOf(PrFetchError)
    expect((error as PrFetchError).cause._tag).toBe("GhJsonParseError")
  })

  test("fails with PrPayloadError when JSON parses but required fields are missing", () => {
    const { service } = makeService(ghOk(JSON.stringify({ number: 42, title: "no other fields" })))
    const error = failureOf(Effect.runSyncExit(service.fetchPrMetadata(42)))
    expect(error).toBeInstanceOf(PrPayloadError)
    expect(error.message).toContain("PR #42")
    expect(error.message).toContain("unexpected payload shape")
  })

  test("handles null author and missing timestamps defensively", () => {
    const { service } = makeService(
      ghOk(
        JSON.stringify({
          number: 7,
          title: "Ghost PR",
          url: "https://github.com/acme/ravon/pull/7",
          state: "MERGED",
          baseRefName: "main",
          headRefName: "fix/old-branch",
          author: null,
          isDraft: true,
          additions: 0,
          deletions: 0,
          changedFiles: 0
        })
      )
    )
    const result = Effect.runSync(service.fetchPrMetadata(7))
    expect(result.metadata.author).toBeNull()
    expect(result.metadata.createdAt).toBeNull()
    expect(result.metadata.updatedAt).toBeNull()
    expect(result.metadata.isDraft).toBe(true)
    expect(result.metadata.changedFiles).toBe(0)
  })

  test("tolerates extra fields gh may add to the payload", () => {
    const { service } = makeService(
      ghOk(JSON.stringify({ ...prView42, futureField: { nested: true } }))
    )
    const result = Effect.runSync(service.fetchPrMetadata(42))
    expect(result.metadata.number).toBe(42)
  })

  test("forwards cwd to the gh call", () => {
    const { calls, service } = makeService(ghOk(JSON.stringify(prView42)))
    Effect.runSync(service.fetchPrMetadata(42, { cwd: "/tmp/elsewhere" }))
    expect(calls[0]?.options?.cwd).toBe("/tmp/elsewhere")
  })
})
