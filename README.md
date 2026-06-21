# Minu's Magic Glasses — Final Beta

An educational browser game where kids help Minu the alien calibrate her magic glasses across five computer-vision themed levels.

## Play locally

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3001](http://localhost:3001).

## Deploy on Vercel

1. Import this repository in Vercel.
2. **Enable Git LFS** in Project Settings → Git → Git Large File Storage.
3. Use the default settings (Vercel reads `vercel.json`):
   - **Install:** `git lfs pull || true; pnpm install --frozen-lockfile`
   - **Build:** `pnpm run vercel-build`
   - **Node.js:** 22.x

The build verifies that `public/Intro.mp4` is a real file (not an LFS pointer).

## Game flow

- **Home** → intro video → planet map
- **Level 1** unlocked by default; each level unlocks after the previous is completed
- **Credits** screen after all five levels are finished
- Progress is saved in the browser (`localStorage`)

## Stack

- Next.js 16 (App Router)
- React 19
- Tailwind CSS 4
- pnpm 11

## Assets

All gameplay audio and images live under `public/`. Level 1 source specs are in `level1_assets/`.