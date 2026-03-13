import { createHmac, timingSafeEqual } from "node:crypto";

function toBase64Url(input: Buffer | string) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromBase64Url(input: string) {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padding = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  return Buffer.from(`${normalized}${padding}`, "base64");
}

export function signCookieValue(payload: string, secret: string) {
  const encodedPayload = toBase64Url(payload);
  const signature = createHmac("sha256", secret).update(encodedPayload).digest();
  return `${encodedPayload}.${toBase64Url(signature)}`;
}

export function verifySignedCookieValue(value: string, secret: string) {
  const [encodedPayload, encodedSignature] = value.split(".");
  if (!encodedPayload || !encodedSignature) {
    return null;
  }

  const expectedSignature = createHmac("sha256", secret).update(encodedPayload).digest();
  const actualSignature = fromBase64Url(encodedSignature);
  if (expectedSignature.length !== actualSignature.length) {
    return null;
  }

  if (!timingSafeEqual(expectedSignature, actualSignature)) {
    return null;
  }

  return fromBase64Url(encodedPayload).toString("utf8");
}

export function parseCookieHeader(cookieHeader: string | undefined) {
  if (!cookieHeader) {
    return new Map<string, string>();
  }

  return new Map(
    cookieHeader
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const separator = part.indexOf("=");
        if (separator === -1) {
          return [part, ""] as const;
        }

        return [part.slice(0, separator), decodeURIComponent(part.slice(separator + 1))] as const;
      }),
  );
}

export function createSetCookieHeader(
  name: string,
  value: string,
  options?: {
    httpOnly?: boolean;
    maxAge?: number;
    path?: string;
    sameSite?: "Lax" | "Strict" | "None";
    secure?: boolean;
  },
) {
  const parts = [`${name}=${encodeURIComponent(value)}`];
  parts.push(`Path=${options?.path ?? "/"}`);

  if (options?.httpOnly ?? true) {
    parts.push("HttpOnly");
  }

  parts.push(`SameSite=${options?.sameSite ?? "Lax"}`);

  if (options?.maxAge !== undefined) {
    parts.push(`Max-Age=${options.maxAge}`);
  }

  if (options?.secure) {
    parts.push("Secure");
  }

  return parts.join("; ");
}
