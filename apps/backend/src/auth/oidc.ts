import { createHash, randomBytes } from "node:crypto";

export interface OidcConfig {
  issuer: string;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export interface OidcProviderMetadata {
  authorization_endpoint: string;
  token_endpoint: string;
  userinfo_endpoint?: string;
}

export interface OidcAuthorizationRequest {
  authorizationUrl: string;
  state: string;
  nonce: string;
  codeVerifier: string;
}

export interface OidcIdentity {
  subject: string;
  email: string;
}

export function loadOidcConfig(env: NodeJS.ProcessEnv): OidcConfig {
  return {
    issuer: env.STAFF_OIDC_ISSUER ?? "",
    clientId: env.STAFF_OIDC_CLIENT_ID ?? "",
    clientSecret: env.STAFF_OIDC_CLIENT_SECRET ?? "",
    redirectUri: env.STAFF_OIDC_REDIRECT_URI ?? "",
  };
}

function toBase64Url(input: Buffer) {
  return input
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function decodeJwtPayload(token: string) {
  const segments = token.split(".");
  if (segments.length < 2) {
    return null;
  }

  const normalized = segments[1]!.replace(/-/g, "+").replace(/_/g, "/");
  const padding = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  return JSON.parse(Buffer.from(`${normalized}${padding}`, "base64").toString("utf8")) as Record<string, unknown>;
}

export function createPkceVerifier() {
  return toBase64Url(randomBytes(32));
}

export function createPkceChallenge(verifier: string) {
  return createHash("sha256").update(verifier).digest("base64url");
}

export async function fetchOidcProviderMetadata(config: OidcConfig): Promise<OidcProviderMetadata> {
  const issuer = config.issuer.replace(/\/$/, "");
  const response = await fetch(`${issuer}/.well-known/openid-configuration`);
  if (!response.ok) {
    throw new Error(`OIDC discovery failed with ${response.status}`);
  }

  return (await response.json()) as OidcProviderMetadata;
}

export async function createOidcAuthorizationRequest(
  config: OidcConfig,
): Promise<OidcAuthorizationRequest> {
  const metadata = await fetchOidcProviderMetadata(config);
  const state = toBase64Url(randomBytes(24));
  const nonce = toBase64Url(randomBytes(24));
  const codeVerifier = createPkceVerifier();
  const codeChallenge = createPkceChallenge(codeVerifier);
  const authorizationUrl = new URL(metadata.authorization_endpoint);

  authorizationUrl.searchParams.set("client_id", config.clientId);
  authorizationUrl.searchParams.set("redirect_uri", config.redirectUri);
  authorizationUrl.searchParams.set("response_type", "code");
  authorizationUrl.searchParams.set("scope", "openid profile email");
  authorizationUrl.searchParams.set("state", state);
  authorizationUrl.searchParams.set("nonce", nonce);
  authorizationUrl.searchParams.set("code_challenge", codeChallenge);
  authorizationUrl.searchParams.set("code_challenge_method", "S256");

  return {
    authorizationUrl: authorizationUrl.toString(),
    state,
    nonce,
    codeVerifier,
  };
}

export async function exchangeOidcCode(
  config: OidcConfig,
  code: string,
  codeVerifier: string,
  expectedNonce: string,
): Promise<OidcIdentity> {
  const metadata = await fetchOidcProviderMetadata(config);
  const response = await fetch(metadata.token_endpoint, {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: config.redirectUri,
      code,
      code_verifier: codeVerifier,
    }),
  });

  if (!response.ok) {
    throw new Error(`OIDC token exchange failed with ${response.status}`);
  }

  const tokenPayload = (await response.json()) as {
    id_token?: string;
    access_token?: string;
  };

  const idTokenClaims = tokenPayload.id_token ? decodeJwtPayload(tokenPayload.id_token) : null;
  if (idTokenClaims?.nonce !== expectedNonce) {
    throw new Error("OIDC nonce mismatch");
  }

  const subject =
    typeof idTokenClaims?.sub === "string"
      ? idTokenClaims.sub
      : null;
  const email =
    typeof idTokenClaims?.email === "string"
      ? idTokenClaims.email
      : null;

  if (subject && email) {
    return { subject, email };
  }

  if (!metadata.userinfo_endpoint || !tokenPayload.access_token) {
    throw new Error("OIDC identity response missing subject/email");
  }

  const userinfoResponse = await fetch(metadata.userinfo_endpoint, {
    headers: {
      authorization: `Bearer ${tokenPayload.access_token}`,
    },
  });
  if (!userinfoResponse.ok) {
    throw new Error(`OIDC userinfo failed with ${userinfoResponse.status}`);
  }

  const userinfo = (await userinfoResponse.json()) as Record<string, unknown>;
  if (typeof userinfo.sub !== "string" || typeof userinfo.email !== "string") {
    throw new Error("OIDC userinfo missing subject/email");
  }

  return {
    subject: userinfo.sub,
    email: userinfo.email,
  };
}
