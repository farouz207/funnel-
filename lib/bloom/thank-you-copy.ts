import { getCatalogProduct, getNeed } from "@/lib/bloom/product-catalog";
import { getUpsellSalesStory } from "@/lib/bloom/upsell-engine";

export interface PrimaryThankYouCopy {
  headline: string;
  message: string;
  nextStep: string;
}

/** Product-specific editorial copy for a confirmed primary catalogue purchase. */
export const PRIMARY_THANK_YOU_COPY: Record<string, PrimaryThankYouCopy> = {
  "prd_02fasuix": {
    headline: "Le chemin vers une meilleure connaissance de toi commence ici.",
    message: "Merci d’avoir choisi cette ressource. Prendre le temps d’observer tes valeurs, tes besoins et tes habitudes de pensée est une démarche qui mérite de l’attention.",
    nextStep: "Chariow t’envoie les informations d’accès. Tu peux ensuite découvrir une piste complémentaire, sans obligation.",
  },
  "prd_54p6et1s": {
    headline: "Tu viens de faire un premier pas vers une confiance plus solide.",
    message: "Merci pour ta confiance. Tu as décidé de porter ton attention sur l’assurance, la capacité à prendre ta place et la façon d’avancer malgré les doutes.",
    nextStep: "Consulte l’email de Chariow pour accéder à la ressource. Une autre dimension de ton parcours pourra être explorée ensuite, si tu le souhaites.",
  },
  "prd_k7csju40": {
    headline: "Tu as choisi de réfléchir à la manière de rebondir.",
    message: "Merci d’avoir choisi cette ressource. Porter attention aux revers et à la reprise de mouvement peut t’aider à regarder ton parcours avec davantage de recul.",
    nextStep: "Chariow t’envoie les informations d’accès. Tu peux poursuivre avec une étape complémentaire ou t’arrêter ici.",
  },
  "prd_mjgnoduw": {
    headline: "Tu as décidé de reprendre le fil de tes habitudes.",
    message: "Merci d’avoir choisi Bloom. Construire une discipline durable demande de la constance; tu viens de choisir de travailler dans cette direction, à ton rythme.",
    nextStep: "Retrouve ton lien de téléchargement dans l’email de Chariow. La suite du parcours reste entièrement facultative.",
  },
  "prd_em0o0etu": {
    headline: "Tu as choisi de donner plus de place à tes priorités.",
    message: "Merci d’avoir choisi cette ressource. Observer ton emploi du temps et l’attention que tu accordes à tes projets est une première démarche concrète.",
    nextStep: "Consulte l’email de Chariow pour accéder au contenu. Tu pourras ensuite approfondir un autre axe si tu le souhaites.",
  },
  "prd_eyp8iae0": {
    headline: "Tu as choisi de mieux écouter ce que tu ressens.",
    message: "Merci d’avoir choisi cette ressource. Mettre des mots sur ses émotions et observer ses réactions ouvre un espace de réflexion utile dans les situations du quotidien.",
    nextStep: "Chariow t’envoie les informations d’accès. Une étape complémentaire pourra t’être proposée après cette confirmation.",
  },
  "prd_xbq4d048": {
    headline: "Tu as choisi de regarder les relations avec plus de recul.",
    message: "Merci d’avoir choisi cette ressource. Mieux observer les comportements et les échanges peut enrichir ta compréhension des situations relationnelles.",
    nextStep: "Retrouve l’accès dans l’email envoyé par Chariow. Tu peux poursuivre avec une autre ressource ou terminer ici.",
  },
  "prd_gmy2xm4v": {
    headline: "Tu as choisi de faire une place à ton équilibre.",
    message: "Merci d’avoir choisi cette ressource. Prendre en compte tes besoins, tes limites et ta récupération est une façon concrète de porter attention à ton quotidien.",
    nextStep: "Consulte l’email de Chariow pour retrouver ton accès. Toute prochaine étape reste facultative.",
  },
  "prd_blh5yjvs": {
    headline: "Tu viens de donner une place concrète à un projet qui compte.",
    message: "Merci d’avoir choisi Bloom. Réfléchir à un objectif et aux étapes qui peuvent le faire avancer est un engagement envers une progression construite à ton rythme.",
    nextStep: "Chariow t’envoie les informations d’accès. Tu peux ensuite explorer un axe qui soutient la mise en mouvement de tes projets.",
  },
  "prd_kiiv88rp": {
    headline: "Tu as choisi de réfléchir à la direction que tu veux prendre.",
    message: "Merci d’avoir choisi Bloom. Faire le point sur tes choix et tes priorités peut t’aider à examiner ce qui compte pour toi.",
    nextStep: "Retrouve les informations d’accès dans l’email de Chariow. Tu peux poursuivre ton parcours ou t’arrêter à cette première étape.",
  },
  "prd_vqzd2xnd": {
    headline: "Tu as choisi de travailler la clarté de ta parole.",
    message: "Merci d’avoir choisi Bloom. Porter attention à la structure de tes idées et à la façon de les partager peut t’aider à préparer les échanges qui comptent pour toi.",
    nextStep: "Consulte l’email de Chariow pour accéder à la ressource. Une autre étape pourra compléter cette démarche, sans obligation.",
  },
  "prd_xliy797i": {
    headline: "Tu as choisi d’explorer ta présence dans les échanges.",
    message: "Merci d’avoir choisi cette ressource. Réfléchir à la manière de créer un lien et de prendre part aux interactions est une démarche personnelle que tu peux suivre à ton rythme.",
    nextStep: "Chariow t’envoie les informations d’accès. Tu peux ensuite approfondir un autre axe de ton parcours.",
  },
};

export function getPrimaryThankYouCopy(productId: string) {
  return PRIMARY_THANK_YOU_COPY[productId] ?? null;
}

export function getUpsellThankYouCopy(
  rootProductId: string,
  previousProductId: string,
  purchasedProductId: string,
) {
  const story = getUpsellSalesStory(rootProductId, purchasedProductId);
  const purchased = getCatalogProduct(purchasedProductId);
  const previous = getCatalogProduct(previousProductId);
  const previousNeed = previous ? getNeed(previous.needId)?.label.toLowerCase() : null;
  if (!story || !purchased) return null;

  return {
    headline: story.headline,
    message: `Merci d’avoir ajouté cette ressource à ton parcours. ${story.rationale} Après avoir travaillé ${previousNeed ?? "ce premier axe"}, tu peux maintenant explorer cette dimension complémentaire à ton rythme.`,
    nextStep: "Cette confirmation concerne uniquement ce nouvel achat. Si une autre étape est proposée, elle fera l’objet d’une décision et d’une commande distinctes.",
  };
}
