# report-issue.html — The Complaint Form

> **Update:** submitting now calls `apiCreateComplaint()`, which `POST`s to `/api/complaints` — a serverless function that inserts the row into a Supabase Postgres table — instead of writing straight to `localStorage`. See [deployment-setup.md](deployment-setup.md). The image is still Base64-encoded client-side and stored as text, just now in the database instead of `localStorage`.

## What this page is for

This is where a citizen actually **creates a new complaint**. It's the single most important form in the project — everything else in the app exists to display or manage what gets submitted here.

## What's on the page

A form with these fields:

- **Citizen Name** — pre-filled automatically with whatever name was used at login (but still editable).
- **Issue Category** — a dropdown with the 8 fixed categories (Road Damage, Garbage, Water Leakage, Street Light, Drainage Issue, Traffic Signal, Public Toilet, Others).
- **Location** — free text, e.g. "MG Road, Near City Mall".
- **Description** — a text area to describe the problem.
- **Upload Image** — an optional photo. Clicking the dashed upload box opens the file picker; once you choose an image, it's shown as a preview right there on the page.
- **Submit Complaint** button.

After submitting, a **success popup (modal)** appears showing the newly generated Complaint ID (e.g. `CMP006`), with buttons to view "My Complaints" or report another issue.

## How submission works (in plain words)

This all happens inside `initReportIssue()` in `script.js`:

1. **Guard check** — like every citizen page, it first confirms someone is logged in as a citizen (`requireRole('citizen')`).
2. **Image preview** — when you pick a photo, JavaScript's `FileReader` reads the image file and converts it into a long piece of text called a "Data URL" (basically the image encoded as text). This text is temporarily kept in a variable called `imageDataUrl`. This is why the spec calls it "Upload Image (Preview only)" — there's no real server to upload to, so the image just lives inside the browser.
3. **On Submit**:
   - The form checks that Name, Category, Location, and Description are all filled in; if not, it shows a red error toast and stops.
   - It calls `saveComplaint({...})`, which:
     - Calls `generateComplaintID()` to make the next ID in sequence (`CMP001`, `CMP002`, ... — it keeps a running counter in `localStorage` under `cr_counter` so IDs never repeat, even after some complaints are deleted).
     - Builds a full complaint object: id, citizen name, category, location, description, image, today's date, and status forced to `"Pending"`.
     - Adds it to the **front** of the complaints array (so newest shows first) and saves the whole array back to `localStorage` (key `cr_complaints`).
   - The success modal pops up showing the new Complaint ID.
   - The form resets itself, ready for another report.

## How it connects to the rest of the project

- **Writes to**: `localStorage` keys `cr_complaints` (adds one new complaint) and `cr_counter` (increments by 1).
- Once saved, the new complaint **instantly becomes visible** everywhere else — My Complaints, Citizen Dashboard stats, and the Admin table — because they all just re-read the same `cr_complaints` data whenever their page loads.

## What to say if asked in viva

> "This form doesn't send data to any server — it builds a JavaScript object out of the form fields and saves it straight into the browser's localStorage as JSON. The image is converted to a Base64 text string using the FileReader API so it can be stored and previewed without needing file storage or a backend."

## Things worth pointing out

- `generateComplaintID()` is what guarantees IDs look like `CMP001`, `CMP002`, `CMP003`... it pads the number with leading zeros using `.padStart(3, '0')`.
- The Submit button briefly shows a small spinner and disables itself while "submitting" (a `setTimeout` of 500ms) purely to make the interaction feel real — there's no actual network delay to wait for.
