import { GuildMember, type Interaction, Role } from "discord.js"

export const unwrapGuild = ({ guild }: Interaction) => {
  if (guild === null) throw new Error("Guild not found")
  return guild
}

export const unwrapRole = (role: Role | undefined) => {
  if (!(role instanceof Role)) throw new Error("Role not found")
  return role
}

export const unwrapGuildMember = ({ member }: Interaction) => {
  if (!(member instanceof GuildMember)) throw new Error("Member not found")
  return member
}
