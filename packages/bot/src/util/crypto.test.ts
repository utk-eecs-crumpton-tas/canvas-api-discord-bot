import { unlink } from "node:fs/promises"
import { afterAll, expect, test } from "vitest"
import { readJSONFile } from "../util/fs.js"
import { decryptJSONFile, encryptJSONFile } from "./crypto.js"

const TEST_FILENAME = "test.json"

test("encrypts and decrypts", async () => {
  const input = {
    test: "test",
    somethingElse: "somethingElse",
    number: 123,
    nested: {
      test: "test",
    },
  }

  await encryptJSONFile(TEST_FILENAME, input)
  const encrypted = await readJSONFile(TEST_FILENAME)
  expect(encrypted.content).not.toEqual(input)

  const output = await decryptJSONFile(TEST_FILENAME)
  expect(output).toEqual(input)
})

afterAll(async () => {
  await unlink(TEST_FILENAME)
})
