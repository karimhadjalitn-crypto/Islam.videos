# Transkription eines Clips mit Wortzeiten (lokal, faster-whisper; Standard small.en, optional medium.en; Modell von huggingface.co).
# Aufruf: python3 clipstudio/scripts/transcribe.py <video> <out words.json> [modell]
import json, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel

src, out = sys.argv[1], sys.argv[2]
model_name = sys.argv[3] if len(sys.argv) > 3 else "small.en"  # bei unklarem Ton: medium.en
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
audio = np.frombuffer(raw, dtype=np.float32)
model = WhisperModel(model_name, device="cpu", compute_type="int8")
segments, _ = model.transcribe(audio, word_timestamps=True, language="en", condition_on_previous_text=False)
words = []
for s in segments:
    print(f"[{s.start:6.2f}] {s.text.strip()}")
    for w in s.words:
        words.append({"text": w.word.strip(), "start": round(w.start, 2), "end": round(w.end, 2)})
json.dump(words, open(out, "w"))
for i, w in enumerate(words):
    print(f"{i}:{w['text']}@{w['start']}", end="  ")
print(f"\n{len(words)} Woerter -> {out}")
