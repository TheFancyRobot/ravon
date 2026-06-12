---
note_type: step
template_version: 2
contract_version: 1
title: Add CLI behavior tests for output modes and errors
step_id: STEP-07-02
phase: '[[02_Phases/Phase_07_tests_hardening_and_release_readiness/Phase|Phase 07 tests hardening and release readiness]]'
status: planned
owner: ''
created: '2026-06-12'
updated: '2026-06-12'
depends_on:
  - '[[02_Phases/Phase_07_tests_hardening_and_release_readiness/Steps/Step_01_add-unit-tests-for-domain-grouping-reporters-and-risk-scoring|Step 01 add-unit-tests-for-domain-grouping-reporters-and-risk-scoring]]'
related_sessions: []
related_bugs: []
tags:
  - agent-vault
  - step
---

# Step 02 - Add CLI behavior tests for output modes and errors

Use this note as a thin index for one executable step. Keep detail in companion notes so execution can load only the smallest note needed.

## Purpose

- Outcome: Add CLI behavior tests for output modes and errors.
- Parent phase: [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Phase|Phase 07 tests hardening and release readiness]].

## Required Reading

- [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Phase|Phase 07 tests hardening and release readiness]]
- [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Steps/Step_02_add-cli-behavior-tests-for-output-modes-and-errors/Execution_Brief|Execution Brief]]
- [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Steps/Step_02_add-cli-behavior-tests-for-output-modes-and-errors/Validation_Plan|Validation Plan]]
- Phase-specific architecture/decision context: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Domain_Model|Domain Model]], [[01_Architecture/Agent_Workflow|Agent Workflow]]

## Companion Notes

- [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Steps/Step_02_add-cli-behavior-tests-for-output-modes-and-errors/Execution_Brief|Execution Brief]] - Why the step exists, prerequisites, likely code paths, and the smallest execution checklist.
- [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Steps/Step_02_add-cli-behavior-tests-for-output-modes-and-errors/Validation_Plan|Validation Plan]] - Acceptance checks, commands, edge cases, and regression expectations.
- [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Steps/Step_02_add-cli-behavior-tests-for-output-modes-and-errors/Implementation_Notes|Implementation Notes]] - Durable findings discovered while the step is being executed.
- [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Steps/Step_02_add-cli-behavior-tests-for-output-modes-and-errors/Outcome|Outcome]] - Final result, validation evidence, and explicit follow-up.

## Agent-Managed Snapshot

<!-- AGENT-START:step-agent-managed-snapshot -->
- Status: planned
- Current owner: 
- Last touched: 2026-06-12
- Next action: Read [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Steps/Step_02_add-cli-behavior-tests-for-output-modes-and-errors/Execution_Brief|Execution Brief]] and [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Steps/Step_02_add-cli-behavior-tests-for-output-modes-and-errors/Validation_Plan|Validation Plan]].
<!-- AGENT-END:step-agent-managed-snapshot -->

## Human Notes

- Put judgment calls or cautions here.

## Session History

<!-- AGENT-START:step-session-history -->
- No sessions yet.
<!-- AGENT-END:step-session-history -->

## Related Notes

- [[07_Templates/Note_Contracts|Note Contracts]]
- [[07_Templates/Phase_Template|Phase Template]]

## Architecture Links

- [[01_Architecture/System_Overview|System Overview]]
- [[01_Architecture/Domain_Model|Domain Model]]
- [[01_Architecture/Agent_Workflow|Agent Workflow]]

## Planning Detail

### Exact Outcome

Test command routing, JSON stdout discipline, markdown/default modes, and error routing.

### Why It Matters

This step advances Phase 07 (Tests Hardening and Release Readiness) by establishing a concrete boundary needed by later steps.

### Prerequisites and Dependencies

- Phase objective and constraints are understood from [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Phase|Phase 07 tests hardening and release readiness]].
- Depends on: STEP-07-01 must be complete or intentionally skipped with a recorded rationale.
- Required architecture reading: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Domain_Model|Domain Model]], [[01_Architecture/Agent_Workflow|Agent Workflow]].

### Starting Files and Directories

- test/cli

### Constraints and Non-Goals

- JSON mode stdout must remain parseable even on diagnostics.
- Preserve local-first behavior: no GitHub posting, no branch checkout, no working-tree mutation by default.
- Keep implementation small enough to validate before moving to the next step.

### Handoff Expectations

- Update Implementation_Notes with any discovered deviation from the plan.
- Record validation evidence in Outcome after execution.

## Refinement Addendum

<!-- AGENT-START:step-refinement-addendum -->
### Junior-Safe Success Condition
- Implement exactly this outcome: Test command routing, JSON stdout discipline, markdown/default modes, and error routing.
- The step is complete only when validation evidence is recorded in the companion Outcome note and any deviations are captured in Implementation_Notes.

### Why This Matters To The Phase
- This step advances PHASE-07 by contributing to the phase workflow: Add missing unit/CLI/integration coverage, harden packaging/docs, then run final release acceptance verification.
- Downstream effect: Protects user-visible command contract before packaging.

### Prerequisites And Required Reading
- Dependency state: Previous listed step/phase dependency must be complete, or the executor must record a skip rationale before coding.
- Required architecture/context before coding: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Domain_Model|Domain Model]], [[01_Architecture/Agent_Workflow|Agent Workflow]].
- Read the companion Execution_Brief and Validation_Plan before editing files; update them if implementation reality changes.

### Concrete Starting Points
- Start in: `test/cli/`, CLI test harness that captures stdout/stderr/exit code.
- Implementation detail: Test routing, help/error output, default/JSON/markdown/dump modes, JSON stdout discipline, and actionable error messages.
- If a listed file does not exist yet, create the smallest module that matches [[01_Architecture/Code_Map|Code Map]] rather than inventing a parallel layout.

### Constraints And Non-Goals
- Tests should not require a real GitHub network call by default.
- Mock gh via PATH/fixture executable rather than changing product code for tests.
- Release docs must repeat safety defaults and JSON stdout contract.
- Final verification should record exact commands and outcomes in Outcome notes.
- Non-goal for this step: do not pull in later-phase behavior unless the current step explicitly names it.

### Validation And Manual Checks
- Required validation: CLI behavior tests run without real gh by injecting/mocking services; stdout parse checks for JSON mode.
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
- Integration touchpoints: Protects user-visible command contract before packaging.
- Handoff expectation: Outcome note includes commands run, pass/fail status, files changed, and follow-up work.
- Blockers/decisions: No known blocker beyond listed dependencies; stop and record a blocker if reality conflicts with the vault notes.

### Junior Readiness Verdict
- Pass: a first-day junior developer can execute this step by following this note plus the companion Execution_Brief and Validation_Plan, stopping on the listed blockers.
<!-- AGENT-END:step-refinement-addendum -->
