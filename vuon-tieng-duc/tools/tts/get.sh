#!/bin/bash
# Tải ba giọng đọc tiếng Đức (Piper) vào tools/tts/voices. Thêm chữ asr để tải cả bộ nhận giọng cho asr.py.
# Cần: pip install piper-tts soundfile numpy (asr: sherpa-onnx), và ffmpeg
mkdir -p "$(dirname "$0")/voices" && cd "$(dirname "$0")/voices" || exit 1
G=https://github.com/k2-fsa/sherpa-onnx/releases/download
for v in dii-high miro-high thorsten-medium; do n=vits-piper-de_DE-$v
 [ -d $n ] || { curl -fsSL $G/tts-models/$n.tar.bz2 | tar xj && echo "$n xong"; }; done
if [ "$1" = asr ]; then n=sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8
 [ -d $n ] || { curl -fsSL $G/asr-models/$n.tar.bz2 | tar xj && echo "$n xong"; }
 [ -f silero_vad.onnx ] || curl -fsSLO $G/asr-models/silero_vad.onnx; fi
