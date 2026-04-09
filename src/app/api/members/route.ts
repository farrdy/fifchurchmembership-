import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { members, generateId } from "@/lib/staticData";
import type { Member } from "@/types/member";

export async function GET(req: NextRequest) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const fetchAll = searchParams.get("all") === "1" || searchParams.get("all") === "true";
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const limit = Math.min(500, Math.max(1, parseInt(searchParams.get("limit") || "10", 10)));
  const search = searchParams.get("search")?.trim().toLowerCase() ?? "";

  const filtered = search
    ? members.filter(
        (m) =>
          m.name.toLowerCase().includes(search) ||
          m.surname.toLowerCase().includes(search) ||
          m.email.toLowerCase().includes(search) ||
          m.cellphone.toLowerCase().includes(search)
      )
    : [...members];

  filtered.sort((a, b) => a.name.localeCompare(b.name) || a.surname.localeCompare(b.surname));

  if (fetchAll) {
    return NextResponse.json({ items: filtered, total: filtered.length, page: 1, totalPages: 1 });
  }

  const total = filtered.length;
  const skip = (page - 1) * limit;
  return NextResponse.json({
    items: filtered.slice(skip, skip + limit),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}

export async function POST(req: NextRequest) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const body = (await req.json()) as Partial<Member>;
  const newMember: Member = {
    id: generateId(),
    name: body.name ?? "",
    surname: body.surname ?? "",
    email: body.email ?? "",
    cellphone: body.cellphone ?? "",
    homeAddress: body.homeAddress ?? "",
    photo: body.photo ?? "",
    maritalStatus: body.maritalStatus ?? "Single",
    churchRoles: Array.isArray(body.churchRoles) ? body.churchRoles : [],
    cellGroupId: body.cellGroupId ?? undefined,
  };
  members.push(newMember);
  return NextResponse.json(newMember, { status: 201 });
}
