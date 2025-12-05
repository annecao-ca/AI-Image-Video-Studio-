import os
import json
import asyncio
from typing import List, Optional, Dict, Any
import google.generativeai as genai
from fastapi import HTTPException
from google.generativeai.types import HarmCategory, HarmBlockThreshold

# Configure Gemini API
def get_gemini_model(model_name: str = "gemini-2.0-flash-exp"):
    api_key = os.getenv("GOOGLE_API_KEY")
    if not api_key:
        raise ValueError("GOOGLE_API_KEY environment variable not set")
    
    genai.configure(api_key=api_key)
    
    generation_config = {
        "temperature": 0.7,
        "top_p": 0.95,
        "top_k": 40,
        "max_output_tokens": 8192,
    }
    
    safety_settings = {
        HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_NONE,
        HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_NONE,
        HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_NONE,
        HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_NONE,
    }

    return genai.GenerativeModel(
        model_name=model_name,
        generation_config=generation_config,
        safety_settings=safety_settings
    )

async def generate_content_async(model_name: str, prompt: str) -> str:
    try:
        model = get_gemini_model(model_name)
        response = await model.generate_content_async(prompt)
        return response.text
    except Exception as e:
        print(f"Error generating content: {e}")
        raise HTTPException(status_code=500, detail=str(e))

async def generate_json_content(model_name: str, prompt: str) -> Dict:
    try:
        # For JSON, we can use the response_mime_type config if supported by the model version,
        # or just prompt engineering. Gemini 1.5 Pro and Flash support JSON mode.
        api_key = os.getenv("GOOGLE_API_KEY")
        genai.configure(api_key=api_key)
        
        generation_config = {
            "temperature": 0.5,
            "response_mime_type": "application/json"
        }
        
        model = genai.GenerativeModel(
            model_name=model_name,
            generation_config=generation_config
        )
        
        response = await model.generate_content_async(prompt)
        text = response.text
        return json.loads(text)
    except Exception as e:
        print(f"Error generating JSON: {e}")
        # Fallback to text parsing if JSON mode fails or model doesn't support it
        try:
             # Try without JSON mode enforcement if the specific model failed on that param
            model = get_gemini_model(model_name)
            response = await model.generate_content_async(f"{prompt}\n\nReturn valid JSON.")
            text = response.text
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0]
            elif "```" in text:
                text = text.split("```")[1].split("```")[0]
            return json.loads(text.strip())
        except Exception as e2:
             raise HTTPException(status_code=500, detail=f"JSON generation failed: {str(e)} | {str(e2)}")

# --- Specific Service Functions ---

async def generate_script(topic: str, style: str, duration: str, platform: str, target_audience: str, language: str) -> Dict:
    lang_instruction = "Respond in Vietnamese (Tiếng Việt)." if language == 'vi' else "Respond in English."
    prompt = f"""Create a video script about "{topic}".
    Target Platform: {platform}, Audience: {target_audience}, Style: {style}, Duration: {duration}
    {lang_instruction}
    Format output as JSON with title, synopsis, and scenes (sceneNumber, visual, audio, durationSeconds)."""
    
    # Use Gemini Pro Latest for reasoning/creative tasks (Reasoning Model)
    return await generate_json_content("gemini-pro-latest", prompt)

async def generate_news_script(headline: str, category: str, language: str) -> Dict:
    lang_instruction = "Tiếng Việt (Vietnamese)" if language == 'vi' else "English"
    prompt = f"""You are a professional TV News Director. 
    Create a structured broadcast script for a breaking news story.
    Headline: "{headline}".
    Category: "{category}".
    Language: {lang_instruction}.
    
    Structure required (JSON):
    1. headline
    2. intro (approx 10s)
    3. body (approx 20s)
    4. outro (approx 5s)
    5. ticker_items (list of strings)
    6. b_roll_prompt (English prompt for image gen)
    """
    return await generate_json_content("gemini-flash-latest", prompt)

async def analyze_viral_potential(script_content: Dict, language: str) -> Dict:
    script_text = json.dumps(script_content)
    lang_instruction = "Vietnamese" if language == 'vi' else "English"
    prompt = f"""Act as a Social Media Algorithm Expert. Analyze this video script for Viral Potential. Script: {script_text}
    Task: Rate Hook (1-10), Retention (1-10), Total (0-100). Provide 3 suggestions, viral title, hashtags. Language: {lang_instruction}. Return JSON."""
    return await generate_json_content("gemini-flash-latest", prompt)

async def generate_storyboard(topic: str, scene_count: int, mode: str, language: str) -> Dict:
    lang_instruction = "Descriptions in Vietnamese, prompt_optimized in English." if language == 'vi' else "Everything in English."
    prompt = f"""You are an Expert AI Film Director. Create storyboard for: "{topic}".
    Mode: {mode}. Break into {scene_count} scenes.
    For 'prompt_optimized', write a MASTERPIECE VIDEO PROMPT for Google Veo.
    For 'audio_script', write voiceover.
    Determine 'voice_gender'.
    {lang_instruction} Return JSON with title, style, scenes (id, visual_description, audio_script, camera_angle, prompt_optimized, voice_gender)."""
    return await generate_json_content("gemini-pro-latest", prompt)

async def transform_text_to_video_plan(input_text: str, language: str) -> Dict:
    prompt = f"""Transform text into Video Plan. Text: "{input_text[:8000]}". 
    JSON: {{title, synopsis, scenes:[{{sceneNumber, visual, audio, durationSeconds}}]}}. Language: {language}."""
    return await generate_json_content("gemini-flash-latest", prompt)

# Placeholder for Image Gen (requires specific model or external API)
async def generate_image_prompt(description: str) -> str:
    # In a real backend, this might call Imagen
    return "Image generation would happen here. Returning placeholder."

# Placeholder for Video Gen
async def generate_video_task(prompt: str):
    # This would likely involve submitting a job and returning an ID
    return {"status": "pending", "message": "Video generation started (mock)"}
