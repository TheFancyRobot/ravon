---
note_type: step
template_version: 2
contract_version: 1
title: Implement bucket grouping and risk scoring
step_id: STEP-04-03
phase: '[[02_Phases/Phase_04_mock_review_workflow/Phase|Phase 04 mock review workflow]]'
status: planned
owner: ''
created: '2026-06-12'
updated: '2026-06-12'
depends_on:
  - '[[02_Phases/Phase_04_mock_review_workflow/Steps/Step_02_implement-deterministic-mock-finding-generator|Step 02 implement-deterministic-mock-finding-generator]]'
related_sessions: []
related_bugs: []
tags:
  - agent-vault
  - step
---

# Step 03 - Implement bucket grouping and risk scoring

Use this note as a thin index for one executable step. Keep detail in companion notes so execution can load only the smallest note needed.

## Purpose

- Outcome: Implement bucket grouping and risk scoring.
- Parent phase: [[02_Phases/Phase_04_mock_review_workflow/Phase|Phase 04 mock review workflow]].

## Required Reading

- [[02_Phases/Phase_04_mock_review_workflow/Phase|Phase 04 mock review workflow]]
- [[02_Phases/Phase_04_mock_review_workflow/Steps/Step_03_implement-bucket-grouping-and-risk-scoring/Execution_Brief|Execution Brief]]
- [[02_Phases/Phase_04_mock_review_workflow/Steps/Step_03_implement-bucket-grouping-and-risk-scoring/Validation_Plan|Validation Plan]]
- Phase-specific architecture/decision context: [[01_Architecture/Agent_Workflow|Agent Workflow]], [[01_Architecture/Domain_Model|Domain Model]], [[01_Architecture/Code_Map|Code Map]]

## Companion Notes

- [[02_Phases/Phase_04_mock_review_workflow/Steps/Step_03_implement-bucket-grouping-and-risk-scoring/Execution_Brief|Execution Brief]] - Why the step exists, prerequisites, likely code paths, and the smallest execution checklist.
- [[02_Phases/Phase_04_mock_review_workflow/Steps/Step_03_implement-bucket-grouping-and-risk-scoring/Validation_Plan|Validation Plan]] - Acceptance checks, commands, edge cases, and regression expectations.
- [[02_Phases/Phase_04_mock_review_workflow/Steps/Step_03_implement-bucket-grouping-and-risk-scoring/Implementation_Notes|Implementation Notes]] - Durable findings discovered while the step is being executed.
- [[02_Phases/Phase_04_mock_review_workflow/Steps/Step_03_implement-bucket-grouping-and-risk-scoring/Outcome|Outcome]] - Final result, validation evidence, and explicit follow-up.

## Agent-Managed Snapshot

<!-- AGENT-START:step-agent-managed-snapshot -->
- Status: planned
- Current owner: 
- Last touched: 2026-06-12
- Next action: Read [[02_Phases/Phase_04_mock_review_workflow/Steps/Step_03_implement-bucket-grouping-and-risk-scoring/Execution_Brief|Execution Brief]] and [[02_Phases/Phase_04_mock_review_workflow/Steps/Step_03_implement-bucket-grouping-and-risk-scoring/Validation_Plan|Validation Plan]].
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

- [[01_Architecture/Agent_Workflow|Agent Workflow]]
- [[01_Architecture/Domain_Model|Domain Model]]
- [[01_Architecture/Code_Map|Code Map]]

## Planning Detail

### Exact Outcome

Group findings into populated buckets and compute summary counts/risk.

### Why It Matters

This step advances Phase 04 (Mock Review Workflow) by establishing a concrete boundary needed by later steps.

### Prerequisites and Dependencies

- Phase objective and constraints are understood from [[02_Phases/Phase_04_mock_review_workflow/Phase|Phase 04 mock review workflow]].
- Depends on: STEP-04-02 must be complete or intentionally skipped with a recorded rationale.
- Required architecture reading: [[01_Architecture/Agent_Workflow|Agent Workflow]], [[01_Architecture/Domain_Model|Domain Model]], [[01_Architecture/Code_Map|Code Map]].

### Starting Files and Directories

- src/review/RiskScorer.ts, src/review/BucketClassifier.ts

### Constraints and Non-Goals

- Each finding has exactly one bucket.
- Preserve local-first behavior: no GitHub posting, no branch checkout, no working-tree mutation by default.
- Keep implementation small enough to validate before moving to the next step.

### Handoff Expectations

- Update Implementation_Notes with any discovered deviation from the plan.
- Record validation evidence in Outcome after execution.

## Refinement Addendum

<!-- AGENT-START:step-refinement-addendum -->
### Junior-Safe Success Condition
- Implement exactly this outcome: Group findings into populated buckets and compute summary counts/risk.
- The step is complete only when validation evidence is recorded in the companion Outcome note and any deviations are captured in Implementation_Notes.

### Why This Matters To The Phase
- This step advances PHASE-04 by contributing to the phase workflow: Assemble fetched context, run deterministic mock generation, classify/rank/group findings, wire the full local review command, and prove MVP end-to-end.
- Downstream effect: Connects generator output to reporters.

### Prerequisites And Required Reading
- Dependency state: Previous listed step/phase dependency must be complete, or the executor must record a skip rationale before coding.
- Required architecture/context before coding: [[01_Architecture/Agent_Workflow|Agent Workflow]], [[01_Architecture/Domain_Model|Domain Model]], [[01_Architecture/Code_Map|Code Map]].
- Read the companion Execution_Brief and Validation_Plan before editing files; update them if implementation reality changes.

### Concrete Starting Points
- Start in: `src/review/BucketClassifier.ts`, `src/review/RiskScorer.ts`, `src/review/FindingRanker.ts`, tests.
- Implementation detail: Apply precedence classification, dedupe/rank stable findings, group into populated buckets, and compute summary counts/risk from the domain rules.
- If a listed file does not exist yet, create the smallest module that matches [[01_Architecture/Code_Map|Code Map]] rather than inventing a parallel layout.

### Constraints And Non-Goals
- Mock findings must be deterministic and evidence-backed, not random or speculative.
- The MVP must keep local-only safety defaults.
- Do not introduce real LLM/provider calls in this phase.
- Default, JSON, markdown, and dump flows must share the same core pipeline boundaries.
- Non-goal for this step: do not pull in later-phase behavior unless the current step explicitly names it.

### Validation And Manual Checks
- Required validation: Unit tests for security precedence, duplicate rejection, severity ordering, empty findings low risk, and 3+ warnings high risk.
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
- Integration touchpoints: Connects generator output to reporters.
- Handoff expectation: Outcome note includes commands run, pass/fail status, files changed, and follow-up work.
- Blockers/decisions: No known blocker beyond listed dependencies; stop and record a blocker if reality conflicts with the vault notes.

### Junior Readiness Verdict
- Pass: a first-day junior developer can execute this step by following this note plus the companion Execution_Brief and Validation_Plan, stopping on the listed blockers.
<!-- AGENT-END:step-refinement-addendum -->
