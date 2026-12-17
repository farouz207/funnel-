"use client";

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
  onBack: () => void;
  disabled?: boolean;
}

function StepNav({ stepNumber, onBack, disabled }: StepHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b border-[#D8CFC0] pb-4">
      <button
        type="button"
        onClick={onBack}
        disabled={disabled}
        className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm text-[#1C1A17]/70 transition-colors hover:text-[#1C1A17] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <span aria-hidden="true">←</span>
        <span>Retour</span>
      </button>
      <span className="text-xs font-medium tracking-[0.2em] text-[#1C1A17]/55">
        {stepNumber}
      </span>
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
    <div className="space-y-8">
      <StepNav stepNumber="01 — 03" onBack={onBack} />

      <div className="space-y-3">
        <h2 className="font-serif text-2xl leading-[1.2] text-[#1C1A17] sm:text-[2rem]">
          Qu’est-ce qui te freine le plus lorsque tu dois t’exprimer ?
        </h2>
        <p className="text-sm text-[#1C1A17]/60">Plusieurs choix possibles.</p>
      </div>

      <fieldset className="border-t border-[#D8CFC0]">
        <legend className="sr-only">
          Difficultés rencontrées lors de la prise de parole
        </legend>
        {DIFFICULTY_OPTIONS.map((option) => {
          const isChecked = selected.includes(option.id);
          return (
            <button
              key={option.id}
              type="button"
              role="checkbox"
              aria-checked={isChecked}
              onClick={() => toggleOption(option.id)}
              className={`flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-4 border-b border-[#D8CFC0] px-2 py-3.5 text-left transition-colors ${
                isChecked
                  ? "bg-[#B84A2E]/[0.04] text-[#1C1A17]"
                  : "text-[#1C1A17]/85 hover:bg-[#1C1A17]/[0.02]"
              }`}
            >
              <span className="text-[0.96875rem] leading-snug">
                {option.label}
              </span>
              <span
                aria-hidden="true"
                className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-colors ${
                  isChecked
                    ? "border-[#B84A2E] bg-[#B84A2E]"
                    : "border-[#1C1A17]/30 bg-transparent"
                }`}
              >
                {isChecked && (
                  <span className="h-1.5 w-1.5 bg-[#F3EFE6]" />
                )}
              </span>
            </button>
          );
        })}
      </fieldset>

      {showOtherField && (
        <div className="space-y-2 border-l-2 border-[#B84A2E] pl-4">
          <label
            htmlFor="bloom-other-difficulty"
            className="block text-sm font-medium text-[#1C1A17]"
          >
            Décris-nous cette difficulté…
          </label>
          <textarea
            id="bloom-other-difficulty"
            rows={3}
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
      )}

      {error && (
        <p role="alert" className="text-sm text-[#B84A2E]">
          {error}
        </p>
      )}

      <div className="pt-2">
        <button
          type="button"
          onClick={handleContinue}
          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-3 bg-[#1C1A17] px-8 py-3.5 text-sm font-medium tracking-wide text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] sm:w-auto"
        >
          <span>Continuer</span>
          <span aria-hidden="true">→</span>
        </button>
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
    <div className="space-y-8">
      <StepNav stepNumber="02 — 03" onBack={onBack} />

      <div className="space-y-3">
        <h2 className="font-serif text-2xl leading-[1.2] text-[#1C1A17] sm:text-[2rem]">
          Dans quelles situations ressens-tu le plus ces difficultés ?
        </h2>
        <p className="text-sm text-[#1C1A17]/60">Plusieurs choix possibles.</p>
      </div>

      <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <legend className="sr-only">
          Contextes dans lesquels ces difficultés apparaissent
        </legend>
        {SITUATION_OPTIONS.map((option) => {
          const isChecked = selected.includes(option.id);
          return (
            <button
              key={option.id}
              type="button"
              role="checkbox"
              aria-checked={isChecked}
              onClick={() => toggleOption(option.id)}
              className={`flex min-h-[68px] cursor-pointer items-start justify-between gap-3 border p-4 text-left transition-colors ${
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
            </button>
          );
        })}
      </fieldset>

      {error && (
        <p role="alert" className="text-sm text-[#B84A2E]">
          {error}
        </p>
      )}

      <div className="pt-2">
        <button
          type="button"
          onClick={handleContinue}
          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-3 bg-[#1C1A17] px-8 py-3.5 text-sm font-medium tracking-wide text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] sm:w-auto"
        >
          <span>Continuer</span>
          <span aria-hidden="true">→</span>
        </button>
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
    <form onSubmit={handleFinalSubmit} noValidate className="space-y-8">
      <StepNav stepNumber="03 — 03" onBack={onBack} disabled={isSubmitting} />

      <div className="space-y-3">
        <h2 className="font-serif text-2xl leading-[1.2] text-[#1C1A17] sm:text-[2rem]">
          Si tu pouvais changer une chose dans ta manière de t’exprimer,
          laquelle choisirais-tu ?
        </h2>
        <p className="text-sm text-[#1C1A17]/60">
          Choisis ton objectif principal.
        </p>
      </div>

      <fieldset className="border-t border-[#D8CFC0]">
        <legend className="sr-only">Objectif personnel principal</legend>
        {GOAL_OPTIONS.map((option) => {
          const isSelected = primaryGoal === option.id;
          const hasSelection = primaryGoal !== null;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={isSubmitting}
              onClick={() => {
                setValidationError(null);
                onChangeGoal(option.id);
              }}
              className={`flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-4 border-b border-[#D8CFC0] px-2 py-3.5 text-left transition-all disabled:cursor-not-allowed ${
                isSelected
                  ? "bg-[#B84A2E]/[0.05] text-[#1C1A17]"
                  : hasSelection
                    ? "text-[#1C1A17]/55 hover:text-[#1C1A17]"
                    : "text-[#1C1A17]/85 hover:bg-[#1C1A17]/[0.02]"
              }`}
            >
              <span className="text-[0.96875rem] leading-snug">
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
            </button>
          );
        })}
      </fieldset>

      <div className="space-y-2 pt-2">
        <label
          htmlFor="bloom-personal-note"
          className="block text-sm font-medium text-[#1C1A17]"
        >
          Une chose à nous partager ?{" "}
          <span className="font-normal text-[#1C1A17]/50">(facultatif)</span>
        </label>
        <textarea
          id="bloom-personal-note"
          rows={3}
          maxLength={PERSONAL_NOTE_MAX_LENGTH}
          disabled={isSubmitting}
          value={personalNote}
          onChange={(e) => onChangeNote(e.target.value)}
          placeholder="Si tu le souhaites, explique-nous avec tes propres mots ce que tu aimerais changer dans ta vie."
          className="w-full resize-y border-b border-[#D8CFC0] bg-transparent py-2.5 text-sm leading-relaxed text-[#1C1A17] placeholder:text-[#1C1A17]/35 focus:border-[#B84A2E] focus:outline-none disabled:opacity-60"
        />
        <div className="flex items-center justify-between text-xs text-[#1C1A17]/50">
          <span>Espace personnel confidentiel.</span>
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

      <div className="pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-3 bg-[#B84A2E] px-8 py-3.5 text-sm font-medium tracking-wide text-[#F3EFE6] transition-colors hover:bg-[#1C1A17] disabled:cursor-wait disabled:opacity-75 sm:w-auto"
        >
          <span>
            {isSubmitting
              ? "Préparation de ton espace…"
              : "Découvrir la suite"}
          </span>
          {!isSubmitting && <span aria-hidden="true">→</span>}
        </button>
      </div>
    </form>
  );
}
