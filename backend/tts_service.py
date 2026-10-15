"""
Edge-TTS text-to-speech audio service for KT-Genius.
Generates neural spoken narration and caches audio files for low-latency playback.
"""

import asyncio
import hashlib
import os
from typing import Dict, Any, Optional

try:
    import truststore
    truststore.inject_into_ssl()
except Exception:
    pass

AUDIO_CACHE_DIR = os.path.join(os.path.dirname(__file__), "audio_cache")
os.makedirs(AUDIO_CACHE_DIR, exist_ok=True)

DEFAULT_VOICE = "en-US-AriaNeural"
AVAILABLE_VOICES = {
    "aria": {"id": "en-US-AriaNeural", "name": "Aria (Professional US)", "gender": "Female"},
    "guy": {"id": "en-US-GuyNeural", "name": "Guy (Architect US)", "gender": "Male"},
    "sonia": {"id": "en-GB-SoniaNeural", "name": "Sonia (Executive UK)", "gender": "Female"},
    "christopher": {"id": "en-US-ChristopherNeural", "name": "Christopher (Senior Engineer)", "gender": "Male"}
}


def get_cache_filename(text: str, voice: str) -> str:
    """Generate deterministic hash filename for cached audio."""
    key = f"{voice}::{text}".encode("utf-8")
    h = hashlib.sha256(key).hexdigest()[:24]
    return f"{h}.mp3"


async def synthesize_speech(text: str, voice_key: str = "aria") -> Dict[str, Any]:
    """
    Synthesize audio using edge-tts. Returns audio URL/path and metadata.
    If edge-tts encounters network limits, provides fallback status for browser Web Speech API.
    """
    voice_info = AVAILABLE_VOICES.get(voice_key, AVAILABLE_VOICES["aria"])
    voice_id = voice_info["id"]

    filename = get_cache_filename(text, voice_id)
    file_path = os.path.join(AUDIO_CACHE_DIR, filename)
    relative_url = f"/audio/{filename}"

    # Return cached audio if already generated
    if os.path.exists(file_path) and os.path.getsize(file_path) > 100:
        return {
            "status": "success",
            "source": "cached",
            "audio_url": relative_url,
            "voice": voice_info["name"],
            "fallback_needed": False
        }

    # Attempt Edge-TTS generation
    try:
        import edge_tts
        communicate = edge_tts.Communicate(text=text, voice=voice_id, rate="+0%", pitch="+0Hz")
        await communicate.save(file_path)

        if os.path.exists(file_path) and os.path.getsize(file_path) > 0:
            return {
                "status": "success",
                "source": "generated",
                "audio_url": relative_url,
                "voice": voice_info["name"],
                "fallback_needed": False
            }
    except Exception as e:
        print(f"[TTS Error] edge-tts synthesis failed: {e}. Falling back to client-side speech.")

    return {
        "status": "fallback",
        "source": "web_speech_api",
        "audio_url": None,
        "voice": voice_info["name"],
        "fallback_needed": True,
        "text": text
    }
