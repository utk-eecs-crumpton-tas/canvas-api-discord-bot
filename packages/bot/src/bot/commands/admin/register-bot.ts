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
import { hasGuildEntry, writeGuildEntry } from "../../../store.ts"
import { pre } from "../../../util/logs.ts"
import { unwrapGuild } from "../helpers/unwrap.ts"
import { healthCheckRegistration } from "./health-check.ts"

export const NAME = "register-bot"

const CANVAS_COURSE_ID_LENGTH = 6

const CANVAS_COURSE_ID_CUSTOM_ID = `${NAME}-canvas-course-id`
const CANVAS_ACCESS_TOKEN_CUSTOM_ID = `${NAME}-canvas-access-token`
const DISCORD_AUTH_ROLE_ID_CUSTOM_ID = `${NAME}-discord-auth-role-id`

function createModal() {
  const modal = new ModalBuilder().setCustomId(NAME).setTitle("Join the server")

  const canvasAccessToken = new TextInputBuilder()
    .setCustomId(CANVAS_ACCESS_TOKEN_CUSTOM_ID)
    .setLabel("Canvas access token")
    .setStyle(TextInputStyle.Short)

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

  modal.addComponents(
    new ActionRowBuilder<TextInputBuilder>().addComponents(canvasAccessToken),
  )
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

  const canvasAccessToken = interaction.fields.getTextInputValue(
    CANVAS_ACCESS_TOKEN_CUSTOM_ID,
  )
  const canvasCourseId = interaction.fields.getTextInputValue(
    CANVAS_COURSE_ID_CUSTOM_ID,
  )
  const discordAuthRoleId = interaction.fields.getTextInputValue(
    DISCORD_AUTH_ROLE_ID_CUSTOM_ID,
  )

  const guildEntry = {
    canvasAccessToken,
    canvasCourseId,
    discordAuthRoleId,
  }

  const [isVerified, status] = await healthCheckRegistration(guild, guildEntry)

  if (!isVerified) {
    console.log(pre(interaction), "guild registration failed")
    await interaction.reply({
      content: status,
      ephemeral: true,
    })
    return
  }

  console.log(pre(interaction), "guild data stored")
  await writeGuildEntry(guild.id, guildEntry)

  console.log(pre(interaction), "guild registration succeeded")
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
    console.log(pre(interaction), "bot already registered")
    await interaction.reply({
      content: "The bot is already registered with this server.",
      ephemeral: true,
    })
    return
  }
  const modal = createModal()

  await interaction.showModal(modal)
}
