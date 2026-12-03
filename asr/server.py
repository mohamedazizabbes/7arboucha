"""
Tunisian Arabic speech to text for the patient "Ask" tab.

Model: linagora/linto-asr-ar-tn-0.1 (Kaldi TDNN packaged for Vosk, Apache-2.0).
It writes Tunisian Arabic in Arabic script and keeps French or English words in Latin script.

Run:  python asr/server.py            (listens on http://localhost:8001)
      POST /transcribe  body = WAV, mono, 16-bit PCM  ->  {"text": "..."}
      GET  /health                                      ->  {"ok": true, "model": "..."}

The frontend reaches it through the Vite proxy at /asr. Audio stays on this machine.
"""
import io
import json
import os
import sys
import wave
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from vosk import KaldiRecognizer, Model, SetLogLevel

HERE = Path(__file__).resolve().parent
PORT = int(os.environ.get("ASR_PORT", "8001"))
MAX_BYTES = 10 * 1024 * 1024  # about 5 minutes of 16 kHz audio


def find_model() -> Path:
    """The unzipped model folder: the one under asr/models that holds am/ and conf/."""
    env = os.environ.get("ASR_MODEL")
    if env:
        return Path(env)
    for p in sorted((HERE / "models").rglob("am")):
        if p.is_dir() and (p.parent / "conf").is_dir():
            return p.parent
    sys.exit("No model found. Download it first, see asr/README.md.")


SetLogLevel(-1)
MODEL_DIR = find_model()
MODEL = Model(str(MODEL_DIR))


def transcribe(wav_bytes: bytes) -> str:
    with wave.open(io.BytesIO(wav_bytes), "rb") as wf:
        if wf.getnchannels() != 1 or wf.getsampwidth() != 2 or wf.getcomptype() != "NONE":
            raise ValueError("Audio must be WAV, mono, 16-bit PCM.")
        rec = KaldiRecognizer(MODEL, wf.getframerate())
        while True:
            data = wf.readframes(4000)
            if not data:
                break
            rec.AcceptWaveform(data)
        return json.loads(rec.FinalResult()).get("text", "")


class Handler(BaseHTTPRequestHandler):
    def _send(self, code: int, body: dict) -> None:
        raw = json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self) -> None:
        if self.path.rstrip("/") == "/health":
            self._send(200, {"ok": True, "model": MODEL_DIR.name})
        else:
            self._send(404, {"error": "not found"})

    def do_POST(self) -> None:
        if self.path.rstrip("/") != "/transcribe":
            self._send(404, {"error": "not found"})
            return
        size = int(self.headers.get("Content-Length") or 0)
        if not 0 < size <= MAX_BYTES:
            self._send(413, {"error": "Send between 1 byte and 10 MB of WAV audio."})
            return
        try:
            self._send(200, {"text": transcribe(self.rfile.read(size))})
        except (ValueError, wave.Error) as e:
            self._send(400, {"error": str(e)})

    def log_message(self, fmt: str, *args) -> None:  # keep transcripts out of the console
        pass


if __name__ == "__main__":
    print(f"ASR ready on http://localhost:{PORT} with {MODEL_DIR.name}", flush=True)
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
