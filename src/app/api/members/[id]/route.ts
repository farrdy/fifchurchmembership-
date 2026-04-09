import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { members } from "@/lib/staticData";
import type { Member } from "@/types/member";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const member = members.find((m) => m.id === id);
  if (!member) return NextResponse.json({ error: "Member not found" }, { status: 404 });
  return NextResponse.json(member);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const idx = members.findIndex((m) => m.id === id);
  if (idx === -1) return NextResponse.json({ error: "Member not found" }, { status: 404 });

  const body = (await req.json()) as Partial<Member>;
  const updated: Member = {
    ...members[idx],
    name: body.name ?? members[idx].name,
    surname: body.surname ?? members[idx].surname,
    email: body.email ?? members[idx].email,
    cellphone: body.cellphone ?? members[idx].cellphone,
    homeAddress: body.homeAddress ?? members[idx].homeAddress,
    photo: body.photo ?? members[idx].photo,
    maritalStatus: body.maritalStatus ?? members[idx].maritalStatus,
    churchRoles: Array.isArray(body.churchRoles) ? body.churchRoles : members[idx].churchRoles,
    cellGroupId: body.cellGroupId !== undefined ? body.cellGroupId : members[idx].cellGroupId,
  };
  members[idx] = updated;
  return NextResponse.json(updated);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { id } = await params;
  const idx = members.findIndex((m) => m.id === id);
  if (idx === -1) return NextResponse.json({ error: "Member not found" }, { status: 404 });
  members.splice(idx, 1);
  return NextResponse.json({ message: "Deleted" });
}
