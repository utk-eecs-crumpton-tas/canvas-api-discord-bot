import { access, readFile, writeFile } from "node:fs/promises"
import { z } from "zod"

const STORE_FILE = `${import.meta.dirname}/../guild-store.json`

const guildStoreSchema = z.record(
  z.string(),
  z.object({
    canvasCourseId: z.string(),
    discordAuthRoleId: z.string(),
  }),
)

type GuildStore = z.infer<typeof guildStoreSchema>
export type GuildData = GuildStore[string]

let storeCache: GuildStore | null = null

const writeGuildStore = async (data: GuildStore) => {
  await writeFile(STORE_FILE, JSON.stringify(data), "utf-8")
}

export const createGuildStore = async () => {
  try {
    await access(STORE_FILE)
    const text = await readFile(STORE_FILE, "utf-8")
    console.log("Loaded existing guild store")
    storeCache = guildStoreSchema.parse(JSON.parse(text))
  } catch (error) {
    if (
      // if file doesn't exist
      !(error instanceof Error) ||
      !("code" in error) ||
      error.code !== "ENOENT"
    )
      throw error
    storeCache = {}
    console.log("Created new guild store")
    await writeGuildStore(storeCache)
  }
}

const readGuildStore = () => {
  if (storeCache === null) throw new Error("Guild store not initialized")
  return storeCache
}

export const readGuildData = (guildId: string) => {
  const data = readGuildStore()
  return data[guildId] ?? null
}

export const writeGuildData = async (guildId: string, guildData: GuildData) => {
  const data = readGuildStore()
  data[guildId] = guildData
  await writeGuildStore(data)
}

export const deleteGuildData = async (guildId: string) => {
  const data = readGuildStore()
  delete data[guildId]
  await writeGuildStore(data)
}

export const hasGuildData = (guildId: string) => {
  const data = readGuildStore()
  return guildId in data
}
