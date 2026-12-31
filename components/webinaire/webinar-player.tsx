"use client";

import { motion } from "motion/react";
import { useLocale } from "@/components/locale-provider";
import { useEffect, useId, useRef, useState } from "react";

interface WebinarPlayerProps {
  youtubeId: string;
  scrollTargetId?: string;
}

interface YouTubePlayerInstance {
  destroy?: () => void;
}

interface YouTubeGlobal {
  Player: new (
    elementId: string,
    options: {
      events?: {
        onStateChange?: (event: { data: number }) => void;
      };
    },
  ) => YouTubePlayerInstance;
  PlayerState?: {
    ENDED: number;
  };
}

declare global {
  interface Window {
    YT?: YouTubeGlobal;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const SESSION_STORAGE_KEY = "bloom_session_id";

function resolveSessionId(): string {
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

export function WebinarPlayer({
  youtubeId,
  scrollTargetId = "suite-parcours",
}: WebinarPlayerProps) {
  const { t } = useLocale();
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const trackedRef = useRef(false);
  const scrolledOnEndRef = useRef(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const playerRef = useRef<YouTubePlayerInstance | null>(null);
  const reactId = useId().replace(/:/g, "");
  const iframeDomId = `bloom-yt-player-${reactId}`;

  const sanitizedId = /^[a-zA-Z0-9_-]{6,20}$/.test(youtubeId)
    ? youtubeId
    : "Ggds9fEpaEo";

  const thumbnailUrl = `https://i.ytimg.com/vi/${sanitizedId}/hqdefault.jpg`;

  useEffect(() => {
    if (!isPlaying) return;

    function triggerScrollOnEnd() {
      if (scrolledOnEndRef.current) return;
      scrolledOnEndRef.current = true;
      setVideoEnded(true);

      const target = document.getElementById(scrollTargetId);
      if (!target) return;

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      target.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start",
      });
    }

    function attachYouTubePlayer() {
      if (!window.YT?.Player || !document.getElementById(iframeDomId)) {
        return;
      }
      playerRef.current = new window.YT.Player(iframeDomId, {
        events: {
          onStateChange: (event) => {
            // 0 = YT.PlayerState.ENDED
            if (event.data === 0) {
              triggerScrollOnEnd();
            }
          },
        },
      });
    }

    function handleMessage(event: MessageEvent) {
      if (
        !event.origin.includes("youtube-nocookie.com") &&
        !event.origin.includes("youtube.com")
      ) {
        return;
      }
      if (typeof event.data !== "string") return;
      try {
        const parsed = JSON.parse(event.data) as {
          event?: string;
          info?: { playerState?: number };
        };
        if (
          parsed.event === "infoDelivery" &&
          parsed.info?.playerState === 0
        ) {
          triggerScrollOnEnd();
        }
      } catch {
        // Ignore non-JSON postMessages
      }
    }

    window.addEventListener("message", handleMessage);

    if (window.YT?.Player) {
      attachYouTubePlayer();
    } else {
      const previousReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previousReady?.();
        attachYouTubePlayer();
      };

      const existingScript = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]',
      );
      if (!existingScript) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        document.head.appendChild(script);
      }
    }

    return () => {
      window.removeEventListener("message", handleMessage);
      playerRef.current?.destroy?.();
      playerRef.current = null;
    };
  }, [iframeDomId, isPlaying, scrollTargetId]);

  function handleStartVideo() {
    setIsPlaying(true);

    if (trackedRef.current) return;
    trackedRef.current = true;

    const sessionId = resolveSessionId();
    void fetch("/api/events/track", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        eventType: "webinar_started",
        sessionId,
      }),
      keepalive: true,
    }).catch(() => {
      // Non-blocking telemetry
    });
  }

  const originParam =
    typeof window !== "undefined"
      ? `&origin=${encodeURIComponent(window.location.origin)}`
      : "";

  return (
    <div className="space-y-3.5">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#D8CFC0]/25 bg-[#25221D]">
        {!isPlaying ? (
          <motion.button
            type="button"
            onClick={handleStartVideo}
            whileHover={{ scale: 1.005 }}
            whileTap={{ scale: 0.995 }}
            transition={{ duration: 0.2 }}
            aria-label={t("Lancer la présentation vidéo Bloom")}
            className="group relative flex h-full w-full cursor-pointer flex-col items-center justify-center gap-5 px-6 text-center"
          >
            {/* Miniature réelle avec voile éditorial sombre */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={thumbnailUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover opacity-35 grayscale-[25%] transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#1C1A17]/90 via-[#1C1A17]/65 to-[#1C1A17]/80"
            />

            <span className="relative z-10 text-[0.6875rem] font-medium uppercase tracking-[0.26em] text-[#D9805F]">
              Présentation Bloom
            </span>

            <span className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full border border-[#D9805F]/80 bg-[#1C1A17]/85 transition-transform duration-300 group-hover:scale-105 group-hover:border-[#F3EFE6] sm:h-20 sm:w-20">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="ml-1 h-6 w-6 fill-[#F3EFE6]"
              >
                <path d="M8 5.5v13l10-6.5-10-6.5z" />
              </svg>
            </span>

            <span className="relative z-10 font-serif text-xl text-[#F3EFE6] sm:text-2xl">
              {t("Lancer la présentation vidéo")}
            </span>
          </motion.button>
        ) : (
          <iframe
            ref={iframeRef}
            id={iframeDomId}
            src={`https://www.youtube-nocookie.com/embed/${sanitizedId}?autoplay=1&rel=0&enablejsapi=1${originParam}`}
            title={t("Présentation vidéo Bloom — Découvre ce qui peut t’empêcher de t’exprimer librement")}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs leading-relaxed text-[#F3EFE6]/55">
        <p>
          Lecteur externe YouTube (mode confidentialité renforcée) : aucune
          donnée n’est envoyée au lecteur avant ton clic.
        </p>
        {videoEnded && (
          <span className="text-[#D9805F]">
            Présentation terminée — découvre la suite ci-dessous.
          </span>
        )}
      </div>
    </div>
  );
}
