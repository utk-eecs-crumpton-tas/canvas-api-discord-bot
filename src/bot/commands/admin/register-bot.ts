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
import { hasGuildEntry, writeGuildEntry } from "../../../store.js"
import { unwrapGuild } from "../helpers/unwrap.js"
import { healthCheckRegistration } from "./health-check.js"

const CANVAS_COURSE_ID_LENGTH = 6
const DISCORD_ROLE_ID_LENGTH = 19

export const NAME = "register-bot"

const CANVAS_COURSE_ID_CUSTOM_ID = `${NAME}-canvas-course-id`
const DISCORD_AUTH_ROLE_ID_CUSTOM_ID = `${NAME}-discord-auth-role-id`

function createModal() {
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

export async function executeModal(interaction: ModalSubmitInteraction) {
  const guild = unwrapGuild(interaction)

  const canvasCourseId = interaction.fields.getTextInputValue(
    CANVAS_COURSE_ID_CUSTOM_ID,
  )
  const discordAuthRoleId = interaction.fields.getTextInputValue(
    DISCORD_AUTH_ROLE_ID_CUSTOM_ID,
  )

  const [isVerified, status] = await healthCheckRegistration(
    guild,
    discordAuthRoleId,
    canvasCourseId,
  )

  if (!isVerified) {
    console.log(`Guild registration failed: ${guild.name}`)
    await interaction.reply({
      content: status,
      ephemeral: true,
    })
    return
  }

  console.log(`Guild data stored: ${guild.name}`)
  await writeGuildEntry(guild.id, {
    canvasCourseId,
    discordAuthRoleId,
  })

  console.log(`Guild registration succeeded: ${guild.name}`)
  await interaction.reply({
    content: status,
    ephemeral: true,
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

  if (hasGuildEntry(guild.id)) {
    console.log(`The bot is already registered with the guild: ${guild.name}.`)
    await interaction.reply({
      content: "The bot is already registered with this server.",
      ephemeral: true,
    })
    return
  }
  const modal = createModal()

  await interaction.showModal(modal)
}
