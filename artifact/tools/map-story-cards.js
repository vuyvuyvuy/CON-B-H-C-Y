// Chia thẻ Anki của mỗi bài về đúng chương truyện (để cuối chương ôn đúng thẻ của chương đó).
// node map-story-cards.js <st.json> <data.json>
//   Mỗi thẻ của bài (quyển.anki) gán cho chương có nhiều cụm 2 chữ trùng với thẻ nhất; ghi books[].chCards = {c: [id thẻ]}
//   (c = chỉ số mục ## trong quyển, chỉ tính các mục là chương thật theo manifest). Ghi đè st.json.
const fs = require('fs');
const [stF, dataF] = process.argv.slice(2);
const st = JSON.parse(fs.readFileSync(stF, 'utf8')), data = JSON.parse(fs.readFileSync(dataF, 'utf8'));
const pack = data.packs.find((p) => p.code === st.anki); if (!pack) throw new Error('không có pack ' + st.anki);
const words = (s) => s.normalize('NFC').toLowerCase().replace(/<[^>]+>/g, ' ').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const grams = (s) => { const w = words(s), g = new Set(); for (let i = 0; i + 1 < w.length; i++) g.add(w[i] + ' ' + w[i + 1]); return g; };
for (const b of st.books) {
  if (!b.anki) continue;
  const h2 = b.blocks.filter((x) => x.t === 'h2');
  const real = h2.map((x, c) => [c, x]).filter(([, x]) => b.chapters.some((n) => words(n).join(' ') === words(x.h).join(' '))).map(([c]) => c);
  const text = Object.fromEntries(real.map((c) => [c, grams(b.blocks.filter((x) => x.c === c).map((x) => x.h || (x.rows || []).map((r) => r.cells.map((y) => y.h).join(' ')).join(' ') || x.cap || '').join(' '))]));
  b.chCards = Object.fromEntries(real.map((c) => [c, []]));
  const cards = pack.cards.filter((x) => x.lesson === b.anki && x.kind === 'anki');
  for (const x of cards) {
    const g = grams(x.stem + ' ' + x.answer); let best = real[0], sc = -1;
    for (const c of real) { let n = 0; for (const t of g) if (text[c].has(t)) n++; const s = n / Math.max(1, g.size); if (s > sc) { sc = s; best = c; } }
    b.chCards[best].push(x.id);
  }
  console.log(`${b.f} (${b.anki}): ${cards.length} thẻ ->`, real.map((c) => `${b.chapters[real.indexOf(c)].split(' · ')[0]}: ${b.chCards[c].length}`).join(' · '));
}
fs.writeFileSync(stF, JSON.stringify(st));
