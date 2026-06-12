# Implementation Notes

- Parsing lives in `src/cli/args.ts` as a pure function `parseArgs(argv) -> Effect<ParsedCommand, CliArgsError>`; no I/O, so it is unit-testable without spawning processes.
- Command handlers (`src/cli/commands/review-pr.ts`, `src/cli/commands/doctor.ts`) return a shared `CommandOutput` shape (`src/cli/commands/output.ts`: `{ stdout, stderr, exitCode }`) instead of writing directly. `src/cli/main.ts` is the only place that writes to process streams — this centralizes the JSON-only stdout contract.
- Both handlers are deliberate placeholders: review reports `status: "not_implemented"` (fetching arrives Phase 02); doctor reports the same (checks arrive STEP-01-03). In `--json` mode both emit a single JSON object on stdout with nothing on stderr; in terminal mode stdout stays empty and diagnostics go to stderr.
- `--json` and `--markdown` are mutually exclusive on review; `doctor` accepts only `--json`. Unknown flags and extra positionals are rejected with usage hints. PR numbers must match `/^[1-9]\d{0,9}$/`.
- Deviation from plan: a negative argument like `-5` lexes as a flag, so the parser special-cases dash-numeric unknown flags to report "Invalid PR number" instead of "Unknown flag" for a more actionable error.
- The STEP-01-01 placeholder `program` export was replaced by `run(argv)`; `src/index.ts` and `test/scaffold.test.ts` were updated accordingly.

## Related Notes

- Step: [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_02_build-cli-parser-and-command-routing|STEP-01-02 Build CLI parser and command routing]]
- Phase: [[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]]

## Planning Assumptions

- Planned from the kickoff specification and current greenfield repo scan.
- No source files existed at planning time.
