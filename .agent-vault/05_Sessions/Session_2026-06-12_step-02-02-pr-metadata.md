---
note_type: session
template_version: 2
contract_version: 1
title: "Fetch PR metadata via gh pr view (STEP-02-02)"
session_id: "SESSION-2026-06-12-07"
date: "2026-06-12"
status: complete
owner: ""
branch: "main"
phase: "[[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|Phase 02 github pr fetch pipeline]]"
context:
  context_id: "SESSION-2026-06-12-07"
  status: closed
  updated_at: "2026-06-12T00:00:00.000Z"
  current_focus:
    summary: "Completed [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_02_fetch-pr-metadata-via-gh-pr-view|STEP-02-02 Fetch PR metadata via gh pr view]]."
    target: "[[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_02_fetch-pr-metadata-via-gh-pr-view|STEP-02-02 Fetch PR metadata via gh pr view]]"
  resume_target:
    type: step
    target: "[[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_03_fetch-changed-files-via-gh-api-pagination|STEP-02-03 Fetch changed files via gh api pagination]]"
    section: "Context Handoff"
  last_action:
    type: saved
related_bugs: []
related_decisions: []
created: "2026-06-12"
updated: "2026-06-12"
tags:
  - agent-vault
  - session
---

# Session 2026-06-12 - STEP-02-02 PR metadata

## Objective

- Implement PR metadata fetch via `gh pr view <n> --json ...` with the exact spec field list, mapping schema-validated payloads to raw metadata (`GhPrMetadata`) that will feed the Phase 03 `PullRequestSummary`.

## Planned Scope

- `src/gh/GhPrService.ts` (new), `src/domain/types.ts` + `src/domain/index.ts` (new, minimal), `src/index.ts` exports, fixture under `test/fixtures/gh/`, tests under `test/gh/`.

## Execution Log

<!-- AGENT-START:session-execution-log -->
- Read the step note, Execution Brief, Validation Plan, Phase 02 detail, Domain Model architecture note, and the STEP-02-01 session handoff; confirmed dependency STEP-02-01 done (47 tests passing baseline).
- Reviewed existing seams: `GhCli` (json over argv arrays, typed errors), `GhRepoService` pattern (Schema validation, Data.TaggedError, Live + test layers), mock-runner test pattern.
- Added `src/domain/types.ts` (+ `index.ts`) with only `GhPrMetadata` — the raw PR metadata shape per the Domain Model note. The full domain model (PullRequestSummary etc.) stays in Phase 03.
- Added `src/gh/GhPrService.ts`: `GhPrService` Context.Tag with `fetchPrMetadata(prNumber, { cwd? })`; validates PR number (positive safe integer) before any subprocess call, runs `gh pr view <n> --json <PR_VIEW_FIELDS>` through GhCli, Schema-validates the payload (nullable/optional author and timestamps), and returns `{ metadata, raw }` with the verbatim payload preserved for STEP-02-05 dump/cache. Typed errors: `InvalidPrNumberError`, `PrFetchError` (includes PR number + gh-auth guidance), `PrPayloadError`. Seams: `makeGhPrService(gh)`, `GhPrServiceLive` (requires GhCli), `ghPrServiceLayer(runner)`.
- Exported the new service/errors/types and `GhPrMetadata` from `src/index.ts`.
- Added `test/fixtures/gh/pr-view-42.json` and `test/gh/GhPrService.test.ts` (13 tests): fixture mapping, raw payload preservation, exact argv/field-list assertions, invalid PR numbers (0/-7/3.5/NaN/Infinity) never spawning gh, PR-not-found, malformed JSON, wrong-shape payload, null author/missing timestamps, extra-field tolerance, cwd forwarding.
- Ran typecheck + full test suite; ran a real `gh pr view 1 --json <full field list>` smoke and `git diff --stat` scope check.
<!-- AGENT-END:session-execution-log -->

## Findings

- This service needs no git calls, so `makeGhPrService` takes only `GhCliService` (not `(runner, gh)` like GhRepoService); the runner seam survives via `ghPrServiceLayer(runner)`.
- `gh pr view --json author` can return `null` (ghost users) and timestamps may be absent; the schema treats them as optional/nullable and normalizes to `string | null`.
- The repo has no PRs yet, so the real-gh smoke exercised the failure path: gh accepted the full field list (unknown fields fail earlier with "Unknown JSON field") and produced the exact GraphQL not-found stderr used in tests.

## Context Handoff

- STEP-02-02 is done and validated; step note status is done, Phase 02 checklist updated (steps 1-2 checked), Outcome and Implementation_Notes filled. Next ready step is STEP-02-03 (fetch changed files via `gh api repos/:owner/:repo/pulls/:pr/files --paginate`), which should consume `RepoIdentity` from `GhRepoService` for API paths and can reuse the `{ metadata, raw }` result pattern. No blockers, bugs, or open decisions. Commits are handled by the orchestrator (no git mutation performed in this session).

## Changed Paths

<!-- AGENT-START:session-changed-paths -->
- `src/gh/GhPrService.ts` (new)
- `src/domain/types.ts`, `src/domain/index.ts` (new)
- `src/index.ts` (export surface updated)
- `test/gh/GhPrService.test.ts` (new, 13 tests), `test/fixtures/gh/pr-view-42.json` (new)
- Vault: STEP-02-02 step note + Implementation_Notes + Outcome, Phase 02 Phase.md (step 2 checked)
<!-- AGENT-END:session-changed-paths -->

## Validation Run

<!-- AGENT-START:session-validation-run -->
- Command: `bun run typecheck` — pass (tsc --noEmit, no errors).
- Command: `bun test` — pass (60 pass, 0 fail, 7 files; 47 pre-existing + 13 new).
- Command: `gh pr view 1 --json number,title,url,state,baseRefName,headRefName,author,isDraft,additions,deletions,changedFiles,createdAt,updatedAt` — exit 1 with `GraphQL: Could not resolve to a PullRequest with the number of 1.` (repo has no PRs); confirms the field list is valid gh syntax and the real not-found stderr matches the PrFetchError test.
- Manual: `git diff --stat` / `git status --short` confirm changes limited to listed starting points, tests, fixtures, and vault notes; no `.ravon/` artifacts; no posting/checkout/patch-application paths; argv arrays only.
<!-- AGENT-END:session-validation-run -->

## Bugs Encountered

<!-- AGENT-START:session-bugs-encountered -->
- None.
<!-- AGENT-END:session-bugs-encountered -->

## Decisions Made or Updated

<!-- AGENT-START:session-decisions-made-or-updated -->
- None requiring decision notes. Minor in-scope calls recorded in Implementation_Notes: `makeGhPrService(gh)` signature (no runner param), minimal `src/domain/types.ts` with only `GhPrMetadata`, `PR_VIEW_FIELDS` exported constant.
<!-- AGENT-END:session-decisions-made-or-updated -->

## Follow-Up Work

<!-- AGENT-START:session-follow-up-work -->
- [ ] Execute [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_03_fetch-changed-files-via-gh-api-pagination|STEP-02-03 Fetch changed files via gh api pagination]], consuming `RepoIdentity` for the API path.
- [ ] Run a real-PR smoke of the fetch pipeline once a PR exists (or use a disposable repo), since this repo currently has no PRs.
- [ ] (Optional, carried from STEP-01-04) Migrate `GhPreflight` checks to consume the `GhCli` service instead of `CommandRunner` directly.
<!-- AGENT-END:session-follow-up-work -->

## Completion Summary

- STEP-02-02 finished: `GhPrService.fetchPrMetadata` fetches the exact spec field list via `gh pr view` through GhCli, validates untrusted PR numbers before spawning, schema-validates payloads defensively (null author, missing timestamps), and preserves raw payloads for dump mode; typecheck + 60 tests pass and the handoff toward STEP-02-03 is clean.
