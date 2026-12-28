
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

// Selected cards and active battlefield cards
let selectedCardIndex = null;

let playerActiveCard = null;
let opponentActiveCard = null;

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


// Display a card on the battlefield with its remaining HP.
function displayFieldCard(containerId, card) {

    const container = document.getElementById(containerId);

    if (!container) {
        console.error("Battlefield container not found:", containerId);
        return;
    }

    container.innerHTML = "";

    if (!card) {
        return;
    }

    const cardElement = document.createElement("div");
    cardElement.className = "field-card";

    const heading = document.createElement("h3");
    heading.textContent = card.name;

    const attack = document.createElement("p");
    attack.textContent = "⚔️ ATK: " + card.attack;

    const hp = document.createElement("p");
    hp.textContent = "❤️ HP: " + card.hp;

    cardElement.appendChild(heading);
    cardElement.appendChild(attack);
    cardElement.appendChild(hp);

    container.appendChild(cardElement);
}


/* =================================
   SELECT A CARD
================================= */

function selectCard(index) {

    // Don't allow selection if a card is already active.
    if (battleFinished || playerActiveCard) {
        return;
    }

    selectedCardIndex = index;

    displayPlayerHand();
}


// Play the selected card.
function playSelectedCard() {

    if (battleFinished || playerActiveCard) {
        return;
    }

    if (selectedCardIndex === null) {
        alert("Select a card first!");
        return;
    }

    // Move the selected card from your hand to the battlefield.
    playerActiveCard = playerHand.splice(selectedCardIndex, 1)[0];

    // Make sure the card has its current HP.
    playerActiveCard.hp = Number(playerActiveCard.hp) || 1;

    selectedCardIndex = null;

    // Display your active card.
    displayFieldCard("player-field", playerActiveCard);

    document.getElementById("battle-message").textContent =
        "You played " + playerActiveCard.name +
        "! End your turn for the NPC to respond.";

    document.getElementById("play-card-button").disabled = true;
    document.getElementById("end-turn-button").disabled = false;

    displayPlayerHand();
    updateBattleDisplay();
}



/* =================================
   COMBAT SYSTEM
================================= */

// Make the two active cards attack each other.
function resolveCombat() {

    if (!playerActiveCard || !opponentActiveCard) {
        return;
    }

    // Player attacks first.
    opponentActiveCard.hp -= playerActiveCard.attack;

    let message =
        playerActiveCard.name + " dealt " +
        playerActiveCard.attack + " damage!";

    // Check whether the NPC card was defeated.
    if (opponentActiveCard.hp <= 0) {

        message += " " + opponentActiveCard.name + " was defeated!";

        opponentActiveCard = null;

        displayFieldCard("opponent-field", null);

        document.getElementById("battle-message").textContent = message;

        return;
    }

    // NPC counterattacks if it survives.
    playerActiveCard.hp -= opponentActiveCard.attack;

    message += " " + opponentActiveCard.name +
        " counterattacked for " + opponentActiveCard.attack + " damage!";

    // Check whether the player's card was defeated.
    if (playerActiveCard.hp <= 0) {

        message += " Your " + playerActiveCard.name + " was defeated!";

        playerActiveCard = null;

        displayFieldCard("player-field", null);
    }

    // Update both battlefield displays.
    displayFieldCard("player-field", playerActiveCard);
    displayFieldCard("opponent-field", opponentActiveCard);

    document.getElementById("battle-message").textContent = message;
}



/* =================================
   END TURN
================================= */

function endTurn() {

    if (battleFinished || !playerActiveCard) {
        return;
    }

    // If the NPC has no active card, draw one.
    if (!opponentActiveCard) {

        opponentActiveCard = opponentHand.pop();

        // No more NPC cards available.
        if (!opponentActiveCard) {
            finishBattle();
            return;
        }

        // Give the NPC card its starting HP.
        opponentActiveCard.hp = Number(opponentActiveCard.hp) || 1;

        displayFieldCard("opponent-field", opponentActiveCard);
    }

    // Both active cards now fight.
    resolveCombat();

    // Check whether either side has run out of cards.
    if (!playerActiveCard && playerDeck.length === 0 && playerHand.length === 0) {
        finishBattle();
        return;
    }

    if (!opponentActiveCard && opponentDeck.length === 0 && opponentHand.length === 0) {
        finishBattle();
        return;
    }

    // Draw replacement cards if needed.
    drawCards();

    // Refresh the displays.
    displayPlayerHand();
    updateBattleDisplay();

    // Allow the player to play another card if their field is empty.
    document.getElementById("play-card-button").disabled =
        Boolean(playerActiveCard);

    document.getElementById("end-turn-button").disabled =
        !playerActiveCard;
}



/* =================================
   FINISH BATTLE
================================= */

function finishBattle() {

    battleFinished = true;

    document.getElementById("play-card-button").disabled = true;
    document.getElementById("end-turn-button").disabled = true;

    // Check whether the player still has cards.
    const playerHasCards =
        playerActiveCard || playerHand.length > 0 || playerDeck.length > 0;

    if (!playerHasCards) {

        document.getElementById("battle-message").textContent =
            "DEFEAT! " + opponent.name +
            " defeated all your cards. Better luck next time!";

    } else {

        // Load defeated NPCs.
        let defeatedNPCs = JSON.parse(
            localStorage.getItem("myGameDefeatedNPCs") || "[]"
        );

        // Award Coins only for the first victory.
        if (!defeatedNPCs.includes(npcId)) {

            defeatedNPCs.push(npcId);

            localStorage.setItem(
                "myGameDefeatedNPCs",
                JSON.stringify(defeatedNPCs)
            );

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
                " again!";
        }

        // Award 50 XP for every victory.
        addXP(50);

        // Add XP information to the victory message.
        document.getElementById("battle-message").textContent +=
            " You earned 50 XP!";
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

    // Reset the battlefield.
    playerActiveCard = null;
    opponentActiveCard = null;

    document.getElementById("player-field").innerHTML = "";
    document.getElementById("opponent-field").innerHTML = "";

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

    document.getElementById("battle-message").textContent =
        "Battle started! Choose a card to play.";
}

// Start the game.
startBattle();
