// 雪球射手类 - 可以减缓僵尸速度的射手植物
class SnowPea {
    constructor(x, y, gridX, gridY) {
        this.x = x + CONSTANTS.CELL_WIDTH / 2;
        this.y = y + CONSTANTS.CELL_HEIGHT / 2;
        this.gridX = gridX;
        this.gridY = gridY;
        this.width = CONSTANTS.CELL_WIDTH * 0.6;
        this.height = CONSTANTS.CELL_HEIGHT * 0.65;
        this.health = PLANT_DATA.snowpea.health;
        this.maxHealth = this.health;
        this.type = 'snowpea';
        
        // 射击逻辑
        this.lastShootTime = 0;
        this.shootInterval = PLANT_DATA.snowpea.shootInterval;
        
        // 动画
        this.animFrame = 0;
        this.animTimer = 0;
        this.isShooting = false;
        this.shootAnimTimer = 0;
    }
    
    update(deltaTime, timestamp) {
        // 更新动画
        this.animTimer += deltaTime;
        if (this.animTimer > 150) {
            this.animFrame = (this.animFrame + 1) % 2;
            this.animTimer = 0;
        }
        
        // 检查是否有僵尸在射程内
        const hasTarget = this.hasLineOfSight();
        
        if (hasTarget) {
            // 射击动画计时器
            if (this.isShooting) {
                this.shootAnimTimer += deltaTime;
                if (this.shootAnimTimer > 200) {
                    this.isShooting = false;
                    this.shootAnimTimer = 0;
                }
            }
            
            // 执行射击
            if (timestamp - this.lastShootTime > this.shootInterval) {
                this.shoot();
                this.isShooting = true;
                this.lastShootTime = timestamp;
            }
        }
    }
    
    hasLineOfSight() {
        // 检查同一行是否有僵尸
        return GameState.zombies.some(zombie => 
            Math.floor((zombie.y - CONSTANTS.LAWN_START_Y) / CONSTANTS.CELL_HEIGHT) === this.gridY &&
            zombie.x > this.x
        );
    }
    
    shoot() {
        const projectile = new Projectile(
            this.x + this.width / 2,
            this.y,
            PLANT_DATA.snowpea.damage,
            PLANT_DATA.snowpea.projectileSpeed,
            PLANT_DATA.snowpea.projectileColor,
            true // 是慢速投射物
        );
        GameState.projectiles.push(projectile);
    }
    
    draw(ctx) {
        ctx.save();
        
        const centerX = this.x;
        const centerY = this.y;
        const radius = this.width / 2;
        
        // 生命值低于50%时显示受损效果
        if (this.health < this.maxHealth * 0.5) {
            ctx.globalAlpha = 0.8;
        }
        
        // 身体（圆形 - 浅蓝色）
        ctx.fillStyle = '#2196F3';
        ctx.beginPath();
        ctx.arc(centerX, centerY + radius * 0.3, radius, 0, Math.PI * 2);
        ctx.fill();
        
        // 身体纹理（更浅的蓝色斑点）
        ctx.fillStyle = '#64B5F6';
        ctx.beginPath();
        ctx.arc(centerX - radius * 0.3, centerY + radius * 0.4, radius * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(centerX + radius * 0.3, centerY + radius * 0.5, radius * 0.3, 0, Math.PI * 2);
        ctx.fill();
        
        // 冰晶效果（身体上的白色斑点）
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(centerX - radius * 0.5, centerY + radius * 0.15, radius * 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(centerX + radius * 0.5, centerY + radius * 0.25, radius * 0.12, 0, Math.PI * 2);
        ctx.fill();
        
        // 炮管（朝右 - 深蓝色）
        const barrelOffset = this.isShooting ? 3 : 0;
        ctx.fillStyle = '#1976D2';
        
        // 炮管主体
        ctx.beginPath();
        ctx.ellipse(centerX + radius * 0.8 + barrelOffset, centerY - radius * 0.2, 
                    radius * 0.6, radius * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 炮管口
        ctx.fillStyle = '#0D47A1';
        ctx.beginPath();
        ctx.ellipse(centerX + radius * 1.3 + barrelOffset, centerY - radius * 0.2, 
                    radius * 0.25, radius * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 冰晶炮管装饰
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.beginPath();
        ctx.arc(centerX + radius * 1.1 + barrelOffset, centerY - radius * 0.35, radius * 0.12, 0, Math.PI * 2);
        ctx.fill();
        
        // 眼睛（两个黑点）
        ctx.fillStyle = '#000';
        // 左眼
        ctx.beginPath();
        ctx.arc(centerX - radius * 0.25, centerY + radius * 0.1, radius * 0.2, 0, Math.PI * 2);
        ctx.fill();
        // 右眼
        ctx.beginPath();
        ctx.arc(centerX + radius * 0.15, centerY + radius * 0.1, radius * 0.2, 0, Math.PI * 2);
        ctx.fill();
        
        // 眼白高光
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(centerX - radius * 0.3, centerY - radius * 0.05, radius * 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(centerX + radius * 0.1, centerY - radius * 0.05, radius * 0.08, 0, Math.PI * 2);
        ctx.fill();
        
        // 茎（底部 - 深蓝色）
        ctx.strokeStyle = '#1976D2';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY + radius);
        ctx.quadraticCurveTo(centerX - 5, centerY + radius * 1.4, centerX - 3, centerY + radius * 1.6);
        ctx.stroke();
        
        // 叶子（浅蓝色）
        ctx.fillStyle = '#64B5F6';
        ctx.beginPath();
        ctx.ellipse(centerX - 12, centerY + radius * 1.3, 8, 4, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(centerX + 10, centerY + radius * 1.4, 6, 3, 0.5, 0, Math.PI * 2);
        ctx.fill();
        
        // 冰晶效果（周围的小雪花）
        const time = Date.now() * 0.003;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        for (let i = 0; i < 4; i++) {
            const angle = time + (i * Math.PI / 2);
            const dist = radius * 1.5 + Math.sin(time * 2 + i) * 3;
            const snowX = centerX + Math.cos(angle) * dist;
            const snowY = centerY + radius * 0.5 + Math.sin(angle) * dist * 0.5;
            ctx.beginPath();
            ctx.arc(snowX, snowY, 2, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // 绘制生命值条（如果受损）
        if (this.health < this.maxHealth) {
            const barWidth = this.width * 0.8;
            const barHeight = 4;
            const barX = this.x - barWidth / 2;
            const barY = this.y - this.height / 2 - 8;
            
            // 背景
            ctx.fillStyle = '#333';
            ctx.fillRect(barX, barY, barWidth, barHeight);
            
            // 生命值
            const healthPercent = this.health / this.maxHealth;
            ctx.fillStyle = healthPercent > 0.5 ? '#4CAF50' : healthPercent > 0.25 ? '#FF9800' : '#F44336';
            ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);
        }
        
        ctx.restore();
    }
    
    takeDamage(amount) {
        this.health -= amount;
        return this.health <= 0;
    }
}

if (typeof window !== 'undefined') {
    window.SnowPea = SnowPea;
}
