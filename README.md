# Umair Ahmad — Portfolio

A fast, responsive, dark editorial portfolio built with plain HTML, CSS and JavaScript.

- **Source** (readable): project root (`index.html`, `assets/css`, `assets/js`)
- **Production build** (minified/secure headers): `dist/` (generated)

## Files

```
index.html                 Markup and all content
assets/css/style.css       Design system and responsive styles
assets/js/main.js          Loader, cursor, reveals, tilt, counters, menu, copy-email
assets/img/                Portrait, project screenshots, OG image, favicon
assets/fonts/              Self-hosted WOFF2 fonts (latin subset)
assets/Umair-Ahmad-CV.pdf  Downloadable CV
build.mjs                  Production build (minifies HTML/CSS/JS into dist/)
_headers                   Netlify security + cache headers
netlify.toml               Netlify build config (builds and publishes dist/)
```

## Run locally

```bash
npm install
npm run build
npx serve dist
```

For quick source preview (without minification): open `index.html` directly or run `npx serve .`.

## Deploy (GitHub + Netlify)

1. Push this repo to GitHub.
2. In Netlify: **Add new site → Import an existing project** → select the GitHub repo.
3. Netlify will read `netlify.toml` automatically:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Deploy. Every push to `main` will auto-deploy.

## After deploying

- Update `og:image` in `index.html` to the full live URL (e.g. `https://your-site.netlify.app/assets/img/og-cover.jpg`) so link previews work.
- Optional: add a custom domain in Netlify Domain management.

## Notes on "source code security"

Browsers must download HTML/CSS/JS to render a site, so frontend code cannot be made fully invisible. This project **does** protect it in practical ways:
- Production build minifies HTML/CSS/JS (`dist/`).
- Security headers are set via `_headers` (CSP, HSTS, X-Content-Type-Options, frame protection, etc.).
- No secrets/API keys are stored in frontend code.

## Credits

Designed and built for Umair Ahmad. Self-hosted fonts: Bricolage Grotesque, Instrument Serif, Manrope and JetBrains Mono (SIL Open Font License).
