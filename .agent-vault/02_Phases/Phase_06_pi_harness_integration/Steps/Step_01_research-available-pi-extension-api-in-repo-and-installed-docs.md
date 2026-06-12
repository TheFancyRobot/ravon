---
note_type: step
template_version: 2
contract_version: 1
title: Research available Pi extension API in repo and installed docs
step_id: STEP-06-01
phase: '[[02_Phases/Phase_06_pi_harness_integration/Phase|Phase 06 pi harness integration]]'
status: planned
owner: ''
created: '2026-06-12'
updated: '2026-06-12'
depends_on:
  - '[[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_05_add-safety-controls-for-untrusted-pr-content-and-provider-failures|Step 05 add-safety-controls-for-untrusted-pr-content-and-provider-failures]]'
related_sessions: []
related_bugs: []
tags:
  - agent-vault
  - step
---

# Step 01 - Research available Pi extension API in repo and installed docs

Use this note as a thin index for one executable step. Keep detail in companion notes so execution can load only the smallest note needed.

## Purpose

- Outcome: Research available Pi extension API in repo and installed docs.
- Parent phase: [[02_Phases/Phase_06_pi_harness_integration/Phase|Phase 06 pi harness integration]].

## Required Reading

- [[02_Phases/Phase_06_pi_harness_integration/Phase|Phase 06 pi harness integration]]
- [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_01_research-available-pi-extension-api-in-repo-and-installed-docs/Execution_Brief|Execution Brief]]
- [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_01_research-available-pi-extension-api-in-repo-and-installed-docs/Validation_Plan|Validation Plan]]
- Phase-specific architecture/decision context: [[01_Architecture/Integration_Map|Integration Map]], [[01_Architecture/Code_Map|Code Map]], [[01_Architecture/System_Overview|System Overview]]

## Companion Notes

- [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_01_research-available-pi-extension-api-in-repo-and-installed-docs/Execution_Brief|Execution Brief]] - Why the step exists, prerequisites, likely code paths, and the smallest execution checklist.
- [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_01_research-available-pi-extension-api-in-repo-and-installed-docs/Validation_Plan|Validation Plan]] - Acceptance checks, commands, edge cases, and regression expectations.
- [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_01_research-available-pi-extension-api-in-repo-and-installed-docs/Implementation_Notes|Implementation Notes]] - Durable findings discovered while the step is being executed.
- [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_01_research-available-pi-extension-api-in-repo-and-installed-docs/Outcome|Outcome]] - Final result, validation evidence, and explicit follow-up.

## Agent-Managed Snapshot

<!-- AGENT-START:step-agent-managed-snapshot -->
- Status: planned
- Current owner: 
- Last touched: 2026-06-12
- Next action: Read [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_01_research-available-pi-extension-api-in-repo-and-installed-docs/Execution_Brief|Execution Brief]] and [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_01_research-available-pi-extension-api-in-repo-and-installed-docs/Validation_Plan|Validation Plan]].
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

Read Pi docs/examples to decide whether to implement extension or documented stub.

### Why It Matters

This step advances Phase 06 (Pi Harness Integration) by establishing a concrete boundary needed by later steps.

### Prerequisites and Dependencies

- Phase objective and constraints are understood from [[02_Phases/Phase_06_pi_harness_integration/Phase|Phase 06 pi harness integration]].
- Depends on: None; first step in phase.
- Required architecture reading: [[01_Architecture/Integration_Map|Integration Map]], [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Code_Map|Code Map]].

### Starting Files and Directories

- Pi docs under installed pi package, src/pi/

### Constraints and Non-Goals

- Do not guess unavailable APIs.
- Preserve local-first behavior: no GitHub posting, no branch checkout, no working-tree mutation by default.
- Keep implementation small enough to validate before moving to the next step.

### Handoff Expectations

- Update Implementation_Notes with any discovered deviation from the plan.
- Record validation evidence in Outcome after execution.

## Refinement Addendum

<!-- AGENT-START:step-refinement-addendum -->
### Junior-Safe Success Condition
- Implement exactly this outcome: Read Pi docs/examples to decide whether to implement extension or documented stub.
- The step is complete only when validation evidence is recorded in the companion Outcome note and any deviations are captured in Implementation_Notes.

### Why This Matters To The Phase
- This step advances PHASE-06 by contributing to the phase workflow: Research Pi extension APIs, implement an adapter or documented stub, render Ravon JSON findings in Pi, and validate strict JSON-only CLI integration.
- Downstream effect: Prevents later steps from guessing undocumented Pi APIs.

### Prerequisites And Required Reading
- Dependency state: Previous listed step/phase dependency must be complete, or the executor must record a skip rationale before coding.
- Required architecture/context before coding: [[01_Architecture/Integration_Map|Integration Map]], [[01_Architecture/Code_Map|Code Map]], [[01_Architecture/System_Overview|System Overview]].
- Read the companion Execution_Brief and Validation_Plan before editing files; update them if implementation reality changes.

### Concrete Starting Points
- Start in: Pi docs at `/Users/dino/.nvm/versions/node/v24.15.0/lib/node_modules/@earendil-works/pi-coding-agent/README.md`, related `docs/` and `examples/`, plus `src/pi/` planning notes.
- Implementation detail: Research current Pi extension/SDK APIs and decide whether implementation should be a real adapter, extension package, command shim, or documented stub.
- If a listed file does not exist yet, create the smallest module that matches [[01_Architecture/Code_Map|Code Map]] rather than inventing a parallel layout.

### Constraints And Non-Goals
- Read installed Pi docs/examples during Step 06-01 before choosing implementation shape.
- Pi adapter must not duplicate review logic; it invokes CLI `--json` or a shared core boundary.
- stderr is diagnostics only; stdout is JSON input for the adapter.
- If Pi API support is unavailable, ship a documented stub rather than guessing.
- Non-goal for this step: do not pull in later-phase behavior unless the current step explicitly names it.

### Validation And Manual Checks
- Required validation: Record exact docs/examples read, chosen API surface, unknowns, and a go/no-go recommendation in Implementation_Notes/Outcome before writing adapter code.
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
- Integration touchpoints: Prevents later steps from guessing undocumented Pi APIs.
- Handoff expectation: Outcome note includes commands run, pass/fail status, files changed, and follow-up work.
- Blockers/decisions: No known blocker beyond listed dependencies; stop and record a blocker if reality conflicts with the vault notes.

### Junior Readiness Verdict
- Pass: a first-day junior developer can execute this step by following this note plus the companion Execution_Brief and Validation_Plan, stopping on the listed blockers.
<!-- AGENT-END:step-refinement-addendum -->
