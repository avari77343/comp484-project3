// TypeSprint — timed typing test
// The app uses the starter project's DOM structure and adds live metrics,
// visual states, randomized passages, and persistent top-three scores.

const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originParagraph = document.querySelector("#origin-text p");
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");
const statusLabel = document.querySelector("#status-label");
const progressFill = document.querySelector("#progress-fill");
const progressTrack = document.querySelector("#progress-track");
const progressValue = document.querySelector("#progress-value");
const wpmValue = document.querySelector("#wpm-value");
const errorValue = document.querySelector("#error-value");
const feedbackMessage = document.querySelector("#feedback-message");
const highScoresList = document.querySelector("#high-scores");
const confettiContainer = document.querySelector("#confetti-container");

// Topic 23: Audio objects load the two small sound files stored with the project.
const correctKeySound = new Audio("sounds/key-click.wav");
const errorBuzzSound = new Audio("sounds/error-buzz.wav");
correctKeySound.volume = 0.35;
errorBuzzSound.volume = 0.4;

// Five passages give each new round a different typing challenge.
const passages = [
    "The best way to improve a skill is to practice it with patience and curiosity. Small steps, repeated consistently, can lead to remarkable progress over time.",
    "A quiet morning can be the perfect time to focus. Make a plan, take one task at a time, and give your attention to the work right in front of you.",
    "Technology changes quickly, but clear communication remains important. Thoughtful words help people share ideas, solve problems, and build something useful together.",
    "Every great project begins with a simple idea. With careful planning, steady effort, and a willingness to learn, that idea can become something real.",
    "Creativity often appears when we try a new approach. Stay curious, experiment with possibilities, and remember that mistakes are part of learning."
];

const SCORE_STORAGE_KEY = "typesprint-top-scores";
const TIMER_INTERVAL = 10; // Update the clock every hundredth of a second.
let timerInterval = null;
let elapsedCentiseconds = 0;
let timerStartedAt = null;
let errorCount = 0;
let testFinished = false;
let previousInput = "";
let currentPassage = originParagraph.textContent;

// Add a leading zero so each part of the clock always has two digits.
function addLeadingZero(value) {
    return value < 10 ? `0${value}` : String(value);
}

// Convert elapsed centiseconds into the required 00:00:00 display.
function formatTime(centiseconds) {
    const totalSeconds = Math.floor(centiseconds / 100);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const hundredths = centiseconds % 100;
    return `${addLeadingZero(minutes)}:${addLeadingZero(seconds)}:${addLeadingZero(hundredths)}`;
}

function updateClock() {
    if (timerStartedAt === null || testFinished) return;
    elapsedCentiseconds = Math.floor((Date.now() - timerStartedAt) / TIMER_INTERVAL);
    theTimer.textContent = formatTime(elapsedCentiseconds);
    updateWpm();
}

// Start only one interval. Repeated input events must not stack timers.
function startTimer() {
    if (timerInterval !== null || testFinished) return;
    timerStartedAt = Date.now() - (elapsedCentiseconds * TIMER_INTERVAL);
    timerInterval = window.setInterval(updateClock, TIMER_INTERVAL);
}

function stopTimer() {
    if (timerInterval !== null) {
        window.clearInterval(timerInterval);
        timerInterval = null;
    }
    if (timerStartedAt !== null) {
        elapsedCentiseconds = Math.floor((Date.now() - timerStartedAt) / TIMER_INTERVAL);
    }
    theTimer.textContent = formatTime(elapsedCentiseconds);
}

// Standard WPM: (typed characters / 5) divided by elapsed minutes.
function updateWpm() {
    const elapsedSeconds = elapsedCentiseconds / 100;
    const typedCharacters = testArea.value.length;
    const wpm = elapsedSeconds > 0 ? Math.round((typedCharacters / 5) / (elapsedSeconds / 60)) : 0;
    wpmValue.textContent = String(Number.isFinite(wpm) ? wpm : 0);
}

// VISUAL STATE MACHINE (presentation topic 12):
// idle = neutral grey, matching = blue, mismatch = red, complete = green.
// All border changes are centralized here to keep the states consistent.
function setVisualState(state) {
    testWrapper.dataset.state = state;
    const stateColors = {
        idle: "#aab3c2",
        matching: "#3978e8",
        error: "#e05a55",
        complete: "#249b72"
    };
    testWrapper.style.borderColor = stateColors[state] || stateColors.idle;

    const labels = {
        idle: "Ready",
        matching: "In progress",
        error: "Check your typing",
        complete: "Completed"
    };
    statusLabel.textContent = labels[state] || labels.idle;
}

// PROGRESS BAR (presentation topic 15): compare the number of typed
// characters with the passage length, then update the bar and ARIA value.
function updateProgress() {
    const percentage = currentPassage.length === 0
        ? 0
        : Math.min(100, Math.round((testArea.value.length / currentPassage.length) * 100));
    progressFill.style.width = `${percentage}%`;
    progressValue.textContent = `${percentage}%`;
    progressTrack.setAttribute("aria-valuenow", String(percentage));
}

// Play a short sound for the newest character only. Backspace does not trigger a sound.
function playTypingSound(currentInput, oldInput) {
    if (currentInput.length <= oldInput.length) return;

    const newestIndex = currentInput.length - 1;
    const isNewestCharacterCorrect = currentInput[newestIndex] === currentPassage[newestIndex];
    const sound = isNewestCharacterCorrect ? correctKeySound : errorBuzzSound;
    sound.currentTime = 0;
    sound.play().catch(() => {
        // Some browsers block audio until the user interacts with the page.
    });
}

function recordMistakes(currentInput) {
    // Count newly entered/replaced mismatching characters. Backspacing alone
    // never increases the counter; it simply lets the user correct their text.
    if (currentInput.length > previousInput.length) {
        const addedCount = currentInput.length - previousInput.length;
        const startIndex = previousInput.length;
        for (let offset = 0; offset < addedCount; offset += 1) {
            const position = startIndex + offset;
            if (currentInput[position] !== currentPassage[position]) errorCount += 1;
        }
    } else if (currentInput.length === previousInput.length && currentInput !== previousInput) {
        // Replacing a character at the same length counts only if the new one is wrong.
        for (let index = 0; index < currentInput.length; index += 1) {
            if (currentInput[index] !== previousInput[index] && currentInput[index] !== currentPassage[index]) {
                errorCount += 1;
            }
        }
    }
    previousInput = currentInput;
    errorValue.textContent = String(errorCount);
}

function getSavedScores() {
    try {
        const savedScores = JSON.parse(localStorage.getItem(SCORE_STORAGE_KEY));
        return Array.isArray(savedScores) ? savedScores : [];
    } catch (error) {
        // If storage is unavailable or contains invalid JSON, start with no scores.
        return [];
    }
}

function saveScore() {
    const elapsedSeconds = Math.max(elapsedCentiseconds / 100, 0.01);
    const score = {
        time: elapsedCentiseconds,
        wpm: Math.round((currentPassage.length / 5) / (elapsedSeconds / 60)),
        date: new Date().toLocaleDateString()
    };
    const previousScores = getSavedScores();
    // A new high score is a finish that earns a place in the top-three list.
    const isNewHighScore = previousScores.length < 3
        || elapsedCentiseconds < Math.max(...previousScores.map((savedScore) => savedScore.time));
    const scores = [...previousScores, score]
        .sort((first, second) => first.time - second.time)
        .slice(0, 3);

    try {
        localStorage.setItem(SCORE_STORAGE_KEY, JSON.stringify(scores));
    } catch (error) {
        feedbackMessage.textContent = "Test complete! Your browser could not save this score.";
    }
    renderScores();
    return isNewHighScore;
}

function renderScores() {
    const scores = getSavedScores();
    highScoresList.replaceChildren();

    if (scores.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.className = "empty-score";
        emptyItem.textContent = "Finish a test to record your first score.";
        highScoresList.appendChild(emptyItem);
        return;
    }

    scores.forEach((score, index) => {
        const item = document.createElement("li");
        item.className = "score-item";
        const rank = document.createElement("span");
        rank.className = "score-rank";
        rank.textContent = `0${index + 1}`;
        const date = document.createElement("span");
        date.className = "score-date";
        date.textContent = score.date;
        const time = document.createElement("strong");
        time.className = "score-time";
        time.textContent = formatTime(score.time);
        const speed = document.createElement("span");
        speed.className = "score-speed";
        speed.textContent = `${score.wpm} WPM`;
        item.append(rank, date, time, speed);
        highScoresList.appendChild(item);
    });
}

// TOPIC 27: Build a lightweight confetti burst with CSS animations (no library needed).
function launchConfetti() {
    const confettiColors = ["#3978e8", "#65b6cb", "#f3b84b", "#e879a8", "#249b72", "#9b82e8"];
    confettiContainer.replaceChildren();

    for (let pieceNumber = 0; pieceNumber < 70; pieceNumber += 1) {
        const piece = document.createElement("span");
        piece.className = "confetti-piece";
        piece.style.left = `${Math.random() * 100}%`;
        piece.style.backgroundColor = confettiColors[pieceNumber % confettiColors.length];
        piece.style.setProperty("--fall-distance", `${220 + Math.random() * 420}px`);
        piece.style.setProperty("--spin", `${Math.random() * 900 - 450}deg`);
        piece.style.animationDelay = `${Math.random() * 350}ms`;
        piece.style.animationDuration = `${1800 + Math.random() * 900}ms`;
        confettiContainer.appendChild(piece);
    }

    window.setTimeout(() => confettiContainer.replaceChildren(), 3300);
}

function finishTest() {
    if (testFinished) return;
    testFinished = true;
    stopTimer();
    updateProgress();
    updateWpm();
    setVisualState("complete");
    statusLabel.textContent = "Completed";
    feedbackMessage.textContent = `Excellent work! You finished in ${formatTime(elapsedCentiseconds)}.`;
    testArea.disabled = true;
    const earnedHighScore = saveScore();
    if (earnedHighScore) {
        feedbackMessage.textContent = `New high score! You finished in ${formatTime(elapsedCentiseconds)}.`;
        launchConfetti();
    }
}

function checkInput() {
    if (testFinished) return;
    const typedText = testArea.value;
    const oldInput = previousInput;

    if (typedText.length > 0) startTimer();
    playTypingSound(typedText, oldInput);
    recordMistakes(typedText);
    updateProgress();
    updateWpm();

    // substring() checks whether the complete typed string matches the same
    // number of characters at the beginning of the origin passage.
    const expectedText = currentPassage.substring(0, typedText.length);
    if (typedText === currentPassage) {
        finishTest();
    } else if (typedText === expectedText) {
        setVisualState(typedText.length === 0 ? "idle" : "matching");
        feedbackMessage.textContent = "Looking good. Keep going!";
    } else {
        setVisualState("error");
        feedbackMessage.textContent = "A character doesn't match. You can backspace and correct it.";
    }
}

function chooseRandomPassage() {
    // Pick a different passage when possible so reset feels like a new round.
    const choices = passages.filter((passage) => passage !== currentPassage);
    const pool = choices.length > 0 ? choices : passages;
    return pool[Math.floor(Math.random() * pool.length)];
}

function resetTest() {
    if (timerInterval !== null) window.clearInterval(timerInterval);
    timerInterval = null;
    timerStartedAt = null;
    elapsedCentiseconds = 0;
    errorCount = 0;
    testFinished = false;
    previousInput = "";
    currentPassage = chooseRandomPassage();

    originParagraph.textContent = currentPassage;
    testArea.value = "";
    testArea.disabled = false;
    theTimer.textContent = "00:00:00";
    wpmValue.textContent = "0";
    errorValue.textContent = "0";
    progressFill.style.width = "0%";
    progressValue.textContent = "0%";
    progressTrack.setAttribute("aria-valuenow", "0");
    feedbackMessage.textContent = "New passage loaded. Start typing when you're ready.";
    setVisualState("idle");
    testArea.focus();
}

// Input catches typing, paste, mobile keyboards, and other value changes.
testArea.addEventListener("input", checkInput);
resetButton.addEventListener("click", resetTest);

// Load saved scores and initialize the first round.
renderScores();
setVisualState("idle");
updateProgress();
