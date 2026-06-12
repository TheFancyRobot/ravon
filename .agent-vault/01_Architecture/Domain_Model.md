---
note_type: architecture
template_version: 2
contract_version: 1
title: Domain Model
architecture_id: ARCH-0004
status: active
owner: ravon
reviewed_on: '2026-06-12'
created: '2025-06-12'
updated: '2026-06-12'
related_notes:
  - '[[01_Architecture/System_Overview|System Overview]]'
  - '[[02_Phases/Phase_03_domain_model_and_reporting/Phase|PHASE-03 Domain Model and Reporting]]'
  - '[[02_Phases/Phase_04_mock_review_workflow/Phase|PHASE-04 Mock Review Workflow]]'
  - '[[02_Phases/Phase_05_model_backed_review_workflow/Phase|PHASE-05 Model Backed Review Workflow]]'
  - '[[02_Phases/Phase_07_tests_hardening_and_release_readiness/Phase|PHASE-07 Tests Hardening and Release Readiness]]'
tags:
  - agent-vault
  - architecture
---

# Domain Model

## Purpose

- Documents the core domain types and business rules for Ravon's PR review model.

## Overview

Ravon models a PR review as a `ReviewResult` containing `PullRequestSummary`, `ReviewSummary`, and a list of `ReviewBucket`s. Each bucket groups `ReviewFinding`s by category (correctness, security, testing, etc.). Findings have severity, confidence, evidence, and suggested solutions. Only populated buckets appear in output.

## Key Components

<!-- AGENT-START:architecture-key-components -->
- **ReviewResult** — Top-level review output: `schemaVersion`, `pullRequest`, `summary`, `buckets`, `generatedAt`
- **PullRequestSummary** — PR metadata: number, title, url, state, refs, additions/deletions/changedFiles, isDraft
- **ReviewSummary** — Aggregate counts: risk level, finding/blocker/warning/nit/question counts
- **ReviewBucket** — Grouped findings by category: `id` (ReviewBucketId), `label`, `findings` (non-empty)
- **ReviewFinding** — Individual issue: `id`, `bucketId`, `severity`, `confidence`, `title`, `body`, `suggestedSolution`, `suggestedPatch?`, `location?`, `evidence[]`, `postable`
- **ReviewBucketId** — Union: correctness, security, testing, maintainability, performance, developer-experience, documentation
- **FindingSeverity** — Union: blocker, warning, nit, question
- **FindingLocation** — Optional: path, line?, startLine?, endLine?
- **ReviewPolicy** — Configurable: mode, maxFindings, minConfidence, enabledBuckets
- **GhPrMetadata** — Raw PR metadata from `gh pr view`
- **GhPrFile** — Raw PR file from `gh api`
- **GhRepoInfo** — Resolved repo: owner, name, url
- **ReviewContext** — Assembled context for the review engine: repo, pullRequest, metadata, files, patch, createdAt
<!-- AGENT-END:architecture-key-components -->

## Important Paths

<!-- AGENT-START:architecture-important-paths -->
- `src/domain/types.ts` — All domain type definitions, Schema annotations, helper functions
- `src/domain/index.ts` — Re-exports
<!-- AGENT-END:architecture-important-paths -->

## Constraints

- **Bucket invariant**: `result.buckets.every(bucket => bucket.findings.length > 0)` — empty buckets must never appear
- **Single bucket assignment**: Each finding belongs to exactly one most-relevant bucket
- **Bucket precedence** (highest to lowest): Security → Correctness → Performance → Testing → Maintainability → Developer Experience → Documentation
- **Suggested solutions**: Every actionable finding must include a specific, practical, scoped `suggestedSolution`
- **`suggestedPatch`**: Optional; only for small, obvious, low-risk fixes — never for architecture changes, security rewrites, multi-file refactors, ambiguous logic, or domain decisions
- **Risk scoring**: blocker present → critical; 3+ warnings → high; 1+ warnings → medium; else low

## Failure Modes

- Finding assigned to wrong bucket → BucketClassifier must resolve using precedence rules
- Duplicate findings across buckets → FindingValidator/FindingRanker must deduplicate
- Vague suggestedSolution → FindingValidator must reject
- Empty buckets in output → violates invariant, groupIntoBuckets filters them
- Invalid LLM JSON → parse errors must be caught and reported clearly

## Related Notes

<!-- AGENT-START:architecture-related-notes -->
- [[01_Architecture/System_Overview|System Overview]]
- [[02_Phases/Phase_03_domain_model_and_reporting/Phase|PHASE-03 Domain Model and Reporting]]
- [[02_Phases/Phase_04_mock_review_workflow/Phase|PHASE-04 Mock Review Workflow]]
- [[02_Phases/Phase_05_model_backed_review_workflow/Phase|PHASE-05 Model Backed Review Workflow]]
- [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Phase|PHASE-07 Tests Hardening and Release Readiness]]
<!-- AGENT-END:architecture-related-notes -->
