# Romsay

[Romsay](https://romsay.vercel.app/) helps young people in Cambodia talk about emotional wellbeing and find professional support. The app uses React, Vite, Flask and Google Gemini.

| Route | What visitors can do |
| --- | --- |
| [Home](https://romsay.vercel.app/) | Explore the site and open the floating Sora chat. The journal and relaxation cards are previews. |
| [/sora](https://romsay.vercel.app/sora) | Talk in Khmer or English, ask about the website and open local support links. |
| [/support](https://romsay.vercel.app/support) | Search the Cambodian provider directory by name, service, location and language. |

## Local development

Use Node.js 22 or newer and Python 3.11 or newer. Run commands from the repository root. The homepage and directory work without Gemini.

```sh
npm ci
npm run dev
```

For chat, open a second terminal and create a Python environment with `python -m venv .venv`. Activate it with `.\.venv\Scripts\Activate.ps1` in PowerShell or `source .venv/bin/activate` on macOS or Linux. Set `GEMINI_API_KEY` in the backend environment, then run the following commands.

```sh
python -m pip install -r requirements.txt
python -m backend.app
```

Leave `VITE_SORA_API_URL` unset during local development so Vite proxies chat requests to Flask on port 5000. Keep API keys out of the frontend and Git.

## Where to make changes

| Path | Responsibility |
| --- | --- |
| [src/App.jsx](src/App.jsx) | Routes, shared layout and lazy loading |
| [src/components](src/components) and [src/styles](src/styles) | Shared navigation, branding, footer and responsive styles |
| [src/features/home](src/features/home) | Landing page, feature cards and illustrations |
| [src/features/sora](src/features/sora) | Chat page and widget, session state, streaming client and local link buttons |
| [src/features/support](src/features/support) | Directory UI, public catalog, search and expiry rules |
| [backend/app.py](backend/app.py) | Flask application, CORS, request limits and health check |
| [backend/sora](backend/sora) | Chat endpoint, scope checks, language handling, prompts and Gemini client |
| [public](public) | Favicon, social preview, search verification and crawler files |

When features change, update [Sora’s website guide](backend/sora/website.py). Keep returned page keys aligned with the local destinations in [ChatMessage.jsx](src/features/sora/components/ChatMessage.jsx). See [directory maintenance](docs/find-professional-support.md) before changing provider data.

## Verification

```sh
npm test
npm run build
python -m unittest discover -s tests
python -X utf8 -m scripts.evaluate_sora
```

The build runs frontend tests before writing `dist/`. Use `npm run preview` to inspect the build. Backend tests mock Gemini. The evaluation command prints 50 synthetic cases offline. Append `--url https://romsay-api.onrender.com --limit 5` to send five cases to the live service using API quota. After prompt or model changes, review the answers for language, relevance, repetition and safety with fluent speakers. Automated flags cover only a few checks.

## Deployment

- **Vercel** builds the frontend with `npm run build` and publishes `dist/`. Set `VITE_SORA_API_URL` to the external HTTPS backend origin before building. Production chat requires a different origin from the frontend. [vercel.json](vercel.json) handles direct page visits. [api/sora/chat.py](api/sora/chat.py) also exposes the Flask app as a Python function.
- **Render** uses the repository root. Install with `pip install -r requirements.txt` and start with `gunicorn --bind 0.0.0.0:$PORT --timeout 65 backend.app:app`. Set `GEMINI_API_KEY` as a secret. Optionally set `GEMINI_MODEL` to an available Flash model. Model discovery is cached per worker for ten minutes.
- Check `GET /health` and `POST /api/sora/chat` separately. The browser origin allowed by Flask is `https://romsay.vercel.app`. The public API has no built-in authentication or rate limit. Monitor quota and configure abuse controls at the gateway.

## Chat boundaries

The browser sends up to 19 recent messages and selected excerpts from earlier user turns. Refreshing or clearing the chat resets the session. Avoid logging messages or provider responses. Sora provides wellness support and site guidance. It cannot diagnose conditions, contact providers or dispatch emergency help.

The chat endpoint accepts `messages`, optional `recap` and optional `stream`. Streaming uses newline-delimited JSON with text deltas followed by completion or error. Direct replies can return ordinary JSON even when streaming is requested. Keep testing both response formats.
