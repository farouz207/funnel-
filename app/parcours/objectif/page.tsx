"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ParcoursShell } from "@/components/funnel/parcours-shell";
import { GoalStep } from "@/components/funnel/question-steps";
import {
  getOrCreateSessionId,
  hasValidWelcome,
  readAttribution,
  updateFunnelDraft,
  useFunnelDraft,
} from "@/lib/bloom/funnel-storage";
import type { EmpatheticMessage } from "@/lib/bloom/personalization";
import type { GoalId } from "@/lib/bloom/questionnaire";

export default function ObjectifPage() {
  const router = useRouter();
  const { draft, hydrated } = useFunnelDraft();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const idempotencyKeyRef = useRef<string | null>(null);

  const canRender =
    hydrated &&
    hasValidWelcome(draft) &&
    draft.difficulties.length > 0 &&
    draft.situations.length > 0;

  useEffect(() => {
    if (!hydrated) return;
    if (!hasValidWelcome(draft)) {
      router.replace("/parcours");
    } else if (draft.difficulties.length === 0) {
      router.replace("/parcours/difficultes");
    } else if (draft.situations.length === 0) {
      router.replace("/parcours/contextes");
    }
  }, [draft, hydrated, router]);

  function updateGoal(primaryGoal: GoalId) {
    updateFunnelDraft((prev) => ({ ...prev, primaryGoal }));
  }

  function updateNote(personalNote: string) {
    updateFunnelDraft((prev) => ({ ...prev, personalNote }));
  }

  async function handleSubmit() {
    if (isSubmitting || !draft.primaryGoal) return;

    setSubmitError(null);
    setIsSubmitting(true);

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = crypto.randomUUID();
    }

    try {
      const response = await fetch("/api/funnel/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          firstName: draft.firstName,
          email: draft.email,
          marketingConsent: draft.marketingConsent,
          difficulties: draft.difficulties,
          otherDifficulty: draft.difficulties.includes("other")
            ? draft.otherDifficulty
            : undefined,
          situations: draft.situations,
          primaryGoal: draft.primaryGoal,
          personalNote: draft.personalNote,
          idempotencyKey: idempotencyKeyRef.current,
          sessionId: getOrCreateSessionId(),
          attribution: readAttribution(),
          website: draft.website,
        }),
      });

      const payload = (await response.json()) as {
        message?: EmpatheticMessage;
        error?: string;
      };

      if (!response.ok || !payload.message) {
        setSubmitError(
          payload.error ||
            "Une erreur est survenue pendant l’enregistrement. Réessaie dans un instant.",
        );
        setIsSubmitting(false);
        return;
      }

      const empatheticMessage = payload.message;
      updateFunnelDraft((prev) => ({ ...prev, empatheticMessage }));
      router.push("/parcours/resultat");
    } catch {
      setSubmitError(
        "Connexion interrompue. Tes réponses sont intactes, tu peux réessayer.",
      );
      setIsSubmitting(false);
    }
  }

  if (!canRender) {
    return <ParcoursShell progressPercent={100}>{null}</ParcoursShell>;
  }

  return (
    <ParcoursShell progressPercent={100}>
      <GoalStep
        primaryGoal={draft.primaryGoal}
        personalNote={draft.personalNote}
        isSubmitting={isSubmitting}
        submitError={submitError}
        onChangeGoal={updateGoal}
        onChangeNote={updateNote}
        onBack={() => router.push("/parcours/contextes")}
        onSubmit={handleSubmit}
      />
    </ParcoursShell>
  );
}
