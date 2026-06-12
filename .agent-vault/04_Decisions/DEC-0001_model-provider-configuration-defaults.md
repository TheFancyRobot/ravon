---
note_type: decision
template_version: 2
contract_version: 1
title: Model provider configuration defaults
decision_id: DEC-0001
status: proposed
decided_on: '2026-06-12'
owner: ''
created: '2026-06-12'
updated: '2026-06-12'
supersedes: []
superseded_by: []
related_notes:
  - '[[02_Phases/Phase_05_model_backed_review_workflow/Phase|PHASE-05 Model Backed Review Workflow]]'
  - '[[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_01_add-model-provider-abstraction-and-config-loading|STEP-05-01 Add model provider abstraction and config loading]]'
  - '[[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_02_create-finding-generation-validation-and-ranking-prompts|STEP-05-02 Create finding generation validation and ranking prompts]]'
  - '[[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_03_implement-llm-finding-generation-parser|STEP-05-03 Implement LLM finding generation parser]]'
  - '[[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_04_implement-validation-deduping-and-bucket-classification|STEP-05-04 Implement validation deduping and bucket classification]]'
  - '[[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_05_add-safety-controls-for-untrusted-pr-content-and-provider-failures|STEP-05-05 Add safety controls for untrusted PR content and provider failures]]'
tags:
  - agent-vault
  - decision
---

# DEC-0001 - Model provider configuration defaults

Use one note per durable choice. Record what was chosen, why, tradeoffs, and supersession history, and link back to the phase, bug, or architecture note that made the choice necessary. See [[07_Templates/Note_Contracts|Note Contracts]].

## Status

- Current status: proposed.
- Keep this section aligned with the `status` frontmatter value.

## Context

- Decision needed: Model provider configuration defaults.
- Related notes: [[02_Phases/Phase_05_model_backed_review_workflow/Phase|PHASE-05 Model Backed Review Workflow]].
- Phase 05 cannot safely hard-code an external model provider default without deciding whether Ravon should prefer an offline stub, an OpenAI-compatible provider from environment variables, or `.ravon.yml` configuration.
- Earlier planning explicitly deferred two questions to Phase 05: default model provider and whether `.ravon.yml` stores provider config versus environment variables.
- Until this decision is resolved, implementation steps should keep the default execution path local/offline and require explicit provider configuration for real LLM calls.

## Decision

- State the chosen direction and boundary clearly.
- Proposed default for implementation planning: use a stub/offline `ModelProvider` as the safe default; enable OpenAI-compatible calls only when explicit config is present.
- Proposed config boundary: secrets such as API keys must come from environment variables; non-secret settings such as provider name, base URL, model name, max findings, and thresholds may be read from `.ravon.yml` if present.
- This remains proposed until Phase 05 execution validates the desired developer experience.

## Alternatives Considered

- List realistic alternatives and why they were not selected.
- Hard-code a real provider as the default: rejected for now because it makes local/offline review depend on network credentials and can leak configuration assumptions into tests.
- Store all provider settings and secrets in `.ravon.yml`: rejected for API keys because secrets should not be committed accidentally; acceptable only for non-secret defaults if documented.
- Require environment variables only: simple and safe for secrets, but less discoverable for non-secret preferences such as model name or base URL.

## Tradeoffs

- Describe costs, risks, complexity, and operational implications.
- Stub-by-default keeps tests deterministic and local, but users must opt in before seeing real model-backed findings.
- Environment-only secrets reduce accidental commits, but documentation must make setup obvious.
- Allowing non-secret `.ravon.yml` model settings improves ergonomics, but config precedence must be tested carefully.

## Consequences

- Record what changes now and any required follow-up work.
- Phase 05 Step 01 should implement a stub provider and explicit OpenAI-compatible provider rather than making network calls mandatory.
- Validation must include missing API key, config precedence, and no-secret logging tests.
- If a future user decision changes the default provider, supersede or update this decision before changing implementation behavior.

## Related Notes

<!-- AGENT-START:decision-related-notes -->
- Phase: [[02_Phases/Phase_05_model_backed_review_workflow/Phase|PHASE-05 Model Backed Review Workflow]]
- Step: [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_01_add-model-provider-abstraction-and-config-loading|STEP-05-01 Add model provider abstraction and config loading]]
- Step: [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_02_create-finding-generation-validation-and-ranking-prompts|STEP-05-02 Create finding generation validation and ranking prompts]]
- Step: [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_03_implement-llm-finding-generation-parser|STEP-05-03 Implement LLM finding generation parser]]
- Step: [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_04_implement-validation-deduping-and-bucket-classification|STEP-05-04 Implement validation deduping and bucket classification]]
- Step: [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_05_add-safety-controls-for-untrusted-pr-content-and-provider-failures|STEP-05-05 Add safety controls for untrusted PR content and provider failures]]
<!-- AGENT-END:decision-related-notes -->

## Change Log

<!-- AGENT-START:decision-change-log -->
- 2026-06-12 - Created as `proposed`.
<!-- AGENT-END:decision-change-log -->
