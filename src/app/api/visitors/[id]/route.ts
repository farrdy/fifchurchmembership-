import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { visitors } from "@/lib/staticData";
import type { Visitor } from "@/types/visitor";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const visitor = visitors.find((v) => v.id === id);
  if (!visitor) return NextResponse.json({ error: "Visitor not found" }, { status: 404 });
  return NextResponse.json(visitor);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const idx = visitors.findIndex((v) => v.id === id);
  if (idx === -1) return NextResponse.json({ error: "Visitor not found" }, { status: 404 });

  const body = (await req.json()) as Partial<Visitor>;
  const updated: Visitor = { ...visitors[idx], ...body, id };
  visitors[idx] = updated;
  return NextResponse.json(updated);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const idx = visitors.findIndex((v) => v.id === id);
  if (idx === -1) return NextResponse.json({ error: "Visitor not found" }, { status: 404 });
  visitors.splice(idx, 1);
  return NextResponse.json({ success: true });
}
