
// Store the player's collection
let playerCollection = [];

// Currently selected rarity filter
let currentFilter = "all";

// Text entered into the search bar
let searchText = "";


// Load the player's saved collection
function loadCollection() {

    playerCollection = JSON.parse(
        localStorage.getItem("myGameCollection") || "[]"
    );

    // Display the collection
    displayCollection();
}


// Display cards based on the selected filter
function displayCollection() {

    const container = document.getElementById("collection-container");
    const emptyMessage = document.getElementById("empty-message");

    const totalCardsDisplay = document.getElementById("total-cards");
    const totalQuantityDisplay = document.getElementById("total-quantity");

    // Calculate collection statistics
    const totalCards = playerCollection.length;

    const totalQuantity = playerCollection.reduce(
        (total, card) => total + card.quantity,
        0
    );

    totalCardsDisplay.textContent = totalCards;
    totalQuantityDisplay.textContent = totalQuantity;

    // Remove previously displayed cards
    container.innerHTML = "";

    // Check whether the collection is empty
    if (playerCollection.length === 0) {

        emptyMessage.textContent =
            "You haven't collected any cards yet! Open some booster packs to get started.";

        emptyMessage.classList.remove("hidden");
        return;
    }

    // Filter cards according to rarity
    let filteredCards = currentFilter === "all"
        ? playerCollection
        : playerCollection.filter(
            card => card.rarity.toLowerCase() === currentFilter
        );

    // Filter cards according to the search text
    filteredCards = filteredCards.filter(card =>
        card.name.toLowerCase().includes(searchText)
    );

    // Show a message if no cards match the filter
    if (filteredCards.length === 0) {

        emptyMessage.textContent =
            `You don't have any ${currentFilter} cards yet.`;

        emptyMessage.classList.remove("hidden");
        return;
    }

    // Hide the empty message
    emptyMessage.classList.add("hidden");

    // Display the filtered cards
    filteredCards.forEach(card => {

        const cardElement = document.createElement("div");

        cardElement.classList.add("collection-card");
        cardElement.classList.add(card.rarity.toLowerCase());

        cardElement.innerHTML = `
            <h3>${card.name}</h3>

            <p class="rarity-label ${card.rarity.toLowerCase()}">
                ${card.rarity}
            </p>

            <p>${card.description}</p>

            <p><strong>Owned: ${card.quantity}</strong></p>
        `;

        container.appendChild(cardElement);

    });
}


// Change the selected rarity filter
function filterCards(rarity) {

    currentFilter = rarity;

    // Update the active filter button
    document.querySelectorAll(".filter-button").forEach(button => {

        button.classList.remove("active");

        if (button.textContent.trim().toLowerCase() === rarity) {
            button.classList.add("active");
        }

    });

    // Refresh the displayed cards
    displayCollection();
}

// Search for cards by name
function searchCards() {

    const searchInput = document.getElementById("card-search");

    searchText = searchInput.value.toLowerCase().trim();

    // Refresh the displayed cards
    displayCollection();
}


// Load collection when the page opens
loadCollection();
