# SocialAudit

**Know what’s broken. Fix what matters.**

Paste any public Instagram profile or Facebook Page link and get a clear, prioritized audit report with scores, critical issues, audience diagnosis, quick wins, and a 30-day action plan.

## Features

- Clean white UI with professional navy + teal accent colors
- No login required — just paste the link
- Category scores (Branding, Content, Engagement, Discoverability, Audience Fit)
- Ranked critical issues with exact fixes
- Audience diagnosis + content angles
- Quick wins (< 30 min actions)
- 30-day priority plan
- Mobile-friendly and ready for Vercel

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Lucide React icons

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy on Vercel

1. Push this folder to a GitHub repository
2. Go to [vercel.com](https://vercel.com) → New Project → Import the repo
3. Deploy (zero config needed)

Or use the Vercel CLI:

```bash
npm i -g vercel
vercel
```

## Project Structure

```
src/
  app/
    page.tsx          → Landing page + link input
    report/page.tsx   → Full audit report
    layout.tsx
    globals.css
  components/         → (ready for future components)
  lib/
    analyze.ts        → Core analysis logic
```

## Next Steps / Improvements

- Plug in real public data sources or AI analysis of captions/media
- Optional “Connect Account” for deeper Meta Graph API insights
- PDF export of the report
- Agency / multi-client mode
- Save reports history

## License

Private — built for SocialAudit.
"# SocialAudit-" 
