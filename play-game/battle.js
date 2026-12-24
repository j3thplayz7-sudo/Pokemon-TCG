
/* =================================
   NPC INFORMATION
================================= */

const npcs = [
    {
        name: "Football Fan",
        theme: "Footballers",
        reward: 100,
        cards: ["Striker", "Goalkeeper", "Midfielder", "Captain", "Winger"]
    },
    {
        name: "Roblox Kid",
        theme: "Roblox Developers and Admins",
        reward: 200,
        cards: ["Game Developer", "Builder", "Admin", "Scripter", "Creator"]
    },
    {
        name: "Reddit User",
        theme: "Memes",
        reward: 350,
        cards: ["Meme Lord", "Keyboard Warrior", "Reddit Mod", "Troll", "Upvote King"]
    },
    {
        name: "Discord Moderator",
        theme: "Anime",
        reward: 500,
        cards: ["Anime Hero", "Shadow Warrior", "Demon Slayer", "Anime Master", "Final Form"]
    },
    {
        name: "Ultimate Bum",
        theme: "All Themes",
        reward: 1000,
        cards: ["Legendary Footballer", "Roblox Admin", "Meme King", "Anime Legend", "Ultimate Champion"]
    }
];


/* =================================
   BATTLE SETTINGS
================================= */

// Read the NPC ID from the page URL.
// If no ID is provided, use Football Fan.
const urlParams = new URLSearchParams(window.location.search);
const npcId = Number(urlParams.get("npc") || 0);

const opponent = npcs[npcId];

// Battle scores
let playerScore = 0;
let opponentScore = 0;

// Selected and played cards
let selectedCardIndex = null;
let pendingPlayerCard = null;

// Battle status
let battleFinished = false;


/* =================================
   CARD STRENGTH
================================= */

function getCardStrength(card) {

    const rarity = (card.rarity || "common").toLowerCase();

    const strengths = {
        common: 2,
        rare: 3,
        epic: 4,
        legendary: 5
    };

    return strengths[rarity] || 2;
}


/* =================================
   SHUFFLE CARDS
================================= */

function shuffleCards(cards) {

    for (let i = cards.length - 1; i > 0; i--) {

        const randomIndex = Math.floor(Math.random() * (i + 1));

        [cards[i], cards[randomIndex]] =
            [cards[randomIndex], cards[i]];
    }

    return cards;
}


/* =================================
   PLAYER DECK
================================= */

// Load the player's saved Active Deck.
const savedDeck = JSON.parse(
    localStorage.getItem("myGameActiveDeck") || "[]"
);

// Expand card quantities into individual cards.
let playerDeck = [];

savedDeck.forEach(card => {

    for (let i = 0; i < Number(card.quantity || 1); i++) {

        playerDeck.push({
            ...card,
            quantity: 1
        });
    }
});

shuffleCards(playerDeck);


/* =================================
   NPC DECK
================================= */

// Generate 20 placeholder cards for the NPC.
let opponentDeck = [];

for (let i = 0; i < 20; i++) {

    const rarity = ["common", "rare", "epic", "legendary"][i % 4];

    // Give cards different stats depending on rarity.
    const stats = {
        common: { attack: 20, hp: 60 },
        rare: { attack: 35, hp: 80 },
        epic: { attack: 50, hp: 100 },
        legendary: { attack: 70, hp: 130 }
    };

    opponentDeck.push({
        name: opponent.cards[i % opponent.cards.length],
        rarity: rarity,
        attack: stats[rarity].attack,
        hp: stats[rarity].hp
    });
}

shuffleCards(opponentDeck);


/* =================================
   HANDS
================================= */

let playerHand = [];
let opponentHand = [];

// Draw cards until the hand contains five cards.
function drawCards() {

    while (playerHand.length < 5 && playerDeck.length > 0) {
        playerHand.push(playerDeck.pop());
    }

    while (opponentHand.length < 5 && opponentDeck.length > 0) {
        opponentHand.push(opponentDeck.pop());
    }
}


/* =================================
   DISPLAY BATTLE INFORMATION
================================= */

function updateBattleDisplay() {

    document.getElementById("player-cards").textContent =
        playerDeck.length + playerHand.length;

    document.getElementById("opponent-cards").textContent =
        opponentDeck.length + opponentHand.length;
}


// Display the player's hand.
function displayPlayerHand() {

    const container = document.getElementById("player-hand");

    container.innerHTML = "";

    playerHand.forEach((card, index) => {

        const cardElement = document.createElement("div");

        cardElement.className = "battle-card";

        if (selectedCardIndex === index) {
            cardElement.classList.add("selected");
        }

    cardElement.innerHTML = `
        <h3></h3>
        <p>Rarity: <span></span></p>
        <p>⚔️ ATK: ${card.attack}</p>
        <p>❤️ HP: ${card.hp}</p>
    `;

        cardElement.querySelector("h3").textContent = card.name;
        cardElement.querySelector("span").textContent = card.rarity;

        cardElement.addEventListener("click", function () {
            selectCard(index);
        });

        container.appendChild(cardElement);
    });
}


// Display a card on the battlefield
function displayFieldCard(containerId, card) {

    // Find the battlefield container
    const container = document.getElementById(containerId);

    // Check that the container exists
    if (!container) {
        console.error("Battlefield container not found:", containerId);
        return;
    }

    // Clear the previous card
    container.innerHTML = "";

    // Create the card element
    const cardElement = document.createElement("div");
    cardElement.className = "field-card";

    // Create and display the card name
    const heading = document.createElement("h3");
    heading.textContent = card.name;

    // Create and display attack
    const attack = document.createElement("p");
    attack.textContent = "⚔️ ATK: " + (card.attack ?? "Unknown");

    // Create and display HP
    const hp = document.createElement("p");
    hp.textContent = "❤️ HP: " + (card.hp ?? "Unknown");

    // Add everything to the card
    cardElement.appendChild(heading);
    cardElement.appendChild(attack);
    cardElement.appendChild(hp);

    // Add the card to the battlefield
    container.appendChild(cardElement);

    console.log("Card displayed successfully:", card.name);
}


/* =================================
   SELECT A CARD
================================= */

function selectCard(index) {

    if (battleFinished || pendingPlayerCard) {
        return;
    }

    selectedCardIndex = index;

    displayPlayerHand();
}


// Play the selected card.
function playSelectedCard() {

    if (battleFinished || pendingPlayerCard) {
        return;
    }

    if (selectedCardIndex === null) {
        alert("Select a card first!");
        return;
    }

    // Remove the selected card from your hand.
    pendingPlayerCard = playerHand.splice(selectedCardIndex, 1)[0];

    selectedCardIndex = null;

    // Show the card on your battlefield.
    displayFieldCard("player-field", pendingPlayerCard);

    document.getElementById("battle-message").textContent =
        "You played " + pendingPlayerCard.name +
        "! End your turn to see the opponent's move.";

    document.getElementById("play-card-button").disabled = true;
    document.getElementById("end-turn-button").disabled = false;

    displayPlayerHand();
    updateBattleDisplay();
}


/* =================================
   END TURN
================================= */

function endTurn() {

    if (battleFinished || !pendingPlayerCard) {
        return;
    }

    // NPC plays its next card.
    const opponentCard = opponentHand.pop();

    if (!opponentCard) {
        finishBattle();
        return;
    }

    displayFieldCard("opponent-field", opponentCard);

    // Compare card strengths.
    const playerStrength = getCardStrength(pendingPlayerCard);
    const opponentStrength = getCardStrength(opponentCard);

    if (playerStrength > opponentStrength) {

        playerScore++;

        document.getElementById("battle-message").textContent =
            "You won the round! " + playerScore + " - " + opponentScore;

    } else if (opponentStrength > playerStrength) {

        opponentScore++;

        document.getElementById("battle-message").textContent =
            opponent.name + " won the round! " +
            playerScore + " - " + opponentScore;

    } else {

        document.getElementById("battle-message").textContent =
            "It's a tie! Nobody earns a point.";
    }

    pendingPlayerCard = null;

    // Check whether someone has won.
    if (playerScore >= 3 || opponentScore >= 3) {
        finishBattle();
        return;
    }

    // Prepare for the next round.
    drawCards();

    displayPlayerHand();
    updateBattleDisplay();

    document.getElementById("play-card-button").disabled = false;
    document.getElementById("end-turn-button").disabled = true;
}


/* =================================
   FINISH BATTLE
================================= */

function finishBattle() {

    battleFinished = true;

    document.getElementById("play-card-button").disabled = true;
    document.getElementById("end-turn-button").disabled = true;

    if (playerScore > opponentScore) {

        // Load defeated NPCs.
        let defeatedNPCs = JSON.parse(
            localStorage.getItem("myGameDefeatedNPCs") || "[]"
        );

        // Only award Coins for the first victory.
        if (!defeatedNPCs.includes(npcId)) {

            defeatedNPCs.push(npcId);

            localStorage.setItem(
                "myGameDefeatedNPCs",
                JSON.stringify(defeatedNPCs)
            );

            // Add the reward to the player's Coins.
            let coins = Number(
                localStorage.getItem("myGameCoins") || 0
            );

            coins += opponent.reward;

            localStorage.setItem("myGameCoins", coins);

            document.getElementById("battle-message").textContent =
                "VICTORY! You defeated " + opponent.name +
                " and earned " + opponent.reward + " Coins!";
        } else {

            document.getElementById("battle-message").textContent =
                "VICTORY! You defeated " + opponent.name +
                " again. No additional Coins this time.";
        }

    } else {

        document.getElementById("battle-message").textContent =
            "DEFEAT! " + opponent.name +
            " won this battle. You can try again!";
    }

    document.getElementById("player-hand").innerHTML =
        "<p>Battle finished.</p>";
}


/* =================================
   RETURN TO NPC SELECTION
================================= */

function goBackToNPCs() {
    window.location.href = "play-game.html";
}


/* =================================
   START BATTLE
================================= */

function startBattle() {

    // Check whether the NPC exists.
    if (!opponent) {
        alert("Invalid opponent!");
        goBackToNPCs();
        return;
    }

    // Check whether the player has an Active Deck.
    if (playerDeck.length === 0) {

        document.getElementById("battle-message").textContent =
            "You need to build and save an Active Deck before battling!";

        document.getElementById("play-card-button").disabled = true;
        document.getElementById("end-turn-button").disabled = true;

        return;
    }

    // Display NPC information.
    document.getElementById("opponent-name").textContent =
        opponent.name;

    document.getElementById("opponent-theme").textContent =
        "Theme: " + opponent.theme;

    // Prepare the starting hands.
    drawCards();

    displayPlayerHand();
    updateBattleDisplay();

    document.getElementById("play-card-button").disabled = false;
    document.getElementById("end-turn-button").disabled = true;
}


// Start the game.
startBattle();
