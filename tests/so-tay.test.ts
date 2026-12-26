import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Sổ tay phong-truc: gói mẫu trong sổ tay phải tự qua được script soi, và script phải bắt được gói hỏng.
const root = join(__dirname, "..");
const skill = readFileSync(join(root, ".claude/skills/phong-truc/SKILL.md"), "utf8");
const samples = [...skill.matchAll(/```json (\w+)\n([\s\S]*?)```/g)].map((m) => [m[1], m[2]] as const);
const dir = mkdtempSync(join(tmpdir(), "so-tay-"));
const check = (name: string, json: string) => {
  const f = join(dir, `${name}.json`);
  writeFileSync(f, json);
  try {
    return { code: 0, out: execFileSync("node", [join(root, ".claude/skills/phong-truc/scripts/check-bank.js"), f], { encoding: "utf8" }) };
  } catch (e) {
    const x = e as { status: number; stdout: string };
    return { code: x.status, out: x.stdout };
  }
};

describe("sổ tay phong-truc", () => {
  it("có đủ bốn gói mẫu và đầu file đúng dạng skill", () => {
    expect(samples.map(([k]) => k)).toEqual(["bai", "de", "truyen", "them"]);
    const head = /^---\nname: phong-truc\ndescription: "(.+)"\n---\n/.exec(skill);
    expect(head?.[1].length).toBeLessThanOrEqual(1024);
  });
  it.each(samples)("gói mẫu %s không có lỗi", (name, json) => {
    expect(check(name, json)).toMatchObject({ code: 0 });
  });
  it("bắt được đáp án ngoài lựa chọn, đề thiếu hình, đáp án dài bất thường, thẻ mơ hồ", () => {
    const r = check("hong", JSON.stringify({
      code: "X", lesson: "a", source: "Đề",
      cards: [{ front: "Slide nói gì về hen?", back: "x" }],
      lt: [{ stem: "Xử trí đầu tay cơn hen nặng?", opts: ["Khí dung salbutamol kèm thở oxy và theo dõi sát", "Nằm nghỉ", "Về nhà", "Uống nước"], why: "Cắt cơn trước, tìm nguyên nhân sau." }],
      qs: [{ year: 20250101, stem: "Hình sau là gì?", options: [{ k: "A", t: "Gan" }, { k: "B", t: "Lách" }], answer: "C", why: "Bờ tròn đều, nằm bên trái." }],
    }));
    expect(r.code).toBe(1);
    for (const t of ["mặt trước mơ hồ", "đáp án đúng dài", 'đáp án "C" không có']) expect(r.out).toContain(t);
  });
  it("trang có chỗ nhúng sổ tay", () => {
    expect(readFileSync(join(root, "artifact/phong-truc.html"), "utf8")).toContain("<!--pt-guide-->");
  });
});
