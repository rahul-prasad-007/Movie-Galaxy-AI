# Movie Galaxy

React + Vite app for browsing movies (TMDB), voice search, AI recommendations (Groq), and a personalized watchlist.

See [docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md) for how the `src/` folder is organized.

## Prerequisites

- Node.js 20+
- [Groq API key](https://console.groq.com/) for AI Mode

## Setup

```bash
npm install
cp .env.example .env
```

Add your Groq key to `.env`:

```
VITE_GROQ_API_KEY=your_key_here
```

## Development

```bash
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

The static output is in `dist/`.

## Deploy

This is a client-side SPA. Any static host works if all routes rewrite to `index.html`.

### Vercel

Connect the repo or run `vercel`. `vercel.json` is included for SPA routing.

### Netlify

Build command: `npm run build`  
Publish directory: `dist`  
`public/_redirects` handles SPA fallback.

### Other hosts

Upload the `dist/` folder and configure a single-page-app fallback to `/index.html`.

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_GROQ_API_KEY` | Yes (AI Mode) | Groq API key |
| `VITE_GROQ_MODEL` | No | Model override (default: `openai/gpt-oss-120b`) |

Never commit `.env` files.
