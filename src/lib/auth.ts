import { NextRequest } from "next/server";
import { verifyToken as verifyJwtToken } from "./jwt";

export function getAuthUser(req: NextRequest): { userId: string; email: string } | null {
  const authHeader = req.headers.get("authorization");
  const token = authHeader?.replace("Bearer ", "");
  if (!token) return null;
  return verifyJwtToken(token);
}

/** Result of checking the JWT on a Next.js API request */
export type ApiAuthResult =
  | { valid: true; userId: string; email: string }
  | { valid: false; error: string };

/** JWT auth from `Authorization: Bearer <token>` (used by API routes). */
export async function verifyToken(req: NextRequest): Promise<ApiAuthResult> {
  const user = getAuthUser(req);
  if (!user) {
    return { valid: false, error: "Unauthorized" };
  }
  return { valid: true, userId: user.userId, email: user.email };
}

export function requireAuth(req: NextRequest): { userId: string; email: string } {
  const user = getAuthUser(req);
  if (!user) {
    throw new Error("Unauthorized");
  }
  return user;
}
