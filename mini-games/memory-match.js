
// =================================
// MEMORY MATCH GAME
// =================================

// Six pairs of cards.
const memorySymbols = [
    "🔥", "🌊", "⚡",
    "🐉", "🌳", "🏹"
];

let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let lockBoard = false;

// Start or restart the game.
function startMemoryGame() {

    // Reset game information.
    cards = [...memorySymbols, ...memorySymbols];

    flippedCards = [];
    matchedPairs = 0;
    moves = 0;
    lockBoard = false;

    document.getElementById("moves").textContent = moves;
    document.getElementById("matches").textContent = matchedPairs;
    document.getElementById("game-message").textContent = "";

    // Shuffle the cards.
    cards.sort(() => Math.random() - 0.5);

    // Display the cards.
    const board = document.getElementById("memory-board");
    board.innerHTML = "";

    cards.forEach((symbol, index) => {

        const card = document.createElement("button");

        card.className = "memory-card";
        card.textContent = "❔";
        card.dataset.symbol = symbol;
        card.dataset.index = index;

        card.addEventListener("click", () => flipCard(card));

        board.appendChild(card);
    });
}

// Flip a selected card.
function flipCard(card) {

    // Prevent invalid clicks.
    if (
        lockBoard ||
        card.classList.contains("matched") ||
        flippedCards.includes(card)
    ) {
        return;
    }

    // Reveal the card.
    card.textContent = card.dataset.symbol;
    flippedCards.push(card);

    // Check when two cards are flipped.
    if (flippedCards.length === 2) {

        moves++;

        document.getElementById("moves").textContent = moves;

        checkMatch();
    }
}

// Check whether the two cards match.
function checkMatch() {

    const [firstCard, secondCard] = flippedCards;

    if (firstCard.dataset.symbol === secondCard.dataset.symbol) {

        // Keep matching cards revealed.
        firstCard.classList.add("matched");
        secondCard.classList.add("matched");

        matchedPairs++;

        document.getElementById("matches").textContent = matchedPairs;

        flippedCards = [];

        // Check whether all pairs are found.
        if (matchedPairs === 6) {
            finishMemoryGame();
        }

    } else {

        // Temporarily prevent more clicks.
        lockBoard = true;

        setTimeout(() => {

            firstCard.textContent = "❔";
            secondCard.textContent = "❔";

            flippedCards = [];
            lockBoard = false;

        }, 1000);
    }
}

// Finish the game and award Coins.
function finishMemoryGame() {

    document.getElementById("game-message").textContent =
        "🎉 You found all 6 pairs! You earned 50 Coins!";

    // Prevent additional card clicks.
    lockBoard = true;

    // Award Coins.
    let coins = Number(localStorage.getItem("myGameCoins")) || 0;

    coins += 50;

    localStorage.setItem("myGameCoins", coins);
}

// Automatically start the game.
startMemoryGame();
