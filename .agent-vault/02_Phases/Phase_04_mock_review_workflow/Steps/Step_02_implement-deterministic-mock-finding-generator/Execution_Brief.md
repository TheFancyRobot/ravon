# Execution Brief

## Outcome

Generate stable rule-based findings from diff/files to prove pipeline before LLM.

## Why This Step Exists

This is part of Phase 04: Mock Review Workflow. It creates a validated increment needed before later steps depend on it.

## Prerequisites

- Read the parent phase note: [[02_Phases/Phase_04_mock_review_workflow/Phase|Phase 04 Mock Review Workflow]].
- Read architecture notes: [[01_Architecture/Agent_Workflow|Agent Workflow]], [[01_Architecture/Domain_Model|Domain Model]], [[01_Architecture/Code_Map|Code Map]].
- Confirm previous step dependency: STEP-04-01 complete.

## Starting Files and Directories

- src/review/FindingGenerator.ts

## Execution Checklist

- [ ] Re-read the relevant architecture note(s) before changing files.
- [ ] Create or update only the files needed for this step.
- [ ] Keep public behavior aligned with the Ravon safety rules.
- [ ] Run the validation commands from the Validation Plan.
- [ ] Record outcome and evidence in the Outcome note.

## Constraints and Non-Goals

- Findings must include evidence and specific suggestedSolution.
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

- Step: [[02_Phases/Phase_04_mock_review_workflow/Steps/Step_02_implement-deterministic-mock-finding-generator|STEP-04-02 Implement deterministic mock finding generator]]
- Phase: [[02_Phases/Phase_04_mock_review_workflow/Phase|Phase 04 Mock Review Workflow]]

## Refinement Execution Detail

<!-- AGENT-START:execution-refinement-detail -->
- Start with: `src/review/FindingGenerator.ts`, `src/review/MockFindingGenerator.ts`, tests with diff fixtures.
- Implement: Create deterministic evidence-backed mock findings from file/diff patterns such as TODO/FIXME, skipped tests, risky config changes, or obvious console/debug leftovers.
- Preserve phase constraints: Mock findings must be deterministic and evidence-backed, not random or speculative.; The MVP must keep local-only safety defaults.; Do not introduce real LLM/provider calls in this phase.; Default, JSON, markdown, and dump flows must share the same core pipeline boundaries.
- Before coding, confirm dependency state: Previous listed step/phase dependency must be complete, or the executor must record a skip rationale before coding.
- Stop condition: if the expected file layout conflicts with existing code, update Implementation_Notes and ask/create a decision before restructuring.
<!-- AGENT-END:execution-refinement-detail -->
