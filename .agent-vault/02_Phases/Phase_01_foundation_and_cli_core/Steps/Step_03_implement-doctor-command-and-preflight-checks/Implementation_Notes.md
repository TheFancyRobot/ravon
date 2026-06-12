# Implementation Notes

- Capture durable findings learned during execution. Prefer short bullets with file paths, commands, and observed behavior.

## Execution Findings (2026-06-12)

- Deviation from Code Map: added `src/proc/CommandRunner.ts` (small `CommandRunner` type + `bunCommandRunner` default using `Bun.spawnSync` with argument arrays, never shell). Neither `GhPreflight` nor `GitService` should own subprocess plumbing, and `GhCli` does not exist until STEP-01-04. STEP-01-04 should absorb or build on this module rather than duplicating it.
- `Bun.spawnSync` throws on missing executables (ENOENT); `bunCommandRunner` converts that to a normal `CommandResult` with exit code 127 so checks stay total (no Effect failure channel needed).
- Check shape: `GhPreflight`/`GitService` return plain `{ ok, detail }` results; `src/cli/commands/doctor.ts` maps them to `DoctorCheck` (`pass`/`fail`/`skip`). This keeps dependency flow CLI → gh/git and avoids gh/git importing CLI types.
- Skip semantics: `gh-auth` is skipped when gh is not installed; `gh-repo` requires gh installed + authenticated + inside a git repo. `provider-config` is a `skip` placeholder that only reports whether `.ravon.yml` exists (parsing arrives in a later phase).
- `route`/`run` in `src/cli/main.ts` gained an optional `RunDeps { runner? }` parameter so routing tests inject a mock runner and never depend on the host environment. tsconfig has `exactOptionalPropertyTypes`, so `DoctorInput.runner` is typed `CommandRunner | undefined`.
- Exit contract: doctor exits 1 when any check fails, 0 otherwise; `--json` keeps stdout JSON-only (status `ok`/`issues`) even on failures, terminal mode writes diagnostics to stderr only.

## Related Notes

- Step: [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_03_implement-doctor-command-and-preflight-checks|STEP-01-03 Implement doctor command and preflight checks]]
- Phase: [[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]]

## Planning Assumptions

- Planned from the kickoff specification and current greenfield repo scan.
- No source files existed at planning time.
