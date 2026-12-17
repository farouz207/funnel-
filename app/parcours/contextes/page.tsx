"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ParcoursShell } from "@/components/funnel/parcours-shell";
import { SituationsStep } from "@/components/funnel/question-steps";
import {
  hasValidWelcome,
  updateFunnelDraft,
  useFunnelDraft,
} from "@/lib/bloom/funnel-storage";
import type { SituationId } from "@/lib/bloom/questionnaire";

export default function ContextesPage() {
  const router = useRouter();
  const { draft, hydrated } = useFunnelDraft();
  const canRender =
    hydrated && hasValidWelcome(draft) && draft.difficulties.length > 0;

  useEffect(() => {
    if (!hydrated) return;
    if (!hasValidWelcome(draft)) {
      router.replace("/parcours");
    } else if (draft.difficulties.length === 0) {
      router.replace("/parcours/difficultes");
    }
  }, [draft, hydrated, router]);

  function updateSituations(situations: SituationId[]) {
    updateFunnelDraft((prev) => ({ ...prev, situations }));
  }

  if (!canRender) {
    return <ParcoursShell progressPercent={66}>{null}</ParcoursShell>;
  }

  return (
    <ParcoursShell progressPercent={66}>
      <SituationsStep
        selected={draft.situations}
        onChangeSelected={updateSituations}
        onBack={() => router.push("/parcours/difficultes")}
        onNext={() => router.push("/parcours/objectif")}
      />
    </ParcoursShell>
  );
}
