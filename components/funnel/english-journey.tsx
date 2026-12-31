import Link from "next/link";
import { EN_CHOICES, EN_NEED_LABELS } from "@/lib/bloom/locale";
import type { NeedId } from "@/lib/bloom/product-catalog";
import { getPersonalizedOfferButtonLabel } from "@/lib/bloom/product-catalog";
import { EN_TEXT } from "@/lib/bloom/locale";
import { FloatingAction } from "@/components/ui/floating-action";

const EXERCISES: Record<NeedId, string> = {
  self_knowledge: "Write down one recent decision and the value that influenced it.",
  confidence: "Choose one small task you have been avoiding and take the first step today.",
  resilience: "Name one recent setback, then write down one action within your control.",
  discipline: "Pick one habit and attach a two-minute version to an existing routine.",
  productivity: "Choose your most important task and reserve a focused slot for it today.",
  emotional_intelligence: "Name what you feel, pause, and choose how you want to respond.",
  relationships: "In your next conversation, summarize the other person's point before sharing yours.",
  wellbeing: "Identify one obligation you can reduce to make room for rest.",
  achievement: "Write down a goal and the smallest action that would move it forward.",
  meaning: "List three things that make a day feel meaningful to you.",
  communication: "Explain one idea in a single sentence, then add one concrete example.",
  charisma: "In your next conversation, ask an open question and listen to the answer.",
};

export function EnglishJourney({ needId, mode, firstName, productName, price, href }: {
  needId: NeedId;
  mode: "result" | "offer";
  firstName?: string | null;
  productName?: string | null;
  price?: string | null;
  href?: string | null;
}) {
  const outcomes = EN_CHOICES[needId].outcomes;
  const label = EN_NEED_LABELS[needId];
  const action = EN_TEXT[getPersonalizedOfferButtonLabel(needId)] ?? (mode === "result" ? "Explore my recommended resource" : "Review my order");
  return (
    <main className="mx-auto max-w-[760px] space-y-7 pb-24 pt-8 sm:pt-12">
      <header className="space-y-3 border-b border-[#D8CFC0] pb-7">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A94028]">{mode === "result" ? "Your personal results" : "Your recommended resource"}</p>
        <h1 className="font-serif text-4xl leading-tight sm:text-5xl">{mode === "result" ? `${firstName ? firstName + ", your" : "Your"} focus is ${label.toLowerCase()}` : productName ?? label}</h1>
        <p className="text-base leading-relaxed text-[#1C1A17]/75">{mode === "result" ? "Your answers point to these areas to work on." : `This resource relates to your goal of improving ${label.toLowerCase()}.`}</p>
        {price && <p className="font-medium">{price}</p>}
      </header>
      <section className="space-y-3">
        <h2 className="font-serif text-2xl">{mode === "result" ? "Your next goals" : "Topics to explore"}</h2>
        <ul className="space-y-2">{outcomes.map((outcome) => <li key={outcome} className="rounded-2xl border border-[#D8CFC0] px-4 py-3 text-sm">{outcome}</li>)}</ul>
      </section>
      {mode === "result" && <details className="rounded-2xl border border-[#D8CFC0] p-4"><summary className="cursor-pointer font-medium">Try a practical exercise</summary><p className="mt-3 text-sm">{EXERCISES[needId]}</p></details>}
      <p className="text-xs leading-relaxed text-[#1C1A17]/70">This educational resource does not replace professional support or guarantee results. Any purchase is optional.</p>
      {href && <><Link id="english-journey-action" href={href} className="inline-flex min-h-12 items-center rounded-full bg-[#1C1A17] px-6 text-sm font-medium text-[#F3EFE6]">{action} →</Link><FloatingAction targetId="english-journey-action" href={href} label={action} /></>}
    </main>
  );
}
