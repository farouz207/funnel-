"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ParcoursShell } from "@/components/funnel/parcours-shell";
import { DifficultiesStep } from "@/components/funnel/question-steps";
import {
  hasValidWelcome,
  updateFunnelDraft,
  useFunnelDraft,
} from "@/lib/bloom/funnel-storage";
import type { DifficultyId } from "@/lib/bloom/questionnaire";

export default function DifficultesPage() {
  const router = useRouter();
  const { draft, hydrated } = useFunnelDraft();
  const canRender = hydrated && hasValidWelcome(draft);

  useEffect(() => {
    if (hydrated && !hasValidWelcome(draft)) {
      router.replace("/parcours");
    }
  }, [draft, hydrated, router]);

  function updateSelected(difficulties: DifficultyId[]) {
    updateFunnelDraft((prev) => ({ ...prev, difficulties }));
  }

  function updateOther(otherDifficulty: string) {
    updateFunnelDraft((prev) => ({ ...prev, otherDifficulty }));
  }

  if (!canRender) {
    return <ParcoursShell progressPercent={33}>{null}</ParcoursShell>;
  }

  return (
    <ParcoursShell progressPercent={33}>
      <DifficultiesStep
        selected={draft.difficulties}
        otherDifficulty={draft.otherDifficulty}
        onChangeSelected={updateSelected}
        onChangeOther={updateOther}
        onBack={() => router.push("/parcours")}
        onNext={() => router.push("/parcours/contextes")}
      />
    </ParcoursShell>
  );
}
