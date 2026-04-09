import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { tithes, generateId, nextReceiptNumber } from "@/lib/staticData";
import type { Tithe } from "@/types/tithe";

export async function GET(req: NextRequest) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const sorted = [...tithes].sort((a, b) => b.datePaid.localeCompare(a.datePaid));
  return NextResponse.json(sorted);
}

export async function POST(req: NextRequest) {
  const auth = await verifyToken(req);
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 });

  const body = (await req.json()) as Partial<Tithe>;
  const memberId = body.memberId ?? "";
  const fullName = body.fullName ?? "";
  const datePaid = body.datePaid ?? "";
  const paymentMode = body.paymentMode ?? "Cash";

  if (!memberId || !fullName || !datePaid || !paymentMode) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const amountRaw = body.amount;
  const amount =
    typeof amountRaw === "number"
      ? amountRaw
      : parseFloat(String(amountRaw ?? "")) || 0;

  const newTithe: Tithe = {
    id: generateId(),
    memberId,
    fullName,
    datePaid,
    amount,
    paymentMode,
    receiptNumber: body.receiptNumber || nextReceiptNumber(),
  };
  tithes.push(newTithe);
  return NextResponse.json(newTithe, { status: 201 });
}
