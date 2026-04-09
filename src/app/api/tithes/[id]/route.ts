import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { tithes } from "@/lib/staticData";
import type { Tithe } from "@/types/tithe";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const tithe = tithes.find((t) => t.id === id);
  if (!tithe) return NextResponse.json({ error: "Tithe not found" }, { status: 404 });
  return NextResponse.json(tithe);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const idx = tithes.findIndex((t) => t.id === id);
  if (idx === -1) return NextResponse.json({ error: "Tithe not found" }, { status: 404 });

  const body = (await req.json()) as Partial<Tithe>;
  const amountRaw = body.amount;
  const amount =
    typeof amountRaw === "number"
      ? amountRaw
      : amountRaw !== undefined
      ? parseFloat(String(amountRaw)) || 0
      : tithes[idx].amount;

  const updated: Tithe = { ...tithes[idx], ...body, id, amount };
  tithes[idx] = updated;
  return NextResponse.json(updated);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const idx = tithes.findIndex((t) => t.id === id);
  if (idx === -1) return NextResponse.json({ error: "Tithe not found" }, { status: 404 });
  tithes.splice(idx, 1);
  return NextResponse.json({ success: true });
}
