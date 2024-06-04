import type { Interaction } from "discord.js"
import { REST, Routes } from "discord.js"
import { z } from "zod"
import { env } from "../../env.js"
import * as findStudent from "./admin/find-student.js"
import * as healthCheck from "./admin/health-check.js"
import * as registerBot from "./admin/register-bot.js"
import * as unregisterBot from "./admin/unregister-bot.js"
import * as join from "./auth/join.js"
import * as kickAll from "./auth/kick-all.js"
import * as leave from "./auth/leave.js"
import * as ping from "./test/ping.js"

const commandData = [
  registerBot.registerCommand,
  unregisterBot.registerCommand,
  healthCheck.registerCommand,
  join.registerCommand,
  leave.registerCommand,
  kickAll.registerCommand,
  ping.registerCommand,
  findStudent.registerCommand,
]

const chatInputCommands = new Map(
  Object.entries({
    [registerBot.NAME]: registerBot.executeCommand,
    [unregisterBot.NAME]: unregisterBot.executeCommand,
    [healthCheck.NAME]: healthCheck.executeCommand,
    [join.NAME]: join.executeCommand,
    [kickAll.NAME]: kickAll.executeCommand,
    [leave.NAME]: leave.executeCommand,
    [findStudent.NAME]: findStudent.executeCommand,
    [ping.NAME]: ping.executeCommand,
  }),
)

const modalSubmits = new Map(
  Object.entries({
    [registerBot.NAME]: registerBot.executeModal,
    [join.NAME]: join.executeModal,
  }),
)

const buttons = new Map(
  Object.entries({
    [unregisterBot.CONFIRM_BUTTON_CUSTOM_ID]:
      unregisterBot.executeConfirmButton,
    [unregisterBot.CANCEL_BUTTON_CUSTOM_ID]: unregisterBot.executeCancelButton,
    [kickAll.CONFIRM_BUTTON_CUSTOM_ID]: kickAll.executeConfirmButton,
    [kickAll.CANCEL_BUTTON_CUSTOM_ID]: kickAll.executeCancelButton,
    [leave.CONFIRM_BUTTON_CUSTOM_ID]: leave.executeConfirmButton,
    [leave.CANCEL_BUTTON_CUSTOM_ID]: leave.executeCancelButton,
  }),
)

export async function handleInteractionCreate(interaction: Interaction) {
  const guildLog =
    interaction.guild === null
      ? "in UNKNOWN GUILD"
      : `in ${interaction.guild.name}`

  try {
    if (interaction.isChatInputCommand()) {
      const chatInputCommandLog = `${interaction.commandName} ${guildLog}`

      console.log(`Chat input interaction started: ${chatInputCommandLog}`)
      const execute = chatInputCommands.get(interaction.commandName)
      if (execute === undefined)
        throw new Error(`Unknown command: ${chatInputCommandLog}`)

      await execute(interaction)

      console.log(`Chat input interaction complete: ${chatInputCommandLog}`)
    } else if (interaction.isModalSubmit()) {
      const modalSubmitLog = `${interaction.customId} ${guildLog}`

      console.log(`Modal submit interaction started: ${modalSubmitLog}`)
      const execute = modalSubmits.get(interaction.customId)
      if (execute === undefined)
        throw new Error(`Unknown modal custom ID: ${modalSubmitLog}`)

      await execute(interaction)

      console.log(`Modal submit interaction complete: ${modalSubmitLog}`)
    } else if (interaction.isButton()) {
      const buttonLog = `${interaction.customId} ${guildLog}`

      console.log(`Button interaction started: ${buttonLog}`)

      const execute = buttons.get(interaction.customId)
      if (execute === undefined)
        throw new Error(`Unknown button custom ID: ${buttonLog}`)

      await execute(interaction)

      console.log(`Button interaction complete: ${buttonLog}`)
    } else {
      throw new Error(
        `Unhandled interaction type: ${interaction.type} ${guildLog}`,
      )
    }
  } catch (error) {
    console.error(error)

    if (!interaction.isRepliable()) return

    if (interaction.replied || interaction.deferred) {
      await interaction.editReply({
        content: "An error occurred while executing this command.",
      })
      console.error(`Edited reply with error message ${guildLog}`)
    } else {
      await interaction.reply({
        content: "An error occurred while executing this command.",
        ephemeral: true,
      })
      console.error(`Replied with error message ${guildLog}`)
    }
  }
}

const guildRESTSchema = z.object({
  name: z.string(),
})

export async function registerCommands() {
  const rest = new REST().setToken(env.DISCORD_BOT_TOKEN)

  const { length } = commandData

  await Promise.all(
    env.DISCORD_GUILD_IDS.map(async id => {
      const { name } = guildRESTSchema.parse(await rest.get(Routes.guild(id)))
      console.log(`Refreshing ${length} slash commands for ${name}...`)

      await rest.put(
        Routes.applicationGuildCommands(env.DISCORD_CLIENT_ID, id),
        { body: commandData.map(command => command().toJSON()) },
      )

      console.log(`Refreshed ${length} slash commands for ${name}.`)
    }),
  )
}
