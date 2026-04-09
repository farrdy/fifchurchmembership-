import { NextRequest, NextResponse } from "next/server";
import { signToken } from "@/lib/jwt";

const ADMIN = {
  id: "admin-1",
  email: "admin@church.com",
  password: "admin123",
  name: "Administrator",
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body as { email?: string; password?: string };

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    if (normalizedEmail !== ADMIN.email || password !== ADMIN.password) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const token = signToken({ userId: ADMIN.id, email: ADMIN.email });
    return NextResponse.json({
      token,
      user: { id: ADMIN.id, email: ADMIN.email, name: ADMIN.name },
      expiresIn: "7d",
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
