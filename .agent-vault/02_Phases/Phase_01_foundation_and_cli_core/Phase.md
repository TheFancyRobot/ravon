---
note_type: phase
template_version: 2
contract_version: 1
title: Foundation and CLI Core
phase_id: PHASE-01
status: done
owner: ''
created: '2026-06-12'
updated: '2026-06-12'
depends_on: []
related_architecture:
  - '[[01_Architecture/System_Overview|System Overview]]'
  - '[[01_Architecture/Code_Map|Code Map]]'
  - '[[01_Architecture/Agent_Workflow|Agent Workflow]]'
related_decisions: []
related_bugs: []
tags:
  - agent-vault
  - phase
---

# Phase 01 Foundation and CLI Core

Use this note for a bounded phase. Keep it focused, link outward, and avoid duplicating durable detail from architecture, bug, or decision notes. See [[07_Templates/Note_Contracts|Note Contracts]].

## Objective

- Define and complete the Foundation and CLI Core milestone.

## Why This Phase Exists

- Capture the next bounded milestone after the current roadmap baseline.

## Scope

- Add the concrete work items for this milestone.
- Create step notes as execution becomes clearer.

## Non-Goals

- Leave unrelated follow-on ideas in the roadmap or inbox until they become concrete.

## Dependencies

- No earlier phase dependency has been recorded yet.

## Acceptance Criteria

- [x] Scope is concrete and linked to the right durable notes.
- [x] Step notes exist for the first executable work units.
- [x] Validation and documentation expectations are explicit.

## Linear Context

<!-- AGENT-START:phase-linear-context -->
- Previous phase: none.
- Current phase status: done (all five steps complete as of 2026-06-12)
- Next phase: not planned yet.
<!-- AGENT-END:phase-linear-context -->

## Related Architecture

<!-- AGENT-START:phase-related-architecture -->
- [[01_Architecture/System_Overview|System Overview]]
- [[01_Architecture/Code_Map|Code Map]]
- [[01_Architecture/Agent_Workflow|Agent Workflow]]
<!-- AGENT-END:phase-related-architecture -->

## Related Decisions

<!-- AGENT-START:phase-related-decisions -->
- None yet.
<!-- AGENT-END:phase-related-decisions -->

## Related Bugs

<!-- AGENT-START:phase-related-bugs -->
- None yet.
<!-- AGENT-END:phase-related-bugs -->

## Steps

<!-- AGENT-START:phase-steps -->
- [x] [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_01_scaffold-bun-typescript-effect-project|STEP-01-01 Scaffold Bun TypeScript Effect project]]
- [x] [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_02_build-cli-parser-and-command-routing|STEP-01-02 Build CLI parser and command routing]]
- [x] [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_03_implement-doctor-command-and-preflight-checks|STEP-01-03 Implement doctor command and preflight checks]]
- [x] [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_04_implement-ghcli-safe-process-wrapper|STEP-01-04 Implement GhCli safe process wrapper]]
- [x] [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_05_document-cli-core-constraints-and-defaults|STEP-01-05 Document CLI core constraints and defaults]]
<!-- AGENT-END:phase-steps -->

## Notes

- Add architecture, bug, and decision links as the milestone becomes more concrete.
- Use the `Steps/` directory for the first executable units instead of expanding this note too far.


## Planning Detail

### Outcome

Create the initial Bun + TypeScript + Effect project skeleton and a working CLI shell with safe local preflight checks.

### Scope

- Create package manifest, TypeScript config, source/test directories, and git ignore rules.
- Add Effect as the core program structure dependency.
- Implement command routing for PR review commands and `ravon doctor`.
- Implement the `GhCli` safe process wrapper with argument arrays only.
- Document CLI core constraints so future steps preserve JSON-only stdout and local safety.

### Non-Goals

- Do not fetch PR data yet; that belongs to Phase 02.
- Do not implement review domain/reporting yet; that belongs to Phase 03.
- Do not call any LLM provider.
- Do not post to GitHub or mutate the working tree.

### Durable Assumptions

- This is greenfield implementation work; current repo scan found no source files, manifests, tests, or build system yet.
- Implementation should proceed in phase order because later phases depend on stable CLI, fetch, domain, and report boundaries.
- Runtime outputs under `.ravon/` should be ignored by git and treated as local artifacts.

### Acceptance Criteria

- [x] `bun install`, `bun test`, and `bun run typecheck` are available as project commands.
- [x] `ravon doctor` command exists and reports local readiness checks.
- [x] `GhCli` exposes text/json methods that accept argument arrays and never shell-interpolate user input.
- [x] Errors are actionable for missing gh, unauthenticated gh, and non-git directories.

### Pressure-Test Notes

- Hidden dependency risk: later LLM and Pi work depends on the JSON output contract established earlier.
- Rollback strategy: each phase adds isolated files/services and can be reverted independently before release.
- Security posture: all shelling out must stay behind `GhCli` and use argument arrays.
- Validation strategy: prefer unit tests first, then mocked integration tests, then one manual real-repo smoke test.

## Refinement Map

<!-- AGENT-START:phase-refinement-map -->
- Workflow: Greenfield scaffold → CLI parser → doctor checks → safe GhCli wrapper → README/config documentation.
- Shared constraints:
  - Use Bun + TypeScript + Effect from the beginning.
  - No GitHub posting, branch checkout, patch application, or working-tree mutation.
  - All machine-readable output must keep stdout JSON-only; diagnostics go to stderr.
  - Runtime artifacts belong under `.ravon/` and must be ignored by git.
- Phase-level validation commands/checks:
  - `bun install`
  - `bun run typecheck`
  - `bun test`
  - manual CLI smoke checks for help/doctor once commands exist
- Main risks to watch:
  - Letting early CLI output pollute JSON mode creates downstream Pi adapter failures.
  - Shelling out before GhCli exists can introduce unsafe interpolation patterns.
- Junior readiness expectation: execute steps in order, update each step's Implementation_Notes and Outcome, and stop on ambiguity that changes a public contract or safety boundary.
<!-- AGENT-END:phase-refinement-map -->
