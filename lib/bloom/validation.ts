import { z } from "zod";
import {
  DIFFICULTY_OPTIONS,
  FIRST_NAME_MAX_LENGTH,
  GOAL_OPTIONS,
  OTHER_DIFFICULTY_MAX_LENGTH,
  PERSONAL_NOTE_MAX_LENGTH,
  SITUATION_OPTIONS,
  type DifficultyId,
  type GoalId,
  type SituationId,
} from "./questionnaire";

const difficultyIds = DIFFICULTY_OPTIONS.map((o) => o.id) as [
  DifficultyId,
  ...DifficultyId[],
];
const situationIds = SITUATION_OPTIONS.map((o) => o.id) as [
  SituationId,
  ...SituationId[],
];
const goalIds = GOAL_OPTIONS.map((o) => o.id) as [GoalId, ...GoalId[]];

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

const optionalTrimmedText = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength, `Ce texte ne doit pas dépasser ${maxLength} caractères.`)
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined));

export const attributionSchema = z
  .object({
    utm_source: optionalTrimmedText(120),
    utm_medium: optionalTrimmedText(120),
    utm_campaign: optionalTrimmedText(120),
    utm_content: optionalTrimmedText(120),
  })
  .optional()
  .transform((val) => val ?? {});

export const funnelSubmitSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(2, "Indique ton prénom (au moins 2 caractères).")
      .max(
        FIRST_NAME_MAX_LENGTH,
        `Le prénom ne doit pas dépasser ${FIRST_NAME_MAX_LENGTH} caractères.`,
      ),
    email: z
      .string()
      .trim()
      .max(254, "Adresse email trop longue.")
      .email("Indique une adresse email valide.")
      .transform(normalizeEmail),
    marketingConsent: z.boolean().default(false),
    difficulties: z
      .array(z.enum(difficultyIds))
      .min(1, "Choisis au moins une difficulté.")
      .max(difficultyIds.length)
      .transform((items) => Array.from(new Set(items))),
    otherDifficulty: optionalTrimmedText(OTHER_DIFFICULTY_MAX_LENGTH),
    situations: z
      .array(z.enum(situationIds))
      .min(1, "Choisis au moins une situation.")
      .max(situationIds.length)
      .transform((items) => Array.from(new Set(items))),
    primaryGoal: z.enum(goalIds, {
      message: "Choisis ton objectif principal.",
    }),
    personalNote: optionalTrimmedText(PERSONAL_NOTE_MAX_LENGTH),
    idempotencyKey: z.string().uuid("Clé d’idempotence invalide."),
    sessionId: z.string().uuid("Identifiant de session invalide."),
    attribution: attributionSchema,
    website: z.string().max(200).optional(),
  })
  .transform((data) => ({
    ...data,
    otherDifficulty: data.difficulties.includes("other")
      ? data.otherDifficulty
      : undefined,
  }));

export type FunnelSubmitInput = z.infer<typeof funnelSubmitSchema>;

export const eventTrackSchema = z.object({
  eventType: z.enum(["questionnaire_started", "webinar_started"]),
  sessionId: z.string().uuid("Identifiant de session invalide."),
});

export type EventTrackInput = z.infer<typeof eventTrackSchema>;

export const privacyRequestSchema = z.object({
  email: z
    .string()
    .trim()
    .max(254, "Adresse email trop longue.")
    .email("Indique une adresse email valide.")
    .transform(normalizeEmail),
  requestType: z.enum(["access", "rectification", "deletion"], {
    message: "Choisis le type de demande.",
  }),
  details: optionalTrimmedText(1000),
  website: z.string().max(200).optional(),
});

export type PrivacyRequestInput = z.infer<typeof privacyRequestSchema>;

export const testOrderCreateSchema = z.object({
  productCode: z.enum(["guide", "charisme"]).optional(),
  productId: z.string().regex(/^prd_[a-z0-9]+$/i).optional(),
  lastName: z
    .string()
    .trim()
    .min(2, "Indique le nom de famille du client test.")
    .max(80)
    .optional(),
}).refine((data) => Boolean(data.productCode) !== Boolean(data.productId), {
  message: "Indique un code d’offre ou un identifiant produit Chariow autorisé.",
});

export type TestOrderCreateInput = z.infer<typeof testOrderCreateSchema>;
