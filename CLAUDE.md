# CLAUDE.md — Con Bệnh Cấp Cứu / Phòng Trực

## Quy tắc phiên làm việc

- Làm trên nhánh **`claude/medical-srs-app`**. Không tạo nhánh mới.
- Mỗi lần nhập tài liệu xong: ghi một dòng vào `docs/IMPORT_LOG.md`, commit, `git push -u origin claude/medical-srs-app`.
- Tài liệu học (thẻ, bài soạn, đề, truyện) là dữ liệu cá nhân: **không commit nội dung vào repo**. Repo chỉ giữ code trang,
  script trong `artifact/tools/` và nhật ký nhập (số lượng, tên đề; không chép câu hỏi).
- Viết tiếng Việt với Vy (người dùng), ngắn, không chữ thừa.

## Trong repo có hai app

- **Phòng Trực** (ôn y): mọi phần dưới đây.
- **Vườn tiếng Đức** (luyện TestDaF): thư mục `vuon-tieng-duc/`. Việc gì về app này thì đọc `vuon-tieng-duc/CLAUDE.md` trước;
  ngoài quy tắc nhánh và quy tắc không commit nội dung ở trên, các phần dưới không áp dụng cho nó.

## Đọc trước: skill `phong-truc`

`.claude/skills/phong-truc/SKILL.md` là **sổ tay duy nhất** về cách học, tính năng phải giữ, chuẩn thẻ/LT/đề/giải thích và
cách ghi nội dung vào kho. Đọc nó trước mọi việc với Phòng Trực. File này được nhúng vào trang (`#pt-guide`) lúc dựng, trang tự
chép sang kho `meta/guide`, và cùng nội dung nằm trong plugin riêng của Vy. `lam-sang-tu-luan.md` cạnh nó là bản cho môn lâm sàng thi viết (slide ôn, thẻ tự luận, ca tính liều), nhúng ở `#pt-guide-ls`;
trong app, Hồ sơ → Hướng dẫn cho Claude chọn chép một trong hai bản. Đổi nguyên tắc thì **chỉ sửa hai tệp này**, dựng lại trang,
cập nhật artifact, lưu lại plugin (`bash artifact/tools/pack-plugin.sh <thư mục ra>` rồi SavePlugin thư mục đó;
phiên cloud không lưu thẳng được thì gửi file `<thư mục ra>.plugin` bằng SendUserFile để Vy bấm Save plugin).

## App thật là artifact, không phải bản Next.js

Trang: `artifact/phong-truc.html` (bản gốc, không có dữ liệu). Đang chạy tại
https://claude.ai/artifact/Dcb23dMtWcJ8sTwkMoz4Z8 (slug `6625a904-3db0-46e8-8fb8-6297ed17f0bb`, riêng tư, quyền `db` + `assets` + `sample`;
không đổi quyền). `src/`, `supabase/` là bản web cũ, không đụng.

Công cụ artifact tùy phiên: `mcp__claude-artifacts__*` (get_artifact, list_files, read_file, publish_files, db_get, db_list, db_write,
db_write_files) hoặc `Artifact` / `ArtifactData`. Chưa thấy thì tìm bằng ToolSearch.

| Loại | Nằm ở đâu |
|---|---|
| Môn, danh sách bài, lịch thi | `subjects/<CODE>` |
| **Nội dung nạp mới** (thẻ, LT, đề, ca, bài soạn, truyện) | `deck/<CODE>__<tên>` + mục lục `deck/index` (mô tả ở SKILL.md mục 4) |
| Trạng thái ôn mọi câu, thẻ (card, seen, wrong…) | `subjects/<CODE>/questions/<id>`: trang tự ghi, **không bao giờ ghi đè** |
| Đề cũ, LT nạp trước 12/2026 | cùng doc trạng thái ở trên (có đủ `stem`, `options`…) |
| Thẻ, bài soạn, ca, truyện, OSCE, slide cũ | nhúng trong trang, `<script id="pt-data">` `{media, packs, stories, osce, slides}` |
| Gói cũ nạp qua kho | `xpack/*`, `xstory/*` (chỉ đọc, không dùng cho nội dung mới) |
| Ảnh | `pgimg/<32 hex>` = `{d: data URI}`, dùng qua `/_blob/<32 hex>`; bản gốc ở asset cùng id |
| Lịch sử | `meta/stats`, `meta/run`, `story/<môn>`, `mock/<CODE>`, `osce/<CODE>`, `insight/<CODE>`, `graves/<id>` |

Kho tối đa 100 MB, mỗi doc 256 KB. Gần đầy thì xóa `pgimg` ảnh trang bài soạn của môn đã thi
(kiểm tra id có trong asset và không câu, thẻ, truyện nào còn dùng): trang tự mở bản gốc `/_blob`, app iPad thì hiện chữ của trang.
Đã dọn: MAT, TKLS, GMHS0058 (26/12/2026). Kế tiếp nếu cần: SPK0052 (275 ảnh, ~39 MB).
Id thẻ và câu giữ nguyên mãi: đổi id là mất tiến độ ôn.

## Nhập tài liệu

1. Đọc SKILL.md mục 3 và 4. Tài liệu tải về để trong thư mục riêng ở scratchpad.
2. Soạn gói JSON: mỗi bài một gói, mỗi đề một gói.
   - Slide, nhờ soạn bài / làm thẻ: dùng skill `soan-bai-lam-sang` (ra PDF + `.apkg`), rồi `node artifact/tools/dump-apkg.js <x.apkg> <notes.json>`
     và `node artifact/tools/extract-media.js <x.apkg> <thư mục>` để lấy thẻ, hình.
   - Truyện: skill `truyen-dam-my-on-thi`; markdown từng quyển đưa thẳng vào trường `story`. Truyện `.docx`: `python3 -I artifact/tools/docx-story.py`.
   - Đề cũ: đếm đủ câu so với bản gốc, so với kho để điền `rep` hai chiều (đề mới nhập đủ cả đề, kể cả câu trùng).
3. Soi: `node .claude/skills/phong-truc/scripts/check-bank.js <gói.json…> [--mon <doc môn.json>]`. Hết LỖI, đọc kỹ các dòng NHẮC.
4. Ghi ảnh (`pgimg`), ghi gói (`deck/<CODE>__<tên>`), rồi ghi mục lục `deck/index` (đọc trước để lấy phiên bản, giữ mọi mục cũ).
   `db_write_files` đọc file trong thư mục làm việc: chép tạm vào `.up/`, ghi xong xóa.
5. Đọc lại kho, đếm, ghi `docs/IMPORT_LOG.md`, báo Vy: số câu theo bài, câu AI giải, câu chưa chắc, câu thiếu.

Sửa câu cũ nằm trong `subjects/<CODE>/questions`: `merge` đúng trường cần sửa, kèm phiên bản đang có.

Script cũ còn dùng khi phải dựng lại môn nhúng trong trang: `build-anki-pack.js`, `build-pack.js`, `build-cases.js`, `check-cases.js`,
`check-fun.js`, `add-fun.js`, `pdf-notes.py`, `build-stories.js`, `map-story-cards.js`, `q-batch.js` (cách dùng ghi ở đầu mỗi file).
Truyện nhúng: map quyển với bài ở `artifact/stories.config.json`.

## Sửa code trang

1. `get_artifact` lấy phiên bản đang chạy. Tải trang (quá lớn thì `read_file` `index.html.gz.part1` rồi `gunzip`), so phần code với
   `artifact/phong-truc.html`: bản đang chạy có thể mới hơn repo.
2. `node artifact/tools/live-data.js extract <index.html> <data.json>`: lấy dữ liệu nhúng từ bản đang chạy, đó là nguồn duy nhất.
3. Sửa `artifact/phong-truc.html`. Chạy `npx vitest run` (đoạn chia giờ các môn nằm giữa hai dấu `@plan`, có `tests/ke-hoach.test.ts`), rồi chạy thử với kho giả lập bằng Playwright ở 390, 820, 1280 px: không lỗi, không tràn ngang.
4. `node artifact/tools/live-data.js inline artifact/phong-truc.html <data.json> <out.html>`: nhúng dữ liệu và sổ tay. Trang tối đa 16 MB
   (sát thì `drop` môn đã thi rồi `prune`; trạng thái ôn vẫn ở kho).
5. Publish `out.html` làm `index.html` với `base_version` là phiên bản ở bước 1. Không truyền quyền. Mở lại kiểm tra số thẻ, đề, truyện.
6. Commit, push.

Trong code: dữ liệu từ kho bị đóng băng, muốn sửa thì chép ra object mới. Mọi chữ từ kho hoặc từ Claude phải qua `esc()` hoặc `rich()`.
Trang không dùng được alert/confirm/print, tải file, micro, fetch ra ngoài; script ngoài chỉ từ cdnjs, jsdelivr, unpkg.
