import {
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js"
import { pre } from "../../../util/logs.ts"

export const NAME = "ping"

export function registerCommand() {
  return new SlashCommandBuilder()
    .setName(NAME)
    .setDescription("Check if the bot is up and running.")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
}

export async function executeCommand(interaction: ChatInputCommandInteraction) {
  console.log(pre(interaction), "bot pinged!")
  await interaction.reply({
    content: "Bot is up and running!",
    ephemeral: true,
  })
}
