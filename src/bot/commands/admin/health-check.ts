import dedent from "dedent"
import {
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
  type Guild,
} from "discord.js"
import { verifyCanvasCredentials } from "../../../apis/canvas.js"
import { verifyEmailCredentials as verifyGmailCredentials } from "../../../apis/gmail.js"
import { env } from "../../../env.js"
import { readGuildData, type GuildData } from "../../../store.js"
import { replyUnregistered } from "../helpers/replies.js"
import { unwrapGuild } from "../helpers/unwrap.js"

const getStatusIcon = (status: boolean) => (status ? "✅" : "❌")
const getStatusText = (status: boolean) => (status ? "Succeeded:" : "Failed:")

const verifyDiscordAuthRoleId = (
  guild: Guild,
  discordAuthRoleId: string,
): [boolean, string] => {
  const roleName = guild.roles.cache.get(discordAuthRoleId)?.name
  const roleIsVerified = roleName !== undefined
  if (!roleIsVerified) return [false, "Not found"]
  return [true, roleName]
}

export const healthCheackRegistration = async (
  guild: Guild,
  discordAuthRoleId: string,
  canvasCourseId: string,
): Promise<[boolean, string]> => {
  const [roleIsVerified, roleStatus] = verifyDiscordAuthRoleId(
    guild,
    discordAuthRoleId,
  )
  const [canvasIsVerified, canvasStatus] = await verifyCanvasCredentials(
    env.CANVAS_ACCESS_TOKEN,
    canvasCourseId,
  )

  const isVerified = roleIsVerified && canvasIsVerified

  const status = dedent`
    ${getStatusText(isVerified)}
    - **Canvas course ID**: ${canvasStatus} ${getStatusIcon(canvasIsVerified)}
    - **Role ID**: ${roleStatus} ${getStatusIcon(roleIsVerified)}
  `
  return [isVerified, status]
}

export const healthCheackStored = async (
  guild: Guild,
  { discordAuthRoleId, canvasCourseId }: GuildData,
): Promise<[boolean, string]> => {
  const [roleIsVerified, roleStatus] = verifyDiscordAuthRoleId(
    guild,
    discordAuthRoleId,
  )
  const [gmailIsVerified, gmailStatus] = await verifyGmailCredentials()
  const [canvasIsVerified, canvasStatus] = await verifyCanvasCredentials(
    env.CANVAS_ACCESS_TOKEN,
    canvasCourseId,
  )

  const isVerified = roleIsVerified && gmailIsVerified && canvasIsVerified
  const status = dedent`
    ${getStatusText(isVerified)}
    - **Canvas course ID**: ${canvasStatus} ${getStatusIcon(canvasIsVerified)}
    - **Role ID**: ${roleStatus} ${getStatusIcon(roleIsVerified)}
    - **Gmail**: ${gmailStatus} ${getStatusIcon(gmailIsVerified)}
  `
  return [isVerified, status]
}

export const NAME = "health-check"

export const registerCommand = () =>
  new SlashCommandBuilder()
    .setName(NAME)
    .setDescription("Verified your guild's credentials.")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)

export const executeCommand = async (
  interaction: ChatInputCommandInteraction,
) => {
  const guild = unwrapGuild(interaction)
  const guildSore = readGuildData(guild.id)
  if (guildSore === null) {
    await replyUnregistered(interaction)
    return
  }

  const [isVerifed, status] = await healthCheackStored(guild, guildSore)

  console.log(
    `${guild.name} health check ${isVerifed ? "succeeded" : "failed"}.`,
  )
  await interaction.reply({
    content: status,
    ephemeral: true,
  })
}
