import "server-only";
import { cookies } from "next/headers";
import { BLOOM_SESSION_COOKIE } from "@/lib/bloom/cookies";
import { verifySessionToken } from "@/lib/bloom/session-token";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import type { DecisionResult, PersonalizationAnswers } from "@/lib/bloom/decision-engine";

export interface StoredPersonalization {
  responseId: string;
  firstName: string;
  answers: PersonalizationAnswers;
  decision: DecisionResult;
  contactId: string;
  sessionId: string;
}

function isDecisionResult(value: unknown): value is DecisionResult {
  if (!value || typeof value !== "object") return false;
  const result = value as Partial<DecisionResult>;
  return typeof result.primary_need === "string"
    && Array.isArray(result.secondary_needs)
    && typeof result.primary_product_id === "string"
    && Array.isArray(result.secondary_product_ids)
    && typeof result.problem_summary === "string"
    && typeof result.desired_outcome === "string"
    && typeof result.educational_module_id === "string"
    && typeof result.recommendation_reason === "string";
}

export async function getPersonalizationForCurrentSession(): Promise<StoredPersonalization | null> {
  const secret = process.env.BLOOM_SESSION_SECRET;
  if (!secret || secret.length < 16) return null;
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(BLOOM_SESSION_COOKIE)?.value, secret);
  if (!session) return null;

  return getPersonalizationForSession(session.contactId, session.sessionId);
}

export async function getPersonalizationForSession(contactId: string, sessionId: string): Promise<StoredPersonalization | null> {
  try {
    const supabase = getSupabaseAdminClient();
    const [{ data: response, error: responseError }, { data: contact, error: contactError }] = await Promise.all([
      supabase.from("questionnaire_responses")
        .select("id, answers, decision_result")
        .eq("session_id", sessionId)
        .eq("contact_id", contactId)
        .order("submitted_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase.from("contacts").select("first_name").eq("id", contactId).maybeSingle(),
    ]);
    if (responseError || contactError || !response || !contact || !isDecisionResult(response.decision_result)) return null;
    const answers = response.answers as Partial<PersonalizationAnswers> | null;
    if (!answers?.primaryNeed || !answers.blockerId || !answers.contextId || !answers.outcomeId) return null;
    return {
      responseId: response.id,
      firstName: contact.first_name,
      answers: answers as PersonalizationAnswers,
      decision: response.decision_result,
      contactId,
      sessionId,
    };
  } catch {
    return null;
  }
}

