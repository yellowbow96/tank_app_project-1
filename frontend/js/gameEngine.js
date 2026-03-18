const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let animationFrameId;

function drawBackground() {
    // Grid background
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }
}

function updateGameState() {
    if (!gameState.isRunning || gameState.gameOver) return;

    // Update Player 1
    if (gameState.player1 && gameState.player1.isAlive) {
        gameState.player1.update(gameState.keysPressed);
        
        // Handle shooting P1
        if (gameState.keysPressed[gameState.player1.controls.shoot] && gameState.player1.canShoot()) {
            const tip = gameState.player1.getTurretTip();
            const bullet = new Bullet(gameState.player1.id, tip.x, tip.y, gameState.player1.angle);
            gameState.bullets.push(bullet);
        }
    }

    // Update Player 2 or AI
    if (gameState.player2 && gameState.player2.isAlive) {
        if (gameState.mode === 'multiplayer') {
            gameState.player2.update(gameState.keysPressed);
            // Handle shooting P2
            if (gameState.keysPressed[gameState.player2.controls.shoot] && gameState.player2.canShoot()) {
                const tip = gameState.player2.getTurretTip();
                const bullet = new Bullet(gameState.player2.id, tip.x, tip.y, gameState.player2.angle);
                gameState.bullets.push(bullet);
            }
        } else if (gameState.mode === 'single') {
            gameState.player2.update(gameState); // AI takes gameState to find player
        }
    }

    // Update Bullets
    for (let i = gameState.bullets.length - 1; i >= 0; i--) {
        const b = gameState.bullets[i];
        b.update();
        if (!b.active) {
            gameState.bullets.splice(i, 1);
        }
    }

    // Detect Collisions
    Collision.detectCollisions(gameState);
    
    // Check win/loss conditions
    if (gameState.player1 && !gameState.player1.isAlive) {
        gameState.endGame();
    } else if (gameState.mode !== 'sandbox' && gameState.player2 && !gameState.player2.isAlive) {
        // In AI mode or Player 2 dies, game over.
        // For continuous play, we could respawn, but instructions say: "Game over".
        gameState.endGame();
    }

    gameState.updateTimer();
    gameState.updateUI();
}

function renderGame() {
    drawBackground();

    // Draw Bullets
    gameState.bullets.forEach(b => b.draw(ctx));

    // Draw Tanks
    if (gameState.player1) gameState.player1.draw(ctx);
    if (gameState.player2) gameState.player2.draw(ctx);
}

function gameLoop() {
    updateGameState();
    renderGame();
    animationFrameId = requestAnimationFrame(gameLoop);
}

function startGameEngine(mode) {
    cancelAnimationFrame(animationFrameId);
    gameState.reset(mode);
    document.getElementById('game-message').classList.add('hidden');
    gameLoop();
}

function stopGameEngine() {
    cancelAnimationFrame(animationFrameId);
    gameState.isRunning = false;
}

// Input listeners
window.addEventListener('keydown', (e) => {
    gameState.keysPressed[e.key] = true;
});

window.addEventListener('keyup', (e) => {
    gameState.keysPressed[e.key] = false;
});
