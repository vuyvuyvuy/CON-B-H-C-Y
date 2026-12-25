# CLAUDE.md — Con Bệnh Cấp Cứu / Phòng Trực

## Quy tắc phiên làm việc

- Làm trên nhánh **`claude/medical-srs-app`**. Không tạo nhánh mới.
- Mỗi lần nhập tài liệu xong: ghi một dòng vào `docs/IMPORT_LOG.md`, commit, `git push -u origin claude/medical-srs-app`.
- Tài liệu học (thẻ, bài soạn, đề) là dữ liệu cá nhân: **không commit nội dung vào repo**. Repo chỉ giữ code trang,
  script trong `artifact/tools/` và nhật ký nhập (số lượng, tên đề; không chép câu hỏi).
- Viết tiếng Việt với Vy (người dùng). Khi Vy gửi slide và nhờ soạn bài / làm thẻ Anki thì dùng skill
  `soan-bai-lam-sang`; skill đó ra bài soạn PDF + `.apkg`, rồi mới nhập vào app theo quy trình dưới.

## Trong repo có hai app

- **Phòng Trực** (ôn y): mọi phần dưới đây.
- **Vườn tiếng Đức** (luyện TestDaF): thư mục `vuon-tieng-duc/`. Việc gì về app này thì đọc `vuon-tieng-duc/CLAUDE.md` trước;
  ngoài quy tắc nhánh và quy tắc không commit nội dung ở trên, các phần dưới không áp dụng cho nó.

## App thật là Artifact, không phải bản Next.js

App Vy dùng hằng ngày là **Phòng Trực**: `artifact/phong-truc.html`, publish tại
https://claude.ai/artifact/Dcb23dMtWcJ8sTwkMoz4Z8 (riêng tư, capabilities `db` + `assets` + `sample`).
Thư mục `src/`, `supabase/` là bản web cũ, không đụng khi nhập tài liệu.

Dữ liệu nằm ở hai chỗ:

| Loại | Nằm ở đâu | Ghi bằng |
|---|---|---|
| Môn, danh sách bài, lịch thi | kho db `subjects/<CODE>` | `ArtifactData` |
| Đề cũ (câu thi các năm) | kho db `subjects/<CODE>/questions/<id>` (đủ nội dung) | `ArtifactData` batch |
| Trắc nghiệm LT tự soạn | kho db, như đề cũ nhưng id bắt đầu `lt_` | `ArtifactData` batch |
| Thẻ Anki, bài soạn (chữ từng trang), ca tình huống, hình | nhúng trong trang ở `<script id="pt-data">` | build + publish lại trang |
| Ảnh trang PDF bài soạn | asset `/_blob/<id>` + db `pgimg/<id>` `{d: data URI}` + file `pg/<id>.webp` | Artifact asset + `ArtifactData` |
| Trạng thái ôn của mọi câu/thẻ (card, seen, wrong…) | db `subjects/<CODE>/questions/<id>` | trang tự ghi — **không bao giờ ghi đè** |

Thẻ Anki chỉ có trạng thái trong db (doc chỉ có `b`, `card`, `seen`…); nội dung nằm trong pack nhúng. Vì vậy
**id thẻ/câu phải giữ nguyên giữa các lần build**, đổi id là mất tiến độ ôn của Vy.

Môn hiện có (mã → tên): TMH0054 Tai Mũi Họng, THH0049 Tâm thần, DL0050 Da liễu LS, DL0050LT Da liễu LT, MAT Mắt,
TKLS Nội Thần kinh LS, TK0055 Thần kinh LT, GMHS0058 GMHS, SPK0052 Sản, NHI0053 Nhi, và các môn HK2 chưa có bài.
Đọc `subjects` trong db để biết danh sách mới nhất trước khi nhập.

## Bước 0 — luôn làm trước khi nhập

1. Đọc trang đang chạy: `Artifact` action `read` url ở trên (bắt buộc trước khi publish lại).
2. Tải `index.html` đang chạy (`Artifact` read, `path: "index.html"`) rồi tách dữ liệu nhúng:
   `node artifact/tools/live-data.js extract <index.html tải về> <scratch>/data.json`
   (bản build gốc không còn; data.json này là nguồn duy nhất của thẻ/bài soạn/ca các môn đang có).
3. Đọc `subjects/<CODE>` (lấy `lessons`, `version`) và liệt kê `subjects/<CODE>/questions` (`out_dir`) để
   biết id nào đã có, tránh trùng.

## A. Nhập đề cũ (PDF/ảnh/text đề thi các năm)

1. Tách từng câu: `stem`, `options` `[{k:"A",t:"…"}]` giữ đúng chữ cái đề, `answer` một chữ cái.
   Đề có đáp án/bảng đáp án thì dùng; không có thì tự giải theo sách VN và đặt `aiAnswer: true`.
   Không gộp, không bỏ, không bịa câu; chỉ sửa lỗi OCR hiển nhiên. Không đưa "Câu 3." vào stem.
2. Mỗi câu ghi thêm:
   - `id`: `dc_<môn viết thường>_c<số>` nối tiếp số lớn nhất đang có (vd `dc_mat_c1640`); đề TMH cũ dùng `e<đề>_n<câu>`.
   - `lesson`: id bài có sẵn trong `subjects/<CODE>.lessons`. Không khớp bài nào thì thêm bài mới vào `lessons`
     (id ngắn, tên kiểu giáo trình) — sửa doc môn bằng `update` kèm `if_version`.
   - `source`: tên đề, ví dụ `"RHM2023 · Đề cuối kì Mắt (18/12/2025)"`; cùng một đề thì cùng một chuỗi
     (trang gom theo `source` để "làm lại nguyên đề").
   - `year`: ngày thi dạng số `YYYYMMDD` (không rõ ngày thì `YYYYMM00`). `n`: số thứ tự câu trong đề.
   - `explanation`: 1–3 câu vì sao đúng, bám đáp án bộ môn.
   - `rep` (tuỳ chọn): danh sách `source` của các đề từng ra câu này hoặc biến thể của nó, gồm cả đề hiện tại.
     Câu trùng với câu đã có trong kho thì **không tạo câu mới**: thêm đề mới vào `rep` của câu cũ (`update` + `if_version`).
   - `img` (tuỳ chọn): hình của câu, tải lên asset rồi ghi `"/_blob/<id>"`; thêm data URI vào `data.media`
     với khoá `"/_blob/<id>"` và publish lại trang (app iPad/iPhone không tải được `/_blob`).
3. Ghi vào kho:
   `node artifact/tools/q-batch.js <CODE> <questions.json> <scratch>/qb` → mỗi `batch_NNN.json` là mảng
   `writes` (≤50 câu, dùng `file_path`) — truyền vào `ArtifactData` action `batch`. Script tự thêm `b = bucket(id)`
   (thiếu `b` thì trang không thấy câu) và `createdAt`.
4. Báo lại Vy: số câu theo bài, số câu AI giải, số câu trùng đã gộp vào `rep`.

## B. Nhập trắc nghiệm LT tự soạn

Như A, khác ở: `id` = `lt_<môn>_<bài>_<a|b|c><n>` (vd `lt_mat_mat3_b4`; tiền tố `lt_` là thứ tách nó khỏi Đề cũ),
`source: "Trắc nghiệm LT · tự soạn"`, `year` = ngày soạn `YYYYMMDD`. 4 lựa chọn, đáp án đúng không dài hơn hẳn
các lựa chọn sai.

## C. Nhập bộ thẻ Anki + bài soạn (+ ca tình huống) cho một môn

Đầu vào: `.apkg` (thường do skill `soan-bai-lam-sang` tạo) và bài soạn PDF từng bài.
Mọi file tải về/giải nén để trong thư mục riêng của scratchpad.

1. Môn + bài: tạo/cập nhật `subjects/<CODE>` với `{name, order, semester, exams:[{title, at:"…+07:00", done:false}],
   lessons:[{id, name}]}`. Id bài khớp với id dùng trong pack (vd `mat1`, `tkls_b5`).
2. Đọc `.apkg`: `node artifact/tools/dump-apkg.js <x.apkg> <scratch>/notes.json` (in deck id, tag),
   hình: `node artifact/tools/extract-media.js <x.apkg> <scratch>/media`.
3. Pack thẻ. Bộ `.apkg` do skill `soan-bai-lam-sang` tạo (1 file/bài, mặt sau `<div class="ans">`, `<span class="note">`,
   `<span class="pri">`, tag `HAY_THI`/`CO_THE_THI`/`IT_THI`) dùng
   `node artifact/tools/build-anki-pack.js <cfg.json> <outDir>` với cfg
   `{code, name, prio3:"HAY_THI", prio1:"IT_THI", lessons:[[id, "Bài N · tên", notes.json]]}` → id thẻ `<lesson>_<NNN>`
   (thứ tự theo note id; cùng `.apkg` thì cùng id). Cách này dùng cho MAT, TKLS, TK0055, GMHS0058.
   Bộ Anki kiểu cũ (TMH) dùng `node artifact/tools/build-pack.js <notes.json> <pdfDir> <outDir> <cfg.json>` với
   cfg `{code, source:"Anki · <Môn> › …", lessons:[[id, tên, file pdf, deck id]], prio3:"regex tag", prio1:"regex tag"}`.
   Id thẻ = `"a" + note id` của Anki, nên build lại từ cùng `.apkg` thì giữ nguyên id.
   (Các pack MAT/TKLS/TK0055 hiện tại dùng id kiểu `mat1_001`; khi build lại môn đã có phải giữ đúng id cũ —
   so với `data.json` trước khi thay.)
4. Câu bựa + mẹo: mỗi thẻ có `fun` (câu dễ thuộc, `**đậm**` = keyword) và `meo` (mẹo nhớ). Viết file
   `fun/<lesson>.txt` dạng `N| câu`, kiểm tra `node artifact/tools/check-fun.js <pack> <lesson> <fun.txt>`
   (không được rơi số hay keyword đỏ), gắn bằng `add-fun.js`. `meo` viết theo cụm thẻ liền nhau, mỗi cụm một
   "cảnh" đánh số (vd `🎬 Ca mổ ③/⑫ – …`), file `meo/<lesson>.txt` dạng `N-M| câu`, gắn bằng
   `FIELD=meo node artifact/tools/add-fun.js <pack> <lesson> <meo.txt>`. Mọi thẻ phải có cả `fun` lẫn `meo`.
5. Ca tình huống: mỗi bài 1 ca (setting ~40–70 chữ), 4–5 câu, file
   `{lesson, cases:[{title, setting, qs:[{stem, opts:[đúng, sai, sai, sai], why, covers:[số thẻ]}]}]}`.
   `check-cases.js` phải hết LỖI (4 lựa chọn, đáp án đúng không dài hơn 1,35× lựa chọn sai dài nhất); dòng
   "CHƯA PHỦ" chỉ để tham khảo. Build `build-cases.js <pack> <outDir> <files…>` (tự trộn đáp án, cố định theo id).
   Sau khi build, thêm `notes: {lesson: "notes/<CODE>__<lesson>.json"}` vào mục môn trong `<outDir>/packs/index.json`
   (build-anki-pack không tự ghi).
6. Bài soạn có ảnh trang: `DPI=110 python3 artifact/tools/pdf-notes.py <bai.pdf> <CODE> <lesson> "<tên>" <outDir>`
   → tải ảnh `img/*.webp` lên asset (`Artifact` publish `asset: true`, `file_paths` ≤ 25 file/lần; file phải nằm trong
   thư mục làm việc, nên chép tạm vào `/home/user/CON-B-H-C-Y/.up/` rồi xóa) → map tên→`/_blob/<id>` →
   `pdf-notes.py --urls <notes.json> <map.json>`; với mỗi ảnh ghi db `pgimg/<id>` `{d: "data:image/webp;base64,…"}`
   (batch ≤ ~900 KB; **mỗi doc ≤ 256 KiB** — ảnh webp > ~185 KB phải nén lại chất lượng thấp hơn trước khi ghi)
   và đưa file vào `files` của lần publish dưới tên `pg/<id>.webp` (dùng `root` = thư mục build,
   `files: [{"path":"pg/<id>.webp"}, …]`). File `pg/` chỉ là dự phòng khi xem file cục bộ; một phiên bản artifact giữ
   tối đa 512 file và đã gần đầy (từ môn Sản trở đi không thêm `pg/` nữa — publish lỗi "manifest exceeds 512" thì bỏ `files`).
   Mẹo: kết quả tải asset trả về theo đúng thứ tự `file_paths`, nên chép id từng đợt vào file rồi `paste` với danh sách tên.
   Kho db tối đa 100 MB tổng — mỗi môn ~30 MB base64 ảnh; gần đầy thì xóa `pgimg` của môn đã thi.
7. Hình thẻ: `media-map.json` `{ "tên.jpg": "data:image/…;base64,…" }` (data URI, vì app di động không tải `/_blob`).
8. Gộp và nhúng:
   ```
   node artifact/tools/live-data.js add    <scratch>/data.json <outDir> <media-map.json>
   node artifact/tools/live-data.js inline artifact/phong-truc.html <scratch>/data.json <scratch>/out.html
   ```
   Trang phải ≤ 16 MB. Sau khi drop môn chạy `live-data.js prune <data.json>` để bỏ hình không còn thẻ nào dùng.
   Sát giới hạn thì `live-data.js drop <data.json> <CODE>` bỏ môn đã thi xong
   (trạng thái ôn vẫn nằm trong db) hoặc giảm DPI/chất lượng ảnh.
9. Publish: `Artifact` publish `url` = link ở trên, `file_path` = `out.html` (+ `files` cho `pg/*.webp` mới).
   Không truyền `capabilities` (giữ nguyên). Mở trang kiểm tra môn mới hiện đủ bài, thẻ, ca.

## C'. Môn nạp qua kho db (xpack) – khi trang đã sát 16 MB

Trang không nhúng thêm được thì gói môn (đầu ra `live-data.js add` cho 1 môn: `{code, cards, cases, notes, pdf?}`) ghi vào db:
`xpack/<CODE>_<i>` = `{j: khúc JSON ~60k ký tự}`, `xpack/<CODE>` = `{v, parts, media: {tên hình: "/_blob/<md5>"}}`,
`xpack/index` = `{codes: [...]}`; hình thẻ là data URI ở `pgimg/<md5>`. Trang (`loadXPacks`) đọc sau pt-data và thay gói nhúng cùng mã;
đổi `v` mỗi lần ghi lại để máy bỏ bản IndexedDB cũ. TK0055 đang nạp kiểu này (18/12/2026).
Truyện cũng nạp được kiểu này (`loadXStories`): `xstory/<môn>_<i>` = `{j}`, `xstory/<môn>` = `{v, parts}`, `xstory/index` = `{codes}`;
đầu ra `build-stories.js` + `map-story-cards.js` (không cần `live-data.js story`). Truyện TK (`tk`) nạp kiểu này; hình dùng lại `/_blob` của hình thẻ trong xpack.

## D. Nhập truyện ôn (tab "Đọc truyện")

Đầu vào: thư mục `<môn>/` gồm `manifest.json` (subject, series, books[{file, title, chapters}]), `q00.md` (giới thiệu),
`q01.md`…, `img/`. **Không commit truyện vào repo** (Vy chọn vậy); chỉ để trong scratchpad.

0. Truyện gửi dạng `.docx` (mỗi quyển 1 file, "# Quyển N. …", "## Chương …", "### Hệ thống kiểm tra" có danh sách câu +
   "**Đáp án:**"): `python3 -I artifact/tools/docx-story.py <thư mục docx> <scratch>/st/<môn> "<Tên môn>" "<Tên bộ truyện>"`
   → ra manifest.json, q00.md (mục lục), q01.md…, img/ (phần kiểm tra thành bảng Câu hỏi | Đáp án). In cảnh báo nếu số câu ≠ số đáp án.
1. Map quyển ↔ bài Anki: sửa `artifact/stories.config.json` (`{<môn>: {anki: CODE, books: {q01: lessonId}}}`).
2. Thử parser: `node artifact/tools/build-stories.js <thư mục môn> <scratch>/st.json` — in số bảng ôn tập / chỗ lệch /
   chỗ "Sách" / ảnh từng quyển, thoát mã 1 nếu thiếu ảnh. Id khối = hash(quyển + loại + nội dung) nên sửa chỗ khác không làm lệch bookmark.
3. Ảnh: tải `img/*` lên asset (như C.6), ghi `pgimg/<id>` `{d: data URI}`, map tên→`/_blob/<id>` vào `blobmap.json`,
   chạy lại `build-stories.js … blobmap.json` (mọi `src` phải là `/_blob/…`).
4. Chia thẻ Anki theo chương: `node artifact/tools/map-story-cards.js <scratch>/st.json <scratch>/data.json` (ghi `books[].chCards`,
   cần pack của môn trong data.json) — cuối mỗi chương có nút ôn đúng các thẻ đó. Bảng Giao ban/Sổ tay KHÔNG phải thẻ Anki
   (chỉ tự kiểm tra Nhớ/Quên). Rồi `node artifact/tools/live-data.js story <scratch>/data.json <scratch>/st.json`, inline + publish như C.8–C.9.
5. Trạng thái đọc lưu ở db `story/<môn>` + bản sao localStorage `pt.st.<môn>`: `pos` (đọc truyện), `posT` (Chỉ bảng),
   `read` (% từng quyển), `chDone` (`<quyển>:<chỉ số ##>` → lúc đọc tới trang cuối chương; Sổ đòi nợ tính mỗi chương là 1 phần nợ
   loại "Truyện", lịch như thẻ Anki), `marks` (bookmark), `qz` (Nhớ/Quên theo id câu), `hl` (highlight: id khối + vị trí ký tự + ghi chú).
   Bản nào `at` mới hơn thắng cả gói. Nút "Ôn thẻ Bài N" chỉ hiện khi pack của môn (`anki` trong config) có thẻ bài đó.
   "Tải để đọc offline" chép ảnh `pgimg` vào IndexedDB `pt-img` của máy; trang không tự mở được khi mất mạng (chạy trong claude.ai).

## Sửa code trang

Sửa `artifact/phong-truc.html` trong repo (đây là bản gốc, không có pt-data), rồi làm lại bước C.8–C.9 với
`data.json` tách từ bản đang chạy để dữ liệu không mất. Commit thay đổi code.

## Kiểm tra nhanh sau khi nhập

- `node artifact/tools/live-data.js stat <data.json>`: số thẻ/ca/bài soạn từng môn.
- `ArtifactData` list `subjects/<CODE>/questions` với `out_dir`: đếm câu mới, xem vài doc có đủ `b`, `lesson`, `source`.
