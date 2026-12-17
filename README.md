# Visuti Career Assistant

[Live demo](https://visuti-career-assistant.vercel.app/) · [Floating widget](https://visuti-career-assistant.vercel.app/widget-demo.html)

A Next.js interview project that helps students compare counselling plans, understand predictor pricing and find published Visuti contact information. Students can open WhatsApp to speak to a counsellor directly. The app does not collect callback details.

## Try it

- Ask “Fees?” and follow up with “Counselling”.
- Ask “What documents does the NRI counselling checklist cover?” and inspect the source link.
- Try “विसुति का फोन नंबर क्या है?” or “NEET counselling ki fees kya hai?”
- Ask “My rank is 12000. Which college can I get?” to see the prediction guard. The assistant directs students to a counsellor for personal advice.

## Run locally

Use Node.js 22 or 24 LTS and npm. Run `npm ci`, copy `.env.example` to `.env.local`, then set `GOOGLE_GENERATIVE_AI_API_KEY` to your own [Gemini API key](https://aistudio.google.com/apikey). Keep it server-side. Without a key, only local answers and limited fallbacks are available.

Run `npm run dev` and open [localhost](http://localhost:3000). Restart the server after changing environment variables.

| Command | Purpose |
| --- | --- |
| `npm test` | Offline tests for routing, retrieval, pricing, safeguards, API errors and streaming |
| `npm run check:connections` | Optional live provider check that may incur usage charges |
| `npm run build` | Compile and type-check the production application |
| `npm start` | Serve the production build |

## How it works

The browser sends up to 20 messages to `/api/chat`. The server validates the request, checks rate limits and routes common questions and prediction requests before calling Gemini. Keyword retrieval selects relevant passages from [the public page snapshot](content/corpus.ts). Retrieval can miss paraphrases. Counselling news is dated and should be checked with the relevant authority.

Model-backed responses use up to two student messages. A timeout or transient provider error triggers one attempt with Flash Lite. The browser receives newline-delimited JSON with the current answer and source links. The final record has `done=true`. Standard API requests receive JSON. The `x-citations` header identifies source chunks.

## Deployment

Vercel tracks the GitHub repository for this demo. Push to `main` to trigger a production build. Check the commit SHA and deployment status in Vercel before sharing an update. For a separate deployment, import the project root as Next.js and set `GOOGLE_GENERATIVE_AI_API_KEY` as a sensitive server-side variable.

The demo uses in-memory limits of 20 requests per client per ten minutes per server instance. For shared limits, set both Upstash REST variables and `REQUIRE_SHARED_LIMITS=1`. Outside Vercel, enable `TRUST_PROXY=1` only behind a trusted gateway that overwrites forwarded headers. The `/api/health` endpoint checks configuration. It does not contact Gemini.

The widget can be embedded on the deployment origin and the allowed Visuti domains using the script below.

```html
<script defer src="https://visuti-career-assistant.vercel.app/visuti.js"></script>
```
