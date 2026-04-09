import type { Member } from "@/types/member";
import type { Visitor } from "@/types/visitor";
import type { NewComer } from "@/types/newcomer";
import type { CellGroup } from "@/types/cellgroup";
import type { CellGroupActivity } from "@/types/cellgroupActivity";
import type { Tithe } from "@/types/tithe";
import { dummyMembers } from "@/data/members";
import { dummyVisitors } from "@/data/visitors";
import { dummyNewComers } from "@/data/newcomers";
import { dummyCellGroups } from "@/data/cellgroups";
import { dummyCellGroupActivities } from "@/data/cellGroupActivities";
import { dummyTithes } from "@/data/tithes";

// In-memory mutable stores – initialised from seed data, persist per server process.
export const members: Member[] = dummyMembers.map((m) => ({ ...m }));
export const visitors: Visitor[] = dummyVisitors.map((v) => ({ ...v }));
export const newcomers: NewComer[] = dummyNewComers.map((n) => ({ ...n }));
export const cellGroups: CellGroup[] = dummyCellGroups.map((g) => ({ ...g }));
export const cellGroupActivities: CellGroupActivity[] = dummyCellGroupActivities.map((a) => ({ ...a }));
export const tithes: Tithe[] = dummyTithes.map((t) => ({ ...t }));

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function nextReceiptNumber(): string {
  const max = tithes.reduce((m, t) => {
    const n = parseInt(t.receiptNumber.replace("RCT-", ""), 10);
    return isNaN(n) ? m : Math.max(m, n);
  }, 0);
  return `RCT-${String(max + 1).padStart(5, "0")}`;
}
