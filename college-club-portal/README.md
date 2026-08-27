# College Club Management Portal

A simple front-end web app to manage college clubs, members, events, attendance, and membership dues. No backend or build step required — data is stored in the browser's `localStorage`.

## Folder Structure
```
college-club-portal/
├── index.html   → Page structure
├── style.css    → All styling
├── script.js    → App logic (data, rendering, CRUD)
└── README.md    → This file
```

## How to Run (VS Code)
1. Open this folder in VS Code (`File > Open Folder...`).
2. Install the **Live Server** extension (if not already installed).
3. Right-click `index.html` → **Open with Live Server**.
   - Or just double-click `index.html` to open it directly in your browser.

## Features
- **Dashboard** — quick stats: total clubs, members, upcoming events, pending dues
- **Clubs** — add / edit / delete clubs, category, faculty advisor, status
- **Members** — add / edit / delete members, linked to a club, with roles
- **Events** — schedule events per club with date/venue, mark upcoming/done
- **Attendance** — take attendance per event for that club's members
- **Membership Dues** — track paid/pending dues per member

## Notes
- Data persists in your browser via `localStorage` — it will NOT sync across different browsers or devices.
- Clearing browser storage/cache will reset the data back to the seeded sample data.
- To reset manually: open DevTools Console and run `localStorage.removeItem('clubPortalData_v1')`, then refresh.
