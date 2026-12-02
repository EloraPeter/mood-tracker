# Mood Tracker

A lightweight, responsive mood journal built with plain HTML, CSS, and JavaScript. Choose a mood, add optional body or energy notes, and review check-ins in the calendar and journal. The app is designed for personal reflection, not medical assessment.

## Features

- Six mood choices with supportive feedback.
- Optional symptom checkboxes.
- Calendar navigation and a chronological entry list.
- Keyboard-accessible calendar day buttons and month navigation.
- Browser `localStorage` persistence using structured timestamps.
- JSON export so entries can be backed up or moved by the user.
- Responsive layout, reduced-motion support, and optional user-controlled background audio.
- Existing entries saved by earlier versions remain readable.

## Run locally

The app has no build step or runtime dependencies. Node.js is only needed to run its checks.

1. Clone the repository.
2. Serve the repository root with a static file server (for example, `npx serve .`).
3. Open the local URL and use `index.html`.

Run the data-layer checks with `npm test`.

Serving over HTTP is recommended so browser behavior is consistent. The optional background audio may be blocked by browsers until the visitor interacts with the page.

## Data and privacy

Entries are stored in the browser's `localStorage` under `moodHistory`. They stay in that browser profile and are not synchronized to an account or server. The Export button downloads a JSON copy to a location chosen by the user. Clearing browser site data removes the local copy, so export it first if you want a backup. Data is not encrypted by this app and may be visible to anyone with access to the browser profile. Do not enter information you do not want stored on this device. This is a personal reflection tool, not a medical record or diagnostic service.

## Project files

- `index.html` — accessible mood form, calendar, journal, and optional audio controls
- `style.css` — responsive visual design and reduced-motion handling
- `journal-data.js` — validation, legacy entry migration, and local-storage helpers
- `script.js` — check-in, calendar, journal, and export interactions
- `tests/journal-data.test.cjs` — data migration and storage tests
- `test.html` — older standalone experiment; the maintained app is `index.html`
- `gray-floral.png`, `wild-flowers.png`, and the MP3 — page media

## Known scope

The current app is a single-user, single-browser journal. It has no account system, cloud backup, or automatic cross-device sync. Exported JSON files are not encrypted by the app; keep them somewhere private.
