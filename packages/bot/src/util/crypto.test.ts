import { afterAll, expect, test } from "vitest"
import { deleteFile, readJSONFile } from "../util/fs.ts"
import { decryptJSONFile, encryptJSONFile } from "./crypto.ts"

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
  await deleteFile(TEST_FILENAME)
})
