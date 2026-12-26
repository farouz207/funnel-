"use client";

import { useEffect, useRef } from "react";

export type UpsellAnalyticsAction = "page_view" | "accept_click" | "decline_click";

export interface UpsellAnalyticsPayload {
  action: UpsellAnalyticsAction;
  parentOrderId: string;
  isTest: boolean;
  productId: string;
  sequencePosition: number;
  copyVersion: string;
}

export function trackUpsellEvent(payload: UpsellAnalyticsPayload) {
  if (typeof window === "undefined") return;
  void fetch("/api/upsell/track", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...payload, eventId: crypto.randomUUID() }),
    keepalive: true,
  }).catch(() => undefined);
}

export function UpsellAnalytics({
  parentOrderId,
  isTest,
  productId,
  sequencePosition,
  copyVersion,
}: Omit<UpsellAnalyticsPayload, "action">) {
  const tracked = useRef(false);
  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    trackUpsellEvent({ action: "page_view", parentOrderId, isTest, productId, sequencePosition, copyVersion });
  }, [parentOrderId, isTest, productId, sequencePosition, copyVersion]);

  return null;
}
