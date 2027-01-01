/** Where this copy is published. Vercel sets the domain; other hosts have no fixed address here. */
export function siteUrl(env: Readonly<Record<string, string | undefined>> = process.env) {
  const host = env.VERCEL_PROJECT_PRODUCTION_URL;
  return host ? `https://${host}` : null;
}
