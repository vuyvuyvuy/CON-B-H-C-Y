import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/* Thi thử nằm trong artifact/phong-truc.html (một file, không có module). Lấy đoạn hàm thuần giữa hai dấu
   @mock-pure để chạy thử ở đây. */
const html = readFileSync(path.resolve(__dirname, "../artifact/phong-truc.html"), "utf8");
const src = html.split("/* @mock-pure:start")[1]?.split("/* @mock-pure:end */")[0];
if (!src) throw new Error("không thấy đoạn @mock-pure trong phong-truc.html");
type Q = { id: string; lesson?: string; answer?: string; rep?: string[]; seen?: number; wrong?: number };
const { mockPick, mockScore } = new Function(`/*${src}; return { mockPick, mockScore };`)() as {
  mockPick: (pool: Q[], n: number, pref?: string, rnd?: () => number) => Q[];
  mockScore: (items: { id: string }[], ans: Record<string, string>, getQ: (it: { id: string }) => Q | undefined) => {
    n: number; right: number; blank: number; wrong: string[]; by: Record<string, [number, number]>; score: number;
  };
};

/* bộ sinh số ngẫu nhiên cố định để kết quả lặp lại được */
const seeded = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pool = (counts: Record<string, number>): Q[] =>
  Object.entries(counts).flatMap(([l, n]) => Array.from({ length: n }, (_, i) => ({ id: `${l}_${i}`, lesson: l, answer: "A" })));

describe("mockPick", () => {
  it("chia số câu theo tỉ lệ số câu mỗi bài, đủ n câu, không trùng", () => {
    const p = pool({ a: 50, b: 30, c: 20 });
    const out = mockPick(p, 40, "rand", seeded(7));
    expect(out).toHaveLength(40);
    expect(new Set(out.map((q) => q.id)).size).toBe(40);
    const by = (l: string) => out.filter((q) => q.lesson === l).length;
    expect([by("a"), by("b"), by("c")]).toEqual([20, 12, 8]);
  });

  it("phần dư lớn nhất: tổng vẫn đúng n khi chia lẻ", () => {
    const out = mockPick(pool({ a: 7, b: 7, c: 7 }), 10, "rand", seeded(3));
    expect(out).toHaveLength(10);
    const sizes = ["a", "b", "c"].map((l) => out.filter((q) => q.lesson === l).length).sort();
    expect(sizes).toEqual([3, 3, 4]);
  });

  it("n lớn hơn kho thì lấy hết kho", () => {
    expect(mockPick(pool({ a: 3, b: 2 }), 50, "rand", seeded(2))).toHaveLength(5);
    expect(mockPick([], 10)).toEqual([]);
  });

  it("ưu tiên câu ra nhiều đề", () => {
    const p: Q[] = Array.from({ length: 100 }, (_, i) => ({ id: "q" + i, lesson: "a", rep: i < 10 ? ["x", "y", "z", "t"] : undefined }));
    let hits = 0;
    for (let s = 1; s <= 50; s++) hits += mockPick(p, 10, "rep", seeded(s)).filter((q) => Number(q.id.slice(1)) < 10).length;
    // ngẫu nhiên đều thì trung bình 1/10 câu; trọng số 7 thì cao hơn nhiều
    expect(hits / 50).toBeGreaterThan(3);
  });

  it("ưu tiên câu chưa làm", () => {
    const p: Q[] = Array.from({ length: 100 }, (_, i) => ({ id: "q" + i, lesson: "a", seen: i < 80 ? 1 : 0 }));
    const out = mockPick(p, 20, "new", seeded(11));
    expect(out.filter((q) => !q.seen).length).toBeGreaterThan(10);
  });
});

describe("mockScore", () => {
  const qs: Record<string, Q> = {
    a1: { id: "a1", lesson: "a", answer: "A" },
    a2: { id: "a2", lesson: "a", answer: "B" },
    b1: { id: "b1", lesson: "b", answer: "C" },
    b2: { id: "b2", lesson: "b", answer: "D" },
  };
  const items = Object.keys(qs).map((id) => ({ id }));

  it("chấm điểm /10, câu trống tính sai, chia theo bài", () => {
    const r = mockScore(items, { a1: "A", a2: "C", b1: "C" }, (it) => qs[it.id]);
    expect(r).toMatchObject({ n: 4, right: 2, blank: 1, score: 5 });
    expect(r.wrong.sort()).toEqual(["a2", "b2"]);
    expect(r.by).toEqual({ a: [1, 2], b: [1, 2] });
  });

  it("làm tròn 1 chữ số", () => {
    const three = items.slice(0, 3);
    expect(mockScore(three, { a1: "A" }, (it) => qs[it.id]).score).toBe(3.3);
    expect(mockScore([], {}, () => undefined).score).toBe(0);
  });
});
