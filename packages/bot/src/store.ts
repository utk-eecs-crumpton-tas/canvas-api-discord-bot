import { resolve } from "node:path"
import { z } from "zod"
import { decryptJSONFile, encryptJSONFile } from "./util/crypto.js"
import { fileExists } from "./util/fs.js"

const STORE_FILE = resolve(
  `${import.meta.dirname}/../../../data/guild-store.json`,
)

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
  const isFile = await fileExists(STORE_FILE)
  if (isFile) {
    const text = await decryptJSONFile(STORE_FILE)
    storeCache = guildStoreSchema.parse(text)

    console.log("Loaded existing guild store")
  } else {
    storeCache = {}
    await encryptJSONFile(STORE_FILE, storeCache)

    console.log("Created new guild store")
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
