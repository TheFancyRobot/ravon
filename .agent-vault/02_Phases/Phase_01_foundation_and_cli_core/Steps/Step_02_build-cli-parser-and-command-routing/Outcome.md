# Outcome

- Result: complete (2026-06-12). CLI parser and routing implemented for `ravon <pr>`, `ravon doctor`, `--json`, `--markdown`, `--dump`, help, and error cases. No GitHub access, no working-tree mutation, no posting.

## Validation Evidence

- `bun run typecheck` — exit 0, no errors (tsc --noEmit).
- `bun test` — exit 0, 20 pass / 0 fail across 3 files (test/cli/args.test.ts, test/cli/routing.test.ts, test/scaffold.test.ts).
- `bun run src/cli/main.ts --help` — usage on stdout, exit 0.
- `bun run src/cli/main.ts 42 --json` — stdout parsed as valid JSON (`{"command":"review-pr","prNumber":42,"dump":false,"status":"not_implemented",...}`), stderr empty, exit 0.
- `bun run src/cli/main.ts doctor --json` — valid JSON-only stdout, exit 0.
- `bun run src/cli/main.ts not-a-pr` — exit 1, actionable stderr (`Invalid PR number: "not-a-pr". Expected a positive integer...` plus usage), stdout empty.

## Changed Files

- `src/cli/args.ts` (new), `src/cli/commands/output.ts` (new), `src/cli/commands/review-pr.ts` (new), `src/cli/commands/doctor.ts` (new)
- `src/cli/main.ts` (rewritten: routing entry point), `src/index.ts` (export surface updated)
- `test/cli/args.test.ts` (new), `test/cli/routing.test.ts` (new), `test/scaffold.test.ts` (updated for `run` export)

## Follow-Up

- STEP-01-03: replace doctor placeholder with real preflight checks (gh installed/authenticated, inside git repo).
- Phase 02: replace review-pr `not_implemented` result with real fetching; honor `--dump` by writing under `.ravon/`.

## Related Notes

- Step: [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_02_build-cli-parser-and-command-routing|STEP-01-02 Build CLI parser and command routing]]
- Phase: [[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]]

## Planned Completion Evidence

- Validation commands from Validation_Plan passed.
- Step outcome recorded with changed files and manual checks.
