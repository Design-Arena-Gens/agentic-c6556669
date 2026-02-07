# Chatify

Chatify is a polished, Next.js-powered AI chat companion that mirrors the ChatGPT experience with a custom brand, proactive prompts, and an inviting conversational canvas.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Provide an OpenAI API key (skipping this keeps the UI functional but returns informative errors):
   ```bash
   export OPENAI_API_KEY=sk-...
   ```
   When deploying to Vercel, set `OPENAI_API_KEY` as an encrypted environment variable.
3. Launch the local dev server:
   ```bash
   npm run dev
   ```
   Visit `http://localhost:3000` to chat with Chatify.

## Available Scripts

- `npm run dev` – start the Next.js dev server
- `npm run build` – create a production build
- `npm run start` – run the production server
- `npm run lint` – lint via `next lint`

## Architecture Overview

- **Framework:** Next.js App Router
- **UI:** React 18 with handcrafted CSS for a glassmorphism-inspired layout
- **API:** Edge-friendly route (`app/api/chat/route.ts`) that proxies requests to OpenAI’s Chat Completions API (`gpt-4o-mini`)
- **State:** Local React state for message history, optimistic rendering, error handling, and quick-start prompts

## Environment

| Variable          | Purpose                                    |
| ----------------- | ------------------------------------------ |
| `OPENAI_API_KEY`  | Required for live AI responses             |

## Deployment

This project is tuned for Vercel. Run `npm run build` to ensure the bundle succeeds, then deploy with:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-c6556669
```

After deployment stabilizes, verify with:

```bash
curl https://agentic-c6556669.vercel.app
```

## Notes

- Chatify guards against missing API keys and malformed payloads with helpful status messaging.
- The OpenAI dependency uses the latest beta SDK (`openai` v4) and defaults to `gpt-4o-mini`.
- For best results, keep the Next.js version patched per their security advisories.
