# Project 3 — TypeSprint Timed Typing Test

A responsive typing-speed test built with HTML, CSS, and JavaScript.

## Features
- Hundredths-of-a-second timer that starts on the first input and cannot stack intervals.
- Live text matching, mistake counter, and Words Per Minute calculation.
- Border state feedback: grey (idle), blue (matching), red (mistake), green (complete).
- Progress bar based on the percentage of the passage typed.
- Five randomized passages and a reset button.
- Top-three fastest scores saved in `localStorage`.
- Responsive layout and accessible progress/status labels.

## Run locally
Open `index.html` in a browser. No build tools or dependencies are required.

## GitHub Pages
Push the contents of this folder to your project repository, then enable GitHub Pages from **Settings → Pages** and select the main branch/root folder. Add the published URL here once GitHub provides it:

`https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`

## Presentation topics
- **12 — Visual State Machine:** `setVisualState()` controls the test wrapper's border color for idle, matching, error, and completed states.
- **15 — Progress Bar:** `updateProgress()` calculates the typed-character percentage and updates the fill width and accessible progress value.
