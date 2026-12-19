import { NextRequest, NextResponse } from "next/server";
import { resolveMode, setStoredMode } from "@/lib/db";
import { listBuiltInGames } from "@/lib/real-data";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({ mode: resolveMode(), realGameCount: listBuiltInGames().length });
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { mode?: string };
  if (body.mode !== "sample" && body.mode !== "real") {
    return NextResponse.json({ ok: false, error: "mode must be sample or real." }, { status: 400 });
  }
  setStoredMode(body.mode);
  return NextResponse.json({ ok: true, mode: body.mode, realGameCount: listBuiltInGames().length });
}
