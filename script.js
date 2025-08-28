/*
  Quiz Sweeper - Vanilla JS
  Runs fully client-side for GitHub Pages hosting
*/

// ===========================
// Global Config & State
// ===========================
const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 10;
const NUM_MINES = 15;
const STARTING_LIVES = 3;

/** @typedef {{
 *  isMine: boolean,
 *  isRevealed: boolean,
 *  isFlagged: boolean,
 *  adjacentMines: number
 * }} Cell
 */

/** @type {Cell[][]} */
let boardData = [];
let gameIsOver = false;
let livesRemaining = STARTING_LIVES;
let flaggedCount = 0;
let minesLeftDisplayCount = NUM_MINES;

// Quiz modal state
let currentQuestionTile = null; // { row: number, col: number }
let currentCorrectAnswer = null;
let currentSelectedAnswer = null;

// ===========================
// DOM Elements
// ===========================
const boardEl = document.getElementById('game-board');
const minesLeftEl = document.getElementById('mines-left');
const livesLeftEl = document.getElementById('lives-left');
const restartBtn = document.getElementById('restart-btn');

// Quiz modal elements
const quizOverlayEl = document.getElementById('quiz-overlay');
const closeQuizBtn = document.getElementById('close-quiz');
const questionTextEl = document.getElementById('question-text');
const answerOptionsEl = document.getElementById('answer-options');
const submitAnswerBtn = document.getElementById('submit-answer');

// End screen elements
const endOverlayEl = document.getElementById('end-overlay');
const endTitleEl = document.getElementById('end-title');
const endMessageEl = document.getElementById('end-message');
const playAgainBtn = document.getElementById('play-again');

// ===========================
// Quiz Database (15-20 Qs)
// ===========================
/** @type {{question: string, options: string[], answer: string}[]} */
const QUIZ_QUESTIONS = [
  {
    question: 'Siapakah presiden pertama Indonesia?',
    options: ['Soeharto', 'Soekarno', 'B.J. Habibie', 'Megawati'],
    answer: 'Soekarno',
  },
  {
    question: 'Ibu kota negara Indonesia adalah?',
    options: ['Bandung', 'Surabaya', 'Jakarta', 'Medan'],
    answer: 'Jakarta',
  },
  {
    question: 'Pulau terbesar di Indonesia adalah?',
    options: ['Jawa', 'Sumatra', 'Kalimantan', 'Sulawesi'],
    answer: 'Kalimantan',
  },
  {
    question: 'Satuan SI untuk gaya adalah?',
    options: ['Joule', 'Newton', 'Pascal', 'Watt'],
    answer: 'Newton',
  },
  {
    question: 'Planet terdekat dengan Matahari adalah?',
    options: ['Venus', 'Merkurius', 'Bumi', 'Mars'],
    answer: 'Merkurius',
  },
  {
    question: 'Hasil dari 12 × 8 adalah?',
    options: ['80', '96', '88', '92'],
    answer: '96',
  },
  {
    question: 'Gunung tertinggi di Indonesia adalah?',
    options: ['Semeru', 'Kerinci', 'Jaya Wijaya (Puncak Jaya)', 'Rinjani'],
    answer: 'Jaya Wijaya (Puncak Jaya)',
  },
  {
    question: 'Lambang sila ketiga Pancasila adalah?',
    options: ['Rantai Emas', 'Pohon Beringin', 'Bintang', 'Kepala Banteng'],
    answer: 'Pohon Beringin',
  },
  {
    question: 'Candi Borobudur terletak di provinsi?',
    options: ['Jawa Timur', 'Jawa Barat', 'Jawa Tengah', 'DI Yogyakarta'],
    answer: 'Jawa Tengah',
  },
  {
    question: 'Proses perubahan air menjadi uap disebut?',
    options: ['Kondensasi', 'Evaporasi', 'Sublimasi', 'Deposisi'],
    answer: 'Evaporasi',
  },
  {
    question: 'Alat untuk mengukur suhu adalah?',
    options: ['Barometer', 'Higrometer', 'Termometer', 'Anemometer'],
    answer: 'Termometer',
  },
  {
    question: 'Benua terbesar di dunia adalah?',
    options: ['Afrika', 'Asia', 'Amerika', 'Eropa'],
    answer: 'Asia',
  },
  {
    question: 'Warna primer dalam seni rupa adalah?',
    options: ['Merah, Kuning, Biru', 'Hijau, Oranye, Ungu', 'Merah, Hijau, Biru', 'Cyan, Magenta, Kuning'],
    answer: 'Merah, Kuning, Biru',
  },
  {
    question: 'Organ yang memompa darah ke seluruh tubuh adalah?',
    options: ['Paru-paru', 'Jantung', 'Lambung', 'Ginjal'],
    answer: 'Jantung',
  },
  {
    question: 'Suku kata “ber-” pada kata “bermain” adalah jenis imbuhan?',
    options: ['Awalan', 'Akhiran', 'Sisipan', 'Konfiks'],
    answer: 'Awalan',
  },
  {
    question: 'Ibu kota provinsi Jawa Barat adalah?',
    options: ['Bogor', 'Cirebon', 'Bandung', 'Bekasi'],
    answer: 'Bandung',
  },
  {
    question: 'Alat musik tradisional dari Jawa Barat adalah?',
    options: ['Angklung', 'Sasando', 'Gamelan Bali', 'Tifa'],
    answer: 'Angklung',
  },
  {
    question: 'Sisa pembagian 25 : 4 adalah?',
    options: ['0', '1', '2', '3'],
    answer: '1',
  },
  {
    question: 'Simbol kimia untuk air adalah?',
    options: ['CO₂', 'H₂O', 'O₂', 'NaCl'],
    answer: 'H₂O',
  },
  {
    question: 'Tulisan riwayat hidup seseorang disebut?',
    options: ['Puisi', 'Cerpen', 'Biografi', 'Esai'],
    answer: 'Biografi',
  },
];

// ===========================
// Initialization
// ===========================
function initGame() {
  // Reset state
  gameIsOver = false;
  livesRemaining = STARTING_LIVES;
  flaggedCount = 0;
  minesLeftDisplayCount = NUM_MINES;
  currentQuestionTile = null;
  currentCorrectAnswer = null;
  currentSelectedAnswer = null;

  // Update UI basics
  minesLeftEl.textContent = String(minesLeftDisplayCount);
  livesLeftEl.textContent = String(livesRemaining);

  // Prepare board data
  boardData = [];
  for (let r = 0; r < BOARD_HEIGHT; r++) {
    const row = [];
    for (let c = 0; c < BOARD_WIDTH; c++) {
      row.push({ isMine: false, isRevealed: false, isFlagged: false, adjacentMines: 0 });
    }
    boardData.push(row);
  }

  // Place mines randomly
  placeMines(NUM_MINES);
  // Compute adjacent numbers
  computeAdjacentCounts();
  // Render board
  renderBoard();
  // Hide overlays if visible
  hideQuiz();
  hideEndScreen();
}

function placeMines(minesToPlace) {
  const totalCells = BOARD_WIDTH * BOARD_HEIGHT;
  const indices = Array.from({ length: totalCells }, (_, i) => i);
  shuffleArray(indices);
  for (let i = 0; i < minesToPlace; i++) {
    const idx = indices[i];
    const r = Math.floor(idx / BOARD_WIDTH);
    const c = idx % BOARD_WIDTH;
    boardData[r][c].isMine = true;
  }
}

function computeAdjacentCounts() {
  for (let r = 0; r < BOARD_HEIGHT; r++) {
    for (let c = 0; c < BOARD_WIDTH; c++) {
      if (boardData[r][c].isMine) {
        boardData[r][c].adjacentMines = 0;
        continue;
      }
      let count = 0;
      for (const [nr, nc] of getNeighbors(r, c)) {
        if (boardData[nr][nc].isMine) count++;
      }
      boardData[r][c].adjacentMines = count;
    }
  }
}

function renderBoard() {
  boardEl.innerHTML = '';
  boardEl.style.setProperty('--cols', String(BOARD_WIDTH));

  for (let r = 0; r < BOARD_HEIGHT; r++) {
    for (let c = 0; c < BOARD_WIDTH; c++) {
      const cell = boardData[r][c];
      const tile = document.createElement('div');
      tile.className = 'tile tile-hidden';
      tile.setAttribute('role', 'gridcell');
      tile.setAttribute('data-row', String(r));
      tile.setAttribute('data-col', String(c));
      tile.setAttribute('aria-label', 'Kotak tertutup');
      tile.tabIndex = 0; // basic keyboard focus

      boardEl.appendChild(tile);
    }
  }
}

// ===========================
// Event Handling
// ===========================
boardEl.addEventListener('click', (e) => {
  if (gameIsOver) return;
  const target = e.target;
  if (!(target instanceof HTMLElement)) return;
  if (!target.classList.contains('tile')) return;

  const row = Number(target.getAttribute('data-row'));
  const col = Number(target.getAttribute('data-col'));
  const cell = boardData[row][col];
  if (cell.isRevealed || cell.isFlagged) return;

  openQuiz(row, col);
});

boardEl.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  if (gameIsOver) return;
  const target = e.target;
  if (!(target instanceof HTMLElement)) return;
  if (!target.classList.contains('tile')) return;

  const row = Number(target.getAttribute('data-row'));
  const col = Number(target.getAttribute('data-col'));
  toggleFlag(row, col);
});

restartBtn.addEventListener('click', () => initGame());
playAgainBtn.addEventListener('click', () => initGame());
closeQuizBtn.addEventListener('click', () => hideQuiz());

// Submit answer is attached once; its behavior depends on current state variables
submitAnswerBtn.addEventListener('click', () => {
  if (currentSelectedAnswer == null) return;
  const isCorrect = currentSelectedAnswer === currentCorrectAnswer;
  hideQuiz();

  if (isCorrect) {
    if (!currentQuestionTile) return;
    const { row, col } = currentQuestionTile;
    revealTile(row, col);
  } else {
    livesRemaining = Math.max(0, livesRemaining - 1);
    updateLivesUI();
    if (livesRemaining <= 0) {
      gameOver(false);
    }
  }
});

// ===========================
// Quiz Modal Logic
// ===========================
function openQuiz(row, col) {
  const question = getRandomQuestion();
  currentQuestionTile = { row, col };
  currentCorrectAnswer = question.answer;
  currentSelectedAnswer = null;

  questionTextEl.textContent = question.question;
  renderAnswerOptions(question.options);

  quizOverlayEl.classList.add('show');
  quizOverlayEl.setAttribute('aria-hidden', 'false');
}

function hideQuiz() {
  quizOverlayEl.classList.remove('show');
  quizOverlayEl.setAttribute('aria-hidden', 'true');
  // Reset selection state
  currentSelectedAnswer = null;
  submitAnswerBtn.disabled = true;
}

function renderAnswerOptions(options) {
  answerOptionsEl.innerHTML = '';
  options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'answer-btn';
    btn.textContent = opt;
    btn.addEventListener('click', () => {
      currentSelectedAnswer = opt;
      // mark selection
      for (const child of answerOptionsEl.children) {
        child.classList.remove('selected');
      }
      btn.classList.add('selected');
      submitAnswerBtn.disabled = false;
    });
    answerOptionsEl.appendChild(btn);
  });
}

function getRandomQuestion() {
  return QUIZ_QUESTIONS[Math.floor(Math.random() * QUIZ_QUESTIONS.length)];
}

// ===========================
// Game Mechanics
// ===========================
function toggleFlag(row, col) {
  const cell = boardData[row][col];
  if (cell.isRevealed) return;

  cell.isFlagged = !cell.isFlagged;
  const tile = getTileEl(row, col);
  if (cell.isFlagged) {
    tile.classList.add('tile-flagged');
    flaggedCount++;
  } else {
    tile.classList.remove('tile-flagged');
    flaggedCount = Math.max(0, flaggedCount - 1);
  }
  updateMinesLeftUI();
}

function revealTile(row, col) {
  if (!inBounds(row, col)) return;
  const cell = boardData[row][col];
  if (cell.isRevealed || cell.isFlagged) return;

  cell.isRevealed = true;
  const tile = getTileEl(row, col);
  tile.classList.remove('tile-hidden');
  tile.classList.add('tile-revealed');
  tile.removeAttribute('aria-label');

  if (cell.isMine) {
    tile.classList.add('tile-mine');
    gameOver(false);
    return;
  }

  if (cell.adjacentMines > 0) {
    tile.textContent = String(cell.adjacentMines);
    tile.classList.add(`num-${cell.adjacentMines}`);
  } else {
    tile.textContent = '';
    floodFillReveal(row, col);
  }

  checkWinCondition();
}

function floodFillReveal(startRow, startCol) {
  // BFS to avoid deep recursion
  const queue = [];
  queue.push([startRow, startCol]);

  while (queue.length > 0) {
    const [r, c] = queue.shift();
    for (const [nr, nc] of getNeighbors(r, c)) {
      const neighbor = boardData[nr][nc];
      if (neighbor.isRevealed || neighbor.isFlagged || neighbor.isMine) continue;

      neighbor.isRevealed = true;
      const tile = getTileEl(nr, nc);
      tile.classList.remove('tile-hidden');
      tile.classList.add('tile-revealed');
      tile.removeAttribute('aria-label');

      if (neighbor.adjacentMines > 0) {
        tile.textContent = String(neighbor.adjacentMines);
        tile.classList.add(`num-${neighbor.adjacentMines}`);
      } else {
        // Continue flood only for zero-cells
        tile.textContent = '';
        queue.push([nr, nc]);
      }
    }
  }
}

function checkWinCondition() {
  for (let r = 0; r < BOARD_HEIGHT; r++) {
    for (let c = 0; c < BOARD_WIDTH; c++) {
      const cell = boardData[r][c];
      if (!cell.isMine && !cell.isRevealed) {
        return false;
      }
    }
  }
  gameOver(true);
  return true;
}

function gameOver(isWin) {
  if (gameIsOver) return;
  gameIsOver = true;

  if (!isWin) {
    // reveal all mines
    for (let r = 0; r < BOARD_HEIGHT; r++) {
      for (let c = 0; c < BOARD_WIDTH; c++) {
        const cell = boardData[r][c];
        if (cell.isMine) {
          const tile = getTileEl(r, c);
          tile.classList.remove('tile-hidden');
          tile.classList.add('tile-revealed', 'tile-mine');
        }
      }
    }
  }

  showEndScreen(isWin);
}

// ===========================
// UI Helpers
// ===========================
function updateMinesLeftUI() {
  minesLeftDisplayCount = Math.max(0, NUM_MINES - flaggedCount);
  minesLeftEl.textContent = String(minesLeftDisplayCount);
}

function updateLivesUI() {
  livesLeftEl.textContent = String(livesRemaining);
}

function getTileEl(row, col) {
  return boardEl.querySelector(`.tile[data-row="${row}"][data-col="${col}"]`);
}

function showEndScreen(isWin) {
  endTitleEl.textContent = isWin ? 'Selamat, Anda Menang! 🎉' : 'Yah, Anda Kalah! 😢';
  endMessageEl.textContent = isWin
    ? 'Anda berhasil membuka semua kotak yang aman.'
    : 'Anda terkena ranjau atau kehabisan nyawa.';
  endOverlayEl.classList.add('show');
  endOverlayEl.setAttribute('aria-hidden', 'false');
}

function hideEndScreen() {
  endOverlayEl.classList.remove('show');
  endOverlayEl.setAttribute('aria-hidden', 'true');
}

// ===========================
// Utility
// ===========================
function inBounds(r, c) {
  return r >= 0 && r < BOARD_HEIGHT && c >= 0 && c < BOARD_WIDTH;
}

function* getNeighbors(r, c) {
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (inBounds(nr, nc)) yield [nr, nc];
    }
  }
}

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

// ===========================
// Boot
// ===========================
window.addEventListener('DOMContentLoaded', () => {
  initGame();
});

