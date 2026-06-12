---
note_type: phase
template_version: 2
contract_version: 1
title: Domain Model and Reporting
phase_id: PHASE-03
status: planned
owner: ''
created: '2026-06-12'
updated: '2026-06-12'
depends_on:
  - '[[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|Phase 02]]'
related_architecture:
  - '[[01_Architecture/Domain_Model|Domain Model]]'
  - '[[01_Architecture/Code_Map|Code Map]]'
  - '[[01_Architecture/System_Overview|System Overview]]'
related_decisions: []
related_bugs: []
tags:
  - agent-vault
  - phase
---

# Phase 03 Domain Model and Reporting

Use this note for a bounded phase. Keep it focused, link outward, and avoid duplicating durable detail from architecture, bug, or decision notes. See [[07_Templates/Note_Contracts|Note Contracts]].

## Objective

- Define and complete the Domain Model and Reporting milestone.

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
- [[01_Architecture/Domain_Model|Domain Model]]
- [[01_Architecture/Code_Map|Code Map]]
- [[01_Architecture/System_Overview|System Overview]]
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
- [ ] [[02_Phases/Phase_03_domain_model_and_reporting/Steps/Step_01_define-review-domain-schemas-and-invariants|STEP-03-01 Define review domain schemas and invariants]]
- [ ] [[02_Phases/Phase_03_domain_model_and_reporting/Steps/Step_02_implement-cache-and-report-stores|STEP-03-02 Implement cache and report stores]]
- [ ] [[02_Phases/Phase_03_domain_model_and_reporting/Steps/Step_03_implement-json-reporter-with-machine-readable-guarantees|STEP-03-03 Implement JSON reporter with machine readable guarantees]]
- [ ] [[02_Phases/Phase_03_domain_model_and_reporting/Steps/Step_04_implement-markdown-reporter-with-populated-buckets-only|STEP-03-04 Implement Markdown reporter with populated buckets only]]
- [ ] [[02_Phases/Phase_03_domain_model_and_reporting/Steps/Step_05_implement-terminal-summary-reporter|STEP-03-05 Implement terminal summary reporter]]
<!-- AGENT-END:phase-steps -->

## Notes

- Add architecture, bug, and decision links as the milestone becomes more concrete.
- Use the `Steps/` directory for the first executable units instead of expanding this note too far.


## Planning Detail

### Outcome

Define Ravon review schemas/invariants and implement JSON, Markdown, terminal, cache, and report storage boundaries.

### Scope

- Define ReviewResult, PullRequestSummary, ReviewSummary, ReviewBucket, ReviewFinding, severities, bucket IDs, and invariants.
- Implement bucket labels, precedence, grouping, and risk summary helpers.
- Implement `.ravon/cache` and `.ravon/reports` stores.
- Implement JSON, Markdown, and Terminal reporters.
- Enforce JSON-only stdout behavior at the reporter/CLI boundary.

### Non-Goals

- Do not implement real review logic yet.
- Do not implement model provider calls.
- Do not add GitHub posting behavior.

### Durable Assumptions

- This is greenfield implementation work; current repo scan found no source files, manifests, tests, or build system yet.
- Implementation should proceed in phase order because later phases depend on stable CLI, fetch, domain, and report boundaries.
- Runtime outputs under `.ravon/` should be ignored by git and treated as local artifacts.

### Acceptance Criteria

- [ ] ReviewResult JSON matches the schema and includes no empty buckets.
- [ ] Markdown output includes only populated bucket sections and suggested solutions.
- [ ] Terminal summary is concise and human-readable.
- [ ] Reports write to `.ravon/reports/pr-<n>.latest.json` and `.md`.

### Pressure-Test Notes

- Hidden dependency risk: later LLM and Pi work depends on the JSON output contract established earlier.
- Rollback strategy: each phase adds isolated files/services and can be reverted independently before release.
- Security posture: all shelling out must stay behind `GhCli` and use argument arrays.
- Validation strategy: prefer unit tests first, then mocked integration tests, then one manual real-repo smoke test.

## Refinement Map

<!-- AGENT-START:phase-refinement-map -->
- Workflow: Define domain invariants and output contracts before wiring the end-to-end review pipeline.
- Shared constraints:
  - Empty buckets must not appear in output.
  - Each finding belongs to exactly one bucket using documented precedence.
  - `--json` stdout must be parseable JSON and contain no logs.
  - Report/cache stores may create `.ravon/` directories but must not edit source files.
- Phase-level validation commands/checks:
  - `bun run typecheck`
  - `bun test`
  - snapshot/golden tests for reporters
  - JSON parse tests against stdout contract
- Main risks to watch:
  - Reporter behavior becomes a public contract for the Pi adapter and users.
  - Weak schema typing lets malformed LLM or mock findings leak into reports.
- Junior readiness expectation: execute steps in order, update each step's Implementation_Notes and Outcome, and stop on ambiguity that changes a public contract or safety boundary.
<!-- AGENT-END:phase-refinement-map -->
