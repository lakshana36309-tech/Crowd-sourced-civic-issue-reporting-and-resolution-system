# citizen-dashboard.html — The Citizen's Home Screen

> **Update:** complaints now come from `apiGetComplaints()` (a `fetch` to `/api/complaints`, backed by Supabase Postgres) instead of `localStorage`. See [deployment-setup.md](deployment-setup.md). The stat counting and "recent complaints" rendering below work exactly as described, just fed by the API instead of `localStorage`.

## What this page is for

This is the "home base" for a citizen after logging in — like a bank account's dashboard. It gives a quick summary of complaint activity and buttons to jump to the two main actions: reporting a new issue, or checking existing ones.

## What's on the page

1. **Navbar** — shows the logged-in citizen's name, plus links: Dashboard / Report Issue / My Complaints / Logout.
2. **Welcome Card** — "Welcome back, `<Name>`" with a shortcut button "+ Report New Issue".
3. **Stats Grid** — four number cards: **Total Complaints**, **Pending**, **In Progress**, **Resolved**.
4. **Action Buttons** — Report New Issue / My Complaints / Logout, repeated as plain buttons for easy access.
5. **Recent Complaints** — the 3 most recently submitted complaints, shown as cards (same visual card design used on the "My Complaints" page).

## How the numbers get filled in (in plain words)

When this page loads, the function `initCitizenDashboard()` in `script.js` runs automatically:

1. It first checks who's logged in with `requireRole('citizen')`. If nobody is logged in as a citizen, it redirects to the login page immediately.
2. It calls `loadComplaints()`, which reads the full list of complaints stored in `localStorage` (key `cr_complaints`) and turns it from text (JSON) back into a normal JavaScript array.
3. It counts how many complaints have status `"Pending"`, `"In Progress"`, and `"Resolved"` using simple `.filter()` calls, and writes those counts into the four stat cards.
4. It takes the first 3 complaints (`complaints.slice(0, 3)`) and builds HTML "cards" for them using the shared `buildComplaintCard()` function, then drops that HTML into the "Recent Complaints" section.

> Note: in this prototype, all citizens see the **same shared list of complaints** (there's no per-user private login), since there is no real backend account system — this keeps the demo simple while still fully showing the report → track → resolve workflow.

## How it connects to the rest of the project

- **Reads**: `localStorage` keys `cr_complaints` (all complaints) and `cr_currentUser` (who's logged in).
- **Links to**: `report-issue.html`, `my-complaints.html`, and back to `login.html` on Logout.
- Uses the shared complaint-card HTML/CSS that's also used on `my-complaints.html`, so a card looks identical in both places.

## What to say if asked in viva

> "This page is basically a summary screen. It doesn't create or change any data — it only reads the existing complaints from localStorage, counts them by status, and displays the most recent ones. All the real 'writing' of data happens on the Report Issue and Admin pages."

## Things worth pointing out

- If there are zero complaints (shouldn't normally happen because of the dummy data), the page shows a friendly "empty state" message instead of a blank grid — see `emptyStateHTML()` in `script.js`.
- The "Logout" button calls `logout()`, which deletes the `cr_currentUser` key from `localStorage` and sends the browser back to `login.html`.
