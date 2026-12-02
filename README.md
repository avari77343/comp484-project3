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


## Presentation features: Topics 23 and 27

- **23. Keyboard Sound Effects:** `script.js` creates two `Audio` objects that load `sounds/key-click.wav` and `sounds/error-buzz.wav`. A newly typed correct character plays the click; a newly typed incorrect character plays the buzz. Backspace does not play a sound.
- **27. Confetti Celebration:** When a completed test earns a place in the top-three high scores, `launchConfetti()` creates small elements and the `confetti-fall` CSS animation makes them fall across the screen. This uses CSS and the DOM, so no external confetti library is required.

Keep the `sounds` folder next to `index.html`, `script.js`, and `style.css` when uploading the project to GitHub.
