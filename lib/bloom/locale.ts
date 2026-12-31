import type { NeedId } from "./product-catalog";

export type Locale = "fr" | "en";

export function localeFromCountry(country: string | null): Locale | null {
  if (!country) return null;
  const code = country.toUpperCase();
  // Multilingual countries use the browser's preferred language.
  if (["BE", "CH", "CA", "LU", "CM", "ZA"].includes(code)) return null;
  if (["FR", "MC", "SN", "CI", "BJ", "TG", "ML", "NE", "BF", "GN", "GA", "CG", "CD", "MG", "HT"].includes(code)) return "fr";
  if (["GB", "US", "AU", "NZ", "IE", "GH", "NG", "KE", "UG", "ZA", "IN", "PH", "JM", "SG", "TZ", "ZM", "ZW"].includes(code)) return "en";
  return null;
}

export function localeFromLanguages(languages: readonly string[]): Locale {
  for (const language of languages) {
    const code = language.toLowerCase().split("-")[0];
    if (code === "fr" || code === "en") return code;
  }
  return "en";
}

export const EN_NEED_LABELS: Record<NeedId, string> = {
  self_knowledge: "Self-awareness", confidence: "Self-confidence",
  resilience: "Mental strength and resilience", discipline: "Discipline and habits",
  productivity: "Time management and productivity", emotional_intelligence: "Emotional intelligence",
  relationships: "Relationships and understanding others", wellbeing: "Wellbeing and balance",
  achievement: "Achievement and goals", meaning: "Purpose and fulfillment",
  communication: "Communication and public speaking", charisma: "Charisma and social presence",
};

export const EN_QUESTIONS: Record<NeedId, string> = {
  self_knowledge: "What makes it hard to understand yourself?",
  confidence: "What makes you doubt yourself most?",
  resilience: "What tends to knock you off course?",
  discipline: "What disrupts your routine?",
  productivity: "What takes up too much of your time?",
  emotional_intelligence: "What is hardest about managing your emotions?",
  relationships: "What makes your relationships difficult?",
  wellbeing: "What is weighing on your wellbeing?",
  achievement: "What is holding your projects back?",
  meaning: "What makes you feel less direction in life?",
  communication: "What gets in the way when you speak?",
  charisma: "What holds you back in conversations?",
};

// Translations follow the option order in SMART_FUNNEL_CONFIG.
export const EN_CHOICES: Record<NeedId, { blockers: string[]; contexts: string[]; outcomes: string[] }> = {
  self_knowledge: {
    blockers: ["I am unsure what I need.", "Other people's expectations take up too much space.", "I repeat choices or reactions I do not understand."],
    contexts: ["In career choices or projects.", "In relationships and setting boundaries.", "When I have time alone to reflect."],
    outcomes: ["Clarify what really matters to me.", "Understand my reactions and habits.", "Make choices that fit my needs."],
  },
  confidence: {
    blockers: ["Fear of judgment stops me from trying.", "I compare myself to others and underestimate my skills.", "I struggle to express my ideas or boundaries."],
    contexts: ["At work, in studies or on an important project.", "In social settings or new encounters.", "When making a choice or taking initiative."],
    outcomes: ["Trust my judgment more.", "Express myself clearly and confidently.", "Take action even when I feel doubtful."],
  },
  resilience: {
    blockers: ["A setback or surprise makes me lose momentum.", "I get stuck in negative thoughts.", "Pressure wears me down and I give up."],
    contexts: ["When a project moves slower than expected.", "During change or uncertainty.", "After a conflict, criticism or disappointment."],
    outcomes: ["Put difficulties into perspective.", "Find my footing sooner after a setback.", "Keep going at a sustainable pace."],
  },
  discipline: {
    blockers: ["I put off things I want to start.", "I start strong, then lose momentum.", "Distractions get in the way of my priorities."],
    contexts: ["In my daily routines.", "When working on a long-term project.", "When working or studying around distractions."],
    outcomes: ["Start with a simple, concrete action.", "Build a realistic routine I can repeat.", "Protect my focus and keep commitments.", "Stay consistent even when motivation is low."],
  },
  productivity: {
    blockers: ["I have too much to do and do not know where to start.", "I jump between tasks without making progress.", "Other people's urgency controls my time."],
    contexts: ["During work or study days.", "When balancing responsibilities and personal time.", "When several important projects overlap."],
    outcomes: ["Choose the tasks that matter most.", "Protect time for focused work.", "Make room in my schedule and reduce overload."],
  },
  emotional_intelligence: {
    blockers: ["My emotions get too intense to think clearly.", "I feel something I cannot name.", "I react too quickly and regret it."],
    contexts: ["During a disagreement or tense conversation.", "When fatigue or pressure builds up.", "When an emotion affects an important decision."],
    outcomes: ["Recognize and name what I feel.", "Pause between feeling and reacting.", "Understand what my emotions signal and choose my response."],
  },
  relationships: {
    blockers: ["I struggle to interpret other people's reactions.", "The same tensions keep returning.", "I find it hard to build trust."],
    contexts: ["With family or people close to me.", "With colleagues, partners or clients.", "In new encounters or groups."],
    outcomes: ["Understand other perspectives and social cues.", "Handle disagreements with clarity and listening.", "Build reciprocal relationships and set boundaries."],
  },
  wellbeing: {
    blockers: ["I often feel exhausted or overloaded.", "I care for others but forget my own needs.", "My responsibilities leave little room for rest or pleasure."],
    contexts: ["In my everyday routine.", "When others' needs come before mine.", "When balancing work, obligations and rest."],
    outcomes: ["Notice my needs before reaching overload.", "Make regular recovery part of my day.", "Set boundaries that protect my energy."],
  },
  achievement: {
    blockers: ["I want to move forward but my goal is unclear.", "I struggle to turn ideas into steps.", "I find it hard to finish what I start."],
    contexts: ["In my career or studies.", "In a personal project that matters to me.", "When several ambitions compete for attention."],
    outcomes: ["Choose a direction and a measurable goal.", "Break my ambition into achievable steps.", "Finish an important project."],
  },
  meaning: {
    blockers: ["I feel like I am on autopilot.", "I pursue goals that no longer feel like mine.", "Success does not feel as fulfilling as I expected."],
    contexts: ["In my work, studies or contribution.", "When deciding what comes next in life.", "In busy days that feel unfulfilling."],
    outcomes: ["Identify my values and choices that reflect them.", "Find a direction that gives my efforts meaning.", "Make more room for what fulfills me."],
  },
  communication: {
    blockers: ["My ideas are clear to me but hard to explain.", "Other people's judgment makes me lose my train of thought.", "I struggle to keep someone's attention."],
    contexts: ["When speaking to a group.", "In a meeting, interview or when defending an idea.", "In an important conversation."],
    outcomes: ["Organize my ideas clearly and concisely.", "Speak with more calm and confidence.", "Make my key message clear and memorable."],
  },
  charisma: {
    blockers: ["I do not feel fully present or at ease socially.", "I struggle to connect naturally with people.", "I want to make a clearer, authentic impression."],
    contexts: ["At new meetings or social events.", "In professional conversations and introductions.", "In a group where I want to contribute more."],
    outcomes: ["Develop a calmer, natural presence.", "Create warmer, more reciprocal exchanges.", "Express my ideas with impact and authenticity."],
  },
};

export const EN_TEXT: Record<string, string> = {
  "Dans quel domaine veux-tu avancer ?": "Where would you like to grow?",
  "Que veux-tu améliorer en priorité ?": "What would you like to improve first?",
  "Qu’est-ce qui te freine le plus ?": "What holds you back most?",
  "Quand le ressens-tu le plus ?": "When do you feel it most?",
  "Quel changement veux-tu commencer ?": "What would you like to work on first?",
  "Question": "Question", "sur": "of",
  "Choisis un domaine. Nous préciserons ton objectif ensuite.": "Choose an area. We will narrow down your goal next.",
  "Choisis la proposition qui te ressemble le plus.": "Choose the option that feels closest to you.",
  "Choisis la difficulté qui revient le plus souvent.": "Choose the difficulty you experience most often.",
  "Pense à une situation récente et choisis celle qui s’en rapproche.": "Think of a recent situation and choose the closest match.",
  "Choisis le premier résultat que tu aimerais travailler.": "Choose the first outcome you would like to work toward.",
  "M’exprimer avec assurance": "Express myself with confidence",
  "Confiance, parole et présence": "Confidence, speaking and presence",
  "Avancer dans mes projets": "Move my projects forward",
  "Discipline, temps et objectifs": "Habits, time and goals",
  "Mieux gérer mes relations": "Improve my relationships",
  "Émotions, relations et résilience": "Emotions, relationships and resilience",
  "Me retrouver et m’équilibrer": "Find my balance",
  "Connaissance de soi, bien-être et sens": "Self-awareness, wellbeing and purpose",
  "Changer de domaine": "Change area",
  "Ton objectif": "Your goal", "Ta difficulté": "Your difficulty",
  "Retour": "Back", "Préciser ma difficulté": "Clarify my difficulty",
  "Choisir une situation": "Choose a situation", "Définir mon objectif": "Set my goal",
  "Enregistre ton parcours": "Save your results", "Pour retrouver ta recommandation.": "So you can return to your recommendation.",
  "Prénom": "First name", "Ton prénom": "Your first name", "Email": "Email",
  "J’accepte de recevoir par email des conseils et propositions de Bloom. (Facultatif.)": "I agree to receive tips and offers from Bloom by email. (Optional.)",
  "Tes réponses restent confidentielles.": "Your answers remain confidential.",
  "Confidentialité et droits": "Privacy and your rights",
  "Voir mon parcours": "See my results", "Enregistrement…": "Saving…", "Réessayer": "Try again",
  "Retour à ton analyse": "Back to your analysis", "Recommencer": "Start over",
  "Reprendre le parcours": "Resume the journey", "Découvrir la suite": "Discover the next step",
  "Explorer les conseils et exercices": "Explore tips and exercises",
  "Voir les options de paiement": "See payment options", "Voir les options de commande": "See order options",
  "Découvrir la ressource complémentaire": "Explore the complementary resource",
  "Découvrir la prochaine étape": "Explore the next step",
  "Voir la commande test": "View test order",
  "Je veux devenir plus fort mentalement": "I want to build mental strength",
  "Je veux gagner en confiance": "I want to build confidence",
  "Je veux mieux me connaître": "I want to understand myself better",
  "Je veux gagner en constance": "I want to become more consistent",
  "Je veux mieux maîtriser mon temps": "I want to manage my time better",
  "Je veux mieux comprendre mes émotions": "I want to understand my emotions",
  "Je veux mieux comprendre les autres": "I want to understand others better",
  "Je veux retrouver mon équilibre": "I want to regain my balance",
  "Je veux avancer vers mes objectifs": "I want to work toward my goals",
  "Je veux donner plus de sens à ma vie": "I want to find more purpose",
  "Je veux mieux m’exprimer": "I want to express myself better",
  "Je veux développer mon charisme": "I want to build my charisma",
  "Qu’est-ce qui t’empêche de mieux te connaître ?": "What makes it hard to understand yourself?",
  "Qu’est-ce qui fait le plus douter de toi ?": "What makes you doubt yourself most?",
  "Qu’est-ce qui te fait perdre ton élan ?": "What tends to knock you off course?",
  "Qu’est-ce qui casse ton rythme ?": "What disrupts your routine?",
  "Qu’est-ce qui te fait perdre du temps ?": "What takes up too much of your time?",
  "Qu’est-ce qui est le plus difficile avec tes émotions ?": "What is hardest about managing your emotions?",
  "Qu’est-ce qui complique tes relations ?": "What makes your relationships difficult?",
  "Qu’est-ce qui pèse le plus sur ton équilibre ?": "What is weighing on your wellbeing?",
  "Qu’est-ce qui freine tes projets ?": "What is holding your projects back?",
  "Qu’est-ce qui te fait perdre ton sentiment de direction ?": "What makes you feel less direction in life?",
  "Qu’est-ce qui te gêne quand tu prends la parole ?": "What gets in the way when you speak?",
  "Qu’est-ce qui te freine dans les échanges ?": "What holds you back in conversations?",
};
