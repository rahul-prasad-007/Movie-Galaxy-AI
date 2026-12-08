# Project structure

```
src/
├── app/                 # App shell & routing phases (landing → browse / AI)
├── assets/              # Static images used by Vite bundler
├── components/
│   ├── ai/              # AI Mode screen
│   ├── browse/          # Basic mode: navbar, search, watchlist
│   ├── landing/         # Marketing landing page sections
│   ├── movies/          # Movie cards, grid, trailer modal
│   └── shared/          # Cross-feature UI (background, motion, art)
├── context/             # React context providers
├── hooks/               # Reusable hooks
├── lib/                 # API clients & helpers (TMDB, Groq, storage)
├── pages/               # Top-level route views
├── styles/              # Global CSS
├── main.jsx             # Vite entry
public/                  # Static files copied as-is (SPA redirects, svgs)
```

## Where to start reading

| Goal | Files |
|------|--------|
| App flow | `src/app/App.jsx` |
| Browse / search | `src/pages/HomePage.jsx`, `src/components/browse/` |
| AI recommendations | `src/components/ai/AIMode.jsx`, `src/lib/groq.js` |
| TMDB API | `src/lib/tmdb.js` |
| Landing | `src/components/landing/PremiumLanding.jsx` |