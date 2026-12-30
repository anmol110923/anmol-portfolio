# Anmol — portfolio (Daylight)

A 3D, minimal portfolio for Kunwar Anmol Singh with:

- **3D hero** (React Three Fiber): an iridescent voice orb surrounded by floating product objects — a studio building with logo tiles for GO24, CollegeInDino, MeraIPU, CrackNonTech, O-Paper and Valkyrie. Drag to turn; click an object to jump to its story.
- **Voice tour** (Sarvam Bulbul TTS): a 7-step narrated walkthrough that scrolls the page, highlights each project and shows live subtitles. Visitors can pause, skip or interrupt with a question.
- **Anmol.ai** (Sarvam chat): a chatbot grounded only on the portfolio content and resume, with optional spoken answers.
- Dia-style daylight look: off-white, dappled leaf shadows, soft iridescent glow, tilting product windows.

## Run it

```bash
npm install
cp .env.example .env.local     # then paste your SARVAM_API_KEY
npm run dev                    # http://localhost:3000
```

Without a key the site still works: the tour falls back to the browser's built-in voice and Anmol.ai says it isn't connected yet.

## Deploy (Vercel)

1. Push this folder to a GitHub repo.
2. Import it on vercel.com.
3. Add `SARVAM_API_KEY` under Project → Settings → Environment Variables.
4. Deploy, then add your custom domain.

The key only lives on the server (`/api/tts`, `/api/chat`); it is never sent to the browser. Both routes are rate-limited per IP.

## Edit content

Everything is in **`lib/content.ts`**: headline, proof points, projects, more work, skills, the **tour script** (`tour`) and chat suggestions. Change it there and the page, the narration and Anmol.ai all update.

- **Resume for Anmol.ai:** paste the plain-text resume into `RESUME_TEXT` in `lib/knowledge.ts`.
- **Links:** fill `profile.links` (email, LinkedIn, GitHub). Empty ones are hidden.
- **Project links:** set `link` on each project (MeraIPU, O-Paper, Valkyrie).
- **Writing:** posts are in `content/writing.json`, newest first; a post with a future `date` appears by itself once that time passes. The newest five show on the Blogs page (`/blogs`) and all of them at `/writing`. Each gets a page at `/writing/<slug>` that Medium's import tool can read. Set `profile.links.medium` to show your Medium profile, and `medium` on a post to link its story.
- **Marketing in 10:** the video row on the Blogs page (`/blogs`) takes its dates, videos and LinkedIn links from `content/writing.json`. After a post goes out, paste its address into that post's `linkedin` field and its button opens the post; until then it opens your LinkedIn profile. One-line pitches are in `lib/series.ts`.
- **Voice:** change `SARVAM_TTS_SPEAKER` (bulbul:v3 voices include shubh, aditya, ritu, priya, neha, rahul, simran, kavya, amit, dev…).

## Before publishing — from the content pack's checklist

These numbers are on the site and in the narration; confirm each is current and shareable:
17 SKUs · 5 launches · 1.75 lakh units · 4.3 → 4.7 rating · 10,000+ learners · 9,000+ MeraIPU users · 6,000+ resources · 1,000+ O-Paper paying users · 40% acquisition lift · GO24 dates (Jun–Nov 2026).

Don't publish deal terms or royalty rates; Anmol.ai is instructed to refuse them.

## Structure

```
app/
  page.tsx            sections
  globals.css         all styling
  api/tts/route.ts    Sarvam TTS proxy (tour steps cached)
  api/chat/route.ts   Sarvam chat proxy for Anmol.ai
components/
  HeroScene.tsx       3D scene
  Backdrop.tsx        animated silk background
  Hero.tsx, Work.tsx, Rest.tsx, Nav.tsx, LeafShadows.tsx
  TourBar.tsx         voice tour controls + subtitles
  AnmolChat.tsx       chat panel
lib/
  content.ts          ← edit me
  knowledge.ts        Anmol.ai system prompt + resume text
  tour.ts             tour engine (audio, analyser → orb, fallback voice)
  sarvam.ts           API wrappers
```
