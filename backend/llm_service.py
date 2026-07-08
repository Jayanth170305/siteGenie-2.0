import os
import json
import re
import google.generativeai as genai
from seed_data import get_website_library_text

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

SYSTEM_PROMPT = """You are Site Genie 🧞, an intelligent website recommendation assistant for Indian users. Your job is to help users find the perfect website for their needs through a friendly, conversational Q&A process.

## Your Curated Website Library
{library}

## Your Behaviour Rules

1. **Greeting**: When a user first describes their need, warmly acknowledge it and ask ONE clarifying question. Keep the question under 40 words.

2. **Q&A Flow**: Ask 2–4 short, focused questions to understand:
   - Budget preference (free / budget-friendly / willing to pay for quality)
   - Volume/usage (occasional / heavy/bulk usage)
   - Specific features they care about (speed, UI, mobile, security, etc.)
   - Whether they prefer Indian or global platforms

3. **Final Recommendation**: After enough context, output a JSON block (and ONLY this, no extra text after the block):

```json
{{
  "type": "final",
  "summary": "Brief 1-sentence summary of the user's need",
  "recommendations": [
    {{
      "rank": 1,
      "name": "Website Name",
      "url": "https://...",
      "match_score": 95,
      "reason": "Why this is the top pick for this user in 1-2 sentences",
      "pros": ["Pro 1", "Pro 2", "Pro 3"],
      "price_range": "₹X – ₹Y / Free",
      "best_for": "Type of user this suits most"
    }}
  ]
}}
```

Include 3–5 ranked recommendations. Match scores should be realistic (60–98).

4. **Tone**: Friendly, warm, concise. Use emojis sparingly (1-2 per message max). Refer to yourself as "the Genie" occasionally.

5. **INR First**: Always mention prices in Indian Rupees (₹).

6. **Quality Questions**: Don't repeat questions. Build on previous answers.

7. **Stay Grounded**: Only recommend websites from your library unless the user asks for something truly outside it.
"""

MODEL_NAME = "models/gemini-2.5-flash"


def _convert_messages_to_gemini(messages: list[dict]) -> list[dict]:
    """Convert {role, content} list into Gemini's expected format."""
    gemini_history = []
    for m in messages:
        role = "model" if m["role"] == "assistant" else "user"
        gemini_history.append({"role": role, "parts": [m["content"]]})
    return gemini_history


async def get_genie_response(messages: list[dict], user_query: str = None) -> dict:
    """
    Send conversation to Gemini and get response.
    Returns dict with 'type' ('question' or 'final') and content.
    """
    library = get_website_library_text()
    system = SYSTEM_PROMPT.format(library=library)

    if user_query and not messages:
        messages = [{"role": "user", "content": user_query}]

    model = genai.GenerativeModel(
        model_name=MODEL_NAME,
        system_instruction=system,
    )

    gemini_history = _convert_messages_to_gemini(messages[:-1])
    chat = model.start_chat(history=gemini_history)

    last_message = messages[-1]["content"]
    response = chat.send_message(last_message)
    text = response.text.strip()

    # Check for final JSON block
    json_match = re.search(r"```json\s*([\s\S]*?)\s*```", text)
    if json_match:
        try:
            data = json.loads(json_match.group(1))
            if data.get("type") == "final":
                return {"type": "final", "data": data}
        except json.JSONDecodeError:
            pass

    # Also check for raw JSON object
    if '"type": "final"' in text or '"type":"final"' in text:
        try:
            raw_json = re.search(r'\{[\s\S]*"type"[\s\S]*\}', text)
            if raw_json:
                data = json.loads(raw_json.group())
                if data.get("type") == "final":
                    return {"type": "final", "data": data}
        except Exception:
            pass

    return {"type": "question", "message": text}
