---
note_type: phase
template_version: 2
contract_version: 1
title: GitHub PR Fetch Pipeline
phase_id: PHASE-02
status: planned
owner: ''
created: '2026-06-12'
updated: '2026-06-12'
depends_on:
  - '[[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01]]'
related_architecture:
  - '[[01_Architecture/System_Overview|System Overview]]'
  - '[[01_Architecture/Integration_Map|Integration Map]]'
  - '[[01_Architecture/Agent_Workflow|Agent Workflow]]'
related_decisions: []
related_bugs: []
tags:
  - agent-vault
  - phase
---

# Phase 02 GitHub PR Fetch Pipeline

Use this note for a bounded phase. Keep it focused, link outward, and avoid duplicating durable detail from architecture, bug, or decision notes. See [[07_Templates/Note_Contracts|Note Contracts]].

## Objective

- Define and complete the GitHub PR Fetch Pipeline milestone.

## Why This Phase Exists

- Capture the next bounded milestone after the current roadmap baseline.

## Scope

- Add the concrete work items for this milestone.
- Create step notes as execution becomes clearer.

## Non-Goals

- Leave unrelated follow-on ideas in the roadmap or inbox until they become concrete.

## Dependencies

- No earlier phase dependency has been recorded yet.

## Acceptance Criteria

- [ ] Scope is concrete and linked to the right durable notes.
- [ ] Step notes exist for the first executable work units.
- [ ] Validation and documentation expectations are explicit.

## Linear Context

<!-- AGENT-START:phase-linear-context -->
- Previous phase: none.
- Current phase status: planned
- Next phase: not planned yet.
<!-- AGENT-END:phase-linear-context -->

## Related Architecture

<!-- AGENT-START:phase-related-architecture -->
- [[01_Architecture/System_Overview|System Overview]]
- [[01_Architecture/Integration_Map|Integration Map]]
- [[01_Architecture/Agent_Workflow|Agent Workflow]]
<!-- AGENT-END:phase-related-architecture -->

## Related Decisions

<!-- AGENT-START:phase-related-decisions -->
- None yet.
<!-- AGENT-END:phase-related-decisions -->

## Related Bugs

<!-- AGENT-START:phase-related-bugs -->
- None yet.
<!-- AGENT-END:phase-related-bugs -->

## Steps

<!-- AGENT-START:phase-steps -->
- [ ] [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_01_implement-git-repository-and-github-repo-discovery|STEP-02-01 Implement git repository and GitHub repo discovery]]
- [ ] [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_02_fetch-pr-metadata-via-gh-pr-view|STEP-02-02 Fetch PR metadata via gh pr view]]
- [ ] [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_03_fetch-changed-files-via-gh-api-pagination|STEP-02-03 Fetch changed files via gh api pagination]]
- [ ] [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_04_fetch-pr-patch-via-gh-pr-diff|STEP-02-04 Fetch PR patch via gh pr diff]]
- [ ] [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_05_implement-dump-mode-and-raw-input-cache|STEP-02-05 Implement dump mode and raw input cache]]
<!-- AGENT-END:phase-steps -->

## Notes

- Add architecture, bug, and decision links as the milestone becomes more concrete.
- Use the `Steps/` directory for the first executable units instead of expanding this note too far.


## Planning Detail

### Outcome

Fetch and cache PR metadata, changed files, and patch from GitHub using only the `gh` CLI.

### Scope

- Detect current git repository and resolve GitHub owner/name/url using `gh repo view`.
- Fetch PR metadata with `gh pr view`.
- Fetch changed files with `gh api repos/:owner/:repo/pulls/:pr/files --paginate`.
- Fetch patch with `gh pr diff <number> --patch`.
- Implement `ravon <pr> --dump` to write raw inputs only.

### Non-Goals

- Do not run AI review.
- Do not checkout branches or change the working tree.
- Do not use Octokit or GitHub App authentication.

### Durable Assumptions

- This is greenfield implementation work; current repo scan found no source files, manifests, tests, or build system yet.
- Implementation should proceed in phase order because later phases depend on stable CLI, fetch, domain, and report boundaries.
- Runtime outputs under `.ravon/` should be ignored by git and treated as local artifacts.

### Acceptance Criteria

- [ ] Raw metadata, files, and patch are written to `.ravon/cache/gh/`.
- [ ] Fetch failures include PR number and actionable context.
- [ ] All GitHub calls go through `GhCli` with argument arrays.
- [ ] `--dump` performs no model or review work.

### Pressure-Test Notes

- Hidden dependency risk: later LLM and Pi work depends on the JSON output contract established earlier.
- Rollback strategy: each phase adds isolated files/services and can be reverted independently before release.
- Security posture: all shelling out must stay behind `GhCli` and use argument arrays.
- Validation strategy: prefer unit tests first, then mocked integration tests, then one manual real-repo smoke test.

## Refinement Map

<!-- AGENT-START:phase-refinement-map -->
- Workflow: Use Phase 01 GhCli and preflight services to resolve repo info, fetch PR metadata/files/patch, then cache raw inputs for dump mode.
- Shared constraints:
  - `gh` remains the only GitHub integration; no Octokit/webhooks/GitHub app auth.
  - Use argument arrays only; PR number and repo fields are untrusted input.
  - Fetch/cache is read-only: no checkout, no merge-base mutation, no posting.
  - Raw GitHub payloads should be preserved enough for later deterministic tests.
- Phase-level validation commands/checks:
  - `bun run typecheck`
  - `bun test`
  - mocked gh command tests for success/failure/pagination
  - optional manual `ravon <pr> --dump` in a disposable real repo
- Main risks to watch:
  - Pagination mistakes lose changed files.
  - Normalizing patch text too early can break finding evidence later.
- Junior readiness expectation: execute steps in order, update each step's Implementation_Notes and Outcome, and stop on ambiguity that changes a public contract or safety boundary.
<!-- AGENT-END:phase-refinement-map -->
