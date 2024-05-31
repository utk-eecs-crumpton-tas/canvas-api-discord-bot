import { readFile, writeFile } from "node:fs/promises"
import { z } from "zod"
import { createMissing } from "./util/fs.js"

const STORE_FILE = `${import.meta.dirname}/../guild-store.json`

const guildStoreSchema = z.record(
  z.string(),
  z.object({
    canvasCourseId: z.string(),
    discordAuthRoleId: z.string(),
  }),
)

type GuildStore = z.infer<typeof guildStoreSchema>
export type GuildEntry = GuildStore[string]

let storeCache: GuildStore | null = null

async function writeGuildStore(data: GuildStore) {
  await writeFile(STORE_FILE, JSON.stringify(data), "utf-8")
}

export async function createGuildStore() {
  const wasCreated = await createMissing(STORE_FILE, JSON.stringify({}))
  if (wasCreated) console.log("Loaded existing guild store")
  else console.log("Created new guild store")

  const text = await readFile(STORE_FILE, "utf-8")
  storeCache = guildStoreSchema.parse(JSON.parse(text))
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
