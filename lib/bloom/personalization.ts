import type { DifficultyId, GoalId, SituationId } from "./questionnaire";

export interface EmpatheticMessage {
  heading: string;
  subtitle: string;
  difficultyMirror: string;
  situationEcho: string;
  bloomCore: string;
  goalOpening: string;
}

type DifficultyFamily =
  | "judgment_fear"
  | "expression_block"
  | "impact_influence"
  | "other_only";

const DIFFICULTY_MIRRORS: Record<DifficultyFamily, string> = {
  judgment_fear:
    "Quand la crainte du jugement s’installe, l’esprit se retient avant même le premier mot.",
  expression_block:
    "Savoir ce que l’on veut dire intérieurement mais sentir ses mots bloquer crée une vraie frustration.",
  impact_influence:
    "Avoir des idées justes sans réussir à capter l’écoute laisse souvent un goût d’inachevé.",
  other_only:
    "Chaque blocage a sa propre histoire, même lorsqu’il ne rentre pas dans une case toute faite.",
};

type SituationCategory =
  | "all_interactions"
  | "high_stakes"
  | "defend_opinion"
  | "relational";

const SITUATION_ECHOS: Record<SituationCategory, string> = {
  all_interactions:
    "Lorsqu’elle s’invite dans presque tous tes échanges, cette retenue demande une énergie constante.",
  high_stakes:
    "Devant un groupe, en réunion ou en entretien, la pression devient tout de suite plus visible.",
  defend_opinion:
    "Devoir affirmer ton point de vue face aux autres devient alors un véritable effort.",
  relational:
    "Face à quelqu’un qui t’impressionne ou dans le cercle quotidien, cette réserve freine tes élans.",
};

const GOAL_OPENINGS: Record<GoalId, string> = {
  speak_with_assurance:
    "La vidéo suivante t’explique comment parler avec calme, sans craindre le regard extérieur.",
  express_clearly:
    "La vidéo suivante montre pourquoi les mots bloquent sous pression et comment retrouver de la clarté.",
  captivate_attention:
    "La vidéo suivante révèle ce qui change l’écoute de tes interlocuteurs dès les premières secondes.",
  defend_and_convince:
    "La vidéo suivante t’aide à poser tes idées avec justesse pour te faire entendre sans forcer.",
  ease_with_others:
    "La vidéo suivante pose les bases d’échanges plus naturels et fluides avec les autres.",
  solid_confidence:
    "La vidéo suivante pose les premiers repères pour bâtir une confiance qui dure.",
};

function resolveDifficultyFamily(
  difficulties: readonly DifficultyId[],
): DifficultyFamily {
  const hasJudgment =
    difficulties.includes("fear_judgment") ||
    difficulties.includes("fear_ridicule");
  const hasExpression =
    difficulties.includes("lose_composure") ||
    difficulties.includes("find_words") ||
    difficulties.includes("lack_assurance");
  const hasImpact =
    difficulties.includes("hold_attention") ||
    difficulties.includes("defend_ideas");

  if (hasJudgment) return "judgment_fear";
  if (hasExpression) return "expression_block";
  if (hasImpact) return "impact_influence";
  return "other_only";
}

function resolveSituationCategory(
  situations: readonly SituationId[],
): SituationCategory {
  if (situations.includes("all_interactions")) return "all_interactions";
  if (
    situations.includes("public_speaking") ||
    situations.includes("interview_meeting")
  ) {
    return "high_stakes";
  }
  if (situations.includes("defend_opinion")) return "defend_opinion";
  return "relational";
}

/**
 * Builds a concise, modular empathetic message based on questionnaire selections.
 * Never outputs a psychological diagnosis or echoes free-form personal text.
 */
export function buildEmpatheticMessage(params: {
  firstName: string;
  difficulties: readonly DifficultyId[];
  situations: readonly SituationId[];
  primaryGoal: GoalId;
}): EmpatheticMessage {
  const safeName = params.firstName.trim();
  const difficultyFamily = resolveDifficultyFamily(params.difficulties);
  const situationCategory = resolveSituationCategory(params.situations);

  return {
    heading: `Merci pour ta confiance, ${safeName}.`,
    subtitle: "Nous comprenons mieux ce que tu traverses.",
    difficultyMirror: DIFFICULTY_MIRRORS[difficultyFamily],
    situationEcho: SITUATION_ECHOS[situationCategory],
    bloomCore:
      "Mais ces difficultés ne définissent pas qui tu es. La confiance et l’expression de soi s’apprennent avec les bons repères.",
    goalOpening: GOAL_OPENINGS[params.primaryGoal],
  };
}
