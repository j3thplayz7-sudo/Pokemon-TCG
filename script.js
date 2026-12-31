// =================================
// STARTING PLAYER COINS
// =================================

if (localStorage.getItem("myGameCoins") === null) {
    localStorage.setItem("myGameCoins", "5000");
}


/* =================================
   PLAYER DATA
================================= */

// Default player information
let playerName = "Player";
let playerLevel = 1;
let playerXP = 0;

// Calculate XP needed based on the player's current level.
function getXPRequired() {
    return 100 + ((playerLevel - 1) * 50);
}

// Name used to store our data in the browser
const SAVE_KEY = "myGameSave";

// Player settings
let soundEnabled = true;
let animationsEnabled = true;


/* =================================
   SCREEN NAVIGATION
================================= */

function showScreen(screenId) {
    const screens = document.querySelectorAll(".screen");

    screens.forEach(function(screen) {
        screen.classList.add("hidden");
    });

    const selectedScreen = document.getElementById(screenId);

    if (selectedScreen) {
        selectedScreen.classList.remove("hidden");
    } else {
        console.error("Screen not found: " + screenId);
    }
}


/* =================================
   PLAYER PROFILE
================================= */

function openProfile() {
    showScreen("profile-screen");

    document.getElementById("username-input").value = playerName;
    document.getElementById("profile-message").textContent = "";
}

function saveProfile() {
    const username = document.getElementById("username-input").value.trim();

    if (username === "") {
        document.getElementById("profile-message").textContent =
            "Please enter a username!";
        return;
    }

    playerName = username;

    updateProfileDisplay();
    saveGame();

    document.getElementById("profile-message").textContent =
        "Username updated successfully!";
}



/* =================================
   UPDATE PROFILE DISPLAY
================================= */

function updateProfileDisplay() {

    // Update navbar username if it exists.
    const playerNameElement = document.getElementById("player-name");

    if (playerNameElement) {
        playerNameElement.textContent = playerName;
    }

    // Update profile icon if it exists.
    const profileIcon = document.getElementById("profile-icon");

    if (profileIcon) {
        profileIcon.textContent = playerName.charAt(0).toUpperCase();
    }

    // Update welcome message if it exists.
    const welcomeName = document.getElementById("welcome-name");

    if (welcomeName) {
        welcomeName.textContent = playerName;
    }
}





/* =================================
   XP AND LEVEL SYSTEM
================================= */

function updateProgression() {

    // Get the XP required for the current level.
    const xpRequired = getXPRequired();

    const xpPercentage = (playerXP / xpRequired) * 100;

    // Update profile screen if elements exist.
    const currentLevel = document.getElementById("current-level");
    if (currentLevel) {
        currentLevel.textContent = "Level " + playerLevel;
    }

    const playerLevelDisplay = document.getElementById("player-level");
    if (playerLevelDisplay) {
        playerLevelDisplay.textContent = "Level " + playerLevel;
    }

    const xpText = document.getElementById("xp-text");
    if (xpText) {
        xpText.textContent = playerXP + " / " + xpRequired + " XP";
    }

    const xpFill = document.getElementById("xp-fill");
    if (xpFill) {
        xpFill.style.width = xpPercentage + "%";
    }

    // Update main menu statistics if elements exist.
    const menuLevel = document.getElementById("menu-level");
    if (menuLevel) {
        menuLevel.textContent = "Level " + playerLevel;
    }

    const menuXP = document.getElementById("menu-xp");
    if (menuXP) {
        menuXP.textContent = playerXP + " / " + xpRequired + " XP";
    }
}





function addXP(amount) {

    playerXP += amount;

    while (playerXP >= getXPRequired()) {

        // Remove XP used for the level-up.
        playerXP -= getXPRequired();

        // Increase the player's level.
        playerLevel++;

        // Calculate the Coin reward.
        const coinReward = playerLevel * 50;

        let coins = Number(localStorage.getItem("myGameCoins")) || 0;
        coins += coinReward;
        localStorage.setItem("myGameCoins", coins);

        // Show the level-up popup.
        showLevelUpPopup(playerLevel, coinReward);
    }

    updateProgression();
    saveGame();
}





// Updates the checkboxes to match the saved preferences.
function updateSettingsDisplay() {

    const soundToggle = document.getElementById("sound-toggle");

    if (soundToggle) {
        soundToggle.checked = soundEnabled;
    }

    const animationToggle = document.getElementById("animation-toggle");

    if (animationToggle) {
        animationToggle.checked = animationsEnabled;
    }
}


// Saves the player's settings
function saveSettings() {
    soundEnabled = document.getElementById("sound-toggle").checked;
    animationsEnabled = document.getElementById("animation-toggle").checked;

    saveGame();
}

// Resets all settings to their default values
function resetSettings() {
    soundEnabled = true;
    animationsEnabled = true;

    updateSettingsDisplay();
    saveGame();
}


/* =================================
   SAVE GAME DATA
================================= */

function saveGame() {
    const gameData = {
        name: playerName,
        level: playerLevel,
        xp: playerXP,

        // Save player settings too
        settings: {
            soundEnabled: soundEnabled,
            animationsEnabled: animationsEnabled
        }
    };

    localStorage.setItem(SAVE_KEY, JSON.stringify(gameData));
}



/* =================================
   LOAD GAME DATA
================================= */

function loadGame() {
    const savedData = localStorage.getItem(SAVE_KEY);

    if (savedData !== null) {
        try {
            const gameData = JSON.parse(savedData);

            // Calculate XP required using the SAVED level.
            const savedXPRequired =
                100 + ((gameData.level - 1) * 50);

            if (
                typeof gameData.name === "string" &&
                gameData.name.trim() !== "" &&
                Number.isInteger(gameData.level) &&
                gameData.level >= 1 &&
                Number.isInteger(gameData.xp) &&
                gameData.xp >= 0 &&
                gameData.xp < savedXPRequired
            ) {
                playerName = gameData.name;
                playerLevel = gameData.level;
                playerXP = gameData.xp;

                // Load saved settings.
                if (gameData.settings) {
                    soundEnabled = gameData.settings.soundEnabled ?? true;
                    animationsEnabled = gameData.settings.animationsEnabled ?? true;
                }
            }

        } catch (error) {
            console.error("Could not load saved game data:", error);
        }
    }

    updateProfileDisplay();
    updateProgression();
    updateSettingsDisplay();
}



/* =================================
   LEVEL UP POPUP
================================= */

// Show the level-up popup.
function showLevelUpPopup(level, coins) {

    const popup = document.getElementById("level-up-popup");

    // Only show the popup if it exists on this page.
    if (!popup) {
        alert("Congratulations! You reached Level " + level +
            " and earned " + coins + " Coins!");
        return;
    }

    document.getElementById("level-up-number").textContent =
        "Level " + level;

    document.getElementById("level-up-reward").textContent =
        "You earned " + coins + " Coins!";

    popup.style.display = "flex";
}

// Close the level-up popup.
function closeLevelUpPopup() {
    document.getElementById("level-up-popup").style.display = "none";
}




/* =================================
   START THE GAME
================================= */

loadGame();
