// Maximum number of cards allowed in a deck
const MAX_DECK_SIZE = 20;


// Load the player's collection
let playerCollection = JSON.parse(
    localStorage.getItem("myGameCollection") || "[]"
);

// Load the saved deck, or start with an empty deck
let playerDeck = JSON.parse(
    localStorage.getItem("myGameDeck") || "[]"
);


// Display all cards in the collection
function displayCollection() {
    const container = document.getElementById("collection-container");
    const emptyMessage = document.getElementById("empty-collection-message");

    container.innerHTML = "";

    if (playerCollection.length === 0) {
        emptyMessage.style.display = "block";
        return;
    }

    emptyMessage.style.display = "none";

    playerCollection.forEach(card => {
        const cardElement = document.createElement("div");

        cardElement.className = `deck-card ${card.rarity}`;

        cardElement.innerHTML = `
            <h3>${card.name}</h3>
            <p>${card.rarity}</p>
            <p>${card.description}</p>
            <p class="card-quantity">
                Owned: ${card.quantity}
            </p>
            <button onclick="addToDeck('${card.name}')">
                Add to Deck
            </button>
        `;

        container.appendChild(cardElement);
    });
}


// Display cards currently in the deck
function displayDeck() {
    const container = document.getElementById("deck-container");
    const emptyMessage = document.getElementById("empty-deck-message");

    container.innerHTML = "";

    if (playerDeck.length === 0) {
        emptyMessage.style.display = "block";
    } else {
        emptyMessage.style.display = "none";
    }

    playerDeck.forEach(card => {
        const cardElement = document.createElement("div");

        cardElement.className = `deck-card ${card.rarity}`;

        cardElement.innerHTML = `
            <h3>${card.name}</h3>
            <p>${card.rarity}</p>
            <p>${card.description}</p>
            <p>⚔️ ATK: ${card.attack ?? 0}</p>
            <p>❤️ HP: ${card.hp ?? 0}</p>
            <p class="card-quantity">
                In Deck: ${card.quantity}
            </p>
            <button onclick="removeFromDeck('${card.name}')">
                Remove
            </button>
        `;

        container.appendChild(cardElement);
    });

    updateDeckCount();
}


// Add a card to the deck
function addToDeck(cardName) {
    const ownedCard = playerCollection.find(
        card => card.name === cardName
    );

    if (!ownedCard) return;


    // Check whether the deck is already full
    const totalCards = playerDeck.reduce(
        (total, card) => total + card.quantity,
        0
    );

    if (totalCards >= MAX_DECK_SIZE) {
        alert("Your deck is full! You can only have 20 cards.");
        return;
    }

    const deckCard = playerDeck.find(
        card => card.name === cardName
    );

    // Calculate how many copies are already in the deck
    const currentQuantity = deckCard ? deckCard.quantity : 0;

    // Check that the player owns enough copies
    if (currentQuantity >= ownedCard.quantity) {
        alert("You don't own any more copies of this card!");
        return;
    }

    if (deckCard) {
        deckCard.quantity++;
    } else {
        playerDeck.push({
            ...ownedCard,
            quantity: 1
        });
    }

    displayDeck();
}


// Remove a card from the deck
function removeFromDeck(cardName) {
    const deckCard = playerDeck.find(
        card => card.name === cardName
    );

    if (!deckCard) return;

    deckCard.quantity--;

    // Remove the card completely if its quantity reaches zero
    if (deckCard.quantity <= 0) {
        playerDeck = playerDeck.filter(
            card => card.name !== cardName
        );
    }

    displayDeck();
}


function updateDeckCount() {
    const totalCards = playerDeck.reduce(
        (total, card) => total + card.quantity,
        0
    );

    document.getElementById("deck-count").textContent =
        `${totalCards} / ${MAX_DECK_SIZE}`;
}



function saveDeck() {
    const totalCards = playerDeck.reduce(
        (total, card) => total + card.quantity,
        0
    );

    if (totalCards !== MAX_DECK_SIZE) {
        alert(`Your deck must contain exactly ${MAX_DECK_SIZE} cards before saving!`);
        return;
    }

    // Save the player's deck
    localStorage.setItem(
        "myGameDeck",
        JSON.stringify(playerDeck)
    );

    // Set this deck as the active deck
    localStorage.setItem(
        "myGameActiveDeck",
        JSON.stringify(playerDeck)
    );

    // Update the active deck status
    updateActiveDeckStatus();

    alert("Your deck is now saved and active!");
}


// Display whether the player has an active deck
function updateActiveDeckStatus() {
    const activeDeck = JSON.parse(
        localStorage.getItem("myGameActiveDeck") || "null"
    );

    const status = document.getElementById("active-deck-status");

    if (activeDeck && activeDeck.length > 0) {
        status.textContent = "✓ Active Deck";
        status.classList.add("active");
    } else {
        status.textContent = "No Active Deck";
        status.classList.remove("active");
    }
}



// Return to the main menu
function goBack() {
    window.location.href = "../index.html";
}


displayCollection();
displayDeck();
updateActiveDeckStatus();
