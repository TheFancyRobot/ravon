# Outcome

- Result: complete. `src/gh/GhCli.ts` provides an Effect service (`GhCli` tag, `makeGhCli`, `GhCliLive`, `ghCliLayer`) with `text` and `json` methods taking argument arrays plus `{ cwd?, timeoutMs? }`, typed errors (`GhNotInstalledError`, `GhCommandError`, `GhTimeoutError`, `GhJsonParseError`), and no shell interpolation anywhere. `src/proc/CommandRunner.ts` extended with cwd/timeout support; `src/index.ts` export surface updated.

## Validation Evidence (2026-06-12)

- `bun run typecheck` — exit 0, no errors.
- `bun test` — exit 0: 39 pass, 0 fail across 5 files (28 pre-existing + 11 new in `test/gh/GhCli.test.ts`).
- New tests prove: args passed as arrays with hostile payloads kept as single argv elements; cwd/timeoutMs forwarded; nonzero exit → `GhCommandError` (exitCode + stderr); exit 127 → `GhNotInstalledError`; timeout → `GhTimeoutError`; malformed JSON → `GhJsonParseError` (raw stdout retained); real `bunCommandRunner` kills `sleep 5` at 100ms and honors cwd.
- Regression smoke: `bun run src/cli/main.ts doctor --json` — stdout still a single valid JSON object with 6 checks.
- Manual scope check: changes limited to `src/proc/CommandRunner.ts`, `src/gh/GhCli.ts` (new), `src/index.ts`, `test/gh/GhCli.test.ts` (new), plus vault notes.

## Follow-Up

- None blocking. STEP-01-05 (documentation) is the next ready step. Later phases (GhRepoService/GhPrService) should consume the `GhCli` service rather than `CommandRunner` directly.

## Related Notes

- Step: [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_04_implement-ghcli-safe-process-wrapper|STEP-01-04 Implement GhCli safe process wrapper]]
- Phase: [[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]]

## Planned Completion Evidence

- Validation commands from Validation_Plan passed.
- Step outcome recorded with changed files and manual checks.
