import { describe, expect, test } from "bun:test"
import { Effect, Exit } from "effect"
import prFiles42 from "../fixtures/gh/pr-files-42.json"
import prView42 from "../fixtures/gh/pr-view-42.json"
import { makeGhCli } from "../../src/gh/GhCli.ts"
import {
  InvalidPrNumberError,
  InvalidRepoIdentityError,
  PR_VIEW_FIELDS,
  PrFetchError,
  PrFilesFetchError,
  PrFilesPayloadError,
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

const acmeRepo = { owner: "acme", name: "ravon" } as const

describe("GhPrService.fetchPrFiles", () => {
  test("flattens a multi-page slurp payload into typed files and preserves the raw pages", () => {
    const { calls, service } = makeService(ghOk(JSON.stringify(prFiles42)))
    const result = Effect.runSync(service.fetchPrFiles(acmeRepo, 42))
    // Pages flattened in API order.
    expect(result.files.map((f) => f.filename)).toEqual([
      "src/login/form.ts",
      "src/login/validate.ts",
      "src/login/new-name.ts",
      "assets/logo.png",
      "docs/removed.md"
    ])
    // Field mapping for a regular modified file.
    expect(result.files[0]).toEqual({
      filename: "src/login/form.ts",
      status: "modified",
      additions: 40,
      deletions: 10,
      changes: 50,
      sha: "aa11bb22cc33dd44ee55ff6600112233445566aa",
      blobUrl: "https://github.com/acme/ravon/blob/abc123/src/login/form.ts",
      rawUrl: "https://github.com/acme/ravon/raw/abc123/src/login/form.ts",
      patch: "@@ -1,4 +1,6 @@\n-old line\n+new line\n+another new line",
      previousFilename: null
    })
    // Renamed file keeps its previous path.
    expect(result.files[2]?.status).toBe("renamed")
    expect(result.files[2]?.previousFilename).toBe("src/login/old-name.ts")
    // Binary file has no patch.
    expect(result.files[3]?.patch).toBeNull()
    // Deleted file with null sha.
    expect(result.files[4]?.status).toBe("removed")
    expect(result.files[4]?.sha).toBeNull()
    // Raw payload preserved verbatim (array of pages) for cache/dump mode.
    expect(result.raw).toEqual(prFiles42)
    // Argument arrays only, exact endpoint + pagination flags.
    expect(calls).toHaveLength(1)
    expect(calls[0]?.argv).toEqual([
      "gh",
      "api",
      "repos/acme/ravon/pulls/42/files",
      "--paginate",
      "--slurp"
    ])
  })

  test("returns an empty file list for a PR with no changed files (single empty page)", () => {
    const { service } = makeService(ghOk(JSON.stringify([[]])))
    const result = Effect.runSync(service.fetchPrFiles(acmeRepo, 7))
    expect(result.files).toEqual([])
    expect(result.raw).toEqual([[]])
  })

  test.each([0, -7, 3.5, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects invalid PR number %p without calling gh",
    (input) => {
      const { calls, service } = makeService(ghOk("[]"))
      const error = failureOf(Effect.runSyncExit(service.fetchPrFiles(acmeRepo, input as number)))
      expect(error).toBeInstanceOf(InvalidPrNumberError)
      expect(calls).toHaveLength(0)
    }
  )

  test.each(["", "a/b", "..", "acme repo", "owner?x=1", "-leading", "$(rm -rf /)"])(
    "rejects unsafe owner %p without calling gh",
    (owner) => {
      const { calls, service } = makeService(ghOk("[]"))
      const error = failureOf(
        Effect.runSyncExit(service.fetchPrFiles({ owner, name: "ravon" }, 42))
      )
      expect(error).toBeInstanceOf(InvalidRepoIdentityError)
      expect((error as InvalidRepoIdentityError).field).toBe("owner")
      expect(calls).toHaveLength(0)
    }
  )

  test.each(["", ".", "..", "name/with/slash", "name?x", "name with space"])(
    "rejects unsafe repo name %p without calling gh",
    (name) => {
      const { calls, service } = makeService(ghOk("[]"))
      const error = failureOf(Effect.runSyncExit(service.fetchPrFiles({ owner: "acme", name }, 42)))
      expect(error).toBeInstanceOf(InvalidRepoIdentityError)
      expect((error as InvalidRepoIdentityError).field).toBe("name")
      expect(calls).toHaveLength(0)
    }
  )

  test("accepts dotted/underscored repo names like .github and my_repo.js", () => {
    const { calls, service } = makeService(ghOk("[[]]"))
    Effect.runSync(service.fetchPrFiles({ owner: "acme", name: ".github" }, 1))
    Effect.runSync(service.fetchPrFiles({ owner: "acme", name: "my_repo.js" }, 1))
    expect(calls[0]?.argv[2]).toBe("repos/acme/.github/pulls/1/files")
    expect(calls[1]?.argv[2]).toBe("repos/acme/my_repo.js/pulls/1/files")
  })

  test("wraps gh nonzero exits (e.g. PR not found) in PrFilesFetchError", () => {
    const { service } = makeService({
      exitCode: 1,
      stdout: "",
      stderr: "gh: Not Found (HTTP 404)"
    })
    const error = failureOf(Effect.runSyncExit(service.fetchPrFiles(acmeRepo, 9999)))
    expect(error).toBeInstanceOf(PrFilesFetchError)
    expect(error.message).toContain("PR #9999")
    expect(error.message).toContain("gh auth status")
    expect((error as PrFilesFetchError).cause._tag).toBe("GhCommandError")
  })

  test("wraps malformed JSON stdout in PrFilesFetchError with a GhJsonParseError cause", () => {
    const { service } = makeService(ghOk("[[}{"))
    const error = failureOf(Effect.runSyncExit(service.fetchPrFiles(acmeRepo, 42)))
    expect(error).toBeInstanceOf(PrFilesFetchError)
    expect((error as PrFilesFetchError).cause._tag).toBe("GhJsonParseError")
  })

  test("fails with PrFilesPayloadError when the payload is not an array of pages", () => {
    const { service } = makeService(ghOk(JSON.stringify({ message: "Not Found" })))
    const error = failureOf(Effect.runSyncExit(service.fetchPrFiles(acmeRepo, 42)))
    expect(error).toBeInstanceOf(PrFilesPayloadError)
    expect(error.message).toContain("PR #42")
  })

  test("fails with PrFilesPayloadError when a file entry misses required fields", () => {
    const { service } = makeService(ghOk(JSON.stringify([[{ filename: "x.ts" }]])))
    const error = failureOf(Effect.runSyncExit(service.fetchPrFiles(acmeRepo, 42)))
    expect(error).toBeInstanceOf(PrFilesPayloadError)
  })

  test("tolerates extra fields gh may add to file entries", () => {
    const page = [{ ...(prFiles42[0]?.[0] ?? {}), future_field: 1 }]
    const { service } = makeService(ghOk(JSON.stringify([page])))
    const result = Effect.runSync(service.fetchPrFiles(acmeRepo, 42))
    expect(result.files[0]?.filename).toBe("src/login/form.ts")
  })

  test("forwards cwd to the gh call", () => {
    const { calls, service } = makeService(ghOk("[[]]"))
    Effect.runSync(service.fetchPrFiles(acmeRepo, 42, { cwd: "/tmp/elsewhere" }))
    expect(calls[0]?.options?.cwd).toBe("/tmp/elsewhere")
  })
})
