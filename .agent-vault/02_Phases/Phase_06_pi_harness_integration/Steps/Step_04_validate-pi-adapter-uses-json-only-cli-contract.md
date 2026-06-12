---
note_type: step
template_version: 2
contract_version: 1
title: Validate Pi adapter uses JSON only CLI contract
step_id: STEP-06-04
phase: '[[02_Phases/Phase_06_pi_harness_integration/Phase|Phase 06 pi harness integration]]'
status: planned
owner: ''
created: '2026-06-12'
updated: '2026-06-12'
depends_on:
  - '[[02_Phases/Phase_06_pi_harness_integration/Steps/Step_03_render-bucketed-findings-and-local-actions|Step 03 render-bucketed-findings-and-local-actions]]'
related_sessions: []
related_bugs: []
tags:
  - agent-vault
  - step
---

# Step 04 - Validate Pi adapter uses JSON only CLI contract

Use this note as a thin index for one executable step. Keep detail in companion notes so execution can load only the smallest note needed.

## Purpose

- Outcome: Validate Pi adapter uses JSON only CLI contract.
- Parent phase: [[02_Phases/Phase_06_pi_harness_integration/Phase|Phase 06 pi harness integration]].

## Required Reading

- [[02_Phases/Phase_06_pi_harness_integration/Phase|Phase 06 pi harness integration]]
- [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_04_validate-pi-adapter-uses-json-only-cli-contract/Execution_Brief|Execution Brief]]
- [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_04_validate-pi-adapter-uses-json-only-cli-contract/Validation_Plan|Validation Plan]]
- Phase-specific architecture/decision context: [[01_Architecture/Integration_Map|Integration Map]], [[01_Architecture/Code_Map|Code Map]], [[01_Architecture/System_Overview|System Overview]]

## Companion Notes

- [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_04_validate-pi-adapter-uses-json-only-cli-contract/Execution_Brief|Execution Brief]] - Why the step exists, prerequisites, likely code paths, and the smallest execution checklist.
- [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_04_validate-pi-adapter-uses-json-only-cli-contract/Validation_Plan|Validation Plan]] - Acceptance checks, commands, edge cases, and regression expectations.
- [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_04_validate-pi-adapter-uses-json-only-cli-contract/Implementation_Notes|Implementation Notes]] - Durable findings discovered while the step is being executed.
- [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_04_validate-pi-adapter-uses-json-only-cli-contract/Outcome|Outcome]] - Final result, validation evidence, and explicit follow-up.

## Agent-Managed Snapshot

<!-- AGENT-START:step-agent-managed-snapshot -->
- Status: planned
- Current owner: 
- Last touched: 2026-06-12
- Next action: Read [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_04_validate-pi-adapter-uses-json-only-cli-contract/Execution_Brief|Execution Brief]] and [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_04_validate-pi-adapter-uses-json-only-cli-contract/Validation_Plan|Validation Plan]].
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

- [[01_Architecture/Integration_Map|Integration Map]]
- [[01_Architecture/System_Overview|System Overview]]
- [[01_Architecture/Code_Map|Code Map]]

## Planning Detail

### Exact Outcome

Ensure adapter parses stdout JSON and treats stderr as diagnostics.

### Why It Matters

This step advances Phase 06 (Pi Harness Integration) by establishing a concrete boundary needed by later steps.

### Prerequisites and Dependencies

- Phase objective and constraints are understood from [[02_Phases/Phase_06_pi_harness_integration/Phase|Phase 06 pi harness integration]].
- Depends on: STEP-06-03 must be complete or intentionally skipped with a recorded rationale.
- Required architecture reading: [[01_Architecture/Integration_Map|Integration Map]], [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Code_Map|Code Map]].

### Starting Files and Directories

- src/pi/PiHarnessAdapter.ts

### Constraints and Non-Goals

- Invalid stdout JSON must be a clean adapter error.
- Preserve local-first behavior: no GitHub posting, no branch checkout, no working-tree mutation by default.
- Keep implementation small enough to validate before moving to the next step.

### Handoff Expectations

- Update Implementation_Notes with any discovered deviation from the plan.
- Record validation evidence in Outcome after execution.

## Refinement Addendum

<!-- AGENT-START:step-refinement-addendum -->
### Junior-Safe Success Condition
- Implement exactly this outcome: Ensure adapter parses stdout JSON and treats stderr as diagnostics.
- The step is complete only when validation evidence is recorded in the companion Outcome note and any deviations are captured in Implementation_Notes.

### Why This Matters To The Phase
- This step advances PHASE-06 by contributing to the phase workflow: Research Pi extension APIs, implement an adapter or documented stub, render Ravon JSON findings in Pi, and validate strict JSON-only CLI integration.
- Downstream effect: Confirms the integration contract established in Phase 03.

### Prerequisites And Required Reading
- Dependency state: Previous listed step/phase dependency must be complete, or the executor must record a skip rationale before coding.
- Required architecture/context before coding: [[01_Architecture/Integration_Map|Integration Map]], [[01_Architecture/Code_Map|Code Map]], [[01_Architecture/System_Overview|System Overview]].
- Read the companion Execution_Brief and Validation_Plan before editing files; update them if implementation reality changes.

### Concrete Starting Points
- Start in: Adapter tests, CLI JSON fixtures, stderr/stdout capture helpers.
- Implementation detail: Validate the adapter treats stdout as JSON only, stderr as diagnostics, and handles CLI nonzero/malformed JSON without crashing or mutating files.
- If a listed file does not exist yet, create the smallest module that matches [[01_Architecture/Code_Map|Code Map]] rather than inventing a parallel layout.

### Constraints And Non-Goals
- Read installed Pi docs/examples during Step 06-01 before choosing implementation shape.
- Pi adapter must not duplicate review logic; it invokes CLI `--json` or a shared core boundary.
- stderr is diagnostics only; stdout is JSON input for the adapter.
- If Pi API support is unavailable, ship a documented stub rather than guessing.
- Non-goal for this step: do not pull in later-phase behavior unless the current step explicitly names it.

### Validation And Manual Checks
- Required validation: Tests for valid JSON stdout, stderr diagnostics, malformed stdout, nonzero exit, and no parsing of human default output.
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
- Integration touchpoints: Confirms the integration contract established in Phase 03.
- Handoff expectation: Outcome note includes commands run, pass/fail status, files changed, and follow-up work.
- Blockers/decisions: Step 06-01 must produce concrete Pi API findings before adapter implementation steps proceed.

### Junior Readiness Verdict
- Pass: a first-day junior developer can execute this step by following this note plus the companion Execution_Brief and Validation_Plan, stopping on the listed blockers.
<!-- AGENT-END:step-refinement-addendum -->
