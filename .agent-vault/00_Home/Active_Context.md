---
note_type: home_context
template_version: 1
contract_version: 1
title: Active Context
status: active
created: "YYYY-MM-DD"
updated: "YYYY-MM-DD"
tags:
  - agent-vault
  - home
  - context
---

# Active Context

Keep this note short and current.

## Current Objective

<!-- AGENT-START:current-focus -->
_Last refreshed: 2026-06-12._
- Session in progress: none.
- Current step: [[02_Phases/Phase_01_foundation_and_cli_core/Steps/Step_01_scaffold-bun-typescript-effect-project|STEP-01-01 Scaffold Bun TypeScript Effect project]] - status: planned - phase: [[02_Phases/Phase_01_foundation_and_cli_core/Phase|Phase 01 foundation and cli core]]
- Active phase: [[02_Phases/Phase_01_foundation_and_cli_core/Phase|PHASE-01 Foundation and CLI Core]] - status: active - updated: 2026-06-12
- Also active: 33 more additional steps.
<!-- AGENT-END:current-focus -->

## Repo Snapshot

- Repository: `ravon`
- Shape: greenfield CLI tool
- Core stack: TypeScript, Bun, Effect-TS
- GitHub integration: `gh` CLI only
- Primary references: [[01_Architecture/System_Overview|System Overview]] and [[01_Architecture/Code_Map|Code Map]]

## In Scope Right Now

- Scaffold Bun+TS project with Effect
- Build CLI command parser
- Implement `ravon doctor`
- Implement GhCli wrapper
- Implement PR fetch pipeline
- Build domain model, reporters, mock review engine

## Out Of Scope Right Now

- Octokit / GitHub App auth / Webhooks
- Cloud execution, cloud storage, database
- Automatic branch checkout or GitHub posting
- LLM-based review (comes after mock review pipeline works)
- Full Pi harness integration (stub first)

## Working Assumptions

- This repo uses one vault at \`.agent-vault/\`.
- The vault does not contain a nested project folder.
- Notes stay readable in raw Markdown.

## Blockers

<!-- AGENT-START:blockers -->
- No phase, step, or session notes are currently marked blocked.
<!-- AGENT-END:blockers -->

## Open Questions

- Which LLM provider to default to for real finding generation?
- Should `.ravon.yml` support model provider config or just environment variables?

## Critical Bugs

<!-- AGENT-START:critical-bugs -->
- No open sev-1 or sev-2 bugs are currently recorded.
<!-- AGENT-END:critical-bugs -->

## Next Actions

- Keep architecture notes aligned with the code.
- Record non-trivial decisions as dedicated notes.
- Start session logging during real feature work.
