const size = 4;
const gameBoard = document.getElementById('game-board');
const scoreElement = document.getElementById('score');
const restartBtn = document.getElementById('restart-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const undoBtn = document.getElementById('undo-btn');
const gameOverElement = document.getElementById('game-over');
const gameMessage = document.getElementById('game-message');
const recordForm = document.getElementById('record-form');
const recordsBtn = document.getElementById('records-btn');
const recordsModal = document.getElementById('records-modal');
const closeRecordsBtn = document.getElementById('close-records-btn');
const recordsList = document.getElementById('records-list');
const playerName = document.getElementById('player-name');

let board = [];
let score = 0;
let isGameOver = false;
let previousBoard = null;
let previousScore = 0;
let isRecordSaved = false;
let isAnimating = false;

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
    let numbers = [];
    let points = 0;
    let merged = true;

    for (let i = 0; i < line.length; i++) {
        if (line[i] !== 0) {
            numbers.push({
                value: line[i],
                indexes: [i]
            });
        }
    }

    while (merged) {
        merged = false;
        const result = [];

        for (let i = 0; i < numbers.length; i++) {
            if (numbers[i + 1] &&
                numbers[i].value === numbers[i + 1].value) {

                const value = numbers[i].value * 2;

                result.push({
                    value: value,
                    indexes: numbers[i].indexes.concat(
                        numbers[i + 1].indexes
                    )
                });

                points += value;
                i++;
                merged = true;
            } else {
                result.push(numbers[i]);
            }
        }

        numbers = result;
    }

    const resultLine = [];
    const moves = [];
    const mergedTiles = [];

    for (let i = 0; i < numbers.length; i++) {
        resultLine.push(numbers[i].value);

        if (numbers[i].indexes.length > 1) {
            mergedTiles.push(i);
        }

        for (const index of numbers[i].indexes) {
            moves.push({
                from: index,
                to: i
            });
        }
    }

    while (resultLine.length < size) {
        resultLine.push(0);
    }

    return {
        line: resultLine,
        points: points,
        moves: moves,
        mergedTiles: mergedTiles
    };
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
    gameOverElement.hidden = false;
    undoBtn.disabled = true;

    if (isRecordSaved) {
        gameMessage.textContent = 'Ваш рекорд сохранен';
        recordForm.hidden = true;
    } else {
        gameMessage.textContent = 'Игра окончена!';
        recordForm.hidden = false;
    }

    saveGame();
}

// анимация движения плиток
function animateTiles(moves) {
    const cells = Array.from(gameBoard.children);
    const animations = [];
    const boardRect = gameBoard.getBoundingClientRect();

    for (const move of moves) {
        const from = cells[move.from];
        const to = cells[move.to];

        const fromRect = from.getBoundingClientRect();
        const toRect = to.getBoundingClientRect();

        const tile = from.cloneNode(true);
        tile.classList.add('moving-tile');

        tile.style.left = fromRect.left - boardRect.left + 'px';
        tile.style.top = fromRect.top - boardRect.top + 'px';
        tile.style.width = fromRect.width + 'px';
        tile.style.height = fromRect.height + 'px';

        gameBoard.appendChild(tile);

        const deltaX = toRect.left - fromRect.left;
        const deltaY = toRect.top - fromRect.top;

        const animation = tile.animate([
            { transform: 'translate(0, 0)' },
            {
                transform: `translate(${deltaX}px, ${deltaY}px)`
            }
        ], {
            duration: 150,
            easing: 'ease-in-out',
            fill: 'forwards'
        });

        animations.push(animation.finished);
    }

    for (const cell of cells) {
        cell.className = 'cell';
        cell.textContent = '';
    }

    return Promise.all(animations);
}

// анимация слияния плиток
function animateMergedTiles(mergedTiles) {
    const cells = gameBoard.children;

    for (const index of mergedTiles) {
        cells[index].classList.add('merged-tile');
    }
}

// перемещение плиток
function moveBoard(direction) {
    if (isGameOver || recordsModal.open || isAnimating) {
        return 0;
    }

    const oldBoard = JSON.stringify(board);
    let points = 0;
    const moves = [];
    const mergedTiles = [];

    for (let i = 0; i < size; i++) {
        let line = [];
        const indexes = [];

        for (let j = 0; j < size; j++) {
            if (direction === 'left' || direction === 'right') {
                line.push(board[i][j]);
                indexes.push(i * size + j);
            } else {
                line.push(board[j][i]);
                indexes.push(j * size + i);
            }
        }

        if (direction === 'right' || direction === 'down') {
            line.reverse();
            indexes.reverse();
        }

        const result = mergeLine(line);

        line = result.line;
        points += result.points;

        for (const move of result.moves) {
            moves.push({
                from: indexes[move.from],
                to: indexes[move.to]
            });
        }

        for (const index of result.mergedTiles) {
            mergedTiles.push(indexes[index]);
        }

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

    // сохранение предыдущего хода
    previousBoard = JSON.parse(oldBoard);
    previousScore = score;

    const newTileCount = Math.floor(Math.random() * 2) + 1;

    for (let i = 0; i < newTileCount; i++) {
        addRandomTile();
    }

    score += points;
    isAnimating = true;
    isGameOver = checkGameOver();

    undoBtn.disabled = true;

    saveGame();

    animateTiles(moves).finally(function() {
        renderBoard();
        updateScore();
        animateMergedTiles(mergedTiles);

        isAnimating = false;
        undoBtn.disabled = isGameOver;

        if (isGameOver) {
            finishGame();
        }
    });

    return points;
}

// отмена последнего хода
function undoMove() {
    if (previousBoard === null || isGameOver || isAnimating) {
        return;
    }

    board = previousBoard;
    score = previousScore;

    previousBoard = null;
    previousScore = 0;
    undoBtn.disabled = true;

    renderBoard();
    updateScore();
    saveGame();
}

// управление с клавиатуры
document.addEventListener('keydown', function(event) {
    if (isGameOver || recordsModal.open) {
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

// управление свайпами
let touchStartX = 0;
let touchStartY = 0;

gameBoard.addEventListener('touchstart', function(event) {
    touchStartX = event.changedTouches[0].clientX;
    touchStartY = event.changedTouches[0].clientY;
});

gameBoard.addEventListener('touchend', function(event) {
    if (isGameOver || recordsModal.open) {
        return;
    }

    const touchEndX = event.changedTouches[0].clientX;
    const touchEndY = event.changedTouches[0].clientY;

    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;

    if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 30) {
        return;
    }

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
        moveBoard(deltaX > 0 ? 'right' : 'left');
    } else {
        moveBoard(deltaY > 0 ? 'down' : 'up');
    }
});

// получение рекордов
function getRecords() {
    const records = localStorage.getItem('2048-records');

    return records ? JSON.parse(records) : [];
}

// отображение рекордов
function renderRecords() {
    const records = getRecords();

    recordsList.replaceChildren();

    for (const record of records) {
        const row = document.createElement('tr');
        const name = document.createElement('td');
        const points = document.createElement('td');
        const date = document.createElement('td');

        name.textContent = record.name;
        points.textContent = record.score;
        date.textContent = record.date;

        row.appendChild(name);
        row.appendChild(points);
        row.appendChild(date);

        recordsList.appendChild(row);
    }
}

// сохранение рекорда
function saveRecord(event) {
    event.preventDefault();

    if (!isGameOver || isRecordSaved) {
        return;
    }

    const name = playerName.value.trim();

    if (name === '') {
        playerName.focus();
        return;
    }

    const records = getRecords();

    records.push({
        name: name,
        score: score,
        date: new Date().toLocaleDateString('ru-RU')
    });

    records.sort((a, b) => b.score - a.score);

    localStorage.setItem(
        '2048-records',
        JSON.stringify(records.slice(0, 10))
    );

    isRecordSaved = true;
    recordForm.hidden = true;
    gameMessage.textContent = 'Ваш рекорд сохранен';

    saveGame();
}

// сохранение игры
function saveGame() {
    const gameState = {
        board: board,
        score: score,
        previousBoard: previousBoard,
        previousScore: previousScore,
        isGameOver: isGameOver,
        isRecordSaved: isRecordSaved
    };

    localStorage.setItem('2048-game', JSON.stringify(gameState));
}

// загрузка сохраненной игры
function loadGame() {
    const savedGame = localStorage.getItem('2048-game');

    if (!savedGame) {
        startGame();
        return;
    }

    const gameState = JSON.parse(savedGame);

    board = gameState.board;
    score = gameState.score;
    previousBoard = gameState.previousBoard;
    previousScore = gameState.previousScore;
    isGameOver = gameState.isGameOver;
    isRecordSaved = gameState.isRecordSaved || false;

    renderBoard();
    updateScore();

    undoBtn.disabled = previousBoard === null || isGameOver;

    if (isGameOver) {
        finishGame();
    }
}

// начало игры
function startGame() {
    if (isAnimating) {
        return;
    }

    isRecordSaved = false;
    previousBoard = null;
    previousScore = 0;
    undoBtn.disabled = true;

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
    saveGame();
}

// кнопки перезапуска
restartBtn.addEventListener('click', startGame);
playAgainBtn.addEventListener('click', startGame);

// кнопка отмены хода
undoBtn.addEventListener('click', undoMove);

// открытие таблицы рекордов
recordsBtn.addEventListener('click', function() {
    renderRecords();
    recordsModal.showModal();
});

// закрытие таблицы рекордов
closeRecordsBtn.addEventListener('click', function() {
    recordsModal.close();
});

// сохранение результата
recordForm.addEventListener('submit', saveRecord);

loadGame();