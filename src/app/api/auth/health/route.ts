import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ ok: true, mode: "static", message: "Running with in-memory static data." });
}
