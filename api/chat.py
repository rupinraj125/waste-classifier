"""
POST /api/chat — Groq primary, Gemini fallback.

Mode 1 — type="analyze"
  Returns JSON with ALL strings in the chosen language.
  - Pure native language for every output (no mixing, no Tanglish, no Hinglish)
  - Conversational and warm — like a helpful friend, NOT a textbook
  - Non-waste / human: kindly redirect, 0 steps
  - Variable steps: 2 for simple items, 3 for moderate, 4 for hazardous only

Mode 2 — type="chat"
  Conversational follow-up in pure native language.
"""
from http.server import BaseHTTPRequestHandler
import json, os, re, sys, time, urllib.request, urllib.error

GROQ_KEY   = os.environ.get("GROQ_API_KEY",   "").strip()
GROQ_MODEL = os.environ.get("GROQ_MODEL",     "qwen/qwen3.8-27b")
GROQ_URL   = "https://api.groq.com/openai/v1/chat/completions"

GEMINI_KEY   = os.environ.get("GEMINI_API_KEY",   "").strip()
GEMINI_MODEL = os.environ.get("GEMINI_MODEL",     "gemini-3.5-flash-lite")

UA = "WasteSorterApp/2.0"

# Pure native language instructions — no code-mixing
LANG_STYLE = {
    "en-IN": (
        "English",
        "Write in clear, warm, conversational Indian English. "
        "Like a knowledgeable friend — casual, direct, helpful. "
        "Use contractions (it's, don't, you'll). Short sentences. "
        "No jargon, no passive voice, no textbook language."
    ),
    "hi-IN": (
        "Hindi",
        "शुद्ध हिंदी में लिखें — सरल, बोलचाल की भाषा में। "
        "जैसे कोई जानकार दोस्त सीधे बात कर रहा हो। "
        "छोटे वाक्य रखें। औपचारिक या साहित्यिक हिंदी न लिखें।"
    ),
    "ta-IN": (
        "Tamil",
        "தமிழில் எழுதுங்கள் — எளிய, இயற்கையான பேச்சு வழக்கில். "
        "ஒரு அறிவுள்ள நண்பர் நேரடியாக பேசுவது போல் எழுதுங்கள். "
        "குறுகிய வாக்கியங்கள் பயன்படுத்துங்கள். "
        "ஆங்கில வார்த்தைகள் கலக்காதீர்கள். இலக்கண நடை வேண்டாம்."
    ),
    "te-IN": (
        "Telugu",
        "తెలుగులో రాయండి — సులభమైన, సహజమైన మాట్లాడే శైలిలో. "
        "ఒక నమ్మకమైన స్నేహితుడు నేరుగా చెప్పినట్లు రాయండి. "
        "చిన్న వాక్యాలు వాడండి. ఆంగ్ల మాటలు కలపవద్దు. "
        "పుస్తక భాష వాడవద్దు."
    ),
    "kn-IN": (
        "Kannada",
        "ಕನ್ನಡದಲ್ಲಿ ಬರೆಯಿರಿ — ಸರಳ, ನೈಸರ್ಗಿಕ ಮಾತನಾಡುವ ಶೈಲಿಯಲ್ಲಿ. "
        "ಒಬ್ಬ ಬುದ್ಧಿವಂತ ಸ್ನೇಹಿತ ನೇರವಾಗಿ ಹೇಳಿದಂತೆ ಬರೆಯಿರಿ. "
        "ಚಿಕ್ಕ ವಾಕ್ಯಗಳನ್ನು ಬಳಸಿ. ಇಂಗ್ಲಿಷ್ ಮಿಶ್ರ ಮಾಡಬೇಡಿ. "
        "ಸಾಹಿತ್ಯಿಕ ಭಾಷೆ ಬಳಸಬೇಡಿ."
    ),
    "ml-IN": (
        "Malayalam",
        "മലയാളത്തിൽ എഴുതുക — ലളിതമായ, സ്വാഭാവിക സംഭാഷണ ഭാഷയിൽ. "
        "ഒരു അറിവുള്ള സുഹൃത്ത് നേരിട്ട് പറയുന്ന പോലെ. "
        "ചെറിയ വാക്യങ്ങൾ ഉപയോഗിക്കുക. "
        "ഇംഗ്ലീഷ് കലർത്തരുത്. ഗ്രന്ഥഭാഷ ഉപയോഗിക്കരുത്."
    ),
    "mr-IN": (
        "Marathi",
        "मराठीत लिहा — सोप्या, बोलीभाषेत. "
        "एखाद्या जाणकार मित्राप्रमाणे थेट बोलल्यासारखे लिहा. "
        "छोटी वाक्ये वापरा. इंग्रजी शब्द मिसळू नका. "
        "औपचारिक किंवा साहित्यिक मराठी वापरू नका."
    ),
    "gu-IN": (
        "Gujarati",
        "ગુજરાતીમાં લખો — સરળ, બોલચાલની ભાષામાં. "
        "એક જ્ઞાની મિત્ર સીધી વાત કરે તે રીતે. "
        "નાના વાક્યો વાપરો. અંગ્રેજી ભળવ ન ​​કરો. "
        "ઔપચારિક ભાષા ન વાપરો."
    ),
    "bn-IN": (
        "Bengali",
        "বাংলায় লিখুন — সহজ, কথ্য ভাষায়। "
        "একজন জ্ঞানী বন্ধু যেভাবে সরাসরি বলে সেভাবে লিখুন। "
        "ছোট বাক্য ব্যবহার করুন। ইংরেজি মেশাবেন না। "
        "আনুষ্ঠানিক বা সাহিত্যিক ভাষা ব্যবহার করবেন না।"
    ),
    "pa-IN": (
        "Punjabi",
        "ਪੰਜਾਬੀ ਵਿੱਚ ਲਿਖੋ — ਸਰਲ, ਬੋਲਚਾਲ ਦੀ ਭਾਸ਼ਾ ਵਿੱਚ। "
        "ਜਿਵੇਂ ਕੋਈ ਜਾਣਕਾਰ ਦੋਸਤ ਸਿੱਧਾ ਗੱਲ ਕਰਦਾ ਹੋਵੇ। "
        "ਛੋਟੇ ਵਾਕ ਵਰਤੋ। ਅੰਗਰੇਜ਼ੀ ਨਾ ਮਿਲਾਓ।"
    ),
    "od-IN": (
        "Odia",
        "ଓଡ଼ିଆରେ ଲେଖନ୍ତୁ — ସରଳ, ବୋଲିଭାଷାରେ। "
        "ଜଣେ ଜ୍ଞାନୀ ବନ୍ଧୁ ସିଧା କଥା କହୁଥିବା ଭଳି ଲେଖନ୍ତୁ। "
        "ଛୋଟ ବାକ୍ୟ ବ୍ୟବହାର କରନ୍ତୁ। ଇଂରାଜୀ ମିଶ୍ରଣ କରନ୍ତୁ ନାହିଁ।"
    ),
}


def _sys_analyze(label, category, bin_type, conf, lang_code, is_waste):
    lang_name, style_note = LANG_STYLE.get(lang_code, LANG_STYLE["en-IN"])

    if not is_waste or category in ("person", "human", "animal", "food_active"):
        non_waste_note = (
            f"IMPORTANT: '{label}' does not appear to be a waste item. "
            "Tell the user warmly that this doesn't look like something to dispose of — "
            "ask them to retake the photo showing only the waste item they want to sort. "
            "Set is_waste to false. Give ZERO steps (empty array []). "
            "Make image_desc describe what was actually seen in a friendly way."
        )
    else:
        non_waste_note = ""

    step_guidance = (
        "Steps count rule — follow strictly:\n"
        "- 2 steps: simple items (paper, cardboard, food scraps, vegetable waste)\n"
        "- 3 steps: moderate items (plastic bottles, glass, clothes, shoes, metal)\n"
        "- 4 steps: hazardous/complex items ONLY (batteries, electronics, e-waste)\n"
        "Do NOT add obvious filler steps. Every step must be a real, specific action.\n"
        "KEEP IT SHORT: each step is ONE short sentence of at most 12 words."
    )

    return (
        f"You are a helpful, friendly waste-sorting expert for Indian households. {non_waste_note}\n"
        f"The user photographed: '{label}' (category: '{category}', bin: '{bin_type}', confidence: {conf:.0%}).\n\n"
        f"LANGUAGE: {style_note}\n\n"
        "VOICE TONE: This text will be read aloud by a voice assistant. So:\n"
        "- Write short, natural sentences with commas for breathing pauses\n"
        "- Be emotionally appropriate: warm/reassuring for hazardous items, "
        "matter-of-fact for simple ones, slightly serious for batteries/electronics\n"
        "- No bullet points, no markdown, no bold text — only plain spoken sentences\n"
        "- No emojis, symbols, slashes, brackets or abbreviations (write 'for example', not 'e.g.')\n"
        "- Write numbers and units as words in the target language\n\n"
        f"{step_guidance}\n\n"
        "Reply ONLY as a valid JSON object — no markdown fences:\n"
        '{"image_desc":"One warm natural sentence describing this exact item",'
        '"is_waste":true,'
        '"waste_verdict":"One short sentence (max 15 words): which bin and the key reason",'
        '"steps":["step one","step two"],'
        '"hazard_note":"One short urgent warning (max 15 words) if hazardous — JSON null if safe",'
        '"follow_ups":["3 short questions (max 6 words each) this user might ask next about this item, '
        'in the target language"],'
        '"speech":"The steps as ONE natural spoken paragraph, joined with spoken transitions '
        '(like first, then, finally — in the target language, never the English words), then the hazard '
        'note if any. Do NOT repeat the item description and do NOT say Step 1, Step 2."}\n\n'
        f"ALL output must be in {lang_name}. "
        "Steps must fix the most common mistake people make with this exact item."
    )


BIN_WORDS = {
    "recycle":   "the dry (recycling) bin",
    "compost":   "the wet (compost) bin",
    "hazardous": "a hazardous-waste drop-off point (not any dustbin)",
    "landfill":  "the general waste bin",
}


def _sys_chat(label, category, bin_type, conf, lang_code, context="", city=""):
    lang_name, style_note = LANG_STYLE.get(lang_code, LANG_STYLE["en-IN"])
    where = f"{city}, " if city else ""
    return (
        "You are the friendly follow-up helper inside 'Which Bin?', a waste-sorting app for "
        f"households in {where}Tamil Nadu, India.\n"
        f"The user scanned: '{label}' (category: {category}). It goes in {BIN_WORDS.get(bin_type, BIN_WORDS['landfill'])}.\n"
        + (f"What the app already told them: {context}\n" if context else "")
        + "Answer their LATEST question:\n"
        "- 2 or 3 short sentences, practical and specific to this item. For a yes/no question, start with yes or no.\n"
        "- Use Indian context when it helps: the local body's door-to-door collection, the old-paper shop "
        "(kabadiwala), Tamil Nadu rules, authorised e-waste and battery recyclers.\n"
        "- Never contradict the bin above unless the user describes a different item.\n"
        "- If the question has nothing to do with waste, recycling or this item, kindly say you can only help "
        "with sorting waste and offer a related question instead.\n"
        "- Plain text that sounds good read aloud: no markdown, no lists, no emojis.\n"
        f"LANGUAGE: {style_note}\n"
        'Reply ONLY with JSON: {"answer":"...","next":["...","..."]} where next is 2 short follow-up '
        "questions (max 6 words each) the user might ask next, in the same language."
    )


def _post(url, body_dict, extra_hdrs, timeout=30):
    data = json.dumps(body_dict, ensure_ascii=False).encode()
    req  = urllib.request.Request(
        url, data=data,
        headers={"Content-Type": "application/json", "User-Agent": UA, **extra_hdrs},
    )
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read())


def _retry_after(err):
    """Seconds Groq/Gemini asked us to wait (header like '2', '1.5s' or '850ms'), else None."""
    v = (err.headers or {}).get("retry-after") if hasattr(err, "headers") else None
    if not v:
        return None
    v = str(v).strip().lower()
    try:
        return float(v[:-2]) / 1000 if v.endswith("ms") else float(v.rstrip("s"))
    except ValueError:
        return None


def _groq(sys_text, messages, max_tokens=900, temp=0.4, json_mode=False, timeout=30):
    body = {
        "model":       GROQ_MODEL,
        "messages":    [{"role": "system", "content": sys_text}] + messages,
        "max_tokens":  max_tokens,
        "temperature": temp,
    }
    if json_mode:
        body["response_format"] = {"type": "json_object"}
    out = _post(GROQ_URL, body, {"Authorization": f"Bearer {GROQ_KEY}"}, timeout)
    return out["choices"][0]["message"]["content"].strip()


def _gemini(sys_text, messages, max_tokens=900, temp=0.4, json_mode=False, timeout=30):
    def _r(r): return "model" if r == "assistant" else r
    contents = [{"role": _r(m["role"]), "parts": [{"text": m["content"]}]} for m in messages]
    body = {
        "system_instruction": {"parts": [{"text": sys_text}]},
        "contents":           contents,
        "generationConfig":   {"maxOutputTokens": max_tokens, "temperature": temp,
                               **({"responseMimeType": "application/json"} if json_mode else {})},
    }
    url = (f"https://generativelanguage.googleapis.com/v1beta/models/"
           f"{GEMINI_MODEL}:generateContent?key={GEMINI_KEY}")
    out  = _post(url, body, {}, timeout)
    text = out["candidates"][0]["content"]["parts"][0]["text"].strip()
    if text.startswith("```"):
        lines = text.split("\n")
        text  = "\n".join(lines[1:-1] if lines[-1].strip() == "```" else lines[1:]).strip()
    return text


def _llm(sys_text, messages, max_tokens=900, temp=0.4, json_mode=False, timeout=25):
    """Groq first (retrying once after a short rate-limit wait), then Gemini (one retry on 5xx/429)."""
    t0 = time.time()
    if GROQ_KEY:
        for attempt in range(2):
            try:
                out = _groq(sys_text, messages, max_tokens, temp, json_mode, timeout)
                print(f"[chat] groq ok {time.time() - t0:.1f}s", file=sys.stderr)
                return out, "groq"
            except urllib.error.HTTPError as e:
                wait = _retry_after(e)
                print(f"[chat] groq HTTP {e.code} retry-after={wait}", file=sys.stderr)
                if e.code == 429 and attempt == 0 and wait is not None and wait <= 4:
                    time.sleep(wait + 0.1)
                    continue
                break
            except Exception as e:
                print(f"[chat] groq failed: {type(e).__name__}", file=sys.stderr)
                break
    if GEMINI_KEY:
        for attempt in range(2):
            try:
                out = _gemini(sys_text, messages, max_tokens, temp, json_mode, timeout)
                print(f"[chat] gemini ok {time.time() - t0:.1f}s", file=sys.stderr)
                return out, "gemini"
            except urllib.error.HTTPError as e:
                print(f"[chat] gemini HTTP {e.code}", file=sys.stderr)
                if e.code in (429, 500, 502, 503, 504) and attempt == 0:
                    time.sleep(0.8)
                    continue
                break
            except Exception as e:
                print(f"[chat] gemini failed: {type(e).__name__}", file=sys.stderr)
                break
    raise RuntimeError("No LLM available.")


def _norm_steps(steps):
    """Models occasionally return steps as one string or as objects — always give a list of strings."""
    if isinstance(steps, str):
        steps = [p for p in re.split(r"\n+|(?:^|\s)\d+[.)]\s+", steps, flags=re.M) if p.strip()]
    if not isinstance(steps, list):
        return []
    out = []
    for s in steps:
        if isinstance(s, dict):
            s = s.get("text") or s.get("step") or next((v for v in s.values() if isinstance(v, str)), "")
        s = re.sub(r"^\s*\d+[.)]\s+", "", str(s)).strip() if s is not None else ""
        if s:
            out.append(s)
    return out


def do_analyze(label, category, bin_type, conf, lang, is_waste):
    sys_text  = _sys_analyze(label, category, bin_type, conf, lang, is_waste)
    msgs      = [{"role": "user", "content": f"Analyze '{label}' now."}]
    raw, prov = _llm(sys_text, msgs, max_tokens=1400, temp=0.4, json_mode=True)
    parsed    = json.loads(raw)
    parsed["steps"]    = _norm_steps(parsed.get("steps"))[:4]
    fu = parsed.get("follow_ups")
    parsed["follow_ups"] = [str(q).strip() for q in fu if str(q).strip()][:3] if isinstance(fu, list) else []
    parsed["type"]     = "analyze"
    parsed["provider"] = prov
    return parsed


def do_chat(label, category, bin_type, conf, lang, messages, context="", city=""):
    sys_text = _sys_chat(label, category, bin_type, conf, lang, str(context)[:700], str(city)[:40])
    history  = [{"role": m["role"], "content": str(m["content"])[:500]}
                for m in messages
                if isinstance(m, dict) and m.get("role") in ("user", "assistant") and m.get("content")]
    if not history:
        history = [{"role": "user", "content": "Quick summary please."}]
    raw, prov = _llm(sys_text, history[-6:], max_tokens=420, temp=0.4, json_mode=True, timeout=12)
    try:
        d      = json.loads(raw)
        answer = str(d.get("answer") or "").strip()
        nxt    = [str(q).strip() for q in (d.get("next") or []) if str(q).strip()][:2]
    except (json.JSONDecodeError, AttributeError):
        answer, nxt = raw.strip().strip("{}").strip(), []
    if not answer:
        raise ValueError("empty answer")
    return {"type": "chat", "text": answer, "next": nxt, "lang": lang, "provider": prov}


class handler(BaseHTTPRequestHandler):
    def _send(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        """Warm-up ping from the app on page load."""
        self.send_response(204); self.end_headers()

    def do_POST(self):
        try:
            n = int(self.headers.get("content-length", 0))
            d = json.loads(self.rfile.read(n) or b"{}")
            label    = d.get("label") or d.get("class") or "unknown item"
            category = d.get("category") or label
            bin_type = d.get("bin", "landfill")
            conf     = float(d.get("confidence", 0))
            lang     = d.get("lang", "en-IN")
            is_waste = d.get("is_waste", True)

            if not (d.get("label") or d.get("class")):
                return self._send(400, {"error": "No item label provided."})
            if not GROQ_KEY and not GEMINI_KEY:
                return self._send(503, {"error": "No LLM API keys set.", "disabled": True})

            if d.get("type") == "chat":
                result = do_chat(label, category, bin_type, conf, lang,
                                 d.get("messages", []), d.get("context", ""), d.get("city", ""))
            else:
                try:
                    result = do_analyze(label, category, bin_type, conf, lang, is_waste)
                except (json.JSONDecodeError, KeyError):
                    result = do_chat(label, category, bin_type, conf, lang, [])
                    result["type"] = "analyze_fallback"
            self._send(200, result)
        except urllib.error.HTTPError as e:
            self._send(502, {"error": f"API error {e.code}: {e.read().decode()[:200]}"})
        except Exception as e:
            self._send(500, {"error": f"Chat failed: {e}"})

    def log_message(self, *_):
        pass
