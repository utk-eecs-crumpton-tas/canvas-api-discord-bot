import type {
  ButtonInteraction,
  ChatInputCommandInteraction,
  ModalSubmitInteraction,
} from "discord.js"
import { unwrapGuild } from "./unwrap.js"

export async function replyUnregistered(
  interaction:
    | ChatInputCommandInteraction
    | ModalSubmitInteraction
    | ButtonInteraction,
) {
  const { name } = unwrapGuild(interaction)
  console.log(`Guild has not been registered: ${name}`)
  await interaction.reply({
    content: "This server has not been registered with the bot.",
    ephemeral: true,
  })
}
