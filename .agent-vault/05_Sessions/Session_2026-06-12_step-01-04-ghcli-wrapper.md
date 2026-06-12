---
note_type: session
template_version: 2
contract_version: 1
title: "Implement GhCli safe process wrapper (STEP-01-04)"
session_id: "SESSION-2026-06-12-04"
date: "2026-06-12"
status: complete
owner: ""
branch: ""
phase: "[[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]]"
context:
  context_id: "SESSION-2026-06-12-04"
  status: closed
  updated_at: "2026-06-12T00:00:00.000Z"
  current_focus:
    summary: "Completed [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_04_implement-ghcli-safe-process-wrapper|STEP-01-04 Implement GhCli safe process wrapper]]."
    target: "[[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_04_implement-ghcli-safe-process-wrapper|STEP-01-04 Implement GhCli safe process wrapper]]"
  resume_target:
    type: step
    target: "[[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_05_document-cli-core-constraints-and-defaults|STEP-01-05 Document CLI core constraints and defaults]]"
    section: "Context Handoff"
  last_action:
    type: saved
related_bugs: []
related_decisions: []
created: "2026-06-12"
updated: "2026-06-12"
tags:
  - agent-vault
  - session
---

# Session 2026-06-12 - STEP-01-04 GhCli wrapper

## Objective

- Implement the GhCli safe process wrapper: an Effect service for `gh` text/json calls with argument arrays, cwd/timeout options, typed errors, and no shell interpolation, per STEP-01-04.

## Planned Scope

- `src/gh/GhCli.ts` (new), `src/proc/CommandRunner.ts` (extend for cwd/timeout), `src/index.ts` exports, tests under `test/gh/`.

## Execution Log

<!-- AGENT-START:session-execution-log -->
- Read step note, Execution Brief, Validation Plan, Code Map, and the STEP-01-03 session handoff; confirmed dependency complete and followed the handoff instruction to build GhCli on `src/proc/CommandRunner.ts`.
- Verified empirically that `Bun.spawnSync` accepts `timeout` (ms) and exposes `exitedDueToTimeout` on the result (Bun 1.3.13).
- Extended `src/proc/CommandRunner.ts`: added optional `CommandOptions { cwd?, timeoutMs? }` parameter and optional `timedOut?: boolean` on `CommandResult`. Backward compatible — no changes needed in GhPreflight, GitService, doctor, or their tests.
- Added `src/gh/GhCli.ts`: `GhCli` Context.Tag service with `text`/`json` methods that prepend `"gh"` to caller argument arrays (argv-only, no shell strings); typed `Data.TaggedError`s — `GhNotInstalledError` (exit 127), `GhCommandError` (exitCode + stderr), `GhTimeoutError` (timeoutMs), `GhJsonParseError` (raw stdout + cause); `makeGhCli(runner)` test seam, `GhCliLive` layer over `bunCommandRunner`, `ghCliLayer(runner)` for mocks.
- Updated `src/index.ts` to export the GhCli service, errors, layers, and `CommandOptions` type.
- Added `test/gh/GhCli.test.ts` (11 tests): array-args/hostile-payload safety, option forwarding, all four typed error paths, JSON success/failure, and two real `bunCommandRunner` integration tests (timeout kill, cwd).
- One typecheck fix: explicit `Effect.Effect<string, GhTextError>` return annotation on the `flatMap` callback under `exactOptionalPropertyTypes`.
- Ran typecheck, full test suite, and a doctor `--json` regression smoke — all passed.
<!-- AGENT-END:session-execution-log -->

## Findings

- `Bun.spawnSync`'s `exitedDueToTimeout` flag makes timeout detection deterministic; no signal-code guessing needed.
- Prepending `"gh"` inside the service (rather than letting callers pass the binary) narrows the wrapper to GitHub CLI calls and keeps the no-interpolation guarantee in one place.
- Keeping `timedOut` optional on `CommandResult` avoided touching any STEP-01-03 mock runners.

## Context Handoff

- STEP-01-04 is done and validated; step note status is done, phase checklist updated, Outcome and Implementation_Notes filled. Next ready step is STEP-01-05 (document CLI core constraints and defaults). Later GitHub services (GhRepoService, GhPrService) should consume the `GhCli` service; `GhPreflight` still uses `CommandRunner` directly, which is acceptable for read-only doctor checks but could be migrated when convenient. No blockers, bugs, or open decisions.

## Changed Paths

<!-- AGENT-START:session-changed-paths -->
- `src/gh/GhCli.ts` (new)
- `src/proc/CommandRunner.ts` (extended: cwd/timeout options, timedOut flag)
- `src/index.ts` (export surface updated)
- `test/gh/GhCli.test.ts` (new, 11 tests)
<!-- AGENT-END:session-changed-paths -->

## Validation Run

<!-- AGENT-START:session-validation-run -->
- Command: `bun run typecheck` — pass (tsc --noEmit, no errors).
- Command: `bun test` — pass (39 pass, 0 fail, 5 files; 28 pre-existing + 11 new).
- Command: `bun run src/cli/main.ts doctor --json` — pass (stdout single valid JSON object with 6 checks; regression smoke).
<!-- AGENT-END:session-validation-run -->

## Bugs Encountered

<!-- AGENT-START:session-bugs-encountered -->
- None durable. One typecheck error (union-of-failures inference under `exactOptionalPropertyTypes`) fixed in-session with an explicit return annotation.
<!-- AGENT-END:session-bugs-encountered -->

## Decisions Made or Updated

<!-- AGENT-START:session-decisions-made-or-updated -->
- None requiring decision notes. Minor calls recorded in Implementation_Notes: GhCli absorbs CommandRunner as its subprocess seam (per STEP-01-03 handoff), and the service prepends `gh` itself.
<!-- AGENT-END:session-decisions-made-or-updated -->

## Follow-Up Work

<!-- AGENT-START:session-follow-up-work -->
- [ ] Execute [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_05_document-cli-core-constraints-and-defaults|STEP-01-05 Document CLI core constraints and defaults]].
- [ ] (Optional, later) Migrate `GhPreflight` checks to consume the `GhCli` service instead of `CommandRunner` directly.
<!-- AGENT-END:session-follow-up-work -->

## Completion Summary

- STEP-01-04 finished with all validation commands passing (typecheck, 39 tests, doctor JSON smoke); step note marked done and handoff is clean for STEP-01-05.
