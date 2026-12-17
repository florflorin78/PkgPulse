# PkgPulse
A friendly website for people who want to try Linux. You pick a distribution,
choose the packages you need (each one explains why you need it), design how
your desktop will look with drag and drop, and get one command that installs
everything after you install Linux.

## Data model
| Field | Type | Notes |
| ----------- | ------------ | ------------------------------------ |
| name | text | required, max 100 chars |
| selected | boolean | toggled from the list, default false |
| type | fixed values | package, configuration, script |
| category_id | relation | `categories` table, 11 rows, can be empty (NULL) |
| user_id | relation | `users` table, the owner of the item (taken from the login token) |

Extra fields used by the site: `install` (the name used in the install
command), `recommended`, `managers` (package managers that have it),
`description`, `why`, and `flatpak` (the Flathub id, only for apps that are not in
the official repos, like Spotify or Steam).

Optional fields: `video` (a YouTube id), `image` (a file in `frontend/public/img`),
`flatpak` (the Flathub id, for apps that are not in the repos) and `highlight` (one line
that says what makes the package different). A package that is not in the repos of the
chosen distro but has a `flatpak` id is installed with Flatpak in My Setup.

The data has 204 packages and 22 distros. Distros also have `website`, `basedOn`,
`desktop`, `release`, `pros`, `cons`, `highlight`, `features`, `trending` and an
optional `video`.

Since Stage 10 everything is in MariaDB (`database/schema.sql`):

    users        id, name, email (unique), password_hash, created_at
    categories   id, name (unique)
    packages     id, user_id -> users (ON DELETE CASCADE),
                 category_id -> categories (ON DELETE SET NULL),
                 name, install, selected (BOOLEAN), type (ENUM), managers (SET), ...
    distros      id (a word like "arch"), name, manager (ENUM), level (ENUM), ...

Deleting a user deletes his packages; deleting a category only empties
`category_id`, the packages stay.

## Project structure

    docker-compose.yml     MariaDB in a container
    .env.example           passwords for the database (copy to .env)
    database/
      schema.sql           tables, foreign keys and start data
    backend/
      .env.example         port, origin and database connection (copy to .env)
      src/
        server.js          checks the database, then starts the server
        app.js             middleware, routes, 404 and error handling
        db.js              the connection pool to MariaDB
        validation.js      checks the data of a package (same values as constants.js)
        middleware/auth.js checks the token (requireAuth)
        routes/            /auth (register, login, me), /packages (all five operations, only
                           for logged in users), /categories and /distros (read only)
    frontend/
      public/img/rices/    screenshots of the Customize editor (Gallery)
      src/
        main.jsx, App.jsx  start of the app, routes and shared state
        api.js             every request to the server, the token goes with each one
        auth/              AuthContext (the logged in user) and ProtectedRoute
        helpers.js         small functions (commands, sorting, saved distro)
        usePageTitle.js    the title of the browser tab
        index.css          colors, themes and shared classes
        data/              fixed data: category looks, Customize pieces, demos, guides, jokes, mascots
        components/        Layout, DistroCard, CommandBox, DesktopPreview
          feed/            the posts of the feed and the form (add and edit)
          visuals/         mascots, animated desktops, demos, video player, practice terminal
        pages/             one file for every route

## Pictures and animations

Every picture is made by the site, nothing is copied from other sites:
- every distro has its own mascot and a drawing of its default desktop, with bubbles
  for the three things that make it different (`features`);
- every package shows what it does: a terminal that types the command and prints the
  result, an app window that opens after a click, or a desktop tool at work;
- the Gallery images are screenshots of the Customize editor.

All animations stop when the system asks for reduced motion.

Sample data used across all stages:
1. Hyprland, selected, configuration
2. Zsh, selected, script
3. Alacritty, selected, package

## How to run
Needs Node.js and Docker Desktop (started).
```
cp .env.example .env                         # once, then change the passwords
cp backend/.env.example backend/.env         # once, the same DB_* values
docker compose up -d                         # MariaDB on port 3306
cd backend && npm install && npm run dev     # terminal 1, http://localhost:3001
cd frontend && npm install && npm run dev    # terminal 2, http://localhost:5173
```
The two `.env` files must have the same `DB_USER`, `DB_PASSWORD` and `DB_NAME`.
`backend/.env` also needs `JWT_SECRET`, a long random text:
`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

Demo accounts (password `parola123`): `ana@pkgpulse.local` and `bogdan@pkgpulse.local`.
After a change in `schema.sql`: `docker compose down -v`, then `docker compose up -d`.

## AI usage
| Tool | Used for |
| -------------- | ----------------------------------------- |
| Gemini | Structuring the project template (stages 1-3) |
| Claude | Components (stage 4), state, theme and API loading (stages 5-6), form and validation (stage 7), routing and CSS Modules (stage 8), Express backend (stage 9), MariaDB and edit/delete (stage 10), accounts with JWT (stage 11) |

Details per stage: see the ai-log/ folder.

## Stage 2: data logic
Plain JavaScript in the mockup, no React yet. `mockup/js/packages.js` holds the
array of packages and the functions that read and change it. The results are
printed in the browser console (F12 → Console) when `mockup/index.html` opens.

- every package has `id`, `name`, `selected` (the state) and `type`, a fixed
  label from `TYPES` (`package`, `configuration`, `script`);
- `listNames`, `countSelected`, `searchByName` read the list;
- `addPackage`, `toggleSelected`, `deletePackage` return a new array, the
  original one is not changed (`map`, `filter` and the spread `...`);
- `addPackage` refuses an empty name and a type that is not in `TYPES`, with a
  message in the console.

### Stage 2 checklist
| ID | Requirement | Where (permalink) | How to check |
| -- | ----------- | ----------------- | ------------ |
| S2-R1 | JS file linked, logs on page load | [index.html L166-L167](https://github.com/florflorin78/PkgPulse/blob/73d4769/mockup/index.html#L166-L167), [packages.js L11](https://github.com/florflorin78/PkgPulse/blob/73d4769/mockup/js/packages.js#L11) | open page, F12 |
| S2-R2 | 3+ items with id, name, state, tag | [packages.js L2-L9](https://github.com/florflorin78/PkgPulse/blob/73d4769/mockup/js/packages.js#L2-L9) | read |
| S2-R3 | list, count, search, add, toggle, delete | [packages.js L13-L65](https://github.com/florflorin78/PkgPulse/blob/73d4769/mockup/js/packages.js#L13-L65), [tests L71-L85](https://github.com/florflorin78/PkgPulse/blob/73d4769/mockup/js/packages.js#L71-L85) | console output |
| S2-R4 | add rejects empty name and invalid tag | [packages.js L36-L45](https://github.com/florflorin78/PkgPulse/blob/73d4769/mockup/js/packages.js#L36-L45), [L87-L89](https://github.com/florflorin78/PkgPulse/blob/73d4769/mockup/js/packages.js#L87-L89) | last 2 console lines |
| S2-R5 | original array unchanged after add | [packages.js L52](https://github.com/florflorin78/PkgPulse/blob/73d4769/mockup/js/packages.js#L52), [L77-L79](https://github.com/florflorin78/PkgPulse/blob/73d4769/mockup/js/packages.js#L77-L79) | console line |
| S2-R6 | README Stage 2 section + AI log | this section, [ai-log/etapa-02.md](ai-log/etapa-02.md) | read |
| S2-R7 | Stage 2 commits pushed | [69d292b](https://github.com/florflorin78/PkgPulse/commit/69d292b), [398962e](https://github.com/florflorin78/PkgPulse/commit/398962e), [8f43011](https://github.com/florflorin78/PkgPulse/commit/8f43011) | commit history |

## Stage 3: Vite and React project
The app now lives in `frontend/`, built with Vite. The data from stage 2
moved into the main component; the distro grid and search are rendered via JSX.

### Stage 3 checklist
| ID | Requirement | Where (permalink) | How to check |
| ----- | ---------------------------------- | ------------------------------------------- | ---------------------- |
| S3-R1 | npm run dev starts without errors | [package.json](https://github.com/florflorin78/PkgPulse/blob/c54b04f/frontend/package.json) | npm install, npm run dev |
| S3-R2 | app name and counter computed from data | [App.jsx](https://github.com/florflorin78/PkgPulse/blob/c54b04f/frontend/src/App.jsx) | edit data, save |
| S3-R3 | data from README, not from the example | [packages.js](https://github.com/florflorin78/PkgPulse/blob/c54b04f/frontend/src/packages.js) | compare with README |
| S3-R4 | stage 1 styles reused | [App.css](https://github.com/florflorin78/PkgPulse/blob/c54b04f/frontend/src/App.css) | look at the page |
| S3-R5 | node_modules ignored, build passes | [.gitignore](https://github.com/florflorin78/PkgPulse/blob/c54b04f/frontend/.gitignore) | npm run build |
| S3-R6 | README Stage 3 section + AI log | README.md, ai-log/etapa-03.md | read |
| S3-R7 | commit "Stage 3" pushed | [c54b04f](https://github.com/florflorin78/PkgPulse/commit/c54b04f) | commit history |

## Stage 4: components
The list is rendered from the data, through components that receive data
through props: `DistroCard` shows one distro, `PackageCard` shows one package.

### Stage 4 checklist
| ID | Requirement | Where (permalink) | How to check |
| ----- | ---------------------------------- | ------------------------------------------- | ---------------------- |
| S4-R1 | 2+ components in src/components/ | [components/](https://github.com/florflorin78/PkgPulse/tree/823a4b2/frontend/src/components) | open folder |
| S4-R2 | card receives data through props | [PackageCard.jsx](https://github.com/florflorin78/PkgPulse/blob/823a4b2/frontend/src/components/PackageCard.jsx) | read |
| S4-R3 | map + key={id}, no console warnings | [App.jsx](https://github.com/florflorin78/PkgPulse/blob/823a4b2/frontend/src/App.jsx) | F12, Console |
| S4-R4 | message for empty list | [PackageList.jsx L4-L6](https://github.com/florflorin78/PkgPulse/blob/e214ffa/frontend/src/components/PackageList.jsx#L4-L6) | search for "xyz" |
| S4-R5 | state changes the card look | [PackageCard.jsx L12](https://github.com/florflorin78/PkgPulse/blob/823a4b2/frontend/src/components/PackageCard.jsx#L12) | check a package |
| S4-R6 | README Stage 4 section + AI log | [README.md](https://github.com/florflorin78/PkgPulse/blob/823a4b2/README.md), [etapa-04.md](https://github.com/florflorin78/PkgPulse/blob/823a4b2/ai-log/etapa-04.md) | read |
| S4-R7 | commit "Stage 4" pushed | [823a4b2](https://github.com/florflorin78/PkgPulse/commit/823a4b2) | commit history |

## Stage 5: local state and events
The list lives in React state. Checking and deleting work from the page,
and the counters in the header follow automatically. A button in the
header switches between light and dark mode. Changes are lost on refresh,
which is what stage 6 and stage 10 fix.

The site also got its real pages: Home, Distros, Packages (search, category
tabs, "only recommended"), Customize (drag and drop desktop preview) and
My Setup (the final install command).

### Stage 5 checklist
| ID | Requirement | Where (permalink) | How to check |
| ----- | ---------------------------------- | ------------------------------------------- | ---------------------- |
| S5-R1 | list kept in useState, in App | [App.jsx L23](https://github.com/florflorin78/PkgPulse/blob/e214ffa/frontend/src/App.jsx#L23) | read |
| S5-R2 | toggling changes state and card look | [App.jsx L56-L60](https://github.com/florflorin78/PkgPulse/blob/e214ffa/frontend/src/App.jsx#L56-L60), [PackageCard.jsx L12-L18](https://github.com/florflorin78/PkgPulse/blob/e214ffa/frontend/src/components/PackageCard.jsx#L12-L18) | click a checkbox |
| S5-R3 | delete removes the item | [App.jsx L62-L64](https://github.com/florflorin78/PkgPulse/blob/e214ffa/frontend/src/App.jsx#L62-L64), [PackageCard.jsx L32-L38](https://github.com/florflorin78/PkgPulse/blob/e214ffa/frontend/src/components/PackageCard.jsx#L32-L38) | click Delete |
| S5-R4 | header counter derived, not in state | [App.jsx L86](https://github.com/florflorin78/PkgPulse/blob/e214ffa/frontend/src/App.jsx#L86) | toggle, watch header |
| S5-R5 | immutable updates (no push, splice, assignment) | [App.jsx L72-L102](https://github.com/florflorin78/PkgPulse/blob/f240c88/frontend/src/App.jsx#L72-L102), [CustomizePage.jsx L81-L96](https://github.com/florflorin78/PkgPulse/blob/f240c88/frontend/src/components/CustomizePage.jsx#L81-L96) (fixed in Stage 7: no more push) | read, search for push |
| S5-R6 | light / dark toggle: state + data-theme on html | [App.jsx L79-L83](https://github.com/florflorin78/PkgPulse/blob/e214ffa/frontend/src/App.jsx#L79-L83), [App.css L17-L43](https://github.com/florflorin78/PkgPulse/blob/e214ffa/frontend/src/App.css#L17-L43) | click the button, both system themes |
| S5-R7 | no console warnings; README + AI log | [README.md](https://github.com/florflorin78/PkgPulse/blob/e214ffa/README.md), [etapa-05.md](https://github.com/florflorin78/PkgPulse/blob/e214ffa/ai-log/etapa-05.md) | F12, Console |
| S5-R8 | commit "Stage 5" pushed | [Stage 5: local state and events](https://github.com/florflorin78/PkgPulse/commit/e214ffabd8487cb04d7bc4afccc83f73826a8cb5) | commit history |

## Stage 6: data from a mock API
The packages and the distros are served by json-server from `db.json`.
The app fetches them on load and shows a loading state and an error state.
(In Stage 9 json-server was replaced by the Express server in `backend/`.)

    npm run api    # terminal 1, http://localhost:3001
    npm run dev    # terminal 2, http://localhost:5173

### Stage 6 checklist
| ID | Requirement | Where (permalink) | How to check |
| ----- | ---------------------------------- | ------------------------------------------- | ---------------------- |
| S6-R1 | npm run api starts, route shows JSON | [package.json L11](https://github.com/florflorin78/PkgPulse/blob/3c28121/frontend/package.json#L11), [db.json](https://github.com/florflorin78/PkgPulse/blob/3c28121/frontend/db.json) | open localhost:3001/packages |
| S6-R2 | data no longer in React code | [App.jsx L23-L24](https://github.com/florflorin78/PkgPulse/blob/3c28121/frontend/src/App.jsx#L23-L24) (useState([])) | read |
| S6-R3 | loading message while waiting | [App.jsx L122](https://github.com/florflorin78/PkgPulse/blob/3c28121/frontend/src/App.jsx#L122) | --delay 4000 |
| S6-R4 | error message when API is down | [App.jsx L123-L127](https://github.com/florflorin78/PkgPulse/blob/3c28121/frontend/src/App.jsx#L123-L127) | stop npm run api, refresh |
| S6-R5 | fetch only in api.js, URL from env | [api.js L1-L19](https://github.com/florflorin78/PkgPulse/blob/3c28121/frontend/src/api.js#L1-L19), [.env.example](https://github.com/florflorin78/PkgPulse/blob/3c28121/frontend/.env.example) | search for fetch |
| S6-R6 | README Stage 6 section + AI log | [README.md](https://github.com/florflorin78/PkgPulse/blob/3c28121/README.md), [etapa-06.md](https://github.com/florflorin78/PkgPulse/blob/3c28121/ai-log/etapa-06.md) | read |
| S6-R7 | commit "Stage 6" pushed | [Stage 6: data from a mock API](https://github.com/florflorin78/PkgPulse/commit/3c281217030252fe16e232c61397180ddd8964ef) | commit history |

## Stage 7: form and validation
Packages can be added from the page. The form is controlled and validated,
and every change (add, toggle, delete) goes to the API before it shows up
in the list, so it is still there after a refresh. `tw.json` and the
`data-testid` attributes are used by the automatic check of the course.

### Stage 7 checklist
| ID | Requirement | Where (permalink) | How to check |
| ----- | ---------------------------------- | ------------------------------------------- | ---------------------- |
| S7-R1 | controlled form: value + onChange on every field | [PackageForm.jsx L56-L112](https://github.com/florflorin78/PkgPulse/blob/f240c88/frontend/src/components/PackageForm.jsx#L56-L112) | read |
| S7-R2 | empty name shows an error, nothing is sent | [PackageForm.jsx L15-L31](https://github.com/florflorin78/PkgPulse/blob/f240c88/frontend/src/components/PackageForm.jsx#L15-L31) | submit empty, watch Network |
| S7-R3 | added item shows in the list and survives refresh | [App.jsx L62-L73](https://github.com/florflorin78/PkgPulse/blob/f240c88/frontend/src/App.jsx#L62-L73), [api.js L3-L25](https://github.com/florflorin78/PkgPulse/blob/f240c88/frontend/src/api.js#L3-L25) | add, refresh |
| S7-R4 | toggle and delete survive refresh | [App.jsx L75-L94](https://github.com/florflorin78/PkgPulse/blob/f240c88/frontend/src/App.jsx#L75-L94) | toggle/delete, refresh |
| S7-R5 | button disabled while sending, form cleared only on success | [PackageForm.jsx L33-L53](https://github.com/florflorin78/PkgPulse/blob/f240c88/frontend/src/components/PackageForm.jsx#L33-L53), [PackageForm.jsx L112](https://github.com/florflorin78/PkgPulse/blob/f240c88/frontend/src/components/PackageForm.jsx#L112) | --delay 3000, stop the API and submit |
| S7-R6 | tw.json and the data-testid attributes from table 7.3 | [tw.json](https://github.com/florflorin78/PkgPulse/blob/f240c88/tw.json), [PackageCard.jsx L14-L41](https://github.com/florflorin78/PkgPulse/blob/f240c88/frontend/src/components/PackageCard.jsx#L14-L41) | querySelectorAll in the console |
| S7-R7 | README Stage 7 section + AI log | [README.md](https://github.com/florflorin78/PkgPulse/blob/f240c88/README.md), [etapa-07.md](https://github.com/florflorin78/PkgPulse/blob/f240c88/ai-log/etapa-07.md) | read |
| S7-R8 | commit "Stage 7" pushed | [Stage 7: form and validation](https://github.com/florflorin78/PkgPulse/commit/f240c8879e1ba182396a04484c82302b0c696cef) | commit history |

## Stage 8: routing and detail page
Three pages behind React Router: the package list, a detail page at
`/packages/:id` and an about page, plus a 404 page for unknown addresses.
The header and the footer are written once in `Layout`. The styles moved
from one big `App.css` to CSS Modules, one file next to each component;
`index.css` keeps only the colors and the shared classes.

| Address | Page |
| ------------- | ------------------------------------------- |
| / | the feed: package posts, search, filters, the add form and memes |
| /packages/:id | detail of one package, with the command for every package manager |
| /distros | choose a distro |
| /customize | drag and drop desktop |
| /setup | selected packages and the install command |
| /distros/:id | detail of one distro: facts, pros and cons, install video |
| /gallery | ready desktops, each opens in Customize |
| /learn | beginner guides |
| /learn/:slug | one guide, with steps you can tick |
| /quiz | 5 questions that recommend a distro |
| /about | why Linux and how the site works |
| * | page not found |

### Stage 8 checklist
| ID | Requirement | Where (permalink) | How to check |
| ----- | ---------------------------------- | ------------------------------------------- | ---------------------- |
| S8-R1 | header navigation changes the page without reload | [App.jsx L111-L155](https://github.com/florflorin78/PkgPulse/blob/f53113a/frontend/src/App.jsx#L111-L155), [Layout.jsx L38-L46](https://github.com/florflorin78/PkgPulse/blob/f53113a/frontend/src/components/Layout.jsx#L38-L46) | click the links, watch Network |
| S8-R2 | click on an item opens its detail page | [PackageCard.jsx L29-L31](https://github.com/florflorin78/PkgPulse/blob/f53113a/frontend/src/components/PackageCard.jsx#L29-L31), [PackageDetailPage.jsx](https://github.com/florflorin78/PkgPulse/blob/f53113a/frontend/src/pages/PackageDetailPage.jsx) | click a title |
| S8-R3 | refresh on the detail address works; a missing id shows an error | [PackageDetailPage.jsx L8-L35](https://github.com/florflorin78/PkgPulse/blob/f53113a/frontend/src/pages/PackageDetailPage.jsx#L8-L35), [PackageDetailPage.jsx L45-L54](https://github.com/florflorin78/PkgPulse/blob/f53113a/frontend/src/pages/PackageDetailPage.jsx#L45-L54) | refresh /packages/1, open /packages/999 |
| S8-R4 | unknown address shows the 404 page of the app | [App.jsx L154](https://github.com/florflorin78/PkgPulse/blob/f53113a/frontend/src/App.jsx#L154), [NotFoundPage.jsx](https://github.com/florflorin78/PkgPulse/blob/f53113a/frontend/src/pages/NotFoundPage.jsx) | open /ceva |
| S8-R5 | each component has its .module.css; index.css only shared styles | [components](https://github.com/florflorin78/PkgPulse/tree/f53113a/frontend/src/components), [pages](https://github.com/florflorin78/PkgPulse/tree/f53113a/frontend/src/pages), [index.css](https://github.com/florflorin78/PkgPulse/blob/f53113a/frontend/src/index.css) | read |
| S8-R6 | data-testid attributes from tables 7.3 and 8.2; detail route /packages/:id | [Layout.jsx L38](https://github.com/florflorin78/PkgPulse/blob/f53113a/frontend/src/components/Layout.jsx#L38), [PackageCard.jsx L16-L48](https://github.com/florflorin78/PkgPulse/blob/f53113a/frontend/src/components/PackageCard.jsx#L16-L48), [PackageDetailPage.jsx L59-L63](https://github.com/florflorin78/PkgPulse/blob/f53113a/frontend/src/pages/PackageDetailPage.jsx#L59-L63) | querySelector in the console |
| S8-R7 | README Stage 8 section + AI log | [README.md](https://github.com/florflorin78/PkgPulse/blob/f53113a/README.md), [etapa-08.md](https://github.com/florflorin78/PkgPulse/blob/f53113a/ai-log/etapa-08.md) | read |
| S8-R8 | commit "Stage 8" pushed | [Stage 8: routing and detail page](https://github.com/florflorin78/PkgPulse/commit/f53113a7e9f0ca1a92a520b88f75fe52523b69e6) | commit history |

## Stage 9: own backend
json-server is gone. The API is an Express server in `backend/`, with REST
routes, server side validation and CORS. Data is still kept in memory and
resets on restart.

| Method | Route | Answer |
| ------ | ----- | ------ |
| GET | /health | 200 `{ "status": "ok" }` |
| GET | /packages | 200, the list |
| GET | /packages/:id | 200, or 400 for a bad id, 404 if missing |
| POST | /packages | 201 with the new package, 400 for invalid data |
| PATCH | /packages/:id | 200 with the changed package, 400, 404 |
| DELETE | /packages/:id | 204 without body, 404 |
| GET | /distros, /distros/:id | 200, 400, 404 |

Every error has the same shape: `{ "error": "..." }`, and the frontend shows it.
Only known fields are kept (`name`, `install`, `type`, `category`, `selected`,
`recommended`, `managers`, `description`, `why`); anything else, like `id`, is ignored.

Test the routes with curl (Git Bash on Windows):

    curl -s -w '  -> %{http_code}\n' http://localhost:3001/packages
    curl -s -w '  -> %{http_code}\n' -X POST http://localhost:3001/packages \
      -H "Content-Type: application/json" \
      -d '{"name":"From curl","install":"htop","type":"package","category":"Apps"}'
    curl -s -w '  -> %{http_code}\n' -X POST http://localhost:3001/packages \
      -H "Content-Type: application/json" -d '{"name":""}'
    curl -s -w '  -> %{http_code}\n' http://localhost:3001/packages/999
    curl -s -w '  -> %{http_code}\n' -X DELETE http://localhost:3001/packages/205

Expected codes: 200, 201, 400, 404, 204.

### Stage 9 checklist
| ID | Requirement | Where (permalink) | How to check |
| -- | ----------- | ----------------- | ------------ |
| S9-R1 | npm run dev in backend/ starts the API on 3001 | [package.json L8-L11](https://github.com/florflorin78/PkgPulse/blob/2de66ff/backend/package.json#L8-L11), [server.js](https://github.com/florflorin78/PkgPulse/blob/2de66ff/backend/src/server.js) | run it, open /health |
| S9-R2 | all five routes answer with the right codes | [packages.js L27-L70](https://github.com/florflorin78/PkgPulse/blob/2de66ff/backend/src/routes/packages.js#L27-L70) | curl commands above |
| S9-R3 | invalid data returns 400 with a clear message | [validation.js L39-L101](https://github.com/florflorin78/PkgPulse/blob/2de66ff/backend/src/validation.js#L39-L101), [packages.js L13-L24](https://github.com/florflorin78/PkgPulse/blob/2de66ff/backend/src/routes/packages.js#L13-L24) | POST with an empty name |
| S9-R4 | React app works with json-server removed | [frontend/package.json](https://github.com/florflorin78/PkgPulse/blob/2de66ff/frontend/package.json), [api.js L8-L12](https://github.com/florflorin78/PkgPulse/blob/2de66ff/frontend/src/api.js#L8-L12) | stop everything but the backend |
| S9-R5 | no CORS errors in the browser console | [app.js L10](https://github.com/florflorin78/PkgPulse/blob/2de66ff/backend/src/app.js#L10) | open the console |
| S9-R6 | README Stage 9 section + AI log | [README.md](https://github.com/florflorin78/PkgPulse/blob/2de66ff/README.md), [ai-log/etapa-09.md](https://github.com/florflorin78/PkgPulse/blob/2de66ff/ai-log/etapa-09.md) | read |
| S9-R7 | commit "Stage 9" pushed | [Stage 9: own backend with Express](https://github.com/florflorin78/PkgPulse/commit/2de66ffed4a70e9d2db21514ba251d8af7ceebec) | commit history |

## Stage 10: MariaDB and full CRUD
MariaDB runs in Docker. Data lives in tables with primary and foreign keys,
every query is parameterized, and a JOIN brings the category name with every
package. Editing and deleting are done on the detail page.

    cp .env.example .env
    cp backend/.env.example backend/.env
    docker compose up -d
    docker compose ps                 # wait for "healthy"
    cd backend && npm start

`schema.sql` runs by itself only the first time, while the volume is empty.
To start again from the original data: `docker compose down -v`, then
`docker compose up -d`.

What changed:
- `backend/src/data/*.json` are gone, the start data is in `database/schema.sql`;
- `db.js` makes a pool of connections with the `pkgpulse` user (not root),
  the password comes from `backend/.env`;
- `server.js` runs `SELECT 1` before `listen`, so a missing database stops the
  server with a clear message;
- every query uses `?` for the values sent by the client, so a name like
  `x'); DROP TABLE packages; --` is saved as text;
- `GET /packages` uses `LEFT JOIN categories`, so every package has `category`
  (the name) and `category_id`; packages without a category still show;
- a `category_id` that does not exist gives 400 "Category not found"
  (`ER_NO_REFERENCED_ROW_2` in the error handler);
- `GET /categories` gives the list for the form and for the Topics on the feed;
- the form is the same component for adding and editing (`initial`,
  `onSubmit`, `submitLabel`, `resetAfterSave`, `showStatus`), with a category
  select, a description and the package managers;
- the detail page has Edit (PATCH) and Delete (with a confirm, then back to the feed);
- the feed loads packages, distros and categories at the same time with `Promise.all`.

| Method | Route | Answer |
| ------ | ----- | ------ |
| GET | /categories | 200, `[{ "id": 1, "name": "Interface & Tiling" }, ...]` |
| POST | /packages with `"category_id": 99` | 400 `{ "error": "Category not found" }` |
| GET | /packages/1 OR 1=1 | 400 "Invalid id" |

If `docker compose up -d` says "port is already allocated", another MySQL or
MariaDB uses 3306: stop it, or put another `DB_PORT` (for example 3307) in
both `.env` files. If the server says "Access denied", the two `.env` files have
different values, or the server reached the other database.

Check the database:

    docker exec -it pkgpulse-db mariadb -upkgpulse -p pkgpulse
    SHOW TABLES;
    SELECT p.name, c.name AS category FROM packages p
      LEFT JOIN categories c ON c.id = p.category_id LIMIT 5;

### Stage 10 checklist
| ID | Requirement | Where (permalink) | How to check |
| -- | ----------- | ----------------- | ------------ |
| S10-R1 | tables with primary and foreign keys | [schema.sql L19-L77](https://github.com/florflorin78/PkgPulse/blob/73d4769/database/schema.sql#L19-L77), [schema.sql L51-L54](https://github.com/florflorin78/PkgPulse/blob/73d4769/database/schema.sql#L51-L54) | `SHOW TABLES;` in the container |
| S10-R2 | data survives server and container restart | [docker-compose.yml L17-L21](https://github.com/florflorin78/PkgPulse/blob/73d4769/docker-compose.yml#L17-L21), [db.js](https://github.com/florflorin78/PkgPulse/blob/73d4769/backend/src/db.js) | add a package, restart both, refresh |
| S10-R3 | the list shows the category, brought by JOIN | [packages.js L11-L18](https://github.com/florflorin78/PkgPulse/blob/73d4769/backend/src/routes/packages.js#L11-L18), [categories.js L7-L10](https://github.com/florflorin78/PkgPulse/blob/73d4769/backend/src/routes/categories.js#L7-L10), [PackageCard.jsx L64](https://github.com/florflorin78/PkgPulse/blob/73d4769/frontend/src/components/feed/PackageCard.jsx#L64) | open the feed |
| S10-R4 | add, edit, toggle and delete from the interface | [PackageForm.jsx](https://github.com/florflorin78/PkgPulse/blob/73d4769/frontend/src/components/feed/PackageForm.jsx), [PackageDetailPage.jsx L49-L64](https://github.com/florflorin78/PkgPulse/blob/73d4769/frontend/src/pages/PackageDetailPage.jsx#L49-L64), [App.jsx L66-L101](https://github.com/florflorin78/PkgPulse/blob/73d4769/frontend/src/App.jsx#L66-L101) | try each one |
| S10-R5 | no SQL built from values sent by the client | [packages.js L78-L96](https://github.com/florflorin78/PkgPulse/blob/73d4769/backend/src/routes/packages.js#L78-L96), [packages.js L109-L121](https://github.com/florflorin78/PkgPulse/blob/73d4769/backend/src/routes/packages.js#L109-L121) | search for `${` in queries: only fixed text and column names from the whitelist |
| S10-R6 | .env not on GitHub, the app does not use root | [.gitignore](https://github.com/florflorin78/PkgPulse/blob/73d4769/.gitignore), [backend/.env.example](https://github.com/florflorin78/PkgPulse/blob/73d4769/backend/.env.example), [db.js L7](https://github.com/florflorin78/PkgPulse/blob/73d4769/backend/src/db.js#L7) | repo file list |
| S10-R7 | compose up starts the database, down -v resets it | [docker-compose.yml](https://github.com/florflorin78/PkgPulse/blob/73d4769/docker-compose.yml), [schema.sql](https://github.com/florflorin78/PkgPulse/blob/73d4769/database/schema.sql) | `docker compose down -v`, then `up -d` |
| S10-R8 | README Stage 10 section + AI log | [README.md L271-L321](https://github.com/florflorin78/PkgPulse/blob/73d4769/README.md#L271-L321), [ai-log/etapa-10.md](https://github.com/florflorin78/PkgPulse/blob/73d4769/ai-log/etapa-10.md) | read |
| S10-R9 | commit "Stage 10" pushed | [Stage 10: MariaDB and full CRUD](https://github.com/florflorin78/PkgPulse/commit/73d4769ee146fc971097e545b6adb2b40ec229cd) | commit history |

## Stage 11: authentication
Register and login with hashed passwords (bcrypt) and JWT. Every package
belongs to a user, and the user id always comes from the token, never from
the request body. Demo accounts: `ana@pkgpulse.local` and
`bogdan@pkgpulse.local`, password `parola123`.

How it works:
- `POST /auth/register` (`nume`, `email`, `parola`) saves only the bcrypt hash of
  the password and gives back `{ token, user }`; an email that is already used
  gives 409;
- `POST /auth/login` gives 401 with the same message for an unknown email and
  for a wrong password; after 10 wrong tries from the same computer it gives 429
  for 5 minutes;
- `GET /auth/me` checks a saved token when the page is reloaded;
- `requireAuth` (middleware) is in front of `/packages`: without a token or with
  a bad one the answer is 401;
- every query on packages has `AND user_id = ?` with `req.user.id`, so the
  package of another user gives 404 on read, edit and delete;
- user 1 in `schema.sql` owns the catalog: a new account gets a copy of the 204
  packages, with nothing selected. Ana has the whole catalog, Bogdan only 84
  packages with other ones selected, so the two lists are different;
- the server does not start without a `JWT_SECRET` of at least 32 characters.

In React: `AuthContext` keeps the user, `ProtectedRoute` sends a visitor to
`/login` and remembers the page he wanted, the token is saved in localStorage
and `api.js` sends it in the `Authorization: Bearer ...` header. A 401 on a
protected route logs out by itself. Feed, My Setup, Customize, the package page
and the new Profile page are private; Distros, Gallery, Learn, Quiz and About
stay public.

New things for users: a Profile page (my packages, my setup by category,
"start my setup again"), demo account buttons on the login page, show/hide
password, a password strength bar, the menu button on phones and a "Try again"
button when the server does not answer.

localStorage is simple, but any script that runs in the page could read the
token; real apps often use httpOnly cookies. For this project it is accepted.

    curl -s -X POST localhost:3001/auth/login -H "Content-Type: application/json" \
      -d '{"email":"ana@pkgpulse.local","parola":"parola123"}'
    curl localhost:3001/packages                                   # 401
    curl -H "Authorization: Bearer <token>" localhost:3001/packages  # only Ana's packages

## Extra: getting the site ready for the internet
Not a stage of the course, this is what a real site needs. How to put it online
(for free) is in `DEPLOY.md`.

- **Home page** for visitors (`/`): the presentation with real screenshots, a
  part where the terminal is written while you scroll (`ScrollStory.jsx`), the
  features, questions and a call to action. A logged in user sees the feed on `/`.
- **Terms and Conditions** (`/terms`), **Privacy Policy** (`/privacy`) and
  **Donate** (`/donate`), with links in the footer. The donation links are in
  `src/data/siteConfig.js`, together with the email and the name of the site.
- **Real screenshots** of every distro from Wikimedia Commons, with the author and
  the license under each picture (`src/data/screenshots.js`).
- **Data rights** on the profile page: `GET /auth/me/export` gives all the data of
  the user as a file, and `DELETE /auth/me` (with the password) deletes the
  account and its packages. The demo accounts cannot be deleted.
- **Server**: security headers, a limit of 120 changes per minute for every IP,
  JSON bodies of at most 20kb, cache for `/categories` and `/distros`,
  `/health` that checks the database, CORS with more addresses, `DB_SSL` and
  `TRUST_PROXY` for the online hosts.
- **Speed**: the pages that are not needed at start are loaded only when they are
  opened (`React.lazy`); the first JavaScript file is much smaller.
- **Mascots**: every distro has its own small caricature drawn in SVG
  (`Mascot.jsx`): Arch with sunglasses and the wiki, Debian the old wizard,
  Pop!_OS a rocket, Kali a hacker in a hood, and so on. Each one moves a little.
- **Videos of the real site**: short silent clips (`public/video`) recorded from
  the app itself, played by `LoopVideo.jsx` only while they are on the screen.
- **Local screenshots**: the real screenshots are saved in `public/img/distros`
  (webp, 960px). If one is missing, the picture from Wikimedia is used.
- **Scrolling help**: "Scroll to explore" under the first screen, a reading bar
  at the top of the page and a "back to top" button.
- **Ads and cookies**: `AdSlot.jsx` places for Google AdSense and a cookie banner
  (`ConsentBanner.jsx`). Both stay hidden until `ADSENSE_CLIENT` is filled in
  `siteConfig.js`; how to turn them on is in `DEPLOY.md`.
- **Site details**: description and preview for shared links in `index.html`, an
  icon, `robots.txt`, `sitemap.xml`, the `_redirects` file for the static hosts, a
  message when a sleeping free server wakes up, and animations that stop when the
  system asks for less movement (`prefers-reduced-motion`).

## Status
- [x] Stage 1: static mockup
- [x] Stage 2: data logic in JavaScript
- [x] Stage 3: Vite and React project
- [x] Stage 4: components rendered from data
- [x] Stage 5: local state and events
- [x] Stage 6: data from a mock API
- [x] Stage 7: form and validation
- [x] Stage 8: routing and detail page
- [x] Stage 9: own backend with Express
- [x] Stage 10: MariaDB and full CRUD
- [x] Stage 11: authentication with JWT
- [ ] Stage 12: Docker Compose
