# Ravon

Local-first GitHub PR review CLI built on Bun + TypeScript + Effect.

Ravon reviews pull requests from your terminal. It reads PR data through the
GitHub CLI (`gh`), runs analysis locally, and writes results to stdout or to
local files under `.ravon/`. It never posts to GitHub and never mutates your
working tree.

## Status

Phase 01 (Foundation and CLI Core) is complete: project scaffold, CLI parser
and routing, `ravon doctor` preflight checks, and the safe `GhCli` process
wrapper. PR fetching arrives in Phase 02; review analysis and reporting in
Phase 03.

## Requirements

- [Bun](https://bun.sh) (runtime and test runner)
- [GitHub CLI (`gh`)](https://cli.github.com), installed and authenticated (`gh auth login`)
- A git repository with a GitHub remote (for PR review commands)

## Install and run

```sh
bun install
bun run src/cli/main.ts --help
```

## Commands

```
Usage: ravon <command>

Commands:
  ravon <pr-number> [--json | --markdown] [--dump]
                         Review a pull request by number (fetching arrives in Phase 02)
  ravon doctor [--json]
                         Check local environment readiness

Flags:
  --json                 Machine-readable output: stdout is JSON only
  --markdown             Markdown report on stdout (review command only)
  --dump                 Persist raw inputs under .ravon/ (takes effect in Phase 02)
  -h, --help             Show this help
```

### `ravon <pr-number>`

Reviews the given PR by number. The PR number must be a positive integer
(1–9999999999); anything else is rejected with a usage error. `--json` and
`--markdown` are mutually exclusive; the default mode is human-readable
terminal output. In Phase 01 this command returns a structured
`not_implemented` result while preserving the output contract below.

### `ravon doctor`

Runs read-only preflight checks and exits 1 if any check fails:

1. Bun runtime present
2. Current directory is inside a git repository
3. `gh` installed
4. `gh` authenticated
5. `gh` can resolve the current repository
6. Provider configuration (placeholder until the model provider arrives)

`doctor` only supports `--json`; it never mutates anything.

## Safety defaults

These are deliberate, permanent defaults — not missing features:

- **No GitHub posting.** Ravon never creates comments, reviews, or any other
  write through the GitHub API. All `gh` usage is read-only.
- **No branch checkout, no patch application, no working-tree mutation.**
  Reviewing a PR never changes your repository state.
- **Local-first.** No cloud services, no database. All runtime data stays on
  your machine under `.ravon/`.
- **Untrusted inputs.** CLI arguments, configuration, and PR content
  (titles, bodies, diffs) are treated as untrusted data: they are validated,
  never shell-interpolated, and never executed.
- **No shell interpolation.** All subprocess calls go through the `GhCli` /
  `CommandRunner` services, which accept argument arrays only (argv-style).
  There is no string-built shell command anywhere, so hostile PR content
  cannot inject commands. Subprocess calls support explicit `cwd` and
  timeouts, and timeouts surface as typed errors.

Any future deviation (for example an explicit opt-in posting flag) requires a
recorded decision; it will never become a default.

## Output contract

- **JSON mode (`--json`): stdout is JSON only.** Exactly one JSON document is
  written to stdout and nothing else. All diagnostics, warnings, and progress
  messages go to stderr. This keeps Ravon safely scriptable
  (`ravon 123 --json | jq ...`) and is relied on by downstream adapters.
- **Terminal/markdown modes** write the report to stdout and diagnostics to
  stderr.
- **Exit codes:** `0` on success, `1` on usage errors and failed doctor
  checks. Usage errors print an actionable message plus usage to stderr.
- An empty finding set is a valid, successful review result — not an error.

## Local files

All runtime artifacts live under `.ravon/` in the repository root, which is
gitignored and must never be committed:

- `.ravon/cache/gh/` — raw GitHub inputs persisted by `--dump` (Phase 02)
- `.ravon/reports/` — saved review reports (Phase 03)

Ravon never writes outside `.ravon/` (and stdout/stderr).

## Configuration

Phase 01 ships with hardcoded defaults and no config file. The planned
boundary (later phase, `src/config/ConfigLoader.ts`):

- Optional `.ravon.yml` in the repository root, merged over hardcoded
  defaults — Ravon must always work with no config file present.
- Expected to cover model provider selection/endpoint and review tuning.
- Secrets (API keys) come from environment variables, never from the config
  file, and are redacted from diagnostics.
- Config values are untrusted input: validated on load, with actionable
  errors for invalid config.

## Development

```sh
bun install          # install dependencies
bun run typecheck    # tsc --noEmit
bun test             # run the test suite
```

Source layout:

- `src/cli/` — argv parsing (`args.ts`), entry point (`main.ts`), command
  handlers (`commands/`)
- `src/proc/` — `CommandRunner`: argv-only subprocess seam (cwd, timeout)
- `src/gh/` — `GhCli` Effect service (typed errors, text/json calls) and
  doctor preflight checks
- `src/git/` — local git checks
- `test/` — mirrors `src/`

Conventions: Effect services with typed `Data.TaggedError` failures;
handlers return a `CommandOutput` (`stdout`/`stderr`/`exitCode`) instead of
writing to streams directly, so the JSON-only stdout contract is enforceable
and testable in one place.
