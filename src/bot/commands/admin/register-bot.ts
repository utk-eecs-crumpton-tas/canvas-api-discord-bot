import {
  ActionRowBuilder,
  ChatInputCommandInteraction,
  ModalBuilder,
  ModalSubmitInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
  TextInputBuilder,
  TextInputStyle,
} from "discord.js"
import { hasGuildData, writeGuildData } from "../../../store.js"
import { unwrapGuild } from "../helpers/unwrap.js"
import { healthCheackRegistration } from "./health-check.js"

const CANVAS_COURSE_ID_LENGTH = 6
const DISCORD_ROLE_ID_LENGTH = 19

export const NAME = "register-bot"

const CANVAS_COURSE_ID_CUSTOM_ID = `${NAME}-canvas-course-id`
const DISCORD_AUTH_ROLE_ID_CUSTOM_ID = `${NAME}-discord-auth-role-id`

const createModal = () => {
  const modal = new ModalBuilder().setCustomId(NAME).setTitle("Join the server")

  const canvasCourseId = new TextInputBuilder()
    .setCustomId(CANVAS_COURSE_ID_CUSTOM_ID)
    .setLabel("Canvas course ID")
    .setStyle(TextInputStyle.Short)
    .setMinLength(CANVAS_COURSE_ID_LENGTH)
    .setMaxLength(CANVAS_COURSE_ID_LENGTH)

  const discordAuthRoleId = new TextInputBuilder()
    .setCustomId(DISCORD_AUTH_ROLE_ID_CUSTOM_ID)
    .setLabel("Discord role ID for authenticated users")
    .setStyle(TextInputStyle.Short)
    .setMinLength(DISCORD_ROLE_ID_LENGTH)
    .setMaxLength(DISCORD_ROLE_ID_LENGTH)

  modal.addComponents(
    new ActionRowBuilder<TextInputBuilder>().addComponents(canvasCourseId),
  )
  modal.addComponents(
    new ActionRowBuilder<TextInputBuilder>().addComponents(discordAuthRoleId),
  )

  return modal
}

export const executeModal = async (interaction: ModalSubmitInteraction) => {
  const guild = unwrapGuild(interaction)

  const canvasCourseId = interaction.fields.getTextInputValue(
    CANVAS_COURSE_ID_CUSTOM_ID,
  )
  const discordAuthRoleId = interaction.fields.getTextInputValue(
    DISCORD_AUTH_ROLE_ID_CUSTOM_ID,
  )

  const [isVerified, status] = await healthCheackRegistration(
    guild,
    discordAuthRoleId,
    canvasCourseId,
  )

  if (!isVerified) {
    console.log(`${guild.name} registration failed.`)
    await interaction.reply({
      content: status,
      ephemeral: true,
    })
    return
  }

  console.log(`${guild.name} data stored.`)
  await writeGuildData(guild.id, {
    canvasCourseId,
    discordAuthRoleId,
  })

  console.log(`${guild.name} registration succeeded.`)
  await interaction.reply({
    content: status,
    ephemeral: true,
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

  if (hasGuildData(guild.id)) {
    console.log(`The bot is already registered with ${guild.name}.`)
    await interaction.reply({
      content: "The bot is already registered with this server.",
      ephemeral: true,
    })
    return
  }
  const modal = createModal()

  await interaction.showModal(modal)
}
