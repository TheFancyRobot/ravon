---
note_type: architecture
template_version: 2
contract_version: 1
title: System Overview
architecture_id: "ARCH-0001"
status: active
owner: ravon
reviewed_on: "2025-06-12"
created: "2025-06-12"
updated: "2025-06-12"
related_notes:
  - "[[01_Architecture/Domain_Model|Domain Model]]"
  - "[[01_Architecture/Code_Map|Code Map]]"
  - "[[01_Architecture/Integration_Map|Integration Map]]"
  - "[[01_Architecture/Agent_Workflow|Agent Workflow]]"
  - "[[02_Phases/Phase_01_foundation_and_cli_core/Phase|PHASE-01 Foundation and CLI Core]]"
  - "[[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|PHASE-02 GitHub PR Fetch Pipeline]]"
  - "[[02_Phases/Phase_03_domain_model_and_reporting/Phase|PHASE-03 Domain Model and Reporting]]"
  - "[[02_Phases/Phase_06_pi_harness_integration/Phase|PHASE-06 Pi Harness Integration]]"
  - "[[02_Phases/Phase_07_tests_hardening_and_release_readiness/Phase|PHASE-07 Tests Hardening and Release Readiness]]"
tags:
  - agent-vault
  - architecture
---

# System Overview

## Purpose

- Describes the overall architecture of **Ravon** — a local-first, CLI-based automated GitHub PR review tool.

## Overview

Ravon is a Bun/TypeScript CLI tool that reviews GitHub pull requests locally using the GitHub CLI (`gh`) as its sole GitHub integration. It produces structured JSON and markdown reports, grouped by issue buckets (correctness, security, testing, etc.), without posting to GitHub or mutating the working tree. A Pi harness extension adapter allows invocation from within the Pi coding agent.
Current repository scan: this is still a greenfield repository. No application source files, package manifest, test framework, build system, or entry points exist yet. The architecture notes therefore document the intended Ravon architecture from the kickoff specification rather than observed implementation code.

## Key Components

<!-- AGENT-START:architecture-key-components -->
- **CLI** — Command parser and entry point (`ravon <pr-number>`, `ravon doctor`, flags `--json`, `--markdown`, `--dump`)
- **GhCli** — Safe shell-out wrapper for `gh` CLI (argument arrays, no interpolation of PR data)
- **GhPreflight** — Checks that `gh` is installed and authenticated
- **GhRepoService** — Resolves current GitHub repo via `gh repo view`
- **GhPrService** — Fetches PR metadata, changed files, and patch via `gh`
- **GitService** — Verifies current directory is inside a git repo
- **ContextBuilder** — Assembles review context from fetched PR data
- **ReviewEngine** — Orchestrates the full review pipeline (findings → validation → ranking → grouping)
- **FindingGenerator** — Generates findings from diff (mock rule-based initially, LLM-based later)
- **FindingValidator** — Validates/rejects speculative or duplicate findings
- **FindingRanker** — Sorts findings by severity and confidence
- **BucketClassifier** — Assigns findings to the single most-relevant bucket using precedence rules
- **ModelProvider** — Abstraction for LLM completion (OpenAI-compatible, stub for testing)
- **Reporters** — JSON, Markdown, and Terminal output formatters
- **CacheStore** — Writes raw GitHub inputs to `.ravon/cache/gh/`
- **ReportStore** — Writes review reports to `.ravon/reports/`
- **ConfigLoader** — Loads optional `.ravon.yml` config with hardcoded defaults
- **Pi Adapter** — Documented stub for Pi harness extension integration
<!-- AGENT-END:architecture-key-components -->

## Important Paths

<!-- AGENT-START:architecture-important-paths -->
- `src/cli/main.ts` — CLI entry point
- `src/cli/commands/review-pr.ts` — Main `ravon <pr>` command
- `src/cli/commands/doctor.ts` — `ravon doctor` command
- `src/gh/` — GitHub CLI integration layer
- `src/domain/types.ts` — All domain types and schemas
- `src/review/ReviewEngine.ts` — Core review orchestrator
- `src/review/FindingGenerator.ts` — Finding generation (mock → LLM)
- `src/report/` — JSON, Markdown, Terminal reporters
- `src/fs/` — CacheStore, ReportStore
- `src/model/` — Model provider abstraction
- `src/prompts/` — LLM prompt modules
- `src/pi/` — Pi harness adapter stub
- `.ravon/` — Local runtime directory (reports, cache, added to .gitignore)
<!-- AGENT-END:architecture-important-paths -->

## Constraints

- **Safety-first defaults**: Never post to GitHub, never checkout branches, never modify files, never apply patches without explicit flags
- **GitHub CLI only**: No Octokit, no GitHub App auth, no webhooks — `gh` is the sole GitHub integration
- **Local-first**: All data stays local (`.ravon/`), no cloud storage, no database
- **Untrusted input**: All PR content is treated as untrusted; never interpolated into shell commands; all `gh` calls use argument arrays
- **Machine-readable mode**: `--json` must output only valid JSON to stdout; all logs to stderr
- **Effect for core**: Effect-TS for program structure, error handling, services, and dependency management
- **Bun runtime**: Bun for runtime and package manager

## Failure Modes

- `gh` not installed → clear error with install instructions
- `gh` not authenticated → clear error with `gh auth login` instructions
- Not in a git repo → clear error message
- `gh repo view` fails → repo not resolvable error
- PR fetch fails → actionable GhPrError with PR number
- Model provider unreachable → ModelProviderError with model name
- Malformed LLM output → parse errors in finding generation

## Related Notes

<!-- AGENT-START:architecture-related-notes -->
- [[01_Architecture/Domain_Model|Domain Model]]
- [[01_Architecture/Code_Map|Code Map]]
- [[01_Architecture/Integration_Map|Integration Map]]
- [[01_Architecture/Agent_Workflow|Agent Workflow]]
- [[02_Phases/Phase_01_foundation_and_cli_core/Phase|PHASE-01 Foundation and CLI Core]]
- [[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|PHASE-02 GitHub PR Fetch Pipeline]]
- [[02_Phases/Phase_03_domain_model_and_reporting/Phase|PHASE-03 Domain Model and Reporting]]
- [[02_Phases/Phase_06_pi_harness_integration/Phase|PHASE-06 Pi Harness Integration]]
- [[02_Phases/Phase_07_tests_hardening_and_release_readiness/Phase|PHASE-07 Tests Hardening and Release Readiness]]
<!-- AGENT-END:architecture-related-notes -->
