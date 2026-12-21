/**
 * Only allow same-site relative callback paths after login.
 * Blocks open redirects like ?callbackUrl=https://evil.example
 * and protocol-relative //evil.example.
 */
export function safeCallbackUrl(
  value: string | null | undefined,
  fallback = "/dashboard",
): string {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  if (value.includes("\\")) return fallback;
  return value;
}
