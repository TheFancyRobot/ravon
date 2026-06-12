/**
 * Ravon public module surface.
 */
export { CLI_NAME, CliArgsError, USAGE, parseArgs, route, run } from "./cli/main.ts"
export type { CommandOutput, ParsedCommand, RunDeps } from "./cli/main.ts"
export {
  GhCli,
  GhCliLive,
  GhCommandError,
  GhJsonParseError,
  GhNotInstalledError,
  GhTimeoutError,
  ghCliLayer,
  makeGhCli
} from "./gh/GhCli.ts"
export type { GhCallOptions, GhCliError, GhCliService, GhTextError } from "./gh/GhCli.ts"
export {
  GhRepoService,
  GhRepoServiceLive,
  NotGitRepositoryError,
  RepoPayloadError,
  RepoResolveError,
  ghRepoServiceLayer,
  makeGhRepoService
} from "./gh/GhRepoService.ts"
export type { GhRepoServiceShape, RepoDiscoveryError, RepoIdentity } from "./gh/GhRepoService.ts"
export {
  GhPrService,
  GhPrServiceLive,
  InvalidPrNumberError,
  InvalidRepoIdentityError,
  PR_VIEW_FIELDS,
  PrFetchError,
  PrFilesFetchError,
  PrFilesPayloadError,
  PrPayloadError,
  ghPrServiceLayer,
  makeGhPrService
} from "./gh/GhPrService.ts"
export type {
  GhPrServiceShape,
  PrFilesError,
  PrFilesRepo,
  PrFilesResult,
  PrMetadataError,
  PrMetadataResult
} from "./gh/GhPrService.ts"
export type { GhPrFile, GhPrMetadata } from "./domain/types.ts"
export { checkGhAuth, checkGhInstalled, checkGhRepoView } from "./gh/GhPreflight.ts"
export type { PreflightResult } from "./gh/GhPreflight.ts"
export { checkGitRepo } from "./git/GitService.ts"
export type { GitCheckResult } from "./git/GitService.ts"
export { bunCommandRunner } from "./proc/CommandRunner.ts"
export type { CommandOptions, CommandResult, CommandRunner } from "./proc/CommandRunner.ts"
