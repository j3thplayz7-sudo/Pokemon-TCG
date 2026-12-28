
// =================================
// GUESS THE CARD GAME
// =================================

// Five mystery card questions.
const guessQuestions = [
    {
        clue: "I am a legendary creature. I have 100 ATK and 150 HP. I breathe fire.",
        answers: ["Flame Knight", "Golden Dragon", "Thunder Beast", "Forest Archer"],
        correct: "Golden Dragon"
    },
    {
        clue: "I am an epic creature. I have 65 ATK and 80 HP. I command lightning.",
        answers: ["Aqua Guardian", "Shadow Mage", "Thunder Beast", "Flame Knight"],
        correct: "Thunder Beast"
    },
    {
        clue: "I am a rare defender of the ocean. I have 35 ATK and 90 HP.",
        answers: ["Aqua Guardian", "Golden Dragon", "Forest Archer", "Shadow Mage"],
        correct: "Aqua Guardian"
    },
    {
        clue: "I am a common warrior who uses fire abilities. I have 20 ATK and 60 HP.",
        answers: ["Thunder Beast", "Flame Knight", "Aqua Guardian", "Golden Dragon"],
        correct: "Flame Knight"
    },
    {
        clue: "I am a common expert archer who protects the forest. I have 30 ATK and 40 HP.",
        answers: ["Shadow Mage", "Golden Dragon", "Forest Archer", "Flame Knight"],
        correct: "Forest Archer"
    }
];

let currentQuestion = 0;
let guessScore = 0;
let answered = false;

// Start or restart the game.
function startGuessGame() {

    currentQuestion = 0;
    guessScore = 0;
    answered = false;

    // Shuffle the questions.
    guessQuestions.sort(() => Math.random() - 0.5);

    document.getElementById("guess-score").textContent = guessScore;
    document.getElementById("guess-message").textContent = "";

    showQuestion();
}

// Display the current question.
function showQuestion() {

    answered = false;

    const question = guessQuestions[currentQuestion];

    document.getElementById("question-number").textContent =
        currentQuestion + 1;

    document.getElementById("card-clue").textContent = question.clue;

    document.getElementById("guess-message").textContent = "";

    document.getElementById("next-question-button").hidden = true;

    const optionsContainer = document.getElementById("answer-options");

    optionsContainer.innerHTML = "";

    // Shuffle the answer options.
    const shuffledAnswers = [...question.answers]
        .sort(() => Math.random() - 0.5);

    shuffledAnswers.forEach(answer => {

        const button = document.createElement("button");

        button.textContent = answer;

        button.addEventListener("click", () => checkAnswer(answer, button));

        optionsContainer.appendChild(button);
    });
}

// Check the player's answer.
function checkAnswer(answer, button) {

    if (answered) return;

    answered = true;

    const question = guessQuestions[currentQuestion];

    const buttons = document.querySelectorAll(".answer-options button");

    buttons.forEach(option => {
        option.disabled = true;

        if (option.textContent === question.correct) {
            option.classList.add("correct");
        }
    });

    if (answer === question.correct) {

        guessScore++;

        document.getElementById("guess-message").textContent =
            "✅ Correct! Great job!";

    } else {

        button.classList.add("wrong");

        document.getElementById("guess-message").textContent =
            "❌ Incorrect! The answer was " + question.correct;
    }

    document.getElementById("guess-score").textContent = guessScore;

    document.getElementById("next-question-button").hidden = false;

    if (currentQuestion === 4) {
        document.getElementById("next-question-button").textContent =
            "Finish Game";
    } else {
        document.getElementById("next-question-button").textContent =
            "Next Question";
    }
}

// Move to the next question.
function nextQuestion() {

    currentQuestion++;

    if (currentQuestion >= guessQuestions.length) {
        finishGuessGame();
    } else {
        showQuestion();
    }
}

// Finish the game.
function finishGuessGame() {

    document.getElementById("card-clue").textContent =
        "You completed all 5 questions!";

    document.getElementById("answer-options").innerHTML = "";

    document.getElementById("next-question-button").hidden = true;

    if (guessScore === 5) {

        document.getElementById("guess-message").textContent =
            "🏆 Perfect score! You earned 50 Coins!";

        let coins = Number(localStorage.getItem("myGameCoins")) || 0;

        coins += 50;

        localStorage.setItem("myGameCoins", coins);

    } else {

        document.getElementById("guess-message").textContent =
            "You scored " + guessScore + "/5. Get all 5 correct to earn 50 Coins!";
    }
}

// Automatically start the game.
startGuessGame();
