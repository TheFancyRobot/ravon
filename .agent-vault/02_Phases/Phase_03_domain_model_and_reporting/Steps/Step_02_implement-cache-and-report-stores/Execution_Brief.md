# Execution Brief

## Outcome

Implement directory creation and writes for `.ravon/cache/gh/` and `.ravon/reports/`.

## Why This Step Exists

This is part of Phase 03: Domain Model and Reporting. It creates a validated increment needed before later steps depend on it.

## Prerequisites

- Read the parent phase note: [[02_Phases/Phase_03_domain_model_and_reporting/Phase|Phase 03 Domain Model and Reporting]].
- Read architecture notes: [[01_Architecture/Domain_Model|Domain Model]], [[01_Architecture/Code_Map|Code Map]], [[01_Architecture/System_Overview|System Overview]].
- Confirm previous step dependency: STEP-03-01 complete.

## Starting Files and Directories

- src/fs/CacheStore.ts, src/fs/ReportStore.ts

## Execution Checklist

- [ ] Re-read the relevant architecture note(s) before changing files.
- [ ] Create or update only the files needed for this step.
- [ ] Keep public behavior aligned with the Ravon safety rules.
- [ ] Run the validation commands from the Validation Plan.
- [ ] Record outcome and evidence in the Outcome note.

## Constraints and Non-Goals

- Never write outside `.ravon/` for runtime artifacts.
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

- Step: [[02_Phases/Phase_03_domain_model_and_reporting/Steps/Step_02_implement-cache-and-report-stores|STEP-03-02 Implement cache and report stores]]
- Phase: [[02_Phases/Phase_03_domain_model_and_reporting/Phase|Phase 03 Domain Model and Reporting]]

## Refinement Execution Detail

<!-- AGENT-START:execution-refinement-detail -->
- Start with: `src/fs/CacheStore.ts`, `src/fs/ReportStore.ts`, `src/fs/index.ts`, filesystem tests using temp dirs.
- Implement: Implement safe directory creation and writes for `.ravon/cache/gh/` and `.ravon/reports/` without touching source files or requiring global state.
- Preserve phase constraints: Empty buckets must not appear in output.; Each finding belongs to exactly one bucket using documented precedence.; `--json` stdout must be parseable JSON and contain no logs.; Report/cache stores may create `.ravon/` directories but must not edit source files.
- Before coding, confirm dependency state: Previous listed step/phase dependency must be complete, or the executor must record a skip rationale before coding.
- Stop condition: if the expected file layout conflicts with existing code, update Implementation_Notes and ask/create a decision before restructuring.
<!-- AGENT-END:execution-refinement-detail -->
