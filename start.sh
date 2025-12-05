#!/bin/bash

# Script tự động chạy Magic Producer (Backend + Frontend)
# Sử dụng: ./start.sh hoặc bash start.sh

PROJECT_DIR="/Users/queeniecao/APP SƯU TẦM/Magic Producer (Script -> Video)/Magic-Producer-Scrip-to-Video"

echo "🚀 Đang khởi động Magic Producer..."
echo "=================================="

# Kiểm tra xem đã ở đúng thư mục chưa
if [ ! -f "package.json" ]; then
    echo "⚠️  Đang chuyển đến thư mục dự án..."
    cd "$PROJECT_DIR" || exit 1
fi

# Kiểm tra dependencies
if [ ! -d "node_modules" ]; then
    echo "📦 Đang cài đặt dependencies..."
    npm install
fi

# Kiểm tra backend venv
if [ ! -d "backend/venv" ]; then
    echo "⚠️  Backend venv chưa được tạo. Vui lòng tạo virtual environment trước."
    exit 1
fi

# Hàm cleanup khi thoát
cleanup() {
    echo ""
    echo "🛑 Đang dừng các service..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

# Bắt trap để cleanup khi Ctrl+C
trap cleanup SIGINT SIGTERM

# Chạy Backend trong background
echo "🔧 Đang khởi động Backend (port 8000)..."
cd "$PROJECT_DIR/backend" || exit 1
source venv/bin/activate
uvicorn main:app --reload --port 8000 > ../backend.log 2>&1 &
BACKEND_PID=$!
cd "$PROJECT_DIR" || exit 1

# Đợi một chút để backend khởi động
sleep 2

# Kiểm tra backend có chạy không
if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo "❌ Backend không thể khởi động. Kiểm tra backend.log"
    exit 1
fi

echo "✅ Backend đã khởi động (PID: $BACKEND_PID)"

# Chạy Frontend
echo "🎨 Đang khởi động Frontend (port 5173)..."
npm run dev &
FRONTEND_PID=$!

echo "✅ Frontend đã khởi động (PID: $FRONTEND_PID)"
echo ""
echo "=================================="
echo "✨ Magic Producer đã sẵn sàng!"
echo "=================================="
echo "📍 Backend:  http://localhost:8000"
echo "📍 Frontend: http://localhost:5173"
echo ""
echo "📝 Logs:"
echo "   - Backend:  tail -f backend.log"
echo "   - Frontend: Xem trong terminal này"
echo ""
echo "⚠️  Nhấn Ctrl+C để dừng tất cả services"
echo ""

# Đợi frontend process
wait $FRONTEND_PID

