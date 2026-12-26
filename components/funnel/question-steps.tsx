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
  stepText: string;
  onBack: () => void;
  disabled?: boolean;
}

function StepNav({ stepText, onBack, disabled }: StepHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <button
        type="button"
        onClick={onBack}
        disabled={disabled}
        className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full px-3 py-1 -ml-3 text-sm text-[#1C1A17]/65 transition-colors hover:text-[#1C1A17] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <span aria-hidden="true">←</span>
        <span>Retour</span>
      </button>
      <span className="text-xs text-[#1C1A17]/55">{stepText}</span>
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
    <div className="space-y-6 pb-4 sm:space-y-7 sm:pb-0">
      <StepNav stepText="Question 1 sur 3" onBack={onBack} />

      <div className="space-y-2">
        <h1 className="font-serif text-[1.6rem] leading-[1.18] text-[#1C1A17] sm:text-[2.15rem]">
          Qu’est-ce qui te freine le plus lorsque tu dois t’exprimer ?
        </h1>
        <p className="text-xs text-[#1C1A17]/60 sm:text-sm">
          Tu peux choisir plusieurs réponses.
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
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.24,
                delay: idx * 0.025,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileTap={{ scale: 0.994 }}
              onClick={() => toggleOption(option.id)}
              className={`flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-4 border-b border-[#D8CFC0] px-2.5 py-3 text-left transition-colors sm:min-h-[54px] ${
                isChecked
                  ? "bg-[#B84A2E]/[0.05] text-[#1C1A17]"
                  : "text-[#1C1A17]/85 hover:bg-[#1C1A17]/[0.02]"
              }`}
            >
              <span className="text-[0.9375rem] leading-snug sm:text-[0.96875rem]">
                {option.label}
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
                  <svg
                    viewBox="0 0 12 12"
                    className="h-2.5 w-2.5 stroke-[#F3EFE6]"
                    fill="none"
                    strokeWidth="2"
                  >
                    <path d="M2.5 6.2L5 8.7L9.5 3.5" />
                  </svg>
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
                <span>Note confidentielle.</span>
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

      <div className="sticky bottom-0 z-20 -mx-5 border-t border-[#D8CFC0] bg-[#F3EFE6]/95 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:border-t-0 sm:bg-transparent sm:p-0 sm:pt-1">
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.985 }}
          transition={{ duration: 0.18 }}
          onClick={handleContinue}
          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-[#1C1A17] px-9 py-3 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] sm:min-h-[52px] sm:w-auto sm:py-3.5"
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
    <div className="space-y-6 pb-4 sm:space-y-7 sm:pb-0">
      <StepNav stepText="Question 2 sur 3" onBack={onBack} />

      <div className="space-y-2">
        <h1 className="font-serif text-[1.6rem] leading-[1.18] text-[#1C1A17] sm:text-[2.15rem]">
          Dans quelles situations ressens-tu le plus ces difficultés ?
        </h1>
        <p className="text-xs text-[#1C1A17]/60 sm:text-sm">
          Tu peux choisir plusieurs réponses.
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
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.24,
                delay: index * 0.03,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileTap={{ scale: 0.99 }}
              onClick={() => toggleOption(option.id)}
              className={`flex min-h-[56px] cursor-pointer items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors sm:min-h-[64px] sm:p-4 ${
                isLastOddItem ? "sm:col-span-2" : ""
              } ${
                isChecked
                  ? "border-[#B84A2E] bg-[#B84A2E]/[0.05] text-[#1C1A17]"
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

      <div className="sticky bottom-0 z-20 -mx-5 border-t border-[#D8CFC0] bg-[#F3EFE6]/95 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:border-t-0 sm:bg-transparent sm:p-0 sm:pt-1">
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.985 }}
          transition={{ duration: 0.18 }}
          onClick={handleContinue}
          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-[#1C1A17] px-9 py-3 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] sm:min-h-[52px] sm:w-auto sm:py-3.5"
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
      className="space-y-6 pb-4 sm:space-y-7 sm:pb-0"
    >
      <StepNav
        stepText="Dernière question"
        onBack={onBack}
        disabled={isSubmitting}
      />

      <div className="space-y-2">
        <h1 className="font-serif text-[1.6rem] leading-[1.18] text-[#1C1A17] sm:text-[2.15rem]">
          Si tu pouvais changer une chose dans ta manière de t’exprimer,
          laquelle choisirais-tu ?
        </h1>
        <p className="text-xs text-[#1C1A17]/60 sm:text-sm">
          Choisis celle qui compte le plus pour toi aujourd’hui.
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
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.24,
                delay: idx * 0.025,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileTap={{ scale: 0.994 }}
              onClick={() => {
                setValidationError(null);
                onChangeGoal(option.id);
              }}
              className={`flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-4 border-b border-[#D8CFC0] px-2.5 py-2.5 text-left transition-all disabled:cursor-not-allowed sm:min-h-[52px] ${
                isSelected
                  ? "bg-[#B84A2E]/[0.05] text-[#1C1A17]"
                  : hasSelection
                    ? "text-[#1C1A17]/55 hover:text-[#1C1A17]"
                    : "text-[#1C1A17]/85 hover:bg-[#1C1A17]/[0.02]"
              }`}
            >
              <span className="text-[0.9375rem] leading-snug sm:text-[0.96875rem]">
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
          placeholder="Si tu le souhaites, dis-nous avec tes propres mots ce que tu aimerais changer."
          className="w-full resize-y border-b border-[#D8CFC0] bg-transparent py-2 text-sm leading-relaxed text-[#1C1A17] placeholder:text-[#1C1A17]/35 transition-all focus:border-[#B84A2E] focus:outline-none disabled:opacity-60"
        />
        <div className="flex items-center justify-between text-xs text-[#1C1A17]/50">
          <span>Cela reste confidentiel.</span>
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

      <div className="sticky bottom-0 z-20 -mx-5 border-t border-[#D8CFC0] bg-[#F3EFE6]/95 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:border-t-0 sm:bg-transparent sm:p-0 sm:pt-1">
        <motion.button
          type="submit"
          disabled={isSubmitting}
          whileHover={isSubmitting ? undefined : { y: -1 }}
          whileTap={isSubmitting ? undefined : { scale: 0.985 }}
          transition={{ duration: 0.18 }}
          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-[#B84A2E] px-9 py-3 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#1C1A17] disabled:cursor-wait disabled:opacity-75 sm:min-h-[52px] sm:w-auto sm:py-3.5"
        >
          <span>
            {isSubmitting ? "Un instant…" : "Découvrir la suite"}
          </span>
          {!isSubmitting && <span aria-hidden="true">→</span>}
        </motion.button>
      </div>
    </form>
  );
}
