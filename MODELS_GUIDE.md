# Hướng Dẫn Models cho Magic Producer

## Tài Liệu Tham Khảo
- [Gemini API Docs](https://ai.google.dev/gemini-api/docs)
- [Models Documentation](https://ai.google.dev/gemini-api/docs/models)
- [Google AI Studio](https://aistudio.google.com/)

## Models Được Sử Dụng Trong App

### 1. Text Generation (Tạo Script, Phân Tích)

#### Gemini 2.5 Pro (Khuyến nghị)
- **Model Name**: `gemini-2.5-pro`
- **Mục đích**: Reasoning, complex tasks, script generation
- **Fallback**: `gemini-pro-latest`

#### Gemini 2.5 Flash (Khuyến nghị)
- **Model Name**: `gemini-2.5-flash`
- **Mục đích**: Fast responses, real-time tasks
- **Context Window**: 1 million tokens
- **Fallback**: `gemini-flash-latest`

#### Gemini 2.5 Flash Lite
- **Model Name**: `gemini-2.5-flash-lite`
- **Mục đích**: Fastest và cost-efficient nhất
- **Sử dụng cho**: High-frequency tasks

### 2. Video Generation (Tạo Video)

#### Veo 3.1 (Mới nhất - Khuyến nghị)
- **Model Name**: `veo-3.1`
- **Tính năng**: State-of-the-art video generation với native audio
- **Lưu ý**: Có thể cần quyền truy cập đặc biệt hoặc Vertex AI

#### Fallback Models (nếu Veo 3.1 không khả dụng):
- `veo-3`
- `veo-2`
- `veo-2.0-generate-preview-001`

**⚠️ Lưu ý quan trọng**: Video generation có thể:
- Cần quyền truy cập đặc biệt từ Google
- Yêu cầu Vertex AI API thay vì Gemini API
- Chưa được public cho tất cả người dùng

### 3. Image Generation (Tạo Hình Ảnh)

#### Nano Banana (Khuyến nghị)
- **Model Name**: `nano-banana`
- **Tính năng**: State-of-the-art image generation

#### Nano Banana Pro
- **Model Name**: `nano-banana-pro`
- **Tính năng**: Higher quality image generation

#### Fallback
- `gemini-2.0-flash-exp-image-generation`

### 4. Text-to-Speech (TTS)

#### Gemini 2.5 Flash TTS
- **Model Name**: `gemini-2.5-flash-preview-tts`
- **Fallback**: `gemini-2.5-flash-tts`

## Cách Kiểm Tra Models Có Sẵn

### Sử dụng Script Kiểm Tra

```bash
# Chạy script kiểm tra
node check_available_models.js
```

Script này sẽ:
1. Test tất cả các models phổ biến
2. Hiển thị models nào hoạt động
3. Hiển thị models nào không tìm thấy
4. Cảnh báo về quota issues

### Kiểm Tra Thủ Công

1. **Truy cập Google AI Studio**:
   - https://aistudio.google.com/
   - Đăng nhập và kiểm tra models có sẵn

2. **Kiểm tra API Documentation**:
   - https://ai.google.dev/gemini-api/docs/models
   - Xem danh sách models được hỗ trợ

3. **Test API trực tiếp**:
   ```bash
   curl "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent" \
     -H "x-goog-api-key: $GEMINI_API_KEY" \
     -H 'Content-Type: application/json' \
     -X POST \
     -d '{"contents":[{"parts":[{"text":"Hello"}]}]}'
   ```

## Cập Nhật Models Trong Code

### File: `types.ts`

Models được định nghĩa trong enum `AIModel`:

```typescript
export enum AIModel {
  SCRIPT = 'gemini-2.5-pro',
  FAST_TEXT = 'gemini-2.5-flash',
  VIDEO_FAST = 'veo-3.1',
  VIDEO_HQ = 'veo-3.1',
  TTS = 'gemini-2.5-flash-preview-tts',
  IMAGE_GEN = 'nano-banana'
}
```

### File: `services/geminiService.ts`

Function `generateVideo` tự động thử các fallback models nếu model chính không hoạt động.

## Xử Lý Lỗi

### Lỗi 404 - Model Not Found
- Model không tồn tại hoặc không được hỗ trợ
- **Giải pháp**: Thử fallback models hoặc kiểm tra tài liệu mới nhất

### Lỗi 429 - Quota Exceeded
- Đã vượt quá hạn mức sử dụng
- **Giải pháp**: 
  - Kiểm tra quota tại: https://ai.dev/usage?tab=rate-limit
  - Đợi reset quota hoặc nâng cấp gói

### Lỗi Permission Denied
- API key không có quyền truy cập model
- **Giải pháp**: 
  - Kiểm tra quyền trong Google Cloud Console
  - Đảm bảo API đã được enable

## Tài Nguyên Hữu Ích

- [Gemini API Documentation](https://ai.google.dev/gemini-api/docs)
- [Models Overview](https://ai.google.dev/gemini-api/docs/models)
- [Veo Video Generation](https://ai.google.dev/gemini-api/docs/models/veo)
- [Imagen Image Generation](https://ai.google.dev/gemini-api/docs/models/imagen)
- [Pricing Information](https://ai.google.dev/pricing)
- [Rate Limits](https://ai.google.dev/limits)

## Lưu Ý Quan Trọng

1. **Video Generation**: Có thể cần Vertex AI thay vì Gemini API
2. **Model Names**: Có thể thay đổi theo thời gian, luôn kiểm tra tài liệu mới nhất
3. **API Access**: Một số models có thể cần quyền truy cập đặc biệt
4. **Free Tier**: Có giới hạn, kiểm tra pricing trước khi sử dụng production

