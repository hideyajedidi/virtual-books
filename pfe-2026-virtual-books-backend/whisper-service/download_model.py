#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
download_model.py -- Pre-download the Whisper 'base' model so it is cached
                     before the first real API call.

Run ONCE from the project root:
    python whisper-service/download_model.py

The model is saved to: ~/.cache/whisper/
Subsequent calls to whisper_stt.py will load it instantly from disk.
"""

import sys
import io

# Force UTF-8 output so the script works on all Windows terminals
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")


def main():
    print("[*] Downloading Whisper 'base' model (~139 MB) ...")
    print("    Model will be cached in ~/.cache/whisper/")
    print("    This runs only ONCE. Subsequent calls load from disk.\n")

    try:
        import whisper
    except ImportError:
        print("[ERROR] Whisper is not installed.")
        print("        Run: pip install -r requirements.txt")
        sys.exit(1)

    try:
        model = whisper.load_model("base")
        param_count = sum(p.numel() for p in model.parameters())
        print(f"\n[OK] Model downloaded and loaded successfully!")
        print(f"     Parameters: {param_count:,}")

        # Quick sanity check: transcribe 1 second of silence
        import numpy as np
        audio = np.zeros(16000, dtype=np.float32)   # 1 sec silence @ 16kHz
        result = model.transcribe(audio, language="ar", fp16=False)
        transcript = result.get("text", "").strip()
        print(f"     Sanity check passed. Silence transcription: \"{transcript}\"")

        print("\n[READY] The Read-Aloud service is now ready.")
        print("        Start the backend and try POST /read-aloud/submit\n")

    except Exception as e:
        print(f"\n[ERROR] {e}")
        print("\nTroubleshooting:")
        print("  - Internet access required for the first download")
        print("  - Verify ffmpeg is on PATH:  ffmpeg -version")
        print("  - Try: pip install --upgrade openai-whisper")
        sys.exit(1)


if __name__ == "__main__":
    main()
