import dedent from "dedent"
import {
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
  type Guild,
} from "discord.js"
import { verifyCanvasCredentials } from "../../../apis/canvas.js"
import { verifyEmailCredentials as verifyGmailCredentials } from "../../../apis/gmail.js"
import { readGuildEntry, type GuildEntry } from "../../../store.js"
import { pre } from "../../../util/logs.js"
import { replyUnregistered } from "../helpers/replies.js"
import { unwrapGuild } from "../helpers/unwrap.js"

function getStatusIcon(status: boolean) {
  return status ? "✅" : "❌"
}
function getStatusText(status: boolean) {
  return status ? "Succeeded:" : "Failed:"
}

function verifyDiscordAuthRoleId(
  guild: Guild,
  discordAuthRoleId: string,
): [boolean, string] {
  const roleName = guild.roles.cache.get(discordAuthRoleId)?.name
  const roleIsVerified = roleName !== undefined
  if (!roleIsVerified) return [false, "Not found"]
  return [true, `${discordAuthRoleId} (${roleName})`]
}

export async function healthCheckRegistration(
  guild: Guild,
  { canvasAccessToken, canvasCourseId, discordAuthRoleId }: GuildEntry,
): Promise<[boolean, string]> {
  const [roleIsVerified, roleStatus] = verifyDiscordAuthRoleId(
    guild,
    discordAuthRoleId,
  )
  const [canvasIsVerified, canvasStatus] = await verifyCanvasCredentials(
    canvasAccessToken,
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

export async function healthCheckStored(
  guild: Guild,
  { canvasAccessToken, canvasCourseId, discordAuthRoleId }: GuildEntry,
): Promise<[boolean, string]> {
  const [roleIsVerified, roleStatus] = verifyDiscordAuthRoleId(
    guild,
    discordAuthRoleId,
  )
  const [gmailIsVerified, gmailStatus] = await verifyGmailCredentials()
  const [canvasIsVerified, canvasStatus] = await verifyCanvasCredentials(
    canvasAccessToken,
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

export function registerCommand() {
  return new SlashCommandBuilder()
    .setName(NAME)
    .setDescription("Verified your guild's credentials.")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
}

export async function executeCommand(interaction: ChatInputCommandInteraction) {
  const guild = unwrapGuild(interaction)
  const guildEntry = readGuildEntry(guild.id)
  if (guildEntry === null) {
    await replyUnregistered(interaction)
    return
  }

  const [isVerified, status] = await healthCheckStored(guild, guildEntry)

  console.log(
    pre(interaction),
    `guild health check ${isVerified ? "succeeded" : "failed"}`,
  )

  await interaction.reply({
    content: status,
    ephemeral: true,
  })
}
