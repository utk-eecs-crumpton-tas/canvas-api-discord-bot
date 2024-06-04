import { access, mkdir, readFile, unlink, writeFile } from "node:fs/promises"
import { getErrorCode } from "./error.js"

function isPathNotFoundError(error: unknown) {
  return getErrorCode(error) === "ENOENT"
}

export async function pathExists(path: Parameters<typeof access>[0]) {
  try {
    await access(path)
    return true
  } catch (error) {
    if (!isPathNotFoundError(error)) throw error
    return false
  }
}
export async function createDirectory(path: Parameters<typeof mkdir>[0]) {
  const exists = await pathExists(path)
  if (exists) return false
  await mkdir(path)
  return true
}

export async function readJSONFile(path: Parameters<typeof readFile>[0]) {
  const text = await readFile(path, "utf-8")
  return JSON.parse(text)
}
export async function writeJSONFile(
  path: Parameters<typeof writeFile>[0],
  data: unknown,
) {
  await writeFile(path, JSON.stringify(data), "utf-8")
}

export async function deleteFile(path: Parameters<typeof unlink>[0]) {
  try {
    await unlink(path)
  } catch (error) {
    if (!isPathNotFoundError(error)) throw error
  }
}
