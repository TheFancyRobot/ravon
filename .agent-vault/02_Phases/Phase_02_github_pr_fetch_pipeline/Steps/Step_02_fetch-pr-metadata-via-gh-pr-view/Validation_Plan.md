# Validation Plan

## Success Condition

Fetch PR fields listed in the spec and map them to raw metadata and PullRequestSummary inputs.

## Validation Commands

- `bun test with mocked gh; manual gh pr view on a real PR`
- `bun run typecheck` when TypeScript project files exist
- `bun test` when tests exist

## Manual Checks

- Confirm no unintended files outside the step scope changed.
- Confirm runtime artifacts under `.ravon/` are ignored or excluded from commits.
- If this step touches CLI output, confirm `--json` stdout is valid JSON only.

## Edge Cases to Check

- Missing `gh` or unauthenticated `gh` where relevant.
- Not running inside a git repository where relevant.
- Invalid PR number or unavailable PR where relevant.
- Empty finding set should remain a valid low-risk review result where relevant.

## Recovery Expectations

- If validation fails, stop and record the failure in Implementation_Notes before broadening scope.
- If a requirement is ambiguous, create a decision note or ask before implementing a workaround.
- If command output differs across environments, capture the observed command and stderr/stdout summary.

## Regression Expectations

- Existing completed phases should continue to pass their validation commands after this step.
- Safety defaults must remain intact: no posting, no checkout, no patch application.

## Related Notes

- Step: [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_02_fetch-pr-metadata-via-gh-pr-view|STEP-02-02 Fetch PR metadata via gh pr view]]
- Phase: [[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|Phase 02 GitHub PR Fetch Pipeline]]

## Refinement Validation Detail

<!-- AGENT-START:validation-refinement-detail -->
- Step-specific validation: Fixture tests map raw gh JSON to typed metadata and PullRequestSummary inputs; invalid PR and missing fields produce actionable errors.
- Always include, when available: `bun run typecheck`, `bun test`, and a focused test/smoke command for this step.
- JSON contract check: if this step touches CLI JSON mode or adapter parsing, assert stdout parses as JSON and diagnostics are on stderr only.
- Safety check: confirm no GitHub posting, branch checkout, patch application, or source-tree mutation happens unless explicitly introduced by a future documented decision.
- Evidence to record: exact command, exit status, and short stdout/stderr summary in Outcome.
<!-- AGENT-END:validation-refinement-detail -->
