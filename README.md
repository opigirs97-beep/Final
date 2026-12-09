# CreatorKit AI
1. `npm install`
2. `cp .env.example .env` and set `AI_PROVIDER` + `AI_API_KEY` (server-side only).
3. `npx vercel dev` (runs the site and `/api/generate` together). Without a key the tool pages show a setup notice.
4. Deploy to Vercel and add the same variables in Project Settings → Environment Variables.
5. Replace `yourdomain.com` in `public/sitemap.xml` and `robots.txt`, and the placeholder legal text in `src/pages/Static.tsx`.

Cloudflare Workers AI: set `AI_PROVIDER=cloudflare`, `AI_API_KEY` (an API token with Workers AI permission) and `CF_ACCOUNT_ID`.
