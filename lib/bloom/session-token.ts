import crypto from "node:crypto";

export interface SessionTokenPayload {
  contactId: string;
  sessionId: string;
  exp: number;
}

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function signPayload(encodedPayload: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");
}

export function createSessionToken(
  params: { contactId: string; sessionId: string },
  secret: string,
): string {
  if (!secret || secret.length < 16) {
    throw new Error("BLOOM_SESSION_SECRET is missing or too short.");
  }

  const payload: SessionTokenPayload = {
    contactId: params.contactId,
    sessionId: params.sessionId,
    exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
  };

  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const signature = signPayload(encoded, secret);

  return `${encoded}.${signature}`;
}

export function verifySessionToken(
  token: string | undefined,
  secret: string,
): SessionTokenPayload | null {
  if (!token || !secret || secret.length < 16) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const [encoded, providedSignature] = parts;
  if (!encoded || !providedSignature) {
    return null;
  }

  const expectedSignature = signPayload(encoded, secret);
  const providedBuf = Buffer.from(providedSignature, "utf8");
  const expectedBuf = Buffer.from(expectedSignature, "utf8");

  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as Partial<SessionTokenPayload>;

    if (
      typeof decoded.contactId !== "string" ||
      typeof decoded.sessionId !== "string" ||
      typeof decoded.exp !== "number"
    ) {
      return null;
    }

    if (decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return {
      contactId: decoded.contactId,
      sessionId: decoded.sessionId,
      exp: decoded.exp,
    };
  } catch {
    return null;
  }
}
