"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { EmpathyView } from "@/components/funnel/empathy-view";
import { ParcoursShell } from "@/components/funnel/parcours-shell";
import { useFunnelDraft } from "@/lib/bloom/funnel-storage";
import type { EmpatheticMessage } from "@/lib/bloom/personalization";

interface ResultatPageClientProps {
  serverMessage: EmpatheticMessage | null;
}

export function ResultatPageClient({ serverMessage }: ResultatPageClientProps) {
  const router = useRouter();
  const { draft, hydrated } = useFunnelDraft();
  const activeMessage = serverMessage || (hydrated ? draft.empatheticMessage : null);

  useEffect(() => {
    if (serverMessage) return;
    if (hydrated && !draft.empatheticMessage) {
      router.replace("/parcours");
    }
  }, [draft.empatheticMessage, hydrated, router, serverMessage]);

  if (!activeMessage) {
    return <ParcoursShell progressPercent={0}>{null}</ParcoursShell>;
  }

  return (
    <ParcoursShell progressPercent={0}>
      <EmpathyView message={activeMessage} />
    </ParcoursShell>
  );
}
