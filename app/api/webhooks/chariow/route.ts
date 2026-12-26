import { NextResponse, type NextRequest } from "next/server";
import { isRealPaymentsEnabled } from "@/lib/bloom/commerce-mode";
import { resolveOfferCodeByProductId } from "@/lib/bloom/offers";
import { getCatalogProduct } from "@/lib/bloom/product-catalog";
import { normalizeEmail } from "@/lib/bloom/validation";
import {
  normalizeChariowSaleStatus,
  verifyChariowWebhookSignature,
} from "@/lib/chariow/webhook";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

interface ChariowPulsePayload {
  event?: string;
  data?: ChariowSaleData;
  sale?: {
    id?: string;
    status?: string;
    amount?: number | { value?: number; currency?: string };
    currency?: string;
    custom_metadata?: Record<string, unknown> | null;
  };
  customer?: { email?: string; first_name?: string };
  product?: { id?: string };
}

interface ChariowSaleData {
  id?: string;
  status?: string;
  amount?: number | { value?: number; currency?: string };
  currency?: string;
  custom_metadata?: Record<string, unknown> | null;
  customer?: { email?: string; first_name?: string };
  product?: { id?: string };
}

export async function POST(request: NextRequest) {
  if (!isRealPaymentsEnabled()) {
    return NextResponse.json(
      { received: true, processed: false, reason: "payments_disabled" },
      { status: 200 },
    );
  }

  const webhookSecret = process.env.CHARIOW_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("[bloom][chariow-webhook] CHARIOW_WEBHOOK_SECRET missing");
    return NextResponse.json(
      { error: "Webhook non configuré." },
      { status: 503 },
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-chariow-signature");

  if (!verifyChariowWebhookSignature(rawBody, signature, webhookSecret)) {
    return NextResponse.json(
      { error: "Signature invalide." },
      { status: 403 },
    );
  }

  let payload: ChariowPulsePayload;
  try {
    payload = JSON.parse(rawBody) as ChariowPulsePayload;
  } catch {
    return NextResponse.json({ error: "Payload invalide." }, { status: 400 });
  }

  const deliveryId = request.headers.get("x-pulse-delivery-id");
  const pulseEvent =
    request.headers.get("x-pulse-event") || payload.event || "";
  const sale: ChariowSaleData | undefined = payload.data ??
    (payload.sale
      ? {
          ...payload.sale,
          customer: payload.customer,
          product: payload.product,
        }
      : undefined);

  if (!sale?.id || !sale.customer?.email || !sale.product?.id) {
    return NextResponse.json({ received: true, ignored: true }, { status: 200 });
  }

  if (sale.id.startsWith("test_")) {
    return NextResponse.json(
      { received: true, ignored: true, testPulse: true },
      { status: 200 },
    );
  }

  const offerCode = resolveOfferCodeByProductId(sale.product.id);
  const customMetadata = sale.custom_metadata && typeof sale.custom_metadata === "object" ? sale.custom_metadata : {};
  const catalogTagged = customMetadata.product_code === "catalog"
    || typeof customMetadata.personalization_response_id === "string"
    || customMetadata.order_type === "upsell";
  const productCode = catalogTagged && getCatalogProduct(sale.product.id)
    ? "catalog"
    : offerCode ?? (getCatalogProduct(sale.product.id) ? "catalog" : null);
  if (!productCode) {
    return NextResponse.json({ received: true, ignored: true }, { status: 200 });
  }

  const { orderStatus, eventType } = normalizeChariowSaleStatus(
    pulseEvent,
    sale.status,
  );

  const externalEventId = deliveryId
    ? `chariow_pulse:${deliveryId}`
    : `chariow_pulse:${sale.id}:${eventType}`;

  try {
    const supabase = getSupabaseAdminClient();
    const amountMinor =
      typeof sale.amount === "number"
        ? Math.round(sale.amount)
        : typeof sale.amount?.value === "number"
          ? Math.round(sale.amount.value)
          : 0;
    const currency =
      (typeof sale.amount === "object" && sale.amount?.currency) ||
      sale.currency ||
      "XOF";

    const { error } = await supabase.rpc("record_chariow_order_event", {
      p_email_normalized: normalizeEmail(sale.customer.email),
      p_first_name: sale.customer.first_name || "Client Bloom",
      p_external_order_id: sale.id,
      p_product_code: productCode,
      p_external_product_id: sale.product.id,
      p_amount_minor: amountMinor,
      p_currency: currency,
      p_order_status: orderStatus,
      p_event_type: eventType,
      p_external_event_id: externalEventId,
      p_metadata: {
        pulse_event: pulseEvent,
        pulse_id: request.headers.get("x-pulse-id"),
        ...customMetadata,
      },
    });

    if (error) {
      console.error("[bloom][chariow-webhook] Supabase RPC error", {
        code: error.code,
      });
      return NextResponse.json(
        { error: "Erreur d’enregistrement." },
        { status: 500 },
      );
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Service indisponible." },
      { status: 503 },
    );
  }
}
