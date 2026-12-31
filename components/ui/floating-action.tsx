"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocale } from "@/components/locale-provider";

export function FloatingAction({ href, label, targetId }: { href: string; label: string; targetId?: string }) {
  const { t } = useLocale();
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (!targetId) return;
    const target = document.getElementById(targetId);
    if (!target || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => { if (entry) setHidden(entry.isIntersecting); });
    observer.observe(target);
    return () => observer.disconnect();
  }, [targetId]);

  if (hidden) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
      <Link href={href} className="pointer-events-auto inline-flex min-h-[48px] max-w-full items-center justify-center gap-3 rounded-full bg-[#1C1A17] px-6 py-3 text-center text-sm font-medium text-[#F3EFE6] shadow-lg transition-colors hover:bg-[#A94028] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B84A2E]">
        {t(label)} <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
