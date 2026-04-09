import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { visitors, generateId } from "@/lib/staticData";
import type { Visitor } from "@/types/visitor";

export async function GET(req: NextRequest) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const sorted = [...visitors].sort((a, b) => b.dateVisited.localeCompare(a.dateVisited));
  return NextResponse.json(sorted);
}

export async function POST(req: NextRequest) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const body = (await req.json()) as Partial<Visitor>;
  const newVisitor: Visitor = {
    id: generateId(),
    name: body.name ?? "",
    surname: body.surname ?? "",
    cellphone: body.cellphone ?? "",
    email: body.email ?? "",
    address: body.address ?? "",
    dateVisited: body.dateVisited ?? new Date().toISOString().slice(0, 10),
  };
  visitors.push(newVisitor);
  return NextResponse.json(newVisitor, { status: 201 });
}
