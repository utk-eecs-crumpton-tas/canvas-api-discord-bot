export function getErrorCode(error: unknown) {
  if (error instanceof Error && "code" in error) return error.code
  return null
}
