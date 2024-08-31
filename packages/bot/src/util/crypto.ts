import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  type CipherGCMTypes,
} from "node:crypto"
import { z } from "zod"
import { env } from "../env.ts"
import { readJSONFile, writeJSONFile } from "../util/fs.ts"

const ALGORITHM = "aes-256-gcm" satisfies CipherGCMTypes

const hashSchema = z.object({
  iv: z.string(),
  content: z.string(),
  tag: z.string(),
})

type Hash = z.infer<typeof hashSchema>

export async function encryptJSONFile(
  path: Parameters<typeof writeJSONFile>[0],
  data: unknown,
  secret_key = env.STORE_SECRET_KEY,
) {
  const iv = randomBytes(16)

  const cipher = createCipheriv(
    ALGORITHM,
    new Uint8Array(secret_key),
    new Uint8Array(iv),
  )

  const encrypted = Buffer.concat([
    new Uint8Array(cipher.update(JSON.stringify(data))),
    new Uint8Array(cipher.final()),
  ])

  const tag = cipher.getAuthTag()

  const hash = {
    iv: iv.toString("hex"),
    content: encrypted.toString("hex"),
    tag: tag.toString("hex"),
  } satisfies Hash

  await writeJSONFile(path, hash)
}

export async function decryptJSONFile(
  path: Parameters<typeof readJSONFile>[0],
  secret_key = env.STORE_SECRET_KEY,
) {
  const hash = await readJSONFile(path)
  const { iv, content, tag } = hashSchema.parse(hash)

  const decipher = createDecipheriv(
    ALGORITHM,
    new Uint8Array(secret_key),
    new Uint8Array(Buffer.from(iv, "hex")),
  )

  decipher.setAuthTag(new Uint8Array(Buffer.from(tag, "hex")))

  const decrypted = Buffer.concat([
    new Uint8Array(
      decipher.update(new Uint8Array(Buffer.from(content, "hex"))),
    ),
    new Uint8Array(decipher.final()),
  ])

  return JSON.parse(decrypted.toString())
}
