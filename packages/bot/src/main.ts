import { createBot } from "./bot/client.js"
import { createGuildStore } from "./store.js"

await createGuildStore()
await createBot()
