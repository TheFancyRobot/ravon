---
note_type: step
template_version: 2
contract_version: 1
title: Scaffold Bun TypeScript Effect project
step_id: STEP-01-01
phase: '[[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]]'
status: done
owner: ''
created: '2026-06-12'
updated: '2026-06-12'
depends_on: []
related_sessions:
  - '[[05_Sessions/Session_2026-06-12_step-01-01-scaffold|SESSION-2026-06-12-01]]'
related_bugs: []
tags:
  - agent-vault
  - step
---

# Step 01 - Scaffold Bun TypeScript Effect project

Use this note as a thin index for one executable step. Keep detail in companion notes so execution can load only the smallest note needed.

## Purpose

- Outcome: Scaffold Bun TypeScript Effect project.
- Parent phase: [[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]].

## Required Reading

- [[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]]
- [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_01_scaffold-bun-typescript-effect-project/Execution_Brief|Execution Brief]]
- [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_01_scaffold-bun-typescript-effect-project/Validation_Plan|Validation Plan]]
- Phase-specific architecture/decision context: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Code_Map|Code Map]], [[01_Architecture/Agent_Workflow|Agent Workflow]]

## Companion Notes

- [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_01_scaffold-bun-typescript-effect-project/Execution_Brief|Execution Brief]] - Why the step exists, prerequisites, likely code paths, and the smallest execution checklist.
- [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_01_scaffold-bun-typescript-effect-project/Validation_Plan|Validation Plan]] - Acceptance checks, commands, edge cases, and regression expectations.
- [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_01_scaffold-bun-typescript-effect-project/Implementation_Notes|Implementation Notes]] - Durable findings discovered while the step is being executed.
- [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_01_scaffold-bun-typescript-effect-project/Outcome|Outcome]] - Final result, validation evidence, and explicit follow-up.

## Agent-Managed Snapshot

<!-- AGENT-START:step-agent-managed-snapshot -->
- Status: done
- Current owner: 
- Last touched: 2026-06-12
- Next action: None; step complete. See [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_01_scaffold-bun-typescript-effect-project/Outcome|Outcome]] for evidence. Continue with STEP-01-02.
<!-- AGENT-END:step-agent-managed-snapshot -->

## Human Notes

- Put judgment calls or cautions here.

## Session History

<!-- AGENT-START:step-session-history -->
- [[05_Sessions/Session_2026-06-12_step-01-01-scaffold|SESSION-2026-06-12-01]] - Scaffolded project skeleton; all validation passed.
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

Create the project skeleton with `package.json`, `tsconfig.json`, `src/`, `test/`, `.gitignore`, and Bun scripts.

### Why It Matters

This step advances Phase 01 (Foundation and CLI Core) by establishing a concrete boundary needed by later steps.

### Prerequisites and Dependencies

- Phase objective and constraints are understood from [[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]].
- Depends on: None; first step in phase.
- Required architecture reading: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Code_Map|Code Map]], [[01_Architecture/Agent_Workflow|Agent Workflow]].

### Starting Files and Directories

- package.json, tsconfig.json, .gitignore, src/, test/

### Constraints and Non-Goals

- Do not implement runtime features beyond project scaffolding.
- Preserve local-first behavior: no GitHub posting, no branch checkout, no working-tree mutation by default.
- Keep implementation small enough to validate before moving to the next step.

### Handoff Expectations

- Update Implementation_Notes with any discovered deviation from the plan.
- Record validation evidence in Outcome after execution.

## Refinement Addendum

<!-- AGENT-START:step-refinement-addendum -->
### Junior-Safe Success Condition
- Implement exactly this outcome: Create the project skeleton with `package.json`, `tsconfig.json`, `src/`, `test/`, `.gitignore`, and Bun scripts.
- The step is complete only when validation evidence is recorded in the companion Outcome note and any deviations are captured in Implementation_Notes.

### Why This Matters To The Phase
- This step advances PHASE-01 by contributing to the phase workflow: Greenfield scaffold → CLI parser → doctor checks → safe GhCli wrapper → README/config documentation.
- Downstream effect: No prior code exists; downstream steps assume these scripts and directories exist.

### Prerequisites And Required Reading
- Dependency state: No prior step dependency; this is an entry step for its phase.
- Required architecture/context before coding: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Code_Map|Code Map]], [[01_Architecture/Agent_Workflow|Agent Workflow]].
- Read the companion Execution_Brief and Validation_Plan before editing files; update them if implementation reality changes.

### Concrete Starting Points
- Start in: `package.json`, `tsconfig.json`, `.gitignore`, `src/cli/main.ts`, `src/index.ts`, `test/`.
- Implementation detail: Create a minimal Bun TypeScript project with `effect`, `typescript`, `@types/bun`, scripts `typecheck`, `test`, and a placeholder CLI entry that can be imported by tests.
- If a listed file does not exist yet, create the smallest module that matches [[01_Architecture/Code_Map|Code Map]] rather than inventing a parallel layout.

### Constraints And Non-Goals
- Use Bun + TypeScript + Effect from the beginning.
- No GitHub posting, branch checkout, patch application, or working-tree mutation.
- All machine-readable output must keep stdout JSON-only; diagnostics go to stderr.
- Runtime artifacts belong under `.ravon/` and must be ignored by git.
- Non-goal for this step: do not pull in later-phase behavior unless the current step explicitly names it.

### Validation And Manual Checks
- Required validation: `bun install`, `bun run typecheck`, `bun test`; confirm `.ravon/` is ignored and no runtime cache/report files are committed.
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
- Integration touchpoints: No prior code exists; downstream steps assume these scripts and directories exist.
- Handoff expectation: Outcome note includes commands run, pass/fail status, files changed, and follow-up work.
- Blockers/decisions: No known blocker beyond listed dependencies; stop and record a blocker if reality conflicts with the vault notes.

### Junior Readiness Verdict
- Pass: a first-day junior developer can execute this step by following this note plus the companion Execution_Brief and Validation_Plan, stopping on the listed blockers.
<!-- AGENT-END:step-refinement-addendum -->
