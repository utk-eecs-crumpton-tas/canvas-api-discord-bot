import {
  ActionRowBuilder,
  ChatInputCommandInteraction,
  ModalBuilder,
  ModalSubmitInteraction,
  Role,
  SlashCommandBuilder,
  TextInputBuilder,
  TextInputStyle,
} from "discord.js"
import { findCanvasUser } from "../../../apis/canvas.js"
import { emailVerificationCode } from "../../../apis/gmail.js"
import {
  createAuthSession,
  hasAuthSession,
  verifyCode,
} from "../../../auth/sessions.js"
import { readGuildEntry } from "../../../store.js"
import { replyUnregistered } from "../helpers/replies.js"
import {
  unwrapGuild,
  unwrapGuildMember,
  unwrapRole,
} from "../helpers/unwrap.js"

export const NAME = "join-server"
const VERIFICATION_CODE_CUSTOM_ID = `${NAME}-verification-code`

function createModal() {
  const modal = new ModalBuilder().setCustomId(NAME).setTitle("Join the server")

  const verificationCodeInput = new TextInputBuilder()
    .setCustomId(VERIFICATION_CODE_CUSTOM_ID)
    .setLabel("Please enter your verification code")
    .setStyle(TextInputStyle.Short)

  const firstActionRow = new ActionRowBuilder<TextInputBuilder>().addComponents(
    verificationCodeInput,
  )

  modal.addComponents(firstActionRow)

  return modal
}

export async function executeModal(interaction: ModalSubmitInteraction) {
  const { fields, user } = interaction
  const guild = unwrapGuild(interaction)
  const member = unwrapGuildMember(interaction)
  const guildEntry = readGuildEntry(guild.id)

  if (guildEntry === null) {
    await replyUnregistered(interaction)
    return
  }

  const verificationCode = fields.getTextInputValue(VERIFICATION_CODE_CUSTOM_ID)

  const [verificationStatus, sessionData] = verifyCode(
    user.id,
    verificationCode,
  )

  if (verificationStatus === "no-session") {
    console.log(`${user.username} has no auth session.`)
    await interaction.reply({
      content: "No auth session found.",
      ephemeral: true,
    })
    return
  }

  if (verificationStatus === "failed") {
    console.log(`${user.username} entered an invalid verification code.`)
    await interaction.reply({
      content: `Invalid verification code. Attempts remaining: **${sessionData.remainingTries}**`,
      ephemeral: true,
    })
    return
  }

  // Add the role to the user and set their nickname to their name on Canvas
  const role = guild.roles.cache.get(guildEntry.discordAuthRoleId)
  if (!(role instanceof Role)) throw new Error("Role not found")

  const isOwner = member.id === guild.ownerId

  await member.roles.add(role)
  console.log(`${user.username} has been given the role ${role.name}.`)

  // Can't set the nickname of the owner
  if (!isOwner) await member.setNickname(sessionData.name)
  console.log(
    `${sessionData.login_id} has been authed and their nickname set to ${sessionData.name}.`,
  )
  await interaction.reply({
    content: `${sessionData.login_id}, successfully joined the server!`,
    ephemeral: true,
  })
}

export function registerCommand() {
  return new SlashCommandBuilder()
    .setName(NAME)
    .setDescription("Join the server")
    .addStringOption(option =>
      option
        .setName("netid")
        .setDescription("Your UTK NetID")
        .setRequired(true),
    )
}

export async function executeCommand(interaction: ChatInputCommandInteraction) {
  const { user } = interaction
  const guild = unwrapGuild(interaction)
  const member = unwrapGuildMember(interaction)
  const guildEntry = readGuildEntry(guild.id)

  if (guildEntry === null) {
    await replyUnregistered(interaction)
    return
  }

  const role = unwrapRole(guild.roles.cache.get(guildEntry.discordAuthRoleId))

  if (member.roles.cache.has(role.id)) {
    console.log(`${user.username} is already in the server.`)
    await interaction.reply({
      content: "You are already in the server",
      ephemeral: true,
    })
    return
  }

  const verificationModal = createModal()

  if (hasAuthSession(user.id)) {
    console.log(`${user.username} already has an auth session.`)
    await interaction.showModal(verificationModal)
    return
  }

  const netid = interaction.options.getString("netid")
  if (netid === null) throw new Error("Netid option is null")

  const canvasUser = await findCanvasUser(
    guildEntry.canvasAccessToken,
    guildEntry.canvasCourseId,
    netid,
  )

  if (canvasUser === null) {
    console.log(`${user.username} query "${netid}" returned no results.`)
    await interaction.reply({
      content:
        "You are not a student in the class. You cannot join the server.",
      ephemeral: true,
    })
    return
  }

  const verificationCode = createAuthSession(user.id, canvasUser)

  const isSent = await emailVerificationCode({ netid, verificationCode })
  if (!isSent) {
    console.log(`${user.username} could not be sent a verification code.`)
    await interaction.reply({
      content: "Emailing the verification code failed. Please try again later.",
      ephemeral: true,
    })
    return
  }

  console.log(`${user.username} has been sent a verification code.`)
  await interaction.showModal(verificationModal)
}
