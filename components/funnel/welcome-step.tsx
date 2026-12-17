"use client";

import Link from "next/link";
import { useState } from "react";
import { FIRST_NAME_MAX_LENGTH } from "@/lib/bloom/questionnaire";

export interface WelcomeValues {
  firstName: string;
  email: string;
  marketingConsent: boolean;
  website: string;
}

interface WelcomeStepProps {
  values: WelcomeValues;
  onChange: (next: WelcomeValues) => void;
  onNext: () => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function WelcomeStep({ values, onChange, onNext }: WelcomeStepProps) {
  const [errors, setErrors] = useState<{ firstName?: string; email?: string }>(
    {},
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: { firstName?: string; email?: string } = {};

    const trimmedName = values.firstName.trim();
    if (trimmedName.length < 2) {
      nextErrors.firstName = "Indique ton prénom (au moins 2 caractères).";
    } else if (trimmedName.length > FIRST_NAME_MAX_LENGTH) {
      nextErrors.firstName = `Le prénom ne doit pas dépasser ${FIRST_NAME_MAX_LENGTH} caractères.`;
    }

    const trimmedEmail = values.email.trim();
    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = "Indique une adresse email valide.";
    }

    if (nextErrors.firstName || nextErrors.email) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onNext();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-10">
      <header className="space-y-5">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#1C1A17]/60">
          Bloom — Parcours personnel
        </p>
        <h1 className="font-serif text-3xl leading-[1.14] tracking-[-0.015em] text-[#1C1A17] sm:text-[2.65rem]">
          Et si tu commençais par{" "}
          <em className="italic font-normal text-[#B84A2E]">
            mieux te comprendre
          </em>{" "}
          ?
        </h1>
        <p className="max-w-xl text-base leading-relaxed text-[#1C1A17]/80 sm:text-[1.0625rem]">
          Nous aimerions comprendre ce que tu traverses actuellement pour te
          présenter des pistes qui pourraient réellement t’aider.
        </p>
      </header>

      <div className="space-y-7 pt-2">
        {/* Prénom */}
        <div className="space-y-2">
          <label
            htmlFor="bloom-first-name"
            className="block text-sm font-medium text-[#1C1A17]"
          >
            Prénom <span className="text-[#B84A2E]">*</span>
          </label>
          <input
            id="bloom-first-name"
            name="firstName"
            type="text"
            autoComplete="given-name"
            maxLength={FIRST_NAME_MAX_LENGTH}
            value={values.firstName}
            onChange={(e) => {
              onChange({ ...values, firstName: e.target.value });
              if (errors.firstName) {
                setErrors((prev) => ({ ...prev, firstName: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.firstName)}
            aria-describedby={
              errors.firstName ? "bloom-first-name-error" : undefined
            }
            placeholder="Ton prénom"
            className="w-full border-b border-[#D8CFC0] bg-transparent py-3 text-base text-[#1C1A17] placeholder:text-[#1C1A17]/35 transition-colors focus:border-[#B84A2E] focus:outline-none"
          />
          {errors.firstName && (
            <p
              id="bloom-first-name-error"
              role="alert"
              className="text-sm text-[#B84A2E]"
            >
              {errors.firstName}
            </p>
          )}
        </div>

        {/* Email */}
        <div className="space-y-2">
          <label
            htmlFor="bloom-email"
            className="block text-sm font-medium text-[#1C1A17]"
          >
            Adresse email <span className="text-[#B84A2E]">*</span>
          </label>
          <input
            id="bloom-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            value={values.email}
            onChange={(e) => {
              onChange({ ...values, email: e.target.value });
              if (errors.email) {
                setErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "bloom-email-error" : undefined}
            placeholder="nom@exemple.com"
            className="w-full border-b border-[#D8CFC0] bg-transparent py-3 text-base text-[#1C1A17] placeholder:text-[#1C1A17]/35 transition-colors focus:border-[#B84A2E] focus:outline-none"
          />
          {errors.email && (
            <p
              id="bloom-email-error"
              role="alert"
              className="text-sm text-[#B84A2E]"
            >
              {errors.email}
            </p>
          )}
        </div>

        {/* Honeypot anti-bot invisible */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="bloom-hp-contact">Ne pas remplir</label>
          <input
            id="bloom-hp-contact"
            name="bloom_hp_contact"
            type="text"
            tabIndex={-1}
            autoComplete="new-password"
            data-lpignore="true"
            data-1p-ignore="true"
            value={values.website}
            onChange={(e) => onChange({ ...values, website: e.target.value })}
          />
        </div>
      </div>

      {/* Consentement marketing séparé & facultatif */}
      <div className="space-y-4 border-t border-[#D8CFC0] pt-6">
        <label className="flex cursor-pointer items-start gap-3.5 text-sm leading-relaxed text-[#1C1A17]/85">
          <input
            type="checkbox"
            checked={values.marketingConsent}
            onChange={(e) =>
              onChange({ ...values, marketingConsent: e.target.checked })
            }
            className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#B84A2E]"
          />
          <span>
            J’accepte de recevoir par email des conseils et propositions de
            Bloom (facultatif, modifiable ou résiliable à tout moment).
          </span>
        </label>

        <p className="text-xs leading-relaxed text-[#1C1A17]/60">
          Tes réponses servent uniquement à personnaliser la suite de ton
          parcours. Elles restent confidentielles et conservées pour la durée
          nécessaire à ton suivi.{" "}
          <Link
            href="/confidentialite"
            className="underline decoration-[#D8CFC0] underline-offset-4 transition-colors hover:text-[#B84A2E] hover:decoration-[#B84A2E]"
          >
            Confidentialité et exercice de tes droits
          </Link>
          .
        </p>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-3 bg-[#1C1A17] px-8 py-3.5 text-sm font-medium tracking-wide text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] sm:w-auto"
        >
          <span>Commençons</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}
