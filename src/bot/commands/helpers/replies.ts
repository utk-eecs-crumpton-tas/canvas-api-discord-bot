import type {
  ButtonInteraction,
  ChatInputCommandInteraction,
  ModalSubmitInteraction,
} from "discord.js"
import { unwrapGuild } from "./unwrap.js"

export const replyUnregistered = async (
  interaction:
    | ChatInputCommandInteraction
    | ModalSubmitInteraction
    | ButtonInteraction,
) => {
  const { name } = unwrapGuild(interaction)
  console.log(`${name} has not been registered.`)
  await interaction.reply({
    content: "This server has not been registered with the bot.",
    ephemeral: true,
  })
}
