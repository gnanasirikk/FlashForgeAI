# FlashForge AI — AI Flashcard Generator

Paste any notes, articles, transcripts or even just a topic name. FlashForge turns them into flashcards, a multiple-choice quiz with explanations, and a summary.

## Features
- **Free AI generation** with Google Gemini, with Groq (Llama) as an automatic free backup. Claude can be added as an optional paid provider.
- **Sign in / sign up** with email + password or Google (Supabase Auth). Decks sync across devices.
- **Guest mode** when sign-in isn't configured: decks are saved in the browser.
- Paste from anywhere (web pages, Google Docs, Word), upload or drag in `.txt` / `.md` / `.csv` / `.html` files, or type a topic.
- Choose how many flashcards (3–30) and quiz questions (3–20) you want.
- Flashcards: 3D flip, keyboard shortcuts (←/→, Space), shuffle, "mark known".
- Quiz: instant feedback, explanations, results review, retry.
- Responsive layout for phones.

## Tech Stack
React 19 · TypeScript · Tailwind CSS 4 · Vite · Gemini / Groq / Claude · Supabase · Vercel Functions

## Getting started

```bash
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

The `/api/generate` endpoint runs inside the Vite dev server locally and as a Vercel Function in production, using the same code (`server/generate.ts`).

### 1. AI keys (free)
- **Gemini:** create a free key at https://aistudio.google.com/apikey and set `GEMINI_API_KEY`.
- **Groq (backup):** create a free key at https://console.groq.com/keys and set `GROQ_API_KEY`.
- The server tries each configured provider in order (Claude if set, then Gemini, then Groq) and moves on when one is busy or out of quota.
- **Never** prefix AI keys with `VITE_`. That would ship them to every visitor's browser.

### 2. Sign-in (optional, recommended)
1. Create a free project at https://supabase.com.
2. In **SQL Editor**, run `supabase/schema.sql` (creates the `decks` table with per-user security).
3. In **Project Settings → API**, copy the URL and anon key into `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. In **Authentication → URL Configuration**, add `http://localhost:5173` and your production URL.
5. For Google sign-in: **Authentication → Providers → Google** and follow the steps.

When Supabase is configured, only signed-in users can call the AI, which protects your API key from abuse.

### Deploying to Vercel
Add the same variables (`GEMINI_API_KEY`, `GROQ_API_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) in Vercel → Project → Settings → Environment Variables, then deploy.
