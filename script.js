
/* =================================
   PLAYER DATA
================================= */

// Default player information
let playerName = "Player";
let playerLevel = 1;
let playerXP = 0;

const XP_REQUIRED = 100;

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

    // Update navbar username
    document.getElementById("player-name").textContent = playerName;

    // Update profile icon
    document.getElementById("profile-icon").textContent =
        playerName.charAt(0).toUpperCase();

    // Update main menu welcome message
    document.getElementById("welcome-name").textContent = playerName;
}


/* =================================
   XP AND LEVEL SYSTEM
================================= */

/* UPDATE PLAYER PROGRESSION DISPLAY */
function updateProgression() {

    const xpPercentage = (playerXP / XP_REQUIRED) * 100;

    // Update profile screen
    document.getElementById("current-level").textContent =
        "Level " + playerLevel;

    document.getElementById("player-level").textContent =
        "Level " + playerLevel;

    document.getElementById("xp-text").textContent =
        playerXP + " / " + XP_REQUIRED + " XP";

    document.getElementById("xp-fill").style.width =
        xpPercentage + "%";


    // Update main menu statistics
    document.getElementById("menu-level").textContent =
        "Level " + playerLevel;

    document.getElementById("menu-xp").textContent =
        playerXP + " XP";
}

function addXP(amount) {
    playerXP += amount;

    while (playerXP >= XP_REQUIRED) {
        playerXP -= XP_REQUIRED;
        playerLevel++;

        alert("Congratulations! You reached Level " + playerLevel + "!");
    }

    updateProgression();
    saveGame();
}


// Updates the checkboxes to match the saved preferences
function updateSettingsDisplay() {
    document.getElementById("sound-toggle").checked = soundEnabled;
    document.getElementById("animation-toggle").checked = animationsEnabled;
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

            if (
                typeof gameData.name === "string" &&
                gameData.name.trim() !== "" &&
                Number.isInteger(gameData.level) &&
                gameData.level >= 1 &&
                Number.isInteger(gameData.xp) &&
                gameData.xp >= 0 &&
                gameData.xp < XP_REQUIRED
            ) {
                playerName = gameData.name;
                playerLevel = gameData.level;
                playerXP = gameData.xp;

                // Load saved settings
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
   START THE GAME
================================= */

loadGame();
