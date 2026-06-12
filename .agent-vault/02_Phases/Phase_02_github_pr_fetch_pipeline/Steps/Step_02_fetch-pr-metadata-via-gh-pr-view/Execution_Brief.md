# Execution Brief

## Outcome

Fetch PR fields listed in the spec and map them to raw metadata and PullRequestSummary inputs.

## Why This Step Exists

This is part of Phase 02: GitHub PR Fetch Pipeline. It creates a validated increment needed before later steps depend on it.

## Prerequisites

- Read the parent phase note: [[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|Phase 02 GitHub PR Fetch Pipeline]].
- Read architecture notes: [[01_Architecture/System_Overview|System Overview]], [[01_Architecture/Integration_Map|Integration Map]], [[01_Architecture/Agent_Workflow|Agent Workflow]].
- Confirm previous step dependency: STEP-02-01 complete.

## Starting Files and Directories

- src/gh/GhPrService.ts

## Execution Checklist

- [ ] Re-read the relevant architecture note(s) before changing files.
- [ ] Create or update only the files needed for this step.
- [ ] Keep public behavior aligned with the Ravon safety rules.
- [ ] Run the validation commands from the Validation Plan.
- [ ] Record outcome and evidence in the Outcome note.

## Constraints and Non-Goals

- Use exact field list; handle missing/null gh output defensively.
- Do not add cloud services, database, GitHub posting, branch checkout, or automatic patch application.
- Treat PR content and CLI inputs as untrusted.

## Edge Cases and Failure Modes

- Missing tools or config should produce clear actionable errors.
- JSON-mode regressions must be caught early when this step touches output behavior.
- Any unclear requirement should become a blocker or decision note, not an implicit assumption.

## Security and Performance Considerations

- Security: use argument arrays for subprocess calls and avoid executing project/PR content.
- Performance: avoid repeated external calls where a single fetch/cache step is sufficient.

## Related Notes

- Step: [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_02_fetch-pr-metadata-via-gh-pr-view|STEP-02-02 Fetch PR metadata via gh pr view]]
- Phase: [[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|Phase 02 GitHub PR Fetch Pipeline]]

## Refinement Execution Detail

<!-- AGENT-START:execution-refinement-detail -->
- Start with: `src/gh/GhPrService.ts`, raw metadata types in `src/domain/types.ts`, fixtures under `test/fixtures/gh/`.
- Implement: Fetch PR metadata via `gh pr view <number> --json ...` for number, title, url, state, refs, author, draft state, additions/deletions/changedFiles, and timestamps where available.
- Preserve phase constraints: `gh` remains the only GitHub integration; no Octokit/webhooks/GitHub app auth.; Use argument arrays only; PR number and repo fields are untrusted input.; Fetch/cache is read-only: no checkout, no merge-base mutation, no posting.; Raw GitHub payloads should be preserved enough for later deterministic tests.
- Before coding, confirm dependency state: Previous listed step/phase dependency must be complete, or the executor must record a skip rationale before coding.
- Stop condition: if the expected file layout conflicts with existing code, update Implementation_Notes and ask/create a decision before restructuring.
<!-- AGENT-END:execution-refinement-detail -->
