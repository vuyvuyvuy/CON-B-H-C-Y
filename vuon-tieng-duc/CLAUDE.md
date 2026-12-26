# Vườn tiếng Đức

App luyện TestDaF của Vy: thi giấy ngày 13/5/2027, mục tiêu TDN 5 cả bốn kĩ năng. Giao diện tiếng Việt, nội dung tiếng Đức, mọi thứ đều có tương tác. Tách hẳn khỏi Phòng Trực: hai app không dùng chung file hay dữ liệu.

## App thật là một artifact

- Link: https://claude.ai/artifact/1t3EGkAqGG6EZgC39M7Bh9 (slug `07204e4a-be33-4288-99f1-4eec5ed3eeb0`), luôn để riêng tư. Luôn cập nhật đúng artifact này, không tạo cái mới: tiến độ học nằm trong db của nó.
- Repo chỉ giữ code và công cụ. **Nội dung học không commit**, vì repo công khai mà trong đó có audio sách, lời audio, đáp án và tài liệu học. Nội dung chỉ nằm trong artifact, `.gitignore` đã chặn:

| Trong artifact | Chép về đây khi cần | Là gì |
|---|---|---|
| `data/*.js` | `app/data/` | từ vựng, bài viết, đề nói, đề nghe, đáp án, icon, mục lục giọng đọc |
| `aud/*.mp3` | `app/aud/` | `u*` là audio sách thật, còn lại là giọng máy |
| `img/` | `app/img/` | biểu đồ của đề viết và đề nói |
| `nguon/` | `tools/nguon/` | nguồn để tạo lại data: từ vựng, bài nâng band, đề nghe tự soạn, Uni sicher 2 |

## Sửa app

1. Liệt kê file của artifact để biết version đang chạy. So code trong repo với bản đang chạy nếu nghi bị lệch.
2. Chép `data/*.js` về `app/data/` để chạy thử. Chỉ sửa giao diện hay chức năng thì không cần `aud`, `img`, `nguon`.
3. Sửa trong `app/`, chạy `bash tests/chay.sh`.
4. Cập nhật artifact: chỉ gửi file đã đổi (đường dẫn tính từ `app/`, ví dụ `js/plan.js`), file không gửi thì giữ nguyên. Mỗi lần gửi tối đa 256 file, một version tối đa 512 file.
5. Giữ nguyên capabilities: `{"db":{},"dictation":{},"downloads":{},"microphone":{},"sample":{"images":true},"speech":{},"tts":{},"user":{},"ui":{"claims":"all"}}`
6. Commit và push code như quy tắc ở `CLAUDE.md` gốc.

**Không đổi id** của từ (`w:<bài>:<từ>`), đề, bài viết hay đầu việc trong lịch: tiến độ và thẻ ôn gắn với id. Mức TDN app đưa ra chỉ là ước lượng, đừng viết chữ hứa hẹn đạt điểm.

## Đổi nội dung

Chạy từ thư mục `vuon-tieng-duc/`, cần `npm ci` và đủ `app/data`, `tools/nguon`.

| Muốn đổi | Sửa | Rồi chạy |
|---|---|---|
| Từ vựng, hoặc dùng icon mới trong js/data | `tools/nguon/words.txt` (icon có sẵn: `tools/icons.txt`) | `python3 tools/words.py` |
| Bài viết, thẻ từng cụm của bài viết | `tools/nguon/viet/bai.txt` (bài), `[1-6]*.txt` (cụm), `doi.json` (cách đổi cụm) | `python3 tools/mkviet.py` |
| Bài nâng band | `tools/nguon/drill/*.txt` | `python3 tools/mkdrill.py` |
| Đề nghe tự soạn | `tools/nguon/hv/s*.txt` | `python3 tools/hvparse.py`, rồi `python3 tools/tts/hvgen.py hv11` (tên những file cần đọc lại) |
| Uni sicher 2 | `tools/nguon/uni.json` (mốc giờ), `uni-hoi.json` (từ khoá, câu hỏi, link Drive) | `python3 tools/mkuni.py` |
| Đề nói, bài đọc, đáp án | sửa thẳng trong `app/data` | |

`words.txt` mỗi dòng **một từ**, không gộp họ từ: `mục|từ|số nhiều|nghĩa|động từ: er-Form, Präteritum, Perfekt|câu có [từ]|dịch câu|hình|mã cũ`. Cột mã cũ giữ id khi đổi chữ, đừng xoá.

Sau đó đọc giọng cho câu mới, không cần mp3 cũ:

```
bash tools/tts/get.sh          # lần đầu, tải ba giọng đọc
node tools/texts.js            # gom mọi câu cần đọc
python3 tools/tts/gen.py       # chỉ đọc file có câu mới, in ra file cần gửi lên artifact
                               # đổi giọng hay tốc độ thì thêm --lai <chữ đầu tên file>, ví dụ --lai t
node tools/cover.js            # sau dấu ; phải trống
```

Gửi lên artifact cả file `data/`, `aud/` đã đổi lẫn file `nguon/` đã sửa, để lần sau còn nguồn.

Giọng: từ, câu, bài mẫu đều giọng nữ `D`. Giọng nam (`X`, `M`) chỉ cho người thứ hai trong hội thoại và người ra đề, đã đọc chậm hơn 12% vì Vy thấy nam đọc nhanh, nuốt chữ.

**Khi Vy gửi thêm audio Uni sicher (bài 9–21):** đổi sang wav 16 kHz một kênh, `bash tools/tts/get.sh asr`, `python3 tools/tts/asr.py <file>.wav` để có mốc giờ từng chữ, soát câu theo sách, thêm track vào `uni.json` và `uni-hoi.json`. File trên 10 MB thì chỉ để link Drive. Trong lịch, bỏ `na` của bài đó (`app/js/plan.js`).

**Bộ Anki:** `python3 -m http.server 8123 -d app` rồi `python3 tools/anki.py` (cần `pip install genanki playwright` và đủ `app/aud`, `app/img`). Giữ mã bộ thẻ và GUID để Vy import đè mà không mất tiến độ.

## Code

JS thường, không bundler, thứ tự nạp ở `app/index.html`. Mỗi màn hình là một hàm trong `V`, điều hướng bằng `location.hash`, nút dùng `data-a`.

| File trong `app/js` | Việc |
|---|---|
| core | tiện ích, lưu trữ (`S`, `put`), ngày thi và mục tiêu, `say()`, micro, hỏi Claude |
| audio | một thẻ `<audio>` chung, tìm giọng ghi sẵn (`SND`, `clipKey`, `splitS`) |
| garten | trang Hôm nay: chọn số phút, hiện bài vừa đủ, tự tích khi xong |
| phim, woerter | phim hoạt hình từ vựng (`SETS` cảnh nền, `ACT` động tác, `actor()`), rồi chọn hình, nghe chọn, thẻ từng từ |
| kette | viết theo chuỗi thẻ: đổi cụm, ghép câu, đọc thuộc, bốn chặng mỗi đề |
| luot, dai | Lướt, Đài |
| nghe, hoeren_lesen | đề nghe như thi, Uni sicher 2, bài đọc có câu chứng minh |
| schreiben, sprechen | viết theo khung và ý, đề nói |
| thi, band | phiếu trả lời đề giấy, thi nói 7 Aufgabe, 9 bài nâng band |
| karten, plan | thẻ ôn và tiến độ, lịch học tính kịp ngày thi |

## Cách Vy học (đừng đổi khi chưa hỏi)

- Trang Hôm nay chỉ hỏi số phút, không bắt chọn bài. Bài xong thì tự tích.
- Từ vựng: phim, chọn hình, nghe chọn, rồi thẻ một từ một thẻ; động từ tách khỏi danh từ.
- Viết: không viết thật. Thuộc từng cụm, ghép câu, học ý và Redemittel theo đề.

## Bẫy đã gặp

- Trong app Claude trên điện thoại, micro và nhận giọng nói bị chặn: mọi bài nói phải làm được bằng ô chữ và micro của bàn phím. Trong Safari hoặc Chrome, lần đầu cho phép micro sẽ nạp lại trang, nên gọi `primeMic` trước khi đồng hồ chạy.
- iPhone chỉ phát tiếng sau lần chạm đầu tiên, và chỉ nên có một thẻ `<audio>`. Chỉ mở micro lúc đang nói.
- `put()` ghi đè trường `t` bằng thời gian: tiêu đề phải lưu ở `ti`.
- `KEYS` là object đánh số từ 1, không phải mảng.
- Hàm và biến là toàn cục chung cho mọi file js: tìm trùng tên trước khi thêm.
- Lịch: mỗi đầu việc trong `UNITS` là một bài làm trọn một lần; bài từ 40 phút dồn vào cuối tuần. `dep` là việc phải xong trước, `na` là bài chưa có file nghe (chỉ vào lịch khi bật "Tôi có file nghe").
