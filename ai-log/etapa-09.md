# Stage 9: AI log

## Tools
- Claude

## Key requests

### 1. The backend project
- Asked: how to start an Express project next to `frontend/`.
- Got: `backend/` with `"type": "module"`, the scripts `start` and `dev` (`node --watch`), Express 5 and cors, and a `.gitignore` for `node_modules` and `.env`.
- Changed or rejected: `app.js` builds the app and `server.js` only starts it, like in the course guide.

### 2. Routes for my theme
- Asked: how to replace json-server without changing the React pages.
- Got: `routes/packages.js` with GET, GET by id, POST, PATCH and DELETE, and `routes/distros.js` with only GET, because the site never changes a distro.
- Changed or rejected: the start data (204 packages, 22 distros) is read once from `src/data/` and kept in memory. I change the array with spread and `filter`, not `push` and `splice`, like in React. The ids of the distros are words (`mint`), so they have their own check.

### 3. Validation on the server
- Asked: what the server must check, even if the form already checks it.
- Got: `validation.js` with `validatePackage` and `parseId`. The fixed values (`TYPES`, `CATEGORIES`, `MANAGERS`, `NAME_MAX`) are the same as in `frontend/src/data/constants.js`. Only known fields are kept, so an `id` or `user_id` sent by the client is ignored.
- Changed or rejected: `install` cannot have spaces, because it goes into the install command. A new package gets all four package managers and empty texts, so the cards do not break.

### 4. CORS and errors
- Asked: why the browser blocks the requests from port 5173 to port 3001.
- Got: `cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" })` before the routes, a 404 route for unknown addresses, and an error handler with four parameters.
- Changed or rejected: `api.js` now reads `body.error`, so the detail page shows "Package not found" instead of "Server error: 404".

## What I learned / what did not work
- Opening the site on `127.0.0.1:5173` gives "Failed to fetch": for the browser it is another origin. The real reason is only in the console.
- Broken JSON in a request goes to the error handler with status 400.
- On the shared folder the server needs a few seconds to start, so I wait for `/health` before testing.
- `curl` with a proxy set in the system does not reach localhost: `--noproxy '*'` fixes it.
