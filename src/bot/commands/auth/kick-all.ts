import dedent from "dedent"
import {
  ButtonInteraction,
  ChatInputCommandInteraction,
  Guild,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js"
import { readGuildData } from "../../../store.js"
import { createConfirmCancelButtons } from "../helpers/confirm-cancel-buttons.js"
import { replyUnregistered } from "../helpers/replies.js"
import { unwrapGuild, unwrapRole } from "../helpers/unwrap.js"

export const NAME = "kick-all"
export const CONFIRM_BUTTON_CUSTOM_ID = `${NAME}-confirm`
export const CANCEL_BUTTON_CUSTOM_ID = `${NAME}-cancel`

const getAuthedMembers = async (
  { members, ownerId }: Guild,
  discordAuthRoleId: string,
) => {
  const guildMembers = await members.fetch()
  return guildMembers.filter(
    member =>
      member.id !== ownerId && member.roles.cache.has(discordAuthRoleId),
  )
}

export const executeCornfirmButton = async (interaction: ButtonInteraction) => {
  const guild = unwrapGuild(interaction)
  const guildData = readGuildData(guild.id)

  if (guildData === null) {
    await replyUnregistered(interaction)
    return
  }

  const role = unwrapRole(guild.roles.cache.get(guildData.discordAuthRoleId))

  const authedMembers = await getAuthedMembers(
    guild,
    guildData.discordAuthRoleId,
  )

  await Promise.all(authedMembers.map(member => member.kick()))

  console.log(`Kicked ${authedMembers.size} members with the ${role.name} role`)
  await interaction.update({
    content: `All users with the *${role.name}* role have been kicked.`,
    components: [],
  })
}

export const executeCanelButton = async (interaction: ButtonInteraction) => {
  await interaction.update({
    content: "Canceled",
    components: [],
  })
}

export const registerCommand = () =>
  new SlashCommandBuilder()
    .setName(NAME)
    .setDescription("Kick all authed users.")
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)

export const executeCommand = async (
  interaction: ChatInputCommandInteraction,
) => {
  const guild = unwrapGuild(interaction)
  const guildData = readGuildData(guild.id)

  if (guildData === null) {
    await replyUnregistered(interaction)
    return
  }

  // Get the role name
  const role = unwrapRole(guild.roles.cache.get(guildData.discordAuthRoleId))

  // Count the members with the role
  const { size: numberAuthedMembers } = await getAuthedMembers(
    guild,
    guildData.discordAuthRoleId,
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
