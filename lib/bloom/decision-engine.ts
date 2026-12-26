import { getNeed, NEEDS, type NeedId } from "./product-catalog";
import {
  getBlockerOptions,
  getChoiceLabel,
  getContextOptions,
  getOutcomeOptions,
  type WeightedChoice,
} from "./smart-funnel";

export interface PersonalizationAnswers {
  primaryNeed: NeedId;
  blockerId: string;
  contextId: string;
  outcomeId: string;
}

export interface DecisionResult {
  primary_need: NeedId;
  secondary_needs: NeedId[];
  primary_product_id: string;
  secondary_product_ids: string[];
  problem_summary: string;
  desired_outcome: string;
  educational_module_id: string;
  recommendation_reason: string;
  score_breakdown: Record<NeedId, number>;
}

export const DECISION_WEIGHTS = {
  primaryNeed: 4,
  blocker: 2,
  context: 2,
  desiredOutcome: 4,
} as const;

function addChoiceScores(
  scores: Record<NeedId, number>,
  choice: WeightedChoice,
  multiplier: number,
) {
  for (const [needId, weight] of Object.entries(choice.weights)) {
    if (typeof weight === "number") {
      scores[needId as NeedId] += weight * multiplier;
    }
  }
}

export function calculatePersonalizedDecision(
  answers: PersonalizationAnswers,
): DecisionResult {
  const selectedNeed = getNeed(answers.primaryNeed);
  const blocker = getBlockerOptions(answers.primaryNeed).find(
    (choice) => choice.id === answers.blockerId,
  );
  const context = getContextOptions(answers.primaryNeed).find(
    (choice) => choice.id === answers.contextId,
  );
  const outcome = getOutcomeOptions(
    answers.primaryNeed,
    answers.blockerId,
    answers.contextId,
  ).find((choice) => choice.id === answers.outcomeId);

  if (!selectedNeed || !blocker || !context || !outcome) {
    throw new Error("Réponses de personnalisation incomplètes ou incohérentes.");
  }

  const scores = Object.fromEntries(
    NEEDS.map((need) => [need.id, 0]),
  ) as Record<NeedId, number>;
  scores[answers.primaryNeed] += DECISION_WEIGHTS.primaryNeed;
  addChoiceScores(scores, blocker, DECISION_WEIGHTS.blocker);
  addChoiceScores(scores, context, DECISION_WEIGHTS.context);
  addChoiceScores(scores, outcome, DECISION_WEIGHTS.desiredOutcome);

  // Q4 is the clearest statement of intent; Q2 is the next tie-breaker.
  const rankedNeeds = [...NEEDS].sort((left, right) => {
    const byScore = scores[right.id] - scores[left.id];
    if (byScore !== 0) return byScore;
    const byOutcome = (outcome.weights[right.id] ?? 0) - (outcome.weights[left.id] ?? 0);
    if (byOutcome !== 0) return byOutcome;
    const byBlocker = (blocker.weights[right.id] ?? 0) - (blocker.weights[left.id] ?? 0);
    if (byBlocker !== 0) return byBlocker;
    const bySelectedNeed = Number(right.id === answers.primaryNeed) - Number(left.id === answers.primaryNeed);
    if (bySelectedNeed !== 0) return bySelectedNeed;
    const byContext = (context.weights[right.id] ?? 0) - (context.weights[left.id] ?? 0);
    if (byContext !== 0) return byContext;
    return left.id.localeCompare(right.id);
  });

  const primaryNeed = rankedNeeds[0]?.id ?? answers.primaryNeed;
  const secondaryNeeds = rankedNeeds.slice(1, 4).map((need) => need.id);
  const primaryProduct = getNeed(primaryNeed);
  if (!primaryProduct) throw new Error("Aucun produit n’est associé au besoin principal.");
  const secondaryProductIds = secondaryNeeds.flatMap((needId) => {
    const productId = getNeed(needId)?.productId;
    return productId ? [productId] : [];
  });

  const blockerLabel = getChoiceLabel(answers.primaryNeed, "blocker", answers.blockerId)!.replace(/[.!?]+$/, "");
  const contextLabel = getChoiceLabel(answers.primaryNeed, "context", answers.contextId)!.replace(/[.!?]+$/, "");
  const outcomeLabel = outcome.label;
  const primaryLabel = getNeed(primaryNeed)?.label ?? selectedNeed.label;
  const runnerUp = rankedNeeds[1];

  return {
    primary_need: primaryNeed,
    secondary_needs: secondaryNeeds,
    primary_product_id: primaryProduct.productId,
    secondary_product_ids: secondaryProductIds,
    problem_summary: `Tu souhaites travailler « ${blockerLabel.toLowerCase()} », surtout ${contextLabel.toLowerCase()}.`,
    desired_outcome: outcomeLabel,
    educational_module_id: primaryNeed,
    recommendation_reason: `Le domaine « ${primaryLabel} » obtient le meilleur score avec tes quatre réponses. Le blocage choisi et ton objectif « ${outcomeLabel.toLowerCase()} » orientent la recommandation vers cette priorité${runnerUp ? `, devant « ${getNeed(runnerUp.id)?.label} »` : ""}.`,
    score_breakdown: scores,
  };
}

