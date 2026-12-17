# Extra: polish for hosting (AI log)

## Tools
- Claude

## Key requests

### 1. Pages that a real site needs
- Asked: what else is needed to put the site online, and a place for donations.
- Got: Terms and Conditions, Privacy Policy and a Donate page, a footer with links, a home page for visitors, a description and a preview image for shared links, `robots.txt` and `sitemap.xml`.
- Changed or rejected: the donation links are empty in `siteConfig.js` and the buttons stay hidden until I put my real pages there. The legal texts are a starting point written in simple words, I have to read them and put my real email.

### 2. Scrolling animation
- Asked: a "video" that plays when you scroll.
- Got: `ScrollStory.jsx`. The scroll position (0 to 1) decides which lines of a fake terminal are shown, and the commands are typed letter by letter. I did not use a real video file, because it is heavy and it cannot show my own data.
- Changed or rejected: with `prefers-reduced-motion` the whole story is shown at once, without sticky scrolling.

### 3. Free hosting
- Asked: where the site can run for free, forever.
- Got: static files on Cloudflare Pages (or Netlify), the API on Render, the database on TiDB Cloud. Aiven and PlanetScale do not have a free MySQL anymore.
- Changed or rejected: Render puts the free server to sleep, so I added a message that explains the wait. I wrote in `DEPLOY.md` that `schema.sql` is not tested on TiDB yet.

### 4. Delete account and download data
- Asked: what the privacy law needs.
- Got: `GET /auth/me/export` and `DELETE /auth/me`, with a new "My data" part on the profile page.
- Changed or rejected: the delete asks for the password again, and the demo accounts are protected, because everybody uses them.

## What I learned / what did not work
- React Router changes the page in a transition, so `logout()` and `navigate("/")` in the same function sent me to `/login`. After deleting the account I reload the whole page instead.
- `position: sticky` inside a tall box is enough for the scrolling story, without a library.
- Free hosting always has a catch (sleep, limits), it is better to know it before the site goes online.

## Second round: a site that looks finished

### 5. Mascots that mean something
- Asked: a different character for every distro, like a caricature of what the distro is.
- Got: 22 small SVG drawings in `Mascot.jsx`, each with its own small animation (the Arch one says "btw", the Debian wizard has a beard that moves, the Pop!_OS rocket has a flame).
- Changed or rejected: the small mascots in lists use `still`, so a page with 20 of them does not move everywhere.

### 6. Videos and pictures everywhere
- Asked: real pictures and videos, not empty boxes.
- Got: the screenshots saved in `public/img/distros` and five short videos recorded from my own site with Playwright (a fake cursor shows the clicks), made small with ffmpeg (all of them together are under 1 MB).
- Changed or rejected: a video plays only while it is on the screen, and not at all with `prefers-reduced-motion`.

### 7. Ads
- Asked: a way to earn some money with ads.
- Got: `AdSlot.jsx`, a cookie banner and `consent.js`. Nothing is loaded before the visitor says yes.
- Changed or rejected: in the EU Google wants its own consent tool, so there is `GOOGLE_CONSENT_TOOL` in `siteConfig.js` to hide my banner when Google's is used. Donate is only in the footer now.

### 8. Many helpers at once
- Asked: more AI helpers in parallel, each on its own pages (distros, the public pages, the logged in pages, the server security).
- Got: a better distros page, and a security review of the server: login answers take the same time for a wrong email and a wrong password, the `install` field cannot contain shell commands, limits for new accounts and packages, a clean 503 when the database is down.
- Changed or rejected: I read every change and kept only simple code that I can explain.
