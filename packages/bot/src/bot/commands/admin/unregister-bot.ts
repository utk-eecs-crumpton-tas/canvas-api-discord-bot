import {
  ButtonInteraction,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js"
import { deleteGuildEntry, hasGuildEntry } from "../../../store.ts"
import { pre } from "../../../util/logs.ts"
import { createConfirmCancelButtons } from "../helpers/confirm-cancel-buttons.ts"
import { replyUnregistered } from "../helpers/replies.ts"
import { unwrapGuild } from "../helpers/unwrap.ts"

export const NAME = "unregister-bot"
export const CONFIRM_BUTTON_CUSTOM_ID = `${NAME}-confirm`
export const CANCEL_BUTTON_CUSTOM_ID = `${NAME}-cancel`

export async function executeConfirmButton(interaction: ButtonInteraction) {
  const guild = unwrapGuild(interaction)

  await deleteGuildEntry(guild.id)

  await interaction.update({
    content: "Your server has been removed from the bot.",
    components: [],
  })

  console.log(pre(interaction), `confirmed`)
}

export async function executeCancelButton(interaction: ButtonInteraction) {
  await interaction.update({
    content: "Canceled",
    components: [],
  })

  console.log(pre(interaction), `canceled`)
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

  await interaction.reply({
    content:
      "Are you sure you want to remove all the data for your server from the bot? This action cannot be undone.",
    components: [buttons],
    ephemeral: true,
  })
}
