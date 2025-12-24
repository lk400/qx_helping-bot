const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake = [{ x: 10, y: 10 }];
let food = { x: 15, y: 15 };
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = false;
let gamePaused = false;
let gameLoop;

highScoreElement.textContent = highScore;

function initGame() {
    snake = [{ x: 10, y: 10 }];
    dx = 0;
    dy = 0;
    score = 0;
    gamePaused = false;
    scoreElement.textContent = score;
    generateFood();
    updateButtonStates();
}

function startGame() {
    if (!gameRunning) {
        gameRunning = true;
        gamePaused = false;
        if (dx === 0 && dy === 0) {
            dx = 1;
            dy = 0;
        }
        updateButtonStates();
        gameLoop = setInterval(update, 100);
    }
}

function pauseGame() {
    if (gameRunning && !gamePaused) {
        gamePaused = true;
        clearInterval(gameLoop);
        updateButtonStates();
        drawPauseScreen();
    } else if (gameRunning && gamePaused) {
        gamePaused = false;
        updateButtonStates();
        gameLoop = setInterval(update, 100);
    }
}

function restartGame() {
    clearInterval(gameLoop);
    gameRunning = false;
    initGame();
    drawGame();
    updateButtonStates();
}

function updateButtonStates() {
    startBtn.disabled = gameRunning && !gamePaused;
    pauseBtn.disabled = !gameRunning;
    pauseBtn.textContent = gamePaused ? 'Resume' : 'Pause';
}

function update() {
    if (gamePaused) return;

    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }

    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
        generateFood();
    } else {
        snake.pop();
    }

    drawGame();
}

function drawGame() {
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#4CAF50';
    ctx.strokeStyle = '#45a049';
    ctx.lineWidth = 2;
    
    snake.forEach((segment, index) => {
        if (index === 0) {
            ctx.fillStyle = '#2E7D32';
        } else {
            ctx.fillStyle = '#4CAF50';
        }
        ctx.fillRect(
            segment.x * gridSize + 1,
            segment.y * gridSize + 1,
            gridSize - 2,
            gridSize - 2
        );
        ctx.strokeRect(
            segment.x * gridSize + 1,
            segment.y * gridSize + 1,
            gridSize - 2,
            gridSize - 2
        );
    });

    ctx.fillStyle = '#f44336';
    ctx.strokeStyle = '#d32f2f';
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize / 2,
        food.y * gridSize + gridSize / 2,
        gridSize / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
    ctx.stroke();
}

function drawPauseScreen() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = 'white';
    ctx.font = 'bold 30px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
}

function generateFood() {
    let newFood;
    let validPosition = false;
    
    while (!validPosition) {
        newFood = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
        
        validPosition = true;
        for (let segment of snake) {
            if (newFood.x === segment.x && newFood.y === segment.y) {
                validPosition = false;
                break;
            }
        }
    }
    
    food = newFood;
}

function gameOver() {
    clearInterval(gameLoop);
    gameRunning = false;
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = 'white';
    ctx.font = 'bold 40px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 20);
    
    ctx.font = '20px Arial';
    ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
    
    updateButtonStates();
}

function changeDirection(newDx, newDy) {
    if (dx === -newDx && newDx !== 0) return;
    if (dy === -newDy && newDy !== 0) return;
    
    dx = newDx;
    dy = newDy;
}

document.addEventListener('keydown', (e) => {
    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            e.preventDefault();
            changeDirection(0, -1);
            if (!gameRunning) startGame();
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            e.preventDefault();
            changeDirection(0, 1);
            if (!gameRunning) startGame();
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            e.preventDefault();
            changeDirection(-1, 0);
            if (!gameRunning) startGame();
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            e.preventDefault();
            changeDirection(1, 0);
            if (!gameRunning) startGame();
            break;
        case ' ':
            e.preventDefault();
            if (gameRunning) {
                pauseGame();
            } else {
                startGame();
            }
            break;
    }
});

document.querySelectorAll('.mobile-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const direction = btn.getAttribute('data-direction');
        switch (direction) {
            case 'up':
                changeDirection(0, -1);
                break;
            case 'down':
                changeDirection(0, 1);
                break;
            case 'left':
                changeDirection(-1, 0);
                break;
            case 'right':
                changeDirection(1, 0);
                break;
        }
        if (!gameRunning) startGame();
    });
});

startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
restartBtn.addEventListener('click', restartGame);

initGame();
drawGame();
