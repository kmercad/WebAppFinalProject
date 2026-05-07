var board = [];
var rows = 8;
var columns = 8;

var minesCount = 10;
var minesLocation = []; // "2-2", "3-4", "2-1"

var tilesClicked = 0; //The Goal is to click all tiles except the ones containing mines
var flagEnabled = false;
var flagsPlaced = 0; 

var gameOver = false;

window.onload = function() {
    startGame();
}

function setMines() {
    let minesLeft = minesCount
    while (minesLeft > 0) {
        let r = Math.floor(Math.random() * rows);
        let c = Math.floor(Math.random() * columns);
        let id = r.toString() + "-" + c.toString();

        if (!minesLocation.includes(id)) {
           minesLocation.push(id);
           minesLeft -= 1; 
        }
    }
}

function startGame() {
    let boardElement = document.getElementById("board");
    let tileSize = boardElement.classList.contains("hard-mode") ? 26 : 50;
    
    boardElement.style.width = (columns * tileSize) + "px";
    
    document.getElementById("mines-count").innerText = minesCount - flagsPlaced;
    setMines();

    //populates the board
    for (let r = 0; r < rows; r++) {
        let row = []
        for (let c = 0; c < columns; c++) {
            let tile = document.createElement("div");
            tile.id = r.toString() + "-" + c.toString();
            tile.addEventListener("click", clickTile);
            
            // Listens for right-clicks
            tile.addEventListener("contextmenu", putFlag); 
            
            document.getElementById("board").append(tile);
            row.push(tile);
        }
        board.push(row);
    }
}

function setFlag() {
    if (flagEnabled) {
        flagEnabled = false;
        document.getElementById("flag-button").style.backgroundColor = "#2b2b2b";
    }
    else {
        flagEnabled = true;
        document.getElementById("flag-button").style.backgroundColor = "#e50000";
    }
}

function putFlag(e) {
    e.preventDefault(); // Stop the default right-click menu from appearing

    if (gameOver || this.classList.contains("tile-clicked")) {
        return;
    }

    let tile = this;
    if (tile.innerText == "") {
        tile.innerText = "🚩";
        flagsPlaced += 1;
    } else if (tile.innerText == "🚩") {
        tile.innerText = "";
        flagsPlaced -= 1;
    }
    
    // Updates the counter on the page
    document.getElementById("mines-count").innerText = minesCount - flagsPlaced;
}

function clickTile() {
    if (gameOver || this.classList.contains("tile-clicked")) {
        return;
    }

    let tile = this;
    
        if (flagEnabled) {
        if (tile.innerText == "") {
            tile.innerText = "🚩";
            flagsPlaced += 1;
        }
        else if (tile.innerText == "🚩") {
            tile.innerText = "";
            flagsPlaced -= 1;
        }
        // Update the counter
        document.getElementById("mines-count").innerText = minesCount - flagsPlaced;
        return;
    }

    if (minesLocation.includes(tile.id)) {
        alert("GAME OVER");
        gameOver = true;
        revealMines();
        return;
    }

    let coords = tile.id.split("-"); 
    let r = parseInt(coords[0]);
    let c = parseInt(coords[1]);
    checkMines(r, c);
}

function revealMines() {
    for (let r = 0; r < rows; r++) {
        for (let c = 0;c < columns; c++) {
            let tile = board[r][c];
            if (minesLocation.includes(tile.id)) {
                tile.innerText = "💣";
                tile.style.backgroundColor = "red";
            }
        }
    }
}

function checkMines(r, c) {
    if (r < 0 || r >= rows || c < 0 || c  >= columns) {
        return;
    }
    if (board[r][c].classList.contains("tile-clicked")) {
        return;
    }

    board[r][c].classList.add("tile-clicked");
    tilesClicked += 1;

    let minesFound = 0;

    //top 3
    minesFound += checkTile(r-1, c-1); // top left
    minesFound += checkTile(r-1, c); // top 
    minesFound += checkTile(r-1, c+1); // top right

    // left and right
    minesFound += checkTile(r, c-1); // left
    minesFound += checkTile(r, c+1); // right

    //bottom 3
    minesFound += checkTile(r+1, c-1); // bottom left
    minesFound += checkTile(r+1, c); // bottom 
    minesFound += checkTile(r+1, c+1); // bottom right

    if (minesFound > 0) {
        board[r][c].innerText = minesFound;
        board[r][c].classList.add("x" + minesFound.toString());
    }
    else {
        //top 3
        checkMines(r-1, c-1); //top left
        checkMines(r-1, c); // top
        checkMines(r-1, c+1); //top right

        //left and right
        checkMines(r, c-1); //left
        checkMines(r, c+1); //right

        //bottom 3
        checkMines(r+1, c-1); //bottom left
        checkMines(r+1, c); //bottom
        checkMines(r+1, c+1); //bottom right
    }

    if (tilesClicked == rows * columns - minesCount) {
        document.getElementById("mines-count").innerText = "Cleared";
        gameOver = true;
    }
}

function checkTile(r, c) {
    if (r < 0 || r >= rows || c < 0 || c  >= columns) {
        return 0;
    }
    if (minesLocation.includes(r.toString() + "-" + c.toString())) {
        return 1;
    }
    return 0;
}

function setDifficulty(level) {
    let boardElement = document.getElementById("board");
    let tileSize = 50; // Standard size (48px width + 2px border)

    // 1. Set parameters and hard-mode class toggle
    if (level === 'easy') {
        rows = 8;
        columns = 8;
        minesCount = 10;
        boardElement.classList.remove("hard-mode");
    } else if (level === 'medium') {
        rows = 16;
        columns = 16;
        minesCount = 40;
        boardElement.classList.remove("hard-mode");
    } else if (level === 'hard') {
        rows = 16;
        columns = 30;
        minesCount = 99;
        boardElement.classList.add("hard-mode");
        tileSize = 26; // Smaller size (24px width + 2px border)
    }

    // 2. Resets game variables
    board = [];
    minesLocation = [];
    tilesClicked = 0;
    flagsPlaced = 0;
    gameOver = false;
    flagEnabled = false;
    document.getElementById("flag-button").style.backgroundColor = "#2b2b2b";

    // 3. Clears board and calculates new width
    boardElement.innerHTML = "";
    boardElement.style.width = (columns * tileSize) + "px";

    // 4. Restart
    startGame();
}