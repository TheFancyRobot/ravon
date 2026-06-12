# Execution Brief

## Outcome

Create the CLI entry point and route `ravon <pr>`, `ravon doctor`, `--json`, `--markdown`, and `--dump`.

## Why This Step Exists

This is part of Phase 01: Foundation and CLI Core. It creates a validated increment needed before later steps depend on it.

## Prerequisites

- Read the parent phase note: [[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 Foundation and CLI Core]].
- Read architecture notes: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Code_Map|Code Map]], [[01_Architecture/Agent_Workflow|Agent Workflow]].
- Confirm previous step dependency: STEP-01-01 complete.

## Starting Files and Directories

- src/cli/main.ts, src/cli/commands/

## Execution Checklist

- [ ] Re-read the relevant architecture note(s) before changing files.
- [ ] Create or update only the files needed for this step.
- [ ] Keep public behavior aligned with the Ravon safety rules.
- [ ] Run the validation commands from the Validation Plan.
- [ ] Record outcome and evidence in the Outcome note.

## Constraints and Non-Goals

- Do not fetch GitHub data until Phase 02 services exist.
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

- Step: [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_02_build-cli-parser-and-command-routing|STEP-01-02 Build CLI parser and command routing]]
- Phase: [[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 Foundation and CLI Core]]

## Refinement Execution Detail

<!-- AGENT-START:execution-refinement-detail -->
- Start with: `src/cli/main.ts`, `src/cli/args.ts`, `src/cli/commands/review-pr.ts`, `src/cli/commands/doctor.ts`, CLI tests under `test/cli/`.
- Implement: Parse `ravon <pr>`, `ravon doctor`, `--json`, `--markdown`, `--dump`, and help/error cases without fetching GitHub data yet.
- Preserve phase constraints: Use Bun + TypeScript + Effect from the beginning.; No GitHub posting, branch checkout, patch application, or working-tree mutation.; All machine-readable output must keep stdout JSON-only; diagnostics go to stderr.; Runtime artifacts belong under `.ravon/` and must be ignored by git.
- Before coding, confirm dependency state: Previous listed step/phase dependency must be complete, or the executor must record a skip rationale before coding.
- Stop condition: if the expected file layout conflicts with existing code, update Implementation_Notes and ask/create a decision before restructuring.
<!-- AGENT-END:execution-refinement-detail -->
