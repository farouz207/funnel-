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

      <main className="mx-auto flex min-h-[calc(100dvh-2px)] max-w-[680px] flex-col px-6 py-12 sm:px-10 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="my-auto"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
