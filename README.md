# GrillMe AI

An AI-powered resume-to-interview coach for engineering students and fresh graduates. Built for the Outskill AI Orchestrator 48-hour hackathon.

## What it does
- Extracts technical topics from pasted résumé or project experience.
- Four interview modes and three difficulty levels; optional job description.
- Five adaptive questions with AI feedback and suggested improvements.
- Final practice score, knowledge gaps, revision roadmap and answer review.

## Run locally
Requires Node.js 20.9+ (use a supported LTS release).
```sh
npm install
cp .env.example .env.local
npm run dev
```
Set `AI_API_KEY`, `AI_MODEL` and optionally `AI_BASE_URL` in .env.local. Use an OpenAI-compatible chat completions provider/model that supports JSON object responses. No API key belongs in browser code, Git or chat. A configured provider is required for the interview; the sample button supplies fictional résumé text, not simulated AI results.

## Deploy to Vercel
Import this repository as a Next.js project. Add the three environment variables under project settings, deploy, and test an actual five-question interview on a phone and in incognito. Use a provider quota/spend limit before exposing a public endpoint. The MVP includes basic in-memory throttling, not durable distributed rate limiting; production would require abuse protection.

## Privacy and limitations
No account or database. Interview state lives in the browser session memory; reload clears it. The API sends text to the selected AI provider. Remove identifying and confidential details before using it. AI feedback and practice scores may be wrong and are not hiring decisions.

## Checks
```sh
npm test
npm run typecheck
npm run build
```
