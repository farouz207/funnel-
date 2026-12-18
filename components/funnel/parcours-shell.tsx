"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

interface ParcoursShellProps {
  progressPercent?: number;
  children: ReactNode;
}

export function ParcoursShell({
  progressPercent = 0,
  children,
}: ParcoursShellProps) {
  const showProgressBar = progressPercent > 0;

  return (
    <div className="min-h-dvh bg-[#F3EFE6] text-[#1C1A17]">
      <div
        aria-hidden="true"
        className={`h-[2px] w-full bg-[#D8CFC0]/60 transition-opacity duration-300 ${
          showProgressBar ? "opacity-100" : "opacity-0"
        }`}
      >
        <div
          className="h-full bg-[#B84A2E] transition-[width] duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="mx-auto max-w-[680px] px-4 pt-4 sm:px-10 sm:pt-10">
        <header className="flex items-center justify-between border-b border-[#D8CFC0]/70 pb-3 sm:pb-4">
          <span className="text-xs font-medium uppercase tracking-[0.26em] text-[#1C1A17]">
            Bloom
          </span>
          <span className="text-[0.6875rem] uppercase tracking-[0.18em] text-[#1C1A17]/50">
            Parcours personnel
          </span>
        </header>
      </div>

      <main className="mx-auto max-w-[680px] px-4 pb-10 pt-5 sm:px-10 sm:pb-24 sm:pt-12">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
