"use client";

import { useRef, useState } from "react";

interface WebinarPlayerProps {
  youtubeId: string;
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

export function WebinarPlayer({ youtubeId }: WebinarPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const trackedRef = useRef(false);

  const sanitizedId = /^[a-zA-Z0-9_-]{6,20}$/.test(youtubeId)
    ? youtubeId
    : "Ggds9fEpaEo";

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

  return (
    <div className="space-y-4">
      <div className="relative aspect-video w-full overflow-hidden border border-[#D8CFC0]/20 bg-[#25221D]">
        {!isPlaying ? (
          <button
            type="button"
            onClick={handleStartVideo}
            aria-label="Lancer la présentation vidéo Bloom"
            className="group relative flex h-full w-full cursor-pointer flex-col items-center justify-center gap-5 px-6 text-center transition-colors hover:bg-[#2B2721]"
          >
            <span className="text-[0.6875rem] font-medium uppercase tracking-[0.26em] text-[#D9805F]">
              Présentation Bloom
            </span>

            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#D9805F]/70 bg-[#1C1A17]/80 transition-transform duration-300 group-hover:scale-105 group-hover:border-[#D9805F] sm:h-20 sm:w-20">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="ml-1 h-6 w-6 fill-[#F3EFE6]"
              >
                <path d="M8 5.5v13l10-6.5-10-6.5z" />
              </svg>
            </span>

            <span className="font-serif text-lg text-[#F3EFE6]/90 sm:text-xl">
              Regarder la présentation
            </span>
          </button>
        ) : (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${sanitizedId}?autoplay=1&rel=0`}
            title="Présentation vidéo Bloom — Découvre ce qui peut t’empêcher de t’exprimer librement"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        )}
      </div>

      <p className="text-xs leading-relaxed text-[#F3EFE6]/55">
        Vidéo hébergée via un service externe (YouTube, mode confidentialité
        renforcée). Le lecteur externe n’est chargé qu’à partir du moment où tu
        lances la lecture.
      </p>
    </div>
  );
}
