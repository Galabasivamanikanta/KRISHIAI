import json
import os
from pathlib import Path

KNOWLEDGE_PATH = Path(__file__).resolve().parent.parent / "data" / "crop_knowledge_base.json"

LANGUAGE_NAMES = {
    "en": "English",
    "te": "Telugu",
    "hi": "Hindi",
    "mr": "Marathi",
    "kn": "Kannada",
    "ta": "Tamil",
    "ml": "Malayalam",
    "bn": "Bengali",
    "gu": "Gujarati",
    "pa": "Punjabi",
    "or": "Odia",
}



def load_knowledge():
    with open(KNOWLEDGE_PATH, "r", encoding="utf-8") as handle:
        return json.load(handle)


def build_local_recommendation(disease_name, crop_name, language="en"):
    knowledge = load_knowledge()
    pesticides = knowledge.get("pesticides", {})
    chemical = pesticides.get("Mancozeb 75 WP", {})
    organic = pesticides.get("Neem Oil 1500 ppm", {})

    templates = {
        "en": (
            f"For {disease_name} on {crop_name}: First use {chemical.get('dosage', '2g per liter')}. "
            f"Spray in the evening. Wear gloves. Organic option: neem oil 5ml per liter."
        ),
        "te": (
            f"{crop_name} పంటలో {disease_name} కోసం: ముందుగా మాంకోజెబ్ 2 గ్రాములు లీటరు నీటికి కలపండి. "
            f"సాయంత్రం పిచికారీ చేయండి. సేంద్రియం: వేప నూనె 5ml/లీటరు."
        ),
        "hi": (
            f"{crop_name} में {disease_name}: पहले मैंकोज़ेब 2 ग्राम प्रति लीटर पानी। शाम को छिड़काव करें। "
            f"जैविक विकल्प: नीम तेल 5ml प्रति लीटर।"
        ),
        "mr": (
            f"{crop_name} मध्ये {disease_name}: प्रथम मॅन्कोझेब 2 ग्रॅम प्रति लिटर. संध्याकाळी फवारणी करा. "
            f"सेंद्रिय पर्याय: कडुलिंब तेल 5ml प्रति लिटर."
        ),
        "kn": (
            f"{crop_name} ನಲ್ಲಿ {disease_name}: ಮೊದಲು ಮ್ಯಾಂಕೋಜೆಬ್ 2 ಗ್ರಾಂ ಪ್ರತಿ ಲೀಟರ್. ಸಂಜೆ ಸಿಂಪಡಣೆ ಮಾಡಿ. "
            f"ಸಾವಯವ: ನೀಮ್ ಎಣ್ಣೆ 5ml ಪ್ರತಿ ಲೀಟರ್."
        ),
    }

    # Always return a recommendation that mentions organic-first option.
    text = templates.get(language, templates["en"])

    # If template misses organic wording for some language, ensure a fallback.
    if "Organic" not in text and "organic" not in text.lower() and "neem" not in text.lower():
        text = f"Organic option: neem oil. {text}"

    return text



async def get_pesticide_recommendation(disease_name, crop_name, language="en", pesticide_data=None):
    text = build_local_recommendation(disease_name, crop_name, language)
    api_key = os.getenv("GEMINI_API_KEY")

    if api_key:
        try:
            import google.generativeai as genai
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel("gemini-1.5-flash")
            prompt = f"""
You are an agricultural expert advising Indian farmers.
Disease: {disease_name}
Crop: {crop_name}
Available pesticides: {json.dumps(pesticide_data or {})}

Give a clear recommendation in {LANGUAGE_NAMES.get(language, 'English')}.
Format:
1. First choice pesticide (with exact dosage in ml/liters)
2. Application method (simple steps)
3. Safety warning (1 sentence)
4. Organic alternative

Use simple words. No scientific jargon.
"""
            response = model.generate_content(prompt)
            if response and response.text:
                text = response.text.strip()
        except Exception as error:
            print(f"Gemini RAG fallback: {error}")

    return {
        "recommendation_text": text,
        "pesticide_ids": [],
        "pesticide_names": ["Mancozeb 75 WP", "Neem Oil 1500 ppm"],
    }
