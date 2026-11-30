# Mood Tracker

A lightweight mood journal built with plain HTML, CSS, and JavaScript. Choose a mood, add optional symptom notes, and review entries in the calendar and log.

## Features

- Six mood choices with supportive feedback.
- Optional symptom checkboxes.
- Calendar navigation and a chronological entry list.
- Browser `localStorage` persistence.
- Responsive page styling and optional background audio.

## Run locally

The app has no build step or package dependencies.

1. Clone the repository.
2. Serve the repository root with a static file server (for example, `npx serve .`).
3. Open the local URL and use `index.html`.

Serving over HTTP is recommended so browser behavior is consistent. The optional background audio may be blocked by browsers until the visitor interacts with the page.

## Data and privacy

Entries are stored in the browser's `localStorage` under `moodHistory`. They stay in that browser profile and are not synchronized to an account or server. Clearing browser site data removes them. This is a personal reflection tool, not a medical record or diagnostic service.

## Project files

- `index.html` — mood form, calendar, log, and audio element
- `style.css` — responsive visual design
- `script.js` — entry storage, feedback, and calendar behavior
- `test.html` — separate standalone experiment; the main app is `index.html`
- `gray-floral.png`, `wild-flowers.png`, and the MP3 — page media

## Known scope

The current app is a single-user, single-browser journal. It has no account system, cloud backup, data export, or cross-device sync.
