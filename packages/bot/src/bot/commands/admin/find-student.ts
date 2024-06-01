import {
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js"
import { findCanvasUser } from "../../../apis/canvas.js"
import { env } from "../../../env.js"
import { readGuildEntry } from "../../../store.js"
import { replyUnregistered } from "../helpers/replies.js"
import { unwrapGuild } from "../helpers/unwrap.js"

export const NAME = "find-student"

export function registerCommand() {
  return new SlashCommandBuilder()
    .setName(NAME)
    .setDescription("See if a student is in the class")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addStringOption(option =>
      option
        .setName("netid")
        .setDescription("Your UTK NetID")
        .setRequired(true),
    )
}

export async function executeCommand(interaction: ChatInputCommandInteraction) {
  const guild = unwrapGuild(interaction)
  const guildEntry = readGuildEntry(guild.id)

  if (guildEntry === null) {
    await replyUnregistered(interaction)
    return
  }
  const netid = interaction.options.getString("netid")
  if (netid === null) throw new Error("netid is null")

  const student = await findCanvasUser(
    env.CANVAS_ACCESS_TOKEN,
    guildEntry.canvasCourseId,
    netid,
  )

  const content =
    student !== null
      ? `Student with netid "${netid}" **is** in the class.`
      : `Student with netid "${netid}" **is not** in the class.`

  await interaction.reply({
    content,
    ephemeral: true,
  })
}
