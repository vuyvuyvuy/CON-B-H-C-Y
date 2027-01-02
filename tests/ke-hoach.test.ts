import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/* Chia giờ cho các môn sắp thi nằm trong artifact/phong-truc.html (một file, không có module). Lấy đoạn hàm thuần
   giữa hai dấu @plan để chạy thử ở đây. */
const html = readFileSync(path.resolve(__dirname, "../artifact/phong-truc.html"), "utf8");
const src = html.split("/* @plan:start")[1]?.split("/* @plan:end */")[0];
if (!src) throw new Error("không thấy đoạn @plan trong phong-truc.html");
type Sub = { d: number; learn: number; keep?: number; pace?: number; today?: number };
type Les = { id: string; min: number; fin?: boolean };
type Tier = Record<string, number>;
const P = new Function(`/*${src}; return { planSum, planDay, planDays, planNeed, planFill, planCourse, planLeast, planForce, planTurn, planLessons, planSlots };`)() as {
  planSum: (a: number[]) => number;
  planDay: (ds: number[], i: number, t: number) => number;
  planDays: (ds: number[], i: number) => number;
  planNeed: (s: { d: number; must: number }[]) => { need: number; k: number };
  planFill: (B: number, tiers: Tier[]) => Tier;
  planCourse: (s: Sub[], B0: number, B: number) => { x: number[][]; lo: number[]; more: number[]; over: number[] };
  planLeast: (s: Sub[], B0?: number) => number;
  planForce: (s: Sub[], B: number) => number;
  planTurn: (s: { d: number; mid: boolean; left: number; pct: number }) => number;
  planLessons: (l: Les[], target: number) => { ids: string[]; part: number; min: number };
  planSlots: (l: Les[], x: number[], over?: number) => Record<string, number>;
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

describe("rót giờ theo bậc: bài và thẻ trước, trắc nghiệm sau", () => {
  const tiers = [{ "nhi.bài": 100, "sản.bài": 150 }, { "nhi.thẻ": 60 }, { "nhi.đề": 80 }];
  it("thiếu giờ thì trắc nghiệm bị cắt trước, rồi thẻ ôn, bài giữ nguyên", () => {
    expect(P.planFill(390, tiers)).toEqual({ "nhi.bài": 100, "sản.bài": 150, "nhi.thẻ": 60, "nhi.đề": 80 });
    expect(P.planFill(350, tiers)).toEqual({ "nhi.bài": 100, "sản.bài": 150, "nhi.thẻ": 60, "nhi.đề": 40 });
    expect(P.planFill(280, tiers)).toEqual({ "nhi.bài": 100, "sản.bài": 150, "nhi.thẻ": 30, "nhi.đề": 0 });
  });
  it("không đủ cả cho bài thì các môn cùng bớt theo tỉ lệ, môn nào cũng có phần", () => {
    expect(P.planFill(125, tiers)).toEqual({ "nhi.bài": 50, "sản.bài": 75, "nhi.thẻ": 0, "nhi.đề": 0 });
  });
  it("dư giờ thì không bịa thêm việc; một phần nằm ở nhiều bậc thì cộng lại", () => {
    expect(P.planFill(1000, [{ a: 10 }, { a: 5, b: 5 }])).toEqual({ a: 15, b: 5 });
    expect(P.planFill(0, tiers)["nhi.bài"]).toBe(0);
    expect(P.planFill(50, [])).toEqual({});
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

/* Hai môn thi sát nhau như lịch thật: Nhi 5 ngày nữa, LS Sản 6 ngày nữa. */
const nhi: Sub = { d: 5, learn: 540, keep: 1 }, san: Sub = { d: 6, learn: 680, keep: 0 };

describe("trải bài tới ngày thi", () => {
  it("đủ giờ: xong hết bài của mọi môn, không ngày nào vượt số giờ", () => {
    const r = P.planCourse([nhi, san], 300, 300);
    expect(r.over.every((v) => v < 1)).toBe(true);
    expect(P.planSum(r.x[0])).toBeCloseTo(540);
    expect(P.planSum(r.x[1])).toBeCloseTo(680);
    for (let t = 0; t < 6; t++) expect((r.x[0][t] || 0) + (r.x[1][t] || 0)).toBeLessThanOrEqual((t === 5 ? 150 : 300) + 1e-6);
  });
  it("còn giờ thì môn trắc nghiệm xong bài trước ngày thi một ngày, hôm đó để làm đề", () => {
    const r = P.planCourse([nhi, san], 300, 300);
    expect(r.x[0][4]).toBeLessThan(1);
    expect(r.x[1][4]).toBe(0);   // hôm trước ngày thi Nhi thì LS Sản nghỉ
  });
  it("giờ sát quá thì học bài tới tận hôm trước ngày thi, không bỏ bài", () => {
    const B = P.planLeast([nhi, san]), r = P.planCourse([nhi, san], B, B);
    expect(r.over.every((v) => v <= 1)).toBe(true);
    expect(r.x[0][4]).toBeGreaterThan(0);
  });
  it("ngày nào cũng có bài của cả hai môn, trừ hôm trước ngày thi môn kia", () => {
    const r = P.planCourse([nhi, san], 300, 300);
    for (const t of [0, 1, 2, 3]) { expect(r.x[0][t]).toBeGreaterThan(30); expect(r.x[1][t]).toBeGreaterThan(30); }
  });
  it("môn sau dồn quá nhiều thì học cả hôm trước ngày thi môn kia", () => {
    const r = P.planCourse([{ d: 1, learn: 0, keep: 1 }, { d: 2, learn: 400, keep: 0 }], 300, 300);
    expect(r.x[1][0]).toBeCloseTo(250);   // ngày thi môn kia chỉ còn nửa ngày, 150 phút
    expect(r.x[1][1]).toBeCloseTo(150);
  });
  it("không xếp nổi thì báo số phút còn dư, không giấu", () => {
    const r = P.planCourse([{ d: 1, learn: 500, keep: 1 }], 200, 200);
    expect(r.over[0]).toBeCloseTo(300);
  });
  it("bài hôm nay đã chốt thì các ngày sau tính tiếp từ đó, vẫn hết bài", () => {
    const r = P.planCourse([{ ...nhi, today: 100 }, { ...san, today: 210 }], 300, 300);
    expect([r.x[0][0], r.x[1][0]]).toEqual([100, 210]);
    expect(P.planSum(r.x[0])).toBeCloseTo(540);
    expect(P.planSum(r.x[1])).toBeCloseTo(680);
  });
  it("nhiều giờ thì giữ nhịp của hôm nay cho các ngày sau", () => {
    const r = P.planCourse([{ d: 10, learn: 500, keep: 1, pace: 100 }], 200, 200);
    expect(r.x[0].slice(0, 5).map(Math.round)).toEqual([100, 100, 100, 100, 100]);
  });
});

describe("mỗi ngày ít nhất bao nhiêu phút để xong hết bài", () => {
  it("một môn: chia đều tới ngày thi", () => {
    expect(P.planLeast([{ d: 5, learn: 500, keep: 1 }])).toBeCloseTo(100, 0);
  });
  it("học ít hơn mức đó là sót bài, bằng mức đó là vừa đủ", () => {
    for (const subs of [[nhi, san], [nhi], [san], [nhi, san, { d: 9, learn: 900, keep: 1 }], [{ d: 3, learn: 400, keep: 1 }, { d: 4, learn: 400, keep: 1 }, { d: 5, learn: 400, keep: 1 }]]) {
      const B = P.planLeast(subs);
      expect(P.planSum(P.planCourse(subs, B, B).over)).toBeLessThanOrEqual(1);
      expect(P.planSum(P.planCourse(subs, B * .9, B * .9).over)).toBeGreaterThan(1);
    }
  });
  it("hôm nay học ít thì các ngày sau phải học nhiều hơn", () => {
    const B = P.planLeast([nhi, san]);
    expect(P.planLeast([nhi, san], 60)).toBeGreaterThan(B);
    expect(P.planLeast([nhi, san], 600)).toBeLessThan(B);
  });
  it("hôm nay vừa thi một môn thì hôm nay chỉ tính nửa ngày", () => {
    expect(P.planLeast([{ d: 0, learn: 0 }, { d: 2, learn: 300 }])).toBeCloseTo(200);
  });
  it("hôm nay là ngày cuối mà giờ không đủ thì không số giờ nào của các ngày sau cứu được", () => {
    expect(P.planLeast([{ d: 1, learn: 300 }], 200)).toBe(Infinity);
    expect(P.planLeast([{ d: 1, learn: 300 }], 300)).toBe(0);
  });
  it("hết bài thì là 0", () => {
    expect(P.planLeast([{ d: 5, learn: 0, keep: 1 }])).toBeLessThan(.1);
    expect(P.planLeast([])).toBeLessThan(.1);
  });
});

describe("phần bài hôm nay không để lại được", () => {
  it("các ngày sau chứa hết thì không ép", () => {
    expect(P.planForce([{ d: 3, learn: 200 }], 100)).toBe(0);
  });
  it("mai thi thì phải xong hết trong hôm nay", () => {
    expect(P.planForce([{ d: 1, learn: 80 }, { d: 9, learn: 400 }], 100)).toBe(80);
  });
  it("môn thi ngay sau: ngày thi môn trước chỉ còn nửa, phần không chứa hết phải học hôm nay", () => {
    expect(P.planForce([{ d: 1, learn: 0 }, { d: 2, learn: 332 }], 300)).toBe(182);
  });
  it("môn đã thi trong hôm nay không tính, không có bài thì bằng 0", () => {
    expect(P.planForce([{ d: 0, learn: 90 }, { d: 2, learn: 50 }], 100)).toBe(0);
    expect(P.planForce([], 100)).toBe(0);
  });
  it("hôm nay học đúng bấy nhiêu thì vẫn hết bài", () => {
    const subs = [{ d: 2, learn: 260, keep: 1 }, { d: 3, learn: 300 }, { d: 7, learn: 500, keep: 1 }], f = P.planForce(subs, 180);
    expect(f).toBeGreaterThan(0);
    expect(P.planCourse(subs, f, 180).over.map(Math.round)).toEqual([0, 0, 0]);
    expect(P.planSum(P.planCourse(subs, f - 20, 180).over)).toBeGreaterThan(10);
  });
});

describe("nút đỏ chọn môn nào", () => {
  const order = (...s: { id: string; d: number; mid?: boolean; left?: number; pct?: number }[]) =>
    [...s].sort((a, b) => P.planTurn({ mid: false, left: 0, pct: 0, ...a }) - P.planTurn({ mid: false, left: 0, pct: 0, ...b })).map((x) => x.id);
  it("môn thi hôm nay làm hết trước, kể cả khi môn khác đang học dở", () => {
    expect(order({ id: "sau", d: 1, mid: true, left: 90 }, { id: "nay", d: 0, pct: 0.9 })).toEqual(["nay", "sau"]);
  });
  it("bài đang học dở thì học nốt rồi mới sang môn khác", () => {
    expect(order({ id: "a", d: 3, left: 90 }, { id: "b", d: 5, mid: true, left: 50, pct: 0.8 })).toEqual(["b", "a"]);
  });
  it("mai thi mà còn bài thì bài đó trước; hết bài thì xen kẽ như thường", () => {
    expect(order({ id: "sau", d: 2, left: 200 }, { id: "mai", d: 1, left: 30, pct: 0.6 })).toEqual(["mai", "sau"]);
    expect(order({ id: "mai", d: 1, pct: 0.6 }, { id: "sau", d: 2, left: 200 })).toEqual(["sau", "mai"]);
  });
  it("môn chưa tới nửa đi trước, ngang nhau thì môn thi trước", () => {
    expect(order({ id: "a", d: 3, pct: 0.55 }, { id: "b", d: 5, pct: 0.45 })).toEqual(["b", "a"]);
    expect(order({ id: "a", d: 3, pct: 0.2 }, { id: "b", d: 5, pct: 0.1 })).toEqual(["a", "b"]);
  });
});

describe("xếp từng bài vào ngày", () => {
  it("bài nào cũng có chỗ, đúng thứ tự, không nằm vào ngày nghỉ", () => {
    const l = les(50, 40, 60, 45, 55, 30, 50), r = P.planSlots(l, [80, 110, 110, 0, 110]);
    expect(Object.keys(r)).toHaveLength(l.length);
    const days = l.map((x) => r[x.id]);
    expect([...days].sort((a, b) => a - b)).toEqual(days);
    expect(days).not.toContain(0);
    expect(days).not.toContain(3);
  });
  it("lệch do làm tròn bài thì co giãn cho vừa, không rơi bài cuối", () => {
    expect(P.planSlots(les(60, 60, 60), [0, 80, 80])).toEqual({ b1: 1, b2: 2, b3: 2 });
    expect(P.planSlots(les(10), [0, 1, 1, 1])).toEqual({ b1: 2 });
  });
  it("thật sự không đủ giờ thì chỉ thiếu các bài cuối", () => {
    expect(Object.keys(P.planSlots(les(60, 60, 60, 60), [0, 60, 60], 120))).toEqual(["b1", "b2"]);
  });
  it("không còn ngày nào thì không xếp được bài nào", () => {
    expect(P.planSlots(les(30), [60])).toEqual({});
    expect(P.planSlots([], [60, 60])).toEqual({});
  });
  it("lịch thật: mọi bài của hai môn đều có ngày học trước khi thi", () => {
    const L = [les(...Array(11).fill(49)), les(...Array(23).fill(25), ...Array(22).fill(4.7))], subs = [nhi, san];
    for (const B of [P.planLeast(subs), 270, 300, 420]) {
      const c = P.planCourse(subs, B, B);
      L.forEach((l, i) => {
        const today = new Set(P.planLessons(l, c.x[i][0]).ids), later = P.planSlots(l.filter((x) => !today.has(x.id)), c.x[i]);
        expect(today.size + Object.keys(later).length).toBe(l.length);
        expect(Math.max(...Object.values(later))).toBeLessThan(subs[i].d);
      });
    }
  });
});

/* 3.000 lịch thi bất kỳ: hễ đủ giờ thì không môn nào sót bài, ngày nào cũng không quá giờ. */
describe("lịch thi bất kỳ", () => {
  let seed = 7;
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const cases = Array.from({ length: 3000 }, () => {
    const n = 1 + Math.floor(rnd() * 4);
    const subs: Sub[] = Array.from({ length: n }, () => ({ d: 1 + Math.floor(rnd() * 14), learn: rnd() < .15 ? 0 : rnd() * 1500, keep: rnd() < .6 ? 1 : 0, pace: rnd() < .3 ? rnd() * 300 : 0 })).sort((a, b) => a.d - b.d);
    return { subs, B0: rnd() * 600, up: 1 + rnd() * .8 };
  });
  it("đủ giờ là hết bài, không ngày nào vượt giờ, không có số âm", () => {
    for (const { subs, B0, up } of cases) {
      const need = P.planLeast(subs, B0); if (need === Infinity) continue;
      const B = need * up + .001, r = P.planCourse(subs, B0, B), ds = subs.map((s) => s.d);
      expect(Math.max(...r.over)).toBeLessThan(.5);
      for (let t = 0; t < Math.max(...ds); t++) {
        const day = r.x.map((v) => v[t] || 0);
        expect(Math.min(...day)).toBeGreaterThanOrEqual(-1e-6);
        expect(P.planSum(day)).toBeLessThanOrEqual((t ? B * (ds.includes(t) ? .5 : 1) : B0) + 1e-6);
      }
    }
  });
  it("bài nào cũng nằm trước ngày thi của môn đó", () => {
    for (const { subs, B0, up } of cases) {
      const need = P.planLeast(subs, B0); if (need === Infinity) continue;
      const lists = subs.map((s) => { const a: number[] = []; for (let m = s.learn; m > 0;) { const k = Math.min(m, 4 + rnd() * 60); a.push(k); m -= k; } return les(...a); });
      const first = P.planCourse(subs, B0, need * up + .001), now = lists.map((l, i) => new Set(P.planLessons(l, first.x[i][0]).ids));
      const today = lists.map((l, i) => P.planSum(l.filter((x) => now[i].has(x.id)).map((x) => x.min))), left = subs.map((s, i) => ({ ...s, learn: s.learn - today[i] }));
      const B = P.planLeast(left, 0); if (B === Infinity) continue;   // hôm nay là ngày cuối và giờ đã chốt không đủ
      const r = P.planCourse(subs.map((s, i) => ({ ...s, today: today[i] })), B0, B + .001);
      lists.forEach((l, i) => {
        const rest = l.filter((x) => !now[i].has(x.id)), slot = P.planSlots(rest, r.x[i], r.over[i] > 1 ? r.over[i] : 0);
        expect(Object.keys(slot)).toHaveLength(rest.length);
        for (const t of Object.values(slot)) { expect(t).toBeGreaterThan(0); expect(t).toBeLessThan(subs[i].d); }
      });
    }
  });
});
