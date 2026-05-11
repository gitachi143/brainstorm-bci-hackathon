# Deployment Guide

## Vercel Deployment (Recommended)

Vercel is the easiest way to deploy this Next.js application.

### Method 1: Vercel Dashboard (Easiest)

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Add neural compass web app"
   git push origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com/new](https://vercel.com/new)
   - Click "Import Git Repository"
   - Select your repository
   - **Important**: Set "Root Directory" to `web_app`
   - Click "Deploy"

3. **Configure Environment (if needed)**
   - Go to Project Settings → Environment Variables
   - Add `NEXT_PUBLIC_WS_URL` if you need a custom WebSocket URL

4. **Done!**
   - Vercel will give you a URL like `https://your-app.vercel.app`
   - Auto-deploys on every git push

### Method 2: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Navigate to web_app
cd web_app

# Login
vercel login

# Deploy
vercel

# For production
vercel --prod
```

### Method 3: GitHub Integration

1. Connect repository to Vercel via [vercel.com/dashboard](https://vercel.com/dashboard)
2. Set root directory to `web_app`
3. Automatic deployment on push

## Alternative Deployment Options

### Netlify

1. Install Netlify CLI:
   ```bash
   npm install -g netlify-cli
   ```

2. Build and deploy:
   ```bash
   cd web_app
   npm run build
   netlify deploy --prod --dir=.next
   ```

3. Or use Netlify dashboard and connect GitHub repo

### Docker

Create `Dockerfile` in `web_app/`:

```dockerfile
FROM node:18-alpine AS base

# Install dependencies
FROM base AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# Build
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Production
FROM base AS runner
WORKDIR /app
ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

Build and run:
```bash
docker build -t neural-compass .
docker run -p 3000:3000 neural-compass
```

### AWS Amplify

1. Push code to GitHub
2. Go to [AWS Amplify Console](https://console.aws.amazon.com/amplify/)
3. Click "New app" → "Host web app"
4. Connect GitHub repository
5. Set build settings:
   - Build command: `cd web_app && npm run build`
   - Base directory: `web_app`
   - Output directory: `.next`
6. Deploy

### Self-Hosted (Node.js)

```bash
cd web_app
npm install
npm run build

# Run with PM2
npm install -g pm2
pm2 start npm --name "neural-compass" -- start

# Or run directly
npm start
```

### Static Export (Not Recommended)

Note: WebSocket functionality requires a server, so static export is limited.

If you must:

```javascript
// next.config.js
module.exports = {
  output: 'export',
  // ... other config
}
```

```bash
npm run build
# Output in /out directory
```

## Configuration

### Environment Variables

Set these in your deployment platform:

```bash
NEXT_PUBLIC_WS_URL=ws://your-server:8765
```

### Custom Domain

#### Vercel
1. Go to Project Settings → Domains
2. Add your domain
3. Configure DNS records

#### Netlify
1. Go to Site Settings → Domain Management
2. Add custom domain
3. Configure DNS

## Performance Optimization

### Vercel Edge Functions

For WebSocket proxying (optional):

```javascript
// web_app/app/api/stream/route.ts
export const config = {
  runtime: 'edge',
}

export async function GET(request: Request) {
  // Proxy WebSocket connection
}
```

### CDN Configuration

Ensure static assets are cached:

```javascript
// next.config.js
module.exports = {
  async headers() {
    return [
      {
        source: '/:all*(svg|jpg|png)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ]
  },
}
```

## Monitoring

### Vercel Analytics

Add to `package.json`:
```json
{
  "dependencies": {
    "@vercel/analytics": "^1.0.0"
  }
}
```

Add to `layout.tsx`:
```typescript
import { Analytics } from '@vercel/analytics/react'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
```

## Troubleshooting

### Build Failures

1. Check Node.js version (must be 18+)
2. Clear `.next` directory:
   ```bash
   rm -rf .next
   npm run build
   ```

3. Verify all dependencies are in `package.json`

### WebSocket Connection Issues

1. Ensure WebSocket URL is correct
2. Check CORS configuration on server
3. Use `wss://` (secure) for HTTPS sites

### Performance Issues

1. Enable Next.js optimizations:
   ```javascript
   // next.config.js
   module.exports = {
     swcMinify: true,
     compiler: {
       removeConsole: process.env.NODE_ENV === 'production',
     },
   }
   ```

2. Use Image Optimization:
   ```tsx
   import Image from 'next/image'
   ```

3. Lazy load components:
   ```tsx
   const Component = dynamic(() => import('./Component'), {
     loading: () => <p>Loading...</p>,
   })
   ```

## Security

### Environment Variables

Never commit sensitive data. Use environment variables:

```bash
# .env.local (gitignored)
NEXT_PUBLIC_WS_URL=ws://your-secure-server:8765
```

### HTTPS/WSS

Always use secure connections in production:
- `https://` for the website
- `wss://` for WebSocket

### Content Security Policy

Add to `next.config.js`:

```javascript
module.exports = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; connect-src 'self' ws: wss:;"
          },
        ],
      },
    ]
  },
}
```

## Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Configure custom domain
- [ ] Set up SSL certificate
- [ ] Configure environment variables
- [ ] Test WebSocket connection
- [ ] Enable caching
- [ ] Set up monitoring
- [ ] Test on multiple devices
- [ ] Check accessibility
- [ ] Optimize images
- [ ] Enable compression

## Support

For deployment issues:
- Vercel: [vercel.com/docs](https://vercel.com/docs)
- Next.js: [nextjs.org/docs](https://nextjs.org/docs)
- This project: Open an issue on GitHub
