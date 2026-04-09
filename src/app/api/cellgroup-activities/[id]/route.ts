import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { cellGroupActivities } from "@/lib/staticData";
import type { CellGroupActivity } from "@/types/cellgroupActivity";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const activity = cellGroupActivities.find((a) => a.id === id);
  if (!activity) return NextResponse.json({ error: "Activity not found" }, { status: 404 });
  return NextResponse.json(activity);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const idx = cellGroupActivities.findIndex((a) => a.id === id);
  if (idx === -1) return NextResponse.json({ error: "Activity not found" }, { status: 404 });

  const body = (await req.json()) as Partial<CellGroupActivity>;
  const totalOfferingRaw = body.totalOffering;
  const totalOffering =
    typeof totalOfferingRaw === "number"
      ? totalOfferingRaw
      : totalOfferingRaw !== undefined
      ? parseFloat(String(totalOfferingRaw)) || 0
      : cellGroupActivities[idx].totalOffering;

  const updated: CellGroupActivity = { ...cellGroupActivities[idx], ...body, id, totalOffering };
  cellGroupActivities[idx] = updated;
  return NextResponse.json(updated);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const idx = cellGroupActivities.findIndex((a) => a.id === id);
  if (idx === -1) return NextResponse.json({ error: "Activity not found" }, { status: 404 });
  cellGroupActivities.splice(idx, 1);
  return NextResponse.json({ success: true });
}
