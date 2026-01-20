#!/bin/bash
# 智慧物流平台一键启动脚本

cd "$(dirname "$0")"

echo "启动后端服务..."
(cd backend && ./venv/bin/python main.py) &
BACKEND_PID=$!

echo "启动前端服务..."
pnpm dev &
FRONTEND_PID=$!

echo ""
echo "服务已启动："
echo "  前端: http://localhost:5173"
echo "  后端: http://localhost:8000"
echo ""
echo "按 Ctrl+C 停止所有服务"

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM
wait
