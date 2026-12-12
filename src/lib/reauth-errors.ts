export function isReauthRequiredError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const message = error.message.toLowerCase();
  return message.includes('full authentication is required to access this resource');
}
