import { createBot } from "./bot/client.ts"
import { createGuildStore } from "./store.ts"

await createGuildStore()
await createBot()
