"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import {
  DIFFICULTY_OPTIONS,
  GOAL_OPTIONS,
  OTHER_DIFFICULTY_MAX_LENGTH,
  PERSONAL_NOTE_MAX_LENGTH,
  SITUATION_OPTIONS,
  type DifficultyId,
  type GoalId,
  type SituationId,
} from "@/lib/bloom/questionnaire";

interface StepHeaderProps {
  stepNumber: string;
  stepLabel: string;
  onBack: () => void;
  disabled?: boolean;
}

function StepNav({
  stepNumber,
  stepLabel,
  onBack,
  disabled,
}: StepHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <button
        type="button"
        onClick={onBack}
        disabled={disabled}
        className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 -ml-3 text-sm text-[#1C1A17]/70 transition-colors hover:bg-[#1C1A17]/[0.05] hover:text-[#1C1A17] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <span aria-hidden="true">←</span>
        <span>Retour</span>
      </button>
      <div className="flex items-center gap-3 text-xs">
        <span className="hidden text-[#1C1A17]/50 sm:inline">{stepLabel}</span>
        <span className="rounded-full border border-[#D8CFC0] px-3 py-1 font-medium tracking-[0.16em] text-[#B84A2E]">
          {stepNumber}
        </span>
      </div>
    </div>
  );
}

interface DifficultiesStepProps {
  selected: DifficultyId[];
  otherDifficulty: string;
  onChangeSelected: (next: DifficultyId[]) => void;
  onChangeOther: (next: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export function DifficultiesStep({
  selected,
  otherDifficulty,
  onChangeSelected,
  onChangeOther,
  onBack,
  onNext,
}: DifficultiesStepProps) {
  const [error, setError] = useState<string | null>(null);
  const showOtherField = selected.includes("other");

  function toggleOption(id: DifficultyId) {
    setError(null);
    if (selected.includes(id)) {
      onChangeSelected(selected.filter((item) => item !== id));
    } else {
      onChangeSelected([...selected, id]);
    }
  }

  function handleContinue() {
    if (selected.length === 0) {
      setError("Sélectionne au moins une difficulté pour continuer.");
      return;
    }
    setError(null);
    onNext();
  }

  return (
    <div className="space-y-5 pb-4 sm:space-y-7 sm:pb-0">
      <StepNav
        stepNumber="01 / 03"
        stepLabel="Tes freins actuels"
        onBack={onBack}
      />

      <div className="space-y-2">
        <h1 className="font-serif text-[1.5rem] leading-[1.18] text-[#1C1A17] sm:text-[2.1rem]">
          Qu’est-ce qui te freine le plus lorsque tu dois t’exprimer ?
        </h1>
        <p className="text-xs text-[#1C1A17]/60 sm:text-sm">
          Plusieurs choix possibles — sélectionne tout ce qui te parle.
        </p>
      </div>

      <fieldset className="border-t border-[#D8CFC0]">
        <legend className="sr-only">
          Difficultés rencontrées lors de la prise de parole
        </legend>
        {DIFFICULTY_OPTIONS.map((option, idx) => {
          const isChecked = selected.includes(option.id);
          return (
            <motion.button
              key={option.id}
              type="button"
              role="checkbox"
              aria-checked={isChecked}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.28,
                delay: idx * 0.035,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileTap={{ scale: 0.992 }}
              onClick={() => toggleOption(option.id)}
              className={`flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-3 border-b border-[#D8CFC0] px-2.5 py-2.5 text-left transition-colors sm:min-h-[52px] sm:gap-4 sm:px-3 sm:py-3 ${
                isChecked
                  ? "bg-[#B84A2E]/[0.06] text-[#1C1A17]"
                  : "text-[#1C1A17]/85 hover:bg-[#1C1A17]/[0.025]"
              }`}
            >
              <span className="flex items-baseline gap-2.5 text-sm leading-snug sm:gap-3 sm:text-[0.95rem]">
                <span className="font-serif text-xs italic text-[#1C1A17]/40">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span>{option.label}</span>
              </span>
              <span
                aria-hidden="true"
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                  isChecked
                    ? "border-[#B84A2E] bg-[#B84A2E]"
                    : "border-[#1C1A17]/30 bg-transparent"
                }`}
              >
                {isChecked && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F3EFE6]" />
                )}
              </span>
            </motion.button>
          );
        })}
      </fieldset>

      <AnimatePresence>
        {showOtherField && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="space-y-2 border-l-2 border-[#B84A2E] pl-4">
              <label
                htmlFor="bloom-other-difficulty"
                className="block text-sm font-medium text-[#1C1A17]"
              >
                Décris-nous cette difficulté…
              </label>
              <textarea
                id="bloom-other-difficulty"
                rows={2}
                maxLength={OTHER_DIFFICULTY_MAX_LENGTH}
                value={otherDifficulty}
                onChange={(e) => onChangeOther(e.target.value)}
                placeholder="Facultatif — en quelques mots."
                className="w-full resize-y border-b border-[#D8CFC0] bg-transparent py-2 text-sm leading-relaxed text-[#1C1A17] placeholder:text-[#1C1A17]/35 focus:border-[#B84A2E] focus:outline-none"
              />
              <div className="flex items-center justify-between text-xs text-[#1C1A17]/55">
                <span>Note privée, jamais affichée publiquement.</span>
                <span>
                  {otherDifficulty.length} / {OTHER_DIFFICULTY_MAX_LENGTH}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <p role="alert" className="text-sm text-[#B84A2E]">
          {error}
        </p>
      )}

      <div className="sticky bottom-0 z-20 -mx-4 border-t border-[#D8CFC0] bg-[#F3EFE6] px-4 py-3 sm:static sm:mx-0 sm:border-t-0 sm:bg-transparent sm:p-0 sm:pt-1">
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.985 }}
          transition={{ duration: 0.18 }}
          onClick={handleContinue}
          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-[#1C1A17] px-9 py-3 text-sm font-medium tracking-wide text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] sm:min-h-[52px] sm:w-auto sm:py-3.5"
        >
          <span>Continuer</span>
          <span aria-hidden="true">→</span>
        </motion.button>
      </div>
    </div>
  );
}

interface SituationsStepProps {
  selected: SituationId[];
  onChangeSelected: (next: SituationId[]) => void;
  onBack: () => void;
  onNext: () => void;
}

export function SituationsStep({
  selected,
  onChangeSelected,
  onBack,
  onNext,
}: SituationsStepProps) {
  const [error, setError] = useState<string | null>(null);

  function toggleOption(id: SituationId) {
    setError(null);
    if (selected.includes(id)) {
      onChangeSelected(selected.filter((item) => item !== id));
    } else {
      onChangeSelected([...selected, id]);
    }
  }

  function handleContinue() {
    if (selected.length === 0) {
      setError("Sélectionne au moins une situation pour continuer.");
      return;
    }
    setError(null);
    onNext();
  }

  return (
    <div className="space-y-5 pb-4 sm:space-y-7 sm:pb-0">
      <StepNav
        stepNumber="02 / 03"
        stepLabel="Les situations"
        onBack={onBack}
      />

      <div className="space-y-2">
        <h1 className="font-serif text-[1.5rem] leading-[1.18] text-[#1C1A17] sm:text-[2.1rem]">
          Dans quelles situations ressens-tu le plus ces difficultés ?
        </h1>
        <p className="text-xs text-[#1C1A17]/60 sm:text-sm">
          Plusieurs choix possibles.
        </p>
      </div>

      <fieldset className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
        <legend className="sr-only">
          Contextes dans lesquels ces difficultés apparaissent
        </legend>
        {SITUATION_OPTIONS.map((option, index) => {
          const isChecked = selected.includes(option.id);
          const isLastOddItem = index === SITUATION_OPTIONS.length - 1;
          return (
            <motion.button
              key={option.id}
              type="button"
              role="checkbox"
              aria-checked={isChecked}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.28,
                delay: index * 0.04,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.988 }}
              onClick={() => toggleOption(option.id)}
              className={`flex min-h-[54px] cursor-pointer items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors sm:min-h-[64px] sm:p-4 ${
                isLastOddItem ? "sm:col-span-2" : ""
              } ${
                isChecked
                  ? "border-[#B84A2E] bg-[#B84A2E]/[0.06] text-[#1C1A17]"
                  : "border-[#D8CFC0] bg-transparent text-[#1C1A17]/85 hover:border-[#1C1A17]/40"
              }`}
            >
              <span className="text-sm leading-relaxed">{option.label}</span>
              <span
                aria-hidden="true"
                className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full transition-colors ${
                  isChecked ? "bg-[#B84A2E]" : "bg-[#D8CFC0]"
                }`}
              />
            </motion.button>
          );
        })}
      </fieldset>

      {error && (
        <p role="alert" className="text-sm text-[#B84A2E]">
          {error}
        </p>
      )}

      <div className="sticky bottom-0 z-20 -mx-4 border-t border-[#D8CFC0] bg-[#F3EFE6] px-4 py-3 sm:static sm:mx-0 sm:border-t-0 sm:bg-transparent sm:p-0 sm:pt-1">
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.985 }}
          transition={{ duration: 0.18 }}
          onClick={handleContinue}
          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-[#1C1A17] px-9 py-3 text-sm font-medium tracking-wide text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] sm:min-h-[52px] sm:w-auto sm:py-3.5"
        >
          <span>Continuer</span>
          <span aria-hidden="true">→</span>
        </motion.button>
      </div>
    </div>
  );
}

interface GoalStepProps {
  primaryGoal: GoalId | null;
  personalNote: string;
  isSubmitting: boolean;
  submitError: string | null;
  onChangeGoal: (goal: GoalId) => void;
  onChangeNote: (note: string) => void;
  onBack: () => void;
  onSubmit: () => void;
}

export function GoalStep({
  primaryGoal,
  personalNote,
  isSubmitting,
  submitError,
  onChangeGoal,
  onChangeNote,
  onBack,
  onSubmit,
}: GoalStepProps) {
  const [validationError, setValidationError] = useState<string | null>(null);

  function handleFinalSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!primaryGoal) {
      setValidationError("Choisis ton objectif principal pour continuer.");
      return;
    }
    setValidationError(null);
    onSubmit();
  }

  const displayedError = validationError || submitError;

  return (
    <form
      onSubmit={handleFinalSubmit}
      noValidate
      className="space-y-5 pb-4 sm:space-y-6 sm:pb-0"
    >
      <StepNav
        stepNumber="03 / 03"
        stepLabel="Ton objectif"
        onBack={onBack}
        disabled={isSubmitting}
      />

      <div className="space-y-2">
        <h1 className="font-serif text-[1.5rem] leading-[1.18] text-[#1C1A17] sm:text-[2.1rem]">
          Si tu pouvais changer une chose dans ta manière de t’exprimer,
          laquelle choisirais-tu ?
        </h1>
        <p className="text-xs text-[#1C1A17]/60 sm:text-sm">
          Choisis ton objectif principal.
        </p>
      </div>

      <fieldset className="border-t border-[#D8CFC0]">
        <legend className="sr-only">Objectif personnel principal</legend>
        {GOAL_OPTIONS.map((option, idx) => {
          const isSelected = primaryGoal === option.id;
          const hasSelection = primaryGoal !== null;
          return (
            <motion.button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={isSubmitting}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.28,
                delay: idx * 0.035,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileTap={{ scale: 0.992 }}
              onClick={() => {
                setValidationError(null);
                onChangeGoal(option.id);
              }}
              className={`flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-4 border-b border-[#D8CFC0] px-3 py-2.5 text-left transition-all disabled:cursor-not-allowed ${
                isSelected
                  ? "bg-[#B84A2E]/[0.06] text-[#1C1A17]"
                  : hasSelection
                    ? "text-[#1C1A17]/55 hover:text-[#1C1A17]"
                    : "text-[#1C1A17]/85 hover:bg-[#1C1A17]/[0.025]"
              }`}
            >
              <span className="text-[0.95rem] leading-snug">
                {option.label}
              </span>
              <span
                aria-hidden="true"
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  isSelected
                    ? "border-[#B84A2E]"
                    : "border-[#1C1A17]/30"
                }`}
              >
                {isSelected && (
                  <span className="h-2 w-2 rounded-full bg-[#B84A2E]" />
                )}
              </span>
            </motion.button>
          );
        })}
      </fieldset>

      <div className="space-y-1.5 pt-1">
        <label
          htmlFor="bloom-personal-note"
          className="block text-sm font-medium text-[#1C1A17]"
        >
          Une chose à nous partager ?{" "}
          <span className="font-normal text-[#1C1A17]/50">(facultatif)</span>
        </label>
        <textarea
          id="bloom-personal-note"
          rows={2}
          maxLength={PERSONAL_NOTE_MAX_LENGTH}
          disabled={isSubmitting}
          value={personalNote}
          onChange={(e) => onChangeNote(e.target.value)}
          placeholder="Si tu le souhaites, explique-nous avec tes propres mots ce que tu aimerais changer."
          className="w-full resize-y border-b border-[#D8CFC0] bg-transparent py-2 text-sm leading-relaxed text-[#1C1A17] placeholder:text-[#1C1A17]/35 transition-all focus:border-[#B84A2E] focus:outline-none disabled:opacity-60"
        />
        <div className="flex items-center justify-between text-xs text-[#1C1A17]/50">
          <span>Note confidentielle.</span>
          <span>
            {personalNote.length} / {PERSONAL_NOTE_MAX_LENGTH}
          </span>
        </div>
      </div>

      {displayedError && (
        <p role="alert" className="text-sm text-[#B84A2E]">
          {displayedError}
        </p>
      )}

      <div className="sticky bottom-0 z-20 -mx-4 border-t border-[#D8CFC0] bg-[#F3EFE6] px-4 py-3 sm:static sm:mx-0 sm:border-t-0 sm:bg-transparent sm:p-0 sm:pt-1">
        <motion.button
          type="submit"
          disabled={isSubmitting}
          whileHover={isSubmitting ? undefined : { y: -1 }}
          whileTap={isSubmitting ? undefined : { scale: 0.985 }}
          transition={{ duration: 0.18 }}
          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-[#B84A2E] px-9 py-3 text-sm font-medium tracking-wide text-[#F3EFE6] transition-colors hover:bg-[#1C1A17] disabled:cursor-wait disabled:opacity-75 sm:min-h-[52px] sm:w-auto sm:py-3.5"
        >
          <span>
            {isSubmitting
              ? "Préparation de ton espace…"
              : "Découvrir mon bilan"}
          </span>
          {!isSubmitting && <span aria-hidden="true">→</span>}
        </motion.button>
      </div>
    </form>
  );
}
