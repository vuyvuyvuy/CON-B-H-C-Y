# Vườn tiếng Đức

App luyện TestDaF của Vy: thi giấy ngày 13/5/2027, mục tiêu TDN 5 cả bốn kĩ năng. Giao diện tiếng Việt, nội dung tiếng Đức, mọi thứ đều có tương tác. Tách hẳn khỏi Phòng Trực: hai app không dùng chung file hay dữ liệu.

## App thật là một artifact

- Link: https://claude.ai/artifact/1t3EGkAqGG6EZgC39M7Bh9 (slug `07204e4a-be33-4288-99f1-4eec5ed3eeb0`), luôn để riêng tư. Luôn cập nhật đúng artifact này, không tạo cái mới: tiến độ học nằm trong db của nó.
- Repo chỉ giữ code và công cụ. **Nội dung học không commit**, vì repo công khai mà trong đó có audio sách, lời audio, đáp án và tài liệu học. Nội dung chỉ nằm trong artifact, `.gitignore` đã chặn:

| Trong artifact | Chép về đây khi cần | Là gì |
|---|---|---|
| `data/*.js` | `app/data/` | từ vựng, bài viết, đề nói, đề nghe, đáp án, icon, mục lục giọng đọc |
| `aud/*.mp3` | `app/aud/` | `u*` là Uni sicher 2: track có trong `nguon/uni.json` là giọng gốc của sách, có trong `nguon/uni2.json` là giọng máy đọc lời thoại sách. Còn lại đều là giọng máy |
| `aud/uhr-*.mp4` | `app/aud/` | đồng hồ nổi của phần nói, tạo lại bằng `python3 tools/uhr.py` |
| `img/` | `app/img/` | biểu đồ của đề viết và đề nói |
| `nguon/` | `tools/nguon/` | nguồn để tạo lại data: từ vựng, bài nâng band, đề nghe tự soạn, Uni sicher 1 và 2 |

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
| Phim từ vựng, phim ngắn trong Lướt | `tools/nguon/serie/` (bảng ở mục Phim bên dưới) | `node tools/serie.js`, có câu mới thì đọc giọng |
| Bài viết, thẻ từng cụm của bài viết | `tools/nguon/viet/bai.txt` (bài), `[1-6]*.txt` (cụm), `doi.json` (cách đổi cụm) | `python3 tools/mkviet.py` |
| Bài nâng band | `tools/nguon/drill/*.txt` | `python3 tools/mkdrill.py` |
| Đề nghe tự soạn | `tools/nguon/hv/s*.txt` | `python3 tools/hvparse.py`, rồi `python3 tools/tts/hvgen.py hv11` (tên những file cần đọc lại) |
| Uni sicher 2 | `tools/nguon/uni2/<track>.txt` (lời thoại, mỗi dòng một câu), `uni-hoi.json` (từ khoá, câu hỏi, thứ tự track, link Drive) | `python3 tools/tts/unigen.py <track>` nếu đổi lời thoại, rồi `python3 tools/mkuni.py` |
| Uni sicher 1: bài đọc, ghép mẩu tin, ngữ pháp | `tools/nguon/uni1/` `lesen1.txt`, `lesen2.txt`, `zuordnen.txt` (tự soạn), `umbau.txt`; cách ghi ở đầu script | `node tools/mkuni1.js` |
| Số liệu biểu đồ của đề nói | `tools/nguon/grafik.txt` | `python3 tools/mkgrafik.py` |
| Đề nói, bài đọc, đáp án | sửa thẳng trong `app/data` | |

`words.txt` mỗi dòng **một từ**, không gộp họ từ: `mục|từ|số nhiều|nghĩa|động từ: er-Form, Präteritum, Perfekt|câu có [từ]|dịch câu|hình|mã cũ`. Cột mã cũ giữ id khi đổi chữ, đừng xoá.

Sau đó đọc giọng cho câu mới, không cần mp3 cũ:

```
bash tools/tts/get.sh          # lần đầu, tải ba giọng đọc
node tools/texts.js            # gom mọi câu cần đọc
python3 tools/tts/aussprache.py  # bảng phát âm: chạy trước gen.py, hvgen.py mỗi khi thêm từ mới
python3 tools/tts/gen.py       # chỉ đọc file có câu mới, in ra file cần gửi lên artifact
                               # đổi giọng hay tốc độ thì thêm --lai <chữ đầu tên file>, ví dụ --lai t
node tools/cover.js            # sau dấu ; phải trống
```

### Phim

Mọi cảnh là **lời diễn** viết bằng chữ, máy tự dựng; không vẽ tay cảnh nào. Cách viết lời diễn, tên nhân vật, tên cảnh: `tools/nguon/serie/LUAT.md`.

| File trong `tools/nguon/serie/` | Là gì |
|---|---|
| `1.txt` … `5.txt` | 104 tập chuyện, mỗi tập một bài 8 từ: `câu có [từ] \| nghĩa \| lời diễn` |
| `canh/<mục>.txt` | lời diễn cho câu ví dụ của mọi từ chưa có tập chuyện: `<bài>.<từ> lời diễn` |
| `reel/*.txt` | cảnh của Lướt: thành ngữ, chuyện nhỏ, cụm danh động từ, biểu đồ |

Một lời diễn là các việc cách nhau bằng `;`, việc nào có `chữ:` ở đầu thì diễn đúng lúc giọng đọc tới chữ đó (`=:` là từ cần học, `+:` là cuối câu). `?` mở đầu một chỗ người học phải chạm, kéo hoặc chọn. Ví dụ: `set zimmer; L@-.3 happy; =: luggage@.3,0^ drop; +: L cheer; ? tap luggage 1 "Mở vali" => luggage shake`.

`serie.js` soi lỗi: thiếu hình, chữ làm mốc không có trong câu, vật được mời chạm mà không có. Xem cảnh: `python3 tests/phancanh.py`. Chạm thật mọi chỗ mời: `python3 tests/phim.py 1.1-0 4.1-5`.

Yêu cầu của Vy với phim (1/1/2027): các hình phải dính với nhau thành một chuyện, đừng vứt rời từng thứ vào cảnh; phải có chỗ để tương tác.

Gửi lên artifact cả file `data/`, `aud/` đã đổi lẫn file `nguon/` đã sửa, để lần sau còn nguồn.

Giọng: từ, câu, bài mẫu đều giọng nữ `D`. Giọng nam (`X`, `M`) chỉ cho người thứ hai trong hội thoại và người ra đề, đã đọc chậm hơn 12% vì Vy thấy nam đọc nhanh, nuốt chữ.

**Phát âm:** espeak sai trọng âm hoặc sai âm ở khoảng một phần tư số từ (Hotel, Semester, Großstadt, 2004). `aussprache.py` so mọi từ trong app với phát âm Wiktionary, ghi `tools/nguon/aussprache.json`; `tts.py` tự dùng file đó. Từ nào vẫn đọc sai thì thêm vào `HAND`, rồi `gen.py --lai <chữ đầu nhóm>`.

**Khi Vy gửi file nghe gốc của Uni sicher 2** (danh mục 68 track ở trang sách 256–257; cổng Google Drive không cho tải file trên 10 MB ; ngày 27/12/2026 Vy đã gửi file zip, nay đủ mọi track app dùng, 45/45 giọng gốc, trong sách chỉ còn thiếu 10 và 12; Vy không muốn làm thêm giọng máy cho sách này): đổi sang wav 16 kHz một kênh, `bash tools/tts/get.sh asr`, `python3 tools/tts/asr.py <file>.wav` để có mốc giờ từng chữ, lấy câu từ `uni2/<track>.txt`, thêm track vào `uni.json` (giọng gốc luôn thắng giọng máy), nén mp3 một kênh 48 kbit/s thành `aud/u<track>.mp3`, chạy `mkuni.py`. Số thứ tự câu giữ nguyên thì câu hỏi vẫn khớp.

**Bộ Anki:** `python3 -m http.server 8123 -d app` rồi `python3 tools/anki.py` (cần `pip install genanki playwright` và đủ `app/aud`, `app/img`). Giữ mã bộ thẻ và GUID để Vy import đè mà không mất tiến độ.

## Code

JS thường, không bundler, thứ tự nạp ở `app/index.html`. Mỗi màn hình là một hàm trong `V`, điều hướng bằng `location.hash`, nút dùng `data-a`.

| File trong `app/js` | Việc |
|---|---|
| core | tiện ích, lưu trữ (`S`, `put`), ngày thi và mục tiêu, `say()`, micro, hỏi Claude |
| audio | một thẻ `<audio>` chung, tìm giọng ghi sẵn (`SND`, `clipKey`, `splitS`) |
| garten | trang Hôm nay: chọn số phút, hiện bài vừa đủ, tự tích khi xong |
| buehne, szene, regie | sân khấu (`BU`): nhân vật có khớp chạy bằng lò xo; đạo cụ, phông cảnh, máy quay, chạm và kéo; đọc lời diễn và cho diễn đúng chữ |
| namen | tên tiếng Đức của mọi vật: chạm vật nào thì hiện và đọc tên vật đó |
| phim | máy chiếu: chữ chạy theo tiếng, chỗ mời chạm kéo chọn (`askRun`), hỏi nhanh giữa phim (`quickAsk`) |
| bild | tranh của từ (`picH`): dùng lại đúng cảnh trong phim, tĩnh ở danh sách và câu đố, diễn lại trên thẻ đã lật |
| woerter | phim, chọn hình, nghe chọn, thẻ từng từ; trò ghép đôi và der die das |
| umbau | Ngữ pháp: 20 mẫu đổi câu, mỗi mẫu quy tắc, 8 thẻ, ghép 3 câu; thẻ `g:<mẫu>-<số>` |
| kette | viết theo chuỗi thẻ: đổi cụm, ghép câu, đọc thuộc, bốn chặng mỗi đề |
| luot | Lướt: mỗi thẻ một phim ngắn, vuốt dọc. `RK` là từng loại thẻ, `LSEQ` là nhịp trộn: từ mới và thẻ đến hạn của hôm nay xen với thành ngữ, chuyện nhỏ, biểu đồ, ngữ pháp |
| dai | Đài |
| nghe, hoeren_lesen | đề nghe như thi, Uni sicher 2 đủ 21 bài, bài đọc ba dạng của đề thi (`m` là ghép mẩu tin), `lEst()` ước lượng mức đọc |
| schreiben, sprechen | viết theo khung và ý, đề nói |
| gemini | nói với Gemini: prompt cho từng đề và cho cả lượt thi, đồng hồ, đọc nhận xét dán về, chấm điểm |
| thi, band | phiếu trả lời đề giấy, thi nói 7 Aufgabe, 9 bài nâng band |
| karten, plan | thẻ ôn và tiến độ, lịch học tính kịp ngày thi |

## Cách Vy học (đừng đổi khi chưa hỏi)

- Trang Hôm nay chỉ hỏi số phút, không bắt chọn bài. Bài xong thì tự tích.
- Từ vựng: phim có chuyện và có chỗ chạm, chọn hình, nghe chọn, rồi thẻ một từ một thẻ; động từ tách khỏi danh từ.
- Lướt tính là học: trả lời xong thì từ, thẻ đến hạn, mẫu ngữ pháp và số phút đều vào lịch ôn và tự tích ở Hôm nay.
- Giao diện: giữ khu vườn đêm, nhưng nền phẳng và ít màu; màu chỉ nằm ở ô icon, nút chính và sân khấu. Danh sách là hàng trên một tờ giấy, không xếp ô màu.
- Viết: không viết thật. Thuộc từng cụm, ghép câu, học ý và Redemittel theo đề.
- Nói: nói bên Gemini vì bên đó nhận được giọng. App đưa đề, bấm giờ, soạn prompt theo tiêu chí TestDaF cho từng đề; Vy dán nhận xét về và app chấm. Điểm chung là trung bình ba tiêu chí, làm tròn (5 5 4 là 5).

## Bẫy đã gặp

- Trong app Claude trên điện thoại, micro và nhận giọng nói bị chặn: mọi bài nói phải làm được bằng ô chữ và micro của bàn phím. Trong Safari hoặc Chrome, lần đầu cho phép micro sẽ nạp lại trang, nên gọi `primeMic` trước khi đồng hồ chạy.
- iPhone chỉ phát tiếng sau lần chạm đầu tiên, và chỉ nên có một thẻ `<audio>`. Chỉ mở micro lúc đang nói.
- Mỗi lượt nói lưu ở ngăn `talk1`…`talk7` theo Aufgabe (ngăn `talk` là bản cũ, chỉ đọc), giữ đủ 24 lượt gần nhất vì kho giới hạn 256 KB một ngăn.
- Sang app khác thì trang bị treo, có khi bị tải lại: đồng hồ tính theo giờ thật và lượt nói dở được nhớ ở `localStorage['gt-noi']` 20 phút.
- `put()` ghi đè trường `t` bằng thời gian: tiêu đề phải lưu ở `ti`.
- `KEYS` là object đánh số từ 1, không phải mảng.
- Hàm và biến là toàn cục chung cho mọi file js: tìm trùng tên trước khi thêm. Trong `page.evaluate` của bài kiểm tra cũng vậy: `N`, `T`, `L`… đã có chủ.
- Trong phim, mọi tiếng nói đi qua `say()` hoặc `karaoke()`: gọi cái mới là cái đang đọc bị cắt và phim dừng ở câu đó. Chạm vật để nghe tên thì phải kiểm tra `kOn` trước.
- Sân khấu đợi `icons2.js` tải xong (`icoWait`) rồi mới diễn, không thì thiếu đạo cụ.
- Lịch: mỗi đầu việc trong `UNITS` là một bài làm trọn một lần; bài từ 40 phút dồn vào cuối tuần. `dep` là việc phải xong trước, `na` là đề giấy chưa có file nghe (chỉ vào lịch khi bật "Tôi có file nghe"). `first` là bài đo mức (đề nghe 1, ba bài đọc đầu), được xếp trước mọi thứ để `weakest()` sớm có số liệu. Thứ tự và chỉ số thẻ trong `umbau.txt` là id, chỉ thêm ở cuối.
- Bài đọc của Uni sicher 1 không có giọng đọc: Vy không muốn giọng máy cho sách này. Câu ngữ pháp thì có, như các bộ thẻ khác.
- Cần khoảng 60 phút mỗi ngày để xong phần cốt lõi (tính ngày 27/12/2026). Thêm bài cốt lõi thì chạy lại `needMin()` và bớt bài khác, đừng để con số này phình ra.
