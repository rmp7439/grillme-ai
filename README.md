# GrillMe AI

An AI-powered resume-to-interview coach for engineering students and fresh graduates. Built for the Outskill AI Orchestrator 48-hour hackathon.

## What it does
- Extracts technical topics from pasted résumé or project experience.
- Five interview modes and three difficulty levels; résumé-based or role-only practice, with optional target job description.
- Balanced, supportive or skeptical interviewer styles; identical scoring weights across styles.
- Target-role competency mapping: AI-suggested skills with exact source quotes when present; no claim of job fit or verified proficiency.
- Configurable 3, 5 or 8-question sessions, adaptive follow-ups, optional targeted focus and explanatory answer guides.
- Résumé claim audit with exact evidence verified against the supplied text.
- Browser-only PDF, TXT and Markdown import (text-based PDFs, up to 10 MB and 30 pages; no OCR).
- Coaching or realistic simulation mode with deferred feedback.
- Behavioral interview mode with optional STAR guidance, evidence-checked feedback on situation, task, action and result, and report coverage; no fabricated personal examples.
- Optional browser-native speech dictation and read-aloud questions. Voice practice report provides recognized word counts, approximate words per minute during dictation, detected hesitation words and AI text-organization coaching. No additional paid voice API; browser/OS support and microphone permission are required. Typing always works.
- Optional browser-local practice history, progress dashboard, weakest-topic drills, and revision flashcards.
- Weighted competency rubric: technical accuracy or behavioral relevance (40%), depth (30%), concrete evidence (20%), clarity (10%).
- Final practice score, competency radar, per-question scores, strengths, knowledge gaps, revision roadmap, question reviews and downloadable Markdown and browser Print / Save as PDF report.
- Personalized study plan ranks the weakest studied topics using actual session scores and improvement feedback; checkboxes track progress only for the open report.

## Run locally
Requires Node.js 22.13+ (use a supported LTS release).
```sh
npm install
cp .env.example .env.local
npm run dev
```
Set `AI_API_KEY`, `AI_MODEL` and optionally `AI_BASE_URL` in .env.local. Use an OpenAI-compatible chat completions provider/model that supports JSON object responses. No API key belongs in browser code, Git or chat. A configured provider is required for the interview; the sample button supplies fictional résumé text, not simulated AI results.

## Deploy to Vercel
Import this repository as a Next.js project. Add the three environment variables under project settings, deploy, and test an actual five-question interview on a phone and in incognito. Use a provider quota/spend limit before exposing a public endpoint. The MVP includes basic in-memory throttling, not durable distributed rate limiting; production would require abuse protection.

## Privacy and limitations
No account or database. Interview state lives in browser memory; reload clears it. Optional local history stores up to 30 sessions with scores, rubric, AI-generated topic labels and session metadata, not raw answers or résumés. History can be deleted; topic names may contain project details. PDF text is extracted locally before consent to AI processing. The API sends text to the selected AI provider. Browser speech recognition may separately send microphone audio to the browser vendor’s recognition service. GrillMe does not record or store audio; only reviewed text is submitted to the AI API. Voice metrics are rough transcript-only estimates, not pronunciation or fluency scores. Remove identifying and confidential details before using it. AI feedback and practice scores may be wrong and are not hiring decisions.

## Checks
```sh
npm test
npm run typecheck
npm run build
node --test tests/api-smoke.mjs
```
