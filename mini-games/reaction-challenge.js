
// =================================
// REACTION CHALLENGE GAME
// =================================

let reactionRound = 0;
let bestReactionTime = null;
let reactionStartTime = 0;
let reactionTimer = null;

let gameActive = false;
let waitingForGreen = false;
let canReact = false;

// Start the game.
function startReactionGame() {

    clearTimeout(reactionTimer);

    reactionRound = 0;
    bestReactionTime = null;

    gameActive = true;
    waitingForGreen = false;
    canReact = false;

    document.getElementById("reaction-round").textContent = "0";
    document.getElementById("best-time").textContent = "--";
    document.getElementById("reaction-result").textContent = "";

    nextReactionRound();
}

// Prepare the next round.
function nextReactionRound() {

    canReact = false;
    waitingForGreen = true;

    const box = document.getElementById("reaction-box");
    const message = document.getElementById("reaction-message");
    const button = document.getElementById("reaction-button");

    box.className = "reaction-box waiting";

    message.textContent = "Wait for GREEN...";
    button.textContent = "Wait...";
    button.disabled = true;

    // Random delay between 2 and 5 seconds.
    const delay = Math.floor(Math.random() * 3000) + 2000;

    reactionTimer = setTimeout(() => {

        if (!gameActive) return;

        box.className = "reaction-box ready";

        message.textContent = "CLICK NOW!";
        button.textContent = "CLICK!";
        button.disabled = false;

        waitingForGreen = false;
        canReact = true;

        reactionStartTime = performance.now();

    }, delay);
}

// Handle button clicks.
function handleReactionClick() {

    const box = document.getElementById("reaction-box");
    const message = document.getElementById("reaction-message");
    const button = document.getElementById("reaction-button");

    // Start or restart the game.
    if (!gameActive) {
        startReactionGame();
        return;
    }

    // Clicking too early.
    if (waitingForGreen) {

        clearTimeout(reactionTimer);

        gameActive = false;
        waitingForGreen = false;

        box.className = "reaction-box too-early";

        message.textContent = "Too early! You failed this game.";

        button.textContent = "Try Again";
        button.disabled = false;

        document.getElementById("reaction-result").textContent =
            "You reached round " + reactionRound + "/5.";

        return;
    }

    // Move to the next round after a successful reaction.
    if (!canReact) {
        nextReactionRound();
        return;
    }

    // Record reaction time.
    canReact = false;

    const reactionTime = Math.round(
        performance.now() - reactionStartTime
    );

    reactionRound++;

    if (
        bestReactionTime === null ||
        reactionTime < bestReactionTime
    ) {
        bestReactionTime = reactionTime;
    }

    document.getElementById("reaction-round").textContent =
        reactionRound;

    document.getElementById("best-time").textContent =
        bestReactionTime + " ms";

    box.className = "reaction-box";

    message.textContent = reactionTime + " ms!";

    button.textContent = "Next Round";
    button.disabled = false;

    // Finish after five rounds.
    if (reactionRound === 5) {
        finishReactionGame();
    }
}

// Finish the game.
function finishReactionGame() {

    gameActive = false;

    const box = document.getElementById("reaction-box");
    const message = document.getElementById("reaction-message");
    const button = document.getElementById("reaction-button");

    box.className = "reaction-box ready";

    message.textContent = "🏆 All 5 rounds completed!";

    button.textContent = "Play Again";
    button.disabled = false;

    document.getElementById("reaction-result").textContent =
        "Your best reaction time was " + bestReactionTime +
        " ms! You earned 50 Coins!";

    // Award Coins.
    let coins = Number(localStorage.getItem("myGameCoins")) || 0;

    coins += 50;

    localStorage.setItem("myGameCoins", coins);
}

