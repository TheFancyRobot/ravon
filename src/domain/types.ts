/**
 * Ravon domain types (started in STEP-02-02, expanded in Phase 03).
 *
 * This module currently holds only the raw GitHub-fetch shapes needed by the
 * PR fetch pipeline. The full review domain model (ReviewResult,
 * PullRequestSummary, buckets, findings) lands in Phase 03 and will reuse
 * these raw types as inputs.
 */

/**
 * Raw PR metadata fetched via `gh pr view --json ...`, normalized just enough
 * to be safe to consume (schema-validated, no shape guessing).
 *
 * These fields are the inputs for the Phase 03 `PullRequestSummary`:
 * number, title, url, state, refs, author, draft state,
 * additions/deletions/changedFiles, and timestamps where available.
 */
export interface GhPrMetadata {
  /** PR number within the repository. */
  readonly number: number
  /** PR title as authored on GitHub (untrusted content). */
  readonly title: string
  /** Canonical web URL of the pull request. */
  readonly url: string
  /** PR state as reported by gh (e.g. "OPEN", "CLOSED", "MERGED"). */
  readonly state: string
  /** Target branch name the PR merges into. */
  readonly baseRefName: string
  /** Source branch name the PR merges from. */
  readonly headRefName: string
  /** Author login, or null when the author is unavailable (e.g. ghost user). */
  readonly author: string | null
  /** Whether the PR is currently a draft. */
  readonly isDraft: boolean
  /** Total lines added across the PR. */
  readonly additions: number
  /** Total lines deleted across the PR. */
  readonly deletions: number
  /** Number of files changed in the PR. */
  readonly changedFiles: number
  /** ISO timestamp of PR creation, when gh provides it. */
  readonly createdAt: string | null
  /** ISO timestamp of the last PR update, when gh provides it. */
  readonly updatedAt: string | null
}
