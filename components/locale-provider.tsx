"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { EN_CHOICES, EN_TEXT, localeFromLanguages, type Locale } from "@/lib/bloom/locale";
import { getNeedConfig } from "@/lib/bloom/smart-funnel";
import { UI_EN } from "@/lib/bloom/ui-translations";
import type { NeedId } from "@/lib/bloom/product-catalog";

const STORAGE_KEY = "bloom_language";
type ChoiceKind = "blockers" | "contexts" | "outcomes";
interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (text: string) => string;
  choice: (need: NeedId, kind: ChoiceKind, id: string, fallback: string) => string;
}
const LanguageContext = createContext<LanguageContextValue>({
  locale: "fr", setLocale: () => {}, t: (text) => text,
  choice: (_need, _kind, _id, fallback) => fallback,
});

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, updateLocale] = useState<Locale>("fr");

  useEffect(() => {
    let active = true;
    let saved: string | null = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch {}
    if (saved === "fr" || saved === "en") {
      updateLocale(saved);
      return;
    }
    const browser = localeFromLanguages(navigator.languages?.length ? navigator.languages : [navigator.language]);
    updateLocale(browser);
    void fetch("/api/locale", { cache: "no-store" }).then((response) => response.json())
      .then((data: { locale?: Locale | null }) => {
        let manual = false;
        try { manual = Boolean(localStorage.getItem(STORAGE_KEY)); } catch {}
        if (active && !manual && (data.locale === "fr" || data.locale === "en")) updateLocale(data.locale);
      }).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => { document.documentElement.lang = locale; }, [locale]);

  function setLocale(next: Locale) {
    updateLocale(next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch {}
  }

  function t(text: string) {
    if (locale !== "en") return text;
    if (text.startsWith("Obtenir — ")) return `Get it — ${text.slice(10)}`;
    if (text.startsWith("Tester la commande")) return "Test the order";
    if (text.startsWith("Payer ") && text.endsWith(" avec Chariow")) return `Pay for ${text.slice(6, -13)} with Chariow`;
    if (text.startsWith("Confirmer ") && text.endsWith(" en mode test")) return `Confirm ${text.slice(10, -13)} in test mode`;
    return EN_TEXT[text] ?? UI_EN[text] ?? text;
  }

  function choice(need: NeedId, kind: ChoiceKind, id: string, fallback: string) {
    if (locale !== "en") return fallback;
    const index = getNeedConfig(need)?.[kind].findIndex((item) => item.id === id) ?? -1;
    return EN_CHOICES[need][kind][index] ?? fallback;
  }

  return <LanguageContext.Provider value={{ locale, setLocale, t, choice }}>{children}</LanguageContext.Provider>;
}

export function useLocale() { return useContext(LanguageContext); }

export function LocalText({ children }: { children: string }) {
  const { t } = useLocale();
  return <>{t(children)}</>;
}

export function LanguageSwitch() {
  const { locale, setLocale } = useLocale();
  return (
    <div role="group" aria-label={locale === "fr" ? "Langue" : "Language"} className="inline-flex rounded-full border border-[#B8AD9C] p-0.5 text-xs">
      {(["fr", "en"] as const).map((language) => (
        <button key={language} type="button" aria-pressed={locale === language} onClick={() => setLocale(language)}
          className={`min-h-8 rounded-full px-3 font-medium ${locale === language ? "bg-[#1C1A17] text-[#F3EFE6]" : "text-inherit"}`}>
          {language.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
