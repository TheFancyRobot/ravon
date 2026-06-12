# Validation Plan

## Success Condition

Ensure prompts treat PR content as untrusted and failures route to clear stderr/errors.

## Validation Commands

- `simulate provider error; verify JSON mode stderr only`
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

- Step: [[02_Phases/Phase_05_model_backed_review_workflow/Steps/Step_05_add-safety-controls-for-untrusted-pr-content-and-provider-failures|STEP-05-05 Add safety controls for untrusted PR content and provider failures]]
- Phase: [[02_Phases/Phase_05_model_backed_review_workflow/Phase|Phase 05 Model Backed Review Workflow]]

## Refinement Validation Detail

<!-- AGENT-START:validation-refinement-detail -->
- Step-specific validation: Tests prove malicious PR text cannot alter system prompt boundaries, secrets are redacted, provider failures do not emit partial JSON stdout, and offline stub path still works.
- Always include, when available: `bun run typecheck`, `bun test`, and a focused test/smoke command for this step.
- JSON contract check: if this step touches CLI JSON mode or adapter parsing, assert stdout parses as JSON and diagnostics are on stderr only.
- Safety check: confirm no GitHub posting, branch checkout, patch application, or source-tree mutation happens unless explicitly introduced by a future documented decision.
- Evidence to record: exact command, exit status, and short stdout/stderr summary in Outcome.
<!-- AGENT-END:validation-refinement-detail -->
