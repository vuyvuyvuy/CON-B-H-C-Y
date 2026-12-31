// Soi gói nội dung (deck/<MÃ MÔN>__…) trước khi ghi vào kho Phòng Trực.
// node check-bank.js <gói.json> [gói khác.json …] [--mon subjects.json]   (--mon: doc môn có lessons, để soi mã bài)
// In LỖI (phải sửa) và NHẮC (đọc lại bằng mắt). Có LỖI thì thoát mã 1.
const fs = require('fs');
const args = process.argv.slice(2), mi = args.indexOf('--mon');
const mon = mi >= 0 ? JSON.parse(fs.readFileSync(args.splice(mi, 2)[1], 'utf8')) : null;
const known = mon && new Set((mon.lessons || []).map((l) => l.id));
const plain = (h) => String(h ?? '').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
const norm = (s) => plain(s).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}<>≥≤]+/gu, ' ').trim();
const CONTEXT = /\b(tình huống|ca|câu|bệnh nhân) (trên|này ở trên)\b|như (trên|câu trước)|câu trước đó/i;
const PIC = /(hình|ảnh|biểu đồ|băng CTG|ECG|X[- ]?quang|siêu âm)( \S+){0,3} (sau|dưới đây|bên dưới|bên)( đây)?\b|cho hình|trong hình/i;
const VAGUE = /slide (nói|ghi|có)|^con số|^lưu ý|^mẹo nhớ|theo slide|bài này hay hỏi/i;
const DOSE = /\d+([.,]\d+)?\s?(mg|mcg|µg|g|UI|IU)(\/kg|\/m²|\/ngày|\/giờ)?\b/i;
let bad = 0;
for (const f of args) {
  const err = [], warn = [], d = JSON.parse(fs.readFileSync(f, 'utf8')), kb = Buffer.byteLength(JSON.stringify(d)) / 1024;
  const E = (id, t) => err.push(`${id}: ${t}`), W = (id, t) => warn.push(`${id}: ${t}`), ids = new Set(), stems = new Map();
  const uniq = (id) => { if (ids.has(id)) E(id, 'trùng id'); ids.add(id); if (!/^[\w-]+$/.test(id)) E(id, 'id chỉ dùng chữ không dấu, số, _ và -'); };
  const lesson = (x, id) => { const l = x.lesson ?? d.lesson; if (!l) E(id, 'thiếu lesson'); else if (known && !known.has(l) && !(d.title && l === d.lesson)) E(id, `bài "${l}" không có trong môn`); };
  const same = (id, s) => { const k = norm(s); if (stems.has(k)) W(id, `giống hệt ${stems.get(k)}`); stems.set(k, id); };
  const mcq = (q, id, exam) => {
    if (!plain(q.stem)) return E(id, 'thiếu stem');
    const O = q.opts ? q.opts.map((t, i) => ({ k: 'ABCDEF'[i], t, ok: !i })) : (q.options || []).map((o) => ({ ...o, ok: o.k === q.answer }));
    if (!O.length) { if (!q.answer) E(id, 'không có lựa chọn lẫn đáp án'); else if (!d.essay) W(id, 'câu không có lựa chọn, nên viết thành trắc nghiệm'); }
    else {
      const right = O.find((o) => o.ok); if (!right) return E(id, `đáp án "${q.answer}" không có trong lựa chọn`);
      if (O.some((o) => !plain(o.t))) E(id, 'có lựa chọn trống');
      if (new Set(O.map((o) => norm(o.t))).size < O.length) E(id, 'hai lựa chọn giống nhau');
      if (O.some((o) => /đáp án đúng|\(đúng\)|⚠|ghi chú|nhóm giải/i.test(o.t))) E(id, 'lựa chọn chứa ghi chú hoặc lộ đáp án');
      if (!exam) { const wrong = Math.max(...O.filter((o) => !o.ok).map((o) => plain(o.t).length)), n = plain(right.t).length;
        if (O.length !== 4) E(id, `có ${O.length} lựa chọn, cần 4`); if (n > 12 && n > 1.35 * wrong) E(id, `đáp án đúng dài ${n} chữ cái, lựa chọn sai dài nhất ${wrong}`);
        if (/gồm (những )?(gì|các)|liệt kê|kể tên/i.test(q.stem)) W(id, 'câu hỏi kiểu liệt kê, nên tách mỗi ý một câu');
        if (!d.essay && DOSE.test(O.map((o) => o.t).join(' ')) && /liều/i.test(q.stem)) W(id, 'hỏi liều thuốc'); }
      const r = norm(right.t); if (r.length > 8 && norm(q.stem).includes(r)) W(id, 'đề bài chứa nguyên văn đáp án đúng');
    }
    const why = plain(q.why || q.explanation); if (!why) E(id, 'thiếu giải thích'); else if (why.length < 25) W(id, 'giải thích quá ngắn');
    if (/đáp án (là |đúng là )?([A-F])\b/.test(why)) W(id, 'giải thích gọi đáp án bằng chữ cái, app trộn lựa chọn nên phải gọi bằng nội dung');
    if (CONTEXT.test(plain(q.stem))) E(id, 'câu nhắc tới tình huống ở câu khác, phải chép lại bối cảnh');
    if (PIC.test(plain(q.stem)) && !q.img) E(id, 'đề nhắc tới hình nhưng thiếu img');
    if (/đáp án|nhóm giải|ghi chú/i.test(plain(q.stem))) W(id, 'đề bài có chữ "đáp án/ghi chú", coi chừng lộ');
    same(id, q.stem);
  };
  if (!d.code) E(f, 'thiếu code (mã môn)'); if (kb > 250) E(f, `nặng ${kb.toFixed(0)} KB, phải tách dưới 250 KB`);
  const pad = (i, n) => String(i + 1).padStart(n, '0'), L = d.lesson, C = d.cards || [];
  C.forEach((c, i) => { const id = c.id || `${L}_${pad(i, 3)}`; uniq(id); lesson(c, id); const a = plain(c.front), b = plain(c.back);
    if (!a || !b && !c.img && !/<img/.test(c.back || '')) return E(id, 'thiếu mặt trước hoặc mặt sau'); if (VAGUE.test(a)) E(id, `mặt trước mơ hồ: "${a.slice(0, 60)}"`); else if (a.split(' ').length < 4 && !/[?]/.test(a)) W(id, `mặt trước quá ngắn: "${a}"`);
    if (![undefined, 1, 2, 3].includes(c.prio)) E(id, 'prio phải là 1, 2 hoặc 3'); if (b.length > 420 && !d.essay) W(id, 'mặt sau dài, nên tách thẻ'); if (c.ex && !(Array.isArray(c.ex) && c.ex.every((x) => typeof x === 'string' && /^[\w-]+$/.test(x)))) E(id, 'ex phải là danh sách id câu đề'); if (c.rel && !/^[xu]_/.test(id)) W(id, 'thẻ Thắp nhang nên có id x_… hoặc u_…'); if (d.essay && /tính liều/i.test(a) && !/\d\s?kg\b/.test(a)) E(id, 'ca bắt tính liều nhưng đề không có cân nặng'); same(id, c.front); });
  if (d.slides) { if (!d.lesson || !d.title) E('slide', 'gói có slides phải có lesson và title'); d.slides.forEach((u, i) => { if (!/^[0-9a-f]{32}$/.test(u)) E(`slide ${i + 1}`, `"${u}" không phải 32 ký tự hex`); }); }
  (d.lt || []).forEach((q, i) => { const id = q.id || `lt_${L}_d${pad(i, 2)}`; uniq(id); lesson(q, id); if (!id.startsWith('lt_')) E(id, 'id LT phải bắt đầu bằng lt_'); mcq(q, id);
    for (const n of q.cards || []) if (typeof n === 'number' && C.length && !C[n - 1]) E(id, `cards trỏ tới thẻ ${n} không có trong gói`); });
  (d.qs || []).forEach((q, i) => { const id = q.id || `dc_goi_c${i + 1}`; uniq(id); lesson(q, id); if (/^(lt_|x_|u_|c_)/.test(id)) E(id, 'id đề cũ không được bắt đầu bằng lt_, x_, u_, c_'); if (!(q.source || d.source || d.title)) E(id, 'thiếu source'); if (!/^\d{8}$/.test(String(q.year || ''))) E(id, 'year phải là YYYYMMDD'); mcq(q, id, true); });
  if (d.qs) { const ns = d.qs.map((q, i) => q.n ?? i + 1), miss = []; for (let n = 1; n <= Math.max(...ns); n++) if (!ns.includes(n)) miss.push(n); if (miss.length) W('đề', `thiếu câu số ${miss.join(', ')}`); }
  (d.cases || []).forEach((c, i) => { const id = c.id || `c_${L}_${i + 1}`; lesson(c, id); if (!c.title || !c.setting) E(id, 'ca thiếu title hoặc setting'); (c.qs || []).forEach((q, j) => { const k = q.id || `${id}_q${j + 1}`; uniq(k); mcq(q, k); }); });
  if (d.story) { for (const m of d.story.matchAll(/!\[[^\]]*\]\(([^)\s]*)\)/g)) if (!/^\/_blob\/[0-9a-f]{32}$/.test(m[1])) E('truyện', `hình "${m[1]}" chưa đổi sang /_blob/<32 hex>, app sẽ không hiện`);
    const ch = (d.story.match(/^## Chương/gm) || []).length, kt = (d.story.match(/^### .*kiểm tra/gim) || []).length; if (!d.lesson) E('truyện', 'thiếu lesson'); if (!/^# /m.test(d.story)) E('truyện', 'thiếu dòng "# Quyển …"'); if (!ch) E('truyện', 'không có "## Chương …"'); if (kt < ch) W('truyện', `${ch} chương nhưng ${kt} phần kiểm tra`); }
  console.log(`${f}: ${C.length} thẻ, ${(d.lt || []).length} LT, ${(d.qs || []).length} câu đề, ${(d.cases || []).length} ca, ${d.slides ? d.slides.length + ' slide, ' : ''}${d.story ? 'có truyện' : 'không truyện'}, ${kb.toFixed(1)} KB`);
  for (const x of err) console.log('  LỖI  ' + x); for (const x of warn) console.log('  NHẮC ' + x); if (!err.length) console.log('  Không có lỗi.'); bad += err.length;
}
process.exit(bad ? 1 : 0);
