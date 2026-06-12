# Implementation Notes

- Implemented as a second method (`fetchPrFiles`) on the existing `GhPrService` in `src/gh/GhPrService.ts` rather than a new module, since the step's starting point named that file and the service already owns PR-scoped gh calls.
- Pagination uses `gh api repos/{owner}/{name}/pulls/{n}/files --paginate --slurp`. Plain `--paginate` concatenates one JSON array per page (`[...][...]`), which is not a single parseable document for `GhCli.json`; `--slurp` (gh >= 2.45; local gh is 2.93.0) wraps the pages into one outer array. The schema is therefore `Array(Array(GhPrFileEntry))` and pages are flattened in API order.
- `raw` in `PrFilesResult` preserves the verbatim slurped payload (array of pages) for STEP-02-05 dump/cache; `files` is the flattened typed list (`GhPrFile` in `src/domain/types.ts`).
- Security: owner and repo name are untrusted (they come from `gh repo view`) and are embedded in the API path, so they are validated before any subprocess call — owner `^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$`, repo name `^[A-Za-z0-9._-]+$` excluding `.`/`..` (so `.github` and `my_repo.js` pass, `a/b`, `..`, query strings, and shell metacharacters fail with `InvalidRepoIdentityError`). PR number reuses the STEP-02-02 positive-safe-integer check.
- gh entry fields kept per the brief: filename, status, additions, deletions, changes, plus optional sha/blob_url/raw_url/patch/previous_filename normalized to `null`. `patch` is absent for binary files; `previous_filename` only appears for renames; the deleted-file fixture also covers `sha: null`.
- Real-gh smoke against this repo (TheFancyRobot/ravon, which has no PRs) exercised the failure path: exit 1, stderr `gh: Not Found (HTTP 404)`; note gh also slurps the JSON error body to stdout, but the nonzero exit means `GhCli` fails before parsing, so this is harmless.

## Related Notes

- Step: [[02_Phases/Phase_02_github_pr_fetch_pipeline/Steps/Step_03_fetch-changed-files-via-gh-api-pagination|STEP-02-03 Fetch changed files via gh api pagination]]
- Phase: [[02_Phases/Phase_02_github_pr_fetch_pipeline/Phase|Phase 02 github pr fetch pipeline]]

## Planning Assumptions

- Planned from the kickoff specification and current greenfield repo scan.
- No source files existed at planning time.
