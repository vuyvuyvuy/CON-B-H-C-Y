import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/* Chia giờ cho các môn sắp thi nằm trong artifact/phong-truc.html (một file, không có module). Lấy đoạn hàm thuần
   giữa hai dấu @plan để chạy thử ở đây. */
const html = readFileSync(path.resolve(__dirname, "../artifact/phong-truc.html"), "utf8");
const src = html.split("/* @plan:start")[1]?.split("/* @plan:end */")[0];
if (!src) throw new Error("không thấy đoạn @plan trong phong-truc.html");
type Sub = { d: number; must?: number; low: number; high: number; cap?: number };
type Les = { id: string; min: number; fin?: boolean };
const P = new Function(`/*${src}; return { planSum, planDay, planDays, planNeed, planMix, planSplit, planLessons, planSpread };`)() as {
  planSum: (a: number[]) => number;
  planDay: (ds: number[], i: number, t: number) => number;
  planDays: (ds: number[], i: number) => number;
  planNeed: (s: { d: number; must: number }[]) => { need: number; k: number };
  planMix: (T: number, lo: Record<string, number>, hi: Record<string, number>) => Record<string, number>;
  planSplit: (s: Sub[], B: number) => number[];
  planLessons: (l: Les[], target: number) => { ids: string[]; part: number; min: number };
  planSpread: (l: Les[], target: number, w: number[]) => Record<string, number>;
};
const les = (...m: number[]): Les[] => m.map((min, i) => ({ id: `b${i + 1}`, min }));

describe("số ngày học thật của từng môn", () => {
  it("hôm trước ngày thi môn khác nhường hết, đúng ngày thi môn khác còn nửa", () => {
    expect(P.planDays([6, 7], 0)).toBe(6);
    expect(P.planDays([6, 7], 1)).toBe(5.5);
    expect([0, 4, 5, 6].map((t) => P.planDay([6, 7], 1, t))).toEqual([1, 1, 0, 0.5]);
  });
  it("hai môn thi cùng ngày thì hôm trước chia đôi", () => {
    expect([P.planDay([3, 3], 0, 2), P.planDay([3, 3], 1, 2)]).toEqual([0.5, 0.5]);
  });
  it("môn thi sau không lấy giờ của môn thi trước, không bao giờ về 0", () => {
    expect(P.planDays([2, 20], 0)).toBe(2);
    expect(P.planDays([1, 1], 0)).toBe(0.5);
  });
});

describe("số giờ cần mỗi ngày", () => {
  it("cộng dồn mọi môn tới mốc căng nhất", () => {
    const r = P.planNeed([{ d: 6, must: 1200 }, { d: 7, must: 900 }]);
    expect(r.k).toBe(2);
    expect(r.need).toBeCloseTo(2100 / 6.5);
  });
  it("môn xa nhẹ việc thì không kéo nhu cầu lên", () => {
    expect(P.planNeed([{ d: 2, must: 600 }, { d: 30, must: 100 }])).toEqual({ need: 300, k: 1 });
    expect(P.planNeed([])).toEqual({ need: 0, k: 0 });
  });
});

describe("chia giờ hôm nay", () => {
  const a = { d: 6, low: 280, high: 600 }, b = { d: 7, low: 140, high: 240 };
  it("môn nào sắp thi cũng có phần, tổng đúng bằng quỹ giờ", () => {
    for (const B of [30, 120, 300, 420, 600, 840, 1200]) {
      const T = P.planSplit([a, b], B);
      expect(T[0]).toBeGreaterThan(0);
      expect(T[1]).toBeGreaterThan(0);
      expect(P.planSum(T)).toBeCloseTo(B);
    }
  });
  it("thiếu giờ thì cắt đều theo khối lượng", () => {
    expect(P.planSplit([a, b], 210)).toEqual([140, 70]);
  });
  it("thêm giờ thì không môn nào bị bớt", () => {
    let prev = [0, 0];
    for (let B = 30; B <= 900; B += 30) {
      const T = P.planSplit([a, b], B);
      T.forEach((x, i) => expect(x).toBeGreaterThanOrEqual(prev[i] - 1e-6));
      prev = T;
    }
  });
  it("mai thi thì dồn cho môn đó, dư mới tới môn sau", () => {
    expect(P.planSplit([{ ...a, d: 1 }, { ...b, d: 2 }], 300)).toEqual([300, 0]);
    expect(P.planSplit([{ d: 1, low: 60, high: 100 }, { ...b, d: 2 }], 300)).toEqual([100, 200]);
  });
  it("hôm nay thi: nửa ngày cho môn đó, nửa còn lại cho môn sau, hết môn thì lấy cả", () => {
    expect(P.planSplit([{ ...a, d: 0 }, { ...b, d: 1 }], 300)).toEqual([150, 150]);
    expect(P.planSplit([{ ...a, d: 0, cap: 90 }], 300)).toEqual([90]);
    expect(P.planSplit([{ ...a, d: 0 }], 120)).toEqual([120]);
  });
  it("không có môn nào thì trả danh sách rỗng", () => {
    expect(P.planSplit([], 300)).toEqual([]);
  });
});

describe("đổi giờ ra bài", () => {
  it("lấy trọn bài, bài vượt quá nửa thì để mai", () => {
    expect(P.planLessons(les(40, 40, 40), 100).ids).toEqual(["b1", "b2", "b3"]);
    expect(P.planLessons(les(40, 40, 40), 95).ids).toEqual(["b1", "b2"]);
  });
  it("bài đầu quá dài thì chỉ lấy một phần", () => {
    const r = P.planLessons(les(200, 20), 50);
    expect(r).toEqual({ ids: ["b1"], part: 0.25, min: 50 });
  });
  it("bài đã xong trong ngày vẫn được tính, học tới đâu đích không đổi", () => {
    const l = les(40, 40, 40, 40);
    const n = P.planLessons(l, 80).ids.length;
    l[0].fin = true;
    expect(P.planLessons(l, 80).ids.length).toBe(n);
    l[1].fin = l[2].fin = true;   // học vượt chỉ tiêu
    expect(P.planLessons(l, 80).ids).toEqual(["b1", "b2", "b3"]);
  });
  it("không có giờ hoặc không có bài", () => {
    expect(P.planLessons(les(40), 0).ids).toEqual([]);
    expect(P.planLessons([], 80)).toEqual({ ids: [], part: 1, min: 0 });
  });
});

describe("xếp các ngày sau", () => {
  it("đúng thứ tự, ngày nghỉ không có bài", () => {
    expect(P.planSpread(les(30, 30, 30), 50, [0, 1, 0, 1])).toEqual({ b1: 1, b2: 1, b3: 3 });
  });
  it("bài không kịp thì không có trong kết quả", () => {
    const r = P.planSpread(les(60, 60, 60, 60, 60), 60, [0, 1, 1]);
    expect(Object.keys(r)).toEqual(["b1", "b2"]);
  });
  it("còn lẻ chưa tới một phần ba ngày thì nhét vào ngày cuối", () => {
    expect(P.planSpread(les(100, 100, 20), 90, [0, 1, 1])).toEqual({ b1: 1, b2: 2, b3: 2 });
  });
});

describe("chia trong một môn", () => {
  const lo = { learn: 60, due: 20, exam: 40, lt: 0 }, hi = { learn: 100, due: 60, exam: 80, lt: 10 };
  it("tổng luôn bằng số phút được giao", () => {
    for (const T of [0, 30, 120, 180, 250, 500]) expect(P.planSum(Object.values(P.planMix(T, lo, hi)))).toBeCloseTo(T);
  });
  it("dưới mức tối thiểu thì giữ nguyên tỉ lệ", () => {
    expect(P.planMix(60, lo, hi)).toEqual({ learn: 30, due: 10, exam: 20, lt: 0 });
  });
  it("không có việc gì thì không chia cho 0", () => {
    const z = { learn: 0, due: 0 };
    expect(P.planMix(50, z, z)).toEqual({ learn: 0, due: 0 });
  });
});
