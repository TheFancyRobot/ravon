---
note_type: architecture
template_version: 2
contract_version: 1
title: Code Map
architecture_id: ARCH-0002
status: active
owner: ravon
reviewed_on: '2026-06-12'
created: '2025-06-12'
updated: '2026-06-12'
related_notes:
  - '[[01_Architecture/System_Overview|System Overview]]'
  - '[[01_Architecture/Code_Graph|Code Graph]]'
  - '[[02_Phases/Phase_01_foundation_and_cli_core/Phase|PHASE-01 Foundation and CLI Core]]'
  - '[[02_Phases/Phase_03_domain_model_and_reporting/Phase|PHASE-03 Domain Model and Reporting]]'
  - '[[02_Phases/Phase_04_mock_review_workflow/Phase|PHASE-04 Mock Review Workflow]]'
  - '[[02_Phases/Phase_06_pi_harness_integration/Phase|PHASE-06 Pi Harness Integration]]'
tags:
  - agent-vault
  - architecture
---

# Code Map

## Purpose

- Maps the planned source layout and module dependencies for Ravon.

## Overview

Ravon follows a clean layered architecture with dependency flow from CLI/Pi Adapter → ReviewEngine → GhPrService + ContextBuilder + ModelProvider → Reporters. The codebase is organized into domain-logical modules under `src/`.

## Key Components

<!-- AGENT-START:architecture-key-components -->
- **src/cli/** — CLI entry point and command handlers
  - `main.ts` — Bun entry point, command routing
  - `commands/review-pr.ts` — `ravon <pr>` command
  - `commands/doctor.ts` — `ravon doctor` command
- **src/domain/** — Core domain types and schemas
  - `types.ts` — ReviewResult, ReviewFinding, ReviewBucket, severity, bucket IDs, helpers
  - `index.ts` — Re-exports
- **src/gh/** — GitHub CLI integration layer
  - `GhCli.ts` — Safe shell-out wrapper (text/json methods, argument arrays)
  - `GhPreflight.ts` — Install/auth checks
  - `GhRepoService.ts` — Repo resolution via `gh repo view`
  - `GhPrService.ts` — PR metadata, files, patch fetch
  - `index.ts` — Re-exports
- **src/git/** — Git repository checks
  - `GitService.ts` — Verify inside git repo
- **src/review/** — Review pipeline
  - `ReviewEngine.ts` — Orchestrator (findings → validation → ranking → grouping)
  - `ContextBuilder.ts` — Assemble ReviewContext from fetched data
  - `FindingGenerator.ts` — Mock rule-based → LLM-based generation
  - `FindingValidator.ts` — Validate/reject findings
  - `FindingRanker.ts` — Sort by severity/confidence
  - `BucketClassifier.ts` — Bucket assignment by precedence
  - `RiskScorer.ts` — Risk level computation
  - `index.ts` — Re-exports
- **src/model/** — LLM provider abstraction
  - `ModelProvider.ts` — Service interface + stub
  - `OpenAICompatibleProvider.ts` — OpenAI-compatible API provider
  - `index.ts` — Re-exports
- **src/report/** — Output formatters
  - `JsonReporter.ts` — JSON serialization
  - `MarkdownReporter.ts` — Markdown report with bucket sections
  - `TerminalReporter.ts` — Colored terminal summary
  - `index.ts` — Re-exports
- **src/fs/** — Local storage
  - `CacheStore.ts` — Write raw GitHub inputs to `.ravon/cache/gh/`
  - `ReportStore.ts` — Write reports to `.ravon/reports/`
  - `index.ts` — Re-exports
- **src/config/** — Configuration
  - `ConfigLoader.ts` — Load `.ravon.yml` with defaults
  - `index.ts` — Re-exports
- **src/prompts/** — LLM prompt modules
  - `finding-generation.ts` — System/user prompt for finding generation
  - `finding-validation.ts` — System/user prompt for validation
  - `final-ranking.ts` — System/user prompt for ranking/dedup
- **src/pi/** — Pi harness integration
  - `PiHarnessAdapter.ts` — Documented adapter stub
  - `manifest.ts` — Pi extension manifest
<!-- AGENT-END:architecture-key-components -->

## Important Paths

<!-- AGENT-START:architecture-important-paths -->
- `src/cli/main.ts` — Entry point
- `src/domain/types.ts` — All domain types
- `src/review/ReviewEngine.ts` — Core orchestrator
- `src/gh/GhCli.ts` — GitHub CLI wrapper
- `.ravon/` — Local runtime directory (reports + cache)
<!-- AGENT-END:architecture-important-paths -->

## Constraints

- Dependency flow: CLI / Pi Adapter → ReviewEngine → GhPrService + ContextBuilder + ModelProvider → Reporters
- Pi harness adapter must NOT implement review logic; it calls the same core review engine or invokes CLI with `--json`
- GhCli must use argument arrays, never interpolate user-controlled values into shell strings
- `--json` mode: stdout must contain only valid JSON; all logs to stderr

## Failure Modes

- Circular dependencies between modules → keep dependency flow strictly top-down
- GhCli shell interpolation → security risk; must always use argument arrays
- Review engine coupling to CLI → engine must be usable from both CLI and Pi adapter

## Related Notes

<!-- AGENT-START:architecture-related-notes -->
- [[01_Architecture/System_Overview|System Overview]]
- [[01_Architecture/Code_Graph|Code Graph]]
- [[02_Phases/Phase_01_foundation_and_cli_core/Phase|PHASE-01 Foundation and CLI Core]]
- [[02_Phases/Phase_03_domain_model_and_reporting/Phase|PHASE-03 Domain Model and Reporting]]
- [[02_Phases/Phase_04_mock_review_workflow/Phase|PHASE-04 Mock Review Workflow]]
- [[02_Phases/Phase_06_pi_harness_integration/Phase|PHASE-06 Pi Harness Integration]]
<!-- AGENT-END:architecture-related-notes -->
