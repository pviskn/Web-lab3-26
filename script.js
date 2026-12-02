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

            if (board[row][col] !== 0) {
                cell.textContent = board[row][col];
            }

            gameBoard.appendChild(cell);
        }
    }
}

createBoard();
renderBoard();