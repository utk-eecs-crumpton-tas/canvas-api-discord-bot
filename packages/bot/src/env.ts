import "dotenv/config"
import { z } from "zod"

const googleOAuthTokensSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
  scope: z.string(),
  token_type: z.string(),
  expiry_date: z.number(),
})

const guildIdsSchema = z.array(z.string())

const envSchema = z.object({
  DISCORD_GUILD_IDS: z
    .string()
    .transform(guildIds => guildIdsSchema.parse(JSON.parse(guildIds))),

  DISCORD_BOT_TOKEN: z.string(),
  DISCORD_CLIENT_ID: z.string(),

  GOOGLE_CLIENT_ID: z.string(),
  GOOGLE_CLIENT_SECRET: z.string(),
  GOOGLE_OAUTH_TOKENS: z
    .string()
    .transform(string => googleOAuthTokensSchema.parse(JSON.parse(string))),

  STORE_SECRET_KEY: z
    .string()
    .transform(secret_key => Buffer.from(secret_key, "base64")),
})

export const env = Object.freeze(envSchema.parse(process.env))
