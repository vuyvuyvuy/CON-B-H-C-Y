---
name: phong-truc
description: "Use when làm việc với app ôn thi Phòng Trực (Phòng Trực Y4): nạp đề cũ, slide, bộ Anki, trắc nghiệm LT, ca tình huống hoặc truyện vào app; đưa giải thích hay câu trả lời trong chat thành thẻ Thắp nhang; giải thích, soi lại đáp án một câu của app; sửa giao diện hay tính năng của app; lên kế hoạch ôn thi theo app; soạn môn lâm sàng thi tự luận (slide ôn, thẻ Anki, ca tính liều). Dùng cả khi người học chỉ gửi ảnh chụp màn hình app, link artifact Phòng Trực, hoặc nói thắp nhang, lộ trình, bảng trắng, tờ ruột, sổ lỗi."
---

# Sổ tay Phòng Trực

Viết cho Claude ở mọi dự án, mọi phiên. Đọc hết trước khi nạp bài, thêm thẻ, sửa app hoặc giải thích câu hỏi của app.

Phòng Trực là app ôn thi y khoa của một người học, chạy ở https://claude.ai/artifact/Dcb23dMtWcJ8sTwkMoz4Z8 (riêng tư, có kho dữ liệu `db`). Trang giữ code và nội dung cũ, kho giữ nội dung nạp thêm và trạng thái ôn.

| Người học nhờ | Làm gì |
|---|---|
| Thêm bài, thẻ, trắc nghiệm, đề cũ, ca, truyện | Ghi kho theo mục 4. Trang tự nhận, không phải cập nhật trang |
| Đưa giải thích hay câu trả lời trong chat thành thẻ | Ghi kho theo mục 5 |
| Hỏi vì sao đáp án là X | Trả lời theo mục 3, phần Đáp án, rồi đề nghị đưa vào Thắp nhang |
| Soạn môn lâm sàng thi tự luận: slide ôn, thẻ, ca có tính liều | Bản hướng dẫn Lâm sàng tự luận: tệp `lam-sang-tu-luan.md` cạnh sổ tay này, hoặc trường `ls` của `meta/guide` trong kho |
| Sửa giao diện, thêm tính năng | Mục 6 |

Không dựng app mới, không làm bản rút gọn ở nơi khác, không xuất tệp rồi để người học tự nạp khi ghi kho được.

## 1. Cách học để điểm cao

1. Mỗi môn một lộ trình, đi theo thứ tự bài. Trong một bài: 📖 truyện (chưa có truyện thì slide ôn hoặc bài soạn) → 🃏 thẻ Anki → 📝 đề cũ của bài → ✍️ trắc nghiệm LT → 🩺 ca tình huống (tuỳ chọn). Môn thi tự luận: 🖼️ slide → 🃏 thẻ → 🩺 ca, ca là bắt buộc. Không có chế độ nước rút.
2. Học hết mọi bài trong lịch giảng trước ngày thi: đọc truyện (hoặc slide) và học thẻ của bài. Không bỏ bài nào. Xếp giờ theo thứ tự: truyện và thẻ của mọi bài → thắp nhang và thẻ tới hạn → đề cũ → LT. Thiếu giờ thì trắc nghiệm lùi lại. Giờ không đủ cho cả phần bài thì nói rõ bài nào chưa có chỗ và mỗi ngày phải thêm mấy giờ, người học quyết.
3. Nhiều môn thi gần nhau thì ngày nào cũng học đủ các môn đó. Giờ trong ngày chia theo khối lượng và số ngày còn lại của từng môn. Hôm trước ngày thi dồn cho môn đó, môn khác chỉ học phần bài mà để lại là không kịp. Lập kế hoạch thì nói riêng từng môn: hôm nay học bài nào, bao nhiêu thẻ, bao nhiêu câu, các bài còn lại học ngày nào. Không chỉ nói môn thi gần nhất.
4. Đọc truyện trọn vẹn, đúng mạch. Không chèn việc khác vào giữa chương.
5. Còn giờ thì làm đề cũ ngay sau khi học bài đó, mỗi ngày một ít, xong hết trước ngày thi ít nhất một ngày để còn lượt ôn lại câu sai. Thiếu giờ thì học hết bài đã, đề cũ làm vào hôm trước ngày thi, khoảng 7 phần đề cũ 3 phần ôn thẻ.
6. Câu từng ra ở nhiều đề làm trước, rồi tới câu chưa làm. Không bốc ngẫu nhiên.
7. Giờ còn lại sau khi hết bài: đề năm nay lặp nhiều câu cũ (≥ 60%) thì dồn cho đề cũ, lặp ít (< 25%) thì dồn cho ôn thẻ, LT và hiểu bài.
8. Sai thì ghi vì sao sai, đưa giải thích vào Thắp nhang, hôm sau gặp lại. Đoán mò mà đúng vẫn tính là chưa thuộc.
9. Học hết bài rồi thì thi thử đủ câu, đủ giờ ít nhất một lần, 1 đến 3 ngày trước khi thi. Tối cuối chỉ xem tờ ruột và câu sai.
10. Số giờ còn lại tính theo tốc độ học thật của người học, không tính theo tốc độ mong muốn.

## 2. Tính năng phải luôn có

Thêm nội dung hay sửa code xong, các mục này vẫn phải chạy với nội dung mới.

| Chỗ | Phải có |
|---|---|
| Mọi câu có giải thích (đề cũ, LT, ca, OSCE, Hỏi bài) | Nút đưa giải thích vào Thắp nhang. Thẻ kèm hình của câu gốc |
| Sau khi trả lời | Đáp án, giải thích, thẻ Anki liên quan (chọn được từng thẻ), nút soi lại đáp án, chọn lý do sai, nút "Đoán mò", hỏi thêm Claude |
| Thẻ Anki | Lật thẻ là thấy "Đề đã hỏi": câu hỏi, đáp án, ra ở đề nào. Có nhãn "đã ra N đề" |
| Danh sách đề cũ | Theo từng đề và theo bài có % ra thi. Chọn được "chưa làm" hoặc "câu sai". Bài ngoài lịch giảng đứng đầu. Có mục gom mọi câu có hình |
| Hôm nay | "Ca trực hôm nay": mỗi môn sắp thi một khối riêng, không bỏ sót môn nào. Trong khối có số bài hôm nay, tên từng bài, và chỉ tiêu bằng số: chương hoặc slide, thẻ, câu đề, ca. Không thay bằng tổng hay % cả môn. Một nút đỏ cho việc kế tiếp: đi trọn từng bài (đọc, thẻ, ca) rồi mới sang môn khác, số ghi trên nút đúng bằng số mở ra. Nút cộng trừ giờ học hôm nay, bấm là mọi môn tự chia lại. "Dư giờ": nút ôn thẻ tới hạn, đề cũ, LT mà hôm nay chưa xếp. "Lịch trực tới ngày thi": mọi bài đều có ngày học trước ngày thi, kèm số giờ từng ngày; dòng "Chưa có chỗ" chỉ hiện khi giờ không đủ cho cả phần bài, kèm số giờ phải thêm. Đồng hồ đếm ngược ngày, giờ, phút, giây tới giờ thi, chạy từng giây. Câu phán theo số ngày còn lại, danh hiệu, mèo, "Án tử gần nhất", "Hàng chờ hành quyết": giữ giọng đùa, không đổi thành chữ nghiêm túc |
| Lộ trình | Việc hôm nay của môn, khớp số với màn Hôm nay. Các bài còn lại xếp theo từng ngày tới ngày thi, kèm số giờ. "Bài đã học" tính theo truyện (hoặc slide) và thẻ. Đủ 5 bước của từng bài (môn tự luận: slide, thẻ, ca), nhớ chỗ đang làm dở |
| Truyện | Quẹt ngang lật trang, slide bên trái cuộn dọc, kéo đổi độ rộng, chụm phóng to hình, hỏi ngay trong truyện, cuối chương có thẻ và LT của đúng chương đó rồi quay lại đúng trang |
| LT làm sai | Bảng trắng tự mở: Claude vừa vẽ vừa đọc, giọng cà khịa gắt. Dừng, tua từng đoạn, đổi giọng được |
| Thi thử | Tính giờ, không lộ đáp án trước khi nộp, chấm điểm, làm lại câu sai |
| Sổ lỗi, Tờ ruột | Gom câu sai theo lý do và theo bài. Tờ ruột gom ý còn yếu để đọc tối cuối |
| Nhịp học | Giây mỗi thẻ, phút mỗi chương, giờ học theo ngày |

## 3. Chuẩn nội dung

**Thẻ Anki**
- Mặt trước là một câu hỏi đứng một mình vẫn hiểu, nêu rõ đang hỏi gì của bệnh nào. Không có "slide nói gì", "con số nào", "lưu ý".
- Mặt sau ngắn, keyword trong `<b>`. Một thẻ một ý. Phủ hết ý của bài, kể cả ý chỉ có trong bảng và hình.
- `prio`: 3 hay thi, 2 có thể thi, 1 ít thi. Thêm `fun` (câu dễ thuộc) và `meo` (mẹo nhớ) khi có.
- Mỗi thẻ nối với mọi câu đề cũ đã hỏi đúng ý của thẻ: trường `ex` (mục 4). Môn nào cũng làm, và làm lại mỗi khi nạp thêm thẻ hay thêm đề. Chỉ nối khi mặt sau thẻ trả lời được câu đó, đọc từng câu mà nối, không nối theo chữ giống nhau. Câu không có thẻ nào khớp thì báo số lượng.
- Thẻ dịch Anh sang Việt để môn riêng, có một dòng định nghĩa.

**Truyện**
- Mỗi chương đọc khoảng 10 phút (1.500 đến 2.000 chữ). Dài hơn thì tách chương.
- Thẻ và LT cuối chương chỉ hỏi ý đã có trong chính chương đó (`ch` đúng số chương), không lẫn chương khác.
- Có chuyển tiếp: cuối chương dẫn sang chương sau, đầu chương nối lại chương trước.
- Bộ mới thì đổi mới nhân vật, bối cảnh, hệ thống. Không viết tiếp hay lặp bộ cũ.

**Trắc nghiệm LT**
- Viết như đề thi: tình huống ngắn, chấm thang điểm, phân loại ca. Danh sách có 6 ý thì ra 6 câu, mỗi câu một ý, không hỏi "gồm những gì".
- 4 lựa chọn cùng loại, dài ngang nhau, mồi nhử hợp lý. Đáp án đúng không dài hơn 1,35 lần lựa chọn sai dài nhất. Đủ mức dễ, hiểu, vận dụng.
- Không hỏi liều thuốc, trừ khi người học yêu cầu hoặc đề cũ của môn đã hỏi đúng liều đó.
- Môn có đề cũ thì đọc đề của bài đó trước (đề từ 2020 trở lên), viết LT theo cách ra đề của giảng viên và phủ hết thẻ của bài: thẻ nào cũng có ít nhất một câu.
- Bẫy hay gặp trong đề, dùng để viết lựa chọn sai:
  1. Ghép hai trục: thể tích với tốc độ, liều với đường dùng, tuổi với vị trí. Đúng một nửa vẫn là sai.
  2. Đổi một chữ trong ý đúng: gián tiếp thành trực tiếp, tăng thành giảm, một chất lạc nhóm trong danh sách.
  3. Mức nặng sát bên: một dấu hiệu làm đổi độ, chi tiết còn lại để gây nhiễu.
  4. Số thật của mốc khác: tuổi khác, bệnh khác, dấu khác. Có câu phải tự tính.
  5. Đảo cặp khái niệm: PT với aPTT, quá tải thể tích với áp lực, sữa mẹ với sữa bò.
  6. Chữ tuyệt đối (luôn, mọi, chỉ, chắc chắn) nằm ở câu sai.
  7. Việc làm trước: xử trí ngay hay chờ xét nghiệm.
- Dạng câu: phần lớn hỏi thẳng hoặc "phát biểu nào đúng", ca lâm sàng khoảng 1/8 (đề Y6 khoảng 1/4), câu SAI hoặc NGOẠI TRỪ khoảng 1/20. Giải thích phải chỉ ra bẫy nằm ở đâu.
- Đáp án nhóm tự giải hoặc còn "Chưa chắc" không tính là ý giảng viên.

**Đề cũ**
- Nhập đủ mọi câu, đúng thứ tự, kể cả câu trùng đề khác. Đề thiếu thì báo thiếu câu nào.
- Mỗi câu phải tự đứng được: câu "tiếp theo tình huống trên" thì chép lại tình huống. Câu không có lựa chọn thì thêm lựa chọn hoặc viết lại cho rõ hỏi gì.
- Câu có hình phải có hình. Mất hình thì vẽ lại và ghi "Hình minh hoạ (vẽ lại)".
- Đề bài và lựa chọn không lộ đáp án, không chứa ghi chú của người chép đề. Ghi chú chuyển vào giải thích.
- Đáp án có sẵn cũng phải đối chiếu lại với bài soạn trước khi nạp. Chưa chắc thì ghi chưa chắc.
- Nạp xong thì so đề với danh sách bài: bài nào chưa có câu đề, còn thiếu phần nào. Lịch học có thể xen bài của khối khác (Y4 lẫn Y6) nên phải so theo từng bài, không theo tên đề.
- Xếp từng câu vào đúng bài. Câu không thuộc bài nào trong lịch giảng thì vào bài có `extra: true`, tên "Ngoài lịch giảng: …".

**Đáp án và giải thích**
- Thứ tự tin cậy: đáp án bộ môn, sách và hướng dẫn Việt Nam, slide, bài giải của nhóm. Nhóm giải cũng sai, phải tự kiểm.
- Giải thích 1 đến 3 câu: vì sao đúng, vì sao lựa chọn dễ nhầm lại sai. Không mâu thuẫn với đáp án, không viết dở.
- Tự giải thì đặt `aiAnswer: true`. Không chắc thì mở đầu giải thích bằng "⚠ Chưa chắc: " và nói rõ vướng ở đâu.
- Slide khác sách thì ghi cả hai và nói đi thi chọn bên nào.

**Chữ trong app và khi trả lời**: ngắn, rõ, vào thẳng việc. Bảng có nhiều ý trong một ô thì xuống dòng đánh số, không nối bằng dấu chấm phẩy. Giọng cà khịa chỉ dùng ở bảng trắng và Hỏi bài.

**Nhận tài liệu và soạn cả môn**
- Nhận slide: so tên bài và tên giảng viên trên slide với lịch giảng, báo ngay slide sai hoặc thiếu. Hỏi thiếu gì thì liệt kê theo ngày và bài.
- Bài không có slide thì lấy trong sách. Có slide thì sách dùng để đối chiếu.
- Tài liệu gửi kèm lời dặn "chưa làm gì" thì chỉ cất, chờ bảo mới làm.
- Thứ tự soạn do Claude chọn cho hợp lý, không cần theo lịch giảng. Đã giao cả loạt thì làm đến hết, không hỏi lại giữa chừng.
- Xong bài hay quyển nào thì nạp app ngay bài đó, đủ truyện, thẻ, LT, để học trước.

## 4. Nạp nội dung vào kho

Dùng công cụ ghi kho của artifact (loại ghi được từng doc theo đường dẫn, có kiểm phiên bản). Làm đúng 5 bước:

1. Đọc `subjects/<MÃ MÔN>` để lấy danh sách bài `lessons: [{id, name}]`. Môn chưa có thì tạo: `{name, order, semester, exams: [{title, at: "2027-01-07T13:30:00+07:00", done: false}], lessons: []}`.
2. Đọc `deck/index`. Trường `m` liệt kê các gói đã có.
3. Ghi mỗi bài hoặc mỗi đề thành một doc `deck/<MÃ MÔN>__<tên>`. Doc tối đa 256 KB, dài hơn thì tách `deck/<MÃ MÔN>__<tên>_1`, `_2`…, mỗi doc đều có `code` và `lesson`.
4. Ghi lại `deck/index`: giữ mọi mục cũ, thêm `"<MÃ MÔN>__<tên>": <số mới, lấy giờ hiện tại tính bằng mili giây>`. App thấy số đổi thì nạp lại gói đó. Sửa gói cũ cũng phải đổi số.
5. Đọc lại doc vừa ghi, đếm số câu và số thẻ, báo cho người học.

Có chạy được lệnh thì soi gói trước khi ghi: `node scripts/check-bank.js <gói.json>` (nằm cạnh sổ tay này trong skill `phong-truc`). Hết dòng LỖI mới ghi.

Gói của một bài:

```json bai
{
  "code": "NHI0053", "lesson": "nhi1", "title": "Bài 1 · Hen trẻ em", "source": "Slide",
  "cards": [
    {"front": "Cơn hen nặng ở trẻ em: SpO₂ dưới bao nhiêu?", "back": "<b>&lt; 92%</b>", "prio": 3, "ch": 1,
     "fun": "Dưới **92** là chín phần nguy", "meo": "🎬 Phòng khám ①/⑥: máy đo kêu ở số 92"}
  ],
  "lt": [
    {"stem": "Bé 4 tuổi khò khè, nói từng từ, SpO₂ 90%, co kéo hõm ức. Mức độ cơn hen?",
     "opts": ["Nặng", "Nhẹ", "Trung bình", "Doạ ngưng thở"],
     "why": "SpO₂ < 92% và nói từng từ là cơn nặng. Doạ ngưng thở phải có lơ mơ hoặc phổi câm.", "lv": 2, "cards": [1]}
  ],
  "cases": [
    {"title": "Bé khò khè nửa đêm", "setting": "Bé trai 5 tuổi, tiền căn hen, vào cấp cứu lúc 2 giờ sáng vì khó thở, nói từng từ.",
     "qs": [{"stem": "Việc đầu tiên?", "opts": ["Thở oxy, khí dung salbutamol", "Chụp X-quang ngực thẳng", "Kháng sinh tĩnh mạch sớm", "Đo chức năng hô hấp"], "why": "Cơn nặng xử trí trước, xét nghiệm sau."}]}
  ],
  "notes": ["- Chữ của trang 1 bài soạn, **ý chính** in đậm", "- Chữ của trang 2"]
}
```

Gói của một đề cũ (mỗi đề một doc, câu nào cũng có `lesson`):

```json de
{
  "code": "NHI0053", "source": "Y2023 · Cuối kì Nhi (28/11/2025)",
  "qs": [
    {"n": 1, "lesson": "nhi1", "year": 20251128, "stem": "Trẻ 3 tuổi lên cơn hen nặng, thuốc cắt cơn đầu tay là gì?",
     "options": [{"k": "A", "t": "Salbutamol khí dung"}, {"k": "B", "t": "Montelukast"}, {"k": "C", "t": "Budesonide hít duy trì"}, {"k": "D", "t": "Theophylline uống"}],
     "answer": "A", "why": "Đồng vận β2 tác dụng ngắn cắt cơn nhanh nhất. Montelukast và budesonide dùng để ngừa cơn.", "aiAnswer": true}
  ]
}
```

Gói truyện của một bài (trường `story` là markdown, `# Quyển`, `## Chương`, `### mục`; cuối chương có `### Hệ thống kiểm tra`):

```json truyen
{
  "code": "NHI0053", "lesson": "nhi1", "series": "Tên bộ truyện",
  "story": "# Quyển 1. Tiếng khò khè\n\n## Chương 1. Đêm trực đầu tiên\n\nĐứa bé thở như có con mèo trong ngực. SpO₂ tụt xuống **90%**.\n\n### Hệ thống kiểm tra – Chương 1\n\n1. Cơn hen nặng ở trẻ em: SpO₂ dưới bao nhiêu?\n\n**Đáp án:**\n\n1. Dưới 92%."
}
```

Quy ước:
- `opts`: lựa chọn đầu tiên là đáp án đúng, app tự trộn. Đề cũ giữ thứ tự gốc thì dùng `options` và `answer`.
- App tự đặt id theo thứ tự: thẻ `<lesson>_001`, LT `lt_<lesson>_d01`, đề `dc_<tên gói>_c1`. Id gắn với tiến độ ôn, nên gói đã có thì chỉ thêm vào cuối hoặc giữ id cũ, không chèn giữa, không đánh số lại.
- `cards` trong một câu LT là số thứ tự các thẻ mà câu đó hỏi. `ch` trong thẻ là số chương truyện dạy thẻ đó, `0` khi truyện không dạy ý đó (thẻ làm thêm từ đề cũ): thẻ chỉ hiện ở bước Anki của bài, không lẫn vào chương nào. Có hai trường này thì cuối chương mới ra đúng thẻ và LT của chương.
- `ex` trong thẻ là danh sách id câu đề đã hỏi đúng ý thẻ đó: `"ex": ["dc_NHI0053__de1_c1"]`. App tự lấy câu hỏi, đáp án, tên đề từ kho và gộp câu trùng, nên ghi đủ id kể cả câu trùng, không chép chữ của câu vào thẻ. Ghi lại gói thẻ thì giữ nguyên `ex` cũ.
- Cùng một đề thì cùng một chuỗi `source`. `year` dạng số YYYYMMDD, không rõ ngày thì YYYYMM00. Câu từng ra ở đề khác thì thêm `rep: ["tên đề kia"]`.
- Hình: ghi `pgimg/<32 ký tự hex>` = `{"d": "data:image/webp;base64,…"}` (dưới 250 KB, rộng khoảng 900 px), rồi đặt `"img": "/_blob/<32 ký tự hex>"` trong thẻ hoặc câu. Trong truyện: `![mô tả](/_blob/<hex>)`, dòng dưới là `*chú thích*`.
- Kho tối đa 100 MB và ảnh chiếm phần lớn: chỉ cắt đúng hình cần nhìn, không lưu nguyên trang slide.
- Slide ôn của một bài: `"slides": ["<32 hex>", …]` trong gói của bài, `title` là tên bài. Ảnh slide tải lên artifact dạng asset, không ghi vào `pgimg`.
- Quên ghi mục lục thì vào Hồ sơ → Kiểm tra kho → Dò gói mới trong kho.

Không ghi đè `subjects/<MÃ MÔN>/questions/*`, `meta/*`, `story/*`, `mock/*`: đó là trạng thái ôn và lịch sử của người học. Sửa đáp án hay giải thích của câu cũ nằm trong `questions` thì chỉ `merge` đúng trường cần sửa (`answer`, `explanation`, `aiAnswer`).

## 5. Đưa giải thích trong chat vào Thắp nhang

Thắp nhang là hàng ôn hằng ngày. Giải thích xong một câu, đề nghị đưa vào đó. Ghi thẻ vào gói `deck/<MÃ MÔN>__them` (đã có thì thêm vào cuối `cards`), rồi đổi số trong `deck/index`:

```json them
{
  "code": "NHI0053", "source": "Từ chat",
  "cards": [
    {"id": "x_dc_NHI0053__de1_c1", "rel": true, "forQ": ["dc_NHI0053__de1_c1"], "lesson": "nhi1",
     "front": "Trẻ 3 tuổi lên cơn hen nặng, vì sao chọn salbutamol khí dung mà không chọn montelukast?",
     "back": "<b>Salbutamol cắt cơn trong vài phút</b><br>Montelukast chỉ ngừa cơn, không có tác dụng tức thì."}
  ]
}
```

- `rel: true` để thẻ vào Thắp nhang ngay hôm đó.
- Thẻ của một câu trong app: id là `x_<id câu>`, `forQ` chứa id câu, `img` chép từ câu. Câu ngoài app: id là `u_<bài>_<mốc thời gian>`, bỏ `forQ`.
- Mặt trước là câu hỏi đủ bối cảnh, không chỉ "Vì sao chọn A?".

## 6. Sửa code trang

- Code gốc: repo `vuyvuyvuy/CON-B-H-C-Y`, nhánh `claude/medical-srs-app`, tệp `artifact/phong-truc.html`, quy trình trong `CLAUDE.md`. Sửa ở đó, dựng lại với dữ liệu đang chạy rồi mới cập nhật artifact. Chỉ có artifact mà không có repo thì sửa đúng đoạn cần sửa, không viết lại trang.
- Bản đang chạy có thể mới hơn repo: so hai bản trước khi cập nhật.
- Giữ không khí phòng trực ban đêm: monitor đầu giường ở màn Hôm nay, nén nhang ở Thắp nhang, giấy ở truyện, thi thử và tờ ruột. Mỗi màn một nút đỏ chính.
- Không thêm chữ dẫn dắt, không thêm hai nút làm cùng một việc. Màn hẹp 360 px không tràn ngang, chữ không đè nhau.
- Không đổi quyền của artifact (db, assets, sample).
- Người học dặn điều gì dùng lâu dài (cách soạn, cách hiện, cách báo) thì thêm vào sổ tay này ngay trong lần đó.

## 7. Trước khi báo xong

- Số câu, số thẻ đọc lại từ kho khớp với tài liệu gốc. Thiếu thì nói thiếu câu nào.
- Mọi câu: đáp án nằm trong lựa chọn, có giải thích, có bài, không lộ đáp án, có hình nếu đề nhắc tới hình.
- Báo cáo ngắn: thêm bao nhiêu, câu nào tự giải, câu nào chưa chắc, học ở mục nào của app.
