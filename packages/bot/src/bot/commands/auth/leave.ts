import {
  ButtonInteraction,
  ChatInputCommandInteraction,
  SlashCommandBuilder,
} from "discord.js"
import { readGuildEntry } from "../../../store.js"
import { pre } from "../../../util/logs.js"
import { createConfirmCancelButtons } from "../helpers/confirm-cancel-buttons.js"
import { replyUnregistered } from "../helpers/replies.js"
import {
  unwrapGuild,
  unwrapGuildMember,
  unwrapRole,
} from "../helpers/unwrap.js"

export const NAME = "leave-server"
export const CONFIRM_BUTTON_CUSTOM_ID = `${NAME}-confirm`
export const CANCEL_BUTTON_CUSTOM_ID = `${NAME}-cancel`

export async function executeConfirmButton(interaction: ButtonInteraction) {
  const guild = unwrapGuild(interaction)
  const member = unwrapGuildMember(interaction)
  const { user } = interaction

  const guildEntry = readGuildEntry(guild.id)

  if (guildEntry === null) {
    await replyUnregistered(interaction)
    return
  }

  const role = unwrapRole(guild.roles.cache.get(guildEntry.discordAuthRoleId))

  const isOwner = member.id === guild.ownerId
  await member.roles.remove(role)
  console.log(pre(interaction), `${role.name} role removed`)
  if (!isOwner) await member.setNickname(null)

  await interaction.update({
    content: "You have left the server",
    components: [],
  })

  console.log(pre(interaction), `left server`)
}

export async function executeCancelButton(interaction: ButtonInteraction) {
  await interaction.update({
    content: "Canceled",
    components: [],
  })

  console.log(pre(interaction), "canceled leaving")
}

export function registerCommand() {
  return new SlashCommandBuilder()
    .setName(NAME)
    .setDescription("Leave the server")
}

export async function executeCommand(interaction: ChatInputCommandInteraction) {
  const guild = unwrapGuild(interaction)
  const member = unwrapGuildMember(interaction)

  const guildEntry = readGuildEntry(guild.id)

  if (guildEntry === null) {
    await replyUnregistered(interaction)
    return
  }

  const role = unwrapRole(guild.roles.cache.get(guildEntry.discordAuthRoleId))

  if (!member.roles.cache.has(role.id)) {
    console.log(pre(interaction), `user is not an authed member of the server`)
    await interaction.reply({
      content: "You are not in the server",
      ephemeral: true,
    })
    return
  }

  const buttons = createConfirmCancelButtons(
    {
      confirmCustomId: CONFIRM_BUTTON_CUSTOM_ID,
      confirmButtonText: "Leave server",
    },
    {
      cancelCustomId: CANCEL_BUTTON_CUSTOM_ID,
    },
  )

  await interaction.reply({
    content: "Are you sure you want leave the server?",
    components: [buttons],
    ephemeral: true,
  })

  console.log(pre(interaction), "user requested to leave the server")
}
