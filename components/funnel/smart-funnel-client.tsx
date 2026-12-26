"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ParcoursShell } from "@/components/funnel/parcours-shell";
import { FIRST_NAME_MAX_LENGTH } from "@/lib/bloom/questionnaire";
import { NEEDS, type NeedId } from "@/lib/bloom/product-catalog";
import {
  getBlockerOptions,
  getContextOptions,
  getOutcomeOptions,
  QUESTION_PROMPTS,
} from "@/lib/bloom/smart-funnel";
import {
  getOrCreateSmartSessionId,
  readSmartAttribution,
  saveSmartFunnelDraft,
  trackSmartQuestionnaireStarted,
  useSmartFunnelDraft,
  useSmartFunnelHydrated,
  type SmartFunnelDraft,
} from "@/lib/bloom/smart-funnel-storage";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SmartFunnelClient() {
  const router = useRouter();
  const draft = useSmartFunnelDraft();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const hydrated = useSmartFunnelHydrated();

  useEffect(() => {
    const sessionId = getOrCreateSmartSessionId();
    trackSmartQuestionnaireStarted(sessionId);
  }, []);

  function updateDraft(patch: Partial<SmartFunnelDraft>) {
    saveSmartFunnelDraft({ ...draft, ...patch });
    setError("");
  }

  const need = draft.primaryNeed;
  const blockers = need ? getBlockerOptions(need) : [];
  const contexts = need ? getContextOptions(need) : [];
  const outcomes = need && draft.blockerId && draft.contextId
    ? getOutcomeOptions(need, draft.blockerId, draft.contextId)
    : [];

  function canAdvance() {
    if (draft.step === 0) return Boolean(draft.primaryNeed);
    if (draft.step === 1) return Boolean(draft.blockerId);
    if (draft.step === 2) return Boolean(draft.contextId);
    return Boolean(draft.outcomeId);
  }

  async function submit() {
    if (!need || !draft.blockerId || !draft.contextId || !draft.outcomeId) {
      setError("Reviens vérifier les quatre réponses avant de continuer.");
      return;
    }
    const firstName = draft.firstName.trim();
    const email = draft.email.trim().toLowerCase();
    if (firstName.length < 2 || firstName.length > FIRST_NAME_MAX_LENGTH) {
      setError("Indique un prénom de 2 à 80 caractères.");
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      setError("Indique une adresse email valide pour enregistrer ton parcours.");
      return;
    }

    setSubmitting(true);
    setError("");
    const sessionId = getOrCreateSmartSessionId();
    try {
      const response = await fetch("/api/personalization/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          firstName,
          email,
          marketingConsent: draft.marketingConsent,
          answers: {
            primaryNeed: need,
            blockerId: draft.blockerId,
            contextId: draft.contextId,
            outcomeId: draft.outcomeId,
          },
          idempotencyKey: crypto.randomUUID(),
          sessionId,
          attribution: readSmartAttribution(),
          website: draft.website,
        }),
      });
      const payload = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "Impossible d’enregistrer tes réponses. Réessaie dans un instant.");
      }
      saveSmartFunnelDraft({ ...draft, firstName, email, step: 3 });
      router.push("/parcours/resultat");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Le service est momentanément indisponible.");
    } finally {
      setSubmitting(false);
    }
  }

  const step = draft.step;
  const progress = ((step + 1) / 4) * 100;

  return (
    <ParcoursShell progressPercent={progress}>
      <section aria-live="polite" className="space-y-7 sm:space-y-9">
        <header className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#B84A2E]">
            Étape {step + 1} sur 4
          </p>
          <h1 className="font-serif text-[2rem] leading-[1.12] tracking-[-0.015em] text-[#1C1A17] sm:text-[2.75rem]">
            {QUESTION_PROMPTS[step]}
          </h1>
          <p className="text-sm leading-relaxed text-[#1C1A17]/65 sm:text-base">
            {step === 0 && "Choisis le domaine qui te semble le plus important aujourd’hui. Il n’y a pas de mauvaise réponse."}
            {step === 1 && "Les propositions changent selon le domaine que tu as choisi."}
            {step === 2 && "Choisis le contexte qui ressemble le plus à ton quotidien."}
            {step === 3 && "Ton objectif aidera à départager les pistes et à choisir le module le plus utile."}
          </p>
        </header>

        <motion.div key={step} initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }} className="space-y-6">
          {step === 0 && (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {NEEDS.map((option, index) => (
                <AnswerOption key={option.id} number={String(index + 1).padStart(2, "0")} label={option.label} selected={draft.primaryNeed === option.id} onClick={() => updateDraft({ primaryNeed: option.id as NeedId, blockerId: "", contextId: "", outcomeId: "" })} />
              ))}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-2.5">
              {blockers.map((option) => (
                <AnswerOption key={option.id} label={option.label} selected={draft.blockerId === option.id} onClick={() => updateDraft({ blockerId: option.id, outcomeId: "" })} />
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-2.5">
              {contexts.map((option) => (
                <AnswerOption key={option.id} label={option.label} selected={draft.contextId === option.id} onClick={() => updateDraft({ contextId: option.id, outcomeId: "" })} />
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="space-y-2.5">
                {outcomes.map((option) => (
                  <AnswerOption key={option.id} label={option.label} selected={draft.outcomeId === option.id} onClick={() => updateDraft({ outcomeId: option.id })} />
                ))}
              </div>

              <div className="space-y-5 border-t border-[#D8CFC0] pt-5">
                <div>
                  <p className="font-serif text-xl text-[#1C1A17]">Enregistre ton parcours</p>
                  <p className="mt-1 text-sm leading-relaxed text-[#1C1A17]/65">Ces informations servent à enregistrer tes réponses et à retrouver ta recommandation.</p>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="space-y-1.5 text-sm font-medium text-[#1C1A17]">
                    <span>Prénom</span>
                    <input autoComplete="given-name" maxLength={FIRST_NAME_MAX_LENGTH} value={draft.firstName} onChange={(event) => updateDraft({ firstName: event.target.value })} placeholder="Ton prénom" className="w-full border-b border-[#D8CFC0] bg-transparent py-2.5 text-base font-normal outline-none transition-colors placeholder:text-[#1C1A17]/35 focus:border-[#B84A2E]" />
                  </label>
                  <label className="space-y-1.5 text-sm font-medium text-[#1C1A17]">
                    <span>Email</span>
                    <input type="email" autoComplete="email" maxLength={254} value={draft.email} onChange={(event) => updateDraft({ email: event.target.value })} placeholder="nom@exemple.com" className="w-full border-b border-[#D8CFC0] bg-transparent py-2.5 text-base font-normal outline-none transition-colors placeholder:text-[#1C1A17]/35 focus:border-[#B84A2E]" />
                  </label>
                </div>
                <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[#1C1A17]/75">
                  <input type="checkbox" checked={draft.marketingConsent} onChange={(event) => updateDraft({ marketingConsent: event.target.checked })} className="mt-1 h-4 w-4 accent-[#B84A2E]" />
                  <span>J’accepte de recevoir par email des conseils et propositions de Bloom. (Facultatif.)</span>
                </label>
                <p className="text-xs leading-relaxed text-[#1C1A17]/55">Tes réponses restent confidentielles. <Link href="/confidentialite" className="underline decoration-[#D8CFC0] underline-offset-4 hover:text-[#B84A2E]">Confidentialité et droits</Link>.</p>
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="bloom-smart-website">Ne pas remplir</label>
                  <input id="bloom-smart-website" tabIndex={-1} autoComplete="off" value={draft.website} onChange={(event) => updateDraft({ website: event.target.value })} />
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {error && <p role="alert" className="rounded-xl border border-[#B84A2E]/30 bg-[#B84A2E]/[0.05] px-4 py-3 text-sm text-[#8F3523]">{error}</p>}

        <footer className="flex flex-col-reverse gap-3 border-t border-[#D8CFC0] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <button type="button" onClick={() => updateDraft({ step: Math.max(0, step - 1) })} disabled={step === 0 || submitting} className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#1C1A17]/25 px-6 text-sm font-medium text-[#1C1A17] transition-colors hover:border-[#B84A2E] hover:text-[#B84A2E] disabled:cursor-not-allowed disabled:opacity-35">
            ← Retour
          </button>
          {step < 3 ? (
            <button type="button" onClick={() => updateDraft({ step: step + 1 })} disabled={!hydrated || !canAdvance()} className="inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full bg-[#1C1A17] px-8 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] disabled:cursor-not-allowed disabled:opacity-40">
              Continuer <span aria-hidden="true">→</span>
            </button>
          ) : (
            <button type="button" onClick={submit} disabled={submitting || !hydrated || !canAdvance()} className="inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full bg-[#1C1A17] px-8 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] disabled:cursor-wait disabled:opacity-50">
              {submitting ? "Enregistrement…" : error ? "Réessayer" : "Voir mon parcours"} {!submitting && <span aria-hidden="true">→</span>}
            </button>
          )}
        </footer>
      </section>
    </ParcoursShell>
  );
}

function AnswerOption({ label, selected, onClick, number }: { label: string; selected: boolean; onClick: () => void; number?: string }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={`group flex min-h-[58px] w-full items-center gap-3 border px-4 py-3 text-left transition-colors sm:px-5 ${selected ? "border-[#B84A2E] bg-[#B84A2E]/[0.055]" : "border-[#D8CFC0] bg-transparent hover:border-[#1C1A17]/55"}`}>
      {number && <span className={`w-6 shrink-0 text-xs tabular-nums ${selected ? "text-[#B84A2E]" : "text-[#1C1A17]/40"}`}>{number}</span>}
      <span className="min-w-0 flex-1 text-sm leading-relaxed text-[#1C1A17] sm:text-[0.95rem]">{label}</span>
      <span aria-hidden="true" className={`ml-2 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${selected ? "border-[#B84A2E]" : "border-[#1C1A17]/30"}`}>
        {selected && <span className="h-2 w-2 rounded-full bg-[#B84A2E]" />}
      </span>
    </button>
  );
}
