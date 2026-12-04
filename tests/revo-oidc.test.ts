import { describe, expect, it } from "vitest";
import * as oidc from "openid-client";
import { generateKeyPair, SignJWT, exportJWK } from "jose";

// Controlled token endpoint/JWKS responses exercise the actual protocol library.
describe("OIDC token verification against controlled synthetic responses", () => {
  for (const fault of ["valid", "issuer", "audience", "expiry", "nonce", "signature", "state"] as const) it(`handles ${fault}`, async () => {
    const { privateKey, publicKey } = await generateKeyPair("RS256");
    const wrong = await generateKeyPair("RS256");
    const issuer = "https://issuer.example.invalid";
    const jwk = await exportJWK(publicKey); jwk.kid = "synthetic"; jwk.alg = "RS256"; jwk.use = "sig";
    const now = Math.floor(Date.now() / 1000);
    const jwt = await new SignJWT({ nonce: fault === "nonce" ? "wrong" : "nonce", role: "student" })
      .setProtectedHeader({ alg: "RS256", kid: "synthetic" })
      .setSubject("synthetic-student").setIssuer(fault === "issuer" ? "https://foreign.invalid" : issuer)
      .setAudience(fault === "audience" ? "foreign-client" : "revo")
      .setIssuedAt(now - 300).setExpirationTime(fault === "expiry" ? now - 120 : now + 300)
      .sign(fault === "signature" ? wrong.privateKey : privateKey);
    const config = new oidc.Configuration({ issuer, token_endpoint: `${issuer}/token`, jwks_uri: `${issuer}/jwks` }, "revo", { client_secret: "synthetic-unit-test-client-authentication", id_token_signed_response_alg: "RS256" });
    config[oidc.customFetch] = async (url) => new Response(JSON.stringify(String(url).endsWith("/jwks") ? { keys: [jwk] } : { access_token: "synthetic-unused", token_type: "Bearer", id_token: jwt }), { headers: { "Content-Type": "application/json" } });
    oidc.enableNonRepudiationChecks(config);
    const promise = oidc.authorizationCodeGrant(config, new URL(`https://app.invalid/callback?code=synthetic&state=${fault === "state" ? "wrong" : "state"}`), { expectedState: "state", expectedNonce: "nonce", pkceCodeVerifier: "synthetic-verifier", idTokenExpected: true });
    if (fault === "valid") expect((await promise).claims()?.sub).toBe("synthetic-student");
    else await expect(promise).rejects.toThrow();
  });
});
