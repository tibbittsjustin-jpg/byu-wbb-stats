import { NextRequest, NextResponse } from "next/server";
import { buildDashboard } from "@/lib/aggregate";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const scope = request.nextUrl.searchParams.get("scope") ?? "season";
  const mode = request.nextUrl.searchParams.get("mode");
  return NextResponse.json(buildDashboard(scope, mode));
}
