---
note_type: step
template_version: 2
contract_version: 1
title: Implement doctor command and preflight checks
step_id: STEP-01-03
phase: '[[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]]'
status: done
owner: ''
created: '2026-06-12'
updated: '2026-06-12'
depends_on:
  - '[[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_02_build-cli-parser-and-command-routing|Step 02 build-cli-parser-and-command-routing]]'
related_sessions: []
related_bugs: []
tags:
  - agent-vault
  - step
---

# Step 03 - Implement doctor command and preflight checks

Use this note as a thin index for one executable step. Keep detail in companion notes so execution can load only the smallest note needed.

## Purpose

- Outcome: Implement doctor command and preflight checks.
- Parent phase: [[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]].

## Required Reading

- [[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]]
- [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_03_implement-doctor-command-and-preflight-checks/Execution_Brief|Execution Brief]]
- [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_03_implement-doctor-command-and-preflight-checks/Validation_Plan|Validation Plan]]
- Phase-specific architecture/decision context: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Code_Map|Code Map]], [[01_Architecture/Agent_Workflow|Agent Workflow]]

## Companion Notes

- [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_03_implement-doctor-command-and-preflight-checks/Execution_Brief|Execution Brief]] - Why the step exists, prerequisites, likely code paths, and the smallest execution checklist.
- [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_03_implement-doctor-command-and-preflight-checks/Validation_Plan|Validation Plan]] - Acceptance checks, commands, edge cases, and regression expectations.
- [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_03_implement-doctor-command-and-preflight-checks/Implementation_Notes|Implementation Notes]] - Durable findings discovered while the step is being executed.
- [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_03_implement-doctor-command-and-preflight-checks/Outcome|Outcome]] - Final result, validation evidence, and explicit follow-up.

## Agent-Managed Snapshot

<!-- AGENT-START:step-agent-managed-snapshot -->
- Status: done
- Current owner: 
- Last touched: 2026-06-12
- Next action: none for this step; continue with [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_04_implement-ghcli-safe-process-wrapper|STEP-01-04 Implement GhCli safe process wrapper]].
<!-- AGENT-END:step-agent-managed-snapshot -->

## Human Notes

- Put judgment calls or cautions here.

## Session History

<!-- AGENT-START:step-session-history -->
- [[05_Sessions/Session_2026-06-12_step-01-03-doctor-preflight|Session 2026-06-12 STEP-01-03 doctor preflight]] — implemented and validated; step done.
<!-- AGENT-END:step-session-history -->

## Related Notes

- [[07_Templates/Note_Contracts|Note Contracts]]
- [[07_Templates/Phase_Template|Phase Template]]

## Architecture Links

- [[01_Architecture/System_Overview|System Overview]]
- [[01_Architecture/Code_Map|Code Map]]
- [[01_Architecture/Agent_Workflow|Agent Workflow]]

## Planning Detail

### Exact Outcome

Implement `ravon doctor` checks for Bun, gh installed/authenticated, git repo, gh repo view, and provider config placeholder.

### Why It Matters

This step advances Phase 01 (Foundation and CLI Core) by establishing a concrete boundary needed by later steps.

### Prerequisites and Dependencies

- Phase objective and constraints are understood from [[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]].
- Depends on: STEP-01-02 must be complete or intentionally skipped with a recorded rationale.
- Required architecture reading: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Code_Map|Code Map]], [[01_Architecture/Agent_Workflow|Agent Workflow]].

### Starting Files and Directories

- src/cli/commands/doctor.ts, src/gh/GhPreflight.ts, src/git/GitService.ts

### Constraints and Non-Goals

- Doctor may inspect environment only; it must not modify the repo.
- Preserve local-first behavior: no GitHub posting, no branch checkout, no working-tree mutation by default.
- Keep implementation small enough to validate before moving to the next step.

### Handoff Expectations

- Update Implementation_Notes with any discovered deviation from the plan.
- Record validation evidence in Outcome after execution.

## Refinement Addendum

<!-- AGENT-START:step-refinement-addendum -->
### Junior-Safe Success Condition
- Implement exactly this outcome: Implement `ravon doctor` checks for Bun, gh installed/authenticated, git repo, gh repo view, and provider config placeholder.
- The step is complete only when validation evidence is recorded in the companion Outcome note and any deviations are captured in Implementation_Notes.

### Why This Matters To The Phase
- This step advances PHASE-01 by contributing to the phase workflow: Greenfield scaffold → CLI parser → doctor checks → safe GhCli wrapper → README/config documentation.
- Downstream effect: Preflight result becomes the first user-facing diagnostics contract.

### Prerequisites And Required Reading
- Dependency state: Previous listed step/phase dependency must be complete, or the executor must record a skip rationale before coding.
- Required architecture/context before coding: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Code_Map|Code Map]], [[01_Architecture/Agent_Workflow|Agent Workflow]].
- Read the companion Execution_Brief and Validation_Plan before editing files; update them if implementation reality changes.

### Concrete Starting Points
- Start in: `src/cli/commands/doctor.ts`, `src/gh/GhPreflight.ts`, `src/git/GitService.ts`, tests with mocked process calls.
- Implementation detail: Implement read-only checks for Bun/runtime availability, `gh --version`, `gh auth status`, git repo presence, `gh repo view`, and provider-config placeholder status.
- If a listed file does not exist yet, create the smallest module that matches [[01_Architecture/Code_Map|Code Map]] rather than inventing a parallel layout.

### Constraints And Non-Goals
- Use Bun + TypeScript + Effect from the beginning.
- No GitHub posting, branch checkout, patch application, or working-tree mutation.
- All machine-readable output must keep stdout JSON-only; diagnostics go to stderr.
- Runtime artifacts belong under `.ravon/` and must be ignored by git.
- Non-goal for this step: do not pull in later-phase behavior unless the current step explicitly names it.

### Validation And Manual Checks
- Required validation: Mock installed/missing/authenticated/unauthenticated gh cases; non-git-dir test; manual `ravon doctor` after CLI exists.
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
- Integration touchpoints: Preflight result becomes the first user-facing diagnostics contract.
- Handoff expectation: Outcome note includes commands run, pass/fail status, files changed, and follow-up work.
- Blockers/decisions: No known blocker beyond listed dependencies; stop and record a blocker if reality conflicts with the vault notes.

### Junior Readiness Verdict
- Pass: a first-day junior developer can execute this step by following this note plus the companion Execution_Brief and Validation_Plan, stopping on the listed blockers.
<!-- AGENT-END:step-refinement-addendum -->
