import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js"

export const createConfirmCancelButtons = (
  {
    confirmCustomId,
    confirmButtonText = "Confirm",
    confirmStyle = ButtonStyle.Danger,
  }: {
    confirmCustomId: string
    confirmButtonText?: string
    confirmStyle?: ButtonStyle
  },
  {
    cancelCustomId,
    cancelButtonText = "Cancel",
    cancelStyle = ButtonStyle.Secondary,
  }: {
    cancelCustomId: string
    cancelButtonText?: string
    cancelStyle?: ButtonStyle
  },
) => {
  const confirm = new ButtonBuilder()
    .setCustomId(confirmCustomId)
    .setLabel(confirmButtonText)
    .setStyle(confirmStyle)

  const cancel = new ButtonBuilder()
    .setCustomId(cancelCustomId)
    .setLabel(cancelButtonText)
    .setStyle(cancelStyle)

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    cancel,
    confirm,
  )

  return row
}
