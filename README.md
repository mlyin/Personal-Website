# matthewlandonyin.com

Personal portfolio for Matthew Yin, built with Vite, React, and TypeScript and deployed to Cloudflare Workers Static Assets at [https://matthewlandonyin.com](https://matthewlandonyin.com).

## Local Development

```bash
npm install
npm run dev
```

## Build & Deploy

```bash
npm run build
npx wrangler deploy
```

- Project data lives in [`src/data/portfolio.ts`](src/data/portfolio.ts).
- Cover artwork lives in [`public/images/`](public/images/).
- Cloudflare Worker routing and headers are configured in [`worker.js`](worker.js) and [`wrangler.jsonc`](wrangler.jsonc).
