# BrainStorm 2026 - Track 3: BCI Calibration

🏆 **1st Place — $1,000 Prize**

A simple, engaging calibration interface for brain-computer interface training. Replaces boring calibration dots with fun, accessible activities that naturally capture cursor, click, and dwell data.

## 🚀 Live Demo

**[haptic-sigma.vercel.app](https://haptic-sigma.vercel.app)**

## 🎯 What It Is

Calibrating a BCI requires collecting training data from the user — typically by asking them to track or click moving dots. That's tedious and exhausting, especially for users with motor impairments.

We built engaging activities that collect the same signals (cursor movement, clicks, dwell) while feeling like games:

1. **🎯 Target Practice** — Click on targets (captures clicks)
2. **🫧 Bubble Pop** — Click or hover to pop bubbles (captures clicks + dwell)
3. **✨ Path Tracing** — Draw paths with the mouse (captures cursor movements)
4. **🧭 Edge Explorer** — Explore screen edges (captures range-of-motion)
5. **🎪 Precision Challenge** — Fine-motor precision tasks

## 🧠 Data Captured

- ✅ Cursor movements (Path Tracing, Edge Explorer)
- ✅ Click events (Target Practice, Bubble Pop, Precision Challenge)
- ✅ Dwell-to-click (Bubble Pop hover)

All session data is logged via `calibration_app/src/lib/dataLogger.ts` for downstream model training.

## ♿ Designed for Accessibility

- Large touch targets (60–100px)
- High contrast colors
- Clear instructions, no time pressure
- No rapid reflexes required
- Keyboard accessible (tab + enter)

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Deployment**: Vercel

## ⚡ Quick Start

```bash
cd calibration_app
npm install
npm run dev
```

Open [http://localhost:3001](http://localhost:3001)

## 📦 Deploy

```bash
cd calibration_app
vercel
```

## 📁 Project Structure

```
calibration_app/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Main calibration UI
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── TargetPractice.tsx
│   │   ├── BubblePop.tsx
│   │   ├── PathTracing.tsx
│   │   ├── EdgeExplorer.tsx
│   │   ├── PrecisionChallenge.tsx
│   │   └── MissEffect.tsx
│   └── lib/
│       ├── dataLogger.ts         # Session data capture
│       └── sounds.ts             # Audio feedback
├── package.json
└── tailwind.config.ts
```

## 🏆 Result

**1st place** in BrainStorm 2026 Track 3 — $1,000 prize.
