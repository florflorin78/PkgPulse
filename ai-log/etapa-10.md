# Stage 10: AI log

## Tools
- Claude

## Key requests

### 1. MariaDB in Docker
- Asked: how to start MariaDB without installing it on Windows.
- Got: `docker-compose.yml` with the `mariadb:11.4` image, a volume for the data, a healthcheck and `schema.sql` mounted in `/docker-entrypoint-initdb.d`. The passwords are in `.env`, only `.env.example` goes on GitHub.
- Changed or rejected: I kept the defaults for the name and user (`pkgpulse`), but the two passwords have no default, so compose stops if `.env` is missing.

### 2. The tables
- Asked: how to move my JSON data into tables with foreign keys.
- Got: `users`, `categories`, `packages` and `distros`. `packages.user_id` has ON DELETE CASCADE and `packages.category_id` has ON DELETE SET NULL. `type` is an ENUM and `selected` a BOOLEAN.
- Changed or rejected: the INSERT lines were made by a small script from `packages.json` and `distros.json` (the script is not in the repo), so the 204 rows were not typed by hand. The managers are a SET column (`'apt,dnf'`), and the lists of a distro (`features`, `pros`, `cons`) are JSON columns, because they are only read, never searched.

### 3. Queries from Express
- Asked: how to connect the routes to the database and still send the same JSON to React.
- Got: `db.js` with `mysql.createPool`, `import "dotenv/config"` in `server.js` and a `SELECT 1` before `listen`. Every query uses `?` placeholders. `GET /packages` has a `LEFT JOIN categories`, so the name of the category comes with every package.
- Changed or rejected: `mapPackage` turns 0/1 into `true`/`false` and the SET text into an array, so the React code that uses `pkg.selected` and `pkg.managers.includes()` stays the same. After INSERT and UPDATE I read the package again with the JOIN, so the answer also has the category name.

### 4. Edit and delete in the interface
- Asked: how to use the same form for adding and editing.
- Got: `PackageForm` with the props `initial`, `onSubmit`, `submitLabel`, `resetAfterSave` and `showStatus`. The detail page has Edit (PATCH) and Delete (`window.confirm`, then `navigate("/")`).
- Changed or rejected: I added a description field and checkboxes for the package managers, because a package added only with a name had an empty card. The Delete button on the feed cards stays without a confirm, like in Stage 7.

## What I learned / what did not work
- `schema.sql` runs only on an empty volume: after a change I need `docker compose down -v`.
- There are two `.env` files (root for Docker, `backend/` for the server) and the passwords must be the same, or MariaDB answers "Access denied".
- MariaDB gives BOOLEAN as 0 or 1, and `null` for empty columns. My `canUseFlatpak` checked `!== undefined`, so with `null` it said every package can come from Flatpak. Now it checks `Boolean(pkg.flatpak)`.
- A `category_id` that does not exist gives `ER_NO_REFERENCED_ROW_2`; without a special case it was a 500.
- I tested with the name `x'); DROP TABLE packages; --`: it was saved as text and the table is still there.
- `/packages/1 OR 1=1` gives 400, because `parseId` accepts only whole numbers.
- On my laptop port 3306 was taken by an older MariaDB container, so `docker compose up -d` failed with "port is already allocated", and the server reached the old database and got "Access denied". After I stopped the old container it worked on 3306.
- When the server starts while the container is still "health: starting", the error (ECONNREFUSED) has an empty message, so `server.js` now also prints `err.code`.

## After the feedback
- The automatic test added a package and reloaded the page, but the feed opened in random order and shows only 12 posts, so the new package was not on the screen. Now the feed opens with "Newest first" (the mixed order is still in the menu and on Shuffle), the server sends the packages not selected first and the newest first, and after adding one there is one more post on the screen.
- The name of the package on the card also has `data-testid="item-title"`.
