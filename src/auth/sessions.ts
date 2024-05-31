import { randomBytes } from "node:crypto"
import type { CanvasUser } from "../apis/canvas.js"

const FIFTEEN_MINUTES = 15 * 60 * 1000
const MAX_VERIFICATION_TRIES = 3

type AuthSession = {
  canvasUser: CanvasUser
  verificationCode: string
  remainingTries: number
}

const authSessions = new Map<string, AuthSession>()

const setSessionExpiry = (discordUserID: string, ms: number) => {
  setTimeout(() => void authSessions.delete(discordUserID), ms)
}

export const createAuthSession = (
  discordUserID: string,
  canvasUser: CanvasUser,
) => {
  const verificationCode = randomBytes(32).toString("hex")
  authSessions.set(discordUserID, {
    verificationCode,
    canvasUser,
    remainingTries: MAX_VERIFICATION_TRIES,
  })

  setSessionExpiry(discordUserID, FIFTEEN_MINUTES)

  return verificationCode
}

export const hasAuthSession = (discordUserID: string) =>
  authSessions.has(discordUserID)

type VerificationStatus =
  | ["no-session", null]
  | ["failed", { remainingTries: number }]
  | ["success", CanvasUser]

export const verifyCode = (
  discordUserID: string,
  code: string,
): VerificationStatus => {
  const authRequest = authSessions.get(discordUserID)
  if (authRequest === undefined) return ["no-session", null]

  if (authRequest.verificationCode !== code) {
    authRequest.remainingTries -= 1
    if (authRequest.remainingTries <= 0) authSessions.delete(discordUserID)
    return ["failed", { remainingTries: authRequest.remainingTries }]
  }

  authSessions.delete(discordUserID)
  return ["success", authRequest.canvasUser]
}
