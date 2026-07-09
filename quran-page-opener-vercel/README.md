# Quran Page Opener

A clean Vercel-ready Quran page reader. Users can enter any Madani Mushaf page number from 1 to 604 and read the Arabic Quran text.

## Features

- Open Quran pages 1–604
- Previous / next page buttons
- Save favorite pages in the browser
- Remembers the last page opened
- Shareable URLs like `/?page=255`
- No backend server required
- Ready for Vercel deployment

## Run locally

```bash
npm install
npm run dev
```

Open the local URL shown by Vite.

## Deploy to Vercel

1. Upload this folder to GitHub.
2. Go to Vercel and click **Add New Project**.
3. Import the GitHub repo.
4. Vercel should detect **Vite** automatically.
5. Use:
   - Build Command: `npm run build`
   - Output Directory: `dist`
6. Click **Deploy**.

No API key is required for this version.
