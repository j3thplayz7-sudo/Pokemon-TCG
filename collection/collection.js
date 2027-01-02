// =================================
// CARD ARTWORK DATABASE
// =================================

const CARD_ARTWORK = {
    "Virgil van Dijk": "../images_2/van-dijk.webp.png",
    "Cristiano Ronaldo": "../images_2/cristiano-ronaldo.png",
    "Paolo Maldini": "../images_2/paolo-maldini.png",
    "Sergio Ramos": "../images_2/sergio-ramos.png",
    "Kylian Mbappe": "../images_2/kylian-mbappe-new.png",
    "Lionel Messi": "../images_2/lionel-messi.png",
    "Jude Bellingham": "../images_2/jude-bellingham.png",
};

// Store the player's collection
let playerCollection = [];

// Currently selected rarity filter
let currentFilter = "all";

// Text entered into the search bar
let searchText = "";

// Current sorting option
let currentSort = "name-asc";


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

    // Filter cards according to search text
    filteredCards = filteredCards.filter(card =>
        card.name.toLowerCase().includes(searchText)
    );

    // Sort cards
    const rarityOrder = {
        common: 1,
        rare: 2,
        epic: 3,
        legendary: 4
    };

    filteredCards.sort((a, b) => {

        if (currentSort === "name-asc") {
            return a.name.localeCompare(b.name);
        }

        if (currentSort === "name-desc") {
            return b.name.localeCompare(a.name);
        }

        if (currentSort === "rarity-asc") {
            return rarityOrder[a.rarity.toLowerCase()] -
                rarityOrder[b.rarity.toLowerCase()];
        }

        if (currentSort === "rarity-desc") {
            return rarityOrder[b.rarity.toLowerCase()] -
                rarityOrder[a.rarity.toLowerCase()];
        }

    });

    // Show a message if no cards match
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

        // Get artwork from the artwork database
        const artworkPath = CARD_ARTWORK[card.name];

        cardElement.innerHTML = `
            ${artworkPath ? `
                <img
                    src="${artworkPath}"
                    alt="${card.name} Card"
                    class="collection-card-image ${
                        card.name === "Cristiano Ronaldo" || card.name === "Paolo Maldini" 
                        || card.name === "Sergio Ramos" || card.name === "Kylian Mbappe"
                        || card.name === "Lionel Messi"
                        ? "large-football-artwork"
                        : ""
                    }"
                >
            ` : ""}

            <h3>${card.name}</h3>

            <p class="rarity-label ${card.rarity.toLowerCase()}">
                ${card.rarity}
            </p>

            <p>${card.description}</p>

            <div class="card-stats">
                <span>⚔️ ATK: ${card.attack ?? 0}</span>
                <span>❤️ HP: ${card.hp ?? 0}</span>
            </div>

            <p><strong>Owned: ${card.quantity}</strong></p>
        `;

        // Open card details when clicked
        cardElement.addEventListener("click", function() {
            openCardDetails(card);
        });

        // Add card to collection display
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

// Change the sorting option
function sortCards() {

    const sortSelect = document.getElementById("sort-cards");

    currentSort = sortSelect.value;

    // Refresh the collection
    displayCollection();
}




// Open the Card Details popup
function openCardDetails(card) {

    // Get the popup elements
    const modal = document.getElementById("card-details-modal");

    const name = document.getElementById("details-name");
    const rarity = document.getElementById("details-rarity");
    const description = document.getElementById("details-description");
    const quantity = document.getElementById("details-quantity");
    const attack = document.getElementById("details-attack");
    const hp = document.getElementById("details-hp");
    const artwork = document.getElementById("details-artwork");

    // Display card information
    name.textContent = card.name;
    rarity.textContent = card.rarity;
    description.textContent = card.description;
    quantity.textContent = card.quantity;

    // Display card stats
    attack.textContent = card.attack ?? 0;
    hp.textContent = card.hp ?? card.currentHp ?? 0;

    // Display card artwork if available
    const artworkPath = CARD_ARTWORK[card.name];

    if (artworkPath) {
        artwork.src = artworkPath;
        artwork.classList.remove("hidden");
    } else {
        artwork.src = "";
        artwork.classList.add("hidden");
    }

    // Show the popup
    modal.classList.remove("hidden");
}


// Close the Card Details popup
function closeCardDetails() {

    const modal = document.getElementById("card-details-modal");

    modal.classList.add("hidden");

}




// Load collection when the page opens
loadCollection();
