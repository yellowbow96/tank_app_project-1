class Tank {
    constructor(id, x, y, color, controls) {
        this.id = id;
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 40;
        this.color = color;
        this.angle = 0; // facing up
        this.speed = 3;
        this.rotationSpeed = 0.05;
        this.health = 100;
        this.score = 0;
        
        // Controls mapping
        this.controls = controls; // e.g. { up: 'w', down: 's', left: 'a', right: 'd', shoot: ' ' }
        this.keys = {};
        
        this.lastShotTime = 0;
        this.shootDelay = 500; // ms
        
        this.isAlive = true;
    }

    update(keysPressed) {
        if (!this.isAlive) return;

        // Handle rotation
        if (keysPressed[this.controls.left]) this.angle -= this.rotationSpeed;
        if (keysPressed[this.controls.right]) this.angle += this.rotationSpeed;

        // Handle movement
        if (keysPressed[this.controls.up]) {
            this.x += Math.cos(this.angle) * this.speed;
            this.y += Math.sin(this.angle) * this.speed;
        }
        if (keysPressed[this.controls.down]) {
            this.x -= Math.cos(this.angle) * this.speed;
            this.y -= Math.sin(this.angle) * this.speed;
        }

        // Screen bounds collision (basic)
        this.x = Math.max(this.width/2, Math.min(800 - this.width/2, this.x));
        this.y = Math.max(this.height/2, Math.min(600 - this.height/2, this.y));
    }

    canShoot() {
        if (!this.isAlive) return false;
        const now = Date.now();
        if (now - this.lastShotTime > this.shootDelay) {
            this.lastShotTime = now;
            return true;
        }
        return false;
    }

    getTurretTip() {
        return {
            x: this.x + Math.cos(this.angle) * (this.width / 2 + 10),
            y: this.y + Math.sin(this.angle) * (this.height / 2 + 10)
        };
    }

    takeDamage(amo) {
        this.health -= amo;
        if (this.health <= 0) {
            this.health = 0;
            this.isAlive = false;
        }
    }

    draw(ctx) {
        if (!this.isAlive) return;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        // Draw body
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
        
        // Draw treads
        ctx.fillStyle = '#333';
        ctx.fillRect(-this.width / 2 - 5, -this.height / 2, 5, this.height);
        ctx.fillRect(this.width / 2, -this.height / 2, 5, this.height);

        // Draw turret
        ctx.fillStyle = '#555';
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();

        // Draw barrel
        ctx.fillStyle = '#777';
        ctx.fillRect(0, -3, this.width / 2 + 10, 6);

        ctx.restore();
    }
}
