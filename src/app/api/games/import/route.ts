import { NextRequest, NextResponse } from "next/server";
import { importedCount, setStoredMode, upsertImportedGame } from "@/lib/db";
import { validateGameChart } from "@/lib/validate";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, errors: ["Request body must be JSON."] }, { status: 400 });
  }

  const payload = Array.isArray(body) ? body : [body];
  const imported: Array<{ gameId: string; importedAt: string }> = [];
  const errors: string[] = [];

  payload.forEach((item, index) => {
    const result = validateGameChart(item);
    if (!result.ok || !result.chart) {
      errors.push(`Item ${index}: ${result.errors.join(" ")}`);
      return;
    }
    const stored = upsertImportedGame(result.chart);
    imported.push({ gameId: stored.gameId, importedAt: stored.importedAt });
  });

  if (!imported.length) {
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  if (importedCount() > 0) setStoredMode("real");

  return NextResponse.json({
    ok: true,
    imported,
    errors,
    mode: "real",
  });
}
