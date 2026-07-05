# index.html — The Landing Page

## What this page is for

This is the **first page** anyone sees when they open the project — think of it like the reception area of a government office. It doesn't do any real work with data; it's a welcome/marketing page whose only job is to explain the project and guide the visitor to the Login page.

## What's on the page (top to bottom)

1. **Navbar** — the logo "CivicConnect", and links to "About", "Features", and a "Login" button.
2. **Hero Section** — the big blue/green gradient banner with the heading "Report. Track. Resolve." and two buttons: "Get Started" and "Learn More". Both eventually lead to `login.html`.
3. **About Section** — two cards explaining *why* the project exists (Our Mission) and *how* it works (How It Works), in plain sentences.
4. **Features Section** — 8 small cards, each with an icon and a one-line description (Easy Reporting, Live Dashboard, Search & Filter, etc.). This is just static text — no JavaScript logic here, it's pure HTML/CSS layout.
5. **Call-to-Action Section** — a second reminder to log in.
6. **Footer** — copyright text and quick links.

## How it connects to the rest of the project

- Every "Login" button/link points to `login.html` using a plain `<a href="login.html">` tag. That's the only "workflow" logic on this page.
- It loads `style.css` for all the visual styling and `script.js` at the bottom (mainly for the hamburger menu toggle on mobile, and to seed the dummy complaint data into `localStorage` the very first time the whole site is opened — see `script.js.md`).

## What to say if asked in viva

> "This is a static landing page built with plain HTML and CSS. It introduces the project and its features, then funnels the user to the Login page. There's no data logic here — the real functionality starts once the user picks a role and logs in."

## Things worth pointing out

- The `<body data-page="landing">` attribute is a small trick used across every page — `script.js` reads this attribute to decide *which* page-specific JavaScript function to run (see the "Router" section in `script.js.md`).
- The hero gradient, card hover animations, and responsive grid are all done with **CSS only** — no external design framework (like Bootstrap) was used, per the project's constraints.
