interface CardItem {
  id: number;
  symbol: string;
  matched: boolean;
}

const SYMBOLS: string[] = ["💎", "👑", "🔥", "⚡", "🚀", "🍀", "🎯", "🎲"];

let cards: CardItem[] = [];
let flippedElements: HTMLDivElement[] = [];
let flippedIndices: number[] = [];
let lockBoard: boolean = false;
let score: number = 0;
let moves: number = 0;
let matchedPairs: number = 0;
let streak: number = 0;

const boardEl = document.getElementById("board") as HTMLDivElement;
const scoreEl = document.getElementById("score") as HTMLSpanElement;
const movesEl = document.getElementById("moves") as HTMLSpanElement;
const pairsEl = document.getElementById("pairs") as HTMLSpanElement;
const statusEl = document.getElementById("status") as HTMLDivElement;
const resetBtn = document.getElementById("reset-btn") as HTMLButtonElement;

function shuffleCards(symbols: string[]): CardItem[] {
  const deck: CardItem[] = [...symbols, ...symbols].map((symbol, index) => ({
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

function updateScoreboard(): void {
  scoreEl.textContent = score.toString();
  movesEl.textContent = moves.toString();
  pairsEl.textContent = `${matchedPairs} / ${SYMBOLS.length}`;
}

function renderBoard(): void {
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

function handleCardClick(index: number, cardEl: HTMLDivElement): void {
  if (lockBoard) return;
  if (cards[index].matched) return;
  if (flippedIndices.includes(index)) return;

  cardEl.classList.add("flipped");
  flippedIndices.push(index);
  flippedElements.push(cardEl);

  if (flippedIndices.length === 2) {
    moves++;
    lockBoard = true;
    checkForMatch();
  }
}

function checkForMatch(): void {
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
    } else {
      statusEl.textContent =
        streak > 1
          ? `✨ ¡Pareja encontrada! +${pointsEarned} pts (Racha x${streak})`
          : `✨ ¡Pareja encontrada! +${pointsEarned} pts`;
    }
  } else {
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

function initGame(): void {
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