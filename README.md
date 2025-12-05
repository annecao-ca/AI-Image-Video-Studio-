<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Magic Producer - AI Image & Video Studio

Ứng dụng tạo video và hình ảnh chất lượng cao sử dụng Google Gemini API, Veo, và Imagen.

## ✨ Tính Năng

- 🎬 **Tạo Video**: Sử dụng Veo để tạo video từ text prompts
- 🎨 **Tạo Hình Ảnh**: Sử dụng Imagen/Nano Banana để tạo hình ảnh
- 📝 **Tạo Script**: AI tạo script video tự động
- 🎭 **Thiết Kế Nhân Vật**: Tạo và chỉnh sửa nhân vật AI
- 🎤 **Text-to-Speech**: Chuyển đổi text thành giọng nói
- 📊 **Phân Tích Viral**: Phân tích tiềm năng viral của nội dung

## 🚀 Cài Đặt

### Yêu Cầu Hệ Thống

- **Node.js** 18+ 
- **Python** 3.9+ (cho backend)
- **Gemini API Key** (lấy tại [Google AI Studio](https://ai.google.dev/))

### Bước 1: Clone Repository

```bash
git clone https://github.com/annecao-ca/AI-Image-Video-Studio-.git
cd AI-Image-Video-Studio-
```

### Bước 2: Cài Đặt Dependencies

**Frontend:**
```bash
npm install
```

**Backend:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # Trên Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### Bước 3: Cấu Hình API Key

Tạo file `.env.local` trong thư mục gốc:

```env
# Gemini API Configuration
GEMINI_API_KEY=your_gemini_api_key_here

# Backend sử dụng GOOGLE_API_KEY (cùng giá trị với GEMINI_API_KEY)
GOOGLE_API_KEY=your_gemini_api_key_here
```

**Lưu ý**: Thay `your_gemini_api_key_here` bằng API key thực tế của bạn từ [Google AI Studio](https://aistudio.google.com/app/apikey).

## 🎯 Chạy Ứng Dụng

### Cách 1: Sử Dụng Script Tự Động (Khuyến Nghị)

**Trên macOS:**
```bash
./start-macos.sh
```

Script này sẽ tự động mở 2 terminal riêng cho backend và frontend.

**Hoặc chạy trong 1 terminal:**
```bash
./start.sh
```

### Cách 2: Chạy Thủ Công

**Terminal 1 - Backend:**
```bash
npm run dev:backend
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

### Truy Cập Ứng Dụng

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000

## 📋 Scripts Hữu Ích

### Kiểm Tra Models Có Sẵn

```bash
node check_available_models.js
```

Script này sẽ kiểm tra các models nào hoạt động với API key của bạn.

### Alias Tiện Ích (macOS/Linux)

Thêm vào `~/.zshrc` hoặc `~/.bashrc`:

```bash
alias magic-producer='cd "/path/to/AI-Image-Video-Studio-"'
alias magic-start='./start-macos.sh'
alias magic-start-single='./start.sh'
```

Sau đó:
```bash
source ~/.zshrc  # hoặc source ~/.bashrc
magic-producer
magic-start
```

## 📚 Tài Liệu

- [MODELS_GUIDE.md](./MODELS_GUIDE.md) - Hướng dẫn về các models được sử dụng
- [Gemini API Docs](https://ai.google.dev/gemini-api/docs)
- [Google AI Studio](https://aistudio.google.com/)

## 🛠️ Cấu Trúc Dự Án

```
AI-Image-Video-Studio-/
├── backend/              # Python FastAPI backend
│   ├── main.py          # API endpoints
│   ├── services.py      # Gemini API services
│   └── requirements.txt # Python dependencies
├── components/          # React components
├── pages/              # Page components
├── services/           # Frontend services
├── types.ts           # TypeScript types
├── .env.local         # API keys (không commit)
└── package.json       # Node.js dependencies
```

## ⚠️ Lưu Ý Quan Trọng

### Video Generation

- Video generation (Veo) có thể cần quyền truy cập đặc biệt
- Một số models có thể yêu cầu Vertex AI thay vì Gemini API
- Kiểm tra [MODELS_GUIDE.md](./MODELS_GUIDE.md) để biết thêm chi tiết

### API Keys

- **KHÔNG BAO GIỜ** commit file `.env.local` lên Git
- File `.env.local` đã được thêm vào `.gitignore`
- Luôn giữ bí mật API key của bạn

### Quota & Pricing

- Kiểm tra quota tại: https://ai.dev/usage?tab=rate-limit
- Xem pricing tại: https://ai.google.dev/pricing
- Free tier có giới hạn, kiểm tra trước khi sử dụng production

## 🐛 Xử Lý Lỗi

### Lỗi 404 - Model Not Found

Model không tồn tại hoặc không được hỗ trợ. App sẽ tự động thử các fallback models.

### Lỗi 429 - Quota Exceeded

Đã vượt quá hạn mức sử dụng. Kiểm tra quota và đợi reset hoặc nâng cấp gói.

### Backend không chạy

Đảm bảo:
- Python virtual environment đã được kích hoạt
- Dependencies đã được cài đặt: `pip install -r requirements.txt`
- Port 8000 không bị chiếm dụng

## 🤝 Đóng Góp

Mọi đóng góp đều được chào đón! Vui lòng tạo issue hoặc pull request.

## 📄 License

MIT License

## 🔗 Liên Kết

- [GitHub Repository](https://github.com/annecao-ca/AI-Image-Video-Studio-)
- [Google AI Studio](https://aistudio.google.com/)
- [Gemini API Documentation](https://ai.google.dev/gemini-api/docs)

---

Made with ❤️ using Google Gemini API
