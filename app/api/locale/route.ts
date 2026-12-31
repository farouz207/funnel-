import { localeFromCountry } from "@/lib/bloom/locale";

export async function GET(request: Request) {
  const locale = localeFromCountry(request.headers.get("x-vercel-ip-country"));
  return Response.json({ locale }, { headers: { "Cache-Control": "private, no-store" } });
}
