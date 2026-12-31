"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ParcoursShell } from "@/components/funnel/parcours-shell";
import { useLocale } from "@/components/locale-provider";
import { EN_NEED_LABELS, EN_QUESTIONS } from "@/lib/bloom/locale";
import { FIRST_NAME_MAX_LENGTH } from "@/lib/bloom/questionnaire";
import { NEEDS } from "@/lib/bloom/product-catalog";
import {
  getBlockerOptions,
  getContextOptions,
  getOutcomeOptions,
  GUIDED_BLOCKER_QUESTIONS,
  QUESTION_PROMPTS,
  SMART_NEED_GROUPS,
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
  const { locale, t, choice } = useLocale();
  const draft = useSmartFunnelDraft();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [groupId, setGroupId] = useState("");
  const hydrated = useSmartFunnelHydrated();

  useEffect(() => {
    const sessionId = getOrCreateSmartSessionId();
    trackSmartQuestionnaireStarted(sessionId);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [draft.step]);

  function updateDraft(patch: Partial<SmartFunnelDraft>) {
    saveSmartFunnelDraft({ ...draft, ...patch });
    setError("");
  }

  const need = draft.primaryNeed;
  const group = SMART_NEED_GROUPS.find((item) => item.id === groupId)
    ?? SMART_NEED_GROUPS.find((item) => need && item.needs.includes(need));
  const selectedNeed = NEEDS.find((item) => item.id === need);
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
            {t("Question")} {step + 1} {t("sur")} 4 · {Math.round(progress)} %
          </p>
          <h1 className="font-serif text-[2rem] leading-[1.12] tracking-[-0.015em] text-[#1C1A17] sm:text-[2.75rem]">
            {step === 0 && group ? t("Que veux-tu améliorer en priorité ?") : step === 1 && need ? locale === "en" ? EN_QUESTIONS[need] : GUIDED_BLOCKER_QUESTIONS[need] : t(QUESTION_PROMPTS[step] ?? QUESTION_PROMPTS[0])}
          </h1>
          <p className="text-sm leading-relaxed text-[#1C1A17]/70">
            {step === 0 && t(group ? "Choisis la proposition qui te ressemble le plus." : "Choisis un domaine. Nous préciserons ton objectif ensuite.")}
            {step === 1 && t("Choisis la difficulté qui revient le plus souvent.")}
            {step === 2 && t("Pense à une situation récente et choisis celle qui s’en rapproche.")}
            {step === 3 && t("Choisis le premier résultat que tu aimerais travailler.")}
          </p>
          {step > 0 && selectedNeed && <p className="text-xs font-medium text-[#6A665E]">{t("Ton objectif")} · {locale === "en" ? EN_NEED_LABELS[selectedNeed.id] : selectedNeed.label}</p>}
        </header>

        <motion.div key={step} initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }} className="space-y-6">
          {step === 0 && (group ? (
            <div className="space-y-3">
              <button type="button" className="text-sm text-[#A94028] underline underline-offset-4" onClick={() => { setGroupId(""); updateDraft({ primaryNeed: "", blockerId: "", contextId: "", outcomeId: "" }); }}>← {t("Changer de domaine")}</button>
              <div className="space-y-2.5">
                {group.needs.map((id) => {
                  const option = NEEDS.find((item) => item.id === id)!;
                  return <AnswerOption key={id} label={locale === "en" ? EN_NEED_LABELS[id] : option.label} selected={need === id} onClick={() => updateDraft({ primaryNeed: id, blockerId: "", contextId: "", outcomeId: "" })} />;
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {SMART_NEED_GROUPS.map((item, index) => (
                <div key={item.id}>
                  <AnswerOption number={String(index + 1).padStart(2, "0")} label={t(item.label)} selected={false} onClick={() => { setGroupId(item.id); updateDraft({ primaryNeed: "", blockerId: "", contextId: "", outcomeId: "" }); }} />
                  <p className="px-4 pb-1 pt-1 text-xs text-[#1C1A17]/65">{t(item.description)}</p>
                </div>
              ))}
            </div>
          ))}

          {step === 1 && (
            <div className="space-y-2.5">
              {blockers.map((option) => (
                <AnswerOption key={option.id} label={need ? choice(need, "blockers", option.id, option.label) : option.label} selected={draft.blockerId === option.id} onClick={() => updateDraft({ blockerId: option.id, outcomeId: "" })} />
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-2.5">
              {blockers.find((item) => item.id === draft.blockerId) && <p className="mb-4 border-l-2 border-[#B84A2E] pl-3 text-sm text-[#1C1A17]/70">{t("Ta difficulté")} · {need ? choice(need, "blockers", draft.blockerId, blockers.find((item) => item.id === draft.blockerId)!.label) : ""}</p>}
              {contexts.map((option) => (
                <AnswerOption key={option.id} label={need ? choice(need, "contexts", option.id, option.label) : option.label} selected={draft.contextId === option.id} onClick={() => updateDraft({ contextId: option.id, outcomeId: "" })} />
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="space-y-2.5">
                {outcomes.map((option) => (
                  <AnswerOption key={option.id} label={need ? choice(need, "outcomes", option.id, option.label) : option.label} selected={draft.outcomeId === option.id} onClick={() => {
                    updateDraft({ outcomeId: option.id });
                    if (!draft.outcomeId) requestAnimationFrame(() => document.getElementById("bloom-contact-step")?.scrollIntoView({ block: "center", behavior: "auto" }));
                  }} />
                ))}
              </div>

              {draft.outcomeId && <div id="bloom-contact-step" className="space-y-5 border-t border-[#D8CFC0] pt-5">
                <div>
                  <p className="font-serif text-xl text-[#1C1A17]">{t("Enregistre ton parcours")}</p>
                  <p className="mt-1 text-sm leading-relaxed text-[#1C1A17]/65">{t("Pour retrouver ta recommandation.")}</p>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="space-y-1.5 text-sm font-medium text-[#1C1A17]">
                    <span>{t("Prénom")}</span>
                    <input autoComplete="given-name" maxLength={FIRST_NAME_MAX_LENGTH} value={draft.firstName} onChange={(event) => updateDraft({ firstName: event.target.value })} placeholder={t("Ton prénom")} className="w-full border-b border-[#D8CFC0] bg-transparent py-2.5 text-base font-normal outline-none transition-colors placeholder:text-[#1C1A17]/35 focus:border-[#B84A2E]" />
                  </label>
                  <label className="space-y-1.5 text-sm font-medium text-[#1C1A17]">
                    <span>{t("Email")}</span>
                    <input type="email" autoComplete="email" maxLength={254} value={draft.email} onChange={(event) => updateDraft({ email: event.target.value })} placeholder="nom@exemple.com" className="w-full border-b border-[#D8CFC0] bg-transparent py-2.5 text-base font-normal outline-none transition-colors placeholder:text-[#1C1A17]/35 focus:border-[#B84A2E]" />
                  </label>
                </div>
                <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[#1C1A17]/75">
                  <input type="checkbox" checked={draft.marketingConsent} onChange={(event) => updateDraft({ marketingConsent: event.target.checked })} className="mt-1 h-4 w-4 accent-[#B84A2E]" />
                  <span>{t("J’accepte de recevoir par email des conseils et propositions de Bloom. (Facultatif.)")}</span>
                </label>
                <p className="text-xs leading-relaxed text-[#1C1A17]/55">Tes réponses restent confidentielles. <Link href="/confidentialite" className="underline decoration-[#D8CFC0] underline-offset-4 hover:text-[#B84A2E]">{t("Confidentialité et droits")}</Link>.</p>
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="bloom-smart-website">Ne pas remplir</label>
                  <input id="bloom-smart-website" tabIndex={-1} autoComplete="off" value={draft.website} onChange={(event) => updateDraft({ website: event.target.value })} />
                </div>
              </div>}
            </div>
          )}
        </motion.div>

        {error && <p role="alert" className="rounded-xl border border-[#B84A2E]/30 bg-[#B84A2E]/[0.05] px-4 py-3 text-sm text-[#8F3523]">{t(error)}</p>}

        <footer className="border-t border-[#D8CFC0] pb-24 pt-5">
          <button type="button" onClick={() => updateDraft({ step: Math.max(0, step - 1) })} disabled={step === 0 || submitting} className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#1C1A17]/25 px-6 text-sm font-medium text-[#1C1A17] transition-colors hover:border-[#B84A2E] hover:text-[#B84A2E] disabled:cursor-not-allowed disabled:opacity-35">
            ← {t("Retour")}
          </button>
          {step < 3 ? (
            <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2"><button type="button" onClick={() => updateDraft({ step: step + 1 })} disabled={!hydrated || !canAdvance()} className="pointer-events-auto inline-flex min-h-[48px] items-center justify-center gap-3 rounded-full bg-[#1C1A17] px-8 text-sm font-medium text-[#F3EFE6] shadow-lg transition-colors hover:bg-[#B84A2E] disabled:cursor-not-allowed disabled:opacity-60">
              {t(step === 0 ? "Préciser ma difficulté" : step === 1 ? "Choisir une situation" : "Définir mon objectif")} <span aria-hidden="true">→</span>
            </button></div>
          ) : (
            <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2"><button type="button" onClick={submit} disabled={submitting || !hydrated || !canAdvance()} className="pointer-events-auto inline-flex min-h-[48px] items-center justify-center gap-3 rounded-full bg-[#1C1A17] px-8 text-sm font-medium text-[#F3EFE6] shadow-lg transition-colors hover:bg-[#B84A2E] disabled:cursor-wait disabled:opacity-60">
              {t(submitting ? "Enregistrement…" : error ? "Réessayer" : "Voir mon parcours")} {!submitting && <span aria-hidden="true">→</span>}
            </button></div>
          )}
        </footer>
      </section>
    </ParcoursShell>
  );
}

function AnswerOption({ label, selected, onClick, number }: { label: string; selected: boolean; onClick: () => void; number?: string }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={`group flex min-h-[58px] w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors sm:px-5 ${selected ? "border-[#B84A2E] bg-[#B84A2E]/[0.055]" : "border-[#D8CFC0] bg-transparent hover:border-[#1C1A17]/55"}`}>
      {number && <span className={`w-6 shrink-0 text-xs tabular-nums ${selected ? "text-[#A94028]" : "text-[#6A665E]"}`}>{number}</span>}
      <span className="min-w-0 flex-1 text-sm leading-relaxed text-[#1C1A17] sm:text-[0.95rem]">{label}</span>
      <span aria-hidden="true" className={`ml-2 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${selected ? "border-[#B84A2E]" : "border-[#1C1A17]/30"}`}>
        {selected && <span className="h-2 w-2 rounded-full bg-[#B84A2E]" />}
      </span>
    </button>
  );
}
