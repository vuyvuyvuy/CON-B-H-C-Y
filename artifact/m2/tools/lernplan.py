"""Tách M2-Lernplan AMBOSS (PDF) thành JSON và nhúng vào trang M2 AMBOSS.

  python3 -I lernplan.py <Lernplan.pdf> <m2-amboss.html> <out.html>   # nhúng lộ trình + prompts/the-kien-thuc.md vào bản publish
  python3 -I lernplan.py <Lernplan.pdf> - <plan.json>                  # chỉ xuất JSON

Danh sách chương là tài liệu AMBOSS: chỉ nằm trong bản publish riêng tư, không commit.
Id chương = t<Tag>_<số> nên tách lại từ cùng PDF thì id giữ nguyên (tiến độ đọc trong db không mất).
"""
import difflib, html as H, json, os, re, subprocess, sys

ZW = "​"  # pdftotext để dấu cách rộng 0 sau số Tag/số chương: dấu hiệu tin cậy hơn layout

def join(a, b):
    # gạch nối cuối dòng + chữ thường là ngắt từ ("Komplementär-"+"medizin"); "Arbeits- und"+"Umweltmedizin" thì giữ
    return a[:-1] + b if a.endswith("-") and b[:1].islower() and not b.startswith("und ") else (a + " " + b).strip()

def parse(pdf):
    raw = subprocess.run(["pdftotext", "-raw", pdf, "-"], capture_output=True, text=True, check=True).stdout
    lines = raw.splitlines()
    # bảng tổng quan cuối file: "Tag 12 | Innere Medizin" → Fach lớn
    fach = {int(m[1]): m[2].strip() for m in (re.match(r"^\s*Tag (\d+) \| (.+)$", l) for l in lines) if m}
    days, cur, mode = {}, None, None
    for l in lines:
        s = l.strip()
        m = re.match(r"^Tag (\d+)" + ZW + r"\s*(.*)$", s)
        if m:
            n = int(m[1])
            if n > 85: cur = None; continue          # 86–100: Wiederholung/Generalprobe, không có chương
            cur = days[n] = {"tag": n, "fach": fach.get(n, ""), "sub": m[2].strip(), "ch": []}; mode = "sub"; continue
        if cur is None: continue
        m = re.match(r"^(\d+)" + ZW + r"\s*(.+)$", s)
        if m:
            assert int(m[1]) == len(cur["ch"]) + 1, (cur["tag"], s)
            cur["ch"].append(m[2]); mode = "ch"; continue
        if not s or s.startswith(("Die spezifisch", "zusammengestellte", "AMBOSS voreingestellt", "M2 LERNPLAN")):
            if s.startswith("Die spezifisch"): mode = None
            continue
        if mode == "sub": cur["sub"] = join(cur["sub"], s)
        elif mode == "ch": cur["ch"][-1] = join(cur["ch"][-1], s)   # tên chương xuống dòng
    out = []
    for n in sorted(days):
        d = days[n]
        chs = []
        for i, t in enumerate(d["ch"], 1):
            t = re.sub(r"\s+", " ", t)
            audio = "🎧" in t
            chs.append({"id": f"t{n}_{i}", "n": i, "t": t.replace("🎧", "").strip(), "a": audio})
        out.append({"tag": n, "fach": d["fach"], "sub": d["sub"] or d["fach"], "ch": chs})
    return out

def links(pdf, plan):
    """Gắn mã bài AMBOSS (u) cho từng chương, lấy từ link trong PDF: https://next.amboss.com/de/article/<u>.
    Chữ của link đọc từ pdftotext -bbox, rồi đi song song với danh sách chương theo đúng thứ tự."""
    import pypdf
    words, page = [], None
    for l in subprocess.run(["pdftotext", "-bbox", pdf, "-"], capture_output=True, text=True, check=True).stdout.splitlines():
        if "<page " in l: page = []; words.append(page)
        m = re.search(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', l)
        if m: page.append((*map(float, m.groups()[:4]), H.unescape(m[5])))
    L = []
    for i, p in enumerate(pypdf.PdfReader(pdf).pages):
        ph = float(p.mediabox.height)
        for a in p.get("/Annots") or []:
            a = a.get_object(); uri = (a.get("/A") or {}).get("/URI") or ""; m = re.search(r"/article/([A-Za-z0-9_-]+)", uri)
            if not m: continue
            x0, y0, x1, y1 = map(float, a["/Rect"]); x0, x1 = sorted((x0, x1)); y0, y1 = sorted((ph - y0, ph - y1))
            t = " ".join(w[4] for w in words[i] if x0 - 1 <= (w[0] + w[2]) / 2 <= x1 + 1 and y0 - 1 <= (w[1] + w[3]) / 2 <= y1 + 1)
            if L and L[-1][0] == m[1] and L[-1][2] == i: L[-1][1] += " " + t      # tên chương xuống dòng = 2 vùng link
            else: L.append([m[1], t, i])
    nz = lambda t: re.sub(r"[^a-z0-9äöüß]+", "", t.lower())
    k, miss = 0, []
    for d in plan:
        for c in d["ch"]:
            best = max(range(k, min(k + 12, len(L))), key=lambda j: difflib.SequenceMatcher(None, nz(c["t"]), nz(L[j][1])).ratio(), default=None)
            r = difflib.SequenceMatcher(None, nz(c["t"]), nz(L[best][1])).ratio() if best is not None else 0
            if r >= .72: c["u"] = L[best][0]; k = best + 1
            else: miss.append((c["id"], c["t"]))
    assert not miss, ("chương không tìm được link", miss[:5], len(miss))

def check(plan):
    assert [d["tag"] for d in plan] == list(range(1, 86)), "thiếu Tag"
    total = sum(len(d["ch"]) for d in plan)
    assert 800 <= total <= 900, total
    assert all(d["ch"] and d["fach"] for d in plan)
    return total

if __name__ == "__main__":
    pdf, tpl, out = sys.argv[1:4]
    plan = parse(pdf)
    total = check(plan); links(pdf, plan)
    js = json.dumps(plan, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    if tpl == "-":
        open(out, "w").write(js)
    else:
        html = open(tpl).read()
        tag = '<script id="m2-plan" type="application/json">null</script>'
        assert html.count(tag) == 1, "thiếu chỗ nhúng m2-plan"
        html = html.replace(tag, tag.replace("null", js))
        # quy tắc soạn thẻ kiến thức: file riêng cho dễ sửa, nhúng vào trang lúc build
        rules = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "prompts", "the-kien-thuc.md")
        rtag = '<script id="m2-rules" type="application/json">""</script>'
        assert html.count(rtag) == 1, "thiếu chỗ nhúng m2-rules"
        html = html.replace(rtag, rtag.replace('""', json.dumps(open(rules).read(), ensure_ascii=False).replace("<", "\\u003c")))
        open(out, "w").write(html)
    print(f"{len(plan)} Tag, {total} Kapitel → {out}")
