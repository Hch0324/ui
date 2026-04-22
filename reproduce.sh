#!/bin/bash
set -e
ISSUE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# 1. 安装运行环境
# Node.js 项目依赖
cd "$ISSUE_DIR/init" && npm install

# 2. 将 init/ 复制为 workspace/
[ -d "$ISSUE_DIR/workspace" ] && rm -rf "$ISSUE_DIR/workspace"
cp -r "$ISSUE_DIR/init" "$ISSUE_DIR/workspace"
