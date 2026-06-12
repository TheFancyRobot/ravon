# Execution Brief

## Outcome

Implement `ravon doctor` checks for Bun, gh installed/authenticated, git repo, gh repo view, and provider config placeholder.

## Why This Step Exists

This is part of Phase 01: Foundation and CLI Core. It creates a validated increment needed before later steps depend on it.

## Prerequisites

- Read the parent phase note: [[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 Foundation and CLI Core]].
- Read architecture notes: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Code_Map|Code Map]], [[01_Architecture/Agent_Workflow|Agent Workflow]].
- Confirm previous step dependency: STEP-01-02 complete.

## Starting Files and Directories

- src/cli/commands/doctor.ts, src/gh/GhPreflight.ts, src/git/GitService.ts

## Execution Checklist

- [ ] Re-read the relevant architecture note(s) before changing files.
- [ ] Create or update only the files needed for this step.
- [ ] Keep public behavior aligned with the Ravon safety rules.
- [ ] Run the validation commands from the Validation Plan.
- [ ] Record outcome and evidence in the Outcome note.

## Constraints and Non-Goals

- Doctor may inspect environment only; it must not modify the repo.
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

- Step: [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_03_implement-doctor-command-and-preflight-checks|STEP-01-03 Implement doctor command and preflight checks]]
- Phase: [[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 Foundation and CLI Core]]

## Refinement Execution Detail

<!-- AGENT-START:execution-refinement-detail -->
- Start with: `src/cli/commands/doctor.ts`, `src/gh/GhPreflight.ts`, `src/git/GitService.ts`, tests with mocked process calls.
- Implement: Implement read-only checks for Bun/runtime availability, `gh --version`, `gh auth status`, git repo presence, `gh repo view`, and provider-config placeholder status.
- Preserve phase constraints: Use Bun + TypeScript + Effect from the beginning.; No GitHub posting, branch checkout, patch application, or working-tree mutation.; All machine-readable output must keep stdout JSON-only; diagnostics go to stderr.; Runtime artifacts belong under `.ravon/` and must be ignored by git.
- Before coding, confirm dependency state: Previous listed step/phase dependency must be complete, or the executor must record a skip rationale before coding.
- Stop condition: if the expected file layout conflicts with existing code, update Implementation_Notes and ask/create a decision before restructuring.
<!-- AGENT-END:execution-refinement-detail -->
