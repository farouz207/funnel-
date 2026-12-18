"use client";

import { motion } from "motion/react";
import Link from "next/link";
import type { EmpatheticMessage } from "@/lib/bloom/personalization";

interface EmpathyViewProps {
  message: EmpatheticMessage;
}

export function EmpathyView({ message }: EmpathyViewProps) {
  return (
    <section aria-live="polite" className="space-y-9 py-2 sm:py-4">
      <motion.header
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-3"
      >
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#B84A2E]">
          Ton bilan personnel
        </p>
        <h1 className="font-serif text-[1.95rem] leading-[1.14] text-[#1C1A17] sm:text-[2.55rem]">
          {message.heading}
        </h1>
        <p className="font-serif text-lg italic text-[#1C1A17]/75">
          {message.subtitle}
        </p>
      </motion.header>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-5 border-l-2 border-[#B84A2E] pl-5 text-base leading-[1.72] text-[#1C1A17]/85 sm:pl-7 sm:text-[1.0625rem]"
      >
        <p>
          {message.difficultyMirror} {message.situationEcho}
        </p>
        <p className="font-medium text-[#1C1A17]">{message.bloomCore}</p>
        <p className="text-[#1C1A17]/80">{message.goalOpening}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-5 border-t border-[#D8CFC0] pt-6"
      >
        <div className="space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#1C1A17]/55">
            Étape suivante
          </p>
          <p className="text-sm leading-relaxed text-[#1C1A17]/75">
            Prends quelques minutes pour regarder la présentation vidéo : elle
            met en lumière les mécanismes qui bloquent l’expression et comment
            reprendre confiance concrètement.
          </p>
        </div>

        <motion.div
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.985 }}
          transition={{ duration: 0.18 }}
          className="inline-block w-full sm:w-auto"
        >
          <Link
            href="/webinaire"
            className="inline-flex min-h-[52px] w-full items-center justify-center gap-3 rounded-full bg-[#1C1A17] px-9 py-3.5 text-sm font-medium tracking-wide text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] sm:w-auto"
          >
            <span>Accéder à la présentation vidéo</span>
            <span aria-hidden="true">→</span>
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
}
