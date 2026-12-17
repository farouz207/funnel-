"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { EmpatheticMessage } from "@/lib/bloom/personalization";
import type {
  DifficultyId,
  GoalId,
  SituationId,
} from "@/lib/bloom/questionnaire";
import { EmpathyView } from "./empathy-view";
import { DifficultiesStep, GoalStep, SituationsStep } from "./question-steps";
import { WelcomeStep, type WelcomeValues } from "./welcome-step";

type FunnelStage = "welcome" | "q1" | "q2" | "q3" | "empathy";

interface AttributionParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
}

const SESSION_STORAGE_KEY = "bloom_session_id";
const ATTRIBUTION_STORAGE_KEY = "bloom_attribution";

function getOrCreateSessionId(): string {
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

function readAttribution(): AttributionParams {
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

const PROGRESS_WIDTH: Record<FunnelStage, number> = {
  welcome: 0,
  q1: 33,
  q2: 66,
  q3: 100,
  empathy: 100,
};

export function ParcoursFlow() {
  const [stage, setStage] = useState<FunnelStage>("welcome");
  const [welcome, setWelcome] = useState<WelcomeValues>({
    firstName: "",
    email: "",
    marketingConsent: false,
    website: "",
  });
  const [difficulties, setDifficulties] = useState<DifficultyId[]>([]);
  const [otherDifficulty, setOtherDifficulty] = useState("");
  const [situations, setSituations] = useState<SituationId[]>([]);
  const [primaryGoal, setPrimaryGoal] = useState<GoalId | null>(null);
  const [personalNote, setPersonalNote] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [empatheticMessage, setEmpatheticMessage] =
    useState<EmpatheticMessage | null>(null);

  const sessionIdRef = useRef<string | null>(null);
  const idempotencyKeyRef = useRef<string | null>(null);
  const startedTrackedRef = useRef(false);
  const attributionRef = useRef<AttributionParams>({});

  useEffect(() => {
    sessionIdRef.current = getOrCreateSessionId();
    attributionRef.current = readAttribution();
  }, []);

  function trackQuestionnaireStarted() {
    if (startedTrackedRef.current) return;
    startedTrackedRef.current = true;

    const sessionId = sessionIdRef.current ?? getOrCreateSessionId();
    sessionIdRef.current = sessionId;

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

  function transitionTo(next: FunnelStage) {
    setStage(next);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  async function handleFinalSubmit() {
    if (isSubmitting || !primaryGoal) return;

    setSubmitError(null);
    setIsSubmitting(true);

    const sessionId = sessionIdRef.current ?? getOrCreateSessionId();
    sessionIdRef.current = sessionId;

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = crypto.randomUUID();
    }

    try {
      const response = await fetch("/api/funnel/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          firstName: welcome.firstName,
          email: welcome.email,
          marketingConsent: welcome.marketingConsent,
          difficulties,
          otherDifficulty: difficulties.includes("other")
            ? otherDifficulty
            : undefined,
          situations,
          primaryGoal,
          personalNote,
          idempotencyKey: idempotencyKeyRef.current,
          sessionId,
          attribution: attributionRef.current,
          website: welcome.website,
        }),
      });

      const payload = (await response.json()) as {
        message?: EmpatheticMessage;
        error?: string;
      };

      if (!response.ok || !payload.message) {
        setSubmitError(
          payload.error ||
            "Une erreur est survenue pendant l’enregistrement. Réessaie dans un instant.",
        );
        return;
      }

      setEmpatheticMessage(payload.message);
      transitionTo("empathy");
    } catch {
      setSubmitError(
        "Connexion interrompue. Tes réponses sont intactes, tu peux réessayer.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const showProgressBar = stage === "q1" || stage === "q2" || stage === "q3";

  return (
    <div className="min-h-dvh bg-[#F3EFE6] text-[#1C1A17]">
      {/* Thin editorial progress bar */}
      <div
        aria-hidden="true"
        className={`h-[2px] w-full bg-[#D8CFC0]/60 transition-opacity duration-300 ${
          showProgressBar ? "opacity-100" : "opacity-0"
        }`}
      >
        <div
          className="h-full bg-[#B84A2E] transition-[width] duration-300 ease-out"
          style={{ width: `${PROGRESS_WIDTH[stage]}%` }}
        />
      </div>

      <main className="mx-auto flex min-h-[calc(100dvh-2px)] max-w-[680px] flex-col px-6 py-12 sm:px-10 sm:py-16">
        <div className="my-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={stage}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              {stage === "welcome" && (
                <WelcomeStep
                  values={welcome}
                  onChange={setWelcome}
                  onNext={() => {
                    trackQuestionnaireStarted();
                    transitionTo("q1");
                  }}
                />
              )}

              {stage === "q1" && (
                <DifficultiesStep
                  selected={difficulties}
                  otherDifficulty={otherDifficulty}
                  onChangeSelected={setDifficulties}
                  onChangeOther={setOtherDifficulty}
                  onBack={() => transitionTo("welcome")}
                  onNext={() => transitionTo("q2")}
                />
              )}

              {stage === "q2" && (
                <SituationsStep
                  selected={situations}
                  onChangeSelected={setSituations}
                  onBack={() => transitionTo("q1")}
                  onNext={() => transitionTo("q3")}
                />
              )}

              {stage === "q3" && (
                <GoalStep
                  primaryGoal={primaryGoal}
                  personalNote={personalNote}
                  isSubmitting={isSubmitting}
                  submitError={submitError}
                  onChangeGoal={setPrimaryGoal}
                  onChangeNote={setPersonalNote}
                  onBack={() => transitionTo("q2")}
                  onSubmit={handleFinalSubmit}
                />
              )}

              {stage === "empathy" && empatheticMessage && (
                <EmpathyView message={empatheticMessage} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
