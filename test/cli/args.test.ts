import { describe, expect, test } from "bun:test"
import { Effect } from "effect"
import type { CliArgsError } from "../../src/cli/args.ts"
import { parseArgs } from "../../src/cli/args.ts"

const parseOk = (argv: ReadonlyArray<string>) => Effect.runSync(parseArgs(argv))

const parseErr = (argv: ReadonlyArray<string>): CliArgsError => {
  const failure = Effect.runSync(Effect.flip(parseArgs(argv)))
  expect(failure._tag).toBe("CliArgsError")
  return failure
}

describe("parseArgs", () => {
  test("routes a PR number to ReviewPr in terminal mode", () => {
    expect(parseOk(["123"])).toEqual({
      _tag: "ReviewPr",
      prNumber: 123,
      mode: "terminal",
      dump: false
    })
  })

  test("supports --json, --markdown, and --dump on review", () => {
    expect(parseOk(["7", "--json"])).toMatchObject({ _tag: "ReviewPr", mode: "json" })
    expect(parseOk(["7", "--markdown"])).toMatchObject({ _tag: "ReviewPr", mode: "markdown" })
    expect(parseOk(["7", "--dump"])).toMatchObject({ _tag: "ReviewPr", dump: true })
    expect(parseOk(["--json", "7", "--dump"])).toEqual({
      _tag: "ReviewPr",
      prNumber: 7,
      mode: "json",
      dump: true
    })
  })

  test("routes doctor with optional --json", () => {
    expect(parseOk(["doctor"])).toEqual({ _tag: "Doctor", json: false })
    expect(parseOk(["doctor", "--json"])).toEqual({ _tag: "Doctor", json: true })
  })

  test("routes help via --help, -h, and help", () => {
    expect(parseOk(["--help"])).toEqual({ _tag: "Help" })
    expect(parseOk(["-h"])).toEqual({ _tag: "Help" })
    expect(parseOk(["help"])).toEqual({ _tag: "Help" })
  })

  test("fails on missing command with actionable message", () => {
    expect(parseErr([]).message).toContain("Missing command")
  })

  test("fails on invalid PR numbers", () => {
    for (const bad of ["abc", "0", "-5", "1.5", "123abc"]) {
      expect(parseErr([bad]).message).toContain("Invalid PR number")
    }
  })

  test("fails on unknown flags", () => {
    expect(parseErr(["123", "--verbose"]).message).toContain("Unknown flag: --verbose")
  })

  test("fails when --json and --markdown are combined", () => {
    expect(parseErr(["123", "--json", "--markdown"]).message).toContain("mutually exclusive")
  })

  test("fails on extra positional arguments", () => {
    expect(parseErr(["123", "456"]).message).toContain("Unexpected extra argument")
  })

  test("rejects --markdown and --dump on doctor", () => {
    expect(parseErr(["doctor", "--markdown"]).message).toContain("doctor")
    expect(parseErr(["doctor", "--dump"]).message).toContain("doctor")
  })
})
