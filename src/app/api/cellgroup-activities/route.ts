import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { cellGroupActivities, generateId } from "@/lib/staticData";
import type { CellGroupActivity } from "@/types/cellgroupActivity";

export async function GET(req: NextRequest) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const cellGroupId = searchParams.get("cellGroupId");

  const filtered = cellGroupId
    ? cellGroupActivities.filter((a) => a.cellGroupId === cellGroupId)
    : [...cellGroupActivities];

  filtered.sort((a, b) => b.date.localeCompare(a.date));
  return NextResponse.json(filtered);
}

export async function POST(req: NextRequest) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const body = (await req.json()) as Partial<CellGroupActivity>;
  const cellGroupId = body.cellGroupId ?? "";
  const topic = body.topic ?? "";
  const date = body.date ?? "";

  if (!cellGroupId || !topic || !date) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const totalOfferingRaw = body.totalOffering;
  const totalOffering =
    typeof totalOfferingRaw === "number"
      ? totalOfferingRaw
      : parseFloat(String(totalOfferingRaw ?? "")) || 0;

  const newActivity: CellGroupActivity = {
    id: generateId(),
    cellGroupId,
    date,
    topic,
    summary: body.summary ?? "",
    attendance: body.attendance ?? 0,
    visitors: body.visitors ?? 0,
    newcomers: body.newcomers ?? 0,
    totalOffering,
  };
  cellGroupActivities.push(newActivity);
  return NextResponse.json(newActivity, { status: 201 });
}
