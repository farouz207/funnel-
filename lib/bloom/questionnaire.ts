export const DIFFICULTY_OPTIONS = [
  {
    id: "fear_judgment",
    label: "J’ai peur du regard et du jugement des autres.",
  },
  {
    id: "lose_composure",
    label: "Je perds mes moyens lorsque je parle devant plusieurs personnes.",
  },
  {
    id: "find_words",
    label: "J’ai du mal à trouver mes mots et à organiser mes idées.",
  },
  {
    id: "lack_assurance",
    label: "Je manque d’assurance lorsque je prends la parole.",
  },
  {
    id: "fear_ridicule",
    label: "J’ai peur de dire quelque chose de ridicule ou de me tromper.",
  },
  {
    id: "hold_attention",
    label: "J’ai du mal à captiver l’attention de mes interlocuteurs.",
  },
  {
    id: "defend_ideas",
    label: "Je n’arrive pas à défendre mes idées ou à convaincre.",
  },
  {
    id: "other",
    label: "Autre difficulté.",
  },
] as const;

export type DifficultyId = (typeof DIFFICULTY_OPTIONS)[number]["id"];

export const SITUATION_OPTIONS = [
  {
    id: "public_speaking",
    label: "Lorsque je dois parler devant un public.",
  },
  {
    id: "stranger_conversation",
    label: "Lors d’une conversation avec une personne que je ne connais pas.",
  },
  {
    id: "defend_opinion",
    label: "Lorsque je dois défendre mon opinion ou donner mon avis.",
  },
  {
    id: "interview_meeting",
    label: "Lors d’un entretien, d’une présentation ou d’une réunion.",
  },
  {
    id: "impressive_person",
    label: "Lorsque je rencontre quelqu’un qui m’impressionne.",
  },
  {
    id: "social_personal",
    label: "Dans mes relations sociales et personnelles.",
  },
  {
    id: "all_interactions",
    label: "Presque dans toutes mes interactions.",
  },
] as const;

export type SituationId = (typeof SITUATION_OPTIONS)[number]["id"];

export const GOAL_OPTIONS = [
  {
    id: "speak_with_assurance",
    label: "Parler avec assurance, sans avoir peur du jugement.",
  },
  {
    id: "express_clearly",
    label: "M’exprimer clairement et trouver les bons mots.",
  },
  {
    id: "captivate_attention",
    label: "Captiver l’attention lorsque je prends la parole.",
  },
  {
    id: "defend_and_convince",
    label: "Savoir défendre mes idées et convaincre.",
  },
  {
    id: "ease_with_others",
    label: "Être plus à l’aise dans mes relations avec les autres.",
  },
  {
    id: "solid_confidence",
    label: "Développer une confiance en moi plus solide.",
  },
] as const;

export type GoalId = (typeof GOAL_OPTIONS)[number]["id"];

export const OTHER_DIFFICULTY_MAX_LENGTH = 500;
export const PERSONAL_NOTE_MAX_LENGTH = 1000;
export const FIRST_NAME_MAX_LENGTH = 80;
