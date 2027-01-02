// PLAYER CURRENCY SYSTEM

// Set the starting balance to 1,000 Coins
const savedCoins = localStorage.getItem("myGameCoins");

let playerCoins = savedCoins === null
    ? 1000
    : Math.max(0, Number(savedCoins) || 0);

// Prices for each booster pack
const packPrices = {
    standard: 100,
    premium: 300,
    special: 500
};




//Sample cards for testing the booster pack system
const sampleCards = [
    {
        name: "Flame Knight",
        rarity: "Common",
        attack: 20,
        hp: 60,
        description: "A brave warrior with fire abilities."
    },
    {
        name: "Aqua Guardian",
        rarity: "Rare",
        attack: 35,
        hp: 90,
        description: "A powerful defender of the ocean."
    },
    {
        name: "Thunder Beast",
        rarity: "Epic",
        attack: 65,
        hp: 80,
        description: "A creature that commands lightning."
    },
    {
        name: "Shadow Mage",
        rarity: "Rare",
        attack: 45,
        hp: 55,
        description: "A mysterious user of dark magic."
    },
    {
        name: "Forest Archer",
        rarity: "Common",
        attack: 30,
        hp: 40,
        description: "An expert archer who protects the forest."
    },
    {
    name: "Virgil van Dijk",
    rarity: "Legendary",
    attack: 90,
    hp: 150,
    description: "We all start from the bottom."
    },
    {
    name: "Cristiano Ronaldo",
    rarity: "Legendary",
    attack: 100,
    hp: 110,
    description: "The Greatest Of All Time."
    },
    {
    name: "Paolo Maldini",
    rarity: "Legendary",
    attack: 90,
    hp: 125,
    description: "If I have to make a tackle, then I have already made a mistake."
    },
    {
    name: "Sergio Ramos",
    rarity: "Legendary",
    attack: 100,
    hp: 115,
    description: "Whoever says Real Madrid are dead is always proved wrong in the long term."
    },
    {
    name: "Kylian Mbappe",
    rarity: "Legendary",
    attack: 105,
    hp: 100,
    description: "We remember the winners."
    },
    {
    name: "Lionel Messi",
    rarity: "Legendary",
    attack: 110,
    hp: 80,
    description: "Don't try to describe him, just watch him."
    },
    {
    name: "Jude Bellingham",
    rarity: "Legendary",
    attack: 102,
    hp: 95,
    description: "The biggest part of leadership is that you lead by example."
    }
];


// Drop rates for each booster pack
const packRates = {

    standard: {
        Common: 65,
        Rare: 25,
        Epic: 9,
        Legendary: 1
    },

    premium: {
        Common: 50,
        Rare: 30,
        Epic: 15,
        Legendary: 5
    },

    special: {
        Common: 40,
        Rare: 33,
        Epic: 17,
        Legendary: 10
    }

};


// Update the coin balance displayed on the page
function updateCoinDisplay() {
    document.getElementById("coin-balance").textContent =
        playerCoins.toLocaleString();
}


// Save the player's coins
function saveCoins() {
    localStorage.setItem("myGameCoins", playerCoins);
}


// Draw random cards based on the pack's drop rates
function drawRandomCards(packType) {

    const selectedCards = [];
    const availableCards = [...sampleCards];

    // Each pack gives 3 cards
    for (let i = 0; i < 3; i++) {

        const rates = packRates[packType];

        // Only include rarities that still have available cards
        const availableRarities = Object.keys(rates).filter(rarity =>
            availableCards.some(card => card.rarity === rarity)
        );

        // Calculate the total available drop rate
        const totalRate = availableRarities.reduce(
            (total, rarity) => total + rates[rarity], 0
        );

        // Generate a random number
        let randomNumber = Math.random() * totalRate;

        // Determine the rarity
        let chosenRarity = availableRarities[0];

        for (const rarity of availableRarities) {

            randomNumber -= rates[rarity];

            if (randomNumber < 0) {
                chosenRarity = rarity;
                break;
            }
        }

        // Find cards matching the chosen rarity
        const matchingCards = availableCards.filter(
            card => card.rarity === chosenRarity
        );

        // Pick one random card
        const randomIndex = Math.floor(Math.random() * matchingCards.length);
        const chosenCard = matchingCards[randomIndex];

        // Add the card to the results
        selectedCards.push(chosenCard);

        // Remove it so the same card cannot appear twice in one pack
        availableCards.splice(availableCards.indexOf(chosenCard), 1);
    }

    return selectedCards;
}


// Save newly obtained cards to the player's collection
function addCardsToCollection(cards) {

    // Load the existing collection
    let collection = JSON.parse(
        localStorage.getItem("myGameCollection") || "[]"
    );

    // Check each newly obtained card
    cards.forEach(card => {

        // Check whether the player already owns this card
        const existingCard = collection.find(
            ownedCard => ownedCard.name === card.name
        );

        if (existingCard) {

            // Increase the quantity
            existingCard.quantity++;

            // Update its stats if they are missing
            existingCard.attack = card.attack;
            existingCard.hp = card.hp;

            // Update its description if needed
            existingCard.description = card.description;

        } else {

            // Add the new card with all its information
            collection.push({
                ...card,
                quantity: 1
            });

        }
    });

    // Save the updated collection
    localStorage.setItem(
        "myGameCollection",
        JSON.stringify(collection)
    );
}


// Give tutorial completion rewards
function giveTutorialRewards() {

    // Give 2,000 Coins
    playerCoins += 2000;
    saveCoins();
    updateCoinDisplay();

    // Give 3 Special Packs (9 cards total)
    const tutorialCards = [];

    for (let i = 0; i < 3; i++) {
        const cards = drawRandomCards("special");
        tutorialCards.push(...cards);
    }

    // Add all 9 cards to the collection
    addCardsToCollection(tutorialCards);

    // Save tutorial reward status
    localStorage.setItem("tutorialRewardsClaimed", "true");

    alert("Tutorial completed! You received 2,000 Coins and 3 Special Packs!");
}


function openPack(packType) {

    // Get the price of the selected pack
    const packCost = packPrices[packType];

    // Check whether the pack exists
    if (packCost === undefined) {
        alert("Invalid booster pack!");
        return;
    }

    // Check whether the player has enough coins
    if (playerCoins < packCost) {
        alert("Not enough Coins! Play battles to earn more.");
        return;
    }

    // Deduct the coins
    playerCoins -= packCost;

    // Save and update the balance
    saveCoins();
    updateCoinDisplay();

    // Find the pack-opening elements
    const packsContainer = document.querySelector(".packs-container");
    const openingArea = document.getElementById("pack-opening-area");
    const revealedCards = document.getElementById("revealed-cards");
    const packMessage = document.getElementById("pack-message");

    // Hide the pack selection and show the reveal area
    packsContainer.classList.add("hidden");
    openingArea.classList.remove("hidden");

    // Clear cards from the previous opening
    revealedCards.innerHTML = "";

    // Update the message
    packMessage.textContent = `You opened a ${packType} pack!`;

    // Draw 3 cards using the selected pack's drop rates
    const selectedCards = drawRandomCards(packType);
    // Add the obtained cards to the player's collection
    addCardsToCollection(selectedCards);

    // Display the selected cards
    selectedCards.forEach(card => {

        const cardElement = document.createElement("div");
        cardElement.classList.add("revealed-card");

        // Give each card a colour based on its rarity
        cardElement.classList.add(card.rarity.toLowerCase());

        cardElement.innerHTML = `
        <h3>${card.name}</h3>

        <p class="rarity-label ${card.rarity.toLowerCase()}">
            ${card.rarity}
        </p>

        <p>${card.description}</p>

        <div class="card-stats">
            <span>⚔️ ATK: ${card.attack}</span>
            <span>❤️ HP: ${card.hp}</span>
        </div>
    `;

        revealedCards.appendChild(cardElement);
    });
}



// Return to the booster pack selection
function closePack() {

    document.querySelector(".packs-container").classList.remove("hidden");

    document.getElementById("pack-opening-area").classList.add("hidden");
}














// Display the player's saved coin balance
updateCoinDisplay();