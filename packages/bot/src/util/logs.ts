import { type Interaction, InteractionType } from "discord.js"

function getCommandName(interaction: Interaction) {
  if (interaction.isCommand()) return interaction.commandName
  if (interaction.isAutocomplete()) return interaction.commandName
  if (interaction.isAnySelectMenu()) return interaction.customId
  if (interaction.isButton()) return interaction.customId
  if (interaction.isModalSubmit()) return interaction.customId

  return "UNKNOWN COMMAND"
}

// Prepend the interaction type, guild name, and user name to a log message.
export function pre(interaction: Interaction) {
  const guildLog =
    interaction.guild === null ? "UNKNOWN" : `${interaction.guild.name}`

  const userLog = `${interaction.user.username}`

  const typeLog = InteractionType[interaction.type]

  const nameLog = getCommandName(interaction)

  return `[${typeLog}: ${nameLog}, guild: ${guildLog}, user: ${userLog}]:`
}
