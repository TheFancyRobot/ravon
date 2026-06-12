---
note_type: step
template_version: 2
contract_version: 1
title: Implement Markdown reporter with populated buckets only
step_id: STEP-03-04
phase: '[[02_Phases/Phase_03_domain_model_and_reporting/Phase|Phase 03 domain model and reporting]]'
status: planned
owner: ''
created: '2026-06-12'
updated: '2026-06-12'
depends_on:
  - '[[02_Phases/Phase_03_domain_model_and_reporting/Steps/Step_03_implement-json-reporter-with-machine-readable-guarantees|Step 03 implement-json-reporter-with-machine-readable-guarantees]]'
related_sessions: []
related_bugs: []
tags:
  - agent-vault
  - step
---

# Step 04 - Implement Markdown reporter with populated buckets only

Use this note as a thin index for one executable step. Keep detail in companion notes so execution can load only the smallest note needed.

## Purpose

- Outcome: Implement Markdown reporter with populated buckets only.
- Parent phase: [[02_Phases/Phase_03_domain_model_and_reporting/Phase|Phase 03 domain model and reporting]].

## Required Reading

- [[02_Phases/Phase_03_domain_model_and_reporting/Phase|Phase 03 domain model and reporting]]
- [[02_Phases/Phase_03_domain_model_and_reporting/Steps/Step_04_implement-markdown-reporter-with-populated-buckets-only/Execution_Brief|Execution Brief]]
- [[02_Phases/Phase_03_domain_model_and_reporting/Steps/Step_04_implement-markdown-reporter-with-populated-buckets-only/Validation_Plan|Validation Plan]]
- Phase-specific architecture/decision context: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Domain_Model|Domain Model]], [[01_Architecture/Code_Map|Code Map]]

## Companion Notes

- [[02_Phases/Phase_03_domain_model_and_reporting/Steps/Step_04_implement-markdown-reporter-with-populated-buckets-only/Execution_Brief|Execution Brief]] - Why the step exists, prerequisites, likely code paths, and the smallest execution checklist.
- [[02_Phases/Phase_03_domain_model_and_reporting/Steps/Step_04_implement-markdown-reporter-with-populated-buckets-only/Validation_Plan|Validation Plan]] - Acceptance checks, commands, edge cases, and regression expectations.
- [[02_Phases/Phase_03_domain_model_and_reporting/Steps/Step_04_implement-markdown-reporter-with-populated-buckets-only/Implementation_Notes|Implementation Notes]] - Durable findings discovered while the step is being executed.
- [[02_Phases/Phase_03_domain_model_and_reporting/Steps/Step_04_implement-markdown-reporter-with-populated-buckets-only/Outcome|Outcome]] - Final result, validation evidence, and explicit follow-up.

## Agent-Managed Snapshot

<!-- AGENT-START:step-agent-managed-snapshot -->
- Status: planned
- Current owner: 
- Last touched: 2026-06-12
- Next action: Read [[02_Phases/Phase_03_domain_model_and_reporting/Steps/Step_04_implement-markdown-reporter-with-populated-buckets-only/Execution_Brief|Execution Brief]] and [[02_Phases/Phase_03_domain_model_and_reporting/Steps/Step_04_implement-markdown-reporter-with-populated-buckets-only/Validation_Plan|Validation Plan]].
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

- [[01_Architecture/Domain_Model|Domain Model]]
- [[01_Architecture/Code_Map|Code Map]]
- [[01_Architecture/System_Overview|System Overview]]

## Planning Detail

### Exact Outcome

Render the required markdown format with only non-empty bucket sections and suggested solutions.

### Why It Matters

This step advances Phase 03 (Domain Model and Reporting) by establishing a concrete boundary needed by later steps.

### Prerequisites and Dependencies

- Phase objective and constraints are understood from [[02_Phases/Phase_03_domain_model_and_reporting/Phase|Phase 03 domain model and reporting]].
- Depends on: STEP-03-03 must be complete or intentionally skipped with a recorded rationale.
- Required architecture reading: [[01_Architecture/Domain_Model|Domain Model]], [[01_Architecture/Code_Map|Code Map]], [[01_Architecture/System_Overview|System Overview]].

### Starting Files and Directories

- src/report/MarkdownReporter.ts

### Constraints and Non-Goals

- Do not render empty buckets or praise/no-issues sections.
- Preserve local-first behavior: no GitHub posting, no branch checkout, no working-tree mutation by default.
- Keep implementation small enough to validate before moving to the next step.

### Handoff Expectations

- Update Implementation_Notes with any discovered deviation from the plan.
- Record validation evidence in Outcome after execution.

## Refinement Addendum

<!-- AGENT-START:step-refinement-addendum -->
### Junior-Safe Success Condition
- Implement exactly this outcome: Render the required markdown format with only non-empty bucket sections and suggested solutions.
- The step is complete only when validation evidence is recorded in the companion Outcome note and any deviations are captured in Implementation_Notes.

### Why This Matters To The Phase
- This step advances PHASE-03 by contributing to the phase workflow: Define domain invariants and output contracts before wiring the end-to-end review pipeline.
- Downstream effect: Human-facing report format used by CLI and release documentation.

### Prerequisites And Required Reading
- Dependency state: Previous listed step/phase dependency must be complete, or the executor must record a skip rationale before coding.
- Required architecture/context before coding: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Domain_Model|Domain Model]], [[01_Architecture/Code_Map|Code Map]].
- Read the companion Execution_Brief and Validation_Plan before editing files; update them if implementation reality changes.

### Concrete Starting Points
- Start in: `src/report/MarkdownReporter.ts`, markdown fixtures/snapshots.
- Implementation detail: Render PR summary, risk/counts, populated bucket sections only, findings with evidence/location/suggestedSolution, and report footer paths.
- If a listed file does not exist yet, create the smallest module that matches [[01_Architecture/Code_Map|Code Map]] rather than inventing a parallel layout.

### Constraints And Non-Goals
- Empty buckets must not appear in output.
- Each finding belongs to exactly one bucket using documented precedence.
- `--json` stdout must be parseable JSON and contain no logs.
- Report/cache stores may create `.ravon/` directories but must not edit source files.
- Non-goal for this step: do not pull in later-phase behavior unless the current step explicitly names it.

### Validation And Manual Checks
- Required validation: Snapshot non-empty buckets, empty review, multi-bucket precedence order, and escaping of untrusted PR text.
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
- Integration touchpoints: Human-facing report format used by CLI and release documentation.
- Handoff expectation: Outcome note includes commands run, pass/fail status, files changed, and follow-up work.
- Blockers/decisions: No known blocker beyond listed dependencies; stop and record a blocker if reality conflicts with the vault notes.

### Junior Readiness Verdict
- Pass: a first-day junior developer can execute this step by following this note plus the companion Execution_Brief and Validation_Plan, stopping on the listed blockers.
<!-- AGENT-END:step-refinement-addendum -->
