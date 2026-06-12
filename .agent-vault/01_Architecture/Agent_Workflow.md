---
note_type: architecture
template_version: 2
contract_version: 1
title: Agent Workflow
architecture_id: ARCH-0003
status: active
owner: ravon
reviewed_on: '2026-06-12'
created: '2025-06-12'
updated: '2026-06-12'
related_notes:
  - '[[01_Architecture/System_Overview|System Overview]]'
  - '[[02_Phases/Phase_01_foundation_and_cli_core/Phase|PHASE-01 Foundation and CLI Core]]'
  - '[[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|PHASE-02 GitHub PR Fetch Pipeline]]'
  - '[[02_Phases/Phase_04_mock_review_workflow/Phase|PHASE-04 Mock Review Workflow]]'
  - '[[02_Phases/Phase_05_model_backed_review_workflow/Phase|PHASE-05 Model Backed Review Workflow]]'
  - '[[02_Phases/Phase_07_tests_hardening_and_release_readiness/Phase|PHASE-07 Tests Hardening and Release Readiness]]'
tags:
  - agent-vault
  - architecture
---

# Agent Workflow

## Purpose

- Describes the step-by-step workflow when `ravon <pr>` is executed.

## Overview

The Ravon review workflow is a linear pipeline: preflight → fetch → cache → build context → review → report. Each step is an Effect that can fail with typed errors.

## Key Components

<!-- AGENT-START:architecture-key-components -->
1. **Preflight** — Verify `gh` installed, `gh` authenticated, inside git repo, `gh repo view` succeeds
2. **Fetch PR data** — `gh pr view` for metadata, `gh api` for files, `gh pr diff` for patch
3. **Cache raw inputs** — Write metadata, files, patch to `.ravon/cache/gh/`
4. **Build review context** — Assemble `ReviewContext` from fetched data
5. **Generate findings** — Mock rule-based (MVP) or LLM-based; analyze diff for issues
6. **Validate findings** — Reject speculative, stylistic, duplicate, or vague findings
7. **Rank findings** — Sort by severity (blocker > warning > nit > question), then confidence
8. **Classify into buckets** — Assign each finding to the most-relevant bucket by precedence
9. **Group into populated buckets** — Only include buckets with findings, sorted by precedence
10. **Compute risk summary** — Aggregate counts and risk level
11. **Render output** — Terminal summary (default), JSON (`--json`), or Markdown (`--markdown`)
12. **Write reports** — JSON and Markdown to `.ravon/reports/`
<!-- AGENT-END:architecture-key-components -->

## Important Paths

<!-- AGENT-START:architecture-important-paths -->
- `src/cli/commands/review-pr.ts` — Workflow entry point
- `src/review/ReviewEngine.ts` — Pipeline orchestrator
- `src/gh/GhPreflight.ts` — Preflight checks
- `.ravon/cache/gh/` — Cached raw inputs
- `.ravon/reports/` — Written reports
<!-- AGENT-END:architecture-important-paths -->

## Constraints

- Pipeline must be interruptible at any step with clear error messages
- `--dump` short-circuits after step 3 (cache only, no review)
- `--json` suppresses all stdout output except the final JSON
- No side effects on the working tree or GitHub

## Failure Modes

- Preflight failure → immediate exit with fix instructions
- Fetch failure → GhPrError with PR number context
- LLM failure → graceful fallback or clear error (no partial output)
- Empty review → valid ReviewResult with empty buckets array and "low" risk

## Related Notes

<!-- AGENT-START:architecture-related-notes -->
- [[01_Architecture/System_Overview|System Overview]]
- [[06_Shared_Knowledge/Agent_Workflow_Playbooks|Agent Workflow Playbooks]]
- [[02_Phases/Phase_01_foundation_and_cli_core/Phase|PHASE-01 Foundation and CLI Core]]
- [[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|PHASE-02 GitHub PR Fetch Pipeline]]
- [[02_Phases/Phase_04_mock_review_workflow/Phase|PHASE-04 Mock Review Workflow]]
- [[02_Phases/Phase_05_model_backed_review_workflow/Phase|PHASE-05 Model Backed Review Workflow]]
- [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Phase|PHASE-07 Tests Hardening and Release Readiness]]
<!-- AGENT-END:architecture-related-notes -->
