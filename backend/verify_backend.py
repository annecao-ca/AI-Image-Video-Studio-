import asyncio
import os
from dotenv import load_dotenv
from services import generate_script

# Load env vars
load_dotenv()

async def test_generate_script():
    print("Testing generate_script with Gemini...")
    try:
        result = await generate_script(
            topic="Artificial Intelligence in 2025",
            style="Documentary",
            duration="1 minute",
            platform="YouTube",
            target_audience="Tech Enthusiasts",
            language="en"
        )
        print("Success! Result:")
        print(result)
    except Exception as e:
        print(f"Failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_generate_script())
