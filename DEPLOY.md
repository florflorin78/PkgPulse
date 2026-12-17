# Putting PkgPulse online (for free)

The site has 3 parts, and each one goes to a different free service:

| Part | Where | Why |
|------|-------|-----|
| Website (`frontend`, static files) | Cloudflare Pages, Netlify or Vercel | free and it does not sleep |
| API (`backend`, Node.js) | Render (free web service) | runs Node.js without a card |
| Database | TiDB Cloud Starter | free MySQL compatible database, 5 GiB, no card |

The free plans change often. Check the prices on the sites before you start
(last checked: December 2026).

**Know the limits**
- Render puts a free API to sleep after 15 minutes without visitors. The first
  request after that takes about a minute. The site shows a message about this.
  Render says itself that the free plan is not for serious production use.
- Aiven and PlanetScale do not have free MySQL anymore, so they are not in the table.
- TiDB is compatible with MySQL, but it is not MySQL. `schema.sql` is not tested
  on it yet, so test it before you tell anybody that the site is online.

## 1. The database (TiDB Cloud)
1. Make an account on tidbcloud.com and create a **Starter** cluster.
2. Press **Connect** and copy the host, the port, the user and the password.
3. Open the SQL editor of TiDB (or DataGrip) and run `database/schema.sql`.
   If the editor does not like the first lines (`CREATE DATABASE` and `USE`),
   create the database from the page of the cluster and delete only these lines.
4. Do not run `schema.sql` again later, it starts with `DROP TABLE` and deletes
   everything, accounts included.

## 2. The API (Render)
1. Push the project to GitHub (you did already).
2. On render.com: **New > Web Service**, choose the repository.
3. Settings:
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Instance type: **Free**
4. Environment variables (the same names as in `backend/.env.example`):

   | Name | Value |
   |------|-------|
   | `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | from TiDB |
   | `DB_SSL` | `true` |
   | `TRUST_PROXY` | `true` |
   | `NODE_ENV` | `production` |
   | `JWT_SECRET` | a new long random text (see `.env.example`) |
   | `CORS_ORIGIN` | the address of your site, for example `https://pkgpulse.pages.dev` (no `/` at the end) |

   Do not set `PORT`. Render gives it by itself and the server reads it.
   With `NODE_ENV=production` the server refuses to start with the example
   `JWT_SECRET` from GitHub.
5. In **Settings > Health Check Path** write `/health`.
6. After the deploy, open `https://your-api.onrender.com/health`. It must show
   `{"status":"ok"}`. If it shows "database down", the DB variables are wrong.
   The API starts even when the database does not answer, so look in the
   **Logs** tab of Render for the line `Cannot connect to the database`.
   While the database is down, the API answers with 503 and a short message.

## 3. The website (Cloudflare Pages)
1. On dash.cloudflare.com: **Workers & Pages > Create > Pages > Connect to Git**.
2. Settings:
   - Root directory: `frontend`
   - Build command: `npm run build`
   - Build output directory: `dist`
3. Environment variable: `VITE_API_URL` = the address of the API from step 2
   (without `/` at the end).
4. The file `frontend/public/_redirects` is already there. It makes the links like
   `/distros/mint` work after a refresh. Netlify uses the same file.
5. Go back to Render and put the final address of the site in `CORS_ORIGIN`.

## 4. Before you tell anybody
- [ ] `frontend/src/data/siteConfig.js`: your real email, the site address and the
      donation links. An empty link hides the button.
- [ ] `frontend/public/robots.txt` and `sitemap.xml`: replace `pkgpulse.example.com`
      with the real address.
- [ ] Read the Terms and the Privacy Policy again. They are written in simple words
      and they are a starting point, not legal advice. Check them with somebody who
      knows the law, especially because the site collects emails.
- [ ] The two demo accounts (`ana@`, `bogdan@`, password `parola123`) are public.
      That is fine for a demo, but do not put real data there.
- [ ] Make a new `JWT_SECRET` for the online server. Never use the one from GitHub.
- [ ] Open the site on your phone and on another browser.

## 5. Donations
1. Make a free page on **Ko-fi** (a one-time tip has no fee from Ko-fi on the free
   plan; the payment company still takes its own small fee) or use **GitHub
   Sponsors** or **PayPal.me**.
2. Copy the address of your page in `DONATE_LINKS` from `siteConfig.js`.
3. The money you receive can count as income in Romania. Ask an accountant about
   taxes before the amounts become bigger.

## 6. Ads (Google AdSense)
The ads are off until you fill in the ids. With empty ids there are no ads and
no cookie banner.
1. The site must be online, on its final address, with real content and the
   Privacy page. Then make an account on **adsense.google.com** and add the site.
2. AdSense gives you a line for `ads.txt`. Put it in `frontend/public/ads.txt`
   (it must be reachable at `https://your-site/ads.txt`) and deploy again.
3. Wait for the approval. It can take from a few days to a few weeks.
4. After the approval, in AdSense make one **display ad unit** for every place in
   `AD_SLOTS` (home, distros, learn, guide, distro).
5. In `frontend/src/data/siteConfig.js`:
   - `ADSENSE_CLIENT` = your publisher id, like `"ca-pub-1234567890123456"`
   - `AD_SLOTS` = the id of each ad unit (the number from `data-ad-slot`)
   Then push, and Cloudflare Pages builds the site again.
6. **Consent in the EU.** For visitors from the EU, the UK and Switzerland, Google
   requires a consent tool certified by Google (a CMP), not only our own banner.
   The free one is in AdSense: **Privacy & messaging > European regulations**.
   Create the message there and publish it, then set `GOOGLE_CONSENT_TOOL = true`
   in `siteConfig.js`. Our own banner is hidden and Google asks the visitors, so
   nobody gets two questions. Leave it `false` only while you do not use the
   Google message: then our banner asks first and no ad loads before "Accept".
7. The Privacy Policy already says that Google can show ads and use cookies after
   consent. Read it again when ads go live.
8. Never click your own ads and do not ask other people to click them.
   AdSense closes accounts for this.

## 7. Domain (optional)
Free addresses like `pkgpulse.pages.dev` work. A real domain costs a few euros a
year. Cloudflare Pages and Render can both use it (Custom domains in their settings).
