"use client";

import Link from "next/link";
import type { EmpatheticMessage } from "@/lib/bloom/personalization";

interface EmpathyViewProps {
  message: EmpatheticMessage;
}

export function EmpathyView({ message }: EmpathyViewProps) {
  return (
    <section
      aria-live="polite"
      className="space-y-9 py-4 sm:py-8"
    >
      <header className="space-y-3">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#B84A2E]">
          Bloom
        </p>
        <h1 className="font-serif text-3xl leading-[1.15] text-[#1C1A17] sm:text-[2.5rem]">
          {message.heading}
        </h1>
        <p className="font-serif text-lg italic text-[#1C1A17]/75">
          {message.subtitle}
        </p>
      </header>

      <div className="space-y-5 border-l-2 border-[#B84A2E] pl-5 text-base leading-[1.7] text-[#1C1A17]/85 sm:pl-7 sm:text-[1.0625rem]">
        <p>
          {message.difficultyMirror} {message.situationEcho}
        </p>
        <p className="font-medium text-[#1C1A17]">{message.bloomCore}</p>
        <p className="text-[#1C1A17]/80">{message.goalOpening}</p>
      </div>

      <div className="pt-3">
        <Link
          href="/webinaire"
          className="inline-flex min-h-[50px] w-full items-center justify-center gap-3 bg-[#1C1A17] px-8 py-3.5 text-sm font-medium tracking-wide text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] sm:w-auto"
        >
          <span>Accéder à la présentation vidéo</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
