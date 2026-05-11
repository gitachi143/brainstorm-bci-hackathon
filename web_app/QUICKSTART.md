# Quick Start Guide

Get the Neural Compass web app running in 5 minutes!

## Step 1: Install Dependencies

```bash
cd web_app
npm install
```

Or using bun (faster):
```bash
cd web_app
bun install
```

## Step 2: Start Development Server

```bash
npm run dev
```

Or with bun:
```bash
bun dev
```

## Step 3: Start Neural Data Stream

In a **separate terminal**, run the data stream server:

```bash
# Navigate back to project root
cd ..

# Start the data stream (make sure you've downloaded data first)
uv run brainstorm-stream --from-file data/hard/
```

If you haven't downloaded data yet:
```bash
uv run python -m scripts.download hard
```

## Step 4: Open the App

Open your browser to [http://localhost:3000](http://localhost:3000)

You should see the landing page! 🎉

## Step 5: Choose Your Experience

Click on one of the three visualization modes:
- **Gamer Mode** - Competitive interface with scores
- **Tech Pro** - Advanced technical controls
- **Simple Mode** - Clean, minimalist design

## Testing the Connection

1. The app should auto-connect to `ws://localhost:8765`
2. You should see neural activity visualization
3. If not connecting:
   - Check that the data stream is running (Step 3)
   - Verify the WebSocket URL in settings
   - Check your firewall settings

## Common Issues

### Port Already in Use

If port 3000 is taken:
```bash
PORT=3001 npm run dev
```

### Dependencies Won't Install

Try:
```bash
rm -rf node_modules package-lock.json
npm install
```

Or use bun:
```bash
rm -rf node_modules
bun install
```

### WebSocket Won't Connect

1. Ensure data stream is running:
   ```bash
   uv run brainstorm-stream --from-file data/hard/
   ```

2. Check the terminal for errors

3. Try reconnecting from the app's settings

## Next Steps

### Customize the App

Edit files in `src/app/` to customize:
- `page.tsx` - Landing page
- `visualize/gamer/page.tsx` - Gamer mode
- `visualize/tech/page.tsx` - Tech pro mode
- `visualize/simple/page.tsx` - Simple mode

### Deploy to Vercel

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.

Quick version:
```bash
npm install -g vercel
vercel
```

### Change WebSocket URL

Edit in the visualization pages or create `.env.local`:
```bash
NEXT_PUBLIC_WS_URL=ws://your-server:8765
```

## Development Tips

### Hot Reload

The app automatically reloads when you edit code. No need to restart!

### Chrome DevTools

Press `F12` to see:
- Console logs
- Network traffic (WebSocket messages)
- Performance metrics

### Testing Different Modes

Keep the app open and just navigate between:
- http://localhost:3000 (Landing)
- http://localhost:3000/visualize/gamer
- http://localhost:3000/visualize/tech
- http://localhost:3000/visualize/simple

## Production Build

Test the production build locally:

```bash
npm run build
npm start
```

The production build is optimized and faster.

## Need Help?

- Check [README.md](./README.md) for full documentation
- See [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment guides
- Open an issue on GitHub

## Keyboard Shortcuts

### During Live Evaluation

When connected to the live server, use arrow keys to control array position:
- `↑` - Move up
- `↓` - Move down
- `←` - Move left
- `→` - Move right

Run the control client in a separate terminal:
```bash
uv run brainstorm-control --host <server-ip> --port 8765
```

## Architecture Overview

```
┌─────────────────┐           ┌─────────────────┐
│  Data Stream    │  WebSocket│   Web App       │
│  (Python)       │◄──────────│   (Next.js)     │
│  Port 8765      │           │   Port 3000     │
└─────────────────┘           └─────────────────┘
```

The web app connects to the data stream via WebSocket and renders the neural activity in real-time.

## Performance Metrics

Target metrics:
- **Rendering**: 30 FPS
- **Latency**: <50ms end-to-end
- **WebSocket**: ~2 MB/s bandwidth

Monitor in the app (each mode shows FPS counter).

## Success!

If you see neural activity animating on screen, you're all set! 🎉

The app is processing 1024 channels at 500Hz in real-time. Pretty cool, right?

Now explore the different visualization modes and see which one you like best!
