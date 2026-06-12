# Implementation Notes

- Capture durable findings learned during execution. Prefer short bullets with file paths, commands, and observed behavior.

## Execution Findings (2026-06-12)

- `src/gh/GhPrService.ts`: `fetchPrMetadata(prNumber, { cwd? })` validates the PR number (positive safe integer) BEFORE building the argv array — invalid numbers fail with `InvalidPrNumberError` and never spawn gh. Untrusted input never reaches the command line unvalidated.
- Exact field list is exported as `PR_VIEW_FIELDS` (`number,title,url,state,baseRefName,headRefName,author,isDraft,additions,deletions,changedFiles,createdAt,updatedAt`) so later steps (cache keys, dump mode) reference one constant instead of re-typing the list.
- Deviation from plan: the step listed `makeGhPrService(runner, gh)`-style seams, but this service makes no git calls, so the factory takes only `GhCliService` (`makeGhPrService(gh)`); the runner seam is preserved via `ghPrServiceLayer(runner)`. `GhPrServiceLive` requires `GhCli`, matching `GhRepoServiceLive`.
- `src/domain/types.ts` did not exist; created the smallest module per Code Map with only `GhPrMetadata` (plus `src/domain/index.ts` re-export). The full domain model remains Phase 03 work — `PullRequestSummary` itself was intentionally NOT created; this step delivers its inputs.
- Defensive payload handling: `author` may be `null`/absent (ghost users) and `createdAt`/`updatedAt` are optional/nullable in the schema; all normalize to `string | null` on `GhPrMetadata`. effect `Schema.Struct` tolerates extra fields gh adds (verified by test).
- `fetchPrMetadata` returns `{ metadata, raw }` — the verbatim parsed payload is preserved for STEP-02-05 dump/cache and deterministic tests.
- Real-gh smoke: this repo has no PRs, so `gh pr view 1 --json <PR_VIEW_FIELDS>` returned the GraphQL "Could not resolve to a PullRequest" error (exit 1). This still confirms gh accepts the exact field list (unknown fields fail earlier with "Unknown JSON field") and matches the stderr fixture used in the PrFetchError test.
- Fixture added at `test/fixtures/gh/pr-view-42.json` (imported via Bun JSON import in `test/gh/GhPrService.test.ts`).

## Related Notes

- Step: [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_02_fetch-pr-metadata-via-gh-pr-view|STEP-02-02 Fetch PR metadata via gh pr view]]
- Phase: [[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|Phase 02 github pr fetch pipeline]]

## Planning Assumptions

- Planned from the kickoff specification and current greenfield repo scan.
- No source files existed at planning time.
