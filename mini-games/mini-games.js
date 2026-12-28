// Open the selected mini-game.
function openGame(game) {

    const gamePages = {
        memory: "memory-match.html",
        guess: "guess-card.html",
        trivia: "card-trivia.html",
        reaction: "reaction-challenge.html"
    };

    // Open the selected game.
    window.location.href = gamePages[game];
}

// Return to the main menu.
function goBack() {
    window.location.href = "../index.html";
}