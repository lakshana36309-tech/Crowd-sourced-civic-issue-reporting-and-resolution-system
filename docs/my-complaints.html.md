# my-complaints.html — Browse & Track Complaints

> **Update:** the grid is now populated by `renderCitizenComplaints()` calling `apiGetComplaints()` (a `fetch` to `/api/complaints`, backed by Supabase Postgres) instead of reading `localStorage`. See [deployment-setup.md](deployment-setup.md). Search/filter still work client-side over the fetched list, same as described below.

## What this page is for

This page shows **every complaint** as a grid of cards, and lets the citizen search and filter through them to track status. Think of it as the "order history" page you'd see on a shopping website, but for civic complaints.

## What's on the page

- A **toolbar** with:
  - a search box ("Search by Complaint ID or Category")
  - a "Status" dropdown filter (All / Pending / In Progress / Resolved)
  - a "Category" dropdown filter (All / Road Damage / Garbage / ...)
- A **grid of complaint cards**. Each card shows: the image (or a category icon if no photo was attached), Complaint ID, category, location, date, a colored status badge, a short description, and the citizen's name.
- A **"View Details" button** on every card, which opens a popup (modal) with the full details of that one complaint.

## How search & filter work (in plain words)

Handled by `initMyComplaints()`, `renderCitizenComplaints()`, and `applyCitizenFilters()` in `script.js`:

1. When the page loads, `renderCitizenComplaints()` reads **all** complaints from `localStorage` once and keeps them in memory (a variable called `currentComplaintsCache`), then draws a card for every one of them.
2. As you type in the search box or change a dropdown, `applyCitizenFilters()` runs automatically (attached to the box's `input`/`change` events). It doesn't reload anything from storage — it just re-checks the same in-memory list against three simple rules:
   - Does the ID or category contain what you typed? (case-insensitive)
   - Does the status match the dropdown (if one is picked)?
   - Does the category match the dropdown (if one is picked)?
3. Only the complaints that pass **all** the checks get redrawn on screen. This is a classic "filter as you type" pattern, done entirely in the browser with no server round-trip.

## How the "View Details" popup works

Instead of adding a separate click listener to every single card (which would be wasteful and wouldn't work for cards added later), the page uses one technique called **event delegation**:

- One click listener is attached to the whole `document`.
- Whenever *anything* is clicked, it checks: "was the clicked thing (or something inside it) a `.view-complaint-btn`?"
- If yes, it reads that button's `data-id` attribute (e.g. `data-id="CMP003"`), looks up the full complaint object with `getComplaintById()`, and fills in the modal's fields before showing it.

This means the search box can completely rebuild the card grid at any time, and the "View Details" buttons on the *new* cards still work immediately, without needing to re-attach anything.

## How it connects to the rest of the project

- **Reads**: `localStorage` key `cr_complaints` (read-only — this page never changes complaint data, it's for citizens, not admins).
- If an Admin updates a complaint's status on `admin-dashboard.html`, the next time this page is opened (or refreshed) it will show the new status, because both pages ultimately read from the same `cr_complaints` data.
- Shares its card design (`buildComplaintCard()`) with the "Recent Complaints" section of `citizen-dashboard.html`.

## What to say if asked in viva

> "This page demonstrates client-side searching and filtering — all the complaint data is already in the browser, so instead of asking a server for results, we filter a JavaScript array in memory and instantly redraw the matching cards. We used event delegation for the 'View Details' buttons so that newly-filtered cards don't need extra event-listener setup."

## Things worth pointing out

- If a search/filter combination matches nothing, the page shows a friendly "No complaints found" empty state instead of an empty blank area.
- Colors for the status badge come from `statusBadgeClass()` — Pending = orange, In Progress = blue, Resolved = green — matching the color rules from the project brief.
