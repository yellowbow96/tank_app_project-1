class AIEnemy extends Tank {
    constructor(id, x, y, color) {
        super(id, x, y, color, {}); // No keyboard controls
        this.speed = 2; // AI moves slightly slower
        this.state = 'patrol'; // patrol, attack
        this.targetAngle = this.angle;
        this.patrolTimer = 0;
        this.detectionRadius = 300;
        this.shootDelay = 1000; // AI shoots slower
    }

    update(gameState) {
        if (!this.isAlive) return;

        const player = gameState.player1;
        
        let dx = player.x - this.x;
        let dy = player.y - this.y;
        let distanceToPlayer = Math.sqrt(dx * dx + dy * dy);

        if (distanceToPlayer < this.detectionRadius && player.isAlive) {
            this.state = 'attack';
            this.targetPlayer(dx, dy);
            
            // Move toward player if not too close
            if (distanceToPlayer > 150) {
                this.x += Math.cos(this.angle) * this.speed;
                this.y += Math.sin(this.angle) * this.speed;
            }
            
            this.shootIfAligned(dx, dy, distanceToPlayer, gameState);
        } else {
            this.state = 'patrol';
            this.patrolRandomly();
        }

        // Keep AI in bounds and resolve if stuck
        let oldX = this.x;
        let oldY = this.y;
        
        this.x = Math.max(this.width/2, Math.min(800 - this.width/2, this.x));
        this.y = Math.max(this.height/2, Math.min(600 - this.height/2, this.y));
        
        // If hit wall while patrolling, turn around
        if (this.state === 'patrol' && (this.x !== oldX || this.y !== oldY)) {
            this.targetAngle += Math.PI; // reverse direction
        }
    }

    targetPlayer(dx, dy) {
        // Calculate angle to player
        this.targetAngle = Math.atan2(dy, dx);
        
        // Normalize angles
        let diff = this.targetAngle - this.angle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        
        // Smooth rotation
        if (Math.abs(diff) < this.rotationSpeed) {
            this.angle = this.targetAngle;
        } else {
            this.angle += Math.sign(diff) * this.rotationSpeed;
        }
    }

    shootIfAligned(dx, dy, distance, gameState) {
        // If roughly facing player
        let angleToPlayer = Math.atan2(dy, dx);
        let diff = angleToPlayer - this.angle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;

        if (Math.abs(diff) < 0.2 && this.canShoot()) {
            const tip = this.getTurretTip();
            const bullet = new Bullet(this.id, tip.x, tip.y, this.angle);
            gameState.bullets.push(bullet);
        }
    }

    patrolRandomly() {
        this.patrolTimer--;
        
        if (this.patrolTimer <= 0) {
            // Pick a new random angle
            this.targetAngle = Math.random() * Math.PI * 2;
            this.patrolTimer = 60 + Math.random() * 60; // 1-2 seconds at 60fps
        }

        // Smooth rotate to target angle
        let diff = this.targetAngle - this.angle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        
        if (Math.abs(diff) < this.rotationSpeed) {
            this.angle = this.targetAngle;
        } else {
            this.angle += Math.sign(diff) * this.rotationSpeed;
        }

        // Move forward if mostly aligned
        if (Math.abs(diff) < 0.5) {
            this.x += Math.cos(this.angle) * this.speed;
            this.y += Math.sin(this.angle) * this.speed;
        }
    }
}
