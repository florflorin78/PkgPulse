# Stage 2: AI log

## Tools
- Gemini

## Key requests

### 1. The data array
- Asked: how to keep the packages of the mockup in JavaScript instead of writing them in HTML.
- Got: an array of objects with `id`, `name`, `selected` and `type`, and a separate list `TYPES` with the allowed types.
- Changed or rejected: I used the same 3 packages as in the README (Hyprland, Zsh, Alacritty), so the data matches the mockup.

### 2. Functions that read the list
- Asked: how to list the names, count the selected packages and search by name.
- Got: `listNames` with `map`, `countSelected` with `filter(...).length`, `searchByName` with `toLowerCase` and `includes`.
- Changed or rejected: the search ignores upper and lower case, so "hypr" also finds "Hyprland".

### 3. Add, toggle and delete without changing the original
- Asked: how to add, toggle and delete so the first array stays the same.
- Got: `addPackage` returns `[...list, newPkg]`, `toggleSelected` uses `map` with `{ ...pkg, selected: !pkg.selected }`, `deletePackage` uses `filter`. The new id is the biggest id + 1.
- Changed or rejected: I added the validation myself: an empty name (also only spaces, because of `trim`) or a type that is not in `TYPES` prints an error in the console and returns the list unchanged, so the program does not stop.

### 4. Opening a distro from the grid
- Asked: how to open a page for a distro when its card is clicked, without loading another page.
- Got: `main.js` with `addEventListener("click")` on every card, which hides the grid and shows the portal with the name of the distro; the Back button shows the grid again.
- Changed or rejected: I read the name and the description from the card itself (`querySelector("h2")`), so I did not write them twice.

## What I learned / what did not work
- `map`, `filter` and the spread `...` make a new array; `push` would change the original, and the console line "Originalul a rămas cu: 3 pachete" shows that it did not change.
- `console.log` with section titles ("--- Adăugare ---") makes the output easy to read in F12.
- `main.js` runs its code inside `DOMContentLoaded`, so the cards already exist when the click listeners are added.
