import {
  ButtonInteraction,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js"
import { deleteGuildEntry, hasGuildEntry } from "../../../store.js"
import { createConfirmCancelButtons } from "../helpers/confirm-cancel-buttons.js"
import { replyUnregistered } from "../helpers/replies.js"
import { unwrapGuild } from "../helpers/unwrap.js"

export const NAME = "unregister-bot"
export const CONFIRM_BUTTON_CUSTOM_ID = `${NAME}-confirm`
export const CANCEL_BUTTON_CUSTOM_ID = `${NAME}-cancel`

export async function executeConfirmButton(interaction: ButtonInteraction) {
  const guild = unwrapGuild(interaction)

  await deleteGuildEntry(guild.id)

  console.log(`Guild unregistered: ${guild.name}`)
  await interaction.update({
    content: "Your server has been removed from the bot.",
    components: [],
  })
}

export async function executeCancelButton(interaction: ButtonInteraction) {
  const guild = unwrapGuild(interaction)
  console.log(`Guild unregistration canceled: ${guild.name}`)

  await interaction.update({
    content: "Canceled",
    components: [],
  })
}

export function registerCommand() {
  return new SlashCommandBuilder()
    .setName(NAME)
    .setDescription("Register the bot with your server")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
}

export async function executeCommand(interaction: ChatInputCommandInteraction) {
  const guild = unwrapGuild(interaction)

  if (!hasGuildEntry(guild.id)) {
    await replyUnregistered(interaction)
    return
  }

  const buttons = createConfirmCancelButtons(
    {
      confirmCustomId: CONFIRM_BUTTON_CUSTOM_ID,
      confirmButtonText: "Unregister bot",
    },
    {
      cancelCustomId: CANCEL_BUTTON_CUSTOM_ID,
    },
  )

  console.log(`Guild unregistration started: ${guild.name} `)
  await interaction.reply({
    content:
      "Are you sure you want to remove all the data for your server from the bot? This action cannot be undone.",
    components: [buttons],
    ephemeral: true,
  })
}
