
// NPC trainer information
const npcs = [
    {
        id: 0,
        name: "Football Fan",
        difficulty: "Easy",
        theme: "Footballers",
        reward: 100
    },
    {
        id: 1,
        name: "Roblox Kid",
        difficulty: "Easy - Medium",
        theme: "Roblox Developers and Admins",
        reward: 200
    },
    {
        id: 2,
        name: "Reddit User",
        difficulty: "Hard",
        theme: "Memes",
        reward: 350
    },
    {
        id: 3,
        name: "Discord Moderator",
        difficulty: "Very Hard",
        theme: "Anime",
        reward: 500
    },
    {
        id: 4,
        name: "Ultimate Bum",
        difficulty: "Final Boss",
        theme: "All Themes",
        reward: 1000
    }
];

// Load saved NPC progress
let defeatedNPCs = JSON.parse(
    localStorage.getItem("myGameDefeatedNPCs")
) || [];

// Get the player's coins
let coins = Number(localStorage.getItem("myGameCoins"));

if (localStorage.getItem("myGameCoins") === null) {
    coins = 1000;
    localStorage.setItem("myGameCoins", coins);
}

// Display the player's coins
function updateCoinsDisplay() {
    document.getElementById("player-coins").textContent = coins;
}

// Display all NPC cards
function displayNPCs() {
    const container = document.getElementById("npc-container");

    container.innerHTML = "";

    npcs.forEach((npc) => {

        // Check whether this NPC has been defeated
        const isDefeated = defeatedNPCs.includes(npc.id);

        // Check whether the previous NPC has been defeated
        const isUnlocked =
            npc.id === 0 || defeatedNPCs.includes(npc.id - 1);

        // Decide the NPC's status
        let status = "Locked";
        let statusClass = "locked";

        if (isDefeated) {
            status = "Defeated ✓";
            statusClass = "defeated";
        } else if (isUnlocked) {
            status = "Available";
            statusClass = "available";
        }

        // Create the NPC card
        const card = document.createElement("div");
        card.className = "npc-card";

        card.innerHTML = `
            <h2>${npc.name}</h2>

            <p><strong>Difficulty:</strong> ${npc.difficulty}</p>

            <p><strong>Theme:</strong> ${npc.theme}</p>

            <p><strong>Victory Reward:</strong> ${npc.reward} Coins</p>

            <span class="npc-status ${statusClass}">
                ${status}
            </span>

            <button
                class="challenge-button"
                ${!isUnlocked ? "disabled" : ""}
                onclick="challengeNPC(${npc.id})"
            >
                ${isDefeated ? "Battle Again" : isUnlocked ? "Challenge" : "Locked"}
            </button>
        `;

        container.appendChild(card);
    });
}

function challengeNPC(npcId) {

    const isUnlocked =
        npcId === 0 || defeatedNPCs.includes(npcId - 1);

    if (!isUnlocked) {
        return;
    }

    // Open the battle page with the selected NPC.
    window.location.href = "battle.html?npc=" + npcId;
}

// Save progress after winning an NPC battle
function defeatNPC(npcId) {
    // Prevent duplicate rewards
    if (defeatedNPCs.includes(npcId)) {
        return;
    }

    // Add the NPC to the defeated list
    defeatedNPCs.push(npcId);

    // Give the player Coins
    coins += npcs[npcId].reward;

    // Save progress
    localStorage.setItem(
        "myGameDefeatedNPCs",
        JSON.stringify(defeatedNPCs)
    );

    localStorage.setItem("myGameCoins", coins);

    // Update the screen
    updateCoinsDisplay();
    displayNPCs();

    alert(
        "Victory!\n\nYou defeated " + npcs[npcId].name +
        "!\nYou earned " + npcs[npcId].reward + " Coins!"
    );
}

// Return to the main menu
function goBack() {
    window.location.href = "../index.html";
}

// Load everything when the page opens
updateCoinsDisplay();
displayNPCs();
