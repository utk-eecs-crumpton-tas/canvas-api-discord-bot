import { Client, Events } from "discord.js"
import { env } from "../env.js"
import { handleInteractionCreate, registerCommands } from "./commands/index.js"

export const createBot = async () => {
  await registerCommands()

  const client = new Client({
    intents: ["Guilds", "GuildMembers"],
  })

  client.on(Events.ClientReady, client => {
    console.log("Bot is ready:", client.user.tag)
  })

  // Chat input commands
  client.on(Events.InteractionCreate, handleInteractionCreate)

  console.log("Bot is logging in...")
  await client.login(env.DISCORD_BOT_TOKEN)
}
