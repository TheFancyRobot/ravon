---
note_type: architecture
template_version: 2
contract_version: 1
title: Integration Map
architecture_id: ARCH-0005
status: active
owner: ravon
reviewed_on: '2026-06-12'
created: '2025-06-12'
updated: '2026-06-12'
related_notes:
  - '[[01_Architecture/System_Overview|System Overview]]'
  - '[[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|PHASE-02 GitHub PR Fetch Pipeline]]'
  - '[[02_Phases/Phase_05_model_backed_review_workflow/Phase|PHASE-05 Model Backed Review Workflow]]'
  - '[[02_Phases/Phase_06_pi_harness_integration/Phase|PHASE-06 Pi Harness Integration]]'
tags:
  - agent-vault
  - architecture
---

# Integration Map

## Purpose

- Documents all external integrations and their boundaries.

## Overview

Ravon integrates with three external systems: the GitHub CLI (`gh`), an LLM model provider (OpenAI-compatible), and the Pi coding agent harness. Each integration has a clear boundary and safety constraints.

## Key Components

<!-- AGENT-START:architecture-key-components -->
- **GitHub CLI (`gh`)** — Sole GitHub integration
  - Used for: auth status, repo view, PR view, PR diff, API pagination
  - Boundary: All calls go through `GhCli` service using argument arrays
  - Auth: Requires `gh auth login` before use
  - Safety: Never interpolates PR content into shell; always uses argument arrays
- **LLM Model Provider** — OpenAI-compatible chat completions API
  - Used for: Finding generation, validation, ranking
  - Boundary: All calls go through `ModelProvider` service interface
  - Config: baseUrl, apiKey, model name from environment or config
  - Fallback: Stub provider returns empty findings for testing/offline
- **Pi Harness** — Coding agent extension
  - Used for: Running Ravon from within the Pi agent workflow
  - Boundary: Adapter invokes `ravon <pr> --json` and parses stdout
  - Safety: Pi adapter does NOT implement review logic; it delegates to CLI
  - Future actions: open file, copy finding, ask agent to fix, export markdown
<!-- AGENT-END:architecture-key-components -->

## Important Paths

<!-- AGENT-START:architecture-important-paths -->
- `src/gh/GhCli.ts` — GitHub CLI wrapper boundary
- `src/model/ModelProvider.ts` — LLM provider boundary
- `src/pi/PiHarnessAdapter.ts` — Pi harness boundary
- `.ravon.yml` — Optional config (github.remote, model settings)
<!-- AGENT-END:architecture-important-paths -->

## Constraints

- No Octokit, no GitHub App auth, no webhooks — `gh` only
- No cloud storage, no database, no cloud queues
- PR content is untrusted — never interpolated into shell commands
- Pi adapter must not duplicate review logic

## Failure Modes

- `gh` not installed or not authenticated → clear error with fix instructions
- Model API unreachable → ModelProviderError with model name
- Pi harness API unavailable → adapter falls back to documented stub
- `gh` rate limiting → may need retry/backoff in future

## Related Notes

<!-- AGENT-START:architecture-related-notes -->
- [[01_Architecture/System_Overview|System Overview]]
- [[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|PHASE-02 GitHub PR Fetch Pipeline]]
- [[02_Phases/Phase_05_model_backed_review_workflow/Phase|PHASE-05 Model Backed Review Workflow]]
- [[02_Phases/Phase_06_pi_harness_integration/Phase|PHASE-06 Pi Harness Integration]]
<!-- AGENT-END:architecture-related-notes -->
