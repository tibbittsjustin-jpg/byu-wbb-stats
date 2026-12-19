import { NextRequest, NextResponse } from "next/server";
import { listGamesApi } from "@/lib/aggregate";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get("mode");
  return NextResponse.json(listGamesApi(mode));
}
