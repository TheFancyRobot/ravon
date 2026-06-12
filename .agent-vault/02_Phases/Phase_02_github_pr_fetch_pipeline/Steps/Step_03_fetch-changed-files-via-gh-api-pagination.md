---
note_type: step
template_version: 2
contract_version: 1
title: Fetch changed files via gh api pagination
step_id: STEP-02-03
phase: '[[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|Phase 02 github pr fetch pipeline]]'
status: done
owner: ''
created: '2026-06-12'
updated: '2026-06-12'
depends_on:
  - '[[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_02_fetch-pr-metadata-via-gh-pr-view|Step 02 fetch-pr-metadata-via-gh-pr-view]]'
related_sessions:
  - '[[05_Sessions/Session_2026-06-12_step-02-03-pr-files|Session 2026-06-12 STEP-02-03 PR files]]'
related_bugs: []
tags:
  - agent-vault
  - step
---

# Step 03 - Fetch changed files via gh api pagination

Use this note as a thin index for one executable step. Keep detail in companion notes so execution can load only the smallest note needed.

## Purpose

- Outcome: Fetch changed files via gh api pagination.
- Parent phase: [[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|Phase 02 github pr fetch pipeline]].

## Required Reading

- [[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|Phase 02 github pr fetch pipeline]]
- [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_03_fetch-changed-files-via-gh-api-pagination/Execution_Brief|Execution Brief]]
- [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_03_fetch-changed-files-via-gh-api-pagination/Validation_Plan|Validation Plan]]
- Phase-specific architecture/decision context: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Integration_Map|Integration Map]], [[01_Architecture/Agent_Workflow|Agent Workflow]]

## Companion Notes

- [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_03_fetch-changed-files-via-gh-api-pagination/Execution_Brief|Execution Brief]] - Why the step exists, prerequisites, likely code paths, and the smallest execution checklist.
- [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_03_fetch-changed-files-via-gh-api-pagination/Validation_Plan|Validation Plan]] - Acceptance checks, commands, edge cases, and regression expectations.
- [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_03_fetch-changed-files-via-gh-api-pagination/Implementation_Notes|Implementation Notes]] - Durable findings discovered while the step is being executed.
- [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_03_fetch-changed-files-via-gh-api-pagination/Outcome|Outcome]] - Final result, validation evidence, and explicit follow-up.

## Agent-Managed Snapshot

<!-- AGENT-START:step-agent-managed-snapshot -->
- Status: done
- Current owner: 
- Last touched: 2026-06-12
- Next action: None — step complete and validated (typecheck + 87 tests pass). Continue with [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_04_fetch-pr-patch-via-gh-pr-diff|STEP-02-04 Fetch PR patch via gh pr diff]].
<!-- AGENT-END:step-agent-managed-snapshot -->

## Human Notes

- Put judgment calls or cautions here.

## Session History

<!-- AGENT-START:step-session-history -->
- [[05_Sessions/Session_2026-06-12_step-02-03-pr-files|Session 2026-06-12 STEP-02-03 PR files]] — implemented `GhPrService.fetchPrFiles` with `--paginate --slurp`, validation of untrusted owner/name/PR number, 27 new tests; step done.
<!-- AGENT-END:step-session-history -->

## Related Notes

- [[07_Templates/Note_Contracts|Note Contracts]]
- [[07_Templates/Phase_Template|Phase Template]]

## Architecture Links

- [[01_Architecture/System_Overview|System Overview]]
- [[01_Architecture/Integration_Map|Integration Map]]
- [[01_Architecture/Agent_Workflow|Agent Workflow]]

## Planning Detail

### Exact Outcome

Fetch all changed PR files with `gh api repos/:owner/:repo/pulls/:pr/files --paginate`.

### Why It Matters

This step advances Phase 02 (GitHub PR Fetch Pipeline) by establishing a concrete boundary needed by later steps.

### Prerequisites and Dependencies

- Phase objective and constraints are understood from [[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|Phase 02 github pr fetch pipeline]].
- Depends on: STEP-02-02 must be complete or intentionally skipped with a recorded rationale.
- Required architecture reading: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Integration_Map|Integration Map]], [[01_Architecture/Agent_Workflow|Agent Workflow]].

### Starting Files and Directories

- src/gh/GhPrService.ts

### Constraints and Non-Goals

- No Octokit; path data is untrusted display/input only.
- Preserve local-first behavior: no GitHub posting, no branch checkout, no working-tree mutation by default.
- Keep implementation small enough to validate before moving to the next step.

### Handoff Expectations

- Update Implementation_Notes with any discovered deviation from the plan.
- Record validation evidence in Outcome after execution.

## Refinement Addendum

<!-- AGENT-START:step-refinement-addendum -->
### Junior-Safe Success Condition
- Implement exactly this outcome: Fetch all changed PR files with `gh api repos/:owner/:repo/pulls/:pr/files --paginate`.
- The step is complete only when validation evidence is recorded in the companion Outcome note and any deviations are captured in Implementation_Notes.

### Why This Matters To The Phase
- This step advances PHASE-02 by contributing to the phase workflow: Use Phase 01 GhCli and preflight services to resolve repo info, fetch PR metadata/files/patch, then cache raw inputs for dump mode.
- Downstream effect: ContextBuilder and mock/LLM generation depend on complete file metadata.

### Prerequisites And Required Reading
- Dependency state: Previous listed step/phase dependency must be complete, or the executor must record a skip rationale before coding.
- Required architecture/context before coding: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Integration_Map|Integration Map]], [[01_Architecture/Agent_Workflow|Agent Workflow]].
- Read the companion Execution_Brief and Validation_Plan before editing files; update them if implementation reality changes.

### Concrete Starting Points
- Start in: `src/gh/GhPrService.ts`, pagination helper tests, fixtures for multi-page file lists.
- Implementation detail: Fetch all changed files with `gh api repos/:owner/:repo/pulls/:pr/files --paginate`; preserve filename/status/additions/deletions/changes/blob urls and optional patch snippets.
- If a listed file does not exist yet, create the smallest module that matches [[01_Architecture/Code_Map|Code Map]] rather than inventing a parallel layout.

### Constraints And Non-Goals
- `gh` remains the only GitHub integration; no Octokit/webhooks/GitHub app auth.
- Use argument arrays only; PR number and repo fields are untrusted input.
- Fetch/cache is read-only: no checkout, no merge-base mutation, no posting.
- Raw GitHub payloads should be preserved enough for later deterministic tests.
- Non-goal for this step: do not pull in later-phase behavior unless the current step explicitly names it.

### Validation And Manual Checks
- Required validation: Tests simulate multiple pages, empty file list, renamed/deleted/binary files, and gh nonzero errors.
- Also run `bun run typecheck` and `bun test` once those scripts exist; if they do not exist yet, this step must create or explicitly defer them.
- Manual check: inspect `git diff --stat` and confirm changes are limited to the listed starting points and their tests/docs.

### Edge Cases, Failure Modes, And Recovery
- Cover success, invalid input/config, dependency failure, and empty/no-op data cases relevant to this step.
- If a command fails because the repo is still greenfield, record the exact missing prerequisite rather than broadening scope.
- If a public contract is ambiguous, stop and create/update a decision note instead of guessing.

### Security And Performance
- Security: treat PR content, CLI args, config, and provider responses as untrusted; never shell-interpolate values; redact secrets in diagnostics.
- Performance: keep this step simple and deterministic; avoid repeated external calls when cached/fetched data already exists.

### Integration Touchpoints And Handoff
- Integration touchpoints: ContextBuilder and mock/LLM generation depend on complete file metadata.
- Handoff expectation: Outcome note includes commands run, pass/fail status, files changed, and follow-up work.
- Blockers/decisions: No known blocker beyond listed dependencies; stop and record a blocker if reality conflicts with the vault notes.

### Junior Readiness Verdict
- Pass: a first-day junior developer can execute this step by following this note plus the companion Execution_Brief and Validation_Plan, stopping on the listed blockers.
<!-- AGENT-END:step-refinement-addendum -->
