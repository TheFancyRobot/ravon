---
note_type: step
template_version: 2
contract_version: 1
title: Implement git repository and GitHub repo discovery
step_id: STEP-02-01
phase: '[[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|Phase 02 github pr fetch pipeline]]'
status: done
owner: ''
created: '2026-06-12'
updated: '2026-06-12'
depends_on:
  - '[[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_05_document-cli-core-constraints-and-defaults|Step 05 document-cli-core-constraints-and-defaults]]'
related_sessions:
  - '[[05_Sessions/Session_2026-06-12_step-02-01-repo-discovery|Session 2026-06-12 STEP-02-01 repo discovery]]'
related_bugs: []
tags:
  - agent-vault
  - step
---

# Step 01 - Implement git repository and GitHub repo discovery

Use this note as a thin index for one executable step. Keep detail in companion notes so execution can load only the smallest note needed.

## Purpose

- Outcome: Implement git repository and GitHub repo discovery.
- Parent phase: [[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|Phase 02 github pr fetch pipeline]].

## Required Reading

- [[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|Phase 02 github pr fetch pipeline]]
- [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_01_implement-git-repository-and-github-repo-discovery/Execution_Brief|Execution Brief]]
- [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_01_implement-git-repository-and-github-repo-discovery/Validation_Plan|Validation Plan]]
- Phase-specific architecture/decision context: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Integration_Map|Integration Map]], [[01_Architecture/Agent_Workflow|Agent Workflow]]

## Companion Notes

- [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_01_implement-git-repository-and-github-repo-discovery/Execution_Brief|Execution Brief]] - Why the step exists, prerequisites, likely code paths, and the smallest execution checklist.
- [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_01_implement-git-repository-and-github-repo-discovery/Validation_Plan|Validation Plan]] - Acceptance checks, commands, edge cases, and regression expectations.
- [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_01_implement-git-repository-and-github-repo-discovery/Implementation_Notes|Implementation Notes]] - Durable findings discovered while the step is being executed.
- [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_01_implement-git-repository-and-github-repo-discovery/Outcome|Outcome]] - Final result, validation evidence, and explicit follow-up.

## Agent-Managed Snapshot

<!-- AGENT-START:step-agent-managed-snapshot -->
- Status: done
- Current owner: 
- Last touched: 2026-06-12
- Next action: None. Step complete; continue with [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_02_fetch-pr-metadata-via-gh-pr-view|STEP-02-02 Fetch PR metadata via gh pr view]].
<!-- AGENT-END:step-agent-managed-snapshot -->

## Human Notes

- Put judgment calls or cautions here.

## Session History

<!-- AGENT-START:step-session-history -->
- [[05_Sessions/Session_2026-06-12_step-02-01-repo-discovery|Session 2026-06-12 STEP-02-01 repo discovery]] — implemented GhRepoService, validation passed, step done.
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

Verify git repo state and resolve GitHub owner/name/url via `gh repo view --json owner,name,url`.

### Why It Matters

This step advances Phase 02 (GitHub PR Fetch Pipeline) by establishing a concrete boundary needed by later steps.

### Prerequisites and Dependencies

- Phase objective and constraints are understood from [[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|Phase 02 github pr fetch pipeline]].
- Depends on: None; first step in phase.
- Required architecture reading: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Integration_Map|Integration Map]], [[01_Architecture/Agent_Workflow|Agent Workflow]].

### Starting Files and Directories

- src/git/GitService.ts, src/gh/GhRepoService.ts

### Constraints and Non-Goals

- No remote mutation; errors must explain non-GitHub repos.
- Preserve local-first behavior: no GitHub posting, no branch checkout, no working-tree mutation by default.
- Keep implementation small enough to validate before moving to the next step.

### Handoff Expectations

- Update Implementation_Notes with any discovered deviation from the plan.
- Record validation evidence in Outcome after execution.

## Refinement Addendum

<!-- AGENT-START:step-refinement-addendum -->
### Junior-Safe Success Condition
- Implement exactly this outcome: Verify git repo state and resolve GitHub owner/name/url via `gh repo view --json owner,name,url`.
- The step is complete only when validation evidence is recorded in the companion Outcome note and any deviations are captured in Implementation_Notes.

### Why This Matters To The Phase
- This step advances PHASE-02 by contributing to the phase workflow: Use Phase 01 GhCli and preflight services to resolve repo info, fetch PR metadata/files/patch, then cache raw inputs for dump mode.
- Downstream effect: Provides repo identity for metadata/files API paths and cache keys.

### Prerequisites And Required Reading
- Dependency state: Previous listed step/phase dependency must be complete, or the executor must record a skip rationale before coding.
- Required architecture/context before coding: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Integration_Map|Integration Map]], [[01_Architecture/Agent_Workflow|Agent Workflow]].
- Read the companion Execution_Brief and Validation_Plan before editing files; update them if implementation reality changes.

### Concrete Starting Points
- Start in: `src/git/GitService.ts`, `src/gh/GhRepoService.ts`, `src/gh/GhCli.ts`, tests with mocked gh outputs.
- Implementation detail: Verify current cwd is inside a git repo and resolve `{ owner, name, url }` using `gh repo view --json owner,name,url`; normalize only after schema validation.
- If a listed file does not exist yet, create the smallest module that matches [[01_Architecture/Code_Map|Code Map]] rather than inventing a parallel layout.

### Constraints And Non-Goals
- `gh` remains the only GitHub integration; no Octokit/webhooks/GitHub app auth.
- Use argument arrays only; PR number and repo fields are untrusted input.
- Fetch/cache is read-only: no checkout, no merge-base mutation, no posting.
- Raw GitHub payloads should be preserved enough for later deterministic tests.
- Non-goal for this step: do not pull in later-phase behavior unless the current step explicitly names it.

### Validation And Manual Checks
- Required validation: Mock success, not-git, gh failure, malformed JSON, enterprise/SSH URL style cases.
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
- Integration touchpoints: Provides repo identity for metadata/files API paths and cache keys.
- Handoff expectation: Outcome note includes commands run, pass/fail status, files changed, and follow-up work.
- Blockers/decisions: No known blocker beyond listed dependencies; stop and record a blocker if reality conflicts with the vault notes.

### Junior Readiness Verdict
- Pass: a first-day junior developer can execute this step by following this note plus the companion Execution_Brief and Validation_Plan, stopping on the listed blockers.
<!-- AGENT-END:step-refinement-addendum -->
