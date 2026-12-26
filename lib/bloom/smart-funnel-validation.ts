import { z } from "zod";
import { attributionSchema, normalizeEmail } from "./validation";
import { NEEDS, type NeedId } from "./product-catalog";
import { getBlockerOptions, getContextOptions, getOutcomeOptions } from "./smart-funnel";

const needIds = NEEDS.map((need) => need.id) as [NeedId, ...NeedId[]];

export const smartFunnelSubmitSchema = z.object({
  firstName: z.string().trim().min(2, "Indique ton prénom (au moins 2 caractères).").max(80),
  email: z.string().trim().max(254).email("Indique une adresse email valide.").transform(normalizeEmail),
  marketingConsent: z.boolean().default(false),
  answers: z.object({
    primaryNeed: z.enum(needIds),
    blockerId: z.string().min(1).max(100),
    contextId: z.string().min(1).max(100),
    outcomeId: z.string().min(1).max(100),
  }).superRefine((answers, context) => {
    if (!getBlockerOptions(answers.primaryNeed).some((choice) => choice.id === answers.blockerId)) {
      context.addIssue({ code: "custom", path: ["blockerId"], message: "Ce blocage ne correspond pas au domaine choisi." });
    }
    if (!getContextOptions(answers.primaryNeed).some((choice) => choice.id === answers.contextId)) {
      context.addIssue({ code: "custom", path: ["contextId"], message: "Ce contexte ne correspond pas au domaine choisi." });
    }
    if (!getOutcomeOptions(answers.primaryNeed, answers.blockerId, answers.contextId).some((choice) => choice.id === answers.outcomeId)) {
      context.addIssue({ code: "custom", path: ["outcomeId"], message: "Cet objectif ne correspond pas aux réponses précédentes." });
    }
  }),
  idempotencyKey: z.string().uuid("Clé d’idempotence invalide."),
  sessionId: z.string().uuid("Identifiant de session invalide."),
  attribution: attributionSchema,
  website: z.string().max(200).optional(),
});

export type SmartFunnelSubmitInput = z.infer<typeof smartFunnelSubmitSchema>;

