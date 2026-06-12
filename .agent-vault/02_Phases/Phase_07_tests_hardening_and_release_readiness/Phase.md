---
note_type: phase
template_version: 2
contract_version: 1
title: Tests Hardening and Release Readiness
phase_id: PHASE-07
status: planned
owner: ''
created: '2026-06-12'
updated: '2026-06-12'
depends_on:
  - '[[02_Phases/Phase_06_pi_harness_integration/Phase|Phase 06]]'
related_architecture:
  - '[[01_Architecture/System_Overview|System Overview]]'
  - '[[01_Architecture/Domain_Model|Domain Model]]'
  - '[[01_Architecture/Agent_Workflow|Agent Workflow]]'
related_decisions: []
related_bugs: []
tags:
  - agent-vault
  - phase
---

# Phase 07 Tests Hardening and Release Readiness

Use this note for a bounded phase. Keep it focused, link outward, and avoid duplicating durable detail from architecture, bug, or decision notes. See [[07_Templates/Note_Contracts|Note Contracts]].

## Objective

- Define and complete the Tests Hardening and Release Readiness milestone.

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

- [ ] Scope is concrete and linked to the right durable notes.
- [ ] Step notes exist for the first executable work units.
- [ ] Validation and documentation expectations are explicit.

## Linear Context

<!-- AGENT-START:phase-linear-context -->
- Previous phase: none.
- Current phase status: planned
- Next phase: not planned yet.
<!-- AGENT-END:phase-linear-context -->

## Related Architecture

<!-- AGENT-START:phase-related-architecture -->
- [[01_Architecture/System_Overview|System Overview]]
- [[01_Architecture/Domain_Model|Domain Model]]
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
- [ ] [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Steps/Step_01_add-unit-tests-for-domain-grouping-reporters-and-risk-scoring|STEP-07-01 Add unit tests for domain grouping reporters and risk scoring]]
- [ ] [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Steps/Step_02_add-cli-behavior-tests-for-output-modes-and-errors|STEP-07-02 Add CLI behavior tests for output modes and errors]]
- [ ] [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Steps/Step_03_add-integration-tests-with-mocked-gh-commands|STEP-07-03 Add integration tests with mocked gh commands]]
- [ ] [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Steps/Step_04_harden-packaging-bin-scripts-and-documentation|STEP-07-04 Harden packaging bin scripts and documentation]]
- [ ] [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Steps/Step_05_run-final-acceptance-criteria-verification|STEP-07-05 Run final acceptance criteria verification]]
<!-- AGENT-END:phase-steps -->

## Notes

- Add architecture, bug, and decision links as the milestone becomes more concrete.
- Use the `Steps/` directory for the first executable units instead of expanding this note too far.


## Planning Detail

### Outcome

Add automated tests, harden packaging/documentation, and verify MVP acceptance criteria.

### Scope

- Add unit tests for domain helpers, reporters, and risk scoring.
- Add CLI behavior tests for output modes and error routing.
- Add integration tests with mocked `gh` commands.
- Harden package bin/scripts and basic documentation.
- Run final acceptance criteria verification from the kickoff spec.

### Non-Goals

- Do not add cloud deployment.
- Do not add automatic GitHub posting.
- Do not pursue broad optimization beyond MVP reliability.

### Durable Assumptions

- This is greenfield implementation work; current repo scan found no source files, manifests, tests, or build system yet.
- Implementation should proceed in phase order because later phases depend on stable CLI, fetch, domain, and report boundaries.
- Runtime outputs under `.ravon/` should be ignored by git and treated as local artifacts.

### Acceptance Criteria

- [ ] All tests pass locally.
- [ ] Typecheck passes.
- [ ] CLI behavior matches JSON-only and markdown/terminal contracts.
- [ ] MVP acceptance scenarios are documented with evidence.

### Pressure-Test Notes

- Hidden dependency risk: later LLM and Pi work depends on the JSON output contract established earlier.
- Rollback strategy: each phase adds isolated files/services and can be reverted independently before release.
- Security posture: all shelling out must stay behind `GhCli` and use argument arrays.
- Validation strategy: prefer unit tests first, then mocked integration tests, then one manual real-repo smoke test.

## Refinement Map

<!-- AGENT-START:phase-refinement-map -->
- Workflow: Add missing unit/CLI/integration coverage, harden packaging/docs, then run final release acceptance verification.
- Shared constraints:
  - Tests should not require a real GitHub network call by default.
  - Mock gh via PATH/fixture executable rather than changing product code for tests.
  - Release docs must repeat safety defaults and JSON stdout contract.
  - Final verification should record exact commands and outcomes in Outcome notes.
- Phase-level validation commands/checks:
  - `bun install`
  - `bun run typecheck`
  - `bun test`
  - manual final smoke commands documented in Outcome
- Main risks to watch:
  - Tests that depend on a real gh auth state will be flaky.
  - Packaging mistakes can break the `ravon` bin even if source tests pass.
- Junior readiness expectation: execute steps in order, update each step's Implementation_Notes and Outcome, and stop on ambiguity that changes a public contract or safety boundary.
<!-- AGENT-END:phase-refinement-map -->
