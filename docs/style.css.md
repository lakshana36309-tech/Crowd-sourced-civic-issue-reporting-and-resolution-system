# style.css — The Visual Design of the Whole Project

## What this file is for

This is the **one and only stylesheet** used by all 6 HTML pages. Instead of copying styles into every page, every page has a single line `<link rel="stylesheet" href="style.css">` in its `<head>`, and this file controls how *everything* looks — colors, spacing, cards, buttons, the table, the modal popups, and how the layout rearranges itself on a phone screen. No Bootstrap, Tailwind, or any external CSS library was used — every rule here was hand-written.

## How it's organized (read top to bottom)

The file is split into numbered sections with comments, roughly in the order a page is built:

1. **Variables (`:root { ... }`)** — this is the most important section to explain in a viva. It defines the color palette *once* as CSS custom properties (variables), e.g.:
   ```css
   --primary: #2563EB;   /* the main blue used everywhere */
   --secondary: #10B981; /* the green used for success/secondary actions */
   --bg: #F8FAFC;        /* the light gray page background */
   ```
   Every other rule in the file then reuses these instead of hardcoding colors, e.g. `background: var(--primary);`. This means the entire color scheme of the whole project can be changed by editing just these few lines at the top — that's the whole point of using variables.
2. **Reset & Base** — removes the browser's default margins/paddings and sets the base font, so the design looks consistent across different browsers.
3. **Buttons** — the `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-outline`, `.btn-danger` classes used on every button in the project. Notice they all share the base `.btn` class for shape/padding, and only change background/text color for their "flavor".
4. **Navbar** (public/citizen pages) and **Sidebar** (admin pages) — two different navigation styles, since the admin experience is meant to feel like a "control panel" (dark sidebar) while the citizen experience feels more like a normal website (top navbar).
5. **Hero Section** — the big gradient banner on the landing page.
6. **Sections / Feature Cards / About Cards** — generic reusable grid + card styling used on the landing page.
7. **Footer** — the dark footer at the bottom of most pages.
8. **Dashboard Stat Cards** — the 4 colored-border number cards (`.stat-card`, with `.pending`, `.progress`, `.resolved` variants for the colored left border).
9. **Complaint Cards** — the card design used for individual complaints (on My Complaints and the citizen dashboard's "Recent Complaints").
10. **Status Badges** (`.badge-pending`, `.badge-progress`, `.badge-resolved`) — the small colored pill labels showing a complaint's status. Colors map exactly to the brief: Pending = orange, In Progress = blue, Resolved = green.
11. **Admin Layout / Table** — the sidebar + table styling specific to the Admin Dashboard.
12. **Modal** — the popup window styling (used for Complaint Details, Update Status, and the Report Issue success message). Modals are hidden by default (`display: none`) and only shown when JavaScript adds a `.show` class to them (`display: flex`).
13. **Toast Notifications** — the small "success/error" message boxes that slide in from the top-right corner.
14. **Empty State / Loading Spinner** — friendly placeholders for "no data found" and the brief loading spinner shown while a page first loads.
15. **Animations (`@keyframes`)** — small fade/slide effects used across cards, toasts, and the modal, defined once and reused via `animation: fadeInUp 0.4s ease;` etc.
16. **Responsive Media Queries** (`@media (max-width: ...)`) — at the very bottom. These rules kick in automatically when the browser window (or phone screen) gets narrower than 1024px, 768px, or 480px, and rearrange grids into fewer columns, hide the desktop nav links in favor of a hamburger menu, and shrink paddings.

## What to say if asked in viva

> "We used CSS custom properties (variables) to define our color palette once, so the entire look of the site is controlled from a handful of lines. The layout uses CSS Grid and Flexbox for responsiveness instead of a framework, and media queries at the bottom adapt the design for tablets and phones. Interactive elements like the modal and toast notifications are just plain `div`s that are hidden by default and revealed by toggling a single CSS class from JavaScript."

## Things worth pointing out

- Nothing in this file does anything by itself — it only reacts to HTML classes and JavaScript-added classes (like `.show` on a modal, or `.mobile-open` on the nav menu). CSS never decides *when* something should appear; JavaScript decides that, CSS just defines *what it looks like* once it does.
- The whole file is fewer than 30 top-level sections and is meant to be readable top-to-bottom like a story: variables → base styles → components → layout → responsiveness.
