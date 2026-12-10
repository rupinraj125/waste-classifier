<div align="center">

<img src="frontend/public/logo.svg" alt="Which Bin? logo" width="112" />

# Which Bin?

### Snap it. Sort it. Hear it — in your language.

An AI waste-sorting assistant for Indian households. Point your camera at any piece of waste and
**Which Bin?** names the item, tells you the right bin, walks you through disposing of it properly,
and **reads the steps aloud in 11 Indian languages**.

<p>
  <img alt="Codathon 2026" src="https://img.shields.io/badge/Codathon-2026-16c47f?style=for-the-badge" />
  <img alt="Made by Rupin Raj" src="https://img.shields.io/badge/Made%20by-Rupin%20Raj-4f8ef7?style=for-the-badge" />
  <img alt="PWA" src="https://img.shields.io/badge/Installable-PWA-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white" />
  <img alt="Languages" src="https://img.shields.io/badge/Languages-11-F97316?style=for-the-badge" />
</p>

<img src="docs/screenshots/desktop-result.png" alt="Which Bin? on desktop — a plastic bottle identified and sorted into the recycling bin" width="860" />

</div>

---

## Contents

- [Why Which Bin?](#why-which-bin)
- [Features](#features)
- [Screenshots](#screenshots)
- [How it works](#how-it-works)
- [Tech stack — what we use and why](#tech-stack--what-we-use-and-why)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [API reference](#api-reference)
- [The vision model](#the-vision-model)
- [Privacy, safety & limitations](#privacy-safety--limitations)
- [Credits](#credits)

---

## Why Which Bin?

Most of us *want* to segregate waste properly — but standing in front of the bins with a juice
carton, a dead battery or a broken charger, the right answer isn't obvious. Rules are full of
exceptions (greasy pizza boxes, bottle caps, e-waste), and most guides are text-heavy and only in English.

**Which Bin?** makes the decision instant and accessible:

- **No typing** — just a photo.
- **No guessing** — a clear bin, plus *why* and *how* (rinse it? remove the cap? drop-off point?).
- **No language barrier** — every answer is written *and spoken* in the user's own language,
  which also helps people who find reading difficult.

## Features

| | Feature | Details |
|---|---|---|
| 📸 | **Snap or upload — on any device** | Phones open the native camera; laptops/PCs get a live webcam view with a shutter button. Upload from the gallery/file browser, **drag & drop**, or **paste** (Ctrl/⌘+V) a screenshot. |
| 🧠 | **Identifies the real item** | A vision LLM names the exact item ("AA battery", "Tetra Pak carton") and its category — not just one of a few fixed classes. |
| 🗑️ | **Right bin, every time** | Dry · Recycle, Wet · Compost, Hazardous, or General — colour-coded across the whole UI. |
| 🪜 | **Step-by-step disposal** | 2–4 practical steps, a hazard warning when needed, and a one-line tip that fixes the most common mistake. |
| 🗣️ | **Speaks 11 Indian languages** | English, हिन्दी, தமிழ், తెలుగు, ಕನ್ನಡ, മലയാളം, मराठी, ગુજરાતી, বাংলা, ਪੰਜਾਬੀ, ଓଡ଼ିଆ — 37 voices, 3 speeds. Speech starts after the first sentence is ready and replays for free from cache. |
| 💬 | **Ask follow-ups** | "Can I leave the cap on?" — a chat assistant answers in the same language, and can read every answer aloud. |
| 🤔 | **Honest about uncertainty** | Low-confidence results show alternatives you can tap to confirm — each with its own bin. |
| 📊 | **Learn while you sort** | Recyclability score, CO₂ saved, material composition and "did you know?" facts. |
| 🔥 | **Streaks & points** | Daily streaks and points (more for hazardous items) to build the habit. Scan history stays on your device. |
| 📶 | **Graceful fallbacks** | Groq → Gemini for text, Groq vision → on-device ONNX model for images, primary → backup key for voice. |
| 📱 | **Mobile-first, desktop-ready** | Thumb-zone action bar and safe-area support on phones; a two-column layout on laptops. Installable as an app (PWA). |
| ✨ | **Polished feel** | Animated intro, haptic feedback, reduced-motion support, keyboard shortcuts in the camera (Space to snap, Esc to close). |

## Screenshots

<div align="center">
<table>
  <tr>
    <td align="center"><img src="docs/screenshots/mobile-home.png" width="250" alt="Mobile home screen" /><br /><sub>Mobile — home</sub></td>
    <td align="center"><img src="docs/screenshots/mobile-result.png" width="250" alt="Mobile result screen" /><br /><sub>Mobile — result</sub></td>
  </tr>
</table>
<img src="docs/screenshots/desktop-home.png" width="860" alt="Desktop home screen" /><br /><sub>Desktop — home</sub><br /><br />
<img src="docs/screenshots/desktop-tamil.png" width="860" alt="Result and chat in Tamil" /><br /><sub>Switch language mid-result — the analysis, chat and voice all follow (Tamil shown)</sub>
</div>

## How it works

```mermaid
flowchart LR
    U([📸 Photo<br/>camera · upload · drop · paste]) --> FE[React app<br/>resizes to 640px JPEG]
    FE -->|POST /api/classify| CL{Groq vision<br/>available?}
    CL -->|yes| GV[Groq · Qwen vision<br/>item + category + alternatives]
    CL -->|no / error| OX[ONNX Runtime<br/>EfficientNetV2-S · 11 classes]
    GV --> BIN[Map category → bin]
    OX --> BIN
    BIN -->|POST /api/chat| LLM[Groq LLM → Gemini fallback<br/>steps · hazard · tip · spoken script<br/>in the chosen language]
    LLM --> UI[Result card + chat]
    UI -->|POST /api/tts<br/>sentence chunks in parallel| TTS[Sarvam Bulbul v3<br/>Indian-language voice]
    TTS --> SPK([🔊 Plays while the rest loads])
```

1. **Capture.** The browser shrinks the photo to 640 px so uploads stay small and fast on mobile data.
2. **Identify.** `/api/classify` asks a Groq-hosted vision model for the exact item, its waste category,
   a confidence score and up to two alternatives. If Groq is unavailable, a custom-trained
   **EfficientNetV2-S** model runs locally with ONNX Runtime — so the app still works without any API keys.
3. **Explain.** `/api/chat` turns the label into practical guidance, written natively in the selected
   language (no Hinglish/Tanglish mixing), plus a *spoken script* with natural transitions
   ("first… then… finally…") so the voice sounds like a person, not a list.
4. **Speak.** The app splits the script into sentences, requests them from Sarvam **in parallel**, and starts
   playing the first sentence while the rest are still being generated. Audio is cached, so replays are instant
   and cost nothing.

## Tech stack — what we use and why

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite_6-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img alt="Framer Motion" src="https://img.shields.io/badge/Framer_Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white" />
  <img alt="Lucide" src="https://img.shields.io/badge/Lucide_Icons-F56565?style=for-the-badge&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI%2BPGcgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyLjIiPjxjaXJjbGUgY3g9IjcuNSIgY3k9IjcuNSIgcj0iNC41Ii8%2BPHJlY3QgeD0iMTIiIHk9IjEyIiB3aWR0aD0iOSIgaGVpZ2h0PSI5IiByeD0iMiIvPjwvZz48L3N2Zz4%3D&logoColor=white" />
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" />
  <img alt="PWA" src="https://img.shields.io/badge/PWA-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white" />
  <br />
  <img alt="Python" src="https://img.shields.io/badge/Python_3.12-3776AB?style=for-the-badge&logo=python&logoColor=white" />
  <img alt="ONNX Runtime" src="https://img.shields.io/badge/ONNX_Runtime-005CED?style=for-the-badge&logo=onnx&logoColor=white" />
  <img alt="PyTorch" src="https://img.shields.io/badge/Trained_with_PyTorch-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white" />
  <img alt="NumPy" src="https://img.shields.io/badge/NumPy-013243?style=for-the-badge&logo=numpy&logoColor=white" />
  <img alt="Pillow" src="https://img.shields.io/badge/Pillow-3B7BBF?style=for-the-badge&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI%2BPGcgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyLjIiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHg9IjMiIHk9IjQiIHdpZHRoPSIxOCIgaGVpZ2h0PSIxNiIgcng9IjMiLz48cGF0aCBkPSJtMyAxNyA2LTYgNSA1IDMtMyA0IDQiLz48L2c%2BPGNpcmNsZSBjeD0iMTYiIGN5PSI5IiByPSIxLjgiIGZpbGw9IndoaXRlIi8%2BPC9zdmc%2B&logoColor=white" />
  <br />
  <img alt="Groq" src="https://img.shields.io/badge/Groq-F55036?style=for-the-badge&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI%2BPHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0xMyAyIDQgMTRoN2wtMSA4IDktMTJoLTd6Ii8%2BPC9zdmc%2B&logoColor=white" />
  <img alt="Google Gemini" src="https://img.shields.io/badge/Google_Gemini-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white" />
  <img alt="Sarvam AI" src="https://img.shields.io/badge/Sarvam_AI-FF6B35?style=for-the-badge&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI%2BPGcgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyLjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI%2BPHBhdGggZD0iTTMgMTB2NE03LjUgNnYxMk0xMiAzdjE4TTE2LjUgN3YxME0yMSAxMHY0Ii8%2BPC9nPjwvc3ZnPg%3D%3D&logoColor=white" />
  <img alt="Vercel" src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" />
</p>

### Frontend

| Tech | What it does here | Why we chose it |
|---|---|---|
| <img src="https://img.shields.io/badge/-React_18-20232A?logo=react&logoColor=61DAFB" alt="React" /> | Builds the whole UI from small components (camera zone, result card, chat, settings drawer). | Component model keeps a fast-changing UI manageable; huge ecosystem; state hooks make the scan → analyse → speak flow easy to follow. |
| <img src="https://img.shields.io/badge/-Vite_6-646CFF?logo=vite&logoColor=white" alt="Vite" /> | Dev server with instant reload and the production build (outputs to `public/`). | Starts in milliseconds and builds a small, optimised bundle; its dev proxy forwards `/api` to the local Python server. |
| <img src="https://img.shields.io/badge/-Framer_Motion-0055FF?logo=framer&logoColor=white" alt="Framer Motion" /> | The intro animation, card transitions, the camera modal and micro-interactions. | Declarative, physics-based animations with exit transitions and built-in *reduced-motion* support. |
| <img src="https://img.shields.io/badge/-Lucide-F56565?logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI%2BPGcgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyLjIiPjxjaXJjbGUgY3g9IjcuNSIgY3k9IjcuNSIgcj0iNC41Ii8%2BPHJlY3QgeD0iMTIiIHk9IjEyIiB3aWR0aD0iOSIgaGVpZ2h0PSI5IiByeD0iMiIvPjwvZz48L3N2Zz4%3D&logoColor=white" alt="Lucide" /> | Every icon in the app. | Clean, consistent, tree-shakeable — only the icons we use end up in the bundle. |
| <img src="https://img.shields.io/badge/-PWA-5A0FC8?logo=pwa&logoColor=white" alt="PWA" /> | Web app manifest + icons so the site can be installed to the home screen. | Feels like a native app without an app store — ideal for a tool you use next to the bin. |
| <img src="https://img.shields.io/badge/-Web_APIs-4285F4?logo=googlechrome&logoColor=white" alt="Web APIs" /> | `getUserMedia` (webcam), drag-and-drop, Clipboard (paste), `HTMLAudioElement`, Vibration (haptics), `localStorage` (history, streaks, settings). | Built into every modern browser — no extra libraries, no permissions beyond the camera. |

### Backend

| Tech | What it does here | Why we chose it |
|---|---|---|
| <img src="https://img.shields.io/badge/-Python_3.12-3776AB?logo=python&logoColor=white" alt="Python" /> | Four small serverless functions in `api/`: `classify`, `chat`, `tts`, `quota`. | The ML world speaks Python; the handlers use only the standard library for HTTP, so cold starts stay quick. |
| <img src="https://img.shields.io/badge/-ONNX_Runtime-005CED?logo=onnx&logoColor=white" alt="ONNX Runtime" /> | Runs our own EfficientNetV2-S classifier when the cloud vision model isn't available. | ~50 MB runtime vs. 1–2 GB for PyTorch — fits a serverless function. Loaded **lazily**, only when needed, to save memory. |
| <img src="https://img.shields.io/badge/-NumPy-013243?logo=numpy&logoColor=white" alt="NumPy" /> <img src="https://img.shields.io/badge/-Pillow-3B7BBF?logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI%2BPGcgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyLjIiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHg9IjMiIHk9IjQiIHdpZHRoPSIxOCIgaGVpZ2h0PSIxNiIgcng9IjMiLz48cGF0aCBkPSJtMyAxNyA2LTYgNSA1IDMtMyA0IDQiLz48L2c%2BPGNpcmNsZSBjeD0iMTYiIGN5PSI5IiByPSIxLjgiIGZpbGw9IndoaXRlIi8%2BPC9zdmc%2B&logoColor=white" alt="Pillow" /> | Decode, resize and normalise images into the model's input tensor. | The standard, reliable tools for image preprocessing in Python. |
| <img src="https://img.shields.io/badge/-Vercel-000000?logo=vercel&logoColor=white" alt="Vercel" /> | Hosts the static frontend and runs the Python functions. | One `git push` deploys both halves; HTTPS by default (required for camera access); scales to zero when idle. |

### AI services

| Tech | What it does here | Why we chose it |
|---|---|---|
| <img src="https://img.shields.io/badge/-Groq-F55036?logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI%2BPHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0xMyAyIDQgMTRoN2wtMSA4IDktMTJoLTd6Ii8%2BPC9zdmc%2B&logoColor=white" alt="Groq" /> | **Primary brain.** A Qwen vision-language model identifies the item in the photo; the same model writes the guidance and chat replies. | Extremely fast inference (sub-second answers), an OpenAI-compatible API, and reliable JSON output. |
| <img src="https://img.shields.io/badge/-Google_Gemini-8E75B2?logo=googlegemini&logoColor=white" alt="Gemini" /> | **Backup brain** for guidance and chat when Groq is rate-limited or down. | Strong multilingual quality and a generous free tier — a different provider means one outage can't take the app down. |
| <img src="https://img.shields.io/badge/-Sarvam_AI-FF6B35?logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI%2BPGcgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyLjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI%2BPHBhdGggZD0iTTMgMTB2NE03LjUgNnYxMk0xMiAzdjE4TTE2LjUgN3YxME0yMSAxMHY0Ii8%2BPC9nPjwvc3ZnPg%3D%3D&logoColor=white" alt="Sarvam AI" /> | **The voice.** Bulbul v3 text-to-speech reads results aloud, with pace and pitch tuned per language. | Built in India for Indian languages — natural pronunciation across all 11 languages, which generic TTS engines struggle with. Supports a backup key that kicks in automatically. |
| <img src="https://img.shields.io/badge/-EfficientNetV2--S-EE4C2C?logo=pytorch&logoColor=white" alt="EfficientNetV2-S" /> | Our own image classifier (11 waste classes), trained in PyTorch and exported to ONNX. | Works **offline from any API**, costs nothing per scan, and is a safety net when cloud services fail. |

## Project structure

```
waste-sorter/
├── api/                      # Python serverless functions (Vercel)
│   ├── classify.py           # photo → item, category, bin, alternatives (Groq vision → ONNX fallback)
│   ├── chat.py               # guidance + follow-up chat in 11 languages (Groq → Gemini fallback)
│   ├── tts.py                # Sarvam Bulbul text-to-speech, per-language pace/pitch, backup key
│   ├── quota.py              # API key health for the settings screen
│   └── _model/               # waste_classifier.onnx (EfficientNetV2-S) + model_meta.json
├── frontend/                 # React + Vite source
│   ├── public/               # logo.svg, icons, PWA manifest
│   └── src/
│       ├── App.jsx           # app flow: capture → classify → analyse → speak
│       ├── speech.js         # chunked, cached, cancellable TTS player
│       ├── useStore.js       # app state, settings, streaks, scan history
│       ├── constants.js      # bins, voices, languages, facts
│       └── components/       # Splash, CameraModal, CameraZone, AnalysisCard, ChatCard, …
├── public/                   # production build output (served by Vercel) — generated by `npm run build`
├── scripts/make_icons.py     # renders logo.svg into favicon / PWA / Apple icons
├── dev_server.py             # runs the API locally without the Vercel CLI
├── docs/screenshots/         # images used in this README
├── requirements.txt          # onnxruntime, numpy, pillow
├── vercel.json               # function memory/timeouts, bundles the model, SPA rewrites
└── .env.example              # every environment variable, documented
```

## Getting started

### Prerequisites

- **Node.js 18+** and npm
- **Python 3.10+**
- API keys (all optional — the app runs in offline-model mode without them):
  [Groq](https://console.groq.com/keys) · [Google AI Studio (Gemini)](https://aistudio.google.com/) · [Sarvam AI](https://dashboard.sarvam.ai/)

### Run locally

```bash
git clone https://github.com/rupinraj125/waste-classifier.git
cd waste-classifier

# 1. Keys
cp .env.example .env          # then paste your keys into .env

# 2. Backend (terminal 1) — API on http://localhost:3001
pip install -r requirements.txt
python dev_server.py

# 3. Frontend (terminal 2) — app on http://localhost:5173
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. Camera access works on `localhost`; on other machines it needs HTTPS.

> Prefer the Vercel CLI? `npm i -g vercel && vercel dev` serves the built app and the functions together on port 3000
> (run `npm run build` in `frontend/` first).

### Build & deploy

```bash
cd frontend && npm run build   # writes the production app into ../public
```

1. Push the repo to GitHub (the 80 MB model is under GitHub's 100 MB file limit — keep it committed).
2. On [vercel.com](https://vercel.com): **Add New → Project → Import** the repo. Framework preset: **Other**; leave build settings empty.
3. **Settings → Environment Variables:** add your keys (see below), then **Redeploy**.
4. Open the URL on your phone and allow camera access.

### Regenerate icons

After editing `frontend/public/logo.svg`:

```bash
python scripts/make_icons.py   # uses your installed Chrome/Edge in headless mode
```

## Configuration

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `GROQ_API_KEY` | Recommended | — | Vision identification + guidance + chat |
| `GROQ_MODEL` | No | `qwen/qwen3.8-27b` | Model for guidance and chat |
| `GROQ_VISION_MODEL` | No | `qwen/qwen3.8-27b` | Model for identifying the item in the photo |
| `GEMINI_API_KEY` | No | — | Fallback for guidance and chat |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Fallback model |
| `SARVAM_API_KEY` | For voice | — | Text-to-speech |
| `SARVAM_API_KEY_FALLBACK` | No | — | Used automatically if the primary key runs out of credits |
| `SARVAM_SPEAKER` | No | per language | Default voice if the user hasn't picked one |

Without any keys the app still classifies photos with the on-device model and shows built-in English tips.

## API reference

| Endpoint | Body | Returns |
|---|---|---|
| `POST /api/classify` | `{ image: "<data URL>" }` | `{ class, category, confidence, bin: { type, color, emoji }, hazardous, recyclable, is_waste, source, top3: [{ class, category, confidence, bin }] }` |
| `POST /api/chat` (analyse) | `{ type: "analyze", label, category, bin, confidence, is_waste, lang }` | `{ image_desc, waste_verdict, steps[], hazard_note, quick_tip, speech, provider }` |
| `POST /api/chat` (follow-up) | `{ type: "chat", label, category, bin, confidence, lang, messages[] }` | `{ text, provider }` |
| `POST /api/tts` | `{ text, language_code, speaker, speed }` | `{ audio: "<base64 mp3>", mime }` |
| `GET /api/quota` | — | Status of each configured API key |

`lang` / `language_code` is one of `en-IN, hi-IN, ta-IN, te-IN, kn-IN, ml-IN, mr-IN, gu-IN, bn-IN, pa-IN, od-IN`.
`speed` multiplies the per-language natural pace (0.8 slow · 1.0 normal · 1.2 fast).

## The vision model

| | |
|---|---|
| Architecture | EfficientNetV2-S, fine-tuned |
| Classes (11) | plastic · glass · metal · cardboard · paper · biological · battery · trash · clothes · shoes · vegetation |
| Accuracy | **93.6 %** validation · **95.5 %** held-out test |
| Input | 192 × 192 RGB, ImageNet normalisation (driven by `model_meta.json`) |
| Format | ONNX (~80 MB), run with ONNX Runtime on CPU |

**Why ONNX instead of the PyTorch checkpoint?** Loading the `.pkl` needs PyTorch + timm (1–2 GB) — too big
and too slow for serverless. ONNX Runtime is ~50 MB and loads the model in a second or two. The PyTorch
checkpoint stays the training artifact; the ONNX file is the deploy artifact.

Weakest spots (from the confusion matrix): `metal` and `trash` are occasionally confused with neighbouring
classes — which is one reason the app prefers the open-vocabulary vision model when it's available.

## Privacy, safety & limitations

- **Photos** are resized in the browser and sent to the identification service (Groq) for that one request.
  The app has no database: **scan history, streaks and settings live only in your browser** (`localStorage`).
- **It's a guide, not a rulebook.** Local rules differ — for hazardous waste (batteries, chemicals, e-waste)
  always follow your municipality's instructions.
- AI can be wrong. When it isn't sure, the app says so and offers alternatives to confirm.
- **If you deploy it publicly**, the API routes are open by default — add rate limiting (e.g. Vercel Firewall)
  so others can't use up your API credits.

## Credits

<div align="center">

<img src="frontend/public/logo.svg" width="56" alt="" />

**Built by [Rupin Raj](https://github.com/rupinraj125)** for **Codathon 2026**
Class 9 – A · Immanuel MHSS

Powered by [Groq](https://groq.com) · [Google Gemini](https://ai.google.dev) · [Sarvam AI](https://www.sarvam.ai) · [Vercel](https://vercel.com)

<sub>♻️ Sort smarter. Every item in the right bin makes recycling work.</sub>

</div>
