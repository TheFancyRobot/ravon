# Implementation Notes

- Built GhCli on top of the existing `src/proc/CommandRunner.ts` (per STEP-01-03 handoff) instead of adding a second subprocess path. `CommandRunner` gained an optional `CommandOptions { cwd?, timeoutMs? }` second parameter and an optional `timedOut?: boolean` field on `CommandResult`; both additions are backward compatible, so doctor/preflight callers and their mocked runners needed no changes.
- `Bun.spawnSync` supports `timeout` (ms) and reports `exitedDueToTimeout: true` on the result (verified empirically on Bun 1.3.13 with `sleep 2` + 100ms timeout); the runner maps that to `timedOut: true` rather than guessing from signal codes.
- `src/gh/GhCli.ts` exposes a `Context.Tag`-based Effect service (`GhCli`) with `text`/`json` methods. Both prepend `"gh"` to the caller's argument array, so callers can never substitute another binary, and nothing is ever joined into a shell string.
- Typed errors via `Data.TaggedError`: `GhNotInstalledError` (exit 127), `GhCommandError` (nonzero exit, carries exitCode + stderr), `GhTimeoutError` (carries timeoutMs), `GhJsonParseError` (carries raw stdout + parse cause). `json` propagates command failures without attempting to parse.
- `makeGhCli(runner)` is the test seam; `GhCliLive` wraps `bunCommandRunner`, and `ghCliLayer(runner)` builds a layer over any mock runner.
- One typecheck deviation: the `Effect.flatMap` callback returning a union of failure Effects needed an explicit `Effect.Effect<string, GhTextError>` return annotation under `exactOptionalPropertyTypes`.

## Related Notes

- Step: [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_04_implement-ghcli-safe-process-wrapper|STEP-01-04 Implement GhCli safe process wrapper]]
- Phase: [[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]]

## Planning Assumptions

- Planned from the kickoff specification and current greenfield repo scan.
- No source files existed at planning time.
