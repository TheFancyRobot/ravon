# Execution Brief

## Outcome

Create adapter or stub for command id `ravon.reviewByNumber` that invokes CLI JSON mode.

## Why This Step Exists

This is part of Phase 06: Pi Harness Integration. It creates a validated increment needed before later steps depend on it.

## Prerequisites

- Read the parent phase note: [[02_Phases/Phase_06_pi_harness_integration/Phase|Phase 06 Pi Harness Integration]].
- Read architecture notes: [[01_Architecture/Integration_Map|Integration Map]], [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Code_Map|Code Map]].
- Confirm previous step dependency: STEP-06-01 complete.

## Starting Files and Directories

- src/pi/PiHarnessAdapter.ts, src/pi/manifest.ts

## Execution Checklist

- [ ] Re-read the relevant architecture note(s) before changing files.
- [ ] Create or update only the files needed for this step.
- [ ] Keep public behavior aligned with the Ravon safety rules.
- [ ] Run the validation commands from the Validation Plan.
- [ ] Record outcome and evidence in the Outcome note.

## Constraints and Non-Goals

- Adapter must not implement review logic.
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

- Step: [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_02_implement-minimal-adapter-or-documented-stub|STEP-06-02 Implement minimal adapter or documented stub]]
- Phase: [[02_Phases/Phase_06_pi_harness_integration/Phase|Phase 06 Pi Harness Integration]]

## Refinement Execution Detail

<!-- AGENT-START:execution-refinement-detail -->
- Start with: `src/pi/PiHarnessAdapter.ts`, `src/pi/manifest.ts`, docs from Step 06-01.
- Implement: Implement the minimal confirmed adapter or a clear documented stub for command id `ravon.reviewByNumber` that invokes Ravon with `--json`.
- Preserve phase constraints: Read installed Pi docs/examples during Step 06-01 before choosing implementation shape.; Pi adapter must not duplicate review logic; it invokes CLI `--json` or a shared core boundary.; stderr is diagnostics only; stdout is JSON input for the adapter.; If Pi API support is unavailable, ship a documented stub rather than guessing.
- Before coding, confirm dependency state: Previous listed step/phase dependency must be complete, or the executor must record a skip rationale before coding.
- Stop condition: if the expected file layout conflicts with existing code, update Implementation_Notes and ask/create a decision before restructuring.
<!-- AGENT-END:execution-refinement-detail -->
