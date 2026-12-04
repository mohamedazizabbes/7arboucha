"""
Reads a photo of a patient's paper record (fiche) into the app's fields, for the doctor to check.

Backends
  ollama      Qwen3-VL-4B on this computer (default). The photo never leaves the machine.
              Token probabilities give each field a confidence.
  openrouter  A free vision model in the cloud, for synthetic test fiches only: sending a real
              record abroad needs INPDP approval (Tunisian law 2004-63, art. 52). No token
              probabilities, so every field is marked for the doctor to check.

Run:  python ocr/server.py                      (http://localhost:8002)
      POST /scan?backend=ollama|openrouter      body = JPEG or PNG
      GET  /health

Settings (environment or ocr/.env):
  OLLAMA_URL       default http://127.0.0.1:11434
  OCR_MODEL        default qwen3-vl:4b-instruct (the plain 4b tag is the thinking model and ignores think: false)
  OPENROUTER_API_KEY, OPENROUTER_MODEL (default google/gemma-4-31b-it:free)

Every value is checked before it is returned: known medicine names, plausible doses and units,
real dates, blood groups, glucose targets. A field that fails a check, any medicine, and any
Arabic-script value are always sent to the doctor, whatever the model's confidence.
"""
from __future__ import annotations

import base64
import io
import json
import math
import os
import re
import secrets
import time
import threading
import urllib.error
import urllib.request
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

HERE = Path(__file__).resolve().parent


def load_env() -> None:
    env = HERE / ".env"
    if env.exists():
        for line in env.read_text(encoding="utf-8").splitlines():
            if "=" in line and not line.lstrip().startswith("#"):
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"'))


load_env()
PORT = int(os.environ.get("OCR_PORT", "8002"))
OLLAMA = os.environ.get("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
MODEL = os.environ.get("OCR_MODEL", "qwen3-vl:4b-instruct")
OR_KEY = os.environ.get("OPENROUTER_API_KEY", "")
OR_MODEL = os.environ.get("OPENROUTER_MODEL", "google/gemma-4-31b-it:free")
MAX_BYTES = 12 * 1024 * 1024
NEEDS_CHECK = 0.85
MOBILE_SESSION_TTL = 15 * 60
MOBILE_SESSIONS: dict[str, dict] = {}
MOBILE_SESSIONS_LOCK = threading.Lock()

# The fields of the fiche, as the app knows them (frontend/src/rules/record.ts).
FIELDS = [
    ("name", "Nom et prénom", "patient's full name"),
    ("born", "Date de naissance", "date of birth, as written"),
    ("blood", "Groupe sanguin", "blood group, like A+ or O-"),
    ("allergy", "Allergies", "allergies"),
    ("dt2", "Diagnostic", "main diagnosis"),
    ("hta", "Antécédents", "first history item (for example HTA)"),
    ("pmr", "Antécédents", "second history item, often handwritten"),
    ("met", "Traitement", "the metformin line: name, dose, times"),
    ("ins", "Traitement", "the insulin line: name, units, time"),
    ("pred", "Traitement", "the prednisone or other steroid line, with any taper"),
    ("targets", "Objectifs glycémiques", "glucose targets"),
    ("hypo", "Conduite si hypo", "what to do if sugar is low"),
    ("visit", "Prochain RDV", "next appointment date"),
    ("doctor", "Médecin traitant", "treating doctor"),
]
MEDICINES = {"met", "ins", "pred"}

PROMPT = (
    "This is a photo of a Tunisian diabetes follow-up record (fiche de suivi). "
    "Copy each field below exactly as it is written on the page, in its own language and script "
    "(French or Arabic). Do not translate, correct, complete or add anything. "
    "Copy only the value written for the field, never the printed label next to it (French or Arabic). "
    "If a field is not on the page, return an empty value. "
    "For each field also give the box around the written value as [x1, y1, x2, y2] on a 0 to 1000 scale "
    "of the image width and height.\n\nFields:\n"
    + "\n".join(f"- {fid}: under \"{head}\", the {desc}" for fid, head, desc in FIELDS)
)

SCHEMA = {
    "type": "object",
    "properties": {
        fid: {
            "type": "object",
            "properties": {
                "value": {"type": "string"},
                "box": {"type": "array", "items": {"type": "integer"}, "minItems": 4, "maxItems": 4},
            },
            "required": ["value", "box"],
        }
        for fid, _, _ in FIELDS
    },
    "required": [fid for fid, _, _ in FIELDS],
}

# ---------- checks ----------

DRUGS = {
    "met": ["metformine", "metformin", "glucophage", "ميتفورمين"],
    "ins": ["lantus", "glargine", "insuline", "insulin", "toujeo", "levemir", "abasaglar", "أنسولين"],
    "pred": ["prednisone", "cortancyl", "prednisolone", "solupred", "بريدنيزون"],
}
DOSE_RANGE = {"met": (250, 3000, "mg"), "ins": (1, 100, "ui"), "pred": (1, 80, "mg")}
ARABIC = re.compile(r"[؀-ۿ]")
# Short vowels and other marks (tashkeel). Tunisian fiches are written without them; the model
# sometimes adds them, which changes nothing in meaning but breaks matching and search.
TASHKEEL = re.compile(r"[\u064B-\u065F\u0670\u06D6-\u06ED]")


def strip_marks(value: str) -> str:
    """Removes Arabic vowel marks the page does not have, and the space the model puts before an Arabic comma."""
    return re.sub(r"\s+([\u060C,])", r"\1", TASHKEEL.sub("", value))


def parse_date(text: str) -> datetime | None:
    m = re.search(r"(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})", text)
    if not m:
        return None
    d, mo, y = (int(x) for x in m.groups())
    y = y + 1900 if y < 100 and y > 30 else y + 2000 if y < 100 else y
    try:
        return datetime(y, mo, d)
    except ValueError:
        return None


def check(fid: str, value: str) -> list[str]:
    """Problems with one value. An empty list means it passed."""
    v = value.strip()
    low = v.lower()
    if not v:
        return ["Not found on the page."]
    out: list[str] = []
    if fid in MEDICINES:
        if not any(d in low for d in DRUGS[fid]):
            out.append("Medicine name not in the list of known names.")
        lo, hi, unit = DOSE_RANGE[fid]
        nums = [float(n.replace(",", ".")) for n in re.findall(r"\d+(?:[.,]\d+)?", v)]
        has_unit = unit in low or (unit == "ui" and re.search(r"\b(u|unit|unité|وحدة)", low))
        if not has_unit:
            out.append(f"No {unit.upper()} unit next to the dose.")
        if not any(lo <= n <= hi for n in nums):
            out.append(f"No dose between {lo:g} and {hi:g} {unit.upper()}.")
    if fid in {"born", "visit"}:
        d = parse_date(v)
        if not d:
            out.append("No readable date (day/month/year).")
        elif fid == "born" and not 1900 <= d.year <= datetime.now().year:
            out.append("Birth year out of range.")
    if fid == "blood" and not re.fullmatch(r"(A|B|AB|O)\s?[+-]", v.upper()):
        out.append("Not a blood group (A, B, AB or O with + or -).")
    if fid == "targets":
        nums = [int(n) for n in re.findall(r"\d+", v)]
        if "g/l" in low:
            out.append("Targets in g/L: the app uses mg/dL.")
        elif not nums or not all(40 <= n <= 400 for n in nums):
            out.append("Glucose targets outside 40 to 400 mg/dL.")
    return out


# ---------- confidence from token probabilities ----------


def span_confidence(content: str, logprobs: list[dict], value: str, after: int) -> tuple[float | None, int]:
    """Lowest token probability inside the value's text in the model output, and where it ended."""
    if not value:
        return None, after
    raw = json.dumps(value, ensure_ascii=False)[1:-1]
    start = content.find(raw, after)
    if start < 0:
        return None, after
    end = start + len(raw)
    pos, probs = 0, []
    for t in logprobs:
        tok = t.get("token", "")
        a, b = pos, pos + len(tok)
        if b > start and a < end and tok.strip():
            probs.append(math.exp(t.get("logprob", 0.0)))
        pos = b
    return (min(probs) if probs else None), end


# ---------- backends ----------


def shrink(image: bytes, side: int = 1024) -> bytes:
    """Large phone photos make the model slow; 1024 px keeps handwriting readable (Ollama still makes about 2,000 image tokens)."""
    try:
        from PIL import Image, ImageOps

        im = ImageOps.exif_transpose(Image.open(io.BytesIO(image))).convert("RGB")
        im.thumbnail((side, side))
        buf = io.BytesIO()
        im.save(buf, "JPEG", quality=90)
        return buf.getvalue()
    except Exception:  # noqa: BLE001  Pillow missing or odd format: send as is
        return image


def post(url: str, body: dict, headers: dict | None = None, timeout: float = 240) -> dict:
    req = urllib.request.Request(
        url, data=json.dumps(body).encode(), headers={"Content-Type": "application/json", **(headers or {})}
    )
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read())


def get(url: str, timeout: float = 3) -> dict:
    with urllib.request.urlopen(url, timeout=timeout) as r:
        return json.loads(r.read())


def read_ollama(image: bytes) -> tuple[dict, str, list[dict]]:
    resp = post(
        f"{OLLAMA}/api/chat",
        {
            "model": MODEL,
            "messages": [{"role": "user", "content": PROMPT, "images": [base64.b64encode(image).decode()]}],
            "format": SCHEMA,
            "stream": False,
            "think": False,
            "logprobs": True,
            "keep_alive": "2h",  # Ollama unloads after 5 min by default; reloading costs about 9 s
            "options": {"temperature": 0, "num_ctx": 4096},  # 4k keeps the 4B model fully on a 6 GB GPU
        },
    )
    content = resp["message"]["content"]
    if not content.strip():
        why = "it spent the whole budget thinking; use an instruct model" if resp["message"].get("thinking") else "it returned nothing"
        raise RuntimeError(f"{MODEL} gave no answer ({why})")
    logprobs = resp.get("logprobs") or resp["message"].get("logprobs") or []
    return json.loads(content), content, logprobs


def read_openrouter(image: bytes) -> tuple[dict, str, list[dict]]:
    if not OR_KEY:
        raise RuntimeError("No OPENROUTER_API_KEY in ocr/.env.")
    url = "data:image/jpeg;base64," + base64.b64encode(image).decode()
    resp = post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
            "model": OR_MODEL,
            "temperature": 0,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": PROMPT + "\n\nAnswer with JSON only, one key per field id, "
                         'each {"value": "...", "box": [x1, y1, x2, y2]}.'},
                        {"type": "image_url", "image_url": {"url": url}},
                    ],
                }
            ],
            "response_format": {"type": "json_object"},
        },
        headers={"Authorization": f"Bearer {OR_KEY}", "X-Title": "Harboucha OCR test"},
    )
    content = resp["choices"][0]["message"]["content"]
    m = re.search(r"\{.*\}", content, re.S)
    return json.loads(m.group(0) if m else content), content, []


def scan(image: bytes, backend: str) -> dict:
    t0 = time.time()
    image = shrink(image)
    if backend == "openrouter":
        data, content, logprobs = read_openrouter(image)
        model = OR_MODEL
    else:
        data, content, logprobs = read_ollama(image)
        model = MODEL
    fields, after = [], 0
    for fid, _, _ in FIELDS:
        item = data.get(fid) or {}
        value = str(item.get("value", "") if isinstance(item, dict) else item).strip()
        box = item.get("box") if isinstance(item, dict) else None
        box = [max(0, min(1000, int(b))) for b in box] if isinstance(box, list) and len(box) == 4 else None
        conf, after = span_confidence(content, logprobs, value, after) if logprobs else (None, after)
        value = strip_marks(value)  # after the confidence, which needs the text as the model wrote it
        warnings = check(fid, value)
        if ARABIC.search(value):
            warnings.append("Arabic script: always checked by the doctor.")
        if fid in MEDICINES:
            warnings.append("Medicine: always checked by the doctor.")
        needs_check = bool(warnings) or conf is None or conf < NEEDS_CHECK
        if conf is not None and any(w for w in warnings if "always" not in w):
            conf = min(conf, 0.5)  # a failed check outranks a confident model
        fields.append({"id": fid, "read": value, "confidence": None if conf is None else round(conf, 3),
                       "box": box, "warnings": warnings, "needsCheck": needs_check})
    return {"backend": backend, "model": model, "ms": int((time.time() - t0) * 1000),
            "confidence": "token probabilities" if logprobs else "none: check every field", "fields": fields}


def health() -> dict:
    out = {"ok": True, "backends": {}}
    try:
        tags = [m["name"] for m in get(f"{OLLAMA}/api/tags").get("models", [])]
        out["backends"]["ollama"] = {"ok": MODEL in tags, "model": MODEL,
                                     "note": "ready" if MODEL in tags else f"run: ollama pull {MODEL}"}
    except (urllib.error.URLError, OSError):
        out["backends"]["ollama"] = {"ok": False, "model": MODEL, "note": "Ollama is not running"}
    out["backends"]["openrouter"] = {"ok": bool(OR_KEY), "model": OR_MODEL,
                                     "note": "key set, synthetic fiches only" if OR_KEY else "no API key"}
    out["ok"] = any(b["ok"] for b in out["backends"].values())
    return out


def _purge_mobile_sessions() -> None:
    now = time.time()
    with MOBILE_SESSIONS_LOCK:
        expired = [key for key, value in MOBILE_SESSIONS.items() if value["expires"] <= now]
        for key in expired:
            del MOBILE_SESSIONS[key]


def create_mobile_session() -> str:
    _purge_mobile_sessions()
    session_id = secrets.token_urlsafe(24)
    with MOBILE_SESSIONS_LOCK:
        MOBILE_SESSIONS[session_id] = {
            "status": "waiting",
            "created": time.time(),
            "expires": time.time() + MOBILE_SESSION_TTL,
        }
    return session_id


def mobile_session_state(session_id: str) -> dict | None:
    _purge_mobile_sessions()
    with MOBILE_SESSIONS_LOCK:
        session = MOBILE_SESSIONS.get(session_id)
        if not session:
            return None
        return {key: value for key, value in session.items() if key not in {"created", "expires"}}


def delete_mobile_session(session_id: str) -> None:
    with MOBILE_SESSIONS_LOCK:
        MOBILE_SESSIONS.pop(session_id, None)


def _scan_error(e: Exception, backend: str) -> tuple[int, str]:
    if isinstance(e, urllib.error.HTTPError):
        return 502, f"{backend} answered {e.code}: {e.read()[:300].decode(errors='replace')}"
    if isinstance(e, TimeoutError) or isinstance(getattr(e, "reason", None), TimeoutError):
        return 504, f"{backend} took longer than 4 minutes. Try a smaller or clearer photo."
    if isinstance(e, (urllib.error.URLError, OSError)):
        if backend == "ollama":
            return 503, "Ollama is not running. Start Ollama, then try again."
        return 503, str(e)
    if isinstance(e, RuntimeError):
        return 503, str(e)
    if isinstance(e, (json.JSONDecodeError, KeyError, TypeError, ValueError)):
        return 502, f"{backend} gave an answer that is not the expected JSON: {e}"
    raise e


def _process_mobile_photo(session_id: str, image: bytes) -> None:
    try:
        result = scan(image, "ollama")
        mime = "image/png" if image.startswith(b"\x89PNG\r\n\x1a\n") else "image/jpeg"
        result["image"] = f"data:{mime};base64,{base64.b64encode(image).decode('ascii')}"
        with MOBILE_SESSIONS_LOCK:
            session = MOBILE_SESSIONS.get(session_id)
            if session:
                session["result"] = result
                session["status"] = "ready"
    except (urllib.error.HTTPError, TimeoutError, urllib.error.URLError, OSError, RuntimeError,
            json.JSONDecodeError, KeyError, TypeError, ValueError) as e:
        _, message = _scan_error(e, "ollama")
        with MOBILE_SESSIONS_LOCK:
            session = MOBILE_SESSIONS.get(session_id)
            if session:
                session["status"] = "failed"
                session["error"] = message


# The hosted app may call this service through a tunnel; only these pages may read its answers.
ALLOWED_ORIGINS = {o.strip() for o in os.environ.get("OCR_ORIGINS", "https://harboucha.vercel.app").split(",") if o.strip()}


class Handler(BaseHTTPRequestHandler):
    def end_headers(self) -> None:
        origin = self.headers.get("Origin", "")
        if origin in ALLOWED_ORIGINS or re.fullmatch(r"https?://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)(:\d+)?", origin):
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        super().end_headers()

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Max-Age", "600")
        self.end_headers()

    def _send(self, code: int, body: dict) -> None:
        raw = json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def _forward_asr(self) -> None:
        """Passes /asr/... to the speech service on this laptop, so one tunnel serves both."""
        target = "http://127.0.0.1:8001" + urlparse(self.path).path.removeprefix("/asr")
        body = self.rfile.read(int(self.headers.get("Content-Length") or 0)) if self.command == "POST" else None
        req = urllib.request.Request(target, data=body, method=self.command,
                                     headers={"Content-Type": self.headers.get("Content-Type", "application/octet-stream")})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                self._send(r.status, json.loads(r.read() or b"{}"))
        except urllib.error.HTTPError as e:
            self._send(e.code, {"error": "speech service error"})
        except Exception:
            self._send(503, {"error": "speech service not running"})

    def do_GET(self) -> None:
        path = urlparse(self.path).path.rstrip("/")
        if path.startswith("/asr/"):
            return self._forward_asr()
        if path == "/health":
            self._send(200, health())
        elif path.startswith("/mobile-session/"):
            session_id = path.removeprefix("/mobile-session/")
            state = mobile_session_state(session_id)
            if state:
                self._send(200, state)
            else:
                self._send(410, {"error": "This scan session has expired. Start a new scan on the computer."})
        else:
            self._send(404, {"error": "not found"})

    def do_POST(self) -> None:
        url = urlparse(self.path)
        if url.path.startswith("/asr/"):
            return self._forward_asr()
        if url.path.rstrip("/") == "/mobile-session":
            self._send(201, {"sessionId": create_mobile_session()})
            return
        if url.path.startswith("/mobile-session/") and url.path.endswith("/photo"):
            session_id = url.path.removeprefix("/mobile-session/").removesuffix("/photo").strip("/")
            size = int(self.headers.get("Content-Length") or 0)
            if not 0 < size <= MAX_BYTES:
                self._send(413, {"error": "Send one JPEG or PNG photo up to 12 MB."})
                return
            image = self.rfile.read(size)
            if not (image[:3] == b"\xff\xd8\xff" or image[:8] == b"\x89PNG\r\n\x1a\n"):
                self._send(415, {"error": "Only JPEG or PNG photos."})
                return
            _purge_mobile_sessions()
            with MOBILE_SESSIONS_LOCK:
                session = MOBILE_SESSIONS.get(session_id)
                if not session:
                    self._send(410, {"error": "This scan session has expired. Ask the doctor to start a new scan."})
                    return
                if session["status"] != "waiting":
                    self._send(409, {"error": "A photo has already been sent for this scan."})
                    return
                session["status"] = "processing"
            threading.Thread(target=_process_mobile_photo, args=(session_id, image), daemon=True).start()
            self._send(202, {"ok": True})
            return
        if url.path.rstrip("/") != "/scan":
            self._send(404, {"error": "not found"})
            return
        backend = parse_qs(url.query).get("backend", ["ollama"])[0]
        if backend not in {"ollama", "openrouter"}:
            self._send(400, {"error": "backend must be ollama or openrouter"})
            return
        size = int(self.headers.get("Content-Length") or 0)
        if not 0 < size <= MAX_BYTES:
            self._send(413, {"error": "Send one JPEG or PNG photo up to 12 MB."})
            return
        body = self.rfile.read(size)
        if not (body[:3] == b"\xff\xd8\xff" or body[:8] == b"\x89PNG\r\n\x1a\n"):
            self._send(415, {"error": "Only JPEG or PNG photos."})
            return
        try:
            self._send(200, scan(body, backend))
        except (urllib.error.HTTPError, TimeoutError, urllib.error.URLError, OSError, RuntimeError,
                json.JSONDecodeError, KeyError, TypeError, ValueError) as e:
            code, message = _scan_error(e, backend)
            self._send(code, {"error": message})

    def do_DELETE(self) -> None:
        path = urlparse(self.path).path.rstrip("/")
        if path.startswith("/mobile-session/"):
            session_id = path.removeprefix("/mobile-session/")
            delete_mobile_session(session_id)
            self._send(200, {"ok": True})
        else:
            self._send(404, {"error": "not found"})

    def log_message(self, fmt: str, *args) -> None:  # keep record contents out of the console
        pass


def warm_up() -> None:
    """Load the model at start so the doctor's first scan does not pay the load time (about 9 s)."""
    try:
        post(f"{OLLAMA}/api/generate", {"model": MODEL, "prompt": "", "keep_alive": "2h", "options": {"num_ctx": 4096}})
    except Exception as e:  # Ollama may not be running yet: the first scan then loads it
        print(f"warm-up skipped: {e}", flush=True)


if __name__ == "__main__":
    import threading

    threading.Thread(target=warm_up, daemon=True).start()
    print(f"OCR ready on http://localhost:{PORT} (local model {MODEL}, cloud {'on' if OR_KEY else 'off'})", flush=True)
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
