import {
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js"

export const NAME = "ping"

export function registerCommand() {
  return new SlashCommandBuilder()
    .setName(NAME)
    .setDescription("Check if the bot is up and running.")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
}

export async function executeCommand(interaction: ChatInputCommandInteraction) {
  console.log(`${interaction.user.username} pinged the bot!`)
  await interaction.reply({
    content: "Bot is up and running!",
    ephemeral: true,
  })
}
