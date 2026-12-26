export interface ProductSalesCopy {
  framing: string;
  benefits: readonly string[];
  complementaryNeed: string;
  projection: string;
}

/** Carefully scoped sales language for the twelve exact products in the catalog. */
export const PRIMARY_SALES_COPY: Record<string, ProductSalesCopy> = {
  prd_kiiv88rp: {
    framing: "Un support de réflexion pour faire le point sur la direction que prennent tes choix et la place accordée à ce qui compte pour toi.",
    benefits: ["Questionner tes priorités du moment", "Mettre en regard tes choix et tes aspirations", "Avancer vers des décisions plus conscientes"],
    complementaryNeed: "Clarifier ses repères peut aussi aider à choisir une direction et des actions cohérentes.",
    projection: "Tu pourrais t’appuyer sur des repères plus clairs pour choisir ce que tu veux nourrir ensuite.",
  },
  prd_blh5yjvs: {
    framing: "Un support pour donner une forme plus concrète à tes ambitions et réfléchir aux étapes qui peuvent les faire avancer.",
    benefits: ["Transformer un objectif en étapes lisibles", "Repérer ce qui mérite ton attention", "Construire une progression que tu peux ajuster"],
    complementaryNeed: "La réussite se construit aussi dans la façon de protéger son temps et de garder un rythme tenable.",
    projection: "Tu pourrais tracer des étapes assez concrètes pour faire avancer un projet qui compte.",
  },
  prd_gmy2xm4v: {
    framing: "Une ressource pour replacer le soin de soi dans les choix ordinaires, les limites que tu poses et l’équilibre que tu recherches.",
    benefits: ["Observer tes besoins de récupération", "Réfléchir aux limites utiles à ton équilibre", "Chercher des habitudes plus soutenables"],
    complementaryNeed: "Prendre soin de soi commence aussi par mieux comprendre ses propres repères.",
    projection: "Tu pourrais accorder une place plus réaliste au repos et aux limites dans ton quotidien.",
  },
  prd_xbq4d048: {
    framing: "Une lecture pour observer les comportements et les dynamiques qui se jouent dans les relations, avec plus de recul.",
    benefits: ["Prendre le temps d’observer une interaction", "Distinguer faits et interprétations", "Réfléchir à des échanges plus constructifs"],
    complementaryNeed: "Comprendre une relation peut aussi passer par la manière dont on y exprime ses idées et sa présence.",
    projection: "Tu pourrais lire avec plus de nuance les dynamiques qui façonnent tes échanges.",
  },
  prd_eyp8iae0: {
    framing: "Un support pour mieux repérer ce que tu ressens, mettre des mots dessus et réfléchir à la façon dont tu y réponds.",
    benefits: ["Mieux nommer les émotions ressenties", "Observer ce qui déclenche certaines réactions", "Créer un temps de recul avant de répondre"],
    complementaryNeed: "La compréhension de ses émotions et la lecture des relations se nourrissent l’une l’autre.",
    projection: "Tu pourrais mettre des mots sur ce que tu ressens avant de choisir comment répondre.",
  },
  prd_em0o0etu: {
    framing: "Une ressource pour regarder comment tu emploies ton temps, hiérarchiser tes priorités et faire de la place à ce qui compte.",
    benefits: ["Rendre tes priorités plus visibles", "Repérer les dispersions qui t’éloignent de tes projets", "Choisir un rythme réaliste"],
    complementaryNeed: "Des priorités claires prennent forme plus facilement quand elles s’appuient sur des habitudes régulières.",
    projection: "Tu pourrais donner plus de place aux priorités que tu veux vraiment porter.",
  },
  prd_mjgnoduw: {
    framing: "Un support pour examiner la discipline au quotidien : les habitudes, les engagements et les gestes répétés qui aident à avancer.",
    benefits: ["Faire le point sur tes habitudes actuelles", "Rendre un engagement plus concret", "Trouver une cadence que tu peux tenir"],
    complementaryNeed: "La constance s’entretient aussi dans les périodes où l’élan baisse ou qu’un obstacle apparaît.",
    projection: "Tu pourrais installer des gestes répétés qui soutiennent ta progression dans le temps.",
  },
  prd_k7csju40: {
    framing: "Une lecture pour réfléchir à la persévérance, aux revers et à la manière de retrouver un mouvement après une difficulté.",
    benefits: ["Regarder un obstacle avec plus de recul", "Identifier ce qui peut t’aider à repartir", "Faire une place aux progrès qui prennent du temps"],
    complementaryNeed: "La force mentale se relie aussi aux choix concrets et aux habitudes qui soutiennent la durée.",
    projection: "Tu pourrais garder un point d’appui quand une difficulté ralentit ton élan.",
  },
  prd_54p6et1s: {
    framing: "Une ressource pour questionner la confiance, le regard porté sur soi et la façon de prendre sa place dans les situations importantes.",
    benefits: ["Repérer les situations qui fragilisent ton assurance", "Explorer des façons de te faire confiance", "Réfléchir à une expression de soi plus libre"],
    complementaryNeed: "La confiance intérieure peut se prolonger dans la qualité de présence et les relations avec les autres.",
    projection: "Tu pourrais prendre ta place avec plus d’assurance, tout en restant fidèle à ta manière d’être.",
  },
  prd_02fasuix: {
    framing: "Un support pour mieux observer tes besoins, tes valeurs et les habitudes de pensée qui orientent certains choix.",
    benefits: ["Faire émerger tes repères personnels", "Observer des schémas qui reviennent", "Relier tes choix à ce qui compte pour toi"],
    complementaryNeed: "Mieux se connaître peut ouvrir une réflexion sur la direction à donner à ses projets.",
    projection: "Tu pourrais relier tes choix à ce que tu reconnais comme important pour toi.",
  },
  prd_xliy797i: {
    framing: "Une ressource pour explorer la présence, l’aisance dans les échanges et la façon de créer un lien plus naturel.",
    benefits: ["Observer ta manière d’entrer en relation", "Travailler une présence plus assurée", "Réfléchir à des échanges plus sincères"],
    complementaryNeed: "La présence relationnelle peut être approfondie par une meilleure compréhension des comportements et des émotions.",
    projection: "Tu pourrais créer des échanges plus naturels et une présence qui te ressemble.",
  },
  prd_vqzd2xnd: {
    framing: "Un guide pour travailler la prise de parole, la clarté des idées et la manière de les partager dans les situations qui comptent.",
    benefits: ["Organiser tes idées avant de parler", "Donner une structure à ton message", "T’entraîner à prendre la parole avec plus d’aisance"],
    complementaryNeed: "La clarté du message et la présence dans la relation sont deux dimensions distinctes de la communication.",
    projection: "Tu pourrais donner à tes idées une structure claire et une voix plus assurée.",
  },
};
