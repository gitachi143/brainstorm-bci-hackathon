# Neural Compass - BrainStorm 2026 Track 2

A beautiful, modern web application for real-time neural array placement guidance with multiple visualization modes tailored to different user personas.

## 🎨 Features

- **Beautiful Landing Page** - Apple-inspired design with smooth animations
- **Three Visualization Modes:**
  - **Gamer Mode** - Competitive interface with scores, leaderboards, and power-ups
  - **Tech Pro Mode** - Advanced signal processing with full technical control
  - **Simple Mode** - Clean, minimalist view focused on essential guidance
- **Real-time Processing** - Handles 1024 channels at 500Hz with <50ms latency
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Vercel-Ready** - Optimized for Vercel deployment

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ or Bun
- A running neural data stream (see main project README)

### Installation

```bash
cd web_app
npm install
# or
bun install
```

### Development

```bash
npm run dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) to view the landing page.

### Production Build

```bash
npm run build
npm start
# or
bun run build
bun start
```

## 📦 Deployment to Vercel

### Option 1: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd web_app
vercel
```

### Option 2: Vercel Dashboard

1. Go to [vercel.com](https://vercel.com)
2. Import your GitHub repository
3. Set the root directory to `web_app`
4. Deploy!

### Option 3: GitHub Integration

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Vercel will automatically deploy on every push

## 🎮 Visualization Modes

### Gamer Mode (`/visualize/gamer`)

Perfect for users who want a competitive, engaging experience:
- Real-time score tracking
- Leaderboard system
- FPS counter
- Power-ups and achievements
- Cyberpunk aesthetic
- Green crosshair targeting

### Tech Pro Mode (`/visualize/tech`)

For technical users who need full control:
- Raw channel data access
- Configurable color scales
- Real-time statistics (min, max, mean, std dev)
- Grid coordinates
- Signal processing pipeline info
- Monospace terminal aesthetic

### Simple Mode (`/visualize/simple`)

Clean, intuitive interface for quick use:
- Percentage-based hotspot strength
- Directional arrow guidance
- Checkmark when centered
- Minimal UI clutter
- Apple-inspired clean design
- Easy settings access

## 🔧 Configuration

### WebSocket Connection

By default, the app connects to `ws://localhost:8765`. To change this:

1. Use the connection settings in each visualization mode
2. Or set the default in the component:

```typescript
const [serverUrl, setServerUrl] = useState('ws://your-server:8765')
```

### Signal Processing

The app uses:
- High-gamma power estimation (squared values)
- Gaussian spatial smoothing (σ=1.5)
- Temporal averaging at 30 FPS
- 32×32 grid reshaping

Customize in `src/lib/neuralData.ts`

## 📁 Project Structure

```
web_app/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Landing page
│   │   ├── visualize/
│   │   │   ├── gamer/page.tsx    # Gamer mode
│   │   │   ├── tech/page.tsx     # Tech pro mode
│   │   │   └── simple/page.tsx   # Simple mode
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── hooks/
│   │   └── useNeuralStream.ts    # WebSocket hook
│   └── lib/
│       └── neuralData.ts         # Signal processing
├── public/
├── package.json
├── tailwind.config.ts
└── next.config.js
```

## 🎨 Design Philosophy

### Apple-Inspired Aesthetic

- Clean, minimalist interfaces
- Smooth animations with Framer Motion
- High contrast for readability
- Generous white space
- Typography-focused design
- Glass morphism effects
- Subtle gradients

### Color Palette

- **Dark Mode**: `#0a0a0f` (neural-dark)
- **Accent Purple**: `#7b68ee` (neural-purple)
- **Accent Blue**: `#4a9eff` (neural-blue)
- **Accent Pink**: `#ff6b9d` (neural-pink)
- **Success Green**: `#10b981`
- **Warning Yellow**: `#fbbf24`

## 🔌 WebSocket Protocol

The app expects messages in the format specified in the main project documentation:

### Init Message
```json
{
  "type": "init",
  "channels_coords": [[1,1], [1,2], ...],
  "grid_size": 32,
  "fs": 500.0,
  "batch_size": 10
}
```

### Sample Batch
```json
{
  "type": "sample_batch",
  "neural_data": [[...], [...], ...],
  "start_time_s": 1.234,
  "sample_count": 10,
  "fs": 500.0
}
```

## 🎯 Performance

- **Target FPS**: 30 FPS rendering
- **Processing Latency**: <20ms
- **WebSocket Bandwidth**: ~2 MB/s
- **Optimizations**:
  - Batch processing
  - Frame rate limiting
  - Efficient canvas rendering
  - Memoized calculations

## 🛠️ Technologies

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **WebSocket**: Native Web API
- **Canvas**: HTML5 Canvas 2D

## 📱 Responsive Design

The app is fully responsive and works on:
- Desktop (1920×1080 and above)
- Laptop (1440×900)
- Tablet (768×1024)
- Mobile (375×667 and above)

## 🐛 Troubleshooting

### WebSocket Connection Issues

1. Ensure the data stream server is running:
   ```bash
   uv run brainstorm-stream --from-file data/hard/
   ```

2. Check the server URL in settings

3. Verify firewall settings

### Performance Issues

1. Lower the target FPS in `src/lib/neuralData.ts`
2. Reduce spatial smoothing sigma
3. Disable animations in accessibility settings

### Deployment Issues

1. Ensure `web_app` is set as the root directory in Vercel
2. Check that all dependencies are listed in `package.json`
3. Verify Node.js version is 18+

## 📄 License

Part of the BrainStorm 2026 Challenge - Track 2

## 🙏 Acknowledgments

- Built for Precision Neuroscience Layer7 BCI system
- Inspired by Apple's design language
- Uses the Magma colormap for scientific visualization
