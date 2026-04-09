import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

const USERS = [
  {
    id: "admin-1",
    email: "admin@church.com",
    name: "Administrator",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
];

export async function GET(req: NextRequest) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });
  return NextResponse.json(USERS);
}
