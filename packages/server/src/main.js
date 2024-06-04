import chalk from "chalk"
import Fastify from "fastify"
import { google } from "googleapis"
import { writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { z } from "zod"
import {
  GOOGLE_OAUTH_SCOPES,
  PORT,
  REDIRECT_URL,
  REDIRECT_URL_ENDPOINT,
} from "./config.js"
import { env } from "./env.js"

const client = new google.auth.OAuth2(
  env.GOOGLE_CLIENT_ID,
  env.GOOGLE_CLIENT_SECRET,
  REDIRECT_URL,
)

const fastify = Fastify()

fastify.listen({ port: PORT }, (error, address) => {
  if (error) throw error

  console.log()
  console.log(`Server listening on: ${chalk.blue(address)}`)

  const url = client.generateAuthUrl({
    access_type: "offline",
    scope: GOOGLE_OAUTH_SCOPES,
  })

  console.log()
  console.log(`Login to your google account with: ${chalk.blue(url)}`)
})

const redirectURLQuerySchema = z.object({
  code: z.string(),
})

fastify.get(REDIRECT_URL_ENDPOINT, async ({ query }, reply) => {
  const { code } = redirectURLQuerySchema.parse(query)

  const { tokens } = await client.getToken(code)

  const filename = resolve(
    import.meta.dirname,
    "..",
    "..",
    "..",
    "credentials.json",
  )
  await writeFile(filename, JSON.stringify(tokens))

  console.log()
  console.log(`${chalk.green("Wrote credentials to")}: ${filename}`)

  await reply.send("Authenticated!")
  await fastify.close()
})

fastify.get("/", async (_request, reply) => {
  await reply.send("Server is working!")
})
