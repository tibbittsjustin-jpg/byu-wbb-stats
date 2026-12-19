import { NextResponse } from "next/server";
import { getSchemaDocument } from "@/lib/schema";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(getSchemaDocument());
}
