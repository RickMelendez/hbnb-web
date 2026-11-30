# HBnB Web

The web app for HBnB, a small rental-listing site inspired by Airbnb. Browse places in Puerto Rico, create an account, and leave reviews that are tied to your login. It's built with React, TypeScript, and Vite, and it talks to the [hbnb-api](https://github.com/RickMelendez/hbnb-api) REST backend.

**Live site:** [hbnb-web.vercel.app](https://hbnb-web.vercel.app). **API and Swagger:** [hbnb-api.onrender.com](https://hbnb-api.onrender.com).

![Landing page design](docs/designs/landing.png)

## What it does

- Lists every place with its city, nightly price, and description.
- Shows a place's host, rooms, guests, amenities, and reviews.
- Lets you register and log in. The API returns a token, which the app keeps in `localStorage` and sends with each review.
- Shows the API's own error message in each form, such as a host trying to review their own place.
- When the free-tier API is asleep, it says so after three seconds instead of showing a blank page.

## Structure

| Path | Responsibility |
|---|---|
| `src/api/` | Typed client for every endpoint the app uses, plus the response types |
| `src/auth/` | `AuthProvider` and `useAuth`: the token, the logged-in user, log in and log out |
| `src/pages/` | One component per route: home, place, login, register, not found |
| `src/components/` | Shared pieces: nav, place card, review form, auth layout, waking notice |
| `src/styles.css` | Design tokens as CSS variables, sampled from `docs/designs/` |

No UI kit, CSS framework, or state library: React, `react-router`, and `fetch` cover it.

## Run it locally

Start [hbnb-api](https://github.com/RickMelendez/hbnb-api) on port 5000 with `ALLOWED_ORIGINS=http://localhost:5173`, then:

```bash
cp .env.example .env
npm install
npm run dev        # http://localhost:5173
npm test
npm run typecheck
```

`.npmrc` sets `legacy-peer-deps`, because npm 11.3 crashes while resolving vitest 5's optional peers.

## Deploy

The site is on Vercel, connected to this GitHub repo, so every merge to `main` publishes automatically and every pull request gets a preview link.

- Set `VITE_API_URL` in the Vercel project's environment variables. The build fails without it, on purpose.
- `vercel.json` sends every path to `index.html`, so links like `/places/<id>` work when opened directly.
- Add the production URL to the API's `ALLOWED_ORIGINS`. Preview URLs aren't allowed by default, so previews can show pages but can't load data.

## Credits

HBnB began as a Holberton School team project. The designs were generated with Grok and built by Ricky Melendez.

Place photos come from [Unsplash](https://unsplash.com) under the [Unsplash License](https://unsplash.com/license) and load from Unsplash's image CDN. If a photo fails to load, the card falls back to its gradient.
