document.addEventListener("DOMContentLoaded", () => {
    const rows = 16;
    const cols = 10;
    const container = document.querySelector(".container");
    const items = container.querySelectorAll(".item");

    // --- IMAGE MAP (for NEXT preview only) ---
    const shapeImages = {
        I: "./Images/I.webp",
        O: "./Images/square.webp",
        T: "./Images/T.webp",
        L: "./Images/L - Orange.webp",
        J: "./Images/L - Blue.webp",
        S: "./Images/Z - Green.webp",
        Z: "./Images/Z - Red.webp"
    };

    // --- COLOR MAP (for grid rendering) ---
    const shapeColors = {
        I: "cyan",
        O: "yellow",
        T: "purple",
        L: "orange",
        J: "blue",
        S: "green",
        Z: "red"
    };

    // --- BOARD ---
    let board = Array.from({ length: rows }, () => Array(cols).fill(0));

    // --- SHAPES ---
    const shapes = {
        I: [[1, 1, 1, 1]],
        O: [[1, 1],[1, 1]],
        T: [[0,1,0],[1,1,1]],
        L: [[1,0],[1,0],[1,1]],
        J: [[0,1],[0,1],[1,1]],
        S: [[0,1,1],[1,1,0]],
        Z: [[1,1,0],[0,1,1]]
    };
    const shapeKeys = Object.keys(shapes);

    // --- PIECE TRACKERS ---
    let current = null;
    let nextPiece = null;

    const nextContainer = document.getElementById("next");

    function randomPiece() {
        const key = shapeKeys[Math.floor(Math.random() * shapeKeys.length)];
        return {
            key,
            shape: shapes[key],
            row: 0,
            col: Math.floor(cols / 2) - 1
        };
    }

    function newPiece() {
        if (!nextPiece) {
            nextPiece = randomPiece();
        }

        current = nextPiece;

        nextPiece = randomPiece();

        // Update NEXT BLOCK preview (image)
        nextContainer.innerHTML = "";
        const nextImg = document.createElement("img");
        nextImg.setAttribute("src", shapeImages[nextPiece.key]);
        nextImg.setAttribute("height", "80");
        nextContainer.appendChild(nextImg);
    }

    // --- COLLISION CHECK ---
    function canMove(piece, dRow, dCol, newShape = piece.shape) {
        for (let r = 0; r < newShape.length; r++) {
            for (let c = 0; c < newShape[r].length; c++) {
                if (newShape[r][c]) {
                    let newR = piece.row + r + dRow;
                    let newC = piece.col + c + dCol;
                    if (
                        newR >= rows ||
                        newC < 0 ||
                        newC >= cols ||
                        board[newR][newC]
                    ) {
                        return false;
                    }
                }
            }
        }
        return true;
    }

    // --- PLACE PIECE ---
    function placePiece() {
        for (let r = 0; r < current.shape.length; r++) {
            for (let c = 0; c < current.shape[r].length; c++) {
                if (current.shape[r][c]) {
                    board[current.row + r][current.col + c] = current.key;
                }
            }
        }
    }

    // --- CLEAR LINES ---
    function clearLines() {
        for (let r = rows - 1; r >= 0; r--) {
            if (board[r].every(cell => cell !== 0)) {
                board.splice(r, 1);
                board.unshift(Array(cols).fill(0));
                r++;
            }
        }
    }

    // --- ROTATE ---
    function rotatePiece() {
        const rotated = current.shape[0].map((_, c) =>
            current.shape.map(row => row[c]).reverse()
        );
        if (canMove(current, 0, 0, rotated)) {
            current.shape = rotated;
        }
    }

    // --- RENDER ---
    function render() {
        items.forEach((item, i) => {
            let row = Math.floor(i / cols);
            let col = i % cols;
            let cell = board[row][col];

            if (cell)  {
                item.style.backgroundColor = "blue";
            } else {
                item.style.backgroundColor = "#1e293b";
            }
            item.style.backgroundImage = "none";
        });

        // Draw current piece
        for (let r = 0; r < current.shape.length; r++) {
            for (let c = 0; c < current.shape[r].length; c++) {
                if (current.shape[r][c]) {
                    let row = current.row + r;
                    let col = current.col + c;
                    let idx = row * cols + col;
                    if (items[idx]) {
                        items[idx].style.backgroundColor = shapeColors[current.key];
                    }
                }
            }
        }
    }

    // --- GRAVITY ---
    function tick() {
        if (canMove(current, 1, 0)) {
            current.row++;
        } else {
            placePiece();
            clearLines();
            newPiece();
            if (!canMove(current, 0, 0)) {
                alert("Game Over!");
                board = Array.from({ length: rows }, () => Array(cols).fill(0));
            }
        }
        render();
    }

    // --- CONTROLS ---
    document.getElementById("left").addEventListener("click", () => {
        if (canMove(current, 0, -1)) current.col--;
        render();
    });

    document.getElementById("right").addEventListener("click", () => {
        if (canMove(current, 0, 1)) current.col++;
        render();
    });

    document.getElementById("down").addEventListener("click", () => {
        // Hard drop
        while (canMove(current, 1, 0)) {
            current.row++;
        }
        placePiece();
        clearLines();
        newPiece();
        if (!canMove(current, 0, 0)) {
            alert("Game Over!");
            board = Array.from({ length: rows }, () => Array(cols).fill(0));
        }
        render();
    });

    document.getElementById("rotate").addEventListener("click", () => {
        rotatePiece();
        render();
    });

    // --- START GAME ---
    newPiece();
    render();
    setInterval(tick, 700);
});
