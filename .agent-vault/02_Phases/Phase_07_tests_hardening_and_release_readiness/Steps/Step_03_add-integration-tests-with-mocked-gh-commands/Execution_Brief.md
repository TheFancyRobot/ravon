# Execution Brief

## Outcome

Mock gh executable/path to test fetch/dump/review flows without GitHub.

## Why This Step Exists

This is part of Phase 07: Tests Hardening and Release Readiness. It creates a validated increment needed before later steps depend on it.

## Prerequisites

- Read the parent phase note: [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Phase|Phase 07 Tests Hardening and Release Readiness]].
- Read architecture notes: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Domain_Model|Domain Model]], [[01_Architecture/Agent_Workflow|Agent Workflow]].
- Confirm previous step dependency: STEP-07-02 complete.

## Starting Files and Directories

- test/integration, test/fixtures

## Execution Checklist

- [ ] Re-read the relevant architecture note(s) before changing files.
- [ ] Create or update only the files needed for this step.
- [ ] Keep public behavior aligned with the Ravon safety rules.
- [ ] Run the validation commands from the Validation Plan.
- [ ] Record outcome and evidence in the Outcome note.

## Constraints and Non-Goals

- No real GitHub calls in CI tests.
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

- Step: [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Steps/Step_03_add-integration-tests-with-mocked-gh-commands|STEP-07-03 Add integration tests with mocked gh commands]]
- Phase: [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Phase|Phase 07 Tests Hardening and Release Readiness]]

## Refinement Execution Detail

<!-- AGENT-START:execution-refinement-detail -->
- Start with: `test/integration/`, fake `gh` executable fixtures, PATH injection helper.
- Implement: Add integration tests using mocked gh commands for repo view, auth status, pr view, api pagination, pr diff, dump and review flows.
- Preserve phase constraints: Tests should not require a real GitHub network call by default.; Mock gh via PATH/fixture executable rather than changing product code for tests.; Release docs must repeat safety defaults and JSON stdout contract.; Final verification should record exact commands and outcomes in Outcome notes.
- Before coding, confirm dependency state: Previous listed step/phase dependency must be complete, or the executor must record a skip rationale before coding.
- Stop condition: if the expected file layout conflicts with existing code, update Implementation_Notes and ask/create a decision before restructuring.
<!-- AGENT-END:execution-refinement-detail -->
