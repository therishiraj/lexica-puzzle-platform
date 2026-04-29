# 🔤 Lexica — Offline-First Daily Word Puzzle Platform

A production-grade, offline-first puzzle platform built with React, TypeScript, and Tailwind CSS.  
Inspired by the internship project at Bluestock — all three phases implemented.

---

## 🚀 Live Demo

Deploy to Vercel in one click:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/lexica-puzzle-platform)

---

## 🏗️ Architecture

### Phase 1 — Foundation & Infrastructure
- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **Auth**: Mock Google OAuth (swap `src/lib/auth.tsx` for real GIS SDK)
- **Backend**: Vercel serverless-ready (`vercel.json` configured)
- **Offline layer**: IndexedDB via `idb` — all progress stored client-side

### Phase 2 — Core Game Engine
- **Puzzle engine**: `src/lib/puzzleEngine.ts` — deterministic date-seeded word selection
- **Validation**: Wordle-style letter-by-letter result engine
- **Local persistence**: All results saved to IndexedDB before any backend call
- **Batched sync**: Queued writes sync every 5 puzzles (or on logout)
- **Lazy pre-cache**: Next 5 puzzle words pre-computed at startup

### Phase 3 — Heatmap System
- **GitHub-style grid**: 52 weeks × 7 days, fully client-driven
- **Source of truth**: IndexedDB `activity` store
- **Date mapping**: `dayjs` for deterministic, timezone-aware day indexing
- **Streak computation**: Client-side, independent of server state
- **Sync strategy**: Minimal-write batched upserts — scales to millions of users

---

## 📁 Project Structure

```
src/
├── components/
│   ├── game/         # GameBoard, GameTile, Keyboard, StatsPanel
│   ├── heatmap/      # Heatmap component (Phase 3)
│   └── layout/       # Header
├── hooks/
│   ├── useGame.ts    # Core game state machine
│   └── useHeatmap.ts # Heatmap + streak computation
├── lib/
│   ├── auth.tsx      # Auth context (mock + real OAuth stub)
│   ├── db.ts         # IndexedDB layer (idb)
│   └── puzzleEngine.ts # Deterministic puzzle generator
├── pages/
│   ├── GamePage.tsx
│   ├── HeatmapPage.tsx
│   ├── LoginPage.tsx
│   └── StatsPage.tsx
└── types/index.ts
```

---

## ⚡ Quick Start

```bash
# Install
npm install

# Dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 🔧 Configuration

### Real Google OAuth
Replace the mock in `src/lib/auth.tsx`:
```typescript
// TODO: Replace with real GIS
import { GoogleLogin } from '@react-oauth/google';
```

### Real Neon PostgreSQL
Update `src/lib/db.ts` — find `mockBackendSync()` and replace with:
```typescript
await fetch('/api/sync', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(items),
});
```

Add your Neon connection in `api/sync.ts` (Vercel Edge Function):
```typescript
import { neon } from '@neondatabase/serverless';
const sql = neon(process.env.DATABASE_URL!);
```

---

## 🚢 Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

Set environment variables in Vercel dashboard:
- `DATABASE_URL` — Neon PostgreSQL connection string
- `GOOGLE_CLIENT_ID` — Google OAuth client ID

---

## 📊 Performance Targets

| Metric | Target |
|--------|--------|
| Bundle size | < 150KB gzipped |
| TTI | < 2s on 4G |
| Lighthouse | > 90 all categories |
| Offline support | Full (IndexedDB) |

---

## 🧪 Testing

```bash
npm test
```

Uses Jest + React Testing Library. Key test areas:
- `puzzleEngine` — deterministic output
- `validateGuess` — correct/present/absent logic
- `computeStats` — streak calculation edge cases
- `GameBoard` — tile state rendering

---

## 📝 Engineering Standards

- TypeScript strict mode throughout
- ESLint + Prettier configured
- Input validation on all guess submissions
- Rate limiting ready (add to Vercel Edge middleware)
- Secure auth flows (no tokens in localStorage)

---

Built with ❤️ — Offline-first, offline-always.
