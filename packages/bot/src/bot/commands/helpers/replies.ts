import type {
  ButtonInteraction,
  ChatInputCommandInteraction,
  ModalSubmitInteraction,
} from "discord.js"
import { pre } from "../../../util/logs.js"

export async function replyUnregistered(
  interaction:
    | ChatInputCommandInteraction
    | ModalSubmitInteraction
    | ButtonInteraction,
) {
  console.log(pre(interaction), `guild not registered`)
  await interaction.reply({
    content: "This server has not been registered with the bot.",
    ephemeral: true,
  })
}
