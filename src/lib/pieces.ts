// «أول قطعة متاحة» (owner, 2026-12-07: wherever the pieces to add are known by their item): the first piece of an item free in a branch (not sold, not in a
// transfer, not held by a reservation) that the form does not hold already. The lowest code comes first (owner, 2026-12-27: 1 before 10, 7 before 8): the
// server lists the longest codes first, so every page is read and the lowest free code wins.
import { api } from "@/lib/api";

/** Shorter code first, then by text: 1, 2, … 9, 10, 11. */
export const byCodeAscending = (a: string, b: string) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0);

export async function firstAvailablePiece(itemId: string, branchId: string, exclude: readonly string[]): Promise<string | null> {
  const taken = new Set(exclude.map((code) => code.toLowerCase()));
  const free: string[] = [];
  for (let page = 1; ; page++) {
    const r = await api("/piece-choices", { query: { itemId, branchId: branchId || undefined, state: "available", page } });
    const items = (r.items ?? []) as { pieceCode: string }[];
    for (const p of items) if (!taken.has(String(p.pieceCode).toLowerCase())) free.push(String(p.pieceCode));
    if (!items.length || page * Number(r.pageSize) >= Number(r.total)) break;
  }
  return free.sort(byCodeAscending)[0] ?? null;
}
