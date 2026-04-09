import { NextRequest, NextResponse } from "next/server";

const CLICKATELL_API_URL = "https://api.clickatell.com/rest/message";

export async function POST(request: NextRequest) {
  try {
    const { to, text } = await request.json();

    if (!Array.isArray(to) || to.length === 0 || !text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Invalid request. 'to' must be a non-empty array of phone numbers, and 'text' is required." },
        { status: 400 },
      );
    }

    const token = process.env.CLICKATELL_API_KEY;
    if (!token) {
      return NextResponse.json(
        { error: "SMS service not configured. Add CLICKATELL_API_KEY to your environment variables." },
        { status: 500 },
      );
    }

    const response = await fetch(CLICKATELL_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Version": "1",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        text: text.trim(),
        to: to.map((n: string) => String(n).replace(/\D/g, "")),
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return NextResponse.json(
        {
          error: data.error?.description || data.error || `Clickatell API error: ${response.status}`,
        },
        { status: response.status >= 500 ? 502 : response.status },
      );
    }

    return NextResponse.json({
      success: true,
      message: `SMS sent to ${to.length} recipient(s)`,
      data,
    });
  } catch (err) {
    console.error("SMS send error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to send SMS" },
      { status: 500 },
    );
  }
}
