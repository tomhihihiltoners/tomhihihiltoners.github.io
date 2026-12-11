# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Landing page (`/`)

The domain root is a standalone, dependency-free landing page: the name, Telegram link
and a link to the photography exhibition. Its source is `landing/index.html`; the build
copies it verbatim to `dist/index.html`. It is not processed by Vite, so it can be opened
locally as-is.

All content and background settings live in one clearly marked block near the bottom of
`landing/index.html`:

| Variable | Purpose |
| --- | --- |
| `NAME` | Displayed name and document title |
| `TELEGRAM_URL` | Destination of the Telegram link |
| `BACKGROUND_URL` | Direct image URL used as a full-screen cover background; leave empty for a solid dark background |

The React portfolio now lives at `/portfolio` (the build generates
`dist/portfolio/index.html`); its routes and links are prefixed with that basename. The
architecture is described under [Deployment](#deployment).

## Photography exhibition subdomain

The Next.js exhibition application lives in `exhibition/` and is deployed separately
from GitHub Pages. Configure a Vercel project connected to this repository with
**Root Directory** set to `exhibition`. Vercel builds and serves the Next.js routes and
API; the GitHub Pages workflow continues to build the Vite website from the repository
root.

Add `exhibition.dmitriicreativit.space` as a custom domain to the Vercel project and
create the DNS record Vercel specifies for that subdomain. Leave the existing apex
domain records for GitHub Pages unchanged. The landing-page link is already set to this
subdomain.

In the Vercel project settings, add the variables listed in `exhibition/.env.example`.
Run `exhibition/supabase/schema.sql` in the Supabase SQL Editor, create the administrator
account, configure the Telegram bot and set `NEXT_PUBLIC_SITE_URL` to
`https://exhibition.dmitriicreativit.space`. Never put Supabase Service Role or Telegram
bot credentials in `NEXT_PUBLIC_*` variables.

## iPad dashboard (`/pageforipad`)

A lightweight, iPad-first dashboard: a large clock, a Google Calendar month view with
upcoming events, and an Open-Meteo weather card. It reuses the site's design tokens and
fonts; the page lives in `src/pages/IpadDashboardPage.jsx`, panels in
`src/components/dashboard/`, styles in `src/styles/ipad-dashboard.css`.

### Credentials

| Integration | What it needs | Where it lives |
| --- | --- | --- |
| Google Calendar | OAuth **client ID** (public identifier, not a secret) | `VITE_GOOGLE_CLIENT_ID`, or the fallback in `src/lib/dashboardConfig.js` |
| Open-Meteo | Nothing — the free API is keyless | optional `VITE_OPEN_METEO_APIKEY` (git-ignored) for a paid plan |

No client secret, API key or private token is ever shipped to the browser. Google
Calendar uses the Google Identity Services token flow with the read-only scope
`calendar.readonly`; the access token stays in `sessionStorage` for the tab session only.
Open-Meteo is a public, CORS-enabled API called directly from the page.

If you hold a **commercial** Open-Meteo subscription, set `VITE_OPEN_METEO_APIKEY` in a
git-ignored `.env.local`; the client then targets `customer-api.open-meteo.com`. That key
is compiled into the public bundle, so treat it as a quota-limited identifier, not a
secret, or move the request behind a proxy before enabling it.

### Google project setup

1. Enable **Google Calendar API** in the [Google Cloud console](https://console.cloud.google.com/apis/library/calendar-json.googleapis.com).
2. Create an **OAuth client ID** of type *Web application* under *APIs & Services → Credentials*.
3. Add the authorised JavaScript origins that serve the page:
   `https://dmitriicreativit.space` (the live custom domain — required),
   `https://tomhihihiltoners.github.io` and `http://localhost:5173`.
   Under *Authorised domains*, add `dmitriicreativit.space` and
   `tomhihihiltoners.github.io`.
4. Put the client ID in `.env.local` as `VITE_GOOGLE_CLIENT_ID=...`, or rely on the
   fallback already in `src/lib/dashboardConfig.js`.
5. On the **OAuth consent screen**, add the Google account you sign in with as a test user
   while the app is in *Testing* mode.

`.env.example` documents every variable; `.env*` files are git-ignored.

### Local run

```bash
npm install
npm run dev   # http://localhost:5173/pageforipad
```

### Deployment

`.github/workflows/deploy.yml` builds the project and publishes `dist/` with GitHub Pages.
The build mirrors the React `index.html` to `portfolio/index.html`, `pageforipad/index.html`
and `nika/index.html`, and to `404.html`, so deep links resolve on GitHub Pages, which
serves static files only. Afterwards `landing/index.html` is copied over the root
`dist/index.html`, making the minimal landing page the domain root. `public/CNAME` pins
the custom domain `dmitriicreativit.space`, which is where the site is publicly served
(`https://tomhihihiltoners.github.io` redirects to it).

### Location

The dashboard always shows **Chelyabinsk, Russia** (`55.1644, 61.4368`), fixed in
`src/lib/dashboardConfig.js`. It never requests browser geolocation and the city is not
user-selectable, so the widget cannot silently drift to another location.

### Layout

Tuned for landscape iPad: the weather panel is the primary surface, filling the full
height of the wide right column, while the clock (a compact single row) and the calendar
stack down a narrow left rail. Portrait and narrow screens collapse to one column with
the order clock → weather → calendar, and the 7-day forecast becomes a swipeable strip
below 620px.
