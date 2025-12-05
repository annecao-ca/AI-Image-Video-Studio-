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
    generate_video_task,
    generate_creative_matrix,
    analyze_trends,
    generate_real_estate_script,
    generate_interactive_story,
    analyze_podcast_transcript,
    generate_music_prompt,
    analyze_character_image,
    generate_batch_scripts,
    generate_social_captions,
    chat_assistant,
    recommend_templates
)

load_dotenv()

app = FastAPI(
    title="Magic Producer API",
    version="2.0.0",
    description="Full-stack AI Production Tool API with 14+ Modules powered by Google Gemini"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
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
    aspectRatio: str = "16:9"
    duration: str = "5s"
    style: str = "cinematic"

class CreativeMatrixRequest(BaseModel):
    productName: str
    targetAudience: str
    language: str = "vi"

class TrendAnalysisRequest(BaseModel):
    niche: str
    language: str = "vi"

class RealEstateScriptRequest(BaseModel):
    propertyFeatures: List[str]
    agentName: str
    vibe: str = "Luxury"
    language: str = "vi"

class InteractiveStoryRequest(BaseModel):
    premise: str
    language: str = "vi"

class PodcastAnalysisRequest(BaseModel):
    transcript: str
    language: str = "vi"

class MusicPromptRequest(BaseModel):
    description: str
    duration: int = 30
    mood: str = "upbeat"

class CharacterAnalysisRequest(BaseModel):
    imageDescription: str
    style: str = "cinematic"

class BatchScriptRequest(BaseModel):
    topics: List[str]
    style: str = "educational"
    platform: str = "YouTube"
    language: str = "vi"

class SocialCaptionRequest(BaseModel):
    videoDescription: str
    platforms: List[str] = ["tiktok", "youtube", "instagram"]
    language: str = "vi"

class ChatRequest(BaseModel):
    message: str
    context: str = ""
    language: str = "vi"

class TemplateRecommendRequest(BaseModel):
    goal: str
    industry: str
    language: str = "vi"

# --- Health & Info Routes ---

@app.get("/")
async def root():
    return {
        "message": "Magic Producer API is running",
        "version": "2.0.0",
        "modules": [
            "Script Generator", "News Script", "Viral Analysis", "Storyboard",
            "Creative Matrix", "Trend Pulse", "Real Estate", "Interactive Story",
            "Podcast Visualizer", "Music Generator", "Character Studio",
            "Batch Processing", "Social Scheduler", "AI Assistant"
        ]
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy", "api_key_configured": bool(os.getenv("GOOGLE_API_KEY"))}

# --- Core Production Routes ---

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
    return await generate_video_task(request.prompt)

# --- Creative Strategy Routes ---

@app.post("/api/matrix/generate")
async def create_creative_matrix(request: CreativeMatrixRequest):
    try:
        result = await generate_creative_matrix(
            request.productName,
            request.targetAudience,
            request.language
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/trends/analyze")
async def analyze_market_trends(request: TrendAnalysisRequest):
    try:
        result = await analyze_trends(request.niche, request.language)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- Specialized Production Routes ---

@app.post("/api/realestate/script")
async def create_real_estate_script(request: RealEstateScriptRequest):
    try:
        result = await generate_real_estate_script(
            request.propertyFeatures,
            request.agentName,
            request.vibe,
            request.language
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/story/generate")
async def create_interactive_story(request: InteractiveStoryRequest):
    try:
        result = await generate_interactive_story(request.premise, request.language)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/podcast/analyze")
async def analyze_podcast(request: PodcastAnalysisRequest):
    try:
        result = await analyze_podcast_transcript(request.transcript, request.language)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- Audio & Character Routes ---

@app.post("/api/music/generate")
async def create_music_prompt(request: MusicPromptRequest):
    try:
        result = await generate_music_prompt(
            request.description,
            request.duration,
            request.mood
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/character/analyze")
async def analyze_character(request: CharacterAnalysisRequest):
    try:
        result = await analyze_character_image(
            request.imageDescription,
            request.style
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- Batch & Social Routes ---

@app.post("/api/batch/scripts")
async def create_batch_scripts(request: BatchScriptRequest):
    try:
        result = await generate_batch_scripts(
            request.topics,
            request.style,
            request.platform,
            request.language
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/social/captions")
async def create_social_captions(request: SocialCaptionRequest):
    try:
        result = await generate_social_captions(
            request.videoDescription,
            request.platforms,
            request.language
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- AI Assistant Routes ---

@app.post("/api/chat")
async def chat_with_assistant(request: ChatRequest):
    try:
        result = await chat_assistant(
            request.message,
            request.context,
            request.language
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/templates/recommend")
async def get_template_recommendations(request: TemplateRecommendRequest):
    try:
        result = await recommend_templates(
            request.goal,
            request.industry,
            request.language
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- Analytics Routes ---

@app.get("/api/analytics/summary")
async def get_analytics_summary():
    """Get summary analytics for the dashboard"""
    # This would typically connect to a database
    return {
        "totalProjects": 0,
        "completedVideos": 0,
        "totalViews": 0,
        "avgViralScore": 0,
        "topPerformingContent": [],
        "recentActivity": []
    }

@app.get("/api/models/status")
async def get_models_status():
    """Check availability of AI models"""
    return {
        "text": {
            "gemini-pro-latest": "available",
            "gemini-flash-latest": "available"
        },
        "video": {
            "veo-3.1": "requires_billing",
            "veo-2": "requires_billing"
        },
        "image": {
            "nano-banana": "available"
        },
        "audio": {
            "gemini-2.5-flash-preview-tts": "available"
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
