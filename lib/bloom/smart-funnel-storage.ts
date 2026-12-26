"use client";

import { useSyncExternalStore } from "react";
import type { NeedId } from "./product-catalog";

export interface SmartFunnelDraft {
  step: number;
  primaryNeed: NeedId | "";
  blockerId: string;
  contextId: string;
  outcomeId: string;
  firstName: string;
  email: string;
  marketingConsent: boolean;
  website: string;
}

export const INITIAL_SMART_FUNNEL_DRAFT: SmartFunnelDraft = {
  step: 0,
  primaryNeed: "",
  blockerId: "",
  contextId: "",
  outcomeId: "",
  firstName: "",
  email: "",
  marketingConsent: false,
  website: "",
};

const DRAFT_KEY = "bloom_smart_funnel_draft_v1";
const SESSION_KEY = "bloom_session_id";
const ATTRIBUTION_KEY = "bloom_attribution";
const STARTED_KEY = "bloom_smart_questionnaire_started";
const CHANGE_EVENT = "bloom-smart-funnel-draft-change";

let snapshotRaw: string | null | undefined;
let snapshotDraft = INITIAL_SMART_FUNNEL_DRAFT;

export function loadSmartFunnelDraft(): SmartFunnelDraft {
  if (typeof window === "undefined") return INITIAL_SMART_FUNNEL_DRAFT;
  try {
    const raw = window.sessionStorage.getItem(DRAFT_KEY);
    if (raw === snapshotRaw) return snapshotDraft;
    snapshotRaw = raw;
    const parsed = raw ? (JSON.parse(raw) as Partial<SmartFunnelDraft>) : {};
    snapshotDraft = {
      ...INITIAL_SMART_FUNNEL_DRAFT,
      ...parsed,
      step: typeof parsed.step === "number" ? Math.min(3, Math.max(0, parsed.step)) : 0,
      primaryNeed: typeof parsed.primaryNeed === "string" ? parsed.primaryNeed as NeedId : "",
      blockerId: typeof parsed.blockerId === "string" ? parsed.blockerId : "",
      contextId: typeof parsed.contextId === "string" ? parsed.contextId : "",
      outcomeId: typeof parsed.outcomeId === "string" ? parsed.outcomeId : "",
      firstName: typeof parsed.firstName === "string" ? parsed.firstName : "",
      email: typeof parsed.email === "string" ? parsed.email : "",
      marketingConsent: parsed.marketingConsent === true,
      website: typeof parsed.website === "string" ? parsed.website : "",
    };
    return snapshotDraft;
  } catch {
    snapshotRaw = null;
    snapshotDraft = INITIAL_SMART_FUNNEL_DRAFT;
    return snapshotDraft;
  }
}

export function saveSmartFunnelDraft(draft: SmartFunnelDraft): void {
  if (typeof window === "undefined") return;
  const raw = JSON.stringify(draft);
  try {
    window.sessionStorage.setItem(DRAFT_KEY, raw);
    snapshotRaw = raw;
    snapshotDraft = draft;
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // The questionnaire remains usable if browser storage is unavailable.
  }
}

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useSmartFunnelDraft() {
  return useSyncExternalStore(subscribe, loadSmartFunnelDraft, () => INITIAL_SMART_FUNNEL_DRAFT);
}

export function useSmartFunnelHydrated() {
  return useSyncExternalStore(() => () => {}, () => true, () => false);
}

export function getOrCreateSmartSessionId(): string {
  if (typeof window === "undefined") return crypto.randomUUID();
  const existing = window.sessionStorage.getItem(SESSION_KEY);
  if (existing && /^[0-9a-f-]{36}$/i.test(existing)) return existing;
  const id = crypto.randomUUID();
  window.sessionStorage.setItem(SESSION_KEY, id);
  return id;
}

export function readSmartAttribution(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const attribution: Record<string, string> = {};
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content"]) {
    const value = params.get(key);
    if (value) attribution[key] = value;
  }
  if (Object.keys(attribution).length) {
    try {
      window.sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(attribution));
    } catch {
      return attribution;
    }
    return attribution;
  }
  try {
    const stored = window.sessionStorage.getItem(ATTRIBUTION_KEY);
    const parsed = stored ? JSON.parse(stored) as Record<string, unknown> : {};
    const attribution: Record<string, string> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === "string") attribution[key] = value;
    }
    return attribution;
  } catch {
    return {};
  }
}

export function trackSmartQuestionnaireStarted(sessionId: string): void {
  if (typeof window === "undefined" || window.sessionStorage.getItem(STARTED_KEY) === "1") return;
  window.sessionStorage.setItem(STARTED_KEY, "1");
  void fetch("/api/events/track", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ eventType: "questionnaire_started", sessionId }),
    keepalive: true,
  }).catch(() => {});
}

