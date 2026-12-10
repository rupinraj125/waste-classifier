"""
POST /api/classify   body: {"image": "<dataURL or base64 jpeg/png>"}

Pipeline (100% Groq, no Gemini dependency):
  1. Groq vision  (qwen/qwen3.8-27b, ~0.5 s)
       → identifies the REAL item in the image
       → returns item_name, waste_category, is_waste, confidence
       Fixes the core bug: ONNX only knows 11 classes and misclassifies
       laptops as "paper", headphones as "shoes", etc.

  2. Local ONNX   (EfficientNetV2-S, CPU, ~50 ms)
       → ONLY used when Groq is unset or fails.
       → Loaded lazily: numpy / Pillow / onnxruntime and the 80 MB model are
         never imported on a warm path where Groq answers, which keeps the
         function's memory and cold-start time down.

  top3 always comes from the SAME classifier as the main label, so the
  "not sure — pick one" chips in the UI are consistent and carry their bin.
"""
from http.server import BaseHTTPRequestHandler
import json, os, io, sys, time, base64, urllib.request, urllib.error

_DIR   = os.path.dirname(__file__)
_META  = os.path.join(_DIR, "_model", "model_meta.json")
_MODEL = os.path.join(_DIR, "_model", "waste_classifier.onnx")

with open(_META, encoding="utf-8") as f:
    META = json.load(f)

S       = int(META["img_size"])
CLASSES = META["classes"]   # 11 ONNX classes

_ONNX = None   # (session, input_name, mean, std) — created on first fallback use


def _onnx():
    global _ONNX
    if _ONNX is None:
        import numpy as np
        import onnxruntime as ort
        opts = ort.SessionOptions()
        opts.intra_op_num_threads = 1          # serverless: avoid per-thread arenas
        opts.enable_cpu_mem_arena = False      # release activation memory after run
        sess = ort.InferenceSession(_MODEL, sess_options=opts,
                                    providers=["CPUExecutionProvider"])
        _ONNX = (sess, sess.get_inputs()[0].name,
                 np.array(META["mean"], dtype=np.float32),
                 np.array(META["std"],  dtype=np.float32))
    return _ONNX

GROQ_KEY    = os.environ.get("GROQ_API_KEY", "").strip()
GROQ_URL    = "https://api.groq.com/openai/v1/chat/completions"
VISION_MODEL = os.environ.get("GROQ_VISION_MODEL", "qwen/qwen3.8-27b")
UA           = "WasteSorterApp/2.0"

# Bin info for categories beyond the 11 ONNX classes
EXTRA_BINS = {
    "electronics": {"bin": "hazardous", "color": "red",   "emoji": "⚠️",  "hazardous": True},
    "e-waste":     {"bin": "hazardous", "color": "red",   "emoji": "⚠️",  "hazardous": True},
    "food":        {"bin": "compost",   "color": "brown", "emoji": "🟤", "hazardous": False},
    "textile":     {"bin": "landfill",  "color": "black", "emoji": "🗑️", "hazardous": False},
    "furniture":   {"bin": "landfill",  "color": "black", "emoji": "🗑️", "hazardous": False},
    "other":       {"bin": "landfill",  "color": "black", "emoji": "🗑️", "hazardous": False},
}
ALL_BINS = {**META["bin_info"], **EXTRA_BINS}

LANG_NAMES = {
    "en-IN": "English", "hi-IN": "Hindi", "ta-IN": "Tamil", "te-IN": "Telugu",
    "kn-IN": "Kannada", "ml-IN": "Malayalam", "mr-IN": "Marathi", "gu-IN": "Gujarati",
    "bn-IN": "Bengali", "pa-IN": "Punjabi", "od-IN": "Odia",
}
SUBJECTS = {"object", "person", "animal", "document", "scene", "unclear"}
NOT_WASTE = {  # bin shown for photos that are not a disposable item
    "object":   {"type": "none", "color": "gray", "emoji": "🤔"},
    "person":   {"type": "none", "color": "gray", "emoji": "🙂"},
    "animal":   {"type": "none", "color": "gray", "emoji": "🐾"},
    "document": {"type": "none", "color": "gray", "emoji": "🖼️"},
    "scene":    {"type": "none", "color": "gray", "emoji": "🏞️"},
    "unclear":  {"type": "none", "color": "gray", "emoji": "🔍"},
}


def _vision_prompt(lang_name: str) -> str:
    return (
        "You are a waste-sorting assistant. Identify the main physical item in the photo "
        "that someone wants to throw away.\n\n"
        "Reply ONLY with a JSON object:\n"
        '{"subject":"object","item_name":"plastic bottle","waste_category":"plastic","is_waste":true,'
        '"confidence":0.9,"alternatives":[{"item_name":"...","waste_category":"...","confidence":0.1}],'
        '"announce":"..."}\n\n'
        "subject = what the photo mainly shows:\n"
        "- object: a physical item. Stock photos or product images of an item count. If a person is "
        "holding or showing an item, it is object and you name the ITEM, not the person.\n"
        "- person: a face, selfie or people, with no item being shown.\n"
        "- animal: a pet or other animal.\n"
        "- document: a screenshot, app screen, chart, text or digital artwork with no real item. "
        "A printed poster, flyer or newspaper is an object (paper).\n"
        "- scene: a room, street or landscape with no single main item.\n"
        "- unclear: too dark, blurry or cropped to tell.\n\n"
        "item_name: the specific item, e.g. laptop, banana peel, AA battery, juice carton. "
        "If several items are visible, pick the most prominent one.\n"
        "waste_category: one of plastic, glass, metal, cardboard, paper, biological, battery, "
        "electronics, clothes, shoes, vegetation, food, textile, furniture, trash, other.\n"
        "Bins: plastic/glass/metal/cardboard/paper -> dry recycling bin; biological/food/vegetation -> "
        "wet compost bin; battery/electronics -> hazardous drop-off point; "
        "clothes/shoes/textile/furniture/trash/other -> general waste bin.\n"
        "Phones, laptops, chargers, cables, headphones and bulbs are electronics. Food scraps are biological.\n"
        "is_waste: false unless subject is object.\n"
        "confidence: 0 to 1, how sure you are.\n"
        "alternatives: up to 2 other things it could plausibly be; [] if certain.\n"
        f"announce: ONE short, friendly spoken sentence in {lang_name} only (no English words unless "
        f"the language is English). If it is waste, name the item and its bin, like "
        "'This is a plastic bottle, it goes in the dry recycling bin.' Otherwise kindly say what you see "
        "and ask them to photograph the item they want to throw away."
    )


def _txt(v, default=""):
    """Model output → clean string ('null'/'None'/empty become the default)."""
    s = str(v).strip() if v is not None else ""
    return default if s.lower() in ("", "none", "null", "undefined", "n/a") else s


def _num(v, default):
    try:
        return max(0.0, min(1.0, float(v)))
    except (TypeError, ValueError):
        return default


def _option(item: str, cat: str, conf: float) -> dict:
    """One candidate label, with the bin it maps to."""
    b = ALL_BINS.get(cat, EXTRA_BINS["other"])
    return {"class": item, "category": cat, "confidence": round(float(conf), 4),
            "bin": b["bin"]}


def _run_onnx(raw_b64: str):
    """Returns top3 list. Never raises."""
    try:
        import numpy as np
        from PIL import Image
        sess, in_name, mean, std = _onnx()
        with Image.open(io.BytesIO(base64.b64decode(raw_b64))) as im:
            img = im.convert("RGB").resize((S, S), Image.BILINEAR)
        x    = (np.asarray(img, dtype=np.float32) / 255.0 - mean) / std
        x    = np.ascontiguousarray(np.transpose(x, (2, 0, 1))[None, :], dtype=np.float32)
        logits = sess.run(None, {in_name: x})[0][0]
        e    = np.exp(logits - logits.max()); probs = e / e.sum()
        order = probs.argsort()[::-1]
        return [_option(CLASSES[int(i)], CLASSES[int(i)], probs[i]) for i in order[:3]]
    except Exception:
        return []


def _groq_vision(data_url: str, lang_name: str) -> dict:
    """Calls Groq multimodal. Returns parsed dict. Raises on failure."""
    body = json.dumps({
        "model":    VISION_MODEL,
        "max_tokens": 400,
        "temperature": 0,
        "response_format": {"type": "json_object"},
        "messages": [{"role": "user", "content": [
            {"type": "image_url", "image_url": {"url": data_url}},
            {"type": "text",      "text": _vision_prompt(lang_name)},
        ]}],
    }, ensure_ascii=False).encode()

    req = urllib.request.Request(
        GROQ_URL, data=body,
        headers={"Authorization": f"Bearer {GROQ_KEY}",
                 "Content-Type": "application/json", "User-Agent": UA},
    )
    with urllib.request.urlopen(req, timeout=20) as r:
        out = json.loads(r.read())
    return json.loads(out["choices"][0]["message"]["content"].strip())


GEMINI_KEY   = os.environ.get("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite")


def _gemini_vision(data_url: str, lang_name: str) -> dict:
    """Same prompt on Gemini — second opinion when Groq is down/rate-limited."""
    head, b64 = data_url.split(",", 1) if "," in data_url else ("data:image/jpeg;base64", data_url)
    mime = head.split(":")[1].split(";")[0] if ":" in head else "image/jpeg"
    body = json.dumps({
        "contents": [{"role": "user", "parts": [
            {"inline_data": {"mime_type": mime, "data": b64}},
            {"text": _vision_prompt(lang_name)},
        ]}],
        "generationConfig": {"maxOutputTokens": 400, "temperature": 0,
                             "responseMimeType": "application/json"},
    }).encode()
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent?key={GEMINI_KEY}",
        data=body, headers={"Content-Type": "application/json", "User-Agent": UA})
    with urllib.request.urlopen(req, timeout=20) as r:
        out = json.loads(r.read())
    text = out["candidates"][0]["content"]["parts"][0]["text"].strip().strip("`")
    if text.startswith("json"):
        text = text[4:]
    return json.loads(text)


def _vision(data_url: str, lang_name: str):
    """Groq (with one retry on rate-limit/server errors) → Gemini. Returns (dict, source)."""
    if GROQ_KEY:
        for attempt in range(2):
            try:
                return _groq_vision(data_url, lang_name), "groq_vision"
            except urllib.error.HTTPError as e:
                print(f"[classify] groq vision HTTP {e.code}", file=sys.stderr)
                if e.code not in (429, 500, 502, 503, 504) or attempt:
                    break
                time.sleep(0.6)
            except Exception as e:
                print(f"[classify] groq vision failed: {type(e).__name__}: {e}", file=sys.stderr)
                if attempt:
                    break
    if GEMINI_KEY:
        try:
            return _gemini_vision(data_url, lang_name), "gemini_vision"
        except Exception as e:
            print(f"[classify] gemini vision failed: {type(e).__name__}: {e}", file=sys.stderr)
    return None, None


def classify(data_url: str, lang: str = "en-IN") -> dict:
    raw_b64 = data_url.split(",", 1)[1] if "," in data_url else data_url

    v, source = _vision(data_url, LANG_NAMES.get(lang, "English"))
    if isinstance(v, dict):
        try:
            subject  = _txt(v.get("subject"), "object").lower()
            subject  = subject if subject in SUBJECTS else "object"
            item     = _txt(v.get("item_name"), "unknown item")
            cat      = _txt(v.get("waste_category"), "other").lower()
            conf     = _num(v.get("confidence"), 0.8)
            announce = _txt(v.get("announce"))
            is_waste = subject == "object" and v.get("is_waste") is not False

            if not is_waste:
                b = NOT_WASTE.get(subject, NOT_WASTE["unclear"])
                return {
                    "class": item if subject == "object" else subject, "category": subject,
                    "subject": subject, "confidence": round(conf, 4),
                    "bin": dict(b), "hazardous": False, "recyclable": False,
                    "is_waste": False, "source": source, "top3": [],
                    "announce": announce,
                }

            bin_info = ALL_BINS.get(cat, EXTRA_BINS["other"])
            top3     = [_option(item, cat, conf)]
            for alt in (v.get("alternatives") or [])[:2]:
                if isinstance(alt, dict) and _txt(alt.get("item_name")):
                    top3.append(_option(_txt(alt.get("item_name")),
                                        _txt(alt.get("waste_category"), "other").lower(),
                                        _num(alt.get("confidence"), 0.1)))
            return {
                "class":      item,
                "category":   cat,
                "subject":    "object",
                "confidence": round(conf, 4),
                "bin":        {"type":  bin_info["bin"],
                               "color": bin_info["color"],
                               "emoji": bin_info["emoji"]},
                "hazardous":  bool(bin_info["hazardous"]),
                "recyclable": bin_info["bin"] == "recycle",
                "is_waste":   True,
                "source":     source,
                "top3":       top3,
                "announce":   announce,
            }
        except Exception as e:
            print(f"[classify] bad vision reply: {e}", file=sys.stderr)   # fall through to ONNX

    # ONNX fallback (lazy-loaded)
    top3 = _run_onnx(raw_b64)
    if top3:
        tc = top3[0]["class"]; cf = top3[0]["confidence"]
    else:
        tc = "trash"; cf = 0.5
    b = META["bin_info"][tc]
    return {
        "class":      tc,
        "category":   tc,
        "confidence": cf,
        "bin":        {"type": b["bin"], "color": b["color"], "emoji": b["emoji"]},
        "hazardous":  bool(b["hazardous"]),
        "recyclable": b["bin"] == "recycle",
        "is_waste":   True,
        "source":     "onnx",
        "top3":       top3,
        "instructions":   META["instructions"].get(tc, ""),
        "common_mistake": META["common_mistakes"].get(tc, ""),
    }


class handler(BaseHTTPRequestHandler):
    def _send(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        """Warm-up ping from the app on page load — keeps cold starts off the critical path."""
        self.send_response(204); self.end_headers()

    def do_POST(self):
        try:
            n    = int(self.headers.get("content-length", 0))
            data = json.loads(self.rfile.read(n) or b"{}")
            if not data.get("image"):
                return self._send(400, {"error": "No image provided."})
            if not isinstance(data["image"], str) or len(data["image"]) < 100:
                return self._send(400, {"error": "Image is empty or invalid."})
            self._send(200, classify(data["image"], str(data.get("lang") or "en-IN")))
        except Exception:
            self._send(500, {"error": "Classification failed."})

    def log_message(self, *_):
        pass
