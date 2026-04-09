import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { newcomers, generateId } from "@/lib/staticData";
import type { NewComer } from "@/types/newcomer";

export async function GET(req: NextRequest) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const sorted = [...newcomers].sort((a, b) => b.dateJoined.localeCompare(a.dateJoined));
  return NextResponse.json(sorted);
}

export async function POST(req: NextRequest) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const body = (await req.json()) as Partial<NewComer>;
  const name = body.name ?? "";
  const surname = body.surname ?? "";
  const cellphone = body.cellphone ?? "";
  const dateJoined = body.dateJoined ?? "";

  if (!name || !surname || !cellphone || !dateJoined) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const newComer: NewComer = {
    id: generateId(),
    name,
    surname,
    cellphone,
    email: body.email ?? "",
    address: body.address ?? "",
    dateJoined,
  };
  newcomers.push(newComer);
  return NextResponse.json(newComer, { status: 201 });
}
