/**
 * GitHub repository discovery (STEP-02-01).
 *
 * Verifies the current working directory is inside a git work tree, then
 * resolves the GitHub repository identity (`owner`, `name`, `url`) via
 * `gh repo view --json owner,name,url` through the GhCli service.
 *
 * Read-only by design: no checkout, no remote mutation, no posting. All
 * subprocess calls go through argument arrays; the raw gh payload is
 * schema-validated before any normalization.
 */
import { Context, Data, Effect, Layer, Schema } from "effect"
import type { CommandRunner } from "../proc/CommandRunner.ts"
import { bunCommandRunner } from "../proc/CommandRunner.ts"
import { checkGitRepo } from "../git/GitService.ts"
import type { GhCliError, GhCliService } from "./GhCli.ts"
import { GhCli, makeGhCli } from "./GhCli.ts"

/** Normalized GitHub repository identity used by later fetch steps. */
export interface RepoIdentity {
  /** Repository owner login (user or organization). */
  readonly owner: string
  /** Repository name without the owner prefix. */
  readonly name: string
  /** Canonical web URL of the repository (supports GitHub Enterprise hosts). */
  readonly url: string
}

/** The current working directory is not inside a git work tree. */
export class NotGitRepositoryError extends Data.TaggedError("NotGitRepositoryError")<{
  readonly detail: string
}> {
  override get message(): string {
    return this.detail
  }
}

/** `gh repo view` failed — commonly because no remote points to a GitHub host. */
export class RepoResolveError extends Data.TaggedError("RepoResolveError")<{
  readonly cause: GhCliError
}> {
  override get message(): string {
    return (
      "Could not resolve a GitHub repository from the current directory. " +
      "Ensure a git remote points to a GitHub (or GitHub Enterprise) host that " +
      "`gh auth status` can reach. Non-GitHub remotes (e.g. GitLab, Bitbucket) " +
      `are not supported. Underlying error: ${this.cause.message}`
    )
  }
}

/** `gh repo view` succeeded but returned a payload that fails schema validation. */
export class RepoPayloadError extends Data.TaggedError("RepoPayloadError")<{
  readonly issue: string
}> {
  override get message(): string {
    return `gh repo view returned an unexpected payload shape: ${this.issue}`
  }
}

export type RepoDiscoveryError = NotGitRepositoryError | RepoResolveError | RepoPayloadError

/** Raw shape of `gh repo view --json owner,name,url`. Validate before normalizing. */
const GhRepoViewPayload = Schema.Struct({
  owner: Schema.Struct({ login: Schema.String }),
  name: Schema.String,
  url: Schema.String
})

const decodePayload = Schema.decodeUnknownEither(GhRepoViewPayload)

export interface GhRepoServiceShape {
  /**
   * Verify git repo state, then resolve `{ owner, name, url }` for the
   * GitHub repository associated with `cwd` (or the process cwd).
   */
  readonly resolveRepo: (options?: {
    readonly cwd?: string | undefined
  }) => Effect.Effect<RepoIdentity, RepoDiscoveryError>
}

export class GhRepoService extends Context.Tag("ravon/GhRepoService")<
  GhRepoService,
  GhRepoServiceShape
>() {}

/** Build the repo discovery service from an injectable runner + GhCli. */
export const makeGhRepoService = (run: CommandRunner, gh: GhCliService): GhRepoServiceShape => {
  const resolveRepo: GhRepoServiceShape["resolveRepo"] = (options) =>
    checkGitRepo(run, { cwd: options?.cwd }).pipe(
      Effect.flatMap((check) =>
        check.ok
          ? Effect.void
          : Effect.fail(new NotGitRepositoryError({ detail: check.detail }))
      ),
      Effect.flatMap(() =>
        gh
          .json(["repo", "view", "--json", "owner,name,url"], { cwd: options?.cwd })
          .pipe(Effect.mapError((cause) => new RepoResolveError({ cause })))
      ),
      Effect.flatMap((payload): Effect.Effect<RepoIdentity, RepoPayloadError> => {
        const decoded = decodePayload(payload)
        if (decoded._tag === "Left") {
          return Effect.fail(new RepoPayloadError({ issue: String(decoded.left.message) }))
        }
        return Effect.succeed({
          owner: decoded.right.owner.login,
          name: decoded.right.name,
          url: decoded.right.url
        })
      })
    )

  return { resolveRepo }
}

/** Live layer backed by the real Bun subprocess runner. */
export const GhRepoServiceLive: Layer.Layer<GhRepoService, never, GhCli> = Layer.effect(
  GhRepoService,
  Effect.map(GhCli, (gh) => makeGhRepoService(bunCommandRunner, gh))
)

/** Test helper: build a layer from an arbitrary (e.g. mocked) runner. */
export const ghRepoServiceLayer = (run: CommandRunner): Layer.Layer<GhRepoService> =>
  Layer.succeed(GhRepoService, makeGhRepoService(run, makeGhCli(run)))
