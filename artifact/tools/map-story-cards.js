// Chia thẻ Anki của mỗi bài về đúng chương truyện (để cuối chương ôn đúng thẻ của chương đó).
// node map-story-cards.js <st.json> <data.json | pack.json>
//   Mỗi thẻ của bài (quyển.anki) gán cho một chương thật (theo manifest), ghi books[].chCards = {c: [id thẻ]}
//   (c = chỉ số mục ## trong quyển). Ghi đè st.json.
//   Các tín hiệu:
//   Điểm mỗi chương = 2 × phần keyword có trong đáp án + phần keyword có trong lời truyện
//   + độ trùng câu hỏi với bảng kiểm tra + ½ độ trùng với lời truyện; lấy chương điểm cao nhất.
//   1. Keyword đỏ của thẻ (<b> ở mặt sau) nằm trong cột Đáp án của bảng "Hệ thống kiểm tra" của chương:
//      truyện soạn theo skill có đáp án cuối chương bám đúng các thẻ chương đó dạy.
//   2. Keyword nằm trong lời truyện của chương.
//   3. Cụm 2 chữ của câu hỏi trùng với câu hỏi trong bảng kiểm tra, rồi với lời truyện.
//   Bản cũ chỉ dùng (3) trên toàn chương nên đoạn móc cuối chương kéo thẻ của chương sau lên chương trước.
//   In các thẻ gán "ngược" (vào chương trước chương của thẻ liền trước) để soát tay.
const fs = require('fs');
const [stF, dataF] = process.argv.slice(2);
const st = JSON.parse(fs.readFileSync(stF, 'utf8')), data = JSON.parse(fs.readFileSync(dataF, 'utf8'));
const pack = data.cards ? data : data.packs.find((p) => p.code === st.anki); if (!pack) throw new Error('không có pack ' + st.anki);
const norm = (s) => (s || '').normalize('NFC').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .toLowerCase().replace(/thuỳ/g, 'thùy').replace(/thuỷ/g, 'thủy').replace(/hoá/g, 'hóa').replace(/\s+/g, ' ').trim();
const words = (s) => norm(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const grams = (s) => { const w = words(s), g = new Set(); for (let i = 0; i + 1 < w.length; i++) g.add(w[i] + ' ' + w[i + 1]); return g; };
const keysOf = (x) => [...(x.back || '').matchAll(/<b(?:\s[^>]*)?>(.*?)<\/b>/g)].map((m) => norm(m[1]).replace(/^[\s;,.:]+|[\s;,.:]+$/g, '')).filter((k) => k.length > 1);
const frac = (keys, txt) => keys.length ? keys.filter((k) => txt.includes(k)).length / keys.length : 0;
const overlap = (g, set) => { let n = 0; for (const t of g) if (set.has(t)) n++; return n / Math.max(1, g.size); };
for (const b of st.books) {
  if (!b.anki) continue;
  const h2 = b.blocks.filter((x) => x.t === 'h2');
  const real = h2.map((x, c) => [c, x]).filter(([, x]) => b.chapters.some((n) => words(n).join(' ') === words(x.h).join(' '))).map(([c]) => c);
  const ch = Object.fromEntries(real.map((c) => {
    const bl = b.blocks.filter((x) => x.c === c), quiz = bl.filter((x) => x.t === 'tb' && x.rev);
    const body = bl.filter((x) => !(x.t === 'tb' && x.rev)).map((x) => x.h || x.cap || (x.rows || []).map((r) => r.cells.map((y) => y.h).join(' ')).join(' ')).join(' ');
    const qs = quiz.flatMap((x) => x.rows.map((r) => r.cells[0]?.h || '')).join(' '), as = quiz.flatMap((x) => x.rows.map((r) => r.cells.slice(1).map((y) => y.h).join(' '))).join(' ');
    return [c, { ans: norm(as), body: norm(body), qg: grams(qs), bg: grams(body) }];
  }));
  b.chCards = Object.fromEntries(real.map((c) => [c, []]));
  const cards = pack.cards.filter((x) => x.lesson === b.anki && x.kind === 'anki');
  let back = [], prev = -1;
  for (const x of cards) {
    const keys = keysOf(x), g = grams(x.stem || x.front);
    let best = real[0], sc = [-1];   // điểm = 2·(1) + (2) + câu hỏi (3) + ½·lời truyện (3)
    for (const c of real) {
      const s = [frac(keys, ch[c].ans), frac(keys, ch[c].body), overlap(g, ch[c].qg), overlap(g, ch[c].bg)];
      const v = 2 * s[0] + s[1] + s[2] + 0.5 * s[3]; if (v > sc[0]) { sc = [v]; best = c; }
    }
    b.chCards[best].push(x.id);
    if (real.indexOf(best) < prev) back.push(`${x.id} → ${b.chapters[real.indexOf(best)]}`); prev = Math.max(prev, real.indexOf(best));
  }
  console.log(`${b.f} (${b.anki}): ${cards.length} thẻ ->`, real.map((c) => `${b.chapters[real.indexOf(c)].split(' · ')[0]}: ${b.chCards[c].length}`).join(' · '));
  for (const s of back) console.log('   ngược:', s);
}
fs.writeFileSync(stF, JSON.stringify(st));
