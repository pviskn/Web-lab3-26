const size = 4;
const gameBoard = document.getElementById('game-board');

let board = [];

// пустое игровое поле
function createBoard() {
    board = [];

    for (let i = 0; i < size; i++) {
        board.push(new Array(size).fill(0));
    }
}

function renderBoard() {
    gameBoard.replaceChildren();

    for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');

            const value = board[row][col];
            if (value !== 0) {
                cell.textContent = value;
                if (value <= 2048) {
                    cell.classList.add('tile-' + value);
                } else {
                    cell.classList.add('tile-large');
                }
}

            gameBoard.appendChild(cell);
        }
    }
}

// добавление случайной плитки
function addRandomTile() {
    const emptyCells = [];

    for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
            if (board[row][col] === 0) {
                emptyCells.push({ row, col });
            }
        }
    }

    if (emptyCells.length === 0) {
        return;
    }

    const index = Math.floor(Math.random() * emptyCells.length);
    const cell = emptyCells[index];

    board[cell.row][cell.col] = Math.random() < 0.9 ? 2 : 4;
}

createBoard();

// начальные плитки
const tileCount = Math.floor(Math.random() * 3) + 1;

for (let i = 0; i < tileCount; i++) {
    addRandomTile();
}

renderBoard();