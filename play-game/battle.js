
/* =================================
   NPC INFORMATION
================================= */

const npcs = [
    {
        name: "Football Fan",
        theme: "Footballers",
        reward: 100,
        difficulty: 1,
        cards: ["Striker", "Goalkeeper", "Midfielder", "Captain", "Winger"]
    },
    {
        name: "Roblox Kid",
        theme: "Roblox Developers and Admins",
        reward: 200,
        difficulty: 2,
        cards: ["Game Developer", "Builder", "Admin", "Scripter", "Creator"]
    },
    {
        name: "Reddit User",
        theme: "Memes",
        reward: 350,
        difficulty: 3,
        cards: ["Meme Lord", "Keyboard Warrior", "Reddit Mod", "Troll", "Upvote King"]
    },
    {
        name: "Discord Moderator",
        theme: "Anime",
        reward: 500,
        difficulty: 4,
        cards: ["Anime Hero", "Shadow Warrior", "Demon Slayer", "Anime Master", "Final Form"]
    },
    {
        name: "Ultimate Bum",
        theme: "All Themes",
        reward: 1000,
        difficulty: 5,
        cards: ["Legendary Footballer", "Roblox Admin", "Meme King", "Anime Legend", "Ultimate Champion"]
    }
];


/* =================================
   BATTLE SETTINGS
================================= */

const urlParams = new URLSearchParams(window.location.search);
const npcId = Number(urlParams.get("npc") || 0);
const opponent = npcs[npcId];

const MAX_HAND_SIZE = 7;
const STARTING_HAND_SIZE = 7;
const FIELD_LIMIT = 2;
const BENCH_LIMIT = 3;

let battleFinished = false;
let battleStarted = false;
let playerTurn = true;
let actionTaken = false;

let selectedCardIndex = null;
let selectedBenchIndex = null;
let selectedAttackerIndex = null;
let selectedTargetIndex = null;


/* =================================
   PLAYER ZONES
================================= */

let playerDeck = [];
let playerHand = [];

let playerField = [null, null];
let playerBench = [];
let playerDiscard = [];


/* =================================
   NPC ZONES
================================= */

let opponentDeck = [];
let opponentHand = [];

let opponentField = [null, null];
let opponentBench = [];
let opponentDiscard = [];


/* =================================
   HELPER FUNCTIONS
================================= */

function shuffleCards(cards) {
    for (let i = cards.length - 1; i > 0; i--) {
        const randomIndex = Math.floor(Math.random() * (i + 1));

        [cards[i], cards[randomIndex]] =
            [cards[randomIndex], cards[i]];
    }

    return cards;
}


function createBattleCard(card) {
    const maxHp = Number(card.hp) || 1;

    return {
        ...card,
        attack: Number(card.attack) || 0,
        maxHp: maxHp,
        currentHp: maxHp,
        quantity: 1
    };
}


function getRandomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
}


function getEmptyFieldSlot(field) {
    return field.findIndex(card => card === null);
}


function getLivingCards(field, bench) {
    return field.some(card => card !== null) || bench.length > 0;
}


function getCardName(card) {
    return card ? card.name : "Empty";
}


function getElement(id) {
    return document.getElementById(id);
}


function setText(id, text) {
    const element = getElement(id);

    if (element) {
        element.textContent = text;
    }
}


/* =================================
   LOAD PLAYER DECK
================================= */

function loadPlayerDeck() {
    const savedDeck = JSON.parse(
        localStorage.getItem("myGameActiveDeck") || "[]"
    );

    playerDeck = [];

    savedDeck.forEach(card => {
        const quantity = Number(card.quantity) || 1;

        for (let i = 0; i < quantity; i++) {
            playerDeck.push(createBattleCard(card));
        }
    });

    shuffleCards(playerDeck);
}


/* =================================
   GENERATE NPC DECK
================================= */

function createOpponentDeck() {
    opponentDeck = [];

    const stats = {
        common: { attack: 20, hp: 60 },
        rare: { attack: 35, hp: 80 },
        epic: { attack: 50, hp: 100 },
        legendary: { attack: 70, hp: 130 }
    };

    const rarities = ["common", "rare", "epic", "legendary"];

    for (let i = 0; i < 20; i++) {
        const rarity = rarities[i % rarities.length];

        opponentDeck.push(createBattleCard({
            name: opponent.cards[i % opponent.cards.length],
            rarity: rarity,
            attack: stats[rarity].attack,
            hp: stats[rarity].hp
        }));
    }

    shuffleCards(opponentDeck);
}


/* =================================
   DRAWING CARDS
================================= */

function drawCards(side, amount = 2) {
    const deck = side === "player" ? playerDeck : opponentDeck;
    const hand = side === "player" ? playerHand : opponentHand;

    let drawn = 0;

    while (
        drawn < amount &&
        hand.length < MAX_HAND_SIZE &&
        deck.length > 0
    ) {
        hand.push(deck.pop());
        drawn++;
    }

    return drawn;
}


/* =================================
   INITIAL SETUP
================================= */

function startBattle() {
    if (!opponent) {
        alert("Invalid opponent!");
        goBackToNPCs();
        return;
    }

    loadPlayerDeck();

    if (playerDeck.length < STARTING_HAND_SIZE) {
        setText(
            "battle-message",
            "Your Active Deck needs at least 7 cards to start a battle. Add more cards in Deck Builder!"
        );

        getElement("setup-controls").style.display = "none";
        getElement("battle-controls").style.display = "none";

        return;
    }

    createOpponentDeck();

    playerHand = [];
    opponentHand = [];

    playerField = [null, null];
    opponentField = [null, null];

    playerBench = [];
    opponentBench = [];

    playerDiscard = [];
    opponentDiscard = [];

    battleFinished = false;
    battleStarted = false;
    playerTurn = true;
    actionTaken = false;

    selectedCardIndex = null;
    selectedBenchIndex = null;
    selectedAttackerIndex = null;
    selectedTargetIndex = null;

    setText("opponent-name", opponent.name);
    setText("opponent-theme", "Theme: " + opponent.theme);

    drawCards("player", STARTING_HAND_SIZE);
    drawCards("opponent", STARTING_HAND_SIZE);

    // NPC automatically chooses its starting cards.
    setupOpponent();

    getElement("setup-controls").style.display = "flex";
    getElement("battle-controls").style.display = "none";

    setText(
        "battle-message",
        "Choose 2 cards for your Battlefield and 3 cards for your Bench."
    );

    updateAllDisplays();
}


function setupOpponent() {
    // NPC chooses two cards for its Battlefield.
    opponentField[0] = opponentHand.pop();
    opponentField[1] = opponentHand.pop();

    // NPC chooses three cards for its Bench.
    for (let i = 0; i < BENCH_LIMIT; i++) {
        opponentBench.push(opponentHand.pop());
    }
}


/* =================================
   PLAYER SETUP
================================= */


function selectCard(index) {
    if (battleFinished) return;

    if (index < 0 || index >= playerHand.length) return;

    // During battle, only allow selection on your turn
    if (battleStarted && (!playerTurn || actionTaken)) return;

    selectedCardIndex = index;

    displayPlayerHand();
    updateButtons();
}



function placeSelectedCard(zone) {
    if (battleFinished || battleStarted) return;

    if (selectedCardIndex === null) {
        setText("battle-message", "Select a card from your hand first!");
        return;
    }

    if (zone === "field" && playerField.every(card => card !== null)) {
        setText("battle-message", "Your Battlefield is full!");
        return;
    }

    if (zone === "bench" && playerBench.length >= BENCH_LIMIT) {
        setText("battle-message", "Your Bench is full!");
        return;
    }

    const card = playerHand.splice(selectedCardIndex, 1)[0];

    if (zone === "field") {
        const slot = getEmptyFieldSlot(playerField);
        playerField[slot] = card;
    } else {
        playerBench.push(card);
    }

    selectedCardIndex = null;

    displayPlayerHand();
    updateAllDisplays();

    const fieldCount = playerField.filter(card => card !== null).length;
    const benchCount = playerBench.length;

    setText(
        "battle-message",
        `Setup: ${fieldCount}/2 Battlefield cards and ${benchCount}/3 Bench cards placed.`
    );

    if (fieldCount === FIELD_LIMIT && benchCount === BENCH_LIMIT) {
        finishSetup();
    }
}


function finishSetup() {
    battleStarted = true;
    playerTurn = true;
    actionTaken = false;

    getElement("setup-controls").style.display = "none";
    getElement("battle-controls").style.display = "flex";

    startPlayerTurn();
}


/* =================================
   TURN START
================================= */

function startPlayerTurn() {
    if (battleFinished) return;

    playerTurn = true;
    actionTaken = false;

    selectedBenchIndex = null;
    selectedAttackerIndex = null;
    selectedTargetIndex = null;

    drawCards("player", 2);

    setText("turn-indicator", "YOUR TURN");

    setText(
        "battle-message",
        "Your turn! Choose a Battlefield card to attack, or replace a defeated card."
    );

    updateAllDisplays();
    updateButtons();
}


function startOpponentTurn() {
    if (battleFinished) return;

    playerTurn = false;
    actionTaken = false;

    drawCards("opponent", 2);

    setText("turn-indicator", opponent.name + "'S TURN");

    setText("battle-message", opponent.name + " is thinking...");

    updateAllDisplays();

    // A short delay makes the NPC turn easier to follow.
    setTimeout(() => {
        if (!battleFinished) {
            opponentTakeTurn();
        }
    }, 800);
}


/* =================================
   DISPLAY PLAYER HAND
================================= */

function displayPlayerHand() {
    const container = getElement("player-hand");

    if (!container) return;

    container.innerHTML = "";

    playerHand.forEach((card, index) => {
        const element = document.createElement("div");

        element.className = "battle-card";

        if (selectedCardIndex === index) {
            element.classList.add("selected");
        }

        element.innerHTML = `
            <h3></h3>
            <p>Rarity: <span></span></p>
            <p>⚔️ ATK: ${card.attack}</p>
            <p>❤️ HP: ${card.currentHp}</p>
        `;

        element.querySelector("h3").textContent = card.name;
        element.querySelector("span").textContent = card.rarity || "Common";

        element.addEventListener("click", () => {
            selectCard(index);
        });

        container.appendChild(element);
    });

    if (playerHand.length === 0) {
        container.innerHTML = "<p>Your hand is empty.</p>";
    }
}


/* =================================
   DISPLAY BATTLEFIELD
================================= */

function displayField(containerId, field, isPlayer) {
    const container = getElement(containerId);

    if (!container) return;

    container.innerHTML = "";

    field.forEach((card, index) => {
        const element = document.createElement("div");

        if (!card) {
            element.className = "empty-slot";
            element.textContent = "Empty Slot";
            container.appendChild(element);
            return;
        }

        element.className = "field-card";

        if (
            isPlayer &&
            selectedAttackerIndex === index
        ) {
            element.classList.add("selected");
        }

        if (
            !isPlayer &&
            selectedTargetIndex === index
        ) {
            element.classList.add("selected");
        }

        element.innerHTML = `
            <h3></h3>
            <p>⚔️ ATK: ${card.attack}</p>
            <p>❤️ HP: ${card.currentHp}/${card.maxHp}</p>
        `;

        element.querySelector("h3").textContent = card.name;

        element.addEventListener("click", () => {
            if (!battleStarted || battleFinished || !playerTurn || actionTaken) {
                return;
            }

            if (isPlayer) {
                selectAttacker(index);
            } else {
                selectTarget(index);
            }
        });

        container.appendChild(element);
    });
}


/* =================================
   DISPLAY PLAYER BENCH
================================= */

function displayPlayerBench() {
    const container = getElement("player-bench");

    if (!container) return;

    container.innerHTML = "";

    for (let i = 0; i < BENCH_LIMIT; i++) {
        const card = playerBench[i];

        const element = document.createElement("div");

        element.className = "empty-slot";

        if (card) {
            element.className = "field-card";

            if (selectedBenchIndex === i) {
                element.classList.add("selected");
            }

            element.innerHTML = `
                <h3></h3>
                <p>⚔️ ATK: ${card.attack}</p>
                <p>❤️ HP: ${card.currentHp}/${card.maxHp}</p>
            `;

            element.querySelector("h3").textContent = card.name;

            element.addEventListener("click", () => {
                selectBenchCard(i);
            });
        } else {
            element.textContent = "Empty Slot";
        }

        container.appendChild(element);
    }
}


/* =================================
   HIDDEN NPC BENCH
================================= */

function displayOpponentBench() {
    const container = getElement("opponent-bench");

    if (!container) return;

    container.innerHTML = "";

    for (let i = 0; i < BENCH_LIMIT; i++) {
        const element = document.createElement("div");

        element.className = "empty-slot";

        if (opponentBench[i]) {
            element.textContent = "Hidden Card";
        } else {
            element.textContent = "Empty Slot";
        }

        container.appendChild(element);
    }
}


/* =================================
   UPDATE ALL DISPLAYS
================================= */

function updateAllDisplays() {
    displayPlayerHand();

    displayField("player-field", playerField, true);
    displayField("opponent-field", opponentField, false);

    displayPlayerBench();
    displayOpponentBench();

    setText("player-deck-count", playerDeck.length);
    setText("opponent-deck-count", opponentDeck.length);

    setText("player-discard-count", playerDiscard.length);
    setText("opponent-discard-count", opponentDiscard.length);

    setText("player-hand-count", playerHand.length);
    setText("opponent-hand-count", opponentHand.length);

    updateButtons();
}


/* =================================
   SELECT BATTLEFIELD CARDS
================================= */

function selectAttacker(index) {
    if (!playerTurn || actionTaken || !playerField[index]) return;

    selectedAttackerIndex = index;
    selectedTargetIndex = null;

    setText(
        "battle-message",
        "Attacker selected: " + playerField[index].name +
        ". Now choose an opposing Battlefield card."
    );

    updateAllDisplays();
}


function selectTarget(index) {
    if (
        !playerTurn ||
        actionTaken ||
        selectedAttackerIndex === null ||
        !opponentField[index]
    ) {
        return;
    }

    selectedTargetIndex = index;

    setText(
        "battle-message",
        playerField[selectedAttackerIndex].name +
        " will attack " + opponentField[index].name + "."
    );

    updateAllDisplays();
}


/* =================================
   SELECT BENCH CARD
================================= */

function selectBenchCard(index) {
    if (!playerTurn || actionTaken || !playerBench[index]) return;

    selectedBenchIndex = index;

    selectedAttackerIndex = null;
    selectedTargetIndex = null;

    setText(
        "battle-message",
        "Selected " + playerBench[index].name +
        ". Press Replace Card to move it to your Battlefield."
    );

    updateAllDisplays();
}


/* =================================
   PLAYER ATTACK
================================= */

function attackSelectedCard() {
    if (battleFinished || !playerTurn || actionTaken) return;

    if (selectedAttackerIndex === null || selectedTargetIndex === null) {
        setText("battle-message", "Choose your attacker and an opposing target!");
        return;
    }

    const attacker = playerField[selectedAttackerIndex];
    const target = opponentField[selectedTargetIndex];

    if (!attacker || !target) return;

    const damage = attacker.attack;

    target.currentHp -= damage;

    let message =
        attacker.name + " attacked " + target.name +
        " for " + damage + " damage!";

    if (target.currentHp <= 0) {
        message += " " + target.name + " was defeated!";

        opponentDiscard.push(target);
        opponentField[selectedTargetIndex] = null;
    }

    selectedAttackerIndex = null;
    selectedTargetIndex = null;

    actionTaken = true;

    updateAllDisplays();

    if (!getLivingCards(opponentField, opponentBench)) {
        setText("battle-message", message);
        finishBattle(true);
        return;
    }

    setText("battle-message", message);

    setTimeout(() => {
        if (!battleFinished) {
            startOpponentTurn();
        }
    }, 800);
}



/* =================================
   REPLACE DEFEATED FIELD CARD
================================= */

function replaceSelectedCard() {

    if (battleFinished || !playerTurn || actionTaken) return;

    if (selectedBenchIndex === null) {
        setText("battle-message", "Select a card from your bench first!");
        return;
    }

    const emptySlot = getEmptyFieldSlot(playerField);

    if (emptySlot === -1) {
        setText("battle-message", "There are no empty field slots!");
        return;
    }

    const replacement = playerBench[selectedBenchIndex];

    if (!replacement) return;

    // Move the selected card from bench to field
    playerField[emptySlot] = replacement;
    playerBench.splice(selectedBenchIndex, 1);

    // Reset selection
    selectedBenchIndex = null;
    selectedAttackerIndex = null;
    selectedTargetIndex = null;

    // Consume the player's action
    actionTaken = true;

    setText(
        "battle-message",
        replacement.name + " entered the battlefield!"
    );

    updateAllDisplays();

    setTimeout(() => {
        if (!battleFinished) {
            startOpponentTurn();
        }
    }, 800);
}



/* =================================
   PLAYER REPLACEMENT
================================= */


function placeSelectedCard(zone) {

    if (battleFinished) return;

    if (selectedCardIndex === null) {
        setText("battle-message", "Select a card from your hand first!");
        return;
    }

    // During battle
    if (battleStarted) {

        if (!playerTurn || actionTaken) return;

        if (zone !== "bench") return;

        if (playerBench.length >= BENCH_LIMIT) {
            setText("battle-message", "Your Bench is full!");
            return;
        }

        const card = playerHand.splice(selectedCardIndex, 1)[0];

        playerBench.push(card);

        selectedCardIndex = null;
        actionTaken = true;

        setText("battle-message", `${card.name} was placed on your Bench!`);

        updateAllDisplays();

        setTimeout(() => {
            if (!battleFinished) {
                startOpponentTurn();
            }
        }, 800);

        return;
    }

    // Initial setup
    if (zone === "field" && playerField.every(card => card !== null)) {
        setText("battle-message", "Your Battlefield is full!");
        return;
    }

    if (zone === "bench" && playerBench.length >= BENCH_LIMIT) {
        setText("battle-message", "Your Bench is full!");
        return;
    }

    const card = playerHand.splice(selectedCardIndex, 1)[0];

    if (zone === "field") {
        const slot = getEmptyFieldSlot(playerField);
        playerField[slot] = card;
    } else {
        playerBench.push(card);
    }

    selectedCardIndex = null;

    displayPlayerHand();
    updateAllDisplays();

    const fieldCount = playerField.filter(card => card !== null).length;
    const benchCount = playerBench.length;

    setText(
        "battle-message",
        `Setup: ${fieldCount}/2 Battlefield cards and ${benchCount}/3 Bench cards placed.`
    );

    if (fieldCount === FIELD_LIMIT && benchCount === BENCH_LIMIT) {
        finishSetup();
    }
}



/* =================================
   END TURN / PASS
================================= */

function endTurn() {
    if (battleFinished || !playerTurn || actionTaken) return;

    actionTaken = true;

    selectedAttackerIndex = null;
    selectedTargetIndex = null;
    selectedBenchIndex = null;

    setText("battle-message", "You passed your turn.");

    updateAllDisplays();

    setTimeout(() => {
        if (!battleFinished) {
            startOpponentTurn();
        }
    }, 800);
}


/* =================================
   NPC AI
================================= */

// Difficulty 1: mostly random decisions.
// Difficulty 2: looks for reasonable attacks.
// Difficulty 3: prefers defeating cards.
// Difficulty 4: considers threats and card value.
// Difficulty 5: makes highly calculated decisions.

function getBestNpcAttack() {
    const possibleAttacks = [];

    opponentField.forEach((attacker, attackerIndex) => {
        if (!attacker) return;

        playerField.forEach((target, targetIndex) => {
            if (!target) return;

            const lethal = attacker.attack >= target.currentHp;

            const score =
                (lethal ? 100 : 0) +
                attacker.attack -
                target.currentHp * 0.2 +
                target.attack * 0.15;

            possibleAttacks.push({
                attackerIndex,
                targetIndex,
                score,
                lethal
            });
        });
    });

    if (possibleAttacks.length === 0) return null;

    possibleAttacks.sort((a, b) => b.score - a.score);

    if (opponent.difficulty === 1) {
        return getRandomItem(possibleAttacks);
    }

    if (opponent.difficulty === 2) {
        return possibleAttacks[0];
    }

    if (opponent.difficulty === 3) {
        const lethalAttacks = possibleAttacks.filter(move => move.lethal);

        return lethalAttacks.length > 0
            ? lethalAttacks[0]
            : possibleAttacks[0];
    }

    if (opponent.difficulty === 4) {
        return possibleAttacks[0];
    }

    // Ultimate Bum: usually chooses the strongest calculated attack.
    // Rarely makes a less optimal choice.
    if (Math.random() < 0.03 && possibleAttacks.length > 1) {
        return possibleAttacks[1];
    }

    return possibleAttacks[0];
}


function shouldNpcReplace() {
    const emptySlot = getEmptyFieldSlot(opponentField);

    if (emptySlot === -1 || opponentBench.length === 0) {
        return false;
    }

    const survivingCards = opponentField.filter(card => card !== null);

    // If no Battlefield cards remain, replacement is necessary.
    if (survivingCards.length === 0) {
        return true;
    }

    // Easy NPCs sometimes replace randomly.
    if (opponent.difficulty === 1) {
        return Math.random() < 0.25;
    }

    if (opponent.difficulty === 2) {
        return Math.random() < 0.4;
    }

    const strongestBenchCard = opponentBench.reduce((best, card) => {
        const score = card.attack + card.currentHp * 0.25;

        return !best ||
            score > best.attack + best.currentHp * 0.25
            ? card
            : best;
    }, null);

    const weakestFieldCard = survivingCards.reduce((weakest, card) => {
        const score = card.attack + card.currentHp * 0.25;

        return !weakest ||
            score < weakest.attack + weakest.currentHp * 0.25
            ? card
            : weakest;
    }, null);

    const benchScore =
        strongestBenchCard.attack +
        strongestBenchCard.currentHp * 0.25;

    const fieldScore =
        weakestFieldCard.attack +
        weakestFieldCard.currentHp * 0.25;

    if (opponent.difficulty === 3) {
        return benchScore > fieldScore * 1.3;
    }

    if (opponent.difficulty === 4) {
        return benchScore > fieldScore * 1.1;
    }

    return benchScore > fieldScore;
}


/* =================================
   NPC REPLACEMENT
================================= */

function npcReplaceCard() {
    const emptySlot = getEmptyFieldSlot(opponentField);

    if (emptySlot === -1 || opponentBench.length === 0) {
        return false;
    }

    let selectedIndex = 0;

    if (opponent.difficulty >= 3) {
        let bestScore = -Infinity;

        opponentBench.forEach((card, index) => {
            const score = card.attack + card.currentHp * 0.25;

            if (score > bestScore) {
                bestScore = score;
                selectedIndex = index;
            }
        });
    } else {
        selectedIndex = Math.floor(Math.random() * opponentBench.length);
    }

    const card = opponentBench.splice(selectedIndex, 1)[0];

    opponentField[emptySlot] = card;

    setText(
        "battle-message",
        opponent.name + " moved a card from its Bench to its Battlefield."
    );

    return true;
}


/* =================================
   NPC ATTACK
================================= */

function npcAttack(move) {
    if (!move) return;

    const attacker = opponentField[move.attackerIndex];
    const target = playerField[move.targetIndex];

    if (!attacker || !target) return;

    const damage = attacker.attack;

    target.currentHp -= damage;

    let message =
        opponent.name + "'s " + attacker.name +
        " attacked your " + target.name +
        " for " + damage + " damage!";

    if (target.currentHp <= 0) {
        message += " Your " + target.name + " was defeated!";

        playerDiscard.push(target);
        playerField[move.targetIndex] = null;
    }

    setText("battle-message", message);

    updateAllDisplays();
}


/* =================================
   NPC TURN
================================= */

function opponentTakeTurn() {
    if (battleFinished) return;

    if (!getLivingCards(opponentField, opponentBench)) {
        finishBattle(true);
        return;
    }

    if (!getLivingCards(playerField, playerBench)) {
        finishBattle(false);
        return;
    }

    // NPC must replace if its Battlefield is empty.
    if (opponentField.every(card => card === null)) {
        if (npcReplaceCard()) {
            finishOpponentTurn();
            return;
        }
    }

    // NPC may choose to replace a card instead of attacking.
    if (shouldNpcReplace()) {
        if (npcReplaceCard()) {
            finishOpponentTurn();
            return;
        }
    }

    const move = getBestNpcAttack();

    if (move) {
        npcAttack(move);
    } else {
        setText("battle-message", opponent.name + " could not attack.");
    }

    if (!getLivingCards(playerField, playerBench)) {
        finishBattle(false);
        return;
    }

    finishOpponentTurn();
}


function finishOpponentTurn() {
    if (battleFinished) return;

    if (!getLivingCards(playerField, playerBench)) {
        finishBattle(false);
        return;
    }

    if (!getLivingCards(opponentField, opponentBench)) {
        finishBattle(true);
        return;
    }

    setTimeout(() => {
        if (!battleFinished) {
            startPlayerTurn();
        }
    }, 800);
}



/* =================================
   BUTTON STATES
================================= */

function updateButtons() {

    const setupControls = getElement("setup-controls");
    const battleControls = getElement("battle-controls");

    if (!setupControls || !battleControls) return;

    const canAct = playerTurn && !actionTaken && !battleFinished;

    if (!battleStarted) {

        getElement("place-field-button").disabled =
            selectedCardIndex === null ||
            playerField.every(card => card !== null);

        getElement("place-bench-button").disabled =
            selectedCardIndex === null ||
            playerBench.length >= BENCH_LIMIT;

        return;
    }

    getElement("attack-button").disabled =
        !canAct ||
        selectedAttackerIndex === null ||
        selectedTargetIndex === null;

    getElement("replace-card-button").disabled =
        !canAct ||
        selectedBenchIndex === null ||
        getEmptyFieldSlot(playerField) === -1;

    getElement("battle-place-bench-button").disabled =
        !canAct ||
        selectedCardIndex === null ||
        playerBench.length >= BENCH_LIMIT;

    getElement("end-turn-button").disabled = !canAct;
}


/* =================================
   FINISH BATTLE
================================= */

function finishBattle(playerWon) {
    if (battleFinished) return;

    battleFinished = true;

    getElement("setup-controls").style.display = "none";

    getElement("attack-button").disabled = true;
    getElement("replace-card-button").disabled = true;
    getElement("end-turn-button").disabled = true;

    setText("turn-indicator", "BATTLE FINISHED");

    if (!playerWon) {
        setText(
            "battle-message",
            "DEFEAT! " + opponent.name +
            " defeated all your Battlefield and Bench cards. Better luck next time!"
        );
    } else {
        let defeatedNPCs = JSON.parse(
            localStorage.getItem("myGameDefeatedNPCs") || "[]"
        );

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

            setText(
                "battle-message",
                "VICTORY! You defeated " + opponent.name +
                " and earned " + opponent.reward + " Coins!"
            );
        } else {
            setText(
                "battle-message",
                "VICTORY! You defeated " + opponent.name + " again!"
            );
        }

        addXP(50);

        const message = getElement("battle-message");

        message.textContent += " You earned 50 XP!";
    }

    getElement("player-hand").innerHTML =
        "<p>Battle finished.</p>";

    updateAllDisplays();
}


/* =================================
   RETURN TO NPC SELECTION
================================= */

function goBackToNPCs() {
    window.location.href = "play-game.html";
}


/* =================================
   START THE GAME
================================= */

startBattle();
