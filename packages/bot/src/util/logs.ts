import { type Interaction } from "discord.js"

function getCommandName(interaction: Interaction) {
  if (interaction.isChatInputCommand())
    return `chat input: ${interaction.commandName}`
  if (interaction.isAutocomplete())
    return `autocomplete: ${interaction.commandName}`
  if (interaction.isAnySelectMenu())
    return `select menu: ${interaction.customId}`
  if (interaction.isButton()) return `button: ${interaction.customId}`
  if (interaction.isModalSubmit()) return `modal: ${interaction.customId}`
  if (interaction.isMessageContextMenuCommand())
    return `message context menu: ${interaction.commandName}`
  if (interaction.isUserContextMenuCommand())
    return `user context menu: ${interaction.commandName}`

  return "UNKNOWN COMMAND"
}

// Prepend the interaction type, guild name, and user name to a log message.
export function pre(interaction: Interaction) {
  const guildLog =
    interaction.guild !== null ? `${interaction.guild.name}` : "NO GUILD"

  const userLog = `${interaction.user.username}`

  const commandLog = getCommandName(interaction)

  return `[${guildLog}, ${userLog}, ${commandLog}]:`
}
