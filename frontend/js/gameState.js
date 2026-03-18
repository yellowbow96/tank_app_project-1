class GameState {
    constructor() {
        this.mode = null; // 'single', 'multiplayer', 'sandbox'
        this.player1 = null;
        this.player2 = null;
        this.bullets = [];
        this.keysPressed = {};
        this.isRunning = false;
        this.timeLeft = 180; // 3 minutes in seconds
        this.lastTime = 0;
        this.gameOver = false;
    }

    reset(mode) {
        this.mode = mode;
        this.bullets = [];
        this.keysPressed = {};
        this.isRunning = true;
        this.gameOver = false;
        this.timeLeft = 180;
        this.lastTime = Date.now();
        
        // Setup Player 1
        this.player1 = new Tank(1, 100, 300, '#00ff88', {
            up: 'w', down: 's', left: 'a', right: 'd', shoot: ' '
        });
        this.player1.angle = 0; // face right

        // Setup Player 2 based on mode
        if (mode === 'multiplayer') {
            this.player2 = new Tank(2, 700, 300, '#4facfe', {
                up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', shoot: 'Enter'
            });
            this.player2.angle = Math.PI; // face left
        } else if (mode === 'single') {
            this.player2 = new AIEnemy(2, 700, 300, '#ff4757');
            this.player2.angle = Math.PI;
        } else {
            // sandbox, no opponent
            this.player2 = null;
        }
    }

    updateTimer() {
        if (!this.isRunning || this.gameOver) return;
        
        const now = Date.now();
        if (now - this.lastTime >= 1000) {
            this.timeLeft -= 1;
            this.lastTime = now;
            
            // Update UI
            const min = Math.floor(this.timeLeft / 60).toString().padStart(2, '0');
            const sec = (this.timeLeft % 60).toString().padStart(2, '0');
            document.getElementById('game-timer').innerText = `${min}:${sec}`;

            if (this.timeLeft <= 0) {
                this.endGame();
            }
        }
    }

    endGame() {
        this.gameOver = true;
        this.isRunning = false;
        document.getElementById('game-message').classList.remove('hidden');
        
        // Trigger score submission
        if (typeof submitGameScore === 'function') {
            submitGameScore(this.player1.score, this.mode);
        }
    }

    updateUI() {
        // Player 1 HUD
        if(this.player1) {
            document.getElementById('p1-health').style.width = this.player1.health + '%';
            document.getElementById('p1-score').innerText = this.player1.score;
        }
        
        // Player 2 HUD
        const p2Hud = document.getElementById('player2-hud');
        if (this.player2) {
            p2Hud.style.display = 'block';
            document.getElementById('p2-health').style.width = this.player2.health + '%';
            document.getElementById('p2-score').innerText = this.player2.score;
        } else {
            p2Hud.style.display = 'none';
        }
    }
}

// Global instance
const gameState = new GameState();
