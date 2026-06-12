# Validation Plan

## Success Condition

Connect preflight, fetch, cache, context, review, reporters, and stores for default/json/markdown modes.

## Validation Commands

- `ravon <pr>; ravon <pr> --json; ravon <pr> --markdown`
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

- Step: [[02_Phases/Phase_04_mock_review_workflow/Steps/Step_04_wire-full-ravon-pr-review-command|STEP-04-04 Wire full ravon pr review command]]
- Phase: [[02_Phases/Phase_04_mock_review_workflow/Phase|Phase 04 Mock Review Workflow]]

## Refinement Validation Detail

<!-- AGENT-START:validation-refinement-detail -->
- Step-specific validation: Mocked CLI tests for happy path, JSON mode, markdown mode, dump mode, preflight failure, and no GitHub/working-tree mutation.
- Always include, when available: `bun run typecheck`, `bun test`, and a focused test/smoke command for this step.
- JSON contract check: if this step touches CLI JSON mode or adapter parsing, assert stdout parses as JSON and diagnostics are on stderr only.
- Safety check: confirm no GitHub posting, branch checkout, patch application, or source-tree mutation happens unless explicitly introduced by a future documented decision.
- Evidence to record: exact command, exit status, and short stdout/stderr summary in Outcome.
<!-- AGENT-END:validation-refinement-detail -->
