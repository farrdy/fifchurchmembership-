import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { cellGroups } from "@/lib/staticData";
import type { CellGroup } from "@/types/cellgroup";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const group = cellGroups.find((g) => g.id === id);
  if (!group) return NextResponse.json({ error: "Cell group not found" }, { status: 404 });
  return NextResponse.json(group);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const idx = cellGroups.findIndex((g) => g.id === id);
  if (idx === -1) return NextResponse.json({ error: "Cell group not found" }, { status: 404 });

  const body = (await req.json()) as Partial<CellGroup>;
  const updated: CellGroup = { ...cellGroups[idx], ...body, id };
  cellGroups[idx] = updated;
  return NextResponse.json(updated);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const idx = cellGroups.findIndex((g) => g.id === id);
  if (idx === -1) return NextResponse.json({ error: "Cell group not found" }, { status: 404 });
  cellGroups.splice(idx, 1);
  return NextResponse.json({ success: true });
}
