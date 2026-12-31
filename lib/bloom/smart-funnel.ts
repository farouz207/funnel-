import { NEEDS, type NeedId } from "./product-catalog";

export interface WeightedChoice {
  id: string;
  label: string;
  weights: Partial<Record<NeedId, number>>;
}

export interface SmartContext extends WeightedChoice {
  outcomeIds: string[];
}

export interface SmartBlocker extends WeightedChoice {
  outcomeIds: string[];
}

export interface SmartNeedConfig {
  needId: NeedId;
  blockers: SmartBlocker[];
  contexts: SmartContext[];
  outcomes: WeightedChoice[];
}

// The option labels and weights are the complete, editable rule set for the four
// screens. Q3 is filtered by Q1; Q4 is the intersection of Q2 and Q3 rules.
export const SMART_FUNNEL_CONFIG: SmartNeedConfig[] = [
  {
    needId: "self_knowledge",
    blockers: [
      { id: "self_unclear_needs", label: "Je ne sais pas clairement ce dont j’ai besoin.", weights: { self_knowledge: 2 }, outcomeIds: ["self_values", "self_patterns"] },
      { id: "self_external_expectations", label: "Les attentes des autres prennent trop de place.", weights: { self_knowledge: 1, confidence: 2 }, outcomeIds: ["self_values", "self_choices"] },
      { id: "self_repeating_patterns", label: "Je répète des choix ou des réactions que je comprends mal.", weights: { self_knowledge: 2, emotional_intelligence: 1 }, outcomeIds: ["self_patterns", "self_choices"] },
    ],
    contexts: [
      { id: "self_work", label: "Dans mes choix professionnels ou mes projets.", weights: { self_knowledge: 1, achievement: 1 }, outcomeIds: ["self_values", "self_choices"] },
      { id: "self_relationships", label: "Dans mes relations et les limites que je pose.", weights: { self_knowledge: 1, relationships: 1 }, outcomeIds: ["self_patterns", "self_choices"] },
      { id: "self_alone", label: "Quand je prends du recul et que je suis seul avec mes pensées.", weights: { self_knowledge: 2, wellbeing: 1 }, outcomeIds: ["self_values", "self_patterns"] },
    ],
    outcomes: [
      { id: "self_values", label: "Clarifier ce qui compte vraiment pour moi.", weights: { self_knowledge: 2, meaning: 1 } },
      { id: "self_patterns", label: "Comprendre mes réactions et mes habitudes.", weights: { self_knowledge: 2, emotional_intelligence: 1 } },
      { id: "self_choices", label: "Prendre des décisions plus alignées avec mes besoins.", weights: { self_knowledge: 1, confidence: 2 } },
    ],
  },
  {
    needId: "confidence",
    blockers: [
      { id: "confidence_judgment", label: "La peur du jugement m’empêche d’oser.", weights: { confidence: 2, communication: 1 }, outcomeIds: ["confidence_voice", "confidence_action"] },
      { id: "confidence_comparison", label: "Je me compare et je minimise ce que je sais faire.", weights: { confidence: 2, self_knowledge: 1 }, outcomeIds: ["confidence_selftrust", "confidence_action"] },
      { id: "confidence_assert", label: "J’ai du mal à exprimer mes limites ou mes idées.", weights: { confidence: 1, relationships: 2 }, outcomeIds: ["confidence_voice", "confidence_selftrust"] },
    ],
    contexts: [
      { id: "confidence_work", label: "Au travail, dans les études ou face à un projet important.", weights: { confidence: 1, achievement: 1 }, outcomeIds: ["confidence_voice", "confidence_action"] },
      { id: "confidence_social", label: "Dans les échanges sociaux ou les nouvelles rencontres.", weights: { confidence: 1, charisma: 1 }, outcomeIds: ["confidence_selftrust", "confidence_voice"] },
      { id: "confidence_decision", label: "Quand je dois faire un choix ou prendre une initiative.", weights: { confidence: 1, resilience: 1 }, outcomeIds: ["confidence_selftrust", "confidence_action"] },
    ],
    outcomes: [
      { id: "confidence_selftrust", label: "Faire davantage confiance à mon jugement.", weights: { confidence: 2, self_knowledge: 1 } },
      { id: "confidence_voice", label: "M’exprimer clairement sans m’excuser d’exister.", weights: { confidence: 1, communication: 2 } },
      { id: "confidence_action", label: "Passer à l’action même si le doute est encore présent.", weights: { confidence: 2, resilience: 1 } },
    ],
  },
  {
    needId: "resilience",
    blockers: [
      { id: "resilience_setbacks", label: "Un échec ou un imprévu me fait perdre mon élan.", weights: { resilience: 2, confidence: 1 }, outcomeIds: ["resilience_recover", "resilience_persist"] },
      { id: "resilience_rumination", label: "Je reste longtemps bloqué dans les pensées négatives.", weights: { resilience: 2, emotional_intelligence: 1 }, outcomeIds: ["resilience_perspective", "resilience_recover"] },
      { id: "resilience_pressure", label: "La pression m’épuise et je finis par abandonner.", weights: { resilience: 2, wellbeing: 1 }, outcomeIds: ["resilience_persist", "resilience_perspective"] },
    ],
    contexts: [
      { id: "resilience_work", label: "Face à un projet qui avance moins vite que prévu.", weights: { resilience: 1, achievement: 1 }, outcomeIds: ["resilience_recover", "resilience_persist"] },
      { id: "resilience_change", label: "Pendant une période de changement ou d’incertitude.", weights: { resilience: 1, self_knowledge: 1 }, outcomeIds: ["resilience_perspective", "resilience_recover"] },
      { id: "resilience_relation", label: "Après un conflit, une critique ou une déception.", weights: { resilience: 1, emotional_intelligence: 1 }, outcomeIds: ["resilience_recover", "resilience_perspective"] },
    ],
    outcomes: [
      { id: "resilience_perspective", label: "Prendre du recul sans nier ce qui est difficile.", weights: { resilience: 2, emotional_intelligence: 1 } },
      { id: "resilience_recover", label: "Retrouver plus vite un point d’appui après un revers.", weights: { resilience: 2, wellbeing: 1 } },
      { id: "resilience_persist", label: "Continuer avec un rythme soutenable malgré les obstacles.", weights: { resilience: 2, discipline: 1 } },
    ],
  },
  {
    needId: "discipline",
    blockers: [
      { id: "discipline_start", label: "Je remets souvent au lendemain ce que je veux commencer.", weights: { discipline: 2, productivity: 1 }, outcomeIds: ["discipline_start_small", "discipline_routine"] },
      { id: "discipline_consistency", label: "Je commence avec énergie, puis je perds le rythme.", weights: { discipline: 2, resilience: 1 }, outcomeIds: ["discipline_routine", "discipline_sustain"] },
      { id: "discipline_distractions", label: "Les distractions prennent le dessus sur mes priorités.", weights: { discipline: 2, productivity: 1 }, outcomeIds: ["discipline_focus", "discipline_sustain"] },
    ],
    contexts: [
      { id: "discipline_morning", label: "Dans mes routines quotidiennes et le démarrage de mes journées.", weights: { discipline: 1, wellbeing: 1 }, outcomeIds: ["discipline_start_small", "discipline_routine"] },
      { id: "discipline_project", label: "Quand je dois avancer sur un projet au long cours.", weights: { discipline: 1, achievement: 1 }, outcomeIds: ["discipline_routine", "discipline_sustain"] },
      { id: "discipline_focus_context", label: "Quand je travaille ou étudie dans un environnement distrayant.", weights: { discipline: 1, productivity: 1 }, outcomeIds: ["discipline_focus", "discipline_sustain"] },
    ],
    outcomes: [
      { id: "discipline_start_small", label: "Commencer par une action simple et concrète.", weights: { discipline: 2, confidence: 1 } },
      { id: "discipline_routine", label: "Installer une routine réaliste que je peux répéter.", weights: { discipline: 2, wellbeing: 1 } },
      { id: "discipline_focus", label: "Protéger mon attention et tenir mes engagements.", weights: { discipline: 2, productivity: 1 } },
      { id: "discipline_sustain", label: "Rester régulier sans dépendre de la motivation du jour.", weights: { discipline: 2, resilience: 1 } },
    ],
  },
  {
    needId: "productivity",
    blockers: [
      { id: "productivity_overload", label: "J’ai trop de choses à faire et je ne sais plus par où commencer.", weights: { productivity: 2, wellbeing: 1 }, outcomeIds: ["productivity_priorities", "productivity_space"] },
      { id: "productivity_scattered", label: "Je passe d’une tâche à l’autre sans avancer en profondeur.", weights: { productivity: 2, discipline: 1 }, outcomeIds: ["productivity_focus", "productivity_priorities"] },
      { id: "productivity_urgent", label: "L’urgence des autres décide de l’emploi de mon temps.", weights: { productivity: 2, confidence: 1 }, outcomeIds: ["productivity_space", "productivity_focus"] },
    ],
    contexts: [
      { id: "productivity_work", label: "Dans mes journées de travail ou d’étude.", weights: { productivity: 1, achievement: 1 }, outcomeIds: ["productivity_priorities", "productivity_focus"] },
      { id: "productivity_home", label: "Dans l’équilibre entre responsabilités et temps personnel.", weights: { productivity: 1, wellbeing: 1 }, outcomeIds: ["productivity_space", "productivity_priorities"] },
      { id: "productivity_projects", label: "Quand plusieurs projets importants avancent en même temps.", weights: { productivity: 1, achievement: 1 }, outcomeIds: ["productivity_focus", "productivity_space"] },
    ],
    outcomes: [
      { id: "productivity_priorities", label: "Savoir choisir les tâches qui comptent vraiment.", weights: { productivity: 2, self_knowledge: 1 } },
      { id: "productivity_focus", label: "Mieux protéger des plages de concentration.", weights: { productivity: 2, discipline: 1 } },
      { id: "productivity_space", label: "Retrouver un rythme avec plus de marge et moins de surcharge.", weights: { productivity: 2, wellbeing: 1 } },
    ],
  },
  {
    needId: "emotional_intelligence",
    blockers: [
      { id: "emotion_overwhelm", label: "Mes émotions deviennent vite trop intenses pour réfléchir.", weights: { emotional_intelligence: 2, wellbeing: 1 }, outcomeIds: ["emotion_name", "emotion_pause"] },
      { id: "emotion_name_block", label: "Je ressens quelque chose sans réussir à le nommer.", weights: { emotional_intelligence: 2, self_knowledge: 1 }, outcomeIds: ["emotion_name", "emotion_understand"] },
      { id: "emotion_reactions", label: "Je réagis trop vite et le regrette ensuite.", weights: { emotional_intelligence: 2, relationships: 1 }, outcomeIds: ["emotion_pause", "emotion_understand"] },
    ],
    contexts: [
      { id: "emotion_conflict", label: "Lors d’un désaccord ou d’une conversation tendue.", weights: { emotional_intelligence: 1, relationships: 1 }, outcomeIds: ["emotion_pause", "emotion_understand"] },
      { id: "emotion_pressure", label: "Quand la fatigue ou la pression s’accumule.", weights: { emotional_intelligence: 1, wellbeing: 1 }, outcomeIds: ["emotion_name", "emotion_pause"] },
      { id: "emotion_decision", label: "Quand une émotion influence une décision importante.", weights: { emotional_intelligence: 1, self_knowledge: 1 }, outcomeIds: ["emotion_name", "emotion_understand"] },
    ],
    outcomes: [
      { id: "emotion_name", label: "Reconnaître et nommer plus précisément ce que je ressens.", weights: { emotional_intelligence: 2, self_knowledge: 1 } },
      { id: "emotion_pause", label: "Créer une pause entre l’émotion et ma réaction.", weights: { emotional_intelligence: 2, resilience: 1 } },
      { id: "emotion_understand", label: "Comprendre ce que mes émotions signalent et choisir ma réponse.", weights: { emotional_intelligence: 2, relationships: 1 } },
    ],
  },
  {
    needId: "relationships",
    blockers: [
      { id: "relationship_misread", label: "Je ne sais pas toujours comment interpréter les réactions des autres.", weights: { relationships: 2, emotional_intelligence: 1 }, outcomeIds: ["relationship_understand", "relationship_communicate"] },
      { id: "relationship_conflict", label: "Les mêmes tensions reviennent dans mes relations.", weights: { relationships: 2, emotional_intelligence: 1 }, outcomeIds: ["relationship_communicate", "relationship_boundaries"] },
      { id: "relationship_connection", label: "J’ai du mal à créer une relation de confiance.", weights: { relationships: 2, charisma: 1 }, outcomeIds: ["relationship_understand", "relationship_boundaries"] },
    ],
    contexts: [
      { id: "relationship_close", label: "Dans mes relations proches ou familiales.", weights: { relationships: 1, emotional_intelligence: 1 }, outcomeIds: ["relationship_communicate", "relationship_boundaries"] },
      { id: "relationship_work", label: "Avec des collègues, partenaires ou clients.", weights: { relationships: 1, communication: 1 }, outcomeIds: ["relationship_understand", "relationship_communicate"] },
      { id: "relationship_new", label: "Dans les nouvelles rencontres ou les groupes sociaux.", weights: { relationships: 1, charisma: 1 }, outcomeIds: ["relationship_understand", "relationship_boundaries"] },
    ],
    outcomes: [
      { id: "relationship_understand", label: "Mieux comprendre les points de vue et les signaux relationnels.", weights: { relationships: 2, emotional_intelligence: 1 } },
      { id: "relationship_communicate", label: "Aborder les désaccords avec plus de clarté et d’écoute.", weights: { relationships: 2, communication: 1 } },
      { id: "relationship_boundaries", label: "Construire des relations plus réciproques et poser mes limites.", weights: { relationships: 2, confidence: 1 } },
    ],
  },
  {
    needId: "wellbeing",
    blockers: [
      { id: "wellbeing_overload", label: "Je suis souvent épuisé ou en surcharge.", weights: { wellbeing: 1, productivity: 2 }, outcomeIds: ["wellbeing_recover", "wellbeing_boundaries"] },
      { id: "wellbeing_selfneglect", label: "Je prends soin des autres mais j’oublie mes propres besoins.", weights: { wellbeing: 2, confidence: 1 }, outcomeIds: ["wellbeing_needs", "wellbeing_boundaries"] },
      { id: "wellbeing_imbalance", label: "Mes responsabilités laissent peu de place au repos et au plaisir.", weights: { wellbeing: 2, discipline: 1 }, outcomeIds: ["wellbeing_recover", "wellbeing_needs"] },
    ],
    contexts: [
      { id: "wellbeing_day", label: "Dans le rythme ordinaire de mes journées.", weights: { wellbeing: 1, productivity: 1 }, outcomeIds: ["wellbeing_recover", "wellbeing_needs"] },
      { id: "wellbeing_others", label: "Quand les besoins de mon entourage passent avant les miens.", weights: { wellbeing: 1, relationships: 1 }, outcomeIds: ["wellbeing_needs", "wellbeing_boundaries"] },
      { id: "wellbeing_work", label: "Dans la conciliation du travail, des obligations et du repos.", weights: { wellbeing: 1, productivity: 1 }, outcomeIds: ["wellbeing_recover", "wellbeing_boundaries"] },
    ],
    outcomes: [
      { id: "wellbeing_needs", label: "Repérer mes besoins avant d’arriver à saturation.", weights: { wellbeing: 2, self_knowledge: 1 } },
      { id: "wellbeing_recover", label: "Intégrer une récupération régulière à mon quotidien.", weights: { wellbeing: 1, resilience: 2 } },
      { id: "wellbeing_boundaries", label: "Poser des limites qui protègent mon énergie.", weights: { wellbeing: 2, confidence: 1 } },
    ],
  },
  {
    needId: "achievement",
    blockers: [
      { id: "achievement_unclear", label: "Je veux avancer, mais mon objectif reste trop flou.", weights: { achievement: 2, self_knowledge: 1 }, outcomeIds: ["achievement_direction", "achievement_plan"] },
      { id: "achievement_stall", label: "J’ai des idées mais j’ai du mal à les transformer en étapes.", weights: { achievement: 2, discipline: 1 }, outcomeIds: ["achievement_plan", "achievement_finish"] },
      { id: "achievement_finish", label: "Je peine à terminer ce que j’ai commencé.", weights: { achievement: 2, productivity: 1 }, outcomeIds: ["achievement_direction", "achievement_finish"] },
    ],
    contexts: [
      { id: "achievement_career", label: "Dans mon évolution professionnelle ou mes études.", weights: { achievement: 1, confidence: 1 }, outcomeIds: ["achievement_direction", "achievement_plan"] },
      { id: "achievement_project", label: "Dans un projet personnel qui compte pour moi.", weights: { achievement: 1, meaning: 1 }, outcomeIds: ["achievement_plan", "achievement_finish"] },
      { id: "achievement_many", label: "Quand plusieurs ambitions se disputent mon attention.", weights: { achievement: 1, productivity: 1 }, outcomeIds: ["achievement_direction", "achievement_finish"] },
    ],
    outcomes: [
      { id: "achievement_direction", label: "Choisir une direction et un objectif mesurable.", weights: { achievement: 2, self_knowledge: 1 } },
      { id: "achievement_plan", label: "Découper mon ambition en prochaines étapes réalisables.", weights: { achievement: 2, productivity: 1 } },
      { id: "achievement_finish", label: "Mener un projet important jusqu’à une vraie conclusion.", weights: { achievement: 2, discipline: 1 } },
    ],
  },
  {
    needId: "meaning",
    blockers: [
      { id: "meaning_autopilot", label: "J’ai l’impression d’avancer en pilote automatique.", weights: { meaning: 2, wellbeing: 1 }, outcomeIds: ["meaning_values", "meaning_direction"] },
      { id: "meaning_expectations", label: "Je poursuis des objectifs qui ne me ressemblent plus.", weights: { meaning: 2, self_knowledge: 1 }, outcomeIds: ["meaning_values", "meaning_choices"] },
      { id: "meaning_empty", label: "Mes réussites ne m’apportent pas le sentiment d’épanouissement attendu.", weights: { meaning: 2, achievement: 1 }, outcomeIds: ["meaning_direction", "meaning_choices"] },
    ],
    contexts: [
      { id: "meaning_work", label: "Dans mon travail, mes études ou ma contribution.", weights: { meaning: 1, achievement: 1 }, outcomeIds: ["meaning_values", "meaning_direction"] },
      { id: "meaning_choices", label: "Quand je dois décider de la suite à donner à ma vie.", weights: { meaning: 1, self_knowledge: 1 }, outcomeIds: ["meaning_values", "meaning_choices"] },
      { id: "meaning_routine", label: "Dans des journées bien remplies mais peu nourrissantes.", weights: { meaning: 1, wellbeing: 1 }, outcomeIds: ["meaning_direction", "meaning_choices"] },
    ],
    outcomes: [
      { id: "meaning_values", label: "Identifier mes valeurs et les choix qui les respectent.", weights: { meaning: 2, self_knowledge: 1 } },
      { id: "meaning_direction", label: "Retrouver une direction qui donne du sens à mes efforts.", weights: { meaning: 2, achievement: 1 } },
      { id: "meaning_choices", label: "Faire plus de place à ce qui me nourrit au quotidien.", weights: { meaning: 2, wellbeing: 1 } },
    ],
  },
  {
    needId: "communication",
    blockers: [
      { id: "communication_structure", label: "Mes idées sont claires pour moi mais difficiles à expliquer.", weights: { communication: 2, confidence: 1 }, outcomeIds: ["communication_structure", "communication_ease"] },
      { id: "communication_judgment", label: "Le regard des autres me fait perdre mes moyens.", weights: { communication: 2, confidence: 1 }, outcomeIds: ["communication_ease", "communication_influence"] },
      { id: "communication_attention", label: "J’ai du mal à maintenir l’attention de mon interlocuteur.", weights: { communication: 2, charisma: 1 }, outcomeIds: ["communication_structure", "communication_influence"] },
    ],
    contexts: [
      { id: "communication_group", label: "Quand je parle devant un groupe ou une assemblée.", weights: { communication: 1, confidence: 1 }, outcomeIds: ["communication_structure", "communication_ease"] },
      { id: "communication_meeting", label: "En réunion, en entretien ou pour défendre une idée.", weights: { communication: 1, achievement: 1 }, outcomeIds: ["communication_structure", "communication_influence"] },
      { id: "communication_conversation", label: "Dans une conversation ou une discussion importante.", weights: { communication: 1, relationships: 1 }, outcomeIds: ["communication_ease", "communication_influence"] },
    ],
    outcomes: [
      { id: "communication_structure", label: "Organiser mes idées pour être plus clair et plus concis.", weights: { communication: 2, productivity: 1 } },
      { id: "communication_ease", label: "Prendre la parole avec plus de calme et d’assurance.", weights: { communication: 2, confidence: 1 } },
      { id: "communication_influence", label: "Faire comprendre et retenir le message essentiel.", weights: { communication: 2, charisma: 1 } },
    ],
  },
  {
    needId: "charisma",
    blockers: [
      { id: "charisma_presence", label: "Je ne me sens pas vraiment présent ou à l’aise en société.", weights: { charisma: 2, confidence: 1 }, outcomeIds: ["charisma_presence", "charisma_connection"] },
      { id: "charisma_connection", label: "J’ai du mal à créer un lien naturel avec les gens.", weights: { charisma: 2, relationships: 1 }, outcomeIds: ["charisma_connection", "charisma_confidence"] },
      { id: "charisma_impact", label: "Je voudrais laisser une impression plus claire et authentique.", weights: { charisma: 2, communication: 1 }, outcomeIds: ["charisma_presence", "charisma_confidence"] },
    ],
    contexts: [
      { id: "charisma_new", label: "Lors de nouvelles rencontres ou d’événements sociaux.", weights: { charisma: 1, confidence: 1 }, outcomeIds: ["charisma_presence", "charisma_connection"] },
      { id: "charisma_work", label: "Dans les échanges professionnels et les prises de contact.", weights: { charisma: 1, communication: 1 }, outcomeIds: ["charisma_connection", "charisma_confidence"] },
      { id: "charisma_group", label: "Dans un groupe où j’aimerais contribuer davantage.", weights: { charisma: 1, relationships: 1 }, outcomeIds: ["charisma_presence", "charisma_confidence"] },
    ],
    outcomes: [
      { id: "charisma_presence", label: "Développer une présence plus calme et naturelle.", weights: { charisma: 2, confidence: 1 } },
      { id: "charisma_connection", label: "Créer des échanges plus chaleureux et réciproques.", weights: { charisma: 2, relationships: 1 } },
      { id: "charisma_confidence", label: "Faire passer mes idées avec plus d’impact et d’authenticité.", weights: { charisma: 2, communication: 1 } },
    ],
  },
];

export const QUESTION_PROMPTS = [
  "Dans quel domaine veux-tu avancer ?",
  "Qu’est-ce qui te freine le plus ?",
  "Quand le ressens-tu le plus ?",
  "Quel changement veux-tu commencer ?",
] as const;

// The first screen groups the catalog into four paths. The visitor then
// chooses one of three specific needs before the remaining questions.
export const SMART_NEED_GROUPS: { id: string; label: string; description: string; needs: readonly NeedId[] }[] = [
  { id: "expression", label: "M’exprimer avec assurance", description: "Confiance, parole et présence", needs: ["confidence", "communication", "charisma"] },
  { id: "action", label: "Avancer dans mes projets", description: "Discipline, temps et objectifs", needs: ["discipline", "productivity", "achievement"] },
  { id: "relations", label: "Mieux gérer mes relations", description: "Émotions, relations et résilience", needs: ["emotional_intelligence", "relationships", "resilience"] },
  { id: "equilibre", label: "Me retrouver et m’équilibrer", description: "Connaissance de soi, bien-être et sens", needs: ["self_knowledge", "wellbeing", "meaning"] },
];

export const GUIDED_BLOCKER_QUESTIONS: Record<NeedId, string> = {
  self_knowledge: "Qu’est-ce qui t’empêche de mieux te connaître ?",
  confidence: "Qu’est-ce qui fait le plus douter de toi ?",
  resilience: "Qu’est-ce qui te fait perdre ton élan ?",
  discipline: "Qu’est-ce qui casse ton rythme ?",
  productivity: "Qu’est-ce qui te fait perdre du temps ?",
  emotional_intelligence: "Qu’est-ce qui est le plus difficile avec tes émotions ?",
  relationships: "Qu’est-ce qui complique tes relations ?",
  wellbeing: "Qu’est-ce qui pèse le plus sur ton équilibre ?",
  achievement: "Qu’est-ce qui freine tes projets ?",
  meaning: "Qu’est-ce qui te fait perdre ton sentiment de direction ?",
  communication: "Qu’est-ce qui te gêne quand tu prends la parole ?",
  charisma: "Qu’est-ce qui te freine dans les échanges ?",
};

export function getNeedConfig(needId: string) {
  return SMART_FUNNEL_CONFIG.find((item) => item.needId === needId) ?? null;
}

export function getNeedOptions() {
  return NEEDS.map(({ id, label }) => ({ id, label }));
}

export function getBlockerOptions(needId: string) {
  return getNeedConfig(needId)?.blockers ?? [];
}

export function getContextOptions(needId: string) {
  return getNeedConfig(needId)?.contexts ?? [];
}

export function getOutcomeOptions(
  needId: string,
  blockerId: string,
  contextId: string,
) {
  const config = getNeedConfig(needId);
  const blocker = config?.blockers.find((item) => item.id === blockerId);
  const context = config?.contexts.find((item) => item.id === contextId);
  if (!config || !blocker || !context) return [];
  const allowed = new Set(blocker.outcomeIds.filter((id) => context.outcomeIds.includes(id)));
  const conditioned = config.outcomes.filter((outcome) => allowed.has(outcome.id));
  if (conditioned.length >= 2) return conditioned;
  if (conditioned.length === 1 && conditioned[0]) {
    const firstId = conditioned[0].id;
    const alternatives = config.outcomes.filter((outcome) =>
      outcome.id !== firstId && context.outcomeIds.includes(outcome.id));
    return [...conditioned, ...alternatives];
  }
  // Keep every path answerable when two independent filters do not overlap.
  // Q3 remains the active filter in this rare case; Q2 still contributes to scoring.
  return config.outcomes.filter((outcome) => context.outcomeIds.includes(outcome.id));
}

export function getChoiceLabel(
  needId: string,
  question: "blocker" | "context" | "outcome",
  choiceId: string,
): string | null {
  const config = getNeedConfig(needId);
  if (!config) return null;
  if (question === "blocker") return config.blockers.find((item) => item.id === choiceId)?.label ?? null;
  if (question === "context") return config.contexts.find((item) => item.id === choiceId)?.label ?? null;
  return config.outcomes.find((item) => item.id === choiceId)?.label ?? null;
}

