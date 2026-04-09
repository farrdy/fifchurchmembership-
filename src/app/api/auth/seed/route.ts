import { NextResponse } from "next/server";

const RESPONSE = {
  ok: true,
  mode: "static",
  message: "Running in static mode – no database seed required.",
  defaultLogin: { email: "admin@church.com", password: "admin123" },
};

export async function GET() {
  return NextResponse.json(RESPONSE);
}

export async function POST() {
  return NextResponse.json(RESPONSE);
}
