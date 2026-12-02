const size = 4;
const gameBoard = document.getElementById('game-board');
const scoreElement = document.getElementById('score');
const restartBtn = document.getElementById('restart-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const gameOverElement = document.getElementById('game-over');
const gameMessage = document.getElementById('game-message');
const recordForm = document.getElementById('record-form');

let board = [];
let score = 0;
let isGameOver = false;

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

// Отображение текущего счета
function updateScore() {
    scoreElement.textContent = score;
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

// сдвиг и слияние плиток
function mergeLine(line) {
    let numbers = line.filter(value => value !== 0);
    let points = 0;
    let merged = true;

    while (merged) {
        merged = false;
        const result = [];

        for (let i = 0; i < numbers.length; i++) {
            if (numbers[i] === numbers[i + 1]) {
                const value = numbers[i] * 2;

                result.push(value);
                points += value;

                i++;
                merged = true;
            } else {
                result.push(numbers[i]);
            }
        }

        numbers = result;
    }

    while (numbers.length < size) {
        numbers.push(0);
    }

    return { line: numbers, points };
}

// проверка окончания игры
function checkGameOver() {
    for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
            const value = board[row][col];

            if (value === 0) {
                return false;
            }

            if (col < size - 1 && value === board[row][col + 1]) {
                return false;
            }

            if (row < size - 1 && value === board[row + 1][col]) {
                return false;
            }
        }
    }

    return true;
}

// завершение игры
function finishGame() {
    isGameOver = true;
    gameMessage.textContent = 'Игра окончена!';
    gameOverElement.hidden = false;
}

// перемещение плиток
function moveBoard(direction) {
    if (isGameOver) {
        return 0;
    }
    const oldBoard = JSON.stringify(board);
    let points = 0;

    for (let i = 0; i < size; i++) {
        let line = [];

        for (let j = 0; j < size; j++) {
            if (direction === 'left' || direction === 'right') {
                line.push(board[i][j]);
            } else {
                line.push(board[j][i]);
            }
        }

        if (direction === 'right' || direction === 'down') {
            line.reverse();
        }

        const result = mergeLine(line);

        line = result.line;
        points += result.points;

        if (direction === 'right' || direction === 'down') {
            line.reverse();
        }

        for (let j = 0; j < size; j++) {
            if (direction === 'left' || direction === 'right') {
                board[i][j] = line[j];
            } else {
                board[j][i] = line[j];
            }
        }
    }

    if (oldBoard === JSON.stringify(board)) {
        if (checkGameOver()) {
            finishGame();
        }
        return 0;
    }

    const newTileCount = Math.floor(Math.random() * 2) + 1;

    for (let i = 0; i < newTileCount; i++) {
        addRandomTile();
    }

    score += points;
    renderBoard();
    updateScore();
    if (checkGameOver()) {
        finishGame();
    }
    return points;
}

// управление с клавиатуры
document.addEventListener('keydown', function(event) {
    if (isGameOver) {
        return;
    }
    const directions = {
        ArrowLeft: 'left',
        ArrowRight: 'right',
        ArrowUp: 'up',
        ArrowDown: 'down'
    };

    const direction = directions[event.key];

    if (direction) {
        event.preventDefault();
        moveBoard(direction);
    }
});

// начало игры
function startGame() {
    isGameOver = false;
    gameOverElement.hidden = true;
    gameMessage.textContent = 'Игра окончена!';
    recordForm.hidden = false;
    recordForm.reset();
    createBoard();
    score = 0;

    const tileCount = Math.floor(Math.random() * 3) + 1;

    for (let i = 0; i < tileCount; i++) {
        addRandomTile();
    }

    renderBoard();
    updateScore();
}

// кнопки перезапуска
restartBtn.addEventListener('click', startGame);
playAgainBtn.addEventListener('click', startGame);

startGame();
