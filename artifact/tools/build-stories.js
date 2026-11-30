// Thư mục truyện của 1 môn (manifest.json, q00.md…, img/) -> gói truyện nhúng vào Phòng Trực.
// node build-stories.js <thư mục môn> <out.json> [blobmap.json]
//   blobmap.json: { "gm_b1_s08.jpg": "/_blob/<id>" } sau khi tải ảnh lên kho asset; thiếu thì ảnh trỏ tên file.
// Môn lấy theo tên thư mục (vd gmhs); map quyển ↔ bài Anki đọc từ artifact/stories.config.json.
// In thống kê từng quyển; thoát mã 1 nếu có ảnh không tìm thấy.
const fs = require('fs'); const path = require('path');
const [dir, outF, blobF] = process.argv.slice(2);
const code = path.basename(path.resolve(dir));
const man = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'stories.config.json'), 'utf8'))[code] || {};
const blob = blobF ? JSON.parse(fs.readFileSync(blobF, 'utf8')) : {};

const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return h.toString(36); };
const unesc = (s) => s.replace(/\\([\\`*_{}\[\]()#+\-.!<>|~])/g, '$1');
const escH = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (s) => escH(unesc(s)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, '$1<i>$2</i>');
const plain = (s) => unesc(s).replace(/\*+/g, '').trim();
const LECH = /≠ sách|⚠️|vở ghi sai/i;
const SACH = /(^|[^\p{L}])(Sách|GT)([^\p{L}]|$)|\(sách\)|giáo trình/u;
const REV_HEAD = /Giao ban sáng|Giao ban bổ sung|Sổ tay của Jonas/i;
const REV_COL = /hỏi|Câu hỏi|Trả lời|Đáp án/i;
const flag = (t) => LECH.test(t) ? 'l' : SACH.test(t) ? 's' : '';

function parse(file, md) {
  const blocks = []; const seen = {}; const missing = [];
  const push = (b, key) => { let id = hash(file + '|' + b.t + '|' + key); if (seen[id]) id += '_' + ++seen[id]; else seen[id] = 1; blocks.push({ i: id, ...b }); };
  let ch = -1, lastH3 = '';
  const lines = md.replace(/\r/g, '').split('\n');
  for (let k = 0; k < lines.length; k++) {
    const L = lines[k];
    if (!L.trim()) continue;
    let m;
    if ((m = /^(#{1,3})\s+(.*)$/.exec(L))) {
      const t = 'h' + m[1].length; if (t === 'h2') ch++; if (t === 'h3') lastH3 = m[2]; else lastH3 = '';
      push({ t, h: inline(m[2]), c: ch }, plain(m[2])); continue;
    }
    if ((m = /^!\[([^\]]*)\]\(([^)]+)\)/.exec(L))) {
      const src = m[2]; if (!fs.existsSync(path.join(dir, src))) missing.push(src);
      let cap = ''; let j = k + 1; while (j < lines.length && !lines[j].trim()) j++;
      if (j < lines.length && /^\*[^*].*\*\s*$/.test(lines[j].trim())) { cap = inline(lines[j].trim().slice(1, -1)); k = j; }
      const name = path.basename(src);
      push({ t: 'img', src: blob[name] || name, alt: plain(m[1]), cap, c: ch }, name); continue;
    }
    if (/^\|/.test(L)) {
      const rows = []; while (k < lines.length && /^\|/.test(lines[k])) rows.push(lines[k++]); k--;
      const cells = rows.filter((r) => !/^\|[\s:|-]+\|\s*$/.test(r)).map((r) => r.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((x) => x.trim()));
      const [head, ...body] = cells;
      const rev = REV_HEAD.test(lastH3) || head.some((h) => REV_COL.test(h));
      // bảng "Slide / vở | Sách / đã sửa": cả dòng là một chỗ lệch, đánh dấu ô cuối (bản đúng)
      const lechTb = head.some((h) => /slide|vở/i.test(h)) && head.some((h) => /sách|sửa|FIGO|hướng dẫn/i.test(h));
      push({ t: 'tb', rev: rev || undefined, head: head.map(inline), rows: body.map((r) => ({ q: hash(file + '|' + plain(r[0] || '')), cells: r.map((x, j) => ({ h: inline(x), f: (lechTb && j === r.length - 1 ? 'l' : flag(plain(x))) || undefined })) })), c: ch }, plain(cells.map((r) => r[0]).join('|')));
      continue;
    }
    // đoạn văn / mục danh sách: gom các dòng liền nhau
    let txt = L; while (k + 1 < lines.length && lines[k + 1].trim() && !/^(#|!\[|\||- )/.test(lines[k + 1])) txt += ' ' + lines[++k];
    const li = /^- /.test(txt); if (li) txt = txt.slice(2);
    push({ t: li ? 'li' : 'p', h: inline(txt), f: flag(plain(txt)) || undefined, c: ch }, plain(txt));
  }
  return { blocks, missing };
}

const books = []; let bad = 0;
const files = [{ file: 'q00.md', title: 'Giới thiệu', chapters: [] }, ...man.books];
for (const b of files) {
  const f = path.join(dir, b.file); if (!fs.existsSync(f)) { console.log(`THIẾU FILE ${b.file}`); bad++; continue; }
  const id = b.file.replace(/\.md$/, '');
  const { blocks, missing } = parse(id, fs.readFileSync(f, 'utf8'));
  const tb = blocks.filter((x) => x.t === 'tb'), rev = tb.filter((x) => x.rev);
  const lech = blocks.filter((x) => x.f === 'l').length + tb.reduce((s, x) => s + x.rows.reduce((a, r) => a + r.cells.filter((c) => c.f === 'l').length, 0), 0);
  const sach = blocks.filter((x) => x.f === 's').length + tb.reduce((s, x) => s + x.rows.reduce((a, r) => a + r.cells.filter((c) => c.f === 's').length, 0), 0);
  console.log(`${id}: ${blocks.length} khối · ${rev.length}/${tb.length} bảng ôn tập (${rev.reduce((s, x) => s + x.rows.length, 0)} câu) · ${lech} chỗ lệch · ${sach} chỗ "Sách" · ${blocks.filter((x) => x.t === 'img').length} ảnh${missing.length ? ` · THIẾU ẢNH: ${missing.join(', ')}` : ''}`);
  if (missing.length) bad++;
  const qids = rev.flatMap((x) => x.rows.map((r) => r.q)); if (new Set(qids).size !== qids.length) console.log(`  ⚠ ${id}: có câu hỏi trùng nhau trong bảng ôn tập`);
  books.push({ f: id, title: b.title, chapters: b.chapters, anki: cfg.books?.[id] || null, blocks });
}
const ids = books.flatMap((b) => b.blocks.map((x) => x.i)); console.assert(new Set(ids).size === ids.length, 'id khối bị trùng');
const bytes = fs.readdirSync(path.join(dir, 'img')).reduce((a, f) => a + fs.statSync(path.join(dir, 'img', f)).size, 0) * 4 / 3;   // ảnh lưu dạng base64
fs.writeFileSync(outF, JSON.stringify({ code, subject: man.subject, series: man.series, anki: cfg.anki || null, bytes: Math.round(bytes), books }));
console.log(`${outF}: ${(fs.statSync(outF).size / 1024).toFixed(0)} KB`);
process.exit(bad ? 1 : 0);
