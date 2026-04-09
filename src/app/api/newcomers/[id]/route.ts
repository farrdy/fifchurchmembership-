import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { newcomers } from "@/lib/staticData";
import type { NewComer } from "@/types/newcomer";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const newcomer = newcomers.find((n) => n.id === id);
  if (!newcomer) return NextResponse.json({ error: "Newcomer not found" }, { status: 404 });
  return NextResponse.json(newcomer);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const idx = newcomers.findIndex((n) => n.id === id);
  if (idx === -1) return NextResponse.json({ error: "Newcomer not found" }, { status: 404 });

  const body = (await req.json()) as Partial<NewComer>;
  const updated: NewComer = { ...newcomers[idx], ...body, id };
  newcomers[idx] = updated;
  return NextResponse.json(updated);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const idx = newcomers.findIndex((n) => n.id === id);
  if (idx === -1) return NextResponse.json({ error: "Newcomer not found" }, { status: 404 });
  newcomers.splice(idx, 1);
  return NextResponse.json({ success: true });
}
