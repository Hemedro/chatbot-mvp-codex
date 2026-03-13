import { config as loadDotenv } from "dotenv";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = fileURLToPath(new URL(".", import.meta.url));

loadDotenv({
  path: resolve(currentDir, "../../../../.env"),
  override: false,
});

loadDotenv({
  path: resolve(currentDir, "../../.env"),
  override: false,
});

export interface BackendRuntimeConfig {
  port: number;
  databaseUrl: string | null;
  openRouterApiKey: string | null;
  openRouterModel: string;
  staffSessionSecret: string;
  customerSessionSecret: string;
  publicApiBaseUrl: string | null;
  publicWidgetScriptUrl: string | null;
  defaultAllowedEmbedDomains: string[];
  staffOidcIssuer: string | null;
  staffOidcClientId: string | null;
  staffOidcClientSecret: string | null;
  staffOidcRedirectUri: string | null;
  chatRetentionDays: number;
}

function readOptional(value: string | undefined): string | null {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function readPositiveInteger(value: string | undefined, fallback: number) {
  const parsed = Number.parseInt(value ?? "", 10);
  if (Number.isNaN(parsed) || parsed <= 0) {
    return fallback;
  }

  return parsed;
}

function readCsv(value: string | undefined) {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function loadBackendRuntimeConfig(
  env: NodeJS.ProcessEnv = process.env,
): BackendRuntimeConfig {
  return {
    port: readPositiveInteger(env.PORT, 3000),
    databaseUrl: readOptional(env.DATABASE_URL),
    openRouterApiKey: readOptional(env.OPENROUTER_API_KEY),
    openRouterModel: readOptional(env.OPENROUTER_MODEL) ?? "openrouter/auto",
    staffSessionSecret: readOptional(env.STAFF_SESSION_SECRET) ?? "dev-staff-session-secret",
    customerSessionSecret:
      readOptional(env.CUSTOMER_SESSION_SECRET) ??
      readOptional(env.STAFF_SESSION_SECRET) ??
      "dev-customer-session-secret",
    publicApiBaseUrl: readOptional(env.PUBLIC_API_BASE_URL),
    publicWidgetScriptUrl: readOptional(env.PUBLIC_WIDGET_SCRIPT_URL),
    defaultAllowedEmbedDomains: readCsv(env.DEFAULT_ALLOWED_EMBED_DOMAINS),
    staffOidcIssuer: readOptional(env.STAFF_OIDC_ISSUER),
    staffOidcClientId: readOptional(env.STAFF_OIDC_CLIENT_ID),
    staffOidcClientSecret: readOptional(env.STAFF_OIDC_CLIENT_SECRET),
    staffOidcRedirectUri: readOptional(env.STAFF_OIDC_REDIRECT_URI),
    chatRetentionDays: readPositiveInteger(env.CHAT_RETENTION_DAYS, 30),
  };
}
