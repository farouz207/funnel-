"use client";

import { motion } from "motion/react";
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
    <form onSubmit={handleSubmit} noValidate className="space-y-8 sm:space-y-10">
      <header className="space-y-4">
        <h1 className="font-serif text-[2rem] leading-[1.12] tracking-[-0.015em] text-[#1C1A17] sm:text-[2.85rem]">
          Et si tu commençais par{" "}
          <em className="italic font-normal text-[#B84A2E]">
            mieux te comprendre
          </em>{" "}
          ?
        </h1>
        <p className="max-w-xl text-[0.96875rem] leading-[1.68] text-[#1C1A17]/80 sm:text-[1.0625rem]">
          Trois questions simples pour situer ce que tu traverses aujourd’hui,
          suivies d’une courte vidéo pensée pour toi. Cela prend moins de deux
          minutes.
        </p>
      </header>

      <div className="space-y-6 border-t border-[#D8CFC0] pt-7">
        <div className="space-y-2">
          <label
            htmlFor="bloom-first-name"
            className="block text-sm font-medium text-[#1C1A17]"
          >
            Comment t’appelles-tu ?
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
            className="w-full border-b border-[#D8CFC0] bg-transparent py-2.5 text-base text-[#1C1A17] placeholder:text-[#1C1A17]/35 transition-colors focus:border-[#B84A2E] focus:outline-none"
          />
          {errors.firstName && (
            <p
              id="bloom-first-name-error"
              role="alert"
              className="text-xs text-[#B84A2E]"
            >
              {errors.firstName}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label
            htmlFor="bloom-email"
            className="block text-sm font-medium text-[#1C1A17]"
          >
            À quelle adresse email pouvons-nous te répondre ?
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
            className="w-full border-b border-[#D8CFC0] bg-transparent py-2.5 text-base text-[#1C1A17] placeholder:text-[#1C1A17]/35 transition-colors focus:border-[#B84A2E] focus:outline-none"
          />
          {errors.email && (
            <p
              id="bloom-email-error"
              role="alert"
              className="text-xs text-[#B84A2E]"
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
      <div className="space-y-3 border-t border-[#D8CFC0] pt-6">
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[#1C1A17]/80">
          <input
            type="checkbox"
            checked={values.marketingConsent}
            onChange={(e) =>
              onChange({ ...values, marketingConsent: e.target.checked })
            }
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
              values.marketingConsent
                ? "border-[#B84A2E] bg-[#B84A2E] text-[#F3EFE6]"
                : "border-[#1C1A17]/35 bg-transparent"
            }`}
          >
            {values.marketingConsent && (
              <svg
                viewBox="0 0 12 12"
                className="h-2.5 w-2.5 stroke-current"
                fill="none"
                strokeWidth="2"
              >
                <path d="M2.5 6.2L5 8.7L9.5 3.5" />
              </svg>
            )}
          </span>
          <span>
            J’accepte de recevoir par email des conseils et propositions de
            Bloom (facultatif, modifiable à tout moment).
          </span>
        </label>

        <p className="text-xs leading-relaxed text-[#1C1A17]/55">
          Tes réponses restent confidentielles.{" "}
          <Link
            href="/confidentialite"
            className="underline decoration-[#D8CFC0] underline-offset-4 transition-colors hover:text-[#B84A2E]"
          >
            Confidentialité et droits
          </Link>
          .
        </p>
      </div>

      <div>
        <motion.button
          type="submit"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.985 }}
          transition={{ duration: 0.18 }}
          className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-[#1C1A17] px-9 py-3.5 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] sm:w-auto"
        >
          <span>Commençons</span>
          <span aria-hidden="true">→</span>
        </motion.button>
      </div>
    </form>
  );
}
