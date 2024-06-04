import { resolve } from "node:path"
import { z } from "zod"
import { decryptJSONFile, encryptJSONFile } from "./util/crypto.js"
import { createDirectory, pathExists } from "./util/fs.js"

const STORE_DIR = resolve(import.meta.dirname, "..", "..", "..", "data")
const STORE_FILE = resolve(STORE_DIR, "guild-store.json")

const guildStoreSchema = z.record(
  z.string(),
  z.object({
    canvasAccessToken: z.string(),
    canvasCourseId: z.string(),
    discordAuthRoleId: z.string(),
  }),
)

type GuildStore = z.infer<typeof guildStoreSchema>
export type GuildEntry = GuildStore[string]

let storeCache: GuildStore | null = null

async function writeGuildStore(data: GuildStore) {
  await encryptJSONFile(STORE_FILE, data)
}

export async function createGuildStore() {
  // Create the data directory if it doesn't exist
  // This directory should be registered as a volume and preexisting in deployment
  const isDir = await createDirectory(STORE_DIR)
  if (isDir) console.log(`Created new directory: ${STORE_DIR}`)
  else console.log(`Directory already exists: ${STORE_DIR}`)

  // Create the store file if it doesn't exist
  const isFile = await pathExists(STORE_FILE)
  if (isFile) {
    const text = await decryptJSONFile(STORE_FILE)
    storeCache = guildStoreSchema.parse(text)

    console.log(`Loaded existing guild store: ${STORE_FILE}`)
  } else {
    storeCache = {}
    await encryptJSONFile(STORE_FILE, storeCache)

    console.log(`Created new guild store: ${STORE_FILE}`)
  }
}

function readGuildStore() {
  if (storeCache === null) throw new Error("Guild store not initialized")
  return storeCache
}

export function readGuildEntry(guildId: string) {
  const data = readGuildStore()
  return data[guildId] ?? null
}

export async function writeGuildEntry(guildId: string, guildData: GuildEntry) {
  const store = readGuildStore()
  store[guildId] = guildData
  await writeGuildStore(store)
}

export async function deleteGuildEntry(guildId: string) {
  const data = readGuildStore()
  delete data[guildId]
  await writeGuildStore(data)
}

export function hasGuildEntry(guildId: string) {
  const data = readGuildStore()
  return guildId in data
}
