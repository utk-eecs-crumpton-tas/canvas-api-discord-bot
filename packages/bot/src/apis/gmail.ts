import { gmail } from "@googleapis/gmail"
import dedent from "dedent"
import { GaxiosError } from "gaxios"
import { google } from "googleapis"
import { env } from "../env.ts"

const authClient = new google.auth.OAuth2(
  env.GOOGLE_CLIENT_ID,
  env.GOOGLE_CLIENT_SECRET,
)

authClient.setCredentials(env.GOOGLE_OAUTH_TOKENS)

async function getEmail() {
  const client = google.oauth2({
    auth: authClient,
    version: "v2",
  })

  const {
    data: { email },
  } = await client.userinfo.get()

  if (typeof email !== "string") throw new Error("Invalid email address")

  return email
}

export async function verifyEmailCredentials(): Promise<[boolean, string]> {
  try {
    const email = await getEmail()
    return [true, email] as const
  } catch (error) {
    if (error instanceof GaxiosError) {
      console.error(error)
      return [false, error.message]
    }

    return [false, "Unknown"]
  }
}

export async function emailVerificationCode({
  netid,
  verificationCode,
}: {
  netid: string
  verificationCode: string
}) {
  const authClient = new google.auth.OAuth2(
    env.GOOGLE_CLIENT_ID,
    env.GOOGLE_CLIENT_SECRET,
  )

  authClient.setCredentials(env.GOOGLE_OAUTH_TOKENS)

  const gmailClient = gmail({ version: "v1", auth: authClient })
  const toEmailAddress = `${netid}@vols.utk.edu`
  const fromEmailAddress = await getEmail()

  const rawEmail = dedent`
    From: ${fromEmailAddress}
    To: ${toEmailAddress}
    Subject: Your verification code
    Content-Type: text/plain; charset="UTF-8"

    Your verification code is:
    ${verificationCode}
  `

  const response = await gmailClient.users.messages.send({
    userId: "me",
    requestBody: {
      raw: Buffer.from(rawEmail)
        .toString("base64")
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, ""),
    },
  })

  if (response.data.labelIds?.includes("SENT") !== true) {
    console.error(`Failed to send email to: ${toEmailAddress}`)
    return false
  }

  console.log(`[GMAIL]: Email send to: ${toEmailAddress}`)
  return true
}
