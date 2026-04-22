// 向日葵类
class Sunflower {
    constructor(x, y, gridX, gridY) {
        this.x = x + CONSTANTS.CELL_WIDTH / 2;
        this.y = y + CONSTANTS.CELL_HEIGHT / 2;
        this.gridX = gridX;
        this.gridY = gridY;
        this.width = CONSTANTS.CELL_WIDTH * 0.7;
        this.height = CONSTANTS.CELL_HEIGHT * 0.7;
        this.health = PLANT_DATA.sunflower.health;
        this.maxHealth = this.health;
        this.type = 'sunflower';
        
        // 阳光生产逻辑
        this.lastSunTime = Date.now();
        this.sunInterval = PLANT_DATA.sunflower.sunInterval;
        
        // 动画
        this.animFrame = 0;
        this.animTimer = 0;
        this.petalAngle = 0;
        
        // 收集动画
        this.collected = false;
    }
    
    update(deltaTime) {
        // 更新动画
        this.animTimer += deltaTime;
        if (this.animTimer > 200) {
            this.animFrame = (this.animFrame + 1) % 3;
            this.animTimer = 0;
        }
        
        // 生产阳光
        const now = Date.now();
        if (now - this.lastSunTime > this.sunInterval) {
            this.produceSun();
            this.lastSunTime = now;
        }
        
        // 更新花瓣旋转
        this.petalAngle += deltaTime * 0.001;
    }
    
    produceSun() {
        // 创建一个掉落的阳光（使用 FallingSun 类）
        const sun = new FallingSun(
            this.x + (Math.random() - 0.5) * 40,
            this.y,
            25,
            this.y + CONSTANTS.CELL_HEIGHT * 0.3 + Math.random() * 20
        );
        
        GameState.fallingSuns.push(sun);
    }
    
    draw(ctx) {
        ctx.save();
        
        // 绘制阳光向日葵
        const centerX = this.x;
        const centerY = this.y;
        const radius = this.width / 2;
        
        // 生命值低于50%时显示受损效果
        if (this.health < this.maxHealth * 0.5) {
            ctx.globalAlpha = 0.8;
        }
        
        // 花瓣（黄色）
        ctx.fillStyle = '#FFD700';
        const petalCount = 10;
        for (let i = 0; i < petalCount; i++) {
            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.rotate(this.petalAngle + (i * Math.PI * 2) / petalCount);
            ctx.beginPath();
            ctx.ellipse(0, -radius * 1.2, radius * 0.4, radius * 0.7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        
        // 花心（棕色）
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius * 0.6, 0, Math.PI * 2);
        ctx.fill();
        
        // 花心纹理
        ctx.fillStyle = '#A0522D';
        for (let i = 0; i < 5; i++) {
            const angle = (i / 5) * Math.PI * 2 + this.petalAngle;
            const dist = radius * 0.3;
            ctx.beginPath();
            ctx.arc(
                centerX + Math.cos(angle) * dist,
                centerY + Math.sin(angle) * dist,
                2, 0, Math.PI * 2
            );
            ctx.fill();
        }
        
        // 表情（眼睛和嘴巴）
        // 左眼
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.ellipse(centerX - radius * 0.2, centerY - radius * 0.1, 3, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 右眼
        ctx.beginPath();
        ctx.ellipse(centerX + radius * 0.2, centerY - radius * 0.1, 3, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 嘴巴（微笑）
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(centerX, centerY + radius * 0.15, radius * 0.3, 0.2, Math.PI - 0.2);
        ctx.stroke();
        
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
    window.Sunflower = Sunflower;
}
