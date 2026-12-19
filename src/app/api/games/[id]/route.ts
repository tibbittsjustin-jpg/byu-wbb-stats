import { NextRequest, NextResponse } from "next/server";
import { deleteImportedGame, getImportedGame } from "@/lib/db";
import { getBuiltInGame } from "@/lib/real-data";

export const runtime = "nodejs";

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const game = getImportedGame(id);
  if (game) return NextResponse.json(game);
  const builtIn = getBuiltInGame(id);
  if (!builtIn) return NextResponse.json({ ok: false, error: "Game not found." }, { status: 404 });
  return NextResponse.json({ gameId: builtIn.gameId, importedAt: builtIn.chartedAt, chart: builtIn, builtIn: true });
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const deleted = deleteImportedGame(id);
  if (!deleted) {
    if (getBuiltInGame(id)) {
      return NextResponse.json({ ok: false, error: "Built-in video-charted games stay loaded. Import a replacement only when you intend to override that game." }, { status: 400 });
    }
    return NextResponse.json({ ok: false, error: "Game not imported." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, deleted: id, remaining: listBuiltInCount() });
}

function listBuiltInCount() {
  return 12;
}
