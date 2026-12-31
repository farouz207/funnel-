"use client";

import { useEffect } from "react";

export function MagneticPointer() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let point: { x: number; y: number } | null = null;
    let current: HTMLElement | null = null;

    function reset() {
      if (current) {
        current.style.removeProperty("--magnetic-x");
        current.style.removeProperty("--magnetic-y");
        current.classList.remove("bloom-magnetic-active");
        current = null;
      }
    }

    function update() {
      frame = 0;
      if (!point || !fine.matches || reduced.matches) { reset(); return; }
      let nearest: HTMLElement | null = null;
      let distance = 56;
      let dx = 0;
      let dy = 0;
      for (const element of document.querySelectorAll<HTMLElement>("button:not(:disabled), a.rounded-full, [data-magnetic]")) {
        if (element.getAttribute("aria-disabled") === "true") continue;
        const rect = element.getBoundingClientRect();
        if (!rect.width || !rect.height) continue;
        const gapX = Math.max(rect.left - point.x, 0, point.x - rect.right);
        const gapY = Math.max(rect.top - point.y, 0, point.y - rect.bottom);
        const gap = Math.hypot(gapX, gapY);
        if (gap < distance) {
          nearest = element;
          distance = gap;
          dx = point.x - (rect.left + rect.width / 2);
          dy = point.y - (rect.top + rect.height / 2);
        }
      }
      if (nearest !== current) reset();
      if (!nearest) return;
      current = nearest;
      const strength = (1 - distance / 56) * 0.075;
      const clamp = (value: number) => Math.max(-7, Math.min(7, value * strength));
      nearest.classList.add("bloom-magnetic-active");
      nearest.style.setProperty("--magnetic-x", `${clamp(dx)}px`);
      nearest.style.setProperty("--magnetic-y", `${clamp(dy)}px`);
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !fine.matches || reduced.matches) return;
      point = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(update);
    }
    function clear() {
      point = null;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      reset();
    }
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", clear);
    window.addEventListener("scroll", clear, { passive: true });
    window.addEventListener("blur", clear);
    fine.addEventListener("change", clear);
    reduced.addEventListener("change", clear);
    return () => {
      clear();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", clear);
      window.removeEventListener("scroll", clear);
      window.removeEventListener("blur", clear);
      fine.removeEventListener("change", clear);
      reduced.removeEventListener("change", clear);
    };
  }, []);
  return null;
}
