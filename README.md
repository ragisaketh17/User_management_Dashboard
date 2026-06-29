# UserFlow — User Management Dashboard

A clean, fully-featured User Management Dashboard built with **vanilla HTML, CSS, and JavaScript** (no frameworks, no build tools). It interacts with [JSONPlaceholder](https://jsonplaceholder.typicode.com/users) as the mock backend.

---

## Features

| Feature | Details |
|---|---|
| **View** | Fetches all 10 users from `/users` and displays them in a sortable table |
| **Add** | POSTs a new user; displayed locally until page refresh |
| **Edit** | PUTs updated user data; reflected immediately in the UI |
| **Delete** | DELETEs a user with a confirmation modal; removed from local state |
| **Search** | Debounced real-time full-text search across name, email, department, and ID |
| **Filter** | Filter popup for First Name, Last Name, Email, and Department with active chip indicators |
| **Sort** | Click any column header to sort asc/desc |
| **Pagination** | 10 / 25 / 50 / 100 items per page with ellipsis-aware page buttons |
| **Validation** | Client-side validation on all required fields before any API call |
| **Error handling** | API errors shown in-UI with a retry button; toast notifications for all actions |
| **Responsive** | Works down to mobile (320px); table columns collapse gracefully |

---

## Setup & Running

No build step required. Just open `index.html` in a browser.

### Option 1 — Double-click
Open `index.html` directly. Works in most modern browsers.

### Option 2 — Live Server (recommended, avoids CORS edge cases)

```bash
# Using VS Code Live Server extension — click "Go Live" in the status bar

# OR using Python
python3 -m http.server 8080
# then visit http://localhost:8080

# OR using Node
npx serve .
# then visit the URL shown in terminal
```

---

## Project Structure

```
user-management-dashboard/
├── index.html                  # Shell, all modals, table skeleton
└── src/
    ├── styles/
    │   └── main.css            # All styles — dark theme with CSS custom properties
    ├── services/
    │   └── api.js              # Thin fetch wrapper for JSONPlaceholder
    ├── utils/
    │   ├── validators.js       # Client-side form validation
    │   └── helpers.js          # Utilities: get(), debounce(), normalizeUser(), etc.
    └── components/
        ├── toast.js            # Toast notification system
        ├── modal.js            # Add/Edit (UserModal) + Delete (DeleteModal)
        ├── table.js            # Table rendering + action event delegation
        ├── pagination.js       # Ellipsis-aware pagination renderer
        └── filters.js          # Filter modal + active filter chips
    app.js                      # Root controller: state, render loop, CRUD orchestration
```

---

## Assumptions

- **JSONPlaceholder limitations**: The API simulates responses but doesn't persist data server-side. Add/Edit/Delete operations are reflected in local JavaScript state (survives navigation within the session; a page refresh resets to the API's original 10 users).
- **Department field**: JSONPlaceholder's `/users` response stores this as `company.name`. The app maps this to "Department" in the UI.
- **New user IDs**: JSONPlaceholder returns `id: 11` for all POST requests. The app uses `Date.now()` as a fallback to ensure local uniqueness when multiple users are added in a session.
- **No authentication**: This is a frontend-only dashboard connecting to a public mock API.

---

## Potential Improvements (Given More Time)

1. **Persist local state** in `localStorage` so edits survive page reloads.
2. **Inline row editing** — click a cell directly to edit without a modal.
3. **Column visibility toggle** — let users hide/show columns.
4. **Bulk actions** — select multiple rows to delete in one go.
5. **Export to CSV** — download current filtered/sorted view.
6. **Keyboard navigation** — full keyboard support within the data table.
7. **Dark/light theme toggle** — the CSS variable system makes this straightforward to add.
8. **Unit tests** — test validators, helpers, and filter logic with Jest or Vitest.
9. **Real backend** — replace JSONPlaceholder with a real REST API (Node/Express + PostgreSQL) for true persistence.
10. **Infinite scroll** as an alternative pagination mode.

---

## Challenges

- **Normalizing JSONPlaceholder data**: The API returns `name` as a single string (e.g. `"Leanne Graham"`) with no `firstName`/`lastName` split. The `normalizeUser()` helper handles this cleanly.
- **State management without a framework**: Keeping `localUsers` in sync across add/edit/delete while maintaining the sort/filter/search pipeline required careful ordering in the render loop.
- **Pagination correctness on delete**: After deleting the last item on a page, the current page number needs to be clamped to `maxPage` before re-rendering to avoid a blank table.
