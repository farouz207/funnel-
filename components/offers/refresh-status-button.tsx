"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function RefreshStatusButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => router.refresh())}
      className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#1C1A17] bg-transparent px-7 py-2.5 text-sm font-medium text-[#1C1A17] transition-colors hover:bg-[#1C1A17] hover:text-[#F3EFE6] disabled:opacity-60"
    >
      <span>
        {isPending
          ? "Vérification en cours…"
          : "Actualiser le statut de ma commande"}
      </span>
    </button>
  );
}
