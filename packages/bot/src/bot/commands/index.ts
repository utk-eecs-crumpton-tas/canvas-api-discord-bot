import type { Interaction } from "discord.js"
import { REST, Routes } from "discord.js"
import { z } from "zod"
import { env } from "../../env.ts"
import { pre } from "../../util/logs.ts"
import * as findStudent from "./admin/find-student.ts"
import * as healthCheck from "./admin/health-check.ts"
import * as registerBot from "./admin/register-bot.ts"
import * as unregisterBot from "./admin/unregister-bot.ts"
import * as join from "./auth/join.ts"
import * as kickAll from "./auth/kick-all.ts"
import * as leave from "./auth/leave.ts"
import * as ping from "./test/ping.ts"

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
  try {
    console.log(pre(interaction), "started")
    if (interaction.isChatInputCommand()) {
      const execute = chatInputCommands.get(interaction.commandName)
      if (execute === undefined) throw new Error(`${pre(interaction)} unknown`)

      await execute(interaction)
    } else if (interaction.isModalSubmit()) {
      const execute = modalSubmits.get(interaction.customId)
      if (execute === undefined) throw new Error(`${pre(interaction)} unknown`)

      await execute(interaction)
    } else if (interaction.isButton()) {
      const execute = buttons.get(interaction.customId)
      if (execute === undefined) throw new Error(`${pre(interaction)} unknown`)

      await execute(interaction)
    } else {
      throw new Error(
        `${pre(interaction)} unhandled interaction type: ${interaction.type}`,
      )
    }
    console.log(pre(interaction), "finished")
  } catch (error) {
    console.log(pre(interaction), "failed")
    console.error(error)

    if (!interaction.isRepliable()) return

    try {
      if (interaction.replied || interaction.deferred) {
        await interaction.editReply({
          content: "An error occurred while executing this command.",
        })
        console.error(pre(interaction), `edited reply with error message`)
      } else {
        await interaction.reply({
          content: "An error occurred while executing this command.",
          ephemeral: true,
        })
        console.error(pre(interaction), `replied with error message`)
      }
    } catch (error) {
      console.log(pre(interaction), "catch reply failed")
      console.error(error)
    }
  }
}

const guildRESTSchema = z.object({
  name: z.string(),
})

export async function registerCommands() {
  const rest = new REST().setToken(env.DISCORD_BOT_TOKEN)

  console.log("Refreshing slash commands...")

  const results = await Promise.all(
    env.DISCORD_GUILD_IDS.map(async (id): Promise<[null | unknown, string]> => {
      let name

      try {
        void ({ name } = guildRESTSchema.parse(
          await rest.get(Routes.guild(id)),
        ))
      } catch (error) {
        return [error, `Failed to get guild name for ${id}.`]
      }

      try {
        await rest.put(
          Routes.applicationGuildCommands(env.DISCORD_CLIENT_ID, id),
          { body: commandData.map(command => command().toJSON()) },
        )
      } catch (error) {
        return [error, `Failed to refresh slash commands for ${name}.`]
      }

      return [
        null,
        `Refreshed ${commandData.length} slash commands for ${name}.`,
      ]
    }),
  )

  for (const [error, message] of results) {
    if (error === null) {
      console.log(message)
    } else {
      console.error(message)
      console.error(error) // DiscordAPIError
    }
  }
}
