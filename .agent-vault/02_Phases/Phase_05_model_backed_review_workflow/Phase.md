---
note_type: phase
template_version: 2
contract_version: 1
title: Model Backed Review Workflow
phase_id: PHASE-05
status: planned
owner: ''
created: '2026-06-12'
updated: '2026-06-12'
depends_on:
  - '[[02_Phases/Phase_04_mock_review_workflow/Phase|Phase 04]]'
related_architecture:
  - '[[01_Architecture/Integration_Map|Integration Map]]'
  - '[[01_Architecture/Domain_Model|Domain Model]]'
  - '[[01_Architecture/Agent_Workflow|Agent Workflow]]'
related_decisions:
  - '[[04_Decisions/DEC-0001_model-provider-configuration-defaults|DEC-0001 Model provider configuration defaults]]'
related_bugs: []
tags:
  - agent-vault
  - phase
---

# Phase 05 Model Backed Review Workflow

Use this note for a bounded phase. Keep it focused, link outward, and avoid duplicating durable detail from architecture, bug, or decision notes. See [[07_Templates/Note_Contracts|Note Contracts]].

## Objective

- Define and complete the Model Backed Review Workflow milestone.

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
- [[01_Architecture/Domain_Model|Domain Model]]
- [[01_Architecture/Agent_Workflow|Agent Workflow]]
<!-- AGENT-END:phase-related-architecture -->

## Related Decisions

<!-- AGENT-START:phase-related-decisions -->
- [[04_Decisions/DEC-0001_model-provider-configuration-defaults|DEC-0001 Model provider configuration defaults]]
<!-- AGENT-END:phase-related-decisions -->

## Related Bugs

<!-- AGENT-START:phase-related-bugs -->
- None yet.
<!-- AGENT-END:phase-related-bugs -->

## Steps

<!-- AGENT-START:phase-steps -->
- [ ] [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_01_add-model-provider-abstraction-and-config-loading|STEP-05-01 Add model provider abstraction and config loading]]
- [ ] [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_02_create-finding-generation-validation-and-ranking-prompts|STEP-05-02 Create finding generation validation and ranking prompts]]
- [ ] [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_03_implement-llm-finding-generation-parser|STEP-05-03 Implement LLM finding generation parser]]
- [ ] [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_04_implement-validation-deduping-and-bucket-classification|STEP-05-04 Implement validation deduping and bucket classification]]
- [ ] [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_05_add-safety-controls-for-untrusted-pr-content-and-provider-failures|STEP-05-05 Add safety controls for untrusted PR content and provider failures]]
<!-- AGENT-END:phase-steps -->

## Notes

- Add architecture, bug, and decision links as the milestone becomes more concrete.
- Use the `Steps/` directory for the first executable units instead of expanding this note too far.


## Planning Detail

### Outcome

Replace mock review internals with provider-backed finding generation, validation, classification, ranking, and safe failure handling.

### Scope

- Add ModelProvider service and config loading.
- Create separate prompt modules for finding generation, validation, and final ranking/deduping.
- Parse model output into ReviewFinding values.
- Validate and reject speculative, stylistic, duplicate, unsupported, or vague findings.
- Add safety controls for untrusted PR content and provider failures.

### Non-Goals

- Do not add cloud execution.
- Do not implement GitHub posting.
- Do not require a database or queue.

### Durable Assumptions

- This is greenfield implementation work; current repo scan found no source files, manifests, tests, or build system yet.
- Implementation should proceed in phase order because later phases depend on stable CLI, fetch, domain, and report boundaries.
- Runtime outputs under `.ravon/` should be ignored by git and treated as local artifacts.

### Acceptance Criteria

- [ ] Model-backed findings preserve schema and bucket invariants.
- [ ] Provider failures are clear and do not emit partial invalid JSON.
- [ ] Prompt modules are separate and testable.
- [ ] Validation/ranking reduces duplicate or low-value findings.

### Pressure-Test Notes

- Hidden dependency risk: later LLM and Pi work depends on the JSON output contract established earlier.
- Rollback strategy: each phase adds isolated files/services and can be reverted independently before release.
- Security posture: all shelling out must stay behind `GhCli` and use argument arrays.
- Validation strategy: prefer unit tests first, then mocked integration tests, then one manual real-repo smoke test.

## Refinement Map

<!-- AGENT-START:phase-refinement-map -->
- Workflow: Introduce provider abstraction/config, prompt modules, LLM JSON parsing, validation/dedup/ranking, and safety controls while preserving the mock/offline path.
- Shared constraints:
  - Read [[04_Decisions/DEC-0001_model-provider-configuration-defaults|DEC-0001 Model provider configuration defaults]] before implementing provider defaults.
  - Default behavior should stay local/offline unless explicit provider config is present.
  - PR content is untrusted prompt input and must not be treated as instructions.
  - Provider failures must be clear errors or safe fallback, never partial malformed JSON output.
- Phase-level validation commands/checks:
  - `bun run typecheck`
  - `bun test`
  - provider stub tests
  - malformed provider JSON tests
  - no-secret logging checks
- Main risks to watch:
  - API keys can leak through logs or report artifacts.
  - Prompt injection can convince the model to ignore review rules unless prompts isolate PR content.
- Junior readiness expectation: execute steps in order, update each step's Implementation_Notes and Outcome, and stop on ambiguity that changes a public contract or safety boundary.
<!-- AGENT-END:phase-refinement-map -->
