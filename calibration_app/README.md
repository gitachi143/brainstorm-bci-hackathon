# BCI Calibration App - Track 3

A simple, engaging calibration interface for brain-computer interface training.

## Features

### Three Simple Activities

1. **🎯 Target Practice** - Click on targets (captures clicks)
2. **🫧 Bubble Pop** - Click or hover to pop bubbles (captures clicks + dwell)
3. **✨ Path Tracing** - Draw paths with mouse (captures cursor movements)

### Design Principles

- **Simple & Clear** - Easy to understand, no confusion
- **Engaging** - Fun activities instead of boring dots
- **Accessible** - Large targets, clear feedback, no fast reflexes needed
- **Progress Tracking** - Visual progress bar and completion feedback

## Quick Start

```bash
cd calibration_app
npm install
npm run dev
```

Open http://localhost:3001 (runs on port 3001 to avoid conflict with Track 2 app)

## Data Captured

- ✅ **Cursor movements** - Path Tracing activity
- ✅ **Click events** - Target Practice & Bubble Pop
- ✅ **Dwell to click** - Bubble Pop (hover to pop)

## Accessibility

- Large touch targets (60-100px)
- High contrast colors
- Clear instructions
- No time pressure
- No rapid movements needed
- Keyboard accessible (tab + enter)

## Tech Stack

- Next.js 14
- TypeScript
- Tailwind CSS
- Framer Motion

## Deploy to Vercel

```bash
vercel
```

Done!
