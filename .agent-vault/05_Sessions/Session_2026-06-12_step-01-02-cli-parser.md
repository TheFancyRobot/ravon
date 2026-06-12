---
note_type: session
template_version: 2
contract_version: 1
title: "Build CLI parser and command routing (STEP-01-02)"
session_id: "SESSION-2026-06-12-02"
date: "2026-06-12"
status: complete
owner: ""
branch: ""
phase: "[[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]]"
context:
  context_id: "SESSION-2026-06-12-02"
  status: closed
  updated_at: "2026-06-12T00:00:00.000Z"
  current_focus:
    summary: "Completed [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_02_build-cli-parser-and-command-routing|STEP-01-02 Build CLI parser and command routing]]."
    target: "[[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_02_build-cli-parser-and-command-routing|STEP-01-02 Build CLI parser and command routing]]"
  resume_target:
    type: step
    target: "[[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_03_implement-doctor-command-and-preflight-checks|STEP-01-03 Implement doctor command and preflight checks]]"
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

# Session 2026-06-12 - STEP-01-02 CLI parser

## Objective

- Implement argv parsing and command routing for `ravon <pr>`, `ravon doctor`, `--json`, `--markdown`, `--dump`, help, and error cases per STEP-01-02.

## Planned Scope

- `src/cli/args.ts`, `src/cli/main.ts`, `src/cli/commands/review-pr.ts`, `src/cli/commands/doctor.ts`, tests under `test/cli/`.

## Execution Log

<!-- AGENT-START:session-execution-log -->
- Read step note, Execution Brief, Validation Plan, Phase 01, Code Map, and the STEP-01-01 session handoff; confirmed dependency complete.
- Added pure parser `src/cli/args.ts` (tagged `ParsedCommand` union, `CliArgsError` via `Data.TaggedError`, strict PR-number validation, unknown-flag/extra-positional rejection, `--json`/`--markdown` mutual exclusion).
- Added placeholder handlers `src/cli/commands/review-pr.ts` and `src/cli/commands/doctor.ts` returning a shared `CommandOutput` (`src/cli/commands/output.ts`); machine modes emit JSON-only stdout, terminal mode emits stderr-only diagnostics.
- Rewrote `src/cli/main.ts` as parse → route → render with usage errors to stderr and exit 1; updated `src/index.ts` exports and `test/scaffold.test.ts` (placeholder `program` replaced by `run`).
- Added `test/cli/args.test.ts` and `test/cli/routing.test.ts` (18 new tests). One initial failure: `-5` lexed as a flag; parser now maps dash-numeric unknown flags to the "Invalid PR number" error.
- Ran typecheck, tests, and manual smoke checks — all passed.
<!-- AGENT-END:session-execution-log -->

## Findings

- Handlers returning `CommandOutput` instead of writing directly keeps the JSON-only stdout contract enforceable in one place (`main.ts`) and makes routing unit-testable without spawning processes.
- Review and doctor handlers are intentional `not_implemented` placeholders; real behavior arrives in Phase 02 (fetch/`--dump`) and STEP-01-03 (preflight checks).

## Context Handoff

- STEP-01-02 is done and validated. Next ready step is STEP-01-03 (doctor preflight checks), which should replace the placeholder in `src/cli/commands/doctor.ts` while keeping the `CommandOutput` contract and JSON-only stdout in `--json` mode. No blockers, bugs, or open decisions.

## Changed Paths

<!-- AGENT-START:session-changed-paths -->
- `src/cli/args.ts` (new)
- `src/cli/main.ts` (rewritten)
- `src/cli/commands/output.ts` (new)
- `src/cli/commands/review-pr.ts` (new)
- `src/cli/commands/doctor.ts` (new)
- `src/index.ts` (export surface updated)
- `test/cli/args.test.ts` (new)
- `test/cli/routing.test.ts` (new)
- `test/scaffold.test.ts` (updated)
<!-- AGENT-END:session-changed-paths -->

## Validation Run

<!-- AGENT-START:session-validation-run -->
- Command: `bun run typecheck` — pass (tsc --noEmit, no errors).
- Command: `bun test` — pass (20 pass, 0 fail, 3 files).
- Command: `bun run src/cli/main.ts --help` — pass (usage on stdout, exit 0).
- Command: `bun run src/cli/main.ts 42 --json` — pass (stdout is valid JSON only, stderr empty, exit 0).
- Command: `bun run src/cli/main.ts doctor --json` — pass (valid JSON-only stdout, exit 0).
- Command: `bun run src/cli/main.ts not-a-pr` — pass (exit 1, actionable stderr + usage, stdout empty).
<!-- AGENT-END:session-validation-run -->

## Bugs Encountered

<!-- AGENT-START:session-bugs-encountered -->
- None durable. One test-discovered parser gap (`-5` reported as unknown flag) fixed in-session.
<!-- AGENT-END:session-bugs-encountered -->

## Decisions Made or Updated

<!-- AGENT-START:session-decisions-made-or-updated -->
- None requiring decision notes. Minor call recorded in Implementation_Notes: dash-numeric arguments report "Invalid PR number" rather than "Unknown flag".
<!-- AGENT-END:session-decisions-made-or-updated -->

## Follow-Up Work

<!-- AGENT-START:session-follow-up-work -->
- [ ] Execute [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_03_implement-doctor-command-and-preflight-checks|STEP-01-03 Implement doctor command and preflight checks]].
<!-- AGENT-END:session-follow-up-work -->

## Completion Summary

- STEP-01-02 finished with all validation commands and smoke checks passing; step note marked done and handoff is clean for STEP-01-03.
