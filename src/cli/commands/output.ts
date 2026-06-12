/**
 * Shared command output shape.
 *
 * Handlers return rendered output instead of writing directly so unit tests
 * can assert on stdout/stderr/exit code without capturing process streams,
 * and so the JSON-only stdout contract is enforceable in one place.
 */
export interface CommandOutput {
  /** Written to stdout verbatim (newline appended). Null means no stdout. */
  readonly stdout: string | null
  /** Written to stderr verbatim (newline appended). Null means no stderr. */
  readonly stderr: string | null
  readonly exitCode: number
}
