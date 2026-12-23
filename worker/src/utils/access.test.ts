import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { verifyAccessJwt } from "./access";
import { requireAdmin } from "./http";

const TEAM = "example.cloudflareaccess.com";
const AUD = "test-audience-tag";
const ENV = { CF_ACCESS_TEAM_DOMAIN: TEAM, CF_ACCESS_AUD: AUD };

let privateKey: CryptoKey;
let publicJwk: JsonWebKey;

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

async function signJwt(claims: Record<string, unknown>): Promise<string> {
  const header = base64Url(
    new TextEncoder().encode(JSON.stringify({ alg: "RS256", kid: "test-key" })),
  );
  const payload = base64Url(new TextEncoder().encode(JSON.stringify(claims)));
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    privateKey,
    new TextEncoder().encode(`${header}.${payload}`),
  );
  return `${header}.${payload}.${base64Url(new Uint8Array(signature))}`;
}

function validClaims(): Record<string, unknown> {
  const now = Math.floor(Date.now() / 1000);
  return {
    aud: [AUD],
    email: "owner@example.com",
    exp: now + 3600,
    iat: now,
    iss: `https://${TEAM}`,
    nbf: now - 60,
  };
}

function requestWith(headers: Record<string, string>): Request {
  return new Request("https://recipes.example.com/api/admin/recipes", {
    headers,
    method: "POST",
  });
}

beforeAll(async () => {
  const pair = (await crypto.subtle.generateKey(
    {
      name: "RSASSA-PKCS1-v1_5",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256",
    },
    true,
    ["sign", "verify"],
  )) as CryptoKeyPair;
  privateKey = pair.privateKey;
  publicJwk = (await crypto.subtle.exportKey(
    "jwk",
    pair.publicKey,
  )) as JsonWebKey;
});

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({
        keys: [{ ...publicJwk, kid: "test-key", kty: "RSA" }],
      }),
    ),
  );
});

describe("verifyAccessJwt", () => {
  it("accepts a valid Access JWT", async () => {
    const token = await signJwt(validClaims());
    const request = requestWith({ "Cf-Access-Jwt-Assertion": token });
    await expect(verifyAccessJwt(request, ENV)).resolves.toBe(
      "owner@example.com",
    );
    await expect(requireAdmin(request, ENV)).resolves.toBeNull();
  });

  it("rejects a forged Access email header without a JWT", async () => {
    const request = requestWith({
      "CF-Access-Authenticated-User-Email": "owner@example.com",
    });
    await expect(verifyAccessJwt(request, ENV)).resolves.toBeNull();
    const denied = await requireAdmin(request, ENV);
    expect(denied?.status).toBe(403);
  });

  it("rejects a JWT for another audience", async () => {
    const token = await signJwt({ ...validClaims(), aud: ["other-app"] });
    const request = requestWith({ "Cf-Access-Jwt-Assertion": token });
    await expect(verifyAccessJwt(request, ENV)).resolves.toBeNull();
  });

  it("rejects an expired JWT", async () => {
    const now = Math.floor(Date.now() / 1000);
    const token = await signJwt({ ...validClaims(), exp: now - 60 });
    const request = requestWith({ "Cf-Access-Jwt-Assertion": token });
    await expect(verifyAccessJwt(request, ENV)).resolves.toBeNull();
  });

  it("fails closed when Access config is missing", async () => {
    const token = await signJwt(validClaims());
    const request = requestWith({ "Cf-Access-Jwt-Assertion": token });
    await expect(
      verifyAccessJwt(request, { CF_ACCESS_TEAM_DOMAIN: TEAM }),
    ).resolves.toBeNull();
  });
});
