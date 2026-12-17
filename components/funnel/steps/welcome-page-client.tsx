"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ParcoursShell } from "@/components/funnel/parcours-shell";
import {
  WelcomeStep,
  type WelcomeValues,
} from "@/components/funnel/welcome-step";
import {
  readAttribution,
  trackQuestionnaireStartedOnce,
  updateFunnelDraft,
  useFunnelDraft,
} from "@/lib/bloom/funnel-storage";

export function WelcomePageClient() {
  const router = useRouter();
  const { draft } = useFunnelDraft();

  useEffect(() => {
    readAttribution();
  }, []);

  function handleChange(nextWelcome: WelcomeValues) {
    updateFunnelDraft((prev) => ({ ...prev, ...nextWelcome }));
  }

  function handleNext() {
    trackQuestionnaireStartedOnce();
    router.push("/parcours/difficultes");
  }

  return (
    <ParcoursShell progressPercent={0}>
      <WelcomeStep
        values={{
          firstName: draft.firstName,
          email: draft.email,
          marketingConsent: draft.marketingConsent,
          website: draft.website,
        }}
        onChange={handleChange}
        onNext={handleNext}
      />
    </ParcoursShell>
  );
}
