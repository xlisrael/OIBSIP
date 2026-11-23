# Daily Tasks

A small, dependency-free to-do list app built with HTML5, CSS3, and vanilla JavaScript.

## Features

- Add tasks with the input field, **Add Task** button, or `Enter` key
- Pending and completed lists with live count indicators
- Toggle tasks between pending and completed with the checkbox
- Inline editing with **Save** / **Cancel** (`Enter` to save, `Esc` to cancel)
- Delete tasks from either list, plus a **Clear completed** shortcut
- "Added" and "Completed" timestamps on each task
- Friendly empty states for both lists
- Automatic persistence in `localStorage` (with an in-memory fallback when browser storage is unavailable)
- Keyboard-accessible controls, visible focus states, and responsive layout

## Run it

Open `index.html` directly in a browser, or serve the folder with any static server:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

Serving over HTTP is recommended: some browsers restrict `localStorage` for `file://` pages.

## Structure

- `index.html` — page structure and accessible landmarks
- `styles.css` — layout, theming, responsive rules, and animations
- `app.js` — `Store` (localStorage), controller actions, and DOM rendering

State is a single array of task objects (`id`, `text`, `completed`, `createdAt`, `completedAt`). Every action mutates state through a controller function, saves it, and re-renders both lists from that state. Task text is inserted with `textContent`, so task content is never interpreted as HTML.
