<div align="center">

<img src="frontend/public/logo.svg" alt="Which Bin? logo" width="96" />

# Which Bin?

**Snap a photo of any waste → get the right bin, simple steps, and hear it in 11 Indian languages.**

<img alt="Codathon 2026" src="https://img.shields.io/badge/Codathon-2026-16c47f?style=for-the-badge" />
<img alt="Made by Rupin Raj" src="https://img.shields.io/badge/Made%20by-Rupin%20Raj-4f8ef7?style=for-the-badge" />

<img src="docs/screenshots/desktop-result.png" alt="Which Bin? identifying a plastic bottle" width="820" />

<img src="docs/screenshots/mobile-home.png" width="200" alt="Mobile home" /> &nbsp; <img src="docs/screenshots/mobile-result.png" width="200" alt="Mobile result" />

</div>

## ML basics (1-minute version)

| Word | Meaning |
|---|---|
| **Machine learning** | Teaching a computer with **examples** instead of writing rules. |
| **Dataset** | The examples — thousands of waste photos, each with a label (plastic, glass, …). |
| **Model** | The program that learns patterns (shape, colour, texture) from those photos. |
| **Training** | The model guesses, checks the right answer, and corrects itself — again and again. |
| **Testing** | Checking it on photos it has **never seen**, to get an honest score. |
| **Classification** | Picking one label from a fixed list — here, **11 waste classes**. |

## How I built it — 15 stages

| # | Stage | What it is | In this project |
|---|---|---|---|
| 1 | **Take the dataset** | Collect labelled photos to learn from. | I used a waste-image dataset from Kaggle — 11 classes: plastic, glass, metal, cardboard, paper, biological, battery, trash, clothes, shoes, vegetation. |
| 2 | **EDA** (exploratory data analysis) | Look at the data before training. | I counted photos per class, viewed samples, and spotted imbalanced classes and bad images. |
| 3 | **Choose the model** | Pick a model that suits images. | I chose **EfficientNetV2-S** — accurate yet small. It starts from a model that already knows general shapes (transfer learning). |
| 4 | **Train the model** | Let it learn from the photos. | I fine-tuned it on the waste photos. |
| 5 | **Test the model** | Score it on unseen photos. | **93.6 %** validation · **95.5 %** test accuracy. |
| 6 | **Use a notebook** | One file holding code, charts and results. | I did steps 1–5 (and 8) in one Jupyter notebook — easy to rerun and explain. |
| 7 | **Use Kaggle** | Free online notebooks with datasets and GPUs. | I trained on Kaggle's free GPU — no powerful computer needed. |
| 8 | **Extract the ONNX file** | Save the trained model in a portable format. | I exported `api/_model/waste_classifier.onnx` (80 MB) — it runs without the heavy training libraries. |
| 9 | **Integrate with the website** | Connect the model to the app. | The website sends the photo → `api/classify.py` runs my model → returns the bin. |
| 10 | **Sarvam voice assistance** | Turn text into speech. | `api/tts.py` reads the steps aloud in 11 Indian languages. |
| 11 | **Push to GitHub** | Store code and its history online. | I pushed every change to this repository. |
| 12 | **Host on Vercel** | Put the website on the internet. | Every push to GitHub goes live automatically. |
| 13 | **Test with real images** | Try real photos from real phones. | I found 11 classes weren't enough (a laptop looked like "paper"), so I added Groq vision to name *any* item. |
| 14 | **Handle edge cases** | Plan for unusual situations. | Unsure → shows alternatives · a face, pet or screenshot → “not waste”, retake · huge/transparent images → resized safely · page reloads → photo and result are restored · AI busy → Gemini, then my own model · camera blocked → upload. |
| 15 | **Continuous development** | Keep improving after launch. | I added multilingual chat, PC webcam support, faster and more natural voice, a new UI, a language picker, how waste is recycled in Tamil Nadu and who handles it (local body, CTCL, TNPCB), a smarter follow-up chat, live API limits in Settings, and an installable app. |

## How the pieces work together

```
📸 Photo ──► Groq (vision AI) ──► "plastic bottle → dry bin" ──► Sarvam ──► 🔊 speaks at once
              │                          └──► Groq (text AI) ──► steps ──► Sarvam ──► 🔊 continues
              └─ if busy ─► Gemini ─► my ONNX model (11 classes)
```

- **My ONNX model** — the model *I trained*. Works offline from any AI service; it's the backup.
- **Groq** — a cloud service that runs big AI models very fast. It looks at the photo to name the *exact* item, then writes the disposal steps in your language. (**Gemini** is its backup.)
- **Sarvam AI** — an Indian AI company. Its text-to-speech turns those steps into natural speech in Indian languages.

## After the bin — Tamil Nadu

The app also shows (and reads aloud, in English or Tamil) what happens to the item *after* you bin it:

| Bin | What happens next in Tamil Nadu |
|---|---|
| 🔵 **Dry** | Collected on dry-waste day or sold to the *palaya paper kadai* → sorted at a Material Recovery Facility → PET becomes polyester fibre, glass and metal are melted, paper is pulped. Non-recyclable plastic becomes fuel for cement factories. |
| 🟢 **Wet** | Collected daily → Micro Composting Centres turn it into compost in about 30–45 days (Chennai also makes biogas) → back to parks and farms. |
| 🔴 **Hazardous** | Batteries go back to the shop; e-waste goes to TNPCB-authorised recyclers who recover metals. Whatever's left goes to the secure facility at Gummidipoondi. |
| ⚫ **General** | Ends up at dumpsites like Kodungaiyur and Perungudi, which are now being bio-mined to reclaim the land. |

It also shows **who handles it in Tamil Nadu**, with each body's role for that type of item:

| Body | Role |
|---|---|
| 🏛️ **Your local body** (e.g. Greater Chennai Corporation) | Collects it: wet waste daily, dry waste on fixed days. Shows your pickup days and the complaint line (1913 in Chennai). |
| <img src="public/logos/thooimai-ctcl.png" alt="Thooimai Mission / CTCL" height="22" /> **Thooimai Mission · Clean Tamil Nadu Company Ltd (CTCL)** | Leads the state's Zero Waste to Landfill mission and empanels recyclers, scrap dealers and processors. |
| <img src="public/logos/tnpcb.png" alt="TNPCB" height="22" /> **Tamil Nadu Pollution Control Board (TNPCB)** | Authorises and inspects recyclers and processing sites, enforces the single-use plastic ban, and monitors dumpsites and the Gummidipoondi hazardous-waste site. |

## Tech stack

| | Tech | Used for | Why |
|---|---|---|---|
| <img src="https://img.shields.io/badge/-React-20232A?logo=react&logoColor=61DAFB" alt="React" /> | React + Vite | The website | Fast to build and load. |
| <img src="https://img.shields.io/badge/-Framer-0055FF?logo=framer&logoColor=white" alt="Framer Motion" /> | Framer Motion | Animations | Smooth, simple to write. |
| <img src="https://img.shields.io/badge/-Python-3776AB?logo=python&logoColor=white" alt="Python" /> | Python | Backend (`api/`) | The main language of ML. |
| <img src="https://img.shields.io/badge/-PyTorch-EE4C2C?logo=pytorch&logoColor=white" alt="PyTorch" /> | PyTorch + Kaggle | Training the model | Standard ML tools, free GPUs. |
| <img src="https://img.shields.io/badge/-ONNX-005CED?logo=onnx&logoColor=white" alt="ONNX" /> | ONNX Runtime | Running my model | Small and fast, works on a server. |
| <img src="https://img.shields.io/badge/-Groq-F55036?logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI%2BPHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0xMyAyIDQgMTRoN2wtMSA4IDktMTJoLTd6Ii8%2BPC9zdmc%2B&logoColor=white" alt="Groq" /> | Groq | Naming items + writing steps | Answers in under a second. |
| <img src="https://img.shields.io/badge/-Gemini-8E75B2?logo=googlegemini&logoColor=white" alt="Gemini" /> | Gemini | Backup for Groq | The app keeps working if one fails. |
| <img src="https://img.shields.io/badge/-Sarvam-FF6B35?logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI%2BPGcgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyLjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI%2BPHBhdGggZD0iTTMgMTB2NE03LjUgNnYxMk0xMiAzdjE4TTE2LjUgN3YxME0yMSAxMHY0Ii8%2BPC9nPjwvc3ZnPg%3D%3D&logoColor=white" alt="Sarvam" /> | Sarvam AI | Voice | Made for Indian languages. |
| <img src="https://img.shields.io/badge/-Vercel-000000?logo=vercel&logoColor=white" alt="Vercel" /> | Vercel | Hosting | Free, automatic deploys, HTTPS for the camera. |

## Run it

**Windows (easiest):** install [Python 3.12](https://www.python.org/downloads/) (tick *Add to PATH*), then

1. double-click **`install.bat`** — sets everything up and opens `.env` for your API keys
2. double-click **`start.bat`** — opens the app at http://localhost:3001

**Any OS / editing the UI:**

```bash
cp .env.example .env                                     # add GROQ / GEMINI / SARVAM keys
pip install -r requirements.txt && python dev_server.py  # app + API → http://localhost:3001
cd frontend && npm install && npm run dev                # live-reload UI → http://localhost:5173
```

Deploy: `cd frontend && npm run build`, push to GitHub, import the repo on Vercel, and add the same keys there.

> ⚠️ A guide, not a rulebook — always follow local rules for hazardous waste like batteries.

<div align="center"><sub>Built by <b>Rupin Raj</b> · Class 9 – A, Immanuel MHSS · Codathon 2026</sub></div>
