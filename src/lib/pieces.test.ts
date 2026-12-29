import { describe, expect, it, vi } from "vitest";

const pages: string[][] = [];
const calls: Record<string, unknown>[] = [];
vi.mock("@/lib/api", () => ({
  api: async (_path: string, o: { query: { page: number } }) => {
    calls.push(o.query);
    return { items: (pages[o.query.page - 1] ?? []).map((pieceCode) => ({ pieceCode })), pageSize: 2, total: pages.flat().length };
  },
}));
import { firstAvailablePiece } from "./pieces";

describe("the first available piece", () => {
  it("is the lowest free code, whatever the letter case, reading every page", async () => {
    pages.splice(0, pages.length, ["A12", "A10"], ["A2", "A1"]);
    expect(await firstAvailablePiece("item", "branch", [])).toBe("A1");
    expect(await firstAvailablePiece("item", "branch", ["a1", "A2"])).toBe("A10");
    expect(calls.at(-1)).toMatchObject({ itemId: "item", branchId: "branch", state: "available", page: 2 });
  });
  it("puts 1 before 10 and 7 before 8", async () => {
    pages.splice(0, pages.length, ["10", "8"], ["7", "1"]);
    expect(await firstAvailablePiece("item", "branch", [])).toBe("1");
    expect(await firstAvailablePiece("item", "branch", ["1"])).toBe("7");
    expect(await firstAvailablePiece("item", "branch", ["1", "7"])).toBe("8");
  });
  it("is none when every free piece is on the form, or there is none", async () => {
    pages.splice(0, pages.length, ["A1"]);
    expect(await firstAvailablePiece("item", "branch", ["A1"])).toBeNull();
    pages.splice(0, pages.length);
    expect(await firstAvailablePiece("item", "branch", [])).toBeNull();
  });
});
