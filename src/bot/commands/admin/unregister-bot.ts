import {
  ButtonInteraction,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js"
import { deleteGuildData, hasGuildData } from "../../../store.js"
import { createConfirmCancelButtons } from "../helpers/confirm-cancel-buttons.js"
import { replyUnregistered } from "../helpers/replies.js"
import { unwrapGuild } from "../helpers/unwrap.js"

export const NAME = "unregister-bot"
export const CONFIRM_BUTTON_CUSTOM_ID = `${NAME}-confirm`
export const CANCEL_BUTTON_CUSTOM_ID = `${NAME}-cancel`

export const executeCornfirmButton = async (interaction: ButtonInteraction) => {
  const guild = unwrapGuild(interaction)

  await deleteGuildData(guild.id)

  console.log(`${guild.name} unregistered.`)
  await interaction.update({
    content: "Your server has been removed from the bot.",
    components: [],
  })
}

export const executeCanelButton = async (interaction: ButtonInteraction) => {
  const guild = unwrapGuild(interaction)
  console.log(`${guild.name} unregistraion canceled.`)

  await interaction.update({
    content: "Canceled",
    components: [],
  })
}

export const registerCommand = () =>
  new SlashCommandBuilder()
    .setName(NAME)
    .setDescription("Register the bot with your server")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)

export const executeCommand = async (
  interaction: ChatInputCommandInteraction,
) => {
  const guild = unwrapGuild(interaction)

  if (!hasGuildData(guild.id)) {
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

  console.log(`${guild.name} unregistration started.`)
  await interaction.reply({
    content:
      "Are you sure you want to remove all the data for your server from the bot? This action cannot be undone.",
    components: [buttons],
    ephemeral: true,
  })
}
