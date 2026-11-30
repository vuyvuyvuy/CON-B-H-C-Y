# Truyện dạng .docx (mỗi quyển 1 file, "# Quyển N. Tên", "## Chương …", "### Hệ thống kiểm tra – …" gồm
# danh sách câu hỏi + "**Đáp án:**" + danh sách đáp án) -> thư mục truyện cho build-stories.js
# (manifest.json, q00.md giới thiệu, q01.md…, img/).
# python3 docx-story.py <thư mục docx> <thư mục ra (tên = mã môn, vd san)> "<Tên môn>" "<Tên bộ truyện>"
# Cần pandoc. Phần kiểm tra đổi thành bảng "Câu hỏi | Đáp án" để trang ẩn đáp án, tự chấm Nhớ/Quên.
import sys, os, re, glob, json, shutil, subprocess, tempfile

src, out, subject, series = sys.argv[1:5]
os.makedirs(os.path.join(out, 'img'), exist_ok=True)
cell = lambda s: s.replace('|', '\\|').strip()
books = []
for f in sorted(glob.glob(os.path.join(src, '*.docx')), key=lambda p: int(re.findall(r'\d+', os.path.basename(p))[-1])):
    n = int(re.findall(r'\d+', os.path.basename(f))[-1]); q = 'q%02d' % n
    tmp = tempfile.mkdtemp()
    md = subprocess.run(['pandoc', '-f', 'docx', '-t', 'gfm', '--wrap=none', '--extract-media=' + tmp, f],
                        capture_output=True, text=True, check=True).stdout
    lines, res, k, nimg = md.replace('\r', '').split('\n'), [], 0, 0
    title, chapters = None, []
    item = re.compile(r'^\s*(?:\d+\.|[-*])\s+(.*)$')
    def take_list(k):   # gom một danh sách (mục có thể kéo dài nhiều dòng thụt lề)
        items = []
        while k < len(lines):
            L = lines[k]
            if not L.strip(): k += 1; continue
            m = item.match(L)
            if m: items.append(m.group(1)); k += 1; continue
            if items and (L.startswith('    ') or items[-1] == ''):   # dòng nối; "> 45" bị pandoc hiểu thành trích dẫn
                t = L.strip(); t = '\\>' + t[3:] if t.startswith('> >') else t
                items[-1] = (items[-1] + ' ' + t).strip(); k += 1; continue
            break
        return items, k
    while k < len(lines):
        L = lines[k]
        if L.startswith('# ') and title is None:
            title = re.sub(r'^Quyển\s+(\d+)\.\s*', r'Quyển \1 · ', L[2:].strip())
        if L.startswith('## ') and L[3:].startswith('Chương'):
            L = '## ' + re.sub(r'^Chương\s+(\d+)\.\s*', r'Chương \1 · ', L[3:].strip()); chapters.append(L[3:])
        if L.startswith('### ') and 'kiểm tra' in L:
            res.append(L); k += 1
            qs, k = take_list(k)
            while k < len(lines) and not lines[k].strip(): k += 1
            ans = []
            if k < len(lines) and re.match(r'^\*\*Đáp án:?\*\*', lines[k]): ans, k = take_list(k + 1)
            if len(ans) != len(qs): print(f'  ⚠ {q}: {len(qs)} câu nhưng {len(ans)} đáp án ({L[4:]})')
            res += ['', '| Câu hỏi | Đáp án |', '|---|---|'] + [f'| {cell(a)} | {cell(ans[i] if i < len(ans) else "")} |' for i, a in enumerate(qs)] + ['']
            continue
        m = re.match(r'^<img src="([^"]+)"[^>]*?(?:alt="([^"]*)")?[^>]*/>', L.strip())
        if m:
            nimg += 1; ext = os.path.splitext(m.group(1))[1].lower().replace('.jpeg', '.jpg')
            name = f'san_{q}_{nimg:02d}{ext}'; shutil.copy(m.group(1), os.path.join(out, 'img', name))
            res.append(f'![{m.group(2) or ""}](img/{name})'); k += 1; continue
        if L.startswith('> '): L = L[2:]
        mi = item.match(L)
        if mi and not L.startswith('**'): L = '- ' + mi.group(1)
        res.append(L); k += 1
    shutil.rmtree(tmp)
    open(os.path.join(out, q + '.md'), 'w').write('\n'.join(res))
    books.append({'file': q + '.md', 'title': title, 'chapters': chapters})
    print(f'{q}: {title} · {len(chapters)} chương · {nimg} ảnh')
intro = [f'# {series} – Truyện ôn {subject}', '', '## Mục lục', ''] + [f'- {b["title"]}' for b in books]
open(os.path.join(out, 'q00.md'), 'w').write('\n'.join(intro) + '\n')
json.dump({'subject': subject, 'series': series, 'books': books}, open(os.path.join(out, 'manifest.json'), 'w'), ensure_ascii=False, indent=1)
