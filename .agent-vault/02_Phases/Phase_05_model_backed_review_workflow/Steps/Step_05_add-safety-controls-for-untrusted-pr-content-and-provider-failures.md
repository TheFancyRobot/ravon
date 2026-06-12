---
note_type: step
template_version: 2
contract_version: 1
title: Add safety controls for untrusted PR content and provider failures
step_id: STEP-05-05
phase: '[[02_Phases/Phase_05_model_backed_review_workflow/Phase|Phase 05 model backed review workflow]]'
status: planned
owner: ''
created: '2026-06-12'
updated: '2026-06-12'
depends_on:
  - '[[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_04_implement-validation-deduping-and-bucket-classification|Step 04 implement-validation-deduping-and-bucket-classification]]'
related_sessions: []
related_bugs: []
tags:
  - agent-vault
  - step
---

# Step 05 - Add safety controls for untrusted PR content and provider failures

Use this note as a thin index for one executable step. Keep detail in companion notes so execution can load only the smallest note needed.

## Purpose

- Outcome: Add safety controls for untrusted PR content and provider failures.
- Parent phase: [[02_Phases/Phase_05_model_backed_review_workflow/Phase|Phase 05 model backed review workflow]].

## Required Reading

- [[02_Phases/Phase_05_model_backed_review_workflow/Phase|Phase 05 model backed review workflow]]
- [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_05_add-safety-controls-for-untrusted-pr-content-and-provider-failures/Execution_Brief|Execution Brief]]
- [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_05_add-safety-controls-for-untrusted-pr-content-and-provider-failures/Validation_Plan|Validation Plan]]
- Phase-specific architecture/decision context: [[01_Architecture/Integration_Map|Integration Map]], [[01_Architecture/Domain_Model|Domain Model]], [[01_Architecture/Agent_Workflow|Agent Workflow]], [[04_Decisions/DEC-0001_model-provider-configuration-defaults|DEC-0001 Model provider configuration defaults]]

## Companion Notes

- [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_05_add-safety-controls-for-untrusted-pr-content-and-provider-failures/Execution_Brief|Execution Brief]] - Why the step exists, prerequisites, likely code paths, and the smallest execution checklist.
- [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_05_add-safety-controls-for-untrusted-pr-content-and-provider-failures/Validation_Plan|Validation Plan]] - Acceptance checks, commands, edge cases, and regression expectations.
- [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_05_add-safety-controls-for-untrusted-pr-content-and-provider-failures/Implementation_Notes|Implementation Notes]] - Durable findings discovered while the step is being executed.
- [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_05_add-safety-controls-for-untrusted-pr-content-and-provider-failures/Outcome|Outcome]] - Final result, validation evidence, and explicit follow-up.

## Agent-Managed Snapshot

<!-- AGENT-START:step-agent-managed-snapshot -->
- Status: planned
- Current owner: 
- Last touched: 2026-06-12
- Next action: Read [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_05_add-safety-controls-for-untrusted-pr-content-and-provider-failures/Execution_Brief|Execution Brief]] and [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_05_add-safety-controls-for-untrusted-pr-content-and-provider-failures/Validation_Plan|Validation Plan]].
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
- [[01_Architecture/Domain_Model|Domain Model]]
- [[01_Architecture/Agent_Workflow|Agent Workflow]]

## Planning Detail

### Exact Outcome

Ensure prompts treat PR content as untrusted and failures route to clear stderr/errors.

### Why It Matters

This step advances Phase 05 (Model Backed Review Workflow) by establishing a concrete boundary needed by later steps.

### Prerequisites and Dependencies

- Phase objective and constraints are understood from [[02_Phases/Phase_05_model_backed_review_workflow/Phase|Phase 05 model backed review workflow]].
- Depends on: STEP-05-04 must be complete or intentionally skipped with a recorded rationale.
- Required architecture reading: [[01_Architecture/Integration_Map|Integration Map]], [[01_Architecture/Domain_Model|Domain Model]], [[01_Architecture/Agent_Workflow|Agent Workflow]].

### Starting Files and Directories

- src/review/, src/model/, src/cli/commands/review-pr.ts

### Constraints and Non-Goals

- Do not execute code from PR content; never interpolate it into commands.
- Preserve local-first behavior: no GitHub posting, no branch checkout, no working-tree mutation by default.
- Keep implementation small enough to validate before moving to the next step.

### Handoff Expectations

- Update Implementation_Notes with any discovered deviation from the plan.
- Record validation evidence in Outcome after execution.

## Refinement Addendum

<!-- AGENT-START:step-refinement-addendum -->
### Junior-Safe Success Condition
- Implement exactly this outcome: Ensure prompts treat PR content as untrusted and failures route to clear stderr/errors.
- The step is complete only when validation evidence is recorded in the companion Outcome note and any deviations are captured in Implementation_Notes.

### Why This Matters To The Phase
- This step advances PHASE-05 by contributing to the phase workflow: Introduce provider abstraction/config, prompt modules, LLM JSON parsing, validation/dedup/ranking, and safety controls while preserving the mock/offline path.
- Downstream effect: Final gate before exposing model-backed review broadly.

### Prerequisites And Required Reading
- Dependency state: Previous listed step/phase dependency must be complete, or the executor must record a skip rationale before coding.
- Required architecture/context before coding: [[01_Architecture/Integration_Map|Integration Map]], [[01_Architecture/Domain_Model|Domain Model]], [[01_Architecture/Agent_Workflow|Agent Workflow]], [[04_Decisions/DEC-0001_model-provider-configuration-defaults|DEC-0001 Model provider configuration defaults]].
- Read the companion Execution_Brief and Validation_Plan before editing files; update them if implementation reality changes.

### Concrete Starting Points
- Start in: Prompt modules, provider error handling, CLI error/output plumbing, logging utilities.
- Implementation detail: Add safety controls for prompt injection, untrusted PR content, provider failures, retries/timeouts if implemented, redaction, and fallback/error behavior.
- If a listed file does not exist yet, create the smallest module that matches [[01_Architecture/Code_Map|Code Map]] rather than inventing a parallel layout.

### Constraints And Non-Goals
- Read [[04_Decisions/DEC-0001_model-provider-configuration-defaults|DEC-0001 Model provider configuration defaults]] before implementing provider defaults.
- Default behavior should stay local/offline unless explicit provider config is present.
- PR content is untrusted prompt input and must not be treated as instructions.
- Provider failures must be clear errors or safe fallback, never partial malformed JSON output.
- Non-goal for this step: do not pull in later-phase behavior unless the current step explicitly names it.

### Validation And Manual Checks
- Required validation: Tests prove malicious PR text cannot alter system prompt boundaries, secrets are redacted, provider failures do not emit partial JSON stdout, and offline stub path still works.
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
- Integration touchpoints: Final gate before exposing model-backed review broadly.
- Handoff expectation: Outcome note includes commands run, pass/fail status, files changed, and follow-up work.
- Blockers/decisions: Read DEC-0001 and keep stub/offline default unless that proposed decision is superseded.

### Junior Readiness Verdict
- Pass: a first-day junior developer can execute this step by following this note plus the companion Execution_Brief and Validation_Plan, stopping on the listed blockers.
<!-- AGENT-END:step-refinement-addendum -->
