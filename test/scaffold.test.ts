import { describe, expect, test } from "bun:test"
import { Effect } from "effect"
import { CLI_NAME, program } from "../src/index.ts"

describe("project scaffold", () => {
  test("exposes the CLI name", () => {
    expect(CLI_NAME).toBe("ravon")
  })

  test("CLI placeholder program is runnable via Effect", () => {
    const result = Effect.runSync(program)
    expect(result).toBe("ravon")
  })
})
