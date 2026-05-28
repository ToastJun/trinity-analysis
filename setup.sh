#!/bin/bash
# Trinity Analysis 复盘系统 - 新设备安装脚本
# 用法: git clone 后执行 ./setup.sh

set -e

echo "=== Trinity Analysis 安装 ==="

# 1. 安装依赖
echo "[1/4] 安装 npm 依赖..."
npm install

# 2. 初始化数据库
echo "[2/4] 初始化数据库..."
npx drizzle-kit push

# 3. 链接 Skills 到 Claude Code 全局目录
echo "[3/4] 链接 Skills..."
SKILLS_DIR="$HOME/.claude/skills"
mkdir -p "$SKILLS_DIR"

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SKILL_SOURCE="$SCRIPT_DIR/skills/trinity-trading-knowledge"
SKILL_TARGET="$SKILLS_DIR/trinity-trading-knowledge"

if [ -L "$SKILL_TARGET" ]; then
  rm "$SKILL_TARGET"
  echo "  已移除旧链接"
fi

if [ -d "$SKILL_TARGET" ]; then
  echo "  警告: $SKILL_TARGET 已存在且不是链接，跳过（如需覆盖请手动删除）"
else
  ln -sf "$SKILL_SOURCE" "$SKILL_TARGET"
  echo "  已链接 trinity-trading-knowledge → $SKILL_TARGET"
fi

# 4. 导入已有 JSON 记录（如果有）
echo "[4/4] 检查历史记录..."
RECORDS_DIR="$SCRIPT_DIR/data/records"
if [ -d "$RECORDS_DIR" ] && [ "$(ls -A "$RECORDS_DIR" 2>/dev/null)" ]; then
  echo "  发现 $(ls "$RECORDS_DIR"/*.json 2>/dev/null | wc -l | tr -d ' ') 条 JSON 记录"
  echo "  启动 dev server 后可通过 API 批量导入"
else
  echo "  暂无历史记录"
fi

echo ""
echo "=== 安装完成 ==="
echo "启动: npm run dev"
echo "访问: http://localhost:3000"
