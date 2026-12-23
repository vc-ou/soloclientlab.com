import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/domains/identity";
import { getSeoMetrics, type SeoWindow } from "@/lib/domains/analytics";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const windowParam = url.searchParams.get("window");
  const window: SeoWindow = windowParam === "28d" ? "28d" : "7d";

  const payload = await getSeoMetrics(window);
  return NextResponse.json(payload, {
    status: 200,
    headers: { "Cache-Control": "private, no-store" }
  });
}
