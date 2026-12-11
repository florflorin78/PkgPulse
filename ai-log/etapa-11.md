# Stage 11: AI log

## Tools
- Claude

## Key requests

### 1. Passwords and tokens on the server
- Asked: how to save passwords so nobody can read them, and how the server knows who sends a request.
- Got: `bcryptjs` with cost 10 for the hash and `jsonwebtoken` for the token, the routes `/auth/register`, `/auth/login` and `/auth/me`, and the middleware `requireAuth` in front of `/packages`.
- Changed or rejected: the error messages are in English like the rest of my API, but the fields of the requests stay `nume`, `email` and `parola`, because the automatic check uses these names. The server refuses to start without a `JWT_SECRET` of at least 32 characters.

### 2. Every package belongs to a user
- Asked: how to keep the lists of two users separate.
- Got: `DEMO_USER_ID` replaced by `req.user.id` in all five places of `routes/packages.js`; the queries already had `AND user_id = ?` from Stage 10.
- Changed or rejected: a new account with an empty list makes no sense for my site, so user 1 in `schema.sql` is the catalog (nobody knows its password) and `/auth/register` copies its 204 packages for the new user, in a transaction, so the account and the copy are saved together or not at all. Ana gets the whole catalog and Bogdan only four categories, so the separation is easy to see.

### 3. Login in React
- Asked: how to keep the user after a reload and protect the pages.
- Got: `AuthContext` with `login`, `register`, `logout` and a check with `/auth/me` on start, `ProtectedRoute` with `Navigate` and `state.from`, the token in localStorage and the `Authorization` header in `api.js`.
- Changed or rejected: App loads the packages again when the user changes and remembers whose packages are in the state, so after logout and login with another account the old list is never shown.

### 4. Extra things
- Asked: what to add so the site feels complete.
- Got: a Profile page with stats and my setup by category, demo account buttons, show/hide password, a strength bar for the password, the menu button on phones, a skip link for the keyboard and a "Try again" button.
- Changed or rejected: I added a limit of 10 wrong logins in 5 minutes from the same computer (429), so a password cannot be guessed by trying many times.

## What I learned / what did not work
- The token can be read by anyone (base64), so only the id and the email go in it, never the password.
- The same message for a wrong email and a wrong password, otherwise you can find out which accounts exist.
- 404 and not 403 for the package of another user, so you cannot even tell that it exists.
- The old schema stays in the Docker volume: after changing `schema.sql` I need `docker compose down -v`.
- Opening `/packages/5` as a new user gives 404: the id 5 is from the catalog, every account has its own copies with other ids.
