import { access, writeFile } from "node:fs/promises"
import { getErrorCode } from "./error.js"

export async function createMissing(path: string, content: string) {
  try {
    await access(path)
    return true
  } catch (error) {
    if (getErrorCode(error) !== "ENOENT") throw error
    await writeFile(path, content, "utf-8")
    return false
  }
}
