---
note_type: session
template_version: 2
contract_version: 1
title: "Document CLI core constraints and defaults (STEP-01-05)"
session_id: "SESSION-2026-06-12-05"
date: "2026-06-12"
status: complete
owner: ""
branch: ""
phase: "[[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]]"
context:
  context_id: "SESSION-2026-06-12-05"
  status: closed
  updated_at: "2026-06-12T00:00:00.000Z"
  current_focus:
    summary: "Completed [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_05_document-cli-core-constraints-and-defaults|STEP-01-05 Document CLI core constraints and defaults]]; Phase 01 is finished."
    target: "[[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_05_document-cli-core-constraints-and-defaults|STEP-01-05 Document CLI core constraints and defaults]]"
  resume_target:
    type: phase
    target: "[[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]]"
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

# Session 2026-06-12 - STEP-01-05 document CLI core constraints and defaults

## Objective

- Document CLI safety defaults, JSON-only stdout contract, `.ravon/` local files, and future config boundaries in project docs, per STEP-01-05 (final step of Phase 01).

## Planned Scope

- `README.md` (new), optional `docs/cli.md`, optional `src/config/` placeholder.

## Execution Log

<!-- AGENT-START:session-execution-log -->
- Read step note, Execution Brief, Validation Plan, parent Phase, and the STEP-01-04 session handoff; confirmed STEP-01-04 dependency complete (39 tests passing baseline).
- Surveyed actual code before writing docs: `src/cli/args.ts` (commands, flags, PR-number validation, USAGE), `src/cli/main.ts` and `src/cli/commands/output.ts` (output contract, exit codes), `src/cli/commands/doctor.ts` (6 preflight checks), `src/proc/CommandRunner.ts` and `src/gh/GhCli.ts` (argv-only subprocess safety), `.gitignore` (`.ravon/` ignored), plus Code_Map/System_Overview for the planned `ConfigLoader`/`.ravon.yml` boundary.
- Created `README.md` covering: requirements, install/run, every Phase 01 command and flag, safety defaults (no posting/checkout/patching/mutation, local-first, untrusted inputs, no shell interpolation), output contract (JSON-only stdout in `--json`, diagnostics to stderr, exit codes, empty-finding-set validity), `.ravon/` local file layout, future configuration boundary, and dev commands/source layout.
- Skipped `docs/cli.md` and a `src/config/` placeholder; rationale recorded in Implementation_Notes (doc-scoped step, ConfigLoader belongs to a later phase).
- Removed stale "(checks arrive in STEP-01-03)" text from `USAGE` in `src/cli/args.ts` — doctor checks shipped; no test pinned the string.
- Ran validation: typecheck, full test suite, doctor `--json` JSON-parse check, `--help` smoke — all passed.
- Closed out the step (status done, snapshot, Outcome, Implementation_Notes) and marked Phase 01 done (frontmatter status, Steps checklist, acceptance criteria, Linear Context).
<!-- AGENT-END:session-execution-log -->

## Findings

- The codebase already enforced everything the docs claim (CommandOutput seam, argv-only runners, gitignored `.ravon/`), so the README documents observed behavior rather than aspiration; only the planned Configuration section describes future work and is explicitly labeled as such.
- The vault's status convention for completed notes is `done` (verified against Step_04 frontmatter).

## Context Handoff

- STEP-01-05 is done and validated; Phase 01 (Foundation and CLI Core) is complete — all five steps done, phase frontmatter `status: done`, acceptance criteria checked. Validation baseline: `bun run typecheck` clean, `bun test` 39 pass / 0 fail, `doctor --json` emits a single valid JSON document on stdout. Next work is Phase 02 (PR fetching via `gh`): new GitHub services should consume the `GhCli` Effect service (`src/gh/GhCli.ts`), honor the `--dump` flag by writing raw inputs to `.ravon/cache/gh/`, and keep README in sync as documented-but-future behavior (`--dump`, fetching, config) lands. Optional carry-over: migrate `GhPreflight` to consume `GhCli` instead of `CommandRunner` directly. No blockers, bugs, or open decisions.

## Changed Paths

<!-- AGENT-START:session-changed-paths -->
- `README.md` (new — CLI commands, safety defaults, output contract, local files, config boundary)
- `src/cli/args.ts` (one-line stale usage-text fix)
- `.agent-vault/02_Phases/Phase_01_foundation_and_cli_core/Phase.md` (status done, checklists)
- `.agent-vault/02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_05_document-cli-core-constraints-and-defaults.md` (status done)
- `.agent-vault/02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_05_document-cli-core-constraints-and-defaults/Implementation_Notes.md`
- `.agent-vault/02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_05_document-cli-core-constraints-and-defaults/Outcome.md`
<!-- AGENT-END:session-changed-paths -->

## Validation Run

<!-- AGENT-START:session-validation-run -->
- Command: `bun run typecheck` — pass (tsc --noEmit, no errors), run before and after the args.ts usage fix.
- Command: `bun test` — pass (39 pass, 0 fail, 5 files; unchanged baseline), run before and after the args.ts usage fix.
- Command: `bun run src/cli/main.ts doctor --json` piped through a JSON parser — pass (single valid JSON object, 6 checks, nothing else on stdout).
- Command: `bun run src/cli/main.ts --help` — pass (usage output matches README Commands section).
- Manual: changes limited to README.md, the one-line args.ts fix, and vault notes; `.ravon/` remains gitignored.
<!-- AGENT-END:session-validation-run -->

## Bugs Encountered

<!-- AGENT-START:session-bugs-encountered -->
- None.
<!-- AGENT-END:session-bugs-encountered -->

## Decisions Made or Updated

<!-- AGENT-START:session-decisions-made-or-updated -->
- None requiring decision notes. Minor scope calls (single README instead of docs/cli.md; no src/config placeholder) recorded in Implementation_Notes.
<!-- AGENT-END:session-decisions-made-or-updated -->

## Follow-Up Work

<!-- AGENT-START:session-follow-up-work -->
- [ ] Plan/execute Phase 02 (PR fetching); keep README in sync as `--dump`, fetching, reporting, and ConfigLoader land.
- [ ] (Optional, carried from STEP-01-04) Migrate `GhPreflight` checks to consume the `GhCli` service instead of `CommandRunner` directly.
<!-- AGENT-END:session-follow-up-work -->

## Completion Summary

- STEP-01-05 finished: README.md documents all Phase 01 CLI constraints and defaults, validation passed (typecheck, 39 tests, JSON smoke), and Phase 01 is marked done with a clean handoff toward Phase 02.
