import dedent from "dedent"
import {
  ButtonInteraction,
  ChatInputCommandInteraction,
  Guild,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js"
import { readGuildEntry } from "../../../store.ts"
import { pre } from "../../../util/logs.ts"
import { createConfirmCancelButtons } from "../helpers/confirm-cancel-buttons.ts"
import { replyUnregistered } from "../helpers/replies.ts"
import { unwrapGuild, unwrapRole } from "../helpers/unwrap.ts"

export const NAME = "kick-all"
export const CONFIRM_BUTTON_CUSTOM_ID = `${NAME}-confirm`
export const CANCEL_BUTTON_CUSTOM_ID = `${NAME}-cancel`

/** Get all guild members with the specified role excluding the guild owner. */
async function getAuthedMembers(
  { members, ownerId }: Guild,
  discordAuthRoleId: string,
) {
  const guildMembers = await members.fetch()
  return guildMembers.filter(
    member =>
      member.id !== ownerId && member.roles.cache.has(discordAuthRoleId),
  )
}

export async function executeConfirmButton(interaction: ButtonInteraction) {
  const guild = unwrapGuild(interaction)
  const guildEntry = readGuildEntry(guild.id)

  if (guildEntry === null) {
    await replyUnregistered(interaction)
    return
  }

  await interaction.update({
    content: "Kicking all authed users...",
    components: [],
  })

  const role = unwrapRole(guild.roles.cache.get(guildEntry.discordAuthRoleId))

  const authedMembers = await getAuthedMembers(
    guild,
    guildEntry.discordAuthRoleId,
  )

  console.log(
    pre(interaction),
    `Kicking ${authedMembers.size} members with the ${role.name} role...`,
  )

  await Promise.all(authedMembers.map(member => member.kick()))

  console.log(
    pre(interaction),
    `Kicked ${authedMembers.size} members with the ${role.name} role`,
  )

  await interaction.editReply({
    content: `All users with the *${role.name}* role have been kicked.`,
    components: [],
  })
}

export async function executeCancelButton(interaction: ButtonInteraction) {
  await interaction.update({
    content: "Canceled",
    components: [],
  })
}

export function registerCommand() {
  return new SlashCommandBuilder()
    .setName(NAME)
    .setDescription("Kick all authed users.")
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
}

export async function executeCommand(interaction: ChatInputCommandInteraction) {
  const guild = unwrapGuild(interaction)
  const guildEntry = readGuildEntry(guild.id)

  if (guildEntry === null) {
    await replyUnregistered(interaction)
    return
  }

  // Get the role name
  const role = unwrapRole(guild.roles.cache.get(guildEntry.discordAuthRoleId))

  // Count the members with the role
  const { size: numberAuthedMembers } = await getAuthedMembers(
    guild,
    guildEntry.discordAuthRoleId,
  )

  const buttons = createConfirmCancelButtons(
    {
      confirmCustomId: CONFIRM_BUTTON_CUSTOM_ID,
      confirmButtonText: "Kick all",
    },
    {
      cancelCustomId: CANCEL_BUTTON_CUSTOM_ID,
    },
  )

  await interaction.reply({
    content: dedent`
      Are you sure you want kick all users with the *${role.name}* role?
      This will remove **${numberAuthedMembers}** members from the server and cannot be undone.
    `,
    components: [buttons],
    ephemeral: true,
  })
}
