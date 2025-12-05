from fastapi import FastAPI, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import os
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware

# Import services
from services import (
    generate_script,
    generate_news_script,
    analyze_viral_potential,
    generate_storyboard,
    transform_text_to_video_plan,
    generate_video_task
)

load_dotenv()

app = FastAPI(title="Magic Producer API", version="1.0.0")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Data Models ---
class ScriptRequest(BaseModel):
    topic: str
    style: str
    duration: str
    platform: str = "YouTube"
    targetAudience: str = "General Audience"
    language: str = "vi"

class NewsScriptRequest(BaseModel):
    headline: str
    category: str
    language: str = "vi"

class ViralAnalysisRequest(BaseModel):
    scriptContent: Dict[str, Any]
    language: str = "vi"

class StoryboardRequest(BaseModel):
    topic: str
    sceneCount: int = 5
    mode: str = "cinematic"
    language: str = "vi"

class TextToPlanRequest(BaseModel):
    inputText: str
    language: str = "vi"

class VideoGenRequest(BaseModel):
    prompt: str
    # Add other config fields as needed

# --- Routes ---

@app.get("/")
async def root():
    return {"message": "Magic Producer API is running"}

@app.post("/api/script/generate")
async def create_script(request: ScriptRequest):
    try:
        result = await generate_script(
            request.topic, 
            request.style, 
            request.duration, 
            request.platform, 
            request.targetAudience, 
            request.language
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/news/generate")
async def create_news_script(request: NewsScriptRequest):
    try:
        result = await generate_news_script(
            request.headline,
            request.category,
            request.language
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/viral/analyze")
async def analyze_viral(request: ViralAnalysisRequest):
    try:
        result = await analyze_viral_potential(request.scriptContent, request.language)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/storyboard/generate")
async def create_storyboard(request: StoryboardRequest):
    try:
        result = await generate_storyboard(
            request.topic,
            request.sceneCount,
            request.mode,
            request.language
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/plan/transform")
async def transform_plan(request: TextToPlanRequest):
    try:
        result = await transform_text_to_video_plan(request.inputText, request.language)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/video/generate")
async def create_video(request: VideoGenRequest, background_tasks: BackgroundTasks):
    # In a real app, you'd trigger a background task and return a job ID
    # For now, we'll just return a mock response
    return await generate_video_task(request.prompt)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
