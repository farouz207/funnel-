"use client";

import type { ReactNode } from "react";
import { useLocale } from "@/components/locale-provider";

export function LocaleAlternative({ children, english }: { children: ReactNode; english: ReactNode }) {
  const { locale } = useLocale();
  return <>{locale === "en" ? english : children}</>;
}
