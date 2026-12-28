
// =================================
// CARD TRIVIA GAME
// =================================

// Ten trivia questions.
const triviaQuestions = [
    {
        question: "Which rarity is the highest in the game?",
        answers: ["Common", "Rare", "Epic", "Legendary"],
        correct: "Legendary"
    },
    {
        question: "How much ATK does Golden Dragon have?",
        answers: ["65", "80", "100", "120"],
        correct: "100"
    },
    {
        question: "How much HP does Aqua Guardian have?",
        answers: ["60", "80", "90", "150"],
        correct: "90"
    },
    {
        question: "How many cards can a player have in their deck?",
        answers: ["10", "15", "20", "25"],
        correct: "20"
    },
    {
        question: "How much does a Standard Pack cost?",
        answers: ["100 Coins", "200 Coins", "300 Coins", "500 Coins"],
        correct: "100 Coins"
    },
    {
        question: "Which card is an Epic rarity?",
        answers: ["Flame Knight", "Aqua Guardian", "Thunder Beast", "Forest Archer"],
        correct: "Thunder Beast"
    },
    {
        question: "How many cards are inside each booster pack?",
        answers: ["1", "2", "3", "5"],
        correct: "3"
    },
    {
        question: "Which NPC uses memes?",
        answers: ["Football Fan", "Roblox Kid", "Reddit User", "Discord Moderator"],
        correct: "Reddit User"
    },
    {
        question: "What is the starting coin balance for a new player?",
        answers: ["100", "500", "1,000", "5,000"],
        correct: "1,000"
    },
    {
        question: "Which card has the highest HP?",
        answers: ["Flame Knight", "Golden Dragon", "Shadow Mage", "Forest Archer"],
        correct: "Golden Dragon"
    }
];

let currentTriviaQuestion = 0;
let triviaScore = 0;
let triviaAnswered = false;

// Start or restart the game.
function startTrivia() {

    currentTriviaQuestion = 0;
    triviaScore = 0;
    triviaAnswered = false;

    // Shuffle the questions.
    triviaQuestions.sort(() => Math.random() - 0.5);

    document.getElementById("trivia-score").textContent = triviaScore;
    document.getElementById("trivia-message").textContent = "";

    showTriviaQuestion();
}

// Display a question.
function showTriviaQuestion() {

    triviaAnswered = false;

    const question = triviaQuestions[currentTriviaQuestion];

    document.getElementById("trivia-question-number").textContent =
        currentTriviaQuestion + 1;

    document.getElementById("trivia-question").textContent =
        question.question;

    document.getElementById("trivia-message").textContent = "";

    document.getElementById("trivia-next-button").hidden = true;

    const optionsContainer = document.getElementById("trivia-options");

    optionsContainer.innerHTML = "";

    // Shuffle answer options.
    const shuffledAnswers = [...question.answers]
        .sort(() => Math.random() - 0.5);

    shuffledAnswers.forEach(answer => {

        const button = document.createElement("button");

        button.textContent = answer;

        button.addEventListener("click", () => checkTriviaAnswer(answer, button));

        optionsContainer.appendChild(button);
    });
}

// Check the selected answer.
function checkTriviaAnswer(answer, button) {

    if (triviaAnswered) return;

    triviaAnswered = true;

    const question = triviaQuestions[currentTriviaQuestion];

    const buttons = document.querySelectorAll(".trivia-options button");

    buttons.forEach(option => {

        option.disabled = true;

        if (option.textContent === question.correct) {
            option.classList.add("correct");
        }
    });

    if (answer === question.correct) {

        triviaScore++;

        document.getElementById("trivia-message").textContent =
            "✅ Correct!";

    } else {

        button.classList.add("wrong");

        document.getElementById("trivia-message").textContent =
            "❌ Incorrect! The correct answer was " + question.correct;
    }

    document.getElementById("trivia-score").textContent = triviaScore;

    document.getElementById("trivia-next-button").hidden = false;

    if (currentTriviaQuestion === 9) {

        document.getElementById("trivia-next-button").textContent =
            "Finish Game";

    } else {

        document.getElementById("trivia-next-button").textContent =
            "Next Question";
    }
}

// Move to the next question.
function nextTriviaQuestion() {

    currentTriviaQuestion++;

    if (currentTriviaQuestion >= triviaQuestions.length) {

        finishTrivia();

    } else {

        showTriviaQuestion();
    }
}

// Finish the game and award Coins.
function finishTrivia() {

    document.getElementById("trivia-question").textContent =
        "You completed all 10 questions!";

    document.getElementById("trivia-options").innerHTML = "";

    document.getElementById("trivia-next-button").hidden = true;

    if (triviaScore >= 8) {

        document.getElementById("trivia-message").textContent =
            "🏆 Excellent! You scored " + triviaScore + "/10 and earned 100 Coins!";

        let coins = Number(localStorage.getItem("myGameCoins")) || 0;

        coins += 100;

        localStorage.setItem("myGameCoins", coins);

    } else {

        document.getElementById("trivia-message").textContent =
            "You scored " + triviaScore + "/10. Get at least 8 correct to earn 100 Coins!";
    }
}

// Automatically start the game.
startTrivia();
