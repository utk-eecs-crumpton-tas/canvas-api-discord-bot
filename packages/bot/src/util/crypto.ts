import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto"
import { z } from "zod"
import { env } from "../env.js"
import { readJSONFile, writeJSONFile } from "../util/fs.js"

const ALGORITHM = "aes-256-ctr"

const hashSchema = z.object({
  iv: z.string(),
  content: z.string(),
})

type Hash = z.infer<typeof hashSchema>

export async function encryptJSONFile(
  path: Parameters<typeof writeJSONFile>[0],
  data: unknown,
  secret_key = env.STORE_SECRET_KEY,
) {
  const iv = randomBytes(16)

  const cipher = createCipheriv(ALGORITHM, secret_key, iv)

  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(data)),
    cipher.final(),
  ])

  const hash = {
    iv: iv.toString("hex"),
    content: encrypted.toString("hex"),
  } satisfies Hash

  await writeJSONFile(path, hash)
}

export async function decryptJSONFile(
  path: Parameters<typeof readJSONFile>[0],
  secret_key = env.STORE_SECRET_KEY,
) {
  const hash = await readJSONFile(path)
  const { iv, content } = hashSchema.parse(hash)

  const decipher = createDecipheriv(
    ALGORITHM,
    secret_key,
    Buffer.from(iv, "hex"),
  )

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(content, "hex")),
    decipher.final(),
  ])

  return JSON.parse(decrypted.toString())
}
