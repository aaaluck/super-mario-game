const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game variables
let score = 0;
let level = 1;
let gameRunning = true;
let gamePaused = false;

// Player object
const player = {
    x: 50,
    y: 400,
    width: 32,
    height: 48,
    velocityY: 0,
    velocityX: 0,
    jumping: false,
    speed: 5,
    jumpPower: 15,
    gravity: 0.6
};

// Keyboard input
const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (e.key === ' ') {
        e.preventDefault();
        if (!player.jumping && !gamePaused) {
            player.velocityY = -player.jumpPower;
            player.jumping = true;
        }
    }
    if (e.key === 'p' || e.key === 'P') {
        if (gameRunning) {
            gamePaused = !gamePaused;
        }
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Platforms
const platforms = [
    { x: 0, y: 550, width: 800, height: 50 }, // Ground
    { x: 150, y: 480, width: 200, height: 20 },
    { x: 450, y: 420, width: 200, height: 20 },
    { x: 100, y: 350, width: 150, height: 20 },
    { x: 550, y: 320, width: 150, height: 20 },
    { x: 300, y: 250, width: 200, height: 20 },
    { x: 50, y: 150, width: 150, height: 20 }
];

// Enemies
const enemies = [
    { x: 200, y: 450, width: 32, height: 32, speed: 2, direction: 1 },
    { x: 500, y: 390, width: 32, height: 32, speed: 2, direction: -1 },
    { x: 150, y: 320, width: 32, height: 32, speed: 1.5, direction: 1 }
];

// Coins
const coins = [
    { x: 200, y: 440, width: 16, height: 16, collected: false },
    { x: 500, y: 380, width: 16, height: 16, collected: false },
    { x: 350, y: 240, width: 16, height: 16, collected: false },
    { x: 100, y: 140, width: 16, height: 16, collected: false }
];

// Goal
const goal = { x: 700, y: 100, width: 40, height: 40 };

// Draw player
function drawPlayer() {
    // Body
    ctx.fillStyle = '#FF0000';
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Head
    ctx.fillStyle = '#FFDBAC';
    ctx.fillRect(player.x + 4, player.y - 16, 24, 20);

    // Eyes
    ctx.fillStyle = '#000000';
    ctx.fillRect(player.x + 8, player.y - 12, 4, 4);
    ctx.fillRect(player.x + 20, player.y - 12, 4, 4);
}

// Draw platforms
function drawPlatforms() {
    ctx.fillStyle = '#8B4513';
    platforms.forEach(platform => {
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        // Add texture
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 2;
        ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
    });
}

// Draw enemies
function drawEnemies() {
    enemies.forEach(enemy => {
        ctx.fillStyle = '#00AA00';
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
        // Eyes
        ctx.fillStyle = '#000000';
        ctx.fillRect(enemy.x + 4, enemy.y + 4, 4, 4);
        ctx.fillRect(enemy.x + 24, enemy.y + 4, 4, 4);
    });
}

// Draw coins
function drawCoins() {
    coins.forEach(coin => {
        if (!coin.collected) {
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(coin.x + 8, coin.y + 8, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#FFA500';
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    });
}

// Draw goal
function drawGoal() {
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(goal.x, goal.y, goal.width, goal.height);
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('★', goal.x + 20, goal.y + 28);
}

// Update player
function updatePlayer() {
    // Horizontal movement
    if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
        player.velocityX = -player.speed;
    } else if (keys['ArrowRight'] || keys['d'] || keys['D']) {
        player.velocityX = player.speed;
    } else {
        player.velocityX = 0;
    }

    player.x += player.velocityX;

    // Boundary check
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;

    // Gravity
    player.velocityY += player.gravity;
    player.y += player.velocityY;

    // Platform collision
    player.jumping = true;
    platforms.forEach(platform => {
        if (player.velocityY >= 0 &&
            player.y + player.height >= platform.y &&
            player.y + player.height <= platform.y + platform.height + 10 &&
            player.x + player.width > platform.x &&
            player.x < platform.x + platform.width) {
            player.velocityY = 0;
            player.y = platform.y - player.height;
            player.jumping = false;
        }
    });

    // Fall off screen
    if (player.y > canvas.height) {
        endGame();
    }
}

// Update enemies
function updateEnemies() {
    enemies.forEach(enemy => {
        enemy.x += enemy.speed * enemy.direction;

        // Bounce off edges
        if (enemy.x < 0 || enemy.x + enemy.width > canvas.width) {
            enemy.direction *= -1;
        }

        // Collision with player
        if (checkCollision(player, enemy)) {
            // Check if player is jumping on enemy (coming from above with downward velocity)
            const playerBottom = player.y + player.height;
            const enemyTop = enemy.y;
            const tolerance = 20;

            if (player.velocityY > 0 && playerBottom - player.velocityY <= enemyTop + tolerance) {
                // Jump on enemy
                enemies.splice(enemies.indexOf(enemy), 1);
                score += 100;
                player.velocityY = -player.jumpPower * 0.7;
            } else {
                endGame();
            }
        }
    });
}

// Update coins
function updateCoins() {
    coins.forEach(coin => {
        if (!coin.collected && checkCollision(player, coin)) {
            coin.collected = true;
            score += 50;
        }
    });
}

// Check goal
function checkGoal() {
    if (checkCollision(player, goal)) {
        score += 500;
        level++;
        resetLevel();
    }
}

// Collision detection
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// End game
function endGame() {
    gameRunning = false;
    document.getElementById('gameOver').style.display = 'block';
    document.getElementById('gameOverTitle').textContent = 'Game Over';
    document.getElementById('gameOverMessage').textContent = 'You Died!';
    document.getElementById('finalScore').textContent = score;
}

// Reset level
function resetLevel() {
    player.x = 50;
    player.y = 400;
    player.velocityY = 0;
    player.velocityX = 0;

    // Reset coins
    coins.forEach(coin => coin.collected = false);

    // Reset enemies based on level (max 5 enemies)
    enemies.length = 0;
    const enemyCount = Math.min(1 + level, 5);
    for (let i = 0; i < enemyCount; i++) {
        enemies.push({
            x: Math.random() * (canvas.width - 32),
            y: Math.random() * 300 + 100,
            width: 32,
            height: 32,
            speed: 2 + level * 0.3,
            direction: Math.random() > 0.5 ? 1 : -1
        });
    }
}

// Update UI
function updateUI() {
    document.getElementById('score').textContent = score;
    document.getElementById('level').textContent = level;
}

// Game loop
function gameLoop() {
    // Clear canvas
    ctx.fillStyle = 'rgba(135, 206, 235, 0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (gameRunning && !gamePaused) {
        updatePlayer();
        updateEnemies();
        updateCoins();
        checkGoal();
        updateUI();
    }

    drawPlatforms();
    drawCoins();
    drawEnemies();
    drawGoal();
    drawPlayer();

    // Draw pause indicator
    if (gamePaused) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'white';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
        ctx.font = '20px Arial';
        ctx.fillText('Press P to Resume', canvas.width / 2, canvas.height / 2 + 50);
    }

    requestAnimationFrame(gameLoop);
}

// Start game
gameLoop();
