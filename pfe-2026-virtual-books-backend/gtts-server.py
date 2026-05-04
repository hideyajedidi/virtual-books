#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import sys
import json
import base64
from io import BytesIO

try:
    from gtts import gTTS
except ImportError:
    print(json.dumps({"error": "gTTS not installed. Run: pip install gtts"}), flush=True)
    sys.exit(1)

def main():
    try:
        # Read JSON input from stdin
        input_data = sys.stdin.read()
        data = json.loads(input_data)
        
        text = data.get("text", "")
        lang = data.get("lang", "ar")
        
        if not text:
            print(json.dumps({"error": "No text provided"}), flush=True)
            sys.exit(1)
        
        # Generate speech
        tts = gTTS(text=text, lang=lang, slow=False)
        
        # Save to BytesIO buffer
        audio_buffer = BytesIO()
        tts.write_to_fp(audio_buffer)
        audio_buffer.seek(0)
        
        # Encode to base64
        audio_base64 = base64.b64encode(audio_buffer.read()).decode('utf-8')
        
        # Return JSON response
        print(json.dumps({"audio": audio_base64}), flush=True)
        
    except Exception as e:
        print(json.dumps({"error": str(e)}), flush=True)
        sys.exit(1)

if __name__ == "__main__":
    main()
