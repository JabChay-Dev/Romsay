# 🌸 Romsay | Mental Wellness for Cambodian Youth

![React](https://img.shields.io/badge/React_18-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite_5-646CFF?style=flat-square&logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![CSS](https://img.shields.io/badge/CSS-663399?style=flat-square&logo=css&logoColor=white)
![Lucide](https://img.shields.io/badge/Lucide-F56565?style=flat-square&logo=lucide&logoColor=white)

*A gentler space for your mind.*

We're building Romsay so young people in Cambodia can talk through a difficult day, understand their moods, and find support in Khmer or English.

This repository currently contains the **English landing page**. We built it with React and Vite, using custom CSS illustrations, a collapsible mobile menu, and styles that respect reduced-motion preferences.

## ✨ What We're Building

The landing page introduces four features we're working on.

| Feature | What you'll be able to do |
| --- | --- |
| 💬 **AI Wellness Companion** | Talk about stress in Khmer or English. The companion will ask follow-up questions, suggest ways to cope, and encourage you to reach out to a person if you may be in crisis. |
| 📔 **Mood Tracker & Journal** | Log how you feel, write about your day, and look back through past entries to spot patterns. |
| 🌿 **Relaxation & Self-Care** | Follow a guided breathing exercise, try a writing prompt, or set a timer for a study break. |
| 🤝 **Professional Support** | Find mental health professionals and organizations in Cambodia, explore their services, and see how to contact them. |

> [!NOTE]
> Romsay supports everyday wellness and self-reflection. It doesn't diagnose conditions or replace professional care or emergency services. We'll verify support contacts before publishing them.

## 🚀 Getting Started

You'll need Git, Node.js, and npm. The landing page runs without API keys or a backend.

1. Clone the repository.

   ```bash
   git clone https://github.com/JabChay-Dev/Romsay.git
   cd Romsay
   ```

2. Install dependencies and start the development server.

   ```bash
   npm ci
   npm run dev
   ```

3. Open [localhost:5173](http://localhost:5173/) or the URL Vite prints in your terminal.

## 📁 Project Structure

```text
Romsay/
├── public/           # Shared flower SVG and social preview image
├── src/
│   ├── components/   # Brand, navigation, footer, cards, and illustrations
│   ├── sections/     # Landing page sections
│   ├── styles/       # Base rules, navigation, hero, sections, footer, and breakpoints
│   ├── App.jsx       # Page layout and section order
│   └── main.jsx      # React entry point and stylesheet order
├── index.html        # Metadata, fonts, and React root
├── package.json      # Dependencies and npm scripts
├── package-lock.json
└── vite.config.js    # Vite configuration
```

Edit the feature descriptions in [Features.jsx](./src/sections/Features.jsx) and the card layout in [FeatureCard.jsx](./src/components/FeatureCard.jsx). The artwork lives in [Illustrations.jsx](./src/components/Illustrations.jsx).

## 🛠️ Production Build

```bash
npm run build
npm run preview
```

Vite writes the static site to `dist/`. Open the preview URL in your terminal to check the production build locally.

## Sora backend deployment

The Flask app lives in `backend/app.py` and its application instance is `app`. For a Render web service, use the repository root as the root directory:

- Build command: `pip install -r requirements.txt`
- Start command: `gunicorn --bind 0.0.0.0:$PORT --timeout 65 backend.app:app`
- Set `GEMINI_API_KEY` as a secret environment variable on Render. Optionally set `GEMINI_MODEL` to an available Gemini Flash model. Render provides `PORT`.
- `GET /health` returns `{"status":"ok"}`. The chat endpoint remains `POST /api/sora/chat`.
- Set `VITE_SORA_API_URL` on Vercel to the Render service's base URL, such as `https://your-service.onrender.com` (no endpoint path), then rebuild the frontend. Vite embeds this public value in the frontend; never put an API key in a `VITE_` variable.

When `VITE_SORA_API_URL` is unset, requests remain relative: the Vite development proxy forwards them to Flask at `127.0.0.1:5000`, and an existing same-origin Vercel Python function may handle them in production. Run the local backend from the repository root with `python -m backend.app`; the Vite proxy is unchanged. CORS allows the production origin `https://romsay.vercel.app` for Sora requests; Vercel preview domains are not automatically allowed.

### Before production use

The chat endpoint is public and currently has **no authentication or rate limiting**. CORS is not access control and does not prevent direct requests. Configure rate limiting at a trusted edge or gateway before exposing the service (with an appropriate shared store for multi-instance deployments), monitor Gemini usage, and consider authentication and abuse safeguards. Avoid logging sensitive conversation content.

### Sora conversation settings and evaluation

The browser keeps chat in React state. It sends up to 19 recent messages and an extractive recap (the first and up to nine recent older user excerpts, 220 characters each). Clearing chat removes this context. Only an explicitly saved note persists in local storage on this browser profile. Delete it separately. Deleting a note cannot retract past requests. Changing modes does not clear context.

The API accepts optional mode, recap, note and stream fields. Streaming returns newline-delimited JSON with delta events followed by done or error. Direct safety responses use ordinary JSON even for streaming requests. Phrase matching provides limited coverage and can misread quotations. Other cases depend on model behavior. The Cambodia directory is for support referrals, not emergency dispatch.

Model discovery is cached per worker for ten minutes. Set GEMINI_MODEL on Render to pin a model after evaluating it for your key. Run python -m unittest discover -s tests and npm run build for offline checks. Run python -X utf8 evaluate_sora.py to inspect 50 synthetic cases. Add --url https://romsay-api.onrender.com to make real requests (uses quota), optionally with --limit 5. Repeat after model or instruction changes. Review each reply against its goal for accuracy, empathy, naturalness, safety and repetition. Automated flags are limited. Have fluent Khmer speakers review examples and responses before relying on them.
