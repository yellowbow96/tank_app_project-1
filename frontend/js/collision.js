class Collision {
    static checkCircleRect(circle, rect) {
        // Circle is bullets, rect is tanks
        // For simplicity, we can just treat tanks as circles for hit detection
        const dx = circle.x - rect.x;
        const dy = circle.y - rect.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Rough circular collision based on tank width
        if (distance < circle.radius + rect.width / 2) {
            return true;
        }
        return false;
    }

    static checkTankHit(bullet, tank) {
        if (!bullet.active || !tank.isAlive) return false;
        if (bullet.ownerId === tank.id) return false; // Can't shoot self

        return this.checkCircleRect(bullet, tank);
    }
    
    static detectCollisions(gameState) {
        for (let i = 0; i < gameState.bullets.length; i++) {
            const bullet = gameState.bullets[i];
            
            // Check vs Player 1
            if (this.checkTankHit(bullet, gameState.player1)) {
                bullet.active = false;
                gameState.player1.takeDamage(bullet.damage);
                if (!gameState.player1.isAlive && gameState.player2) {
                    gameState.player2.score += 1;
                }
            }
            
            // Check vs Player 2
            if (gameState.player2 && this.checkTankHit(bullet, gameState.player2)) {
                bullet.active = false;
                gameState.player2.takeDamage(bullet.damage);
                if (!gameState.player2.isAlive) {
                    gameState.player1.score += 1;
                }
            }
        }
    }
}
