// Cloudflare Access JWT validation.
//
// The CF-Access-Authenticated-User-Email header is only trustworthy on
// paths an Access application actually covers; on any other hostname or
// path (e.g. the workers.dev subdomain) a client can forge it. Admin
// routes therefore validate the Cf-Access-Jwt-Assertion JWT itself:
// signature against the team JWKS, issuer, audience and expiry.
// Fails closed when CF_ACCESS_TEAM_DOMAIN / CF_ACCESS_AUD are unset.

export interface AccessEnv {
  CF_ACCESS_TEAM_DOMAIN?: string;
  CF_ACCESS_AUD?: string;
}

interface AccessClaims {
  aud?: string | string[];
  email?: string;
  exp?: number;
  iss?: string;
  nbf?: number;
}

interface Jwk {
  kid?: string;
  kty?: string;
  n?: string;
  e?: string;
}

const CERTS_CACHE_MS = 60 * 60 * 1000;
let certsCache: { teamDomain: string; keys: Jwk[]; fetchedAt: number } | null =
  null;

function base64UrlToBytes(value: string): Uint8Array {
  const base64 = value.replaceAll("-", "+").replaceAll("_", "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

function decodeJsonPart<T>(value: string): T | null {
  try {
    return JSON.parse(new TextDecoder().decode(base64UrlToBytes(value))) as T;
  } catch {
    return null;
  }
}

async function fetchCerts(teamDomain: string): Promise<Jwk[]> {
  if (
    certsCache &&
    certsCache.teamDomain === teamDomain &&
    Date.now() - certsCache.fetchedAt < CERTS_CACHE_MS
  ) {
    return certsCache.keys;
  }
  const response = await fetch(`https://${teamDomain}/cdn-cgi/access/certs`);
  if (!response.ok) return [];
  const body = (await response.json()) as { keys?: Jwk[] };
  const keys = Array.isArray(body.keys) ? body.keys : [];
  certsCache = { teamDomain, keys, fetchedAt: Date.now() };
  return keys;
}

/**
 * Returns the authenticated email when the request carries a valid
 * Cloudflare Access JWT for this application, otherwise null.
 */
export async function verifyAccessJwt(
  request: Request,
  env: AccessEnv,
): Promise<string | null> {
  const teamDomain = env.CF_ACCESS_TEAM_DOMAIN?.trim();
  const audience = env.CF_ACCESS_AUD?.trim();
  if (!teamDomain || !audience) return null;

  const token = request.headers.get("Cf-Access-Jwt-Assertion")?.trim();
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [headerPart, payloadPart, signaturePart] = parts as [
    string,
    string,
    string,
  ];

  const header = decodeJsonPart<{ alg?: string; kid?: string }>(headerPart);
  const claims = decodeJsonPart<AccessClaims>(payloadPart);
  if (!header || !claims || header.alg !== "RS256" || !header.kid) {
    return null;
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (claims.iss !== `https://${teamDomain}`) return null;
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!audiences.includes(audience)) return null;
  if (typeof claims.exp !== "number" || claims.exp <= nowSeconds) return null;
  if (typeof claims.nbf === "number" && claims.nbf > nowSeconds) return null;
  if (!claims.email) return null;

  const keys = await fetchCerts(teamDomain);
  const jwk = keys.find((key) => key.kid === header.kid && key.kty === "RSA");
  if (!jwk?.n || !jwk.e) return null;

  try {
    const key = await crypto.subtle.importKey(
      "jwk",
      { kty: "RSA", n: jwk.n, e: jwk.e, alg: "RS256", ext: true },
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"],
    );
    const valid = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      key,
      base64UrlToBytes(signaturePart),
      new TextEncoder().encode(`${headerPart}.${payloadPart}`),
    );
    return valid ? claims.email : null;
  } catch {
    return null;
  }
}
