# Implementation Notes

- `src/gh/GhRepoService.ts` (new): `GhRepoService` Context.Tag with `resolveRepo({ cwd? })` → `{ owner, name, url }`. Flow: `checkGitRepo` (GitService) → `GhCli.json(["repo","view","--json","owner,name,url"])` → `Schema.decodeUnknownEither` against `{ owner: { login }, name, url }` → normalize only after validation (owner = `owner.login`).
- Typed errors: `NotGitRepositoryError` (reuses GitService detail, covers missing-git and not-a-repo), `RepoResolveError` (wraps any `GhCliError`, message explains non-GitHub remotes are unsupported), `RepoPayloadError` (JSON parsed but wrong shape). Union exported as `RepoDiscoveryError`.
- Seams match the STEP-01-04 pattern: `makeGhRepoService(runner, ghCliService)` for tests, `GhRepoServiceLive` layer (requires `GhCli`), `ghRepoServiceLayer(runner)` convenience for mocks.
- Deviation (small, in-scope): `src/git/GitService.ts#checkGitRepo` gained an optional `{ cwd? }` second parameter so the git check and the gh call honor the same working directory. Backward compatible — existing callers (doctor) unchanged.
- `src/index.ts` exports the new service, errors, layers, and types.
- Enterprise/SSH cases: the `url` field from `gh repo view` is preserved verbatim (no host normalization), so GitHub Enterprise hosts pass through; an SSH-style/`nameWithOwner` payload that does not match the schema fails as `RepoPayloadError` rather than being guessed at.
- Real-world check: `gh repo view --json owner,name,url` in this repo returned `{"name":"ravon","owner":{"id":"...","login":"TheFancyRobot"},"url":"https://github.com/TheFancyRobot/ravon"}` — extra `owner.id` field confirms the schema must tolerate unknown keys (effect Schema.Struct ignores extras by default).

## Related Notes

- Step: [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_01_implement-git-repository-and-github-repo-discovery|STEP-02-01 Implement git repository and GitHub repo discovery]]
- Phase: [[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|Phase 02 github pr fetch pipeline]]

## Planning Assumptions

- Planned from the kickoff specification and current greenfield repo scan.
- No source files existed at planning time.
