/**
 * PR metadata fetch via `gh pr view` (STEP-02-02) and changed-file listing
 * via `gh api .../pulls/:pr/files --paginate` (STEP-02-03).
 *
 * Fetches the exact PR field list needed for raw metadata and the future
 * PullRequestSummary: number, title, url, state, base/head refs, author,
 * draft state, additions/deletions/changedFiles, and timestamps where
 * available.
 *
 * Safety properties:
 * - The PR number is untrusted input and is validated to be a positive safe
 *   integer before it is ever placed in an argument array.
 * - All gh calls go through the GhCli service with argument arrays only.
 * - Read-only: no checkout, no posting, no working-tree mutation.
 * - The raw gh payload is preserved verbatim alongside the typed metadata so
 *   later steps (dump mode, deterministic tests) can reuse it.
 */
import { Context, Data, Effect, Layer, Schema } from "effect"
import type { CommandRunner } from "../proc/CommandRunner.ts"
import { bunCommandRunner } from "../proc/CommandRunner.ts"
import type { GhPrFile, GhPrMetadata } from "../domain/types.ts"
import type { GhCliError, GhCliService } from "./GhCli.ts"
import { GhCli, makeGhCli } from "./GhCli.ts"

/** Exact field list requested from `gh pr view --json`. Keep stable for cache/tests. */
export const PR_VIEW_FIELDS = [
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
] as const

/** The provided PR number is not a positive integer. */
export class InvalidPrNumberError extends Data.TaggedError("InvalidPrNumberError")<{
  readonly input: unknown
}> {
  override get message(): string {
    return `Invalid PR number: ${String(this.input)}. Provide a positive integer, e.g. \`ravon 123\`.`
  }
}

/** `gh pr view` failed — PR missing, no access, gh unauthenticated, etc. */
export class PrFetchError extends Data.TaggedError("PrFetchError")<{
  readonly prNumber: number
  readonly cause: GhCliError
}> {
  override get message(): string {
    return (
      `Could not fetch PR #${this.prNumber} via \`gh pr view\`. ` +
      "Check that the PR exists in this repository and that `gh auth status` succeeds. " +
      `Underlying error: ${this.cause.message}`
    )
  }
}

/** `gh pr view` succeeded but returned a payload that fails schema validation. */
export class PrPayloadError extends Data.TaggedError("PrPayloadError")<{
  readonly prNumber: number
  readonly issue: string
}> {
  override get message(): string {
    return `gh pr view for PR #${this.prNumber} returned an unexpected payload shape: ${this.issue}`
  }
}

/** The repo owner/name contains characters that are not valid on GitHub. */
export class InvalidRepoIdentityError extends Data.TaggedError("InvalidRepoIdentityError")<{
  readonly field: "owner" | "name"
  readonly value: string
}> {
  override get message(): string {
    return (
      `Invalid repository ${this.field}: ${JSON.stringify(this.value)}. ` +
      "Expected a GitHub-style identifier (letters, digits, hyphens; repo names may also contain dots and underscores)."
    )
  }
}

/** `gh api .../pulls/:pr/files` failed — PR missing, no access, gh unauthenticated, etc. */
export class PrFilesFetchError extends Data.TaggedError("PrFilesFetchError")<{
  readonly prNumber: number
  readonly cause: GhCliError
}> {
  override get message(): string {
    return (
      `Could not fetch the changed files of PR #${this.prNumber} via \`gh api\`. ` +
      "Check that the PR exists in this repository and that `gh auth status` succeeds. " +
      `Underlying error: ${this.cause.message}`
    )
  }
}

/** `gh api .../pulls/:pr/files` succeeded but the payload fails schema validation. */
export class PrFilesPayloadError extends Data.TaggedError("PrFilesPayloadError")<{
  readonly prNumber: number
  readonly issue: string
}> {
  override get message(): string {
    return `gh api pull files for PR #${this.prNumber} returned an unexpected payload shape: ${this.issue}`
  }
}

export type PrMetadataError = InvalidPrNumberError | PrFetchError | PrPayloadError

export type PrFilesError =
  | InvalidPrNumberError
  | InvalidRepoIdentityError
  | PrFilesFetchError
  | PrFilesPayloadError

/**
 * Raw shape of `gh pr view --json <PR_VIEW_FIELDS>`. Missing/null-prone gh
 * output is handled defensively: author and timestamps may be null or absent.
 */
const GhPrViewPayload = Schema.Struct({
  number: Schema.Number,
  title: Schema.String,
  url: Schema.String,
  state: Schema.String,
  baseRefName: Schema.String,
  headRefName: Schema.String,
  author: Schema.optional(Schema.NullOr(Schema.Struct({ login: Schema.String }))),
  isDraft: Schema.Boolean,
  additions: Schema.Number,
  deletions: Schema.Number,
  changedFiles: Schema.Number,
  createdAt: Schema.optional(Schema.NullOr(Schema.String)),
  updatedAt: Schema.optional(Schema.NullOr(Schema.String))
})

const decodePayload = Schema.decodeUnknownEither(GhPrViewPayload)

/**
 * Raw shape of one entry from `gh api repos/{owner}/{repo}/pulls/{n}/files`.
 * `patch` is absent for binary/very large files; `previous_filename` only
 * appears for renames; sha/url fields are kept defensively optional.
 */
const GhPrFileEntry = Schema.Struct({
  filename: Schema.String,
  status: Schema.String,
  additions: Schema.Number,
  deletions: Schema.Number,
  changes: Schema.Number,
  sha: Schema.optional(Schema.NullOr(Schema.String)),
  blob_url: Schema.optional(Schema.NullOr(Schema.String)),
  raw_url: Schema.optional(Schema.NullOr(Schema.String)),
  patch: Schema.optional(Schema.NullOr(Schema.String)),
  previous_filename: Schema.optional(Schema.NullOr(Schema.String))
})

/** `gh api --paginate --slurp` wraps each response page in an outer array. */
const GhPrFilesPages = Schema.Array(Schema.Array(GhPrFileEntry))

const decodeFilesPages = Schema.decodeUnknownEither(GhPrFilesPages)

/** Typed metadata plus the verbatim gh payload for caching/dump mode. */
export interface PrMetadataResult {
  readonly metadata: GhPrMetadata
  /** Raw parsed JSON exactly as gh returned it (for `.ravon/cache/gh/` later). */
  readonly raw: unknown
}

/** Repository coordinates for `gh api` paths (subset of RepoIdentity). */
export interface PrFilesRepo {
  readonly owner: string
  readonly name: string
}

/** Typed changed-file list plus the verbatim gh payload for caching/dump mode. */
export interface PrFilesResult {
  /** All changed files across every page, in API order. */
  readonly files: ReadonlyArray<GhPrFile>
  /**
   * Raw parsed JSON exactly as gh returned it — an array of response pages,
   * each page an array of raw file objects (for `.ravon/cache/gh/` later).
   */
  readonly raw: unknown
}

export interface GhPrServiceShape {
  /**
   * Validate `prNumber`, fetch metadata via `gh pr view <n> --json ...`, and
   * map the schema-validated payload to `GhPrMetadata`.
   */
  readonly fetchPrMetadata: (
    prNumber: number,
    options?: { readonly cwd?: string | undefined }
  ) => Effect.Effect<PrMetadataResult, PrMetadataError>
  /**
   * Validate inputs, then fetch every changed file of the PR via
   * `gh api repos/{owner}/{name}/pulls/{n}/files --paginate --slurp`,
   * flattening all pages into one schema-validated list.
   */
  readonly fetchPrFiles: (
    repo: PrFilesRepo,
    prNumber: number,
    options?: { readonly cwd?: string | undefined }
  ) => Effect.Effect<PrFilesResult, PrFilesError>
}

export class GhPrService extends Context.Tag("ravon/GhPrService")<
  GhPrService,
  GhPrServiceShape
>() {}

const isValidPrNumber = (value: number): boolean =>
  Number.isSafeInteger(value) && value > 0

/**
 * GitHub owner logins: letters, digits, hyphens (no leading/trailing hyphen).
 * Deliberately strict — owner/name are untrusted and are embedded in the
 * `gh api` path, so anything containing `/`, `.`, `?`, etc. is rejected.
 */
const OWNER_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/

/** GitHub repo names: letters, digits, dots, hyphens, underscores; not "." or "..". */
const REPO_NAME_PATTERN = /^[A-Za-z0-9._-]+$/

const isValidOwner = (value: string): boolean => OWNER_PATTERN.test(value)

const isValidRepoName = (value: string): boolean =>
  REPO_NAME_PATTERN.test(value) && value !== "." && value !== ".."

/** Build the PR metadata service from an injectable GhCli. */
export const makeGhPrService = (gh: GhCliService): GhPrServiceShape => {
  const fetchPrMetadata: GhPrServiceShape["fetchPrMetadata"] = (prNumber, options) => {
    if (!isValidPrNumber(prNumber)) {
      return Effect.fail(new InvalidPrNumberError({ input: prNumber }))
    }
    return gh
      .json(["pr", "view", String(prNumber), "--json", PR_VIEW_FIELDS.join(",")], {
        cwd: options?.cwd
      })
      .pipe(
        Effect.mapError((cause) => new PrFetchError({ prNumber, cause })),
        Effect.flatMap((raw): Effect.Effect<PrMetadataResult, PrPayloadError> => {
          const decoded = decodePayload(raw)
          if (decoded._tag === "Left") {
            return Effect.fail(
              new PrPayloadError({ prNumber, issue: String(decoded.left.message) })
            )
          }
          const payload = decoded.right
          const metadata: GhPrMetadata = {
            number: payload.number,
            title: payload.title,
            url: payload.url,
            state: payload.state,
            baseRefName: payload.baseRefName,
            headRefName: payload.headRefName,
            author: payload.author?.login ?? null,
            isDraft: payload.isDraft,
            additions: payload.additions,
            deletions: payload.deletions,
            changedFiles: payload.changedFiles,
            createdAt: payload.createdAt ?? null,
            updatedAt: payload.updatedAt ?? null
          }
          return Effect.succeed({ metadata, raw })
        })
      )
  }

  const fetchPrFiles: GhPrServiceShape["fetchPrFiles"] = (repo, prNumber, options) => {
    if (!isValidPrNumber(prNumber)) {
      return Effect.fail(new InvalidPrNumberError({ input: prNumber }))
    }
    if (!isValidOwner(repo.owner)) {
      return Effect.fail(new InvalidRepoIdentityError({ field: "owner", value: repo.owner }))
    }
    if (!isValidRepoName(repo.name)) {
      return Effect.fail(new InvalidRepoIdentityError({ field: "name", value: repo.name }))
    }
    // --paginate follows Link headers across every page; --slurp wraps the
    // pages into a single JSON array so stdout stays one parseable document.
    const endpoint = `repos/${repo.owner}/${repo.name}/pulls/${String(prNumber)}/files`
    return gh
      .json(["api", endpoint, "--paginate", "--slurp"], { cwd: options?.cwd })
      .pipe(
        Effect.mapError((cause) => new PrFilesFetchError({ prNumber, cause })),
        Effect.flatMap((raw): Effect.Effect<PrFilesResult, PrFilesPayloadError> => {
          const decoded = decodeFilesPages(raw)
          if (decoded._tag === "Left") {
            return Effect.fail(
              new PrFilesPayloadError({ prNumber, issue: String(decoded.left.message) })
            )
          }
          const files: Array<GhPrFile> = decoded.right.flat().map((entry) => ({
            filename: entry.filename,
            status: entry.status,
            additions: entry.additions,
            deletions: entry.deletions,
            changes: entry.changes,
            sha: entry.sha ?? null,
            blobUrl: entry.blob_url ?? null,
            rawUrl: entry.raw_url ?? null,
            patch: entry.patch ?? null,
            previousFilename: entry.previous_filename ?? null
          }))
          return Effect.succeed({ files, raw })
        })
      )
  }

  return { fetchPrMetadata, fetchPrFiles }
}

/** Live layer backed by the GhCli service. */
export const GhPrServiceLive: Layer.Layer<GhPrService, never, GhCli> = Layer.effect(
  GhPrService,
  Effect.map(GhCli, (gh) => makeGhPrService(gh))
)

/** Test helper: build a layer from an arbitrary (e.g. mocked) runner. */
export const ghPrServiceLayer = (run: CommandRunner): Layer.Layer<GhPrService> =>
  Layer.succeed(GhPrService, makeGhPrService(makeGhCli(run)))
