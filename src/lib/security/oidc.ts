import * as oidc from "openid-client";
import { securityConfig } from "./config";
import { principalSchema } from "./policy";
import { saveTransaction, takeTransaction } from "./store";

type Transaction = { verifier: string; state: string; nonce: string };
let configuration: Promise<oidc.Configuration> | undefined;
export function oidcConfiguration() {
  const config = securityConfig();
  configuration ||= oidc.discovery(new URL(config.issuer), config.clientId, {
    client_secret: config.clientSecret,
    id_token_signed_response_alg: "RS256",
  }, undefined, { execute: [oidc.enableNonRepudiationChecks], timeout: 10 }).catch(error => { configuration = undefined; throw error; });
  return configuration;
}
export async function beginLogin() {
  const config = await oidcConfiguration();
  const verifier = oidc.randomPKCECodeVerifier();
  const state = oidc.randomState(); const nonce = oidc.randomNonce();
  const transaction = saveTransaction({ verifier, state, nonce });
  const url = oidc.buildAuthorizationUrl(config, {
    redirect_uri: `${securityConfig().origin}/api/security/auth/callback`,
    scope: "openid revo", response_type: "code", code_challenge_method: "S256",
    claims: JSON.stringify({ id_token: { role: { essential: true }, cohort: { essential: true }, industries: { essential: true }, active: { essential: true } } }),
    code_challenge: await oidc.calculatePKCECodeChallenge(verifier), state, nonce,
    prompt: "login",
  });
  return { transaction, url };
}
export async function finishLogin(transactionId: string, url: URL) {
  const transaction = takeTransaction<Transaction>(transactionId);
  if (!transaction) throw new Error("Expired login transaction");
  const config = await oidcConfiguration();
  // Library validates issuer/audience/expiry/nonce/state; explicit JWS checking also enabled.
  const tokens = await oidc.authorizationCodeGrant(config, url, {
    pkceCodeVerifier: transaction.verifier, expectedState: transaction.state,
    expectedNonce: transaction.nonce, idTokenExpected: true,
  });
  const claims = tokens.claims();
  const principal = principalSchema.parse({ sub: claims?.sub, role: claims?.role,
    cohort: claims?.cohort, industries: claims?.industries, active: claims?.active });
  if (!claims?.exp || claims.exp * 1000 <= Date.now() || !principal.active) throw new Error("Invalid identity");
  // Access/ID tokens never reach browser storage or logs. No offline access requested.
  return { principal, expires: claims.exp * 1000 };
}
