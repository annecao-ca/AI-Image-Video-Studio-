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
        try:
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

# --- Core Service Functions ---

async def generate_script(topic: str, style: str, duration: str, platform: str, target_audience: str, language: str) -> Dict:
    lang_instruction = "Respond in Vietnamese (Tiếng Việt)." if language == 'vi' else "Respond in English."
    prompt = f"""Create a video script about "{topic}".
    Target Platform: {platform}, Audience: {target_audience}, Style: {style}, Duration: {duration}
    {lang_instruction}
    Format output as JSON with title, synopsis, and scenes (sceneNumber, visual, audio, durationSeconds)."""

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

# --- NEW: Creative Matrix Generation ---

async def generate_creative_matrix(product_name: str, target_audience: str, language: str) -> Dict:
    lang_instruction = "Vietnamese" if language == 'vi' else "English"
    prompt = f"""You are a Content Strategy Expert. Create a comprehensive Creative Content Matrix for:
    Product/Brand: "{product_name}"
    Target Audience: "{target_audience}"
    Language: {lang_instruction}

    Generate content ideas across 4 angles (Educational, Entertaining, Emotional, Promotional)
    and 3 formats (Short Video, Carousel, Blog/Script).

    Return JSON:
    {{
        "productName": "{product_name}",
        "targetAudience": "{target_audience}",
        "items": [
            {{
                "id": "unique_id",
                "angle": "Educational|Entertaining|Emotional|Promotional",
                "format": "Short Video|Carousel|Blog/Script",
                "hook": "Attention-grabbing hook",
                "content_outline": "Brief content description",
                "cta": "Call to action"
            }}
        ]
    }}
    Generate at least 12 items covering all combinations."""
    return await generate_json_content("gemini-pro-latest", prompt)

# --- NEW: Trend Analysis ---

async def analyze_trends(niche: str, language: str) -> Dict:
    lang_instruction = "Vietnamese" if language == 'vi' else "English"
    prompt = f"""You are a Social Media Trend Analyst. Find the top 5 trending topics in the "{niche}" niche.
    Language: {lang_instruction}

    For each trend, provide:
    1. topic - The trending topic
    2. volume - "High", "Rising", or "Exploding"
    3. summary - Brief explanation why it's trending
    4. video_hook - A video hook that would capitalize on this trend
    5. hashtags - Relevant hashtags
    6. best_platform - Best platform to post about this trend

    Return JSON array of trend objects."""
    return await generate_json_content("gemini-flash-latest", prompt)

# --- NEW: Real Estate Script Generation ---

async def generate_real_estate_script(property_features: List[str], agent_name: str, vibe: str, language: str) -> Dict:
    features_str = ", ".join(property_features)
    lang_instruction = "Vietnamese" if language == 'vi' else "English"
    prompt = f"""You are a professional Real Estate Copywriter. Create a compelling video script.
    Agent Name: "{agent_name}"
    Property Features: {features_str}
    Vibe/Music Style: {vibe}
    Language: {lang_instruction}

    Structure:
    1. Hook (5 seconds) - Grab attention
    2. Introduction (10 seconds) - Agent intro
    3. Property Highlights (30 seconds) - Feature tour
    4. Lifestyle Appeal (15 seconds) - Emotional connection
    5. Call to Action (10 seconds) - Contact info

    Return JSON:
    {{
        "hook": "Opening hook text",
        "introduction": "Agent introduction",
        "highlights": ["feature 1 description", "feature 2", ...],
        "lifestyle_appeal": "Lifestyle text",
        "cta": "Call to action",
        "full_script": "Complete script",
        "estimated_duration": "60 seconds",
        "b_roll_prompts": ["visual prompt 1", "visual prompt 2", ...]
    }}"""
    return await generate_json_content("gemini-pro-latest", prompt)

# --- NEW: Interactive Story Generation ---

async def generate_interactive_story(premise: str, language: str) -> Dict:
    lang_instruction = "Vietnamese" if language == 'vi' else "English"
    prompt = f"""You are an Interactive Story Architect. Create a branching narrative structure.
    Premise: "{premise}"
    Language: {lang_instruction}

    Create a story with at least 5 nodes. Each node can have 2-3 choices leading to different outcomes.

    Return JSON:
    {{
        "title": "Story title",
        "genre": "genre",
        "nodes": [
            {{
                "id": "node_1",
                "title": "Scene title",
                "prompt": "Visual description for video generation (English)",
                "narratorText": "Narration text",
                "choices": [
                    {{"id": "c1", "label": "Choice text", "nextNodeId": "node_2"}},
                    {{"id": "c2", "label": "Choice text", "nextNodeId": "node_3"}}
                ],
                "isStart": true
            }}
        ]
    }}
    Ensure all choices lead to valid node IDs. Create multiple endings."""
    return await generate_json_content("gemini-pro-latest", prompt)

# --- NEW: Podcast Scene Detection ---

async def analyze_podcast_transcript(transcript: str, language: str) -> Dict:
    lang_instruction = "Vietnamese" if language == 'vi' else "English"
    prompt = f"""You are a Podcast Video Producer. Analyze this transcript and break it into visual scenes.
    Transcript: "{transcript[:8000]}"
    Language: {lang_instruction}

    For each scene segment, suggest:
    1. Start timestamp approximation
    2. Scene title
    3. Visual prompt for B-roll or image generation
    4. Mood/atmosphere
    5. Key quotes to highlight

    Return JSON:
    {{
        "podcast_title": "Suggested title",
        "total_duration_estimate": "estimated minutes",
        "scenes": [
            {{
                "id": 1,
                "start_time": "0:00",
                "duration_seconds": 30,
                "title": "Scene title",
                "visual_prompt": "Image/video generation prompt",
                "mood": "energetic/calm/intense/etc",
                "key_quote": "Important quote from this section",
                "b_roll_suggestions": ["suggestion 1", "suggestion 2"]
            }}
        ],
        "chapter_markers": [
            {{"time": "0:00", "title": "Chapter 1 title"}}
        ]
    }}"""
    return await generate_json_content("gemini-pro-latest", prompt)

# --- NEW: Music Prompt Generation ---

async def generate_music_prompt(description: str, duration: int, mood: str) -> Dict:
    prompt = f"""You are an AI Music Director. Create a detailed music generation prompt.
    Description: "{description}"
    Duration: {duration} seconds
    Mood: {mood}

    Return JSON:
    {{
        "music_prompt": "Detailed prompt for music generation AI",
        "genre": "primary genre",
        "sub_genres": ["sub-genre 1", "sub-genre 2"],
        "instruments": ["instrument 1", "instrument 2"],
        "tempo": "BPM range",
        "key": "musical key",
        "structure": "verse-chorus-verse/ambient/building/etc",
        "reference_tracks": ["similar song 1", "similar song 2"],
        "mixing_notes": "production notes"
    }}"""
    return await generate_json_content("gemini-flash-latest", prompt)

# --- NEW: Character Analysis ---

async def analyze_character_image(image_description: str, style: str) -> Dict:
    prompt = f"""You are a Character Design Expert. Create a character profile based on:
    Image Description: "{image_description}"
    Art Style: {style}

    Return JSON:
    {{
        "name_suggestions": ["Name 1", "Name 2", "Name 3"],
        "age_estimate": "age range",
        "personality_traits": ["trait 1", "trait 2", "trait 3"],
        "backstory_hook": "Brief interesting backstory",
        "voice_recommendation": {{
            "type": "warm/deep/energetic/calm",
            "suggested_voice_id": "Puck/Kore/Fenrir/Charon/Zephyr"
        }},
        "style_variations": [
            {{"style": "anime", "prompt": "character in anime style"}},
            {{"style": "3D", "prompt": "character in 3D rendered style"}}
        ],
        "trading_card_stats": {{
            "realism": 85,
            "style": 90,
            "charisma": 88,
            "rarity": "Rare"
        }}
    }}"""
    return await generate_json_content("gemini-flash-latest", prompt)

# --- NEW: Batch Script Generation ---

async def generate_batch_scripts(topics: List[str], style: str, platform: str, language: str) -> Dict:
    topics_str = ", ".join(topics)
    lang_instruction = "Vietnamese" if language == 'vi' else "English"
    prompt = f"""You are a Content Production Manager. Generate scripts for multiple videos.
    Topics: {topics_str}
    Style: {style}
    Platform: {platform}
    Language: {lang_instruction}

    For each topic, create a complete script structure.

    Return JSON:
    {{
        "batch_id": "unique_batch_id",
        "total_scripts": {len(topics)},
        "scripts": [
            {{
                "topic": "topic name",
                "title": "Video title",
                "hook": "Opening hook",
                "synopsis": "Brief description",
                "scenes": [
                    {{
                        "sceneNumber": 1,
                        "visual": "Visual description",
                        "audio": "Voiceover/dialogue",
                        "durationSeconds": 5
                    }}
                ],
                "hashtags": ["#tag1", "#tag2"],
                "estimated_duration": "30 seconds"
            }}
        ]
    }}"""
    return await generate_json_content("gemini-pro-latest", prompt)

# --- NEW: Social Media Caption Generation ---

async def generate_social_captions(video_description: str, platforms: List[str], language: str) -> Dict:
    platforms_str = ", ".join(platforms)
    lang_instruction = "Vietnamese" if language == 'vi' else "English"
    prompt = f"""You are a Social Media Expert. Create optimized captions for different platforms.
    Video Description: "{video_description}"
    Platforms: {platforms_str}
    Language: {lang_instruction}

    Optimize each caption for the platform's algorithm and audience expectations.

    Return JSON:
    {{
        "captions": {{
            "tiktok": {{
                "caption": "TikTok-optimized caption",
                "hashtags": ["#fyp", "#viral", ...],
                "character_count": 150,
                "best_posting_times": ["7PM", "9PM"]
            }},
            "youtube": {{
                "title": "YouTube title",
                "description": "Full description",
                "tags": ["tag1", "tag2"],
                "thumbnail_text_suggestion": "Text for thumbnail"
            }},
            "instagram": {{
                "caption": "Instagram caption",
                "hashtags": ["#reels", ...],
                "story_text": "Text for story"
            }}
        }},
        "cross_platform_hook": "Universal attention grabber"
    }}"""
    return await generate_json_content("gemini-flash-latest", prompt)

# --- NEW: AI Chat Assistant ---

async def chat_assistant(message: str, context: str, language: str) -> Dict:
    lang_instruction = "Vietnamese" if language == 'vi' else "English"
    prompt = f"""You are a helpful AI Video Production Assistant for DMP Studio.
    User Context: {context}
    User Message: "{message}"
    Language: {lang_instruction}

    Provide helpful, actionable advice related to video production, content creation, or using the studio features.

    Return JSON:
    {{
        "response": "Your helpful response",
        "suggestions": ["Suggestion 1", "Suggestion 2"],
        "related_features": ["Feature name 1", "Feature name 2"],
        "quick_actions": [
            {{"label": "Action label", "action": "action_id"}}
        ]
    }}"""
    return await generate_json_content("gemini-flash-latest", prompt)

# --- NEW: Template Recommendation ---

async def recommend_templates(goal: str, industry: str, language: str) -> Dict:
    lang_instruction = "Vietnamese" if language == 'vi' else "English"
    prompt = f"""You are a Content Strategy Expert. Recommend video templates based on:
    Goal: "{goal}"
    Industry: "{industry}"
    Language: {lang_instruction}

    Return JSON:
    {{
        "recommendations": [
            {{
                "template_name": "Template name",
                "category": "Viral/Business/Lifestyle/etc",
                "description": "Why this template works",
                "example_prompt": "Example prompt to use",
                "estimated_views_potential": "10K-50K",
                "difficulty": "Easy/Medium/Hard",
                "best_for": ["goal 1", "goal 2"]
            }}
        ],
        "industry_insights": "Specific insights for this industry",
        "trending_formats": ["format 1", "format 2"]
    }}"""
    return await generate_json_content("gemini-flash-latest", prompt)

# --- Placeholder Functions ---

async def generate_image_prompt(description: str) -> str:
    return "Image generation would happen here. Returning placeholder."

async def generate_video_task(prompt: str):
    return {"status": "pending", "message": "Video generation started (mock)"}
