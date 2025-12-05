#!/bin/bash

# Script tự động chạy Magic Producer trên macOS (mở 2 terminal riêng)
# Sử dụng: ./start-macos.sh hoặc bash start-macos.sh

PROJECT_DIR="/Users/queeniecao/APP SƯU TẦM/Magic Producer (Script -> Video)/Magic-Producer-Scrip-to-Video"

echo "🚀 Đang khởi động Magic Producer với 2 terminal riêng biệt..."
echo "=================================="

# Kiểm tra dependencies
if [ ! -d "$PROJECT_DIR/node_modules" ]; then
    echo "📦 Đang cài đặt dependencies..."
    cd "$PROJECT_DIR" || exit 1
    npm install
fi

# Mở Terminal 1 cho Backend
echo "🔧 Đang mở Terminal cho Backend..."
osascript <<EOF
tell application "Terminal"
    activate
    set backendWindow to do script "cd \"$PROJECT_DIR\" && echo '🔧 Magic Producer - Backend' && echo '==================================' && npm run dev:backend"
    set custom title of backendWindow to "Magic Producer - Backend"
end tell
EOF

# Đợi một chút
sleep 2

# Mở Terminal 2 cho Frontend
echo "🎨 Đang mở Terminal cho Frontend..."
osascript <<EOF
tell application "Terminal"
    activate
    set frontendWindow to do script "cd \"$PROJECT_DIR\" && echo '🎨 Magic Producer - Frontend' && echo '==================================' && npm run dev"
    set custom title of frontendWindow to "Magic Producer - Frontend"
end tell
EOF

echo ""
echo "=================================="
echo "✨ Đã mở 2 terminal riêng biệt!"
echo "=================================="
echo "📍 Backend:  http://localhost:8000 (Terminal 1)"
echo "📍 Frontend: http://localhost:5173 (Terminal 2)"
echo ""
echo "💡 Đóng các terminal để dừng services"
echo ""

