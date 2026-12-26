import { getNeedProductMapping } from "@/lib/bloom/need-product-mapping";
import { NEEDS, getCatalogProduct, getNeed, type NeedId } from "@/lib/bloom/product-catalog";
import { PRIMARY_SALES_COPY } from "@/lib/bloom/sales-copy";

export type UpsellPosition = 1 | 2 | 3 | 4;

export interface UpsellRule {
  primaryNeedId: NeedId;
  primaryProductId: string;
  primaryProductName: string;
  domain: string;
  productIds: readonly [string, string, string, string];
}

/**
 * The commercial sequence is the source of truth. Every entry is a Chariow
 * product ID, in the order in which it may be offered after the primary buy.
 */
export const UPSELL_PRODUCT_IDS_BY_NEED: Record<NeedId, readonly [string, string, string, string]> = {
  self_knowledge: ["prd_eyp8iae0", "prd_54p6et1s", "prd_mjgnoduw", "prd_blh5yjvs"],
  confidence: ["prd_xliy797i", "prd_vqzd2xnd", "prd_xbq4d048", "prd_eyp8iae0"],
  resilience: ["prd_mjgnoduw", "prd_eyp8iae0", "prd_54p6et1s", "prd_blh5yjvs"],
  discipline: ["prd_em0o0etu", "prd_k7csju40", "prd_blh5yjvs", "prd_gmy2xm4v"],
  productivity: ["prd_mjgnoduw", "prd_blh5yjvs", "prd_gmy2xm4v", "prd_kiiv88rp"],
  emotional_intelligence: ["prd_xbq4d048", "prd_02fasuix", "prd_54p6et1s", "prd_gmy2xm4v"],
  relationships: ["prd_eyp8iae0", "prd_xliy797i", "prd_vqzd2xnd", "prd_02fasuix"],
  wellbeing: ["prd_eyp8iae0", "prd_em0o0etu", "prd_mjgnoduw", "prd_kiiv88rp"],
  achievement: ["prd_mjgnoduw", "prd_em0o0etu", "prd_k7csju40", "prd_kiiv88rp"],
  meaning: ["prd_02fasuix", "prd_gmy2xm4v", "prd_blh5yjvs", "prd_mjgnoduw"],
  communication: ["prd_54p6et1s", "prd_xliy797i", "prd_xbq4d048", "prd_eyp8iae0"],
  charisma: ["prd_vqzd2xnd", "prd_xbq4d048", "prd_54p6et1s", "prd_eyp8iae0"],
};

export const UPSELL_RULES: readonly UpsellRule[] = NEEDS.map((need) => {
  const primary = getNeedProductMapping(need.id);
  const productIds = UPSELL_PRODUCT_IDS_BY_NEED[need.id];
  if (!primary || primary.productId !== need.productId || productIds.length !== 4) {
    throw new Error(`Matrice d’upsell incomplète pour ${need.id}.`);
  }
  if (productIds.some((id) => id === need.productId || !getCatalogProduct(id))) {
    throw new Error(`Produit invalide dans la matrice d’upsell pour ${need.id}.`);
  }
  if (new Set(productIds).size !== productIds.length) {
    throw new Error(`Produit répété dans la matrice d’upsell pour ${need.id}.`);
  }
  return {
    primaryNeedId: need.id,
    primaryProductId: need.productId,
    primaryProductName: primary.officialProductName,
    domain: need.label,
    productIds,
  };
});

export interface UpsellCandidate {
  productId: string;
  position: UpsellPosition;
}

export interface UpsellSelectionInput {
  primaryProductId: string;
  afterPosition: number;
  ownedProductIds?: readonly string[];
  alreadyProposedProductIds?: readonly string[];
  availableProductIds: readonly string[];
  rules?: readonly UpsellRule[];
}

/** Returns the first admissible item after the last completed sequence position. */
export function selectNextUpsell(input: UpsellSelectionInput): UpsellCandidate | null {
  const rule = (input.rules ?? UPSELL_RULES).find((item) => item.primaryProductId === input.primaryProductId);
  if (!rule) return null;

  const owned = new Set(input.ownedProductIds ?? []);
  const proposed = new Set(input.alreadyProposedProductIds ?? []);
  const available = new Set(input.availableProductIds);
  const startAt = Math.max(0, Math.min(4, Math.trunc(input.afterPosition)));

  for (let index = startAt; index < rule.productIds.length; index += 1) {
    const productId = rule.productIds[index];
    if (!productId) continue;
    if (
      productId !== input.primaryProductId
      && !owned.has(productId)
      && !proposed.has(productId)
      && available.has(productId)
      && getCatalogProduct(productId)
    ) {
      return { productId, position: (index + 1) as UpsellPosition };
    }
  }
  return null;
}

export interface PairSalesCopy {
  headline: string;
  rationale: string;
  distinction: string;
}

/** Specific editorial reasoning for each of the 48 pairs in the matrix. */
export const UPSELL_PAIR_COPY: Record<string, PairSalesCopy> = {
  "prd_02fasuix:prd_eyp8iae0": { headline: "Mieux te connaître, c’est aussi écouter ce que tu ressens.", rationale: "Tu as commencé par observer tes repères et tes façons de penser. Cette ressource ajoute un regard sur les émotions qui accompagnent tes choix et tes échanges.", distinction: "La connaissance de soi éclaire tes repères dans la durée; l’intelligence émotionnelle aide à nommer ce qui se passe dans une situation précise." },
  "prd_02fasuix:prd_54p6et1s": { headline: "Faire une place à ce que tu découvres de toi.", rationale: "Mieux comprendre tes valeurs peut t’aider à voir ce qui te ressemble. Travailler la confiance ouvre une autre étape : exprimer ces repères et prendre ta place dans les situations importantes.", distinction: "L’observation de soi porte sur tes repères; la confiance aborde la manière d’agir et de t’exprimer malgré le doute." },
  "prd_02fasuix:prd_mjgnoduw": { headline: "Relier la clarté intérieure à des gestes réguliers.", rationale: "Tu as choisi d’examiner ce qui oriente tes décisions. La discipline peut compléter cette réflexion en donnant une forme répétable aux actions qui comptent pour toi.", distinction: "Comprendre ses habitudes et les faire évoluer au quotidien sont deux travaux complémentaires, avec des rythmes différents." },
  "prd_02fasuix:prd_blh5yjvs": { headline: "Transformer une meilleure compréhension de toi en direction.", rationale: "Les repères que tu identifies peuvent servir de point de départ à tes projets. Cette ressource aborde la planification et les étapes nécessaires pour faire avancer une ambition.", distinction: "La connaissance de soi aide à clarifier ce qui compte; la réussite s’attache à organiser un projet autour d’un objectif." },

  "prd_54p6et1s:prd_xliy797i": { headline: "De l’assurance en toi à une présence qui se ressent.", rationale: "Tu viens de choisir de travailler ta confiance intérieure. Cette ressource prolonge ce chemin vers ta présence et la manière dont tu entres en relation avec les autres.", distinction: "La confiance concerne ton regard sur toi et ta capacité à agir; le charisme porte sur la présence et la qualité des interactions." },
  "prd_54p6et1s:prd_vqzd2xnd": { headline: "Donner une voix plus claire à ta confiance.", rationale: "Prendre ta place commence parfois par oser parler. Ce guide ajoute un travail distinct sur la structure des idées et la façon de les transmettre à l’oral.", distinction: "La confiance aide à oser; la prise de parole se concentre sur la préparation et la clarté du message." },
  "prd_54p6et1s:prd_xbq4d048": { headline: "Mieux te positionner tout en lisant mieux les échanges.", rationale: "Tu travailles la place que tu prends. Comprendre les comportements et les dynamiques relationnelles peut t’aider à aborder les interactions avec davantage de recul.", distinction: "L’affirmation de soi concerne ta propre expression; la psychologie humaine observe aussi les signaux et les points de vue des autres." },
  "prd_54p6et1s:prd_eyp8iae0": { headline: "Garder le lien avec toi-même quand les émotions montent.", rationale: "La confiance ne demande pas d’ignorer tes émotions. Cette ressource propose un angle complémentaire : mieux les repérer et réfléchir à la réponse que tu veux leur apporter.", distinction: "La confiance soutient l’action; l’intelligence émotionnelle met l’accent sur l’identification et la régulation des ressentis." },

  "prd_k7csju40:prd_mjgnoduw": { headline: "Faire de la persévérance une pratique du quotidien.", rationale: "Tu as choisi de réfléchir à la manière de rebondir après une difficulté. Des habitudes plus régulières peuvent fournir des repères concrets quand l’élan varie.", distinction: "La résilience concerne les revers et la reprise; la discipline traite la répétition des actions dans les périodes ordinaires." },
  "prd_k7csju40:prd_eyp8iae0": { headline: "Comprendre ce qui se passe en toi pendant les périodes exigeantes.", rationale: "Reprendre son élan après un revers peut demander du recul. Mieux nommer ses émotions constitue un autre angle pour observer ces moments sans réduire ton parcours à une seule réaction.", distinction: "La force mentale s’intéresse à la reprise après un obstacle; l’intelligence émotionnelle porte sur la lecture des ressentis." },
  "prd_k7csju40:prd_54p6et1s": { headline: "Repartir avec un point d’appui plus solide.", rationale: "Tu as choisi de travailler ta capacité à traverser les difficultés. La confiance complète cette démarche en portant l’attention sur l’image de soi et le passage à l’action malgré les doutes.", distinction: "La résilience accompagne la reprise après un revers; la confiance aide à prendre sa place dans les situations importantes." },
  "prd_k7csju40:prd_blh5yjvs": { headline: "Après un revers, remettre un projet en mouvement.", rationale: "La résilience aide à réfléchir à la façon de repartir. Cette ressource ajoute la dimension des objectifs et des étapes pour donner une direction à ce nouvel élan.", distinction: "La première ressource explore comment traverser un obstacle; la seconde se concentre sur l’organisation d’un projet." },

  "prd_mjgnoduw:prd_em0o0etu": { headline: "La régularité gagne à s’appuyer sur des priorités claires.", rationale: "Tu as choisi de renforcer tes habitudes. Mieux organiser ton temps peut t’aider à décider où placer tes efforts et à protéger les tâches qui comptent.", distinction: "La discipline porte sur la constance des gestes; la gestion du temps aide à choisir leur place dans ta journée." },
  "prd_mjgnoduw:prd_k7csju40": { headline: "Tenir le cap et savoir repartir après une pause.", rationale: "Construire une habitude demande de la régularité. La résilience complète ce travail en abordant les interruptions, les revers et la reprise de mouvement.", distinction: "La discipline s’attache à la répétition; la résilience à la façon de traverser les périodes qui la perturbent." },
  "prd_mjgnoduw:prd_blh5yjvs": { headline: "Donner un cap à tes habitudes.", rationale: "La constance peut soutenir une ambition lorsqu’elle s’inscrit dans un objectif lisible. Cette ressource t’invite à penser la direction et les étapes d’un projet.", distinction: "Les habitudes concernent la façon d’agir régulièrement; la réussite organise ces actions autour d’un objectif." },
  "prd_mjgnoduw:prd_gmy2xm4v": { headline: "Construire une discipline qui laisse une place à l’équilibre.", rationale: "Tu as choisi de travailler la régularité. Le soin de soi ajoute une réflexion sur les limites et les rythmes qui rendent les habitudes plus soutenables.", distinction: "La discipline vise la constance; le bien-être invite à considérer la récupération et les besoins personnels." },

  "prd_em0o0etu:prd_mjgnoduw": { headline: "Protéger tes priorités grâce à des habitudes fiables.", rationale: "Tu as commencé à regarder comment mieux employer ton temps. La discipline complète ce travail en abordant les gestes réguliers qui aident à garder une place pour ces priorités.", distinction: "La gestion du temps aide à choisir où va ton attention; la discipline concerne la constance avec laquelle tu y reviens." },
  "prd_em0o0etu:prd_blh5yjvs": { headline: "Faire de la place à un projet, puis décider où le mener.", rationale: "Clarifier ton temps peut libérer de l’espace pour une ambition. Cette ressource ajoute la définition d’un objectif et le découpage en étapes.", distinction: "La productivité porte sur tes priorités et ton temps; la réussite structure la progression d’un projet." },
  "prd_em0o0etu:prd_gmy2xm4v": { headline: "Mieux organiser tes priorités sans oublier ta récupération.", rationale: "Tu as choisi de donner plus de place à ce qui compte. La ressource sur le bien-être apporte un angle sur les limites et le repos nécessaires à un rythme soutenable.", distinction: "La gestion du temps répartit l’effort; le soin de soi aide à considérer ce que cet effort laisse à la récupération." },
  "prd_em0o0etu:prd_kiiv88rp": { headline: "Réserver du temps aux choses qui ont du sens pour toi.", rationale: "Mieux organiser tes journées est un premier axe. Clarifier ce qui compte vraiment peut t’aider à choisir les priorités auxquelles tu veux consacrer ce temps.", distinction: "La productivité examine l’usage du temps; la quête de sens interroge la direction et les valeurs derrière tes choix." },

  "prd_eyp8iae0:prd_xbq4d048": { headline: "Mieux lire tes émotions et ce qui se joue dans la relation.", rationale: "Tu as choisi de mieux comprendre tes ressentis. Cette ressource élargit l’observation aux comportements et aux dynamiques entre les personnes.", distinction: "L’intelligence émotionnelle part de ce que tu ressens; la psychologie humaine observe aussi les interactions et les points de vue." },
  "prd_eyp8iae0:prd_02fasuix": { headline: "Relier tes émotions à tes repères personnels.", rationale: "Nommer une émotion permet de mieux la situer. Revenir à tes valeurs et à tes habitudes de pensée ajoute une réflexion sur les repères qui orientent tes choix.", distinction: "La lecture émotionnelle se concentre sur les ressentis; la connaissance de soi explore plus largement les valeurs et les schémas personnels." },
  "prd_eyp8iae0:prd_54p6et1s": { headline: "Comprendre ce que tu ressens, puis oser agir en accord avec toi.", rationale: "La conscience de tes émotions peut éclairer tes réactions. La confiance complète ce regard en portant l’attention sur la manière de t’exprimer et de prendre ta place.", distinction: "L’intelligence émotionnelle aide à lire les ressentis; la confiance se concentre sur l’assurance et l’action." },
  "prd_eyp8iae0:prd_gmy2xm4v": { headline: "Faire de la place à tes émotions dans ton équilibre quotidien.", rationale: "Mieux repérer ce que tu ressens est une première dimension. Le soin de soi apporte un angle sur les limites, le repos et les habitudes qui soutiennent ton équilibre.", distinction: "La régulation émotionnelle concerne ta réponse aux ressentis; le bien-être considère aussi les besoins et le rythme de vie." },

  "prd_xbq4d048:prd_eyp8iae0": { headline: "Lire les autres sans perdre de vue ce que tu ressens.", rationale: "Tu as choisi de mieux comprendre les échanges. L’intelligence émotionnelle complète cette lecture en portant l’attention sur tes propres réactions et celles des autres.", distinction: "La psychologie humaine observe les dynamiques relationnelles; l’intelligence émotionnelle se concentre sur les signaux et les réponses émotionnelles." },
  "prd_xbq4d048:prd_xliy797i": { headline: "Comprendre les interactions et y prendre part avec présence.", rationale: "Observer les comportements est un premier pas pour prendre du recul. Le travail sur le charisme aborde ensuite la manière d’entrer en relation et de créer un échange plus naturel.", distinction: "La lecture des relations aide à comprendre une interaction; le charisme porte sur ta présence au sein de cette interaction." },
  "prd_xbq4d048:prd_vqzd2xnd": { headline: "Mieux comprendre les échanges et mieux faire passer tes idées.", rationale: "Tu as choisi d’observer les dynamiques relationnelles. Structurer ta parole constitue un autre levier pour rendre tes idées plus faciles à suivre dans ces échanges.", distinction: "La psychologie humaine observe les comportements; la prise de parole travaille la clarté et la transmission du message." },
  "prd_xbq4d048:prd_02fasuix": { headline: "Regarder les relations et les repères que tu y apportes.", rationale: "Comprendre les autres peut aussi inviter à observer tes propres besoins, valeurs et schémas de pensée dans la relation.", distinction: "La première ressource s’intéresse aux comportements d’autrui et aux interactions; la seconde revient à tes repères personnels." },

  "prd_gmy2xm4v:prd_eyp8iae0": { headline: "Écouter les émotions qui accompagnent ton équilibre.", rationale: "Tu as choisi de faire une place au soin de toi. Mieux repérer tes ressentis peut compléter cette démarche et t’aider à mieux nommer ce qui demande ton attention.", distinction: "Le bien-être porte sur les besoins, les limites et le repos; l’intelligence émotionnelle se concentre sur les ressentis et les réponses." },
  "prd_gmy2xm4v:prd_em0o0etu": { headline: "Organiser ton temps pour préserver une place à toi.", rationale: "Prendre soin de soi suppose parfois de regarder où part ton temps. Cette ressource aborde les priorités et la façon de réserver de l’espace à ce qui compte.", distinction: "Le bien-être examine tes besoins et tes limites; la gestion du temps porte sur l’organisation de l’attention et des tâches." },
  "prd_gmy2xm4v:prd_mjgnoduw": { headline: "Faire du soin de soi une habitude plus régulière.", rationale: "Tu as choisi de réfléchir à l’équilibre et aux limites. La discipline peut compléter ce travail en abordant les gestes répétés qui rendent une intention plus concrète.", distinction: "Le bien-être aide à identifier ce qui soutient ton équilibre; la discipline travaille la répétition des actions choisies." },
  "prd_gmy2xm4v:prd_kiiv88rp": { headline: "Relier ton équilibre à ce qui compte vraiment pour toi.", rationale: "Prendre soin de toi peut aussi t’amener à clarifier tes priorités. Cette ressource propose de réfléchir aux valeurs et à la direction que tu veux donner à tes choix.", distinction: "Le bien-être s’intéresse à tes besoins et à ton rythme; la quête de sens regarde la cohérence de tes choix avec tes valeurs." },

  "prd_blh5yjvs:prd_mjgnoduw": { headline: "Faire vivre ton projet dans les gestes du quotidien.", rationale: "Tu as choisi de donner une direction à un objectif. Des habitudes plus régulières peuvent aider à réfléchir à la manière de revenir concrètement sur ce projet.", distinction: "La réussite structure une ambition et ses étapes; la discipline porte sur la constance des actions." },
  "prd_blh5yjvs:prd_em0o0etu": { headline: "Donner à tes projets une place réelle dans ton agenda.", rationale: "Définir un objectif clarifie la direction. Mieux gérer ton temps ajoute une réflexion sur les priorités et l’espace à réserver à sa progression.", distinction: "La réussite concerne la planification du projet; la productivité examine la répartition de ton temps et de ton attention." },
  "prd_blh5yjvs:prd_k7csju40": { headline: "Garder un point d’appui quand un projet rencontre un obstacle.", rationale: "Tu as choisi de faire avancer une ambition. La résilience ajoute une réflexion sur les revers et la façon de reprendre son élan lorsque le chemin se complique.", distinction: "La planification donne un cap au projet; la résilience s’intéresse à la manière de traverser les difficultés rencontrées." },
  "prd_blh5yjvs:prd_kiiv88rp": { headline: "Vérifier que tes objectifs avancent vers ce qui compte.", rationale: "Organiser un projet aide à le rendre plus lisible. Clarifier tes valeurs apporte un autre repère pour réfléchir à la direction que tu veux lui donner.", distinction: "La réussite organise l’avancement; le sens interroge les raisons et les priorités derrière cet avancement." },

  "prd_kiiv88rp:prd_02fasuix": { headline: "Approfondir les repères qui donnent du sens à tes choix.", rationale: "Tu as commencé par réfléchir à la direction que tu souhaites prendre. Observer plus précisément tes valeurs et tes schémas personnels peut éclairer les décisions qui composent cette direction.", distinction: "Le sens questionne la direction générale; la connaissance de soi regarde de plus près les repères qui influencent tes choix." },
  "prd_kiiv88rp:prd_gmy2xm4v": { headline: "Donner une place concrète à ton équilibre dans tes priorités.", rationale: "Clarifier ce qui compte ouvre la possibilité de faire des choix plus cohérents. Le soin de soi ajoute un regard sur les limites et les besoins à respecter au quotidien.", distinction: "La quête de sens s’intéresse à la direction de tes choix; le bien-être à leur place dans ton rythme de vie." },
  "prd_kiiv88rp:prd_blh5yjvs": { headline: "Passer d’une direction choisie à des étapes concrètes.", rationale: "Tu as choisi de réfléchir à ce qui donne du sens à ton parcours. Cette ressource aide à regarder comment une intention importante peut devenir un objectif et un plan de progression.", distinction: "La réflexion sur le sens clarifie les priorités; la planification transforme un objectif en étapes de travail." },
  "prd_kiiv88rp:prd_mjgnoduw": { headline: "Faire une place durable à tes priorités.", rationale: "Savoir ce qui compte est un repère utile. La discipline complète cette réflexion en abordant les habitudes qui permettent de revenir régulièrement à ces priorités.", distinction: "Le sens aide à choisir une direction; la discipline s’attache à la régularité des actions qui la soutiennent." },

  "prd_vqzd2xnd:prd_54p6et1s": { headline: "Prendre la parole avec une assurance qui te ressemble.", rationale: "Tu as choisi de travailler la clarté de tes idées à l’oral. La confiance ajoute une dimension personnelle : oser t’exprimer et prendre ta place malgré les doutes.", distinction: "La prise de parole structure le message; la confiance concerne l’assurance avec laquelle tu le portes." },
  "prd_vqzd2xnd:prd_xliy797i": { headline: "Faire porter tes idées par une présence plus naturelle.", rationale: "Structurer ce que tu veux dire peut aider à clarifier le message. Le travail sur le charisme élargit la réflexion à la présence et à la relation qui accompagnent tes mots.", distinction: "La communication orale porte sur le message; le charisme s’intéresse à la présence dans l’interaction." },
  "prd_vqzd2xnd:prd_xbq4d048": { headline: "Mieux transmettre tes idées en tenant compte de l’échange.", rationale: "Tu as choisi de mieux organiser ta parole. Comprendre les comportements et les dynamiques relationnelles apporte un contexte complémentaire à la façon dont un message est reçu.", distinction: "La prise de parole travaille l’expression; la psychologie humaine observe les interactions et les points de vue." },
  "prd_vqzd2xnd:prd_eyp8iae0": { headline: "Trouver tes mots tout en restant à l’écoute de tes émotions.", rationale: "La clarté du message est un axe important. Mieux reconnaître ce que tu ressens peut compléter ce travail en t’aidant à observer tes réactions avant de répondre.", distinction: "La communication structure les mots; l’intelligence émotionnelle examine les ressentis qui peuvent accompagner une prise de parole." },

  "prd_xliy797i:prd_vqzd2xnd": { headline: "Donner des mots plus clairs à une présence affirmée.", rationale: "Tu as choisi d’explorer ta présence dans les relations. Ce guide ajoute le travail des idées et de leur structure pour que tu puisses les partager avec plus de clarté.", distinction: "Le charisme porte sur l’aisance et la présence; la prise de parole se concentre sur la construction du message." },
  "prd_xliy797i:prd_xbq4d048": { headline: "Associer une présence naturelle à une meilleure lecture des autres.", rationale: "Créer un lien plus naturel est une première piste. Comprendre les comportements et les dynamiques relationnelles ajoute des repères pour observer ce qui se joue dans les échanges.", distinction: "Le charisme concerne ta manière d’entrer en relation; la psychologie humaine approfondit l’observation des interactions." },
  "prd_xliy797i:prd_54p6et1s": { headline: "Faire grandir la présence à partir d’une confiance intérieure.", rationale: "Tu as choisi de travailler ta présence auprès des autres. La confiance revient à un socle personnel : le regard porté sur soi et la capacité à agir malgré les doutes.", distinction: "Le charisme porte sur l’aisance relationnelle; la confiance se concentre sur l’assurance et l’affirmation de soi." },
  "prd_xliy797i:prd_eyp8iae0": { headline: "Mieux comprendre les émotions qui traversent les interactions.", rationale: "Le charisme s’exprime dans la relation. La lecture des émotions apporte un autre angle pour observer tes ressentis et les réactions qui peuvent apparaître dans les échanges.", distinction: "La présence relationnelle concerne la façon d’entrer en interaction; l’intelligence émotionnelle examine les ressentis et les réponses." },
};

export interface UpsellSalesStory extends PairSalesCopy {
  benefits: readonly string[];
  projection: string;
  themes: readonly string[];
  progression: string;
  copyVersion: "A";
}

export function getUpsellSalesStory(
  primaryProductId: string,
  upsellProductId: string,
  previouslyPurchasedProductIds: readonly string[] = [primaryProductId],
): UpsellSalesStory | null {
  const pair = UPSELL_PAIR_COPY[`${primaryProductId}:${upsellProductId}`];
  const upsell = getCatalogProduct(upsellProductId);
  const copy = PRIMARY_SALES_COPY[upsellProductId];
  if (!pair || !upsell || !copy) return null;

  const purchasedDomains = previouslyPurchasedProductIds.reduce<string[]>((labels, id) => {
    const entry = getCatalogProduct(id);
    const label = entry ? getNeed(entry.needId)?.label : null;
    if (label) labels.push(label);
    return labels;
  }, []);

  return {
    ...pair,
    benefits: copy.benefits,
    projection: copy.projection,
    themes: upsell.domains,
    progression: purchasedDomains.length > 1
      ? `Tu as déjà exploré ${purchasedDomains.join(" et ")}; cette étape s’ajoute à la suite de ce parcours.`
      : "Cette ressource constitue un axe complémentaire à ta première démarche.",
    copyVersion: "A",
  };
}
