---
note_type: session
template_version: 2
contract_version: 1
title: "Implement doctor command and preflight checks (STEP-01-03)"
session_id: "SESSION-2026-06-12-03"
date: "2026-06-12"
status: complete
owner: ""
branch: ""
phase: "[[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]]"
context:
  context_id: "SESSION-2026-06-12-03"
  status: closed
  updated_at: "2026-06-12T00:00:00.000Z"
  current_focus:
    summary: "Completed [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_03_implement-doctor-command-and-preflight-checks|STEP-01-03 Implement doctor command and preflight checks]]."
    target: "[[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_03_implement-doctor-command-and-preflight-checks|STEP-01-03 Implement doctor command and preflight checks]]"
  resume_target:
    type: step
    target: "[[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_04_implement-ghcli-safe-process-wrapper|STEP-01-04 Implement GhCli safe process wrapper]]"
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

# Session 2026-06-12 - STEP-01-03 doctor preflight

## Objective

- Implement `ravon doctor` read-only preflight checks (Bun, git repo, gh installed/authenticated, gh repo view, provider-config placeholder) per STEP-01-03.

## Planned Scope

- `src/cli/commands/doctor.ts`, `src/gh/GhPreflight.ts`, `src/git/GitService.ts`, tests with mocked process calls.

## Execution Log

<!-- AGENT-START:session-execution-log -->
- Read step note, Execution Brief, Validation Plan, Phase 01, Code Map, and the STEP-01-02 session handoff; confirmed dependency complete.
- Added `src/proc/CommandRunner.ts`: injectable `CommandRunner` type plus `bunCommandRunner` (`Bun.spawnSync`, argv arrays only, missing binary → exit 127, never shell-interpolated). Recorded in Implementation_Notes as a small Code Map deviation; STEP-01-04 GhCli should absorb it.
- Added `src/gh/GhPreflight.ts` (`checkGhInstalled`, `checkGhAuth`, `checkGhRepoView`) and `src/git/GitService.ts` (`checkGitRepo`), each returning plain `{ ok, detail }` results.
- Rewrote `src/cli/commands/doctor.ts`: six `DoctorCheck`s with pass/fail/skip semantics (auth skipped without gh; repo resolution requires gh + auth + git repo; provider-config is a skip placeholder reporting `.ravon.yml` existence). Exit 1 on any failure; `--json` stdout stays JSON-only, terminal diagnostics go to stderr.
- Extended `route`/`run` in `src/cli/main.ts` with optional `RunDeps { runner? }` for test injection; updated `src/index.ts` exports.
- Added `test/cli/doctor.test.ts` (8 tests, mocked runners) and updated doctor routing tests to inject a mock runner. One typecheck fix: `exactOptionalPropertyTypes` required `runner?: CommandRunner | undefined`.
- Ran typecheck, tests, and manual smoke checks (healthy repo, JSON mode, non-git dir) — all passed.
<!-- AGENT-END:session-execution-log -->

## Findings

- Keeping `GhPreflight`/`GitService` ignorant of CLI types (returning `{ ok, detail }` mapped to `DoctorCheck` in the CLI layer) preserves the top-down dependency flow from the Code Map.
- Modelling missing binaries as exit 127 results (rather than Effect failures) keeps checks total and the doctor orchestration simple.

## Context Handoff

- STEP-01-03 is done and validated; step note status is done and the phase checklist is updated. Next ready step is STEP-01-04 (GhCli safe process wrapper), which should absorb or build on `src/proc/CommandRunner.ts` rather than adding a second subprocess path. No blockers, bugs, or open decisions.

## Changed Paths

<!-- AGENT-START:session-changed-paths -->
- `src/proc/CommandRunner.ts` (new)
- `src/gh/GhPreflight.ts` (new)
- `src/git/GitService.ts` (new)
- `src/cli/commands/doctor.ts` (rewritten)
- `src/cli/main.ts` (optional RunDeps)
- `src/index.ts` (export surface updated)
- `test/cli/doctor.test.ts` (new)
- `test/cli/routing.test.ts` (updated)
<!-- AGENT-END:session-changed-paths -->

## Validation Run

<!-- AGENT-START:session-validation-run -->
- Command: `bun run typecheck` — pass (tsc --noEmit, no errors).
- Command: `bun test` — pass (28 pass, 0 fail, 4 files).
- Command: `bun run src/cli/main.ts doctor` — pass (all checks ok on this machine, stderr-only diagnostics, exit 0).
- Command: `bun run src/cli/main.ts doctor --json` — pass (stdout single valid JSON object with 6 checks, stderr empty, exit 0).
- Command: doctor from `/tmp` (non-git dir) — pass (git-repo FAIL with actionable message, gh-repo skipped, exit 1).
<!-- AGENT-END:session-validation-run -->

## Bugs Encountered

<!-- AGENT-START:session-bugs-encountered -->
- None durable. One typecheck error (`exactOptionalPropertyTypes` vs optional `runner`) fixed in-session.
<!-- AGENT-END:session-bugs-encountered -->

## Decisions Made or Updated

<!-- AGENT-START:session-decisions-made-or-updated -->
- None requiring decision notes. Minor call recorded in Implementation_Notes: subprocess plumbing lives in `src/proc/CommandRunner.ts` until GhCli (STEP-01-04) exists.
<!-- AGENT-END:session-decisions-made-or-updated -->

## Follow-Up Work

<!-- AGENT-START:session-follow-up-work -->
- [ ] Execute [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_04_implement-ghcli-safe-process-wrapper|STEP-01-04 Implement GhCli safe process wrapper]], absorbing `src/proc/CommandRunner.ts`.
<!-- AGENT-END:session-follow-up-work -->

## Completion Summary

- STEP-01-03 finished with all validation commands and smoke checks passing; step note marked done and handoff is clean for STEP-01-04.
