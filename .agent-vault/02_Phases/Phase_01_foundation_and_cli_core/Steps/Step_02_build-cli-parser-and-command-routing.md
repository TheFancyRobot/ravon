---
note_type: step
template_version: 2
contract_version: 1
title: Build CLI parser and command routing
step_id: STEP-01-02
phase: '[[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]]'
status: done
owner: ''
created: '2026-06-12'
updated: '2026-06-12'
depends_on:
  - '[[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_01_scaffold-bun-typescript-effect-project|Step 01 scaffold-bun-typescript-effect-project]]'
related_sessions:
  - '[[05_Sessions/Session_2026-06-12_step-01-02-cli-parser|Session 2026-06-12 STEP-01-02 CLI parser]]'
related_bugs: []
tags:
  - agent-vault
  - step
---

# Step 02 - Build CLI parser and command routing

Use this note as a thin index for one executable step. Keep detail in companion notes so execution can load only the smallest note needed.

## Purpose

- Outcome: Build CLI parser and command routing.
- Parent phase: [[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]].

## Required Reading

- [[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]]
- [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_02_build-cli-parser-and-command-routing/Execution_Brief|Execution Brief]]
- [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_02_build-cli-parser-and-command-routing/Validation_Plan|Validation Plan]]
- Phase-specific architecture/decision context: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Code_Map|Code Map]], [[01_Architecture/Agent_Workflow|Agent Workflow]]

## Companion Notes

- [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_02_build-cli-parser-and-command-routing/Execution_Brief|Execution Brief]] - Why the step exists, prerequisites, likely code paths, and the smallest execution checklist.
- [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_02_build-cli-parser-and-command-routing/Validation_Plan|Validation Plan]] - Acceptance checks, commands, edge cases, and regression expectations.
- [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_02_build-cli-parser-and-command-routing/Implementation_Notes|Implementation Notes]] - Durable findings discovered while the step is being executed.
- [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_02_build-cli-parser-and-command-routing/Outcome|Outcome]] - Final result, validation evidence, and explicit follow-up.

## Agent-Managed Snapshot

<!-- AGENT-START:step-agent-managed-snapshot -->
- Status: done
- Current owner: 
- Last touched: 2026-06-12
- Next action: None for this step. Validation evidence is in [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_02_build-cli-parser-and-command-routing/Outcome|Outcome]]; continue with STEP-01-03.
<!-- AGENT-END:step-agent-managed-snapshot -->

## Human Notes

- Put judgment calls or cautions here.

## Session History

<!-- AGENT-START:step-session-history -->
- [[05_Sessions/Session_2026-06-12_step-01-02-cli-parser|Session 2026-06-12 STEP-01-02 CLI parser]] — implemented and validated this step (complete).
<!-- AGENT-END:step-session-history -->

## Related Notes

- [[07_Templates/Note_Contracts|Note Contracts]]
- [[07_Templates/Phase_Template|Phase Template]]

## Architecture Links

- [[01_Architecture/System_Overview|System Overview]]
- [[01_Architecture/Code_Map|Code Map]]
- [[01_Architecture/Agent_Workflow|Agent Workflow]]

## Planning Detail

### Exact Outcome

Create the CLI entry point and route `ravon <pr>`, `ravon doctor`, `--json`, `--markdown`, and `--dump`.

### Why It Matters

This step advances Phase 01 (Foundation and CLI Core) by establishing a concrete boundary needed by later steps.

### Prerequisites and Dependencies

- Phase objective and constraints are understood from [[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]].
- Depends on: STEP-01-01 must be complete or intentionally skipped with a recorded rationale.
- Required architecture reading: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Code_Map|Code Map]], [[01_Architecture/Agent_Workflow|Agent Workflow]].

### Starting Files and Directories

- src/cli/main.ts, src/cli/commands/

### Constraints and Non-Goals

- Do not fetch GitHub data until Phase 02 services exist.
- Preserve local-first behavior: no GitHub posting, no branch checkout, no working-tree mutation by default.
- Keep implementation small enough to validate before moving to the next step.

### Handoff Expectations

- Update Implementation_Notes with any discovered deviation from the plan.
- Record validation evidence in Outcome after execution.

## Refinement Addendum

<!-- AGENT-START:step-refinement-addendum -->
### Junior-Safe Success Condition
- Implement exactly this outcome: Create the CLI entry point and route `ravon <pr>`, `ravon doctor`, `--json`, `--markdown`, and `--dump`.
- The step is complete only when validation evidence is recorded in the companion Outcome note and any deviations are captured in Implementation_Notes.

### Why This Matters To The Phase
- This step advances PHASE-01 by contributing to the phase workflow: Greenfield scaffold → CLI parser → doctor checks → safe GhCli wrapper → README/config documentation.
- Downstream effect: Creates command boundaries consumed by doctor, fetch, reporting, and Pi integration.

### Prerequisites And Required Reading
- Dependency state: Previous listed step/phase dependency must be complete, or the executor must record a skip rationale before coding.
- Required architecture/context before coding: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Code_Map|Code Map]], [[01_Architecture/Agent_Workflow|Agent Workflow]].
- Read the companion Execution_Brief and Validation_Plan before editing files; update them if implementation reality changes.

### Concrete Starting Points
- Start in: `src/cli/main.ts`, `src/cli/args.ts`, `src/cli/commands/review-pr.ts`, `src/cli/commands/doctor.ts`, CLI tests under `test/cli/`.
- Implementation detail: Parse `ravon <pr>`, `ravon doctor`, `--json`, `--markdown`, `--dump`, and help/error cases without fetching GitHub data yet.
- If a listed file does not exist yet, create the smallest module that matches [[01_Architecture/Code_Map|Code Map]] rather than inventing a parallel layout.

### Constraints And Non-Goals
- Use Bun + TypeScript + Effect from the beginning.
- No GitHub posting, branch checkout, patch application, or working-tree mutation.
- All machine-readable output must keep stdout JSON-only; diagnostics go to stderr.
- Runtime artifacts belong under `.ravon/` and must be ignored by git.
- Non-goal for this step: do not pull in later-phase behavior unless the current step explicitly names it.

### Validation And Manual Checks
- Required validation: Unit tests for argv parsing and routing; smoke `bun run typecheck` and `bun test`; check invalid/missing PR exits with actionable stderr.
- Also run `bun run typecheck` and `bun test` once those scripts exist; if they do not exist yet, this step must create or explicitly defer them.
- Manual check: inspect `git diff --stat` and confirm changes are limited to the listed starting points and their tests/docs.

### Edge Cases, Failure Modes, And Recovery
- Cover success, invalid input/config, dependency failure, and empty/no-op data cases relevant to this step.
- If a command fails because the repo is still greenfield, record the exact missing prerequisite rather than broadening scope.
- If a public contract is ambiguous, stop and create/update a decision note instead of guessing.

### Security And Performance
- Security: treat PR content, CLI args, config, and provider responses as untrusted; never shell-interpolate values; redact secrets in diagnostics.
- Performance: keep this step simple and deterministic; avoid repeated external calls when cached/fetched data already exists.

### Integration Touchpoints And Handoff
- Integration touchpoints: Creates command boundaries consumed by doctor, fetch, reporting, and Pi integration.
- Handoff expectation: Outcome note includes commands run, pass/fail status, files changed, and follow-up work.
- Blockers/decisions: No known blocker beyond listed dependencies; stop and record a blocker if reality conflicts with the vault notes.

### Junior Readiness Verdict
- Pass: a first-day junior developer can execute this step by following this note plus the companion Execution_Brief and Validation_Plan, stopping on the listed blockers.
<!-- AGENT-END:step-refinement-addendum -->
