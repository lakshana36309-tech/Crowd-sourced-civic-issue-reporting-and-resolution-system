# script.js — The Brain of the Whole Project

> **Update:** the "database layer" described below (`loadComplaints`, `saveComplaint`, `updateComplaintStatus`, `deleteComplaint`) has been replaced by `apiGetComplaints()`, `apiCreateComplaint()`, `apiUpdateComplaintStatus()`, `apiDeleteComplaint()` — thin `fetch()` wrappers around `/api/complaints`, a Node.js backend that reads/writes a real Postgres database on Supabase. Login/session, UI helpers, and the page router are unchanged. See [deployment-setup.md](deployment-setup.md) for the full architecture and the updated viva explanation.

## What this file is for

This is the **only JavaScript file** in the project, and it's loaded by all 6 HTML pages (`<script src="script.js"></script>` at the bottom of each). It does three jobs:

1. Stores and retrieves complaint data using the browser's `localStorage` (acting like a mini "database" that lives entirely inside the browser).
2. Handles login/logout ("who is currently using the app").
3. Decides what to draw on screen for whichever page is currently open, and reacts to clicks, typing, and form submissions.

Since there's no server, **everything the user does is really just JavaScript reading and writing to `localStorage`, then redrawing part of the page.**

## The most important idea: localStorage as a "fake database"

`localStorage` is a small storage box built into every browser. Anything saved there stays even after closing the tab, but it only exists on that one computer/browser. This project uses **three keys**:

| Key | What it holds |
|---|---|
| `cr_complaints` | A list (array) of every complaint, saved as JSON text |
| `cr_counter` | A single number — the last Complaint ID number used, so IDs keep counting up (`CMP001`, `CMP002`, ...) even after deletions |
| `cr_currentUser` | Who is currently "logged in" — `{ name: "...", role: "citizen" or "admin" }` |

Because `localStorage` can only store **text**, arrays and objects are converted to text with `JSON.stringify()` before saving, and converted back into real JavaScript objects with `JSON.parse()` when reading. You'll see this pattern everywhere: `loadComplaints()` and `persistComplaints()`.

## How the file is organized (section by section)

### 1. Complaint Data Functions
The "database layer" — every other part of the app goes through these functions instead of touching `localStorage` directly:

- `loadComplaints()` — reads and decodes the full complaint list.
- `persistComplaints(complaints)` — encodes and saves the full list back.
- `generateComplaintID()` — increases the counter by 1 and returns something like `"CMP007"`.
- `saveComplaint(data)` — builds a brand-new complaint object (forcing status to `"Pending"` and today's date), adds it to the front of the list, and saves it. Used only by the Report Issue page.
- `updateComplaintStatus(id, newStatus)` — finds one complaint by its ID and changes its status. Used only by the Admin Dashboard.
- `deleteComplaint(id)` — removes one complaint by ID. Used only by the Admin Dashboard.
- `getComplaintById(id)` — a simple lookup, used whenever a "View Details" popup needs to show one specific complaint.
- `initDummyData()` — the very first time the site is opened (when `cr_complaints` doesn't exist yet), this fills in 5 sample complaints so the project isn't empty on first run, exactly as the brief requires.

### 2. Session / Auth Helpers
The "who's logged in" layer:

- `setCurrentUser(name, role)` / `getCurrentUser()` — save/read the logged-in person.
- `logout()` — clears the login and sends the browser back to `login.html`.
- `requireRole('citizen')` or `requireRole('admin')` — the "bouncer" function. Every dashboard page calls this first; if the visitor isn't logged in as the right role, they're redirected to the login page before anything else on the page runs.

### 3. UI Helpers
Small reusable pieces used across many pages:

- `showNotification(message, type)` — creates the little toast popup in the top-right corner (green for success, red for error).
- `statusBadgeClass(status)` — turns a status like `"In Progress"` into the matching CSS class (`badge-progress`) so it gets the right color.
- `categoryIcon(category)` — turns a category name into an emoji icon (used when a complaint has no photo).
- `formatDate(isoDate)` — turns a stored date like `"2026-06-25"` into a readable one like `"25 Jun 2026"`.
- `escapeHtml(str)` — a small security habit: makes sure text typed by a user (like the description) can't accidentally be interpreted as HTML code when it's displayed. This prevents a category of bug/attack called *cross-site scripting*.

### 4. Navigation Toggles
`setupNavToggle()` makes the hamburger icon (☰) open/close the mobile menu, and makes the admin sidebar slide in/out on small screens. `hidePageLoader()` fades out the little loading spinner shown for a split second when a page first opens.

### 5–9. One "init" function per page
Each page has its own function that only runs on that page:

- `initLoginPage()` — role tab switching + handling both login forms.
- `initCitizenDashboard()` — calculates and displays the 4 stat numbers + recent complaints.
- `initReportIssue()` — handles the image preview and the form submission.
- `initMyComplaints()` — draws all complaint cards + wires up search/filter + the View Details popup.
- `initAdminDashboard()` — draws the stats + the table + wires up search/filter + View/Update/Delete buttons + the status-update popup.

### 10. The Router (the very bottom of the file)

This is the part that ties everything together:

```js
document.addEventListener('DOMContentLoaded', () => {
  initDummyData();
  setupNavToggle();

  const page = document.body.dataset.page;
  const routes = {
    login: initLoginPage,
    'citizen-dashboard': initCitizenDashboard,
    'report-issue': initReportIssue,
    'my-complaints': initMyComplaints,
    'admin-dashboard': initAdminDashboard
  };

  if (routes[page]) routes[page]();
  hidePageLoader();
});
```

In plain words: *"Once the page has fully loaded, look at the `data-page` attribute on the `<body>` tag (e.g. `data-page="admin-dashboard"`), and run the one JavaScript function that belongs to that specific page."* This is why the same `script.js` file can be shared by every page without conflicts — each page only "activates" its own small piece of logic.

## A typical journey through the code (example: reporting an issue)

1. Citizen opens `report-issue.html` → the router sees `data-page="report-issue"` → runs `initReportIssue()`.
2. `initReportIssue()` checks login with `requireRole('citizen')`, pre-fills the name field, and sets up the image preview and the form's `submit` event.
3. Citizen fills the form and clicks Submit → the submit handler validates the fields, then calls `saveComplaint(...)`.
4. `saveComplaint()` calls `generateComplaintID()`, builds the complaint object, and calls `persistComplaints()` to write it into `localStorage`.
5. `showSuccessModal()` displays the new ID in a popup.
6. Later, when Admin opens `admin-dashboard.html`, `initAdminDashboard()` calls `loadComplaints()` — which reads the **same** `localStorage` key — so the new complaint appears in the admin's table automatically, with no extra "syncing" step needed.

## What to say if asked in viva

> "script.js is organized in layers: a data layer that only knows how to read/write localStorage, a session layer for login state, some shared UI helper functions, and one 'init' function per page. A small router at the bottom reads a data-page attribute from the HTML and calls the right init function — that's how one shared JavaScript file can safely power six different pages without them interfering with each other."

## Things worth pointing out

- All the "action" buttons (View, Update, Delete, View Details) use **event delegation** — instead of attaching a click listener to every single button (which would break once the list is re-filtered and redrawn), one listener is attached to the whole page (`document.addEventListener('click', ...)`), and it checks what was clicked using `e.target.closest('.some-button-class')`. This is a standard technique for lists whose contents change dynamically.
- Every function has a clear, single job — this makes the file easy to explain function-by-function in a viva, since each one does exactly what its name says (`generateComplaintID`, `deleteComplaint`, `renderAdminTable`, etc.).
