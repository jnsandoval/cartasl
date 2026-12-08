"use strict";
const SYMBOLS = ["💎", "👑", "🔥", "⚡", "🚀", "🍀", "🎯", "🎲"];
let cards = [];
let flippedElements = [];
let flippedIndices = [];
let lockBoard = false;
let score = 0;
let moves = 0;
let matchedPairs = 0;
let streak = 0;
const boardEl = document.getElementById("board");
const scoreEl = document.getElementById("score");
const movesEl = document.getElementById("moves");
const pairsEl = document.getElementById("pairs");
const statusEl = document.getElementById("status");
const resetBtn = document.getElementById("reset-btn");
function shuffleCards(symbols) {
    const deck = [...symbols, ...symbols].map((symbol, index) => ({
        id: index,
        symbol,
        matched: false,
    }));
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const temp = deck[i];
        deck[i] = deck[j];
        deck[j] = temp;
    }
    return deck;
}
function updateScoreboard() {
    scoreEl.textContent = score.toString();
    movesEl.textContent = moves.toString();
    pairsEl.textContent = `${matchedPairs} / ${SYMBOLS.length}`;
}
function renderBoard() {
    boardEl.innerHTML = "";
    cards.forEach((card, index) => {
        const cardEl = document.createElement("div");
        cardEl.className = "card";
        cardEl.innerHTML = `
      <div class="card-inner">
        <div class="card-front"></div>
        <div class="card-back">${card.symbol}</div>
      </div>
    `;
        cardEl.addEventListener("click", () => handleCardClick(index, cardEl));
        boardEl.appendChild(cardEl);
    });
}
function handleCardClick(index, cardEl) {
    if (lockBoard)
        return;
    if (cards[index].matched)
        return;
    if (flippedIndices.includes(index))
        return;
    cardEl.classList.add("flipped");
    flippedIndices.push(index);
    flippedElements.push(cardEl);
    if (flippedIndices.length === 2) {
        moves++;
        lockBoard = true;
        checkForMatch();
    }
}
function checkForMatch() {
    const [firstIndex, secondIndex] = flippedIndices;
    const [firstEl, secondEl] = flippedElements;
    if (cards[firstIndex].symbol === cards[secondIndex].symbol) {
        cards[firstIndex].matched = true;
        cards[secondIndex].matched = true;
        matchedPairs++;
        streak++;
        const pointsEarned = 100 + (streak - 1) * 25;
        score += pointsEarned;
        firstEl.classList.add("matched");
        secondEl.classList.add("matched");
        flippedIndices = [];
        flippedElements = [];
        lockBoard = false;
        updateScoreboard();
        if (matchedPairs === SYMBOLS.length) {
            statusEl.textContent = `🏆 ¡Ganaste! Puntuación final: ${score} pts en ${moves} intentos`;
            statusEl.classList.add("victory");
        }
        else {
            statusEl.textContent =
                streak > 1
                    ? `✨ ¡Pareja encontrada! +${pointsEarned} pts (Racha x${streak})`
                    : `✨ ¡Pareja encontrada! +${pointsEarned} pts`;
        }
    }
    else {
        streak = 0;
        score = Math.max(0, score - 10);
        updateScoreboard();
        statusEl.textContent = "❌ No coinciden (-10 pts). Intenta de nuevo";
        setTimeout(() => {
            firstEl.classList.remove("flipped");
            secondEl.classList.remove("flipped");
            flippedIndices = [];
            flippedElements = [];
            lockBoard = false;
        }, 800);
    }
}
function initGame() {
    score = 0;
    moves = 0;
    matchedPairs = 0;
    streak = 0;
    flippedIndices = [];
    flippedElements = [];
    lockBoard = false;
    cards = shuffleCards(SYMBOLS);
    updateScoreboard();
    renderBoard();
    statusEl.classList.remove("victory");
    statusEl.textContent = "Selecciona dos cartas similares para sumar puntos";
}
resetBtn.addEventListener("click", initGame);
initGame();
