import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getOrCreateSmartSessionId,
  INITIAL_SMART_FUNNEL_DRAFT,
  loadSmartFunnelDraft,
  readSmartAttribution,
  saveSmartFunnelDraft,
} from "./smart-funnel-storage";

describe("smart funnel session persistence", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("saves and reloads all four answers and lead fields within the browser session", () => {
    const values = new Map<string, string>();
    const fakeWindow = {
      sessionStorage: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value),
      },
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
      location: { search: "" },
    };
    vi.stubGlobal("window", fakeWindow);

    const draft = {
      ...INITIAL_SMART_FUNNEL_DRAFT,
      step: 3,
      primaryNeed: "confidence" as const,
      blockerId: "confidence_judgment",
      contextId: "confidence_work",
      outcomeId: "confidence_action",
      firstName: "Amina",
      email: "amina@example.com",
    };
    saveSmartFunnelDraft(draft);

    expect(loadSmartFunnelDraft()).toEqual(draft);
  });

  it("reuses a session id and stores campaign attribution", () => {
    const values = new Map<string, string>();
    const fakeWindow = {
      sessionStorage: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value),
      },
      location: { search: "?utm_source=instagram&utm_campaign=decembre" },
    };
    vi.stubGlobal("window", fakeWindow);

    const first = getOrCreateSmartSessionId();
    expect(getOrCreateSmartSessionId()).toBe(first);
    expect(first).toMatch(/^[0-9a-f-]{36}$/i);
    expect(readSmartAttribution()).toEqual({ utm_source: "instagram", utm_campaign: "decembre" });
    fakeWindow.location.search = "";
    expect(readSmartAttribution()).toEqual({ utm_source: "instagram", utm_campaign: "decembre" });
  });
});

