#!/usr/bin/env node
/**
 * Script để kiểm tra các models có sẵn với API key hiện tại
 * Chạy: node check_available_models.js
 */

import { GoogleGenAI } from "@google/genai";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { readFileSync } from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env.local manually
let apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || process.env.GOOGLE_API_KEY;

if (!apiKey) {
  try {
    const envPath = join(__dirname, ".env.local");
    const envContent = readFileSync(envPath, "utf-8");
    const lines = envContent.split("\n");
    
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith("#")) {
        const [key, ...valueParts] = trimmed.split("=");
        if (key && valueParts.length > 0) {
          const value = valueParts.join("=").trim();
          if (key === "GEMINI_API_KEY" || key === "GOOGLE_API_KEY" || key === "API_KEY") {
            apiKey = value;
            break;
          }
        }
      }
    }
  } catch (e) {
    // Ignore file read errors
  }
}

if (!apiKey) {
  console.error("❌ Không tìm thấy GEMINI_API_KEY trong .env.local");
  process.exit(1);
}

console.log("=".repeat(60));
console.log("KIỂM TRA MODELS CÓ SẴN VỚI API KEY");
console.log("=".repeat(60));
console.log(`API Key: ${apiKey.substring(0, 10)}...${apiKey.substring(apiKey.length - 5)}\n`);

const ai = new GoogleGenAI({ apiKey });

async function checkModels() {
  try {
    console.log("📋 Đang lấy danh sách models...\n");
    
    // Try to list models (if API supports it)
    // Note: This might not be available in all SDK versions
    try {
      const models = await ai.models.list();
      console.log("✅ Danh sách models từ API:\n");
      models.forEach(model => {
        console.log(`  - ${model.name || model.id}`);
      });
    } catch (e) {
      console.log("⚠️  Không thể list models từ API, đang test từng model...\n");
    }

    // Test các models phổ biến
    const modelsToTest = {
      "Text Generation": [
        "gemini-2.5-pro",
        "gemini-2.5-flash",
        "gemini-2.5-flash-lite",
        "gemini-3-pro",
        "gemini-pro-latest",
        "gemini-flash-latest"
      ],
      "Video Generation": [
        "veo-3.1",
        "veo-3",
        "veo-2",
        "veo-2.0-generate-preview-001"
      ],
      "Image Generation": [
        "nano-banana",
        "nano-banana-pro",
        "gemini-2.0-flash-exp-image-generation"
      ],
      "TTS": [
        "gemini-2.5-flash-preview-tts",
        "gemini-2.5-flash-tts"
      ]
    };

    console.log("🧪 Đang test các models...\n");

    for (const [category, models] of Object.entries(modelsToTest)) {
      console.log(`\n${category}:`);
      for (const model of models) {
        try {
          // Try a simple generateContent call
          const response = await ai.models.generateContent({
            model: model,
            contents: "Hi"
          });
          console.log(`  ✅ ${model} - Hoạt động`);
        } catch (error) {
          const errorMsg = error?.error?.message || error?.message || String(error);
          if (errorMsg.includes("404") || errorMsg.includes("not found")) {
            console.log(`  ❌ ${model} - Không tìm thấy`);
          } else if (errorMsg.includes("quota") || errorMsg.includes("429")) {
            console.log(`  ⚠️  ${model} - Quota exceeded (nhưng model có sẵn)`);
          } else {
            console.log(`  ⚠️  ${model} - Lỗi: ${errorMsg.substring(0, 50)}...`);
          }
        }
      }
    }

    console.log("\n" + "=".repeat(60));
    console.log("✅ Hoàn thành kiểm tra!");
    console.log("=".repeat(60));
    console.log("\n💡 Lưu ý:");
    console.log("  - Một số models có thể cần quyền truy cập đặc biệt");
    console.log("  - Video generation (Veo) có thể cần Vertex AI");
    console.log("  - Kiểm tra tại: https://ai.google.dev/gemini-api/docs/models");
    console.log("  - Hoặc tại Google AI Studio: https://aistudio.google.com/\n");

  } catch (error) {
    console.error("❌ Lỗi:", error);
    process.exit(1);
  }
}

checkModels();

