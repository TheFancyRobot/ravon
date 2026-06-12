import { describe, expect, test } from "bun:test"
import { Effect } from "effect"
import { CLI_NAME, run } from "../src/index.ts"

describe("project scaffold", () => {
  test("exposes the CLI name", () => {
    expect(CLI_NAME).toBe("ravon")
  })

  test("CLI program is runnable via Effect", () => {
    const output = Effect.runSync(run(["--help"]))
    expect(output.exitCode).toBe(0)
  })
})
