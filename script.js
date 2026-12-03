// Find the HTML elements we need to control.
const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originParagraph = document.querySelector("#origin-text p");
const resetButton = document.querySelector("#reset");
const timerDisplay = document.querySelector(".timer");
const statusDisplay = document.querySelector("#status");
const wpmDisplay = document.querySelector("#wpm");
const errorsDisplay = document.querySelector("#errors");
const scoreList = document.querySelector("#score-list");

// Paragraphs used for the typing test.
const paragraphs = [
    "The best way to improve your typing is to practice slowly and accurately every day.",
    "Small improvements become noticeable when you stay patient and continue practicing.",
    "Good programmers solve problems by breaking large tasks into smaller steps.",
    "A clear plan makes it easier to write code, test ideas, and fix mistakes.",
    "Consistent practice helps your fingers remember where each key is located."
];

// Timer and test variables.
let startTime = 0;
let timerId = null;
let testStarted = false;
let testFinished = false;
let errorCount = 0;

// This prevents one mistake from being counted repeatedly.
let wasIncorrect = false;


// Add a leading zero to numbers smaller than 10.
// Example: 5 becomes 05.
function addLeadingZero(number) {
    return number < 10 ? "0" + number : number;
}


// Convert milliseconds into minutes, seconds, and hundredths.
function formatTime(milliseconds) {
    const totalHundredths = Math.floor(milliseconds / 10);
    const hundredths = totalHundredths % 100;

    const totalSeconds = Math.floor(totalHundredths / 100);
    const seconds = totalSeconds % 60;
    const minutes = Math.floor(totalSeconds / 60);

    return `${addLeadingZero(minutes)}:${addLeadingZero(seconds)}:${addLeadingZero(hundredths)}`;
}


// Start the timer when the user begins typing.
function startTimer() {
    startTime = Date.now();

    timerId = setInterval(() => {
        const elapsedTime = Date.now() - startTime;
        timerDisplay.textContent = formatTime(elapsedTime);
    }, 10);
}


// Stop the timer.
function stopTimer() {
    clearInterval(timerId);
    timerId = null;
}


// Calculate Words Per Minute.
function updateWpm() {
    const elapsedSeconds = (Date.now() - startTime) / 1000;
    const typedCharacters = testArea.value.length;

    if (elapsedSeconds > 0) {
        const wordsPerMinute =
            (typedCharacters / 5) / (elapsedSeconds / 60);

        wpmDisplay.textContent = Math.round(wordsPerMinute);
    }
}


// Save the completed score.
function saveScore() {
    const scores = JSON.parse(
        localStorage.getItem("typingScores") || "[]"
    );

    scores.push({
        wpm: Number(wpmDisplay.textContent),
        time: timerDisplay.textContent
    });

    scores.sort((a, b) => b.wpm - a.wpm);

    localStorage.setItem(
        "typingScores",
        JSON.stringify(scores.slice(0, 3))
    );

    displayScores();
}


// Display saved scores.
function displayScores() {
    const scores = JSON.parse(
        localStorage.getItem("typingScores") || "[]"
    );

    scoreList.innerHTML = "";

    scores.forEach((score) => {
        const item = document.createElement("li");

        item.textContent =
            `${score.wpm} WPM - ${score.time}`;

        scoreList.appendChild(item);
    });
}


// Select a random paragraph.
function chooseRandomParagraph() {
    const randomIndex = Math.floor(
        Math.random() * paragraphs.length
    );

    originParagraph.textContent = paragraphs[randomIndex];
}


// Reset the test.
function resetTest() {
    stopTimer();

    testArea.value = "";
    timerDisplay.textContent = "00:00:00";
    wpmDisplay.textContent = "0";
    errorsDisplay.textContent = "0";

    statusDisplay.textContent =
        "Start typing when you are ready.";

    testWrapper.className = "test-wrapper";

    testStarted = false;
    testFinished = false;
    errorCount = 0;
    wasIncorrect = false;

    chooseRandomParagraph();
    testArea.focus();
}


// Check the user's typing.
function checkProgress() {
    const typedText = testArea.value;
    const targetText = originParagraph.textContent;

    // Start the timer after the first character is typed.
    if (!testStarted) {
        testStarted = true;
        startTimer();
    }

    updateWpm();

    if (typedText.length === 0) {
        testWrapper.className = "test-wrapper";
        return;
    }

    // Check whether the typed text matches the target text so far.
    const isCorrectSoFar =
        typedText === targetText.substring(0, typedText.length);

    if (!isCorrectSoFar) {
        testWrapper.className = "test-wrapper incorrect";
        statusDisplay.textContent =
            "There is a typing error.";

        // Count one error for one continuous mistake.
        if (!wasIncorrect) {
            errorCount++;
        }

        wasIncorrect = true;
        errorsDisplay.textContent = errorCount;

        return;
    }

    // The user has corrected the mistake or is typing correctly.
    wasIncorrect = false;

    /*
     * PRESENTATION TOPIC #5:
     * THE COMPLETION TRIGGER
     *
     * The timer stops only when the entire typed text
     * exactly matches the target text.
     */
    const isTestComplete = typedText === targetText;

    if (isTestComplete) {
        stopTimer();

        testFinished = true;
        testWrapper.className = "test-wrapper complete";
        statusDisplay.textContent =
            "Completed! Great job.";

        saveScore();
        return;
    }

    // The text is correct so far, but the test is not finished.
    testWrapper.className = "test-wrapper correct";
    statusDisplay.textContent =
        "Correct so far. Keep going.";
}


// Check the text whenever the user types.
testArea.addEventListener("input", () => {
    if (!testFinished) {
        checkProgress();
    }
});


// Start a new test when Start Over is clicked.
resetButton.addEventListener("click", resetTest);


// Prepare the page when it loads.
displayScores();
chooseRandomParagraph();
testArea.focus();