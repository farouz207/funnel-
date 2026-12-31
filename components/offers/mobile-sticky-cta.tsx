"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useLocale } from "@/components/locale-provider";

interface MobileStickyCtaProps {
  targetId: string;
  priceFormatted: string;
  anchorPriceFormatted: string;
  ctaLabel: string;
  helperText?: string;
  variant?: "light" | "dark";
}

/**
 * Mobile-only sticky bottom CTA bar for sales pages.
 * Automatically hides once the target checkout form is visible in the viewport.
 */
export function MobileStickyCta({
  targetId,
  priceFormatted,
  anchorPriceFormatted,
  ctaLabel,
  helperText = "Accès après validation du paiement",
  variant = "light",
}: MobileStickyCtaProps) {
  const { t } = useLocale();
  const [isTargetVisible, setIsTargetVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsTargetVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.12 },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [targetId]);

  function handleJump() {
    const target = document.getElementById(targetId);
    if (!target) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    target.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "start",
    });
  }

  const isDark = variant === "dark";

  return (
    <AnimatePresence>
      {!isTargetVisible && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className={`fixed inset-x-0 bottom-0 z-30 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden ${
            isDark
              ? "border-[#D8CFC0]/20 bg-[#1C1A17] text-[#F3EFE6]"
              : "border-[#D8CFC0] bg-[#F3EFE6] text-[#1C1A17]"
          }`}
        >
          <div className="mx-auto flex max-w-[600px] items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-lg font-medium leading-none">
                  {priceFormatted}
                </span>
                <span
                  className={`text-xs line-through ${
                    isDark ? "text-[#F3EFE6]/45" : "text-[#1C1A17]/45"
                  }`}
                >
                  {anchorPriceFormatted}
                </span>
              </div>
              <p
                className={`mt-1 truncate text-[0.6875rem] ${
                  isDark ? "text-[#F3EFE6]/65" : "text-[#1C1A17]/65"
                }`}
              >
                {t(helperText)}
              </p>
            </div>

            <button
              type="button"
              onClick={handleJump}
              className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium tracking-wide transition-colors ${
                isDark
                  ? "bg-[#D9805F] text-[#1C1A17] active:bg-[#F3EFE6]"
                  : "bg-[#B84A2E] text-[#F3EFE6] active:bg-[#1C1A17]"
              }`}
            >
              <span>{t(ctaLabel)}</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
