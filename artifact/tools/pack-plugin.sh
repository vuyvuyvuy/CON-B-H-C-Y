#!/bin/bash
# Đóng gói sổ tay thành plugin phong-truc: bash pack-plugin.sh <thư mục ra>
set -e
root="$(cd "$(dirname "$0")/../.." && pwd)"; out="${1:?thiếu thư mục ra}"
mkdir -p "$out/.claude-plugin" "$out/skills"
cp -r "$root/.claude/skills/phong-truc" "$out/skills/"
cat > "$out/.claude-plugin/plugin.json" <<JSON
{
  "name": "phong-truc",
  "version": "$(date -u +%Y.%-m.%-d)",
  "description": "Sổ tay của app ôn thi Phòng Trực: cách học, tính năng phải giữ, chuẩn thẻ và đề, cách soạn môn lâm sàng tự luận, cách nạp nội dung vào app."
}
JSON
out="$(cd "$out" && pwd)"; rm -f "$out.plugin"; (cd "$out" && zip -qr "$out.plugin" .claude-plugin skills)
echo "$out.plugin"
