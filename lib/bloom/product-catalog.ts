export const NEEDS = [
  { id: "self_knowledge", label: "Connaissance de soi", productId: "prd_02fasuix" },
  { id: "confidence", label: "Confiance en soi", productId: "prd_54p6et1s" },
  { id: "resilience", label: "Force mentale et résilience", productId: "prd_k7csju40" },
  { id: "discipline", label: "Discipline et habitudes", productId: "prd_mjgnoduw" },
  { id: "productivity", label: "Gestion du temps et productivité", productId: "prd_em0o0etu" },
  { id: "emotional_intelligence", label: "Intelligence émotionnelle", productId: "prd_eyp8iae0" },
  { id: "relationships", label: "Psychologie humaine et relations", productId: "prd_xbq4d048" },
  { id: "wellbeing", label: "Bien-être et équilibre personnel", productId: "prd_gmy2xm4v" },
  { id: "achievement", label: "Réussite et accomplissement", productId: "prd_blh5yjvs" },
  { id: "meaning", label: "Sens et épanouissement", productId: "prd_kiiv88rp" },
  { id: "communication", label: "Communication et prise de parole", productId: "prd_vqzd2xnd" },
  { id: "charisma", label: "Charisme et influence sociale", productId: "prd_xliy797i" },
] as const;

export type NeedId = (typeof NEEDS)[number]["id"];

export interface ProductCatalogEntry {
  id: string;
  needId: NeedId;
  domains: string[];
  problems: string[];
  needs: string[];
  goals: string[];
  complementaryProductIds: string[];
}

// Les noms officiels, la disponibilité et les prix viennent de Chariow.
// Cette couche locale contient uniquement la taxonomie éditoriale du parcours.
export const PRODUCT_CATALOG: ProductCatalogEntry[] = [
  { id: "prd_02fasuix", needId: "self_knowledge", domains: ["Connaissance de soi", "valeurs personnelles", "schémas de pensée"], problems: ["Difficulté à repérer ses propres besoins", "Répétition de choix sans comprendre ce qui les motive"], needs: ["Clarté intérieure", "observation de soi"], goals: ["Mieux se connaître", "Faire des choix plus cohérents avec soi"], complementaryProductIds: ["prd_blh5yjvs", "prd_eyp8iae0", "prd_kiiv88rp"] },
  { id: "prd_54p6et1s", needId: "confidence", domains: ["confiance en soi", "affirmation de soi", "courage"], problems: ["Peur du jugement", "Doutes sur ses capacités", "Difficulté à prendre sa place"], needs: ["Confiance en soi", "permission d’agir"], goals: ["S’exprimer plus librement", "Oser passer à l’action malgré ses doutes"], complementaryProductIds: ["prd_xliy797i", "prd_k7csju40", "prd_eyp8iae0"] },
  { id: "prd_k7csju40", needId: "resilience", domains: ["résilience", "force mentale", "reprise après un revers"], problems: ["Découragement après une difficulté", "Pensées qui tournent en boucle", "Difficulté à reprendre après une interruption"], needs: ["Persévérance", "récupération émotionnelle"], goals: ["Prendre du recul face aux difficultés", "Reprendre une action après un revers"], complementaryProductIds: ["prd_mjgnoduw", "prd_54p6et1s", "prd_em0o0etu"] },
  { id: "prd_mjgnoduw", needId: "discipline", domains: ["discipline", "habitudes", "régularité"], problems: ["Tendance à remettre les tâches à plus tard", "Routines irrégulières", "Difficulté à tenir ses engagements"], needs: ["Structure", "habitudes fiables"], goals: ["Transformer ses intentions en actions répétables", "Gagner en constance"], complementaryProductIds: ["prd_k7csju40", "prd_em0o0etu", "prd_blh5yjvs"] },
  { id: "prd_em0o0etu", needId: "productivity", domains: ["gestion du temps", "priorités", "concentration"], problems: ["Attention dispersée", "Surcharge", "Priorités difficiles à clarifier"], needs: ["Vision claire de son temps", "effort concentré"], goals: ["Choisir les tâches qui comptent", "Protéger du temps pour les projets importants"], complementaryProductIds: ["prd_mjgnoduw", "prd_blh5yjvs", "prd_gmy2xm4v"] },
  { id: "prd_eyp8iae0", needId: "emotional_intelligence", domains: ["compréhension des émotions", "régulation émotionnelle", "empathie"], problems: ["Émotions parfois difficiles à contenir", "Difficulté à nommer ce que l’on ressent", "Réactions vives dans les échanges"], needs: ["Compréhension de soi", "régulation émotionnelle"], goals: ["Choisir sa réponse avec plus de recul", "Comprendre les signaux de ses émotions"], complementaryProductIds: ["prd_xbq4d048", "prd_02fasuix", "prd_gmy2xm4v"] },
  { id: "prd_xbq4d048", needId: "relationships", domains: ["comportements humains", "communication", "relations"], problems: ["Difficulté à interpréter certains échanges", "Tensions relationnelles récurrentes", "Difficulté à comprendre le point de vue des autres"], needs: ["Recul sur les relations", "échanges plus clairs"], goals: ["Comprendre les dynamiques relationnelles", "Construire des relations plus constructives"], complementaryProductIds: ["prd_xliy797i", "prd_eyp8iae0", "prd_54p6et1s"] },
  { id: "prd_gmy2xm4v", needId: "wellbeing", domains: ["soin de soi", "équilibre", "limites personnelles"], problems: ["Récupération souvent négligée", "Trop d’engagements", "Difficulté à protéger ses besoins"], needs: ["Repos", "équilibre", "limites"], goals: ["Faire une place à la récupération", "Installer des habitudes soutenables"], complementaryProductIds: ["prd_02fasuix", "prd_em0o0etu", "prd_kiiv88rp"] },
  { id: "prd_blh5yjvs", needId: "achievement", domains: ["réussite", "planification", "progression"], problems: ["Prochaines étapes difficiles à définir", "Ambition sans plan concret", "Difficulté à mener ses projets à terme"], needs: ["Direction", "élan"], goals: ["Transformer une ambition en étapes", "Mener à bien un projet important"], complementaryProductIds: ["prd_em0o0etu", "prd_mjgnoduw", "prd_02fasuix"] },
  { id: "prd_kiiv88rp", needId: "meaning", domains: ["sens", "valeurs personnelles", "épanouissement"], problems: ["Impression que ses choix quotidiens ne lui ressemblent plus", "Priorités difficiles à clarifier", "Recherche d’une direction"], needs: ["Cohérence personnelle", "sens"], goals: ["Clarifier ce qui compte vraiment", "Faire des choix plus porteurs de sens"], complementaryProductIds: ["prd_02fasuix", "prd_blh5yjvs", "prd_gmy2xm4v"] },
  { id: "prd_vqzd2xnd", needId: "communication", domains: ["prise de parole", "expression claire", "transmission des idées"], problems: ["Difficulté à structurer un message", "Peur de prendre la parole", "Idées difficiles à faire comprendre"], needs: ["Clarté", "aisance à l’oral"], goals: ["Présenter ses idées avec une structure claire", "Prendre la parole plus sereinement"], complementaryProductIds: ["prd_xliy797i", "prd_54p6et1s", "prd_xbq4d048"] },
  { id: "prd_xliy797i", needId: "charisma", domains: ["présence", "aisance sociale", "influence relationnelle"], problems: ["Malaise dans certaines situations sociales", "Difficulté à créer un lien", "Envie de laisser une impression plus marquante"], needs: ["Présence", "aisance relationnelle"], goals: ["Créer des échanges plus naturels", "Développer une présence assurée"], complementaryProductIds: ["prd_xbq4d048", "prd_eyp8iae0", "prd_54p6et1s"] },
];

export const PERSONALIZED_OFFER_BUTTON_LABELS: Record<NeedId, string> = {
  self_knowledge: "Je veux mieux me connaître",
  confidence: "Je veux gagner en confiance",
  resilience: "Je veux devenir plus fort mentalement",
  discipline: "Je veux gagner en constance",
  productivity: "Je veux mieux maîtriser mon temps",
  emotional_intelligence: "Je veux mieux comprendre mes émotions",
  relationships: "Je veux mieux comprendre les autres",
  wellbeing: "Je veux retrouver mon équilibre",
  achievement: "Je veux avancer vers mes objectifs",
  meaning: "Je veux donner plus de sens à ma vie",
  communication: "Je veux mieux m’exprimer",
  charisma: "Je veux développer mon charisme",
};

export function getPersonalizedOfferButtonLabel(needId: NeedId) {
  return PERSONALIZED_OFFER_BUTTON_LABELS[needId];
}

export const PRIMARY_OFFER_BUTTON_LABELS = PERSONALIZED_OFFER_BUTTON_LABELS;
export const getPrimaryOfferButtonLabel = getPersonalizedOfferButtonLabel;

export function getNeed(needId: string) {
  return NEEDS.find((need) => need.id === needId) ?? null;
}

export function getCatalogProduct(productId: string) {
  return PRODUCT_CATALOG.find((product) => product.id === productId) ?? null;
}

export function getProductForNeed(needId: NeedId) {
  const need = getNeed(needId);
  return need ? getCatalogProduct(need.productId) : null;
}
