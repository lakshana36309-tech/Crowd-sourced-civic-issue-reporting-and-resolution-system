# admin-dashboard.html — The Admin Control Panel

> **Update:** status updates and deletes now call `apiUpdateComplaintStatus()` / `apiDeleteComplaint()`, which `PATCH`/`DELETE` to `/api/complaints/:id` — a serverless function backed by Supabase Postgres — instead of touching `localStorage` directly. See [deployment-setup.md](deployment-setup.md). The table/stat rendering and filtering logic below is unchanged, just fed by the API.

## What this page is for

This is the page for the municipal staff/admin — it shows **every** complaint from every citizen in one professional table, with the power to view full details, change a complaint's status, or delete it entirely. It's built in the "government dashboard" style with a dark sidebar, like an admin panel you'd see in real municipal software.

## What's on the page

1. **Sidebar** (dark navy, left side) — logo, "Dashboard" link, "Logout" button.
2. **Top bar** — page title and the admin's name.
3. **Stats Grid** — Total / Pending / In Progress / Resolved counts, across *all* citizens (unlike the citizen dashboard, there's no per-user split here — admin sees everything).
4. **Toolbar** — search box (by ID, citizen name, or location) plus Status and Category filters, same idea as the citizen's "My Complaints" page.
5. **Table** — one row per complaint, with columns: Complaint ID, Citizen Name, Category, Location, Date, Status (as a colored badge), and an **Actions** column with three buttons: **View**, **Update**, **Delete**.
6. **Complaint Details / Update Status Modal** — a popup that shows full complaint info (including the photo) and lets the admin change the status using a dropdown, then click "Save Changes".

## How it works (in plain words)

Handled mainly by `initAdminDashboard()`, `renderAdminTable()`, `applyAdminFilters()`, `openAdminModal()`, and `setupAdminModal()` in `script.js`:

1. **Guard check** — `requireRole('admin')` makes sure only someone who logged in as Admin can see this page; a Citizen trying to open this URL directly gets bounced to the login page.
2. **Stats** — `renderAdminStats()` reads all complaints and counts them by status, same technique as the citizen dashboard.
3. **Table** — `renderAdminTable()` builds one `<tr>` row per complaint with `View`/`Update`/`Delete` buttons, each carrying the complaint's ID in a `data-id` attribute.
4. **Search & Filter** — exactly the same "filter an in-memory array as you type" approach used on the My Complaints page, just applied to the table instead of cards.
5. **View / Update button** — both open the *same* modal (`openAdminModal`); the only difference is that clicking "Update" also puts the keyboard focus straight into the status dropdown, since that's usually what the admin wants to change.
6. **Save Changes button** — reads whatever status is currently selected in the dropdown and calls `updateComplaintStatus(id, newStatus)`, which finds that complaint inside the array, changes its `.status` field, and saves the whole array back to `localStorage`. The table and stats are then redrawn to reflect the change immediately.
7. **Delete button** — asks for confirmation with a plain browser `confirm()` popup ("Delete complaint CMP004? This action cannot be undone."), and if confirmed, calls `deleteComplaint(id)`, which removes that one complaint from the array and saves the rest back.

## How it connects to the rest of the project

- **Reads & writes**: `localStorage` key `cr_complaints` — this is the *only* page that can change a complaint's status or delete a complaint. Citizens can only create (Report Issue) and view (My Complaints).
- Any status change made here is **immediately visible** to citizens the next time they open or refresh `citizen-dashboard.html` or `my-complaints.html`, because both simply re-read the same shared `cr_complaints` data — this is what the project brief calls "Citizen dashboard should immediately reflect updated status."

## What to say if asked in viva

> "The Admin Dashboard is the 'write' side of the app for status changes — it's the only page where updateComplaintStatus() and deleteComplaint() get called. Since all data lives in the same browser's localStorage, as soon as the admin saves a new status, it's already there the next time a citizen page loads — there's no syncing needed because it's really just one shared array being read from different pages."

## Things worth pointing out

- The View/Update/Delete buttons use event delegation (one listener on `document`) exactly like the "View Details" button on the citizen side — see `my-complaints.html.md` for how that pattern works.
- The sidebar collapses into a slide-out menu on mobile screens (`.sidebar-toggle` hamburger button), handled by the shared `setupNavToggle()` function.
