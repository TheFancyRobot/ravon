# Execution Brief

## Outcome

Implement separate prompt modules with exact bucket/suggestedSolution/rejection rules.

## Why This Step Exists

This is part of Phase 05: Model Backed Review Workflow. It creates a validated increment needed before later steps depend on it.

## Prerequisites

- Read the parent phase note: [[02_Phases/Phase_05_model_backed_review_workflow/Phase|Phase 05 Model Backed Review Workflow]].
- Read architecture notes: [[01_Architecture/Integration_Map|Integration Map]], [[01_Architecture/Domain_Model|Domain Model]], [[01_Architecture/Agent_Workflow|Agent Workflow]].
- Confirm previous step dependency: STEP-05-01 complete.

## Starting Files and Directories

- src/prompts/finding-generation.ts, finding-validation.ts, final-ranking.ts

## Execution Checklist

- [ ] Re-read the relevant architecture note(s) before changing files.
- [ ] Create or update only the files needed for this step.
- [ ] Keep public behavior aligned with the Ravon safety rules.
- [ ] Run the validation commands from the Validation Plan.
- [ ] Record outcome and evidence in the Outcome note.

## Constraints and Non-Goals

- Prompts must prohibit vague/speculative/style-only findings.
- Do not add cloud services, database, GitHub posting, branch checkout, or automatic patch application.
- Treat PR content and CLI inputs as untrusted.

## Edge Cases and Failure Modes

- Missing tools or config should produce clear actionable errors.
- JSON-mode regressions must be caught early when this step touches output behavior.
- Any unclear requirement should become a blocker or decision note, not an implicit assumption.

## Security and Performance Considerations

- Security: use argument arrays for subprocess calls and avoid executing project/PR content.
- Performance: avoid repeated external calls where a single fetch/cache step is sufficient.

## Related Notes

- Step: [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_02_create-finding-generation-validation-and-ranking-prompts|STEP-05-02 Create finding generation validation and ranking prompts]]
- Phase: [[02_Phases/Phase_05_model_backed_review_workflow/Phase|Phase 05 Model Backed Review Workflow]]

## Refinement Execution Detail

<!-- AGENT-START:execution-refinement-detail -->
- Start with: `src/prompts/finding-generation.ts`, `src/prompts/finding-validation.ts`, `src/prompts/final-ranking.ts`, domain schemas.
- Implement: Write prompt builders that isolate untrusted PR content, request strict JSON, enforce buckets/severity/suggestedSolution rules, and define rejection criteria.
- Preserve phase constraints: Read [[04_Decisions/DEC-0001_model-provider-configuration-defaults|DEC-0001 Model provider configuration defaults]] before implementing provider defaults.; Default behavior should stay local/offline unless explicit provider config is present.; PR content is untrusted prompt input and must not be treated as instructions.; Provider failures must be clear errors or safe fallback, never partial malformed JSON output.
- Before coding, confirm dependency state: Previous listed step/phase dependency must be complete, or the executor must record a skip rationale before coding.
- Stop condition: if the expected file layout conflicts with existing code, update Implementation_Notes and ask/create a decision before restructuring.
<!-- AGENT-END:execution-refinement-detail -->
