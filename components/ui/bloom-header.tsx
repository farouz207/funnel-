import Link from "next/link";
import { LanguageSwitch, LocalText } from "@/components/locale-provider";

export type JourneyStage =
  | "parcours"
  | "webinaire"
  | "guide"
  | "charisme"
  | "confirmation"
  | "confidentialite";

interface BloomHeaderProps {
  stage?: JourneyStage;
  theme?: "light" | "dark";
  rightAction?: {
    href: string;
    label: string;
  };
}

export function BloomHeader({
  theme = "light",
  rightAction,
}: BloomHeaderProps) {
  const isDark = theme === "dark";

  return (
    <header
      className={`flex items-center justify-between border-b pb-4 ${
        isDark ? "border-[#D8CFC0]/15" : "border-[#D8CFC0]"
      }`}
    >
      <span
        className={`font-serif text-lg tracking-wide ${
          isDark ? "text-[#F3EFE6]" : "text-[#1C1A17]"
        }`}
      >
        Bloom<span className={isDark ? "text-[#D9805F]" : "text-[#B84A2E]"}>.</span>
      </span>

      <div className="flex items-center gap-3 sm:gap-5">
      {rightAction && (
        <Link
          href={rightAction.href}
          className={`text-xs transition-colors ${
            isDark
              ? "text-[#F3EFE6]/65 hover:text-[#D9805F]"
              : "text-[#1C1A17]/65 hover:text-[#B84A2E]"
          }`}
        >
          <LocalText>{rightAction.label}</LocalText>
        </Link>
      )}
      <LanguageSwitch />
      </div>
    </header>
  );
}
