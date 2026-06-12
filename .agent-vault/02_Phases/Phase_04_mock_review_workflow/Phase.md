---
note_type: phase
template_version: 2
contract_version: 1
title: Mock Review Workflow
phase_id: PHASE-04
status: planned
owner: ''
created: '2026-06-12'
updated: '2026-06-12'
depends_on:
  - '[[02_Phases/Phase_03_domain_model_and_reporting/Phase|Phase 03]]'
related_architecture:
  - '[[01_Architecture/Agent_Workflow|Agent Workflow]]'
  - '[[01_Architecture/Domain_Model|Domain Model]]'
  - '[[01_Architecture/Code_Map|Code Map]]'
related_decisions: []
related_bugs: []
tags:
  - agent-vault
  - phase
---

# Phase 04 Mock Review Workflow

Use this note for a bounded phase. Keep it focused, link outward, and avoid duplicating durable detail from architecture, bug, or decision notes. See [[07_Templates/Note_Contracts|Note Contracts]].

## Objective

- Define and complete the Mock Review Workflow milestone.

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
- [[01_Architecture/Agent_Workflow|Agent Workflow]]
- [[01_Architecture/Domain_Model|Domain Model]]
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
- [ ] [[02_Phases/Phase_04_mock_review_workflow/Steps/Step_01_build-review-context-assembler|STEP-04-01 Build review context assembler]]
- [ ] [[02_Phases/Phase_04_mock_review_workflow/Steps/Step_02_implement-deterministic-mock-finding-generator|STEP-04-02 Implement deterministic mock finding generator]]
- [ ] [[02_Phases/Phase_04_mock_review_workflow/Steps/Step_03_implement-bucket-grouping-and-risk-scoring|STEP-04-03 Implement bucket grouping and risk scoring]]
- [ ] [[02_Phases/Phase_04_mock_review_workflow/Steps/Step_04_wire-full-ravon-pr-review-command|STEP-04-04 Wire full ravon pr review command]]
- [ ] [[02_Phases/Phase_04_mock_review_workflow/Steps/Step_05_verify-end-to-end-local-workflow|STEP-04-05 Verify end to end local workflow]]
<!-- AGENT-END:phase-steps -->

## Notes

- Add architecture, bug, and decision links as the milestone becomes more concrete.
- Use the `Steps/` directory for the first executable units instead of expanding this note too far.


## Planning Detail

### Outcome

Prove the full local workflow end to end with deterministic mock/rule-based findings before integrating an LLM.

### Scope

- Assemble ReviewContext from fetched PR data.
- Implement deterministic mock/rule-based findings from PR files/patch.
- Run validation/ranking/grouping enough to satisfy output invariants.
- Wire `ravon <pr>`, `--json`, `--markdown`, and report writing.
- Verify no branch, working tree, or GitHub side effects occur.

### Non-Goals

- Do not require a real model provider.
- Do not post comments to GitHub.
- Do not apply patches or modify project files under review.

### Durable Assumptions

- This is greenfield implementation work; current repo scan found no source files, manifests, tests, or build system yet.
- Implementation should proceed in phase order because later phases depend on stable CLI, fetch, domain, and report boundaries.
- Runtime outputs under `.ravon/` should be ignored by git and treated as local artifacts.

### Acceptance Criteria

- [ ] `ravon <pr>` fetches, caches, reviews, writes reports, and prints terminal summary.
- [ ] `ravon <pr> --json` prints valid JSON only to stdout.
- [ ] Only populated buckets are rendered.
- [ ] Each finding has a specific suggestedSolution.

### Pressure-Test Notes

- Hidden dependency risk: later LLM and Pi work depends on the JSON output contract established earlier.
- Rollback strategy: each phase adds isolated files/services and can be reverted independently before release.
- Security posture: all shelling out must stay behind `GhCli` and use argument arrays.
- Validation strategy: prefer unit tests first, then mocked integration tests, then one manual real-repo smoke test.

## Refinement Map

<!-- AGENT-START:phase-refinement-map -->
- Workflow: Assemble fetched context, run deterministic mock generation, classify/rank/group findings, wire the full local review command, and prove MVP end-to-end.
- Shared constraints:
  - Mock findings must be deterministic and evidence-backed, not random or speculative.
  - The MVP must keep local-only safety defaults.
  - Do not introduce real LLM/provider calls in this phase.
  - Default, JSON, markdown, and dump flows must share the same core pipeline boundaries.
- Phase-level validation commands/checks:
  - `bun run typecheck`
  - `bun test`
  - mocked end-to-end CLI review tests
  - one documented smoke test using real or fixture PR data
- Main risks to watch:
  - Duplicate orchestration logic across CLI/reporters makes later model and Pi integration brittle.
  - Mock generator overreach can normalize low-quality findings.
- Junior readiness expectation: execute steps in order, update each step's Implementation_Notes and Outcome, and stop on ambiguity that changes a public contract or safety boundary.
<!-- AGENT-END:phase-refinement-map -->
