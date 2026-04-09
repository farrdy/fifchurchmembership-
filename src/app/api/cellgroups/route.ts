import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { cellGroups, generateId } from "@/lib/staticData";
import type { CellGroup } from "@/types/cellgroup";

export async function GET(req: NextRequest) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const sorted = [...cellGroups].sort((a, b) => a.name.localeCompare(b.name));
  return NextResponse.json(sorted);
}

export async function POST(req: NextRequest) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const body = (await req.json()) as Partial<CellGroup>;
  const name = body.name ?? "";
  const location = body.location ?? "";
  const leaderName = body.leaderName ?? "";

  if (!name || !location || !leaderName) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const newGroup: CellGroup = {
    id: generateId(),
    name,
    location,
    leaderName,
    leaderAvatar: body.leaderAvatar ?? "",
  };
  cellGroups.push(newGroup);
  return NextResponse.json(newGroup, { status: 201 });
}
