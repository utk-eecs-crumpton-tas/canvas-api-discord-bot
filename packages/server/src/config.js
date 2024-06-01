export const PORT = 3000
export const REDIRECT_URL_ENDPOINT = "/callback"
export const REDIRECT_URL = `http://localhost:${PORT}${REDIRECT_URL_ENDPOINT}`
export const GOOGLE_OAUTH_SCOPES = [
  "https://www.googleapis.com/auth/gmail.send",
  "https://www.googleapis.com/auth/userinfo.email", // Allows us to get the user's email
]
