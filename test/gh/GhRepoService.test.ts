import { describe, expect, test } from "bun:test"
import { Effect, Exit } from "effect"
import { makeGhCli } from "../../src/gh/GhCli.ts"
import {
  NotGitRepositoryError,
  RepoPayloadError,
  RepoResolveError,
  makeGhRepoService
} from "../../src/gh/GhRepoService.ts"
import type { CommandOptions, CommandResult, CommandRunner } from "../../src/proc/CommandRunner.ts"

interface RecordedCall {
  readonly argv: ReadonlyArray<string>
  readonly options: CommandOptions | undefined
}

/**
 * Mock runner that dispatches on argv[0] ("git" vs "gh") and records calls.
 */
const scriptedRunner = (results: {
  readonly git: CommandResult
  readonly gh?: CommandResult
}): { calls: Array<RecordedCall>; run: CommandRunner } => {
  const calls: Array<RecordedCall> = []
  const run: CommandRunner = (argv, options) => {
    calls.push({ argv, options })
    if (argv[0] === "git") return Effect.succeed(results.git)
    return Effect.succeed(results.gh ?? { exitCode: 1, stdout: "", stderr: "unexpected gh call" })
  }
  return { calls, run }
}

const gitOk: CommandResult = { exitCode: 0, stdout: "true", stderr: "" }
const ghOk = (stdout: string): CommandResult => ({ exitCode: 0, stdout, stderr: "" })

const makeService = (results: Parameters<typeof scriptedRunner>[0]) => {
  const { calls, run } = scriptedRunner(results)
  return { calls, service: makeGhRepoService(run, makeGhCli(run)) }
}

const failureOf = <A, E>(exit: Exit.Exit<A, E>): E => {
  if (Exit.isFailure(exit) && exit.cause._tag === "Fail") return exit.cause.error
  throw new Error("expected a typed failure")
}

describe("GhRepoService.resolveRepo", () => {
  test("resolves owner/name/url from a valid gh payload", () => {
    const { calls, service } = makeService({
      git: gitOk,
      gh: ghOk(
        JSON.stringify({
          owner: { id: "O_123", login: "acme" },
          name: "ravon",
          url: "https://github.com/acme/ravon"
        })
      )
    })
    const repo = Effect.runSync(service.resolveRepo())
    expect(repo).toEqual({ owner: "acme", name: "ravon", url: "https://github.com/acme/ravon" })
    // git check first, then gh repo view with argument arrays only.
    expect(calls[0]?.argv).toEqual(["git", "rev-parse", "--is-inside-work-tree"])
    expect(calls[1]?.argv).toEqual(["gh", "repo", "view", "--json", "owner,name,url"])
  })

  test("supports GitHub Enterprise URLs without normalizing the host away", () => {
    const { service } = makeService({
      git: gitOk,
      gh: ghOk(
        JSON.stringify({
          owner: { login: "platform-team" },
          name: "internal-svc",
          url: "https://github.example-corp.internal/platform-team/internal-svc"
        })
      )
    })
    const repo = Effect.runSync(service.resolveRepo())
    expect(repo.url).toBe("https://github.example-corp.internal/platform-team/internal-svc")
    expect(repo.owner).toBe("platform-team")
  })

  test("fails with NotGitRepositoryError outside a git work tree and never calls gh", () => {
    const { calls, service } = makeService({
      git: { exitCode: 128, stdout: "", stderr: "fatal: not a git repository" }
    })
    const exit = Effect.runSyncExit(service.resolveRepo())
    const error = failureOf(exit)
    expect(error).toBeInstanceOf(NotGitRepositoryError)
    expect(error.message).toContain("Not inside a git repository")
    expect(calls).toHaveLength(1)
    expect(calls[0]?.argv[0]).toBe("git")
  })

  test("fails with NotGitRepositoryError when git itself is missing", () => {
    const { service } = makeService({
      git: { exitCode: 127, stdout: "", stderr: "command not found: git" }
    })
    const error = failureOf(Effect.runSyncExit(service.resolveRepo()))
    expect(error).toBeInstanceOf(NotGitRepositoryError)
    expect(error.message).toContain("git is not installed")
  })

  test("wraps gh failures (e.g. non-GitHub remotes) in RepoResolveError with guidance", () => {
    const { service } = makeService({
      git: gitOk,
      gh: {
        exitCode: 1,
        stdout: "",
        stderr:
          "none of the git remotes configured for this repository point to a known GitHub host"
      }
    })
    const error = failureOf(Effect.runSyncExit(service.resolveRepo()))
    expect(error).toBeInstanceOf(RepoResolveError)
    expect(error.message).toContain("Non-GitHub remotes")
    expect(error.message).toContain("known GitHub host")
  })

  test("fails with RepoResolveError when gh stdout is not valid JSON", () => {
    const { service } = makeService({ git: gitOk, gh: ghOk("not-json{{") })
    const error = failureOf(Effect.runSyncExit(service.resolveRepo()))
    expect(error).toBeInstanceOf(RepoResolveError)
    expect((error as RepoResolveError).cause._tag).toBe("GhJsonParseError")
  })

  test("fails with RepoPayloadError when JSON parses but the shape is wrong", () => {
    const { service } = makeService({
      git: gitOk,
      // SSH-remote style misuse: a bare nameWithOwner string instead of the object shape.
      gh: ghOk(JSON.stringify({ nameWithOwner: "git@github.com:acme/ravon.git" }))
    })
    const error = failureOf(Effect.runSyncExit(service.resolveRepo()))
    expect(error).toBeInstanceOf(RepoPayloadError)
    expect(error.message).toContain("unexpected payload shape")
  })

  test("forwards cwd to both the git check and the gh call", () => {
    const { calls, service } = makeService({
      git: gitOk,
      gh: ghOk(
        JSON.stringify({ owner: { login: "acme" }, name: "ravon", url: "https://github.com/acme/ravon" })
      )
    })
    Effect.runSync(service.resolveRepo({ cwd: "/tmp/elsewhere" }))
    expect(calls[0]?.options?.cwd).toBe("/tmp/elsewhere")
    expect(calls[1]?.options?.cwd).toBe("/tmp/elsewhere")
  })
})
