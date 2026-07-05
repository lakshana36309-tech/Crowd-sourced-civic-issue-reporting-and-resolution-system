# login.html — The Login Page

## What this page is for

This page lets a visitor say **"I am a Citizen"** or **"I am an Admin"**, type a name, and enter the system. There is **no password check** — this is intentional, since the project brief says "No authentication is required. Use simple role selection for demonstration." It's a demo login, not a real security system.

## What's on the page

- A card in the center of the screen with the CivicConnect logo.
- A **role switch** — two tabs, "👤 Citizen" and "🛡️ Admin". Clicking a tab shows the matching form and hides the other one.
- **Citizen form**: one text box for "Your Name" and a "Login as Citizen" button.
- **Admin form**: one text box for "Admin Username" and a "Login as Admin" button.

## How the "login" actually works (in plain words)

There's no server, no database of users — everything happens in the browser:

1. You type a name and click the button.
2. JavaScript (function `initLoginPage()` in `script.js`) grabs whatever you typed.
3. It calls `setCurrentUser(name, role)`, which simply writes `{ name: "...", role: "citizen" or "admin" }` into the browser's `localStorage` under the key `cr_currentUser`.
4. A little green success toast pops up ("Welcome, ...!").
5. After half a second, the browser redirects you to `citizen-dashboard.html` or `admin-dashboard.html`.

From that point on, every other page checks `localStorage` to see "who is currently logged in" and "what role are they" — this is how the app "remembers" you without a real backend.

## How it connects to the rest of the project

- **Reads/writes**: `localStorage` key `cr_currentUser`.
- **Sends you to**: `citizen-dashboard.html` (if Citizen) or `admin-dashboard.html` (if Admin).
- Every dashboard page calls a guard function `requireRole('citizen')` or `requireRole('admin')` at the top of its script. If nobody is logged in (or the wrong role opened the page), that guard function silently bounces the visitor back to this login page.

## What to say if asked in viva

> "Since this is a prototype without a backend server, we simulate login using localStorage. The Login page doesn't verify a password — it just records which role the person chose, so the rest of the app knows whether to show the Citizen or Admin experience. This is explicitly allowed by the project requirement of 'simple role selection for demonstration'."

## Things worth pointing out

- Switching the role tab doesn't reload the page — it just shows/hides two different `<form>` blocks using plain CSS `display: none/block`, controlled by `initLoginPage()`.
- Logging in as Admin later, and then as Citizen again, simply **overwrites** the same `cr_currentUser` value — there's only ever one "logged in" person at a time, which is normal for a single-browser demo.
