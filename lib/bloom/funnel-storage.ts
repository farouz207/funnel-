"use client";

import { useSyncExternalStore } from "react";
import type { EmpatheticMessage } from "@/lib/bloom/personalization";
import type {
  DifficultyId,
  GoalId,
  SituationId,
} from "@/lib/bloom/questionnaire";

export interface AttributionParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
}

export interface FunnelDraft {
  firstName: string;
  email: string;
  marketingConsent: boolean;
  website: string;
  difficulties: DifficultyId[];
  otherDifficulty: string;
  situations: SituationId[];
  primaryGoal: GoalId | null;
  personalNote: string;
  empatheticMessage: EmpatheticMessage | null;
}

export const INITIAL_FUNNEL_DRAFT: FunnelDraft = {
  firstName: "",
  email: "",
  marketingConsent: false,
  website: "",
  difficulties: [],
  otherDifficulty: "",
  situations: [],
  primaryGoal: null,
  personalNote: "",
  empatheticMessage: null,
};

const DRAFT_STORAGE_KEY = "bloom_funnel_draft_v1";
const SESSION_STORAGE_KEY = "bloom_session_id";
const ATTRIBUTION_STORAGE_KEY = "bloom_attribution";
const STARTED_TRACKED_KEY = "bloom_started_tracked";
const DRAFT_EVENT = "bloom-funnel-draft-change";

let cachedRawDraft: string | null = null;
let cachedParsedDraft: FunnelDraft = INITIAL_FUNNEL_DRAFT;

export function loadFunnelDraft(): FunnelDraft {
  if (typeof window === "undefined") {
    return INITIAL_FUNNEL_DRAFT;
  }
  try {
    const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (raw === cachedRawDraft) {
      return cachedParsedDraft;
    }
    cachedRawDraft = raw;
    if (!raw) {
      cachedParsedDraft = INITIAL_FUNNEL_DRAFT;
      return cachedParsedDraft;
    }
    const parsed = JSON.parse(raw) as Partial<FunnelDraft>;
    cachedParsedDraft = {
      ...INITIAL_FUNNEL_DRAFT,
      ...parsed,
      difficulties: Array.isArray(parsed.difficulties)
        ? parsed.difficulties
        : [],
      situations: Array.isArray(parsed.situations) ? parsed.situations : [],
    };
    return cachedParsedDraft;
  } catch {
    return INITIAL_FUNNEL_DRAFT;
  }
}

export function saveFunnelDraft(next: FunnelDraft): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(next);
    cachedRawDraft = serialized;
    cachedParsedDraft = next;
    window.sessionStorage.setItem(DRAFT_STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(DRAFT_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function updateFunnelDraft(
  updater: (prev: FunnelDraft) => FunnelDraft,
): void {
  saveFunnelDraft(updater(loadFunnelDraft()));
}

function subscribeToDraft(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  window.addEventListener(DRAFT_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(DRAFT_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useFunnelDraft(): { draft: FunnelDraft; hydrated: boolean } {
  const draft = useSyncExternalStore(
    subscribeToDraft,
    loadFunnelDraft,
    () => INITIAL_FUNNEL_DRAFT,
  );
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  return { draft, hydrated };
}

export function useIsClientHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function hasValidWelcome(draft: FunnelDraft): boolean {
  return (
    draft.firstName.trim().length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())
  );
}

export function getOrCreateSessionId(): string {
  if (typeof window === "undefined") {
    return crypto.randomUUID();
  }
  const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
  if (existing) {
    return existing;
  }
  const created = crypto.randomUUID();
  window.sessionStorage.setItem(SESSION_STORAGE_KEY, created);
  return created;
}

export function readAttribution(): AttributionParams {
  if (typeof window === "undefined") {
    return {};
  }

  const params = new URLSearchParams(window.location.search);
  const fromUrl: AttributionParams = {
    utm_source: params.get("utm_source") || undefined,
    utm_medium: params.get("utm_medium") || undefined,
    utm_campaign: params.get("utm_campaign") || undefined,
    utm_content: params.get("utm_content") || undefined,
  };

  const hasUrlUtm = Object.values(fromUrl).some(Boolean);
  if (hasUrlUtm) {
    window.sessionStorage.setItem(
      ATTRIBUTION_STORAGE_KEY,
      JSON.stringify(fromUrl),
    );
    return fromUrl;
  }

  try {
    const stored = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    return stored ? (JSON.parse(stored) as AttributionParams) : {};
  } catch {
    return {};
  }
}

export function trackQuestionnaireStartedOnce(): void {
  if (typeof window === "undefined") return;
  if (window.sessionStorage.getItem(STARTED_TRACKED_KEY) === "1") return;
  window.sessionStorage.setItem(STARTED_TRACKED_KEY, "1");

  const sessionId = getOrCreateSessionId();
  void fetch("/api/events/track", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      eventType: "questionnaire_started",
      sessionId,
    }),
    keepalive: true,
  }).catch(() => {
    // Non-blocking telemetry
  });
}
