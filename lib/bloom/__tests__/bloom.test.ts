import { describe, expect, it } from "vitest";
import { formatOfferPrice } from "../offers";
import { buildEmpatheticMessage } from "../personalization";
import { createSessionToken, verifySessionToken } from "../session-token";
import {
  funnelSubmitSchema,
  normalizeEmail,
  privacyRequestSchema,
} from "../validation";

describe("normalizeEmail", () => {
  it("trims whitespace and lowercases email", () => {
    expect(normalizeEmail("  Amina.Diallo@Example.COM \n")).toBe(
      "amina.diallo@example.com",
    );
  });
});

describe("funnelSubmitSchema", () => {
  const validPayload = {
    firstName: "  Amina ",
    email: "  Amina@Example.com ",
    marketingConsent: false,
    difficulties: ["fear_judgment", "find_words"],
    otherDifficulty: "Ignorer si non sélectionné",
    situations: ["public_speaking"],
    primaryGoal: "speak_with_assurance",
    personalNote: "  Je veux être plus calme. ",
    idempotencyKey: "11111111-1111-4111-8111-111111111111",
    sessionId: "22222222-2222-4222-8222-222222222222",
    attribution: {
      utm_source: "facebook",
      utm_campaign: "confiance_v1",
    },
  };

  it("normalizes email, trims names, and strips otherDifficulty when 'other' is not selected", () => {
    const parsed = funnelSubmitSchema.parse(validPayload);
    expect(parsed.firstName).toBe("Amina");
    expect(parsed.email).toBe("amina@example.com");
    expect(parsed.otherDifficulty).toBeUndefined();
    expect(parsed.personalNote).toBe("Je veux être plus calme.");
  });

  it("keeps otherDifficulty when 'other' is selected", () => {
    const parsed = funnelSubmitSchema.parse({
      ...validPayload,
      difficulties: ["other"],
      otherDifficulty: "  Trac au téléphone  ",
    });
    expect(parsed.otherDifficulty).toBe("Trac au téléphone");
  });

  it("accepts empty strings for optional fields and empty attribution", () => {
    const parsed = funnelSubmitSchema.parse({
      ...validPayload,
      personalNote: "",
      otherDifficulty: "",
      attribution: {},
      website: "",
    });
    expect(parsed.personalNote).toBeUndefined();
    expect(parsed.attribution).toEqual({});
  });

  it("rejects empty difficulties or invalid email", () => {
    const result = funnelSubmitSchema.safeParse({
      ...validPayload,
      email: "not-an-email",
      difficulties: [],
    });
    expect(result.success).toBe(false);
  });

  it("enforces max length on free text fields", () => {
    const result = funnelSubmitSchema.safeParse({
      ...validPayload,
      personalNote: "a".repeat(1001),
    });
    expect(result.success).toBe(false);
  });
});

describe("privacyRequestSchema", () => {
  it("validates and normalizes privacy requests", () => {
    const parsed = privacyRequestSchema.parse({
      email: "  USER@DOMAIN.FR ",
      requestType: "deletion",
      details: "Supprimer mes données svp.",
    });
    expect(parsed.email).toBe("user@domain.fr");
    expect(parsed.requestType).toBe("deletion");
  });
});

describe("buildEmpatheticMessage", () => {
  it("produces concise modular copy without leaking free text", () => {
    const message = buildEmpatheticMessage({
      firstName: "Amina",
      difficulties: ["hold_attention", "defend_ideas"],
      situations: ["interview_meeting"],
      primaryGoal: "defend_and_convince",
    });

    expect(message.heading).toBe("Merci pour ta confiance, Amina.");
    expect(message.difficultyMirror).toContain("capter l’écoute");
    expect(message.situationEcho).toContain("réunion ou en entretien");
    expect(message.goalOpening).toContain("poser tes idées");

    const wordCount = [
      message.heading,
      message.subtitle,
      message.difficultyMirror,
      message.situationEcho,
      message.bloomCore,
      message.goalOpening,
    ]
      .join(" ")
      .split(/\s+/).length;

    // Keeps the empathetic transition concise and readable on mobile
    expect(wordCount).toBeLessThan(95);
  });

  it("handles 'other' only difficulty gracefully", () => {
    const message = buildEmpatheticMessage({
      firstName: "Kofi",
      difficulties: ["other"],
      situations: ["all_interactions"],
      primaryGoal: "solid_confidence",
    });

    expect(message.difficultyMirror).toContain("propre histoire");
    expect(message.situationEcho).toContain("presque tous tes échanges");
    expect(message.goalOpening).toContain("confiance qui dure");
  });
});

describe("session-token", () => {
  const secret = "a-very-strong-test-secret-with-32-chars!!";

  it("signs and verifies a valid token", () => {
    const token = createSessionToken(
      {
        contactId: "11111111-1111-4111-8111-111111111111",
        sessionId: "22222222-2222-4222-8222-222222222222",
      },
      secret,
    );

    const payload = verifySessionToken(token, secret);
    expect(payload).not.toBeNull();
    expect(payload?.contactId).toBe("11111111-1111-4111-8111-111111111111");
    expect(payload?.sessionId).toBe("22222222-2222-4222-8222-222222222222");
  });

  it("rejects tampered tokens", () => {
    const token = createSessionToken(
      {
        contactId: "11111111-1111-4111-8111-111111111111",
        sessionId: "22222222-2222-4222-8222-222222222222",
      },
      secret,
    );

    const tampered = `${token.slice(0, -1)}X`;
    expect(verifySessionToken(tampered, secret)).toBeNull();
  });
});

describe("formatOfferPrice", () => {
  it("formats XOF amounts in clean French FCFA typography", () => {
    expect(
      formatOfferPrice({
        priceValue: 19900,
        currency: "XOF",
        fallbackFormatted: "19 900 FCFA",
      }),
    ).toBe("19\u00A0900 FCFA");

    expect(
      formatOfferPrice({
        priceValue: null,
        currency: "XOF",
        fallbackFormatted: "39 900 FCFA",
      }),
    ).toBe("39 900 FCFA");
  });
});
