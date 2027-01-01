# Finlytics – MERN Finance Tracker (Vercel-ready)

**M**ongoDB · **E**xpress · **R**eact · **N**ode, written in JavaScript, HTML and CSS. Users register and log in (JWT); every user gets private transactions and budgets stored in MongoDB.

One project, one `npm install`. Locally Express runs as a normal server; on Vercel the same Express app runs as a serverless function (`api/index.js`) next to the static React build.

```
src/        React app (pages, components, store, SVG charts, CSS)
server/     Express app, Mongoose models, routes, auth middleware
api/        Vercel serverless entry (wraps the Express app)
index.html  Vite entry
vercel.json routes /api/* to the function
```

## 1. Free MongoDB database (Atlas)
1. Sign up at https://www.mongodb.com/atlas and create a free **M0** cluster.
2. **Database Access** → add a user (username + password).
3. **Network Access** → add `0.0.0.0/0` (required for Vercel, whose IPs change).
4. **Connect → Drivers** → copy the connection string, insert your password, and add `/finlytics` before the `?`.

## 2. Run locally
```bash
npm install
cp .env.example .env     # Windows PowerShell: copy .env.example .env
# edit .env: paste MONGODB_URI and set JWT_SECRET to a long random string
npm run dev
```
Open **http://localhost:5173**, register, then click **Load demo data** in the sidebar.

## 3. Deploy on Vercel
1. Push this folder to a GitHub repo (`.env` is git-ignored).
2. At https://vercel.com/new import the repo. Vercel detects Vite automatically; keep the defaults.
3. Before deploying, open **Environment Variables** and add `MONGODB_URI` and `JWT_SECRET`.
4. Click **Deploy**. Done: the site and the API live on the same domain.

Or with the CLI: `npm i -g vercel`, then `vercel`, and add the variables with `vercel env add`.

## Features
Dashboard with SVG donut and bar charts · add/edit/delete transactions · search, filter, sort · CSV export · per-category budgets with warnings · light/dark theme · responsive layout.

## API
| Method | Route | Purpose |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | returns a JWT |
| GET | /api/auth/me | current user and budgets |
| GET, POST | /api/transactions | list, create |
| PUT, DELETE | /api/transactions/:id | update, delete |
| POST | /api/transactions/bulk | insert many |
| PUT | /api/budgets | set a category limit |
| GET | /api/health | server check |

## Troubleshooting
- **"Server error (is MongoDB reachable?)"**: wrong `MONGODB_URI`, wrong password, or Atlas Network Access missing `0.0.0.0/0`.
- **API works locally but not on Vercel**: add the environment variables in the Vercel dashboard, then redeploy.
- **Special characters in your DB password** must be URL-encoded (`@` becomes `%40`).

## Live demo
Add your Vercel link here after deploying: `https://YOUR-APP.vercel.app`
