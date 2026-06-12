---
note_type: phase
template_version: 2
contract_version: 1
title: Pi Harness Integration
phase_id: PHASE-06
status: planned
owner: ''
created: '2026-06-12'
updated: '2026-06-12'
depends_on:
  - '[[02_Phases/Phase_05_model_backed_review_workflow/Phase|Phase 05]]'
related_architecture:
  - '[[01_Architecture/Integration_Map|Integration Map]]'
  - '[[01_Architecture/System_Overview|System Overview]]'
  - '[[01_Architecture/Code_Map|Code Map]]'
related_decisions: []
related_bugs: []
tags:
  - agent-vault
  - phase
---

# Phase 06 Pi Harness Integration

Use this note for a bounded phase. Keep it focused, link outward, and avoid duplicating durable detail from architecture, bug, or decision notes. See [[07_Templates/Note_Contracts|Note Contracts]].

## Objective

- Define and complete the Pi Harness Integration milestone.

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
- [[01_Architecture/Integration_Map|Integration Map]]
- [[01_Architecture/System_Overview|System Overview]]
- [[01_Architecture/Code_Map|Code Map]]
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
- [ ] [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_01_research-available-pi-extension-api-in-repo-and-installed-docs|STEP-06-01 Research available Pi extension API in repo and installed docs]]
- [ ] [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_02_implement-minimal-adapter-or-documented-stub|STEP-06-02 Implement minimal adapter or documented stub]]
- [ ] [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_03_render-bucketed-findings-and-local-actions|STEP-06-03 Render bucketed findings and local actions]]
- [ ] [[02_Phases/Phase_06_pi_harness_integration/Steps/Step_04_validate-pi-adapter-uses-json-only-cli-contract|STEP-06-04 Validate Pi adapter uses JSON only CLI contract]]
<!-- AGENT-END:phase-steps -->

## Notes

- Add architecture, bug, and decision links as the milestone becomes more concrete.
- Use the `Steps/` directory for the first executable units instead of expanding this note too far.
ar.


## Planning Detail

### Outcome

Add the minimum viable Pi harness adapter or documented stub that invokes `ravon <pr> --json` from the workspace root.

### Scope

- Research available Pi extension API in installed docs/repo context.
- Implement a minimal adapter if the API is available, otherwise create a documented stub.
- Parse JSON stdout and render findings grouped by bucket.
- Expose local actions conceptually where supported: open file, copy finding, copy solution, export markdown.

### Non-Goals

- Do not duplicate review logic in the adapter.
- Do not post to GitHub.
- Do not implement all future Pi actions if the extension API is unavailable.

### Durable Assumptions

- This is greenfield implementation work; current repo scan found no source files, manifests, tests, or build system yet.
- Implementation should proceed in phase order because later phases depend on stable CLI, fetch, domain, and report boundaries.
- Runtime outputs under `.ravon/` should be ignored by git and treated as local artifacts.

### Acceptance Criteria

- [ ] Adapter or stub documents command id `ravon.reviewByNumber`.
- [ ] Adapter invokes the CLI JSON contract rather than reimplementing review.
- [ ] JSON parsing failures are surfaced cleanly.
- [ ] Findings with locations can be mapped to file-opening behavior where available.

### Pressure-Test Notes

- Hidden dependency risk: later LLM and Pi work depends on the JSON output contract established earlier.
- Rollback strategy: each phase adds isolated files/services and can be reverted independently before release.
- Security posture: all shelling out must stay behind `GhCli` and use argument arrays.
- Validation strategy: prefer unit tests first, then mocked integration tests, then one manual real-repo smoke test.

## Refinement Map

<!-- AGENT-START:phase-refinement-map -->
- Workflow: Research Pi extension APIs, implement an adapter or documented stub, render Ravon JSON findings in Pi, and validate strict JSON-only CLI integration.
- Shared constraints:
  - Read installed Pi docs/examples during Step 06-01 before choosing implementation shape.
  - Pi adapter must not duplicate review logic; it invokes CLI `--json` or a shared core boundary.
  - stderr is diagnostics only; stdout is JSON input for the adapter.
  - If Pi API support is unavailable, ship a documented stub rather than guessing.
- Phase-level validation commands/checks:
  - `bun run typecheck`
  - `bun test`
  - adapter fixture tests against sample ReviewResult JSON
  - manual Pi smoke only after docs confirm API shape
- Main risks to watch:
  - Relying on undocumented Pi APIs can create unmaintainable integration.
  - Parsing mixed stdout/stderr can make the adapter flaky.
- Junior readiness expectation: execute steps in order, update each step's Implementation_Notes and Outcome, and stop on ambiguity that changes a public contract or safety boundary.
<!-- AGENT-END:phase-refinement-map -->
