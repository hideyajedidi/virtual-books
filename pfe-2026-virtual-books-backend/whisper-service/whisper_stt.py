#!/usr/bin/env python3
"""
whisper_stt.py  –  Local Speech-to-Text microservice using OpenAI Whisper
                   (runs 100% offline, no external API calls)

Usage (called by NestJS ReadAloudService):
    python whisper_stt.py <path_to_audio_file>

Stdout (JSON):
    { "text": "transcribed sentence" }

On error:
    { "error": "description" }

Requirements:
    pip install openai-whisper
    (and FFmpeg must be on PATH)
"""

import sys
import json
import os
import io

# Force UTF-8 output — prevents cp1252 errors on Windows terminals
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")

def main():
    if len(sys.argv) < 2:
        _exit_error("Usage: whisper_stt.py <audio_file_path>")

    audio_path = sys.argv[1]

    if not os.path.isfile(audio_path):
        _exit_error(f"Audio file not found: {audio_path}")

    try:
        import whisper  # openai-whisper package
    except ImportError:
        _exit_error(
            "Whisper is not installed. Run: pip install openai-whisper"
        )

    try:
        # Use 'base' model – fast enough on CPU, good Arabic support.
        # Change to 'small' or 'medium' for better accuracy if GPU is available.
        model = whisper.load_model("base")

        # Language arg
        lang = sys.argv[2] if len(sys.argv) > 2 else "ar"

        # fp16=False forces CPU-safe float32 inference
        # verbose=False prevents printing segment timestamps to stdout
        result = model.transcribe(audio_path, language=lang, fp16=False, verbose=False)

        text = result.get("text", "").strip()
        print(json.dumps({"text": text}, ensure_ascii=False))

    except Exception as exc:
        _exit_error(str(exc))


def _exit_error(msg: str):
    print(json.dumps({"error": msg}, ensure_ascii=False))
    sys.exit(1)


if __name__ == "__main__":
    main()
