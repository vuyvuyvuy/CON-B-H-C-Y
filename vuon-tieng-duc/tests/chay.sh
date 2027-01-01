#!/bin/bash
# Chạy mọi bài kiểm tra với bản trong app/. Tốt khi sau mỗi chữ ERR là 0 hoặc [].
# Cần: app/data (chép từ artifact), npm ci, pip install playwright, ffmpeg, và Chrome (đặt CHROME=... nếu không ở /usr/bin/google-chrome)
cd "$(dirname "$0")/.." && mkdir -p tests/img || exit 1
python3 tests/may_chu.py & S=$!; trap 'kill $S' EXIT; for i in $(seq 40); do curl -so /dev/null localhost:8123/index.html && break; sleep .25; done
run(){ echo "== $*"; timeout 900 python3 "tests/$@" 2>&1 | grep -a "ERR\|PE \|Traceback\|Error" || echo "không có dòng ERR, chạy tay để xem"; }
run man_hinh.py; run tabs.py; run phim.py; run luot.py; run homnay.py
for s in a b c d; do run luong_hoc.py 390 844 p $s; done
run cham_bai.py; run viet_noi.py; run gemini.py; run nghe.py; run uni1.py; run kich_thuoc.py 390 844 k; run kich_thuoc.py 1180 820 i
