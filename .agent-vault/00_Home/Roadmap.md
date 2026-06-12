---
note_type: home_index
template_version: 1
contract_version: 1
title: Roadmap
status: active
created: "YYYY-MM-DD"
updated: "YYYY-MM-DD"
tags:
  - agent-vault
  - home
  - roadmap
---

# Roadmap

This roadmap tracks vault evolution and operating habits.

## Principles

- Keep phases small enough to complete and review.
- Prefer useful infrastructure over note sprawl.
- Add automation only after the manual workflow is clear.

## Phase Outline

| Phase | Status | Goal |
| --- | --- | --- |
| Phase 01 Foundation | active | Create the initial scaffold, standards, and starter maps |
| Phase 02 CLI Core | planned | Scaffold Bun+TS project, CLI parser, doctor command, GhCli service |
| Phase 03 PR Fetch | planned | Repo detection, PR metadata/files/patch fetch, --dump command |
| Phase 04 Domain & Reports | planned | Domain types, report/cache storage, reporters (JSON/MD/Terminal) |
| Phase 05 Mock Review | planned | Placeholder review engine, mock findings, bucket grouping |
| Phase 06 LLM Review | planned | Model provider, real finding generation, validation, ranking |
| Phase 07 Pi Integration | planned | Pi harness adapter, manifest, extension stub |

## Near-Term Outcomes

- A dependable home note agents can open first.
- Reusable templates for bugs, decisions, sessions, and phases.
- A small but real architecture map of the `ravon` repo.
- Phase 02–05 milestones prove the full local workflow end-to-end.

## Later Opportunities

- Link bug records to external trackers.
- Generate note skeletons from CLI scripts.
- Validate required sections and stale indexes automatically.

## Related Notes

- [[00_Home/Dashboard|Dashboard]]
- [[00_Home/Active_Context|Active Context]]
