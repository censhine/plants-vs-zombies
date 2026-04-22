/**
 * 快速僵尸类
 * 移动速度更快的僵尸类型
 */

class FastZombie {
    constructor(row, speedMultiplier) {
        this.gridY = row;
        const cellPos = getCellPosition(0, row);
        this.x = CONSTANTS.CANVAS_WIDTH + 50;
        this.y = cellPos.y + CONSTANTS.CELL_HEIGHT * 0.3;
        this.width = CONSTANTS.CELL_WIDTH * 0.5;
        this.height = CONSTANTS.CELL_HEIGHT * 0.6;
        
        const data = ZOMBIE_DATA.fastZombie;
        this.health = data.health;
        this.maxHealth = data.health;
        this.baseSpeed = data.speed * 1.5 * (speedMultiplier || 1);
        this.speed = this.baseSpeed * GameState.gameSpeed;
        this.damage = data.damage;
        
        // 动画相关
        this.walkFrame = 0;
        this.walkTimer = 0;
        this.wobble = 0;
        
        // 状态
        this.isEating = false;
        this.eatTimer = 0;
        this.eatInterval = data.eatInterval;
        
        // 被慢速效果
        this.isSlowed = false;
        this.slowTimer = 0;
        
        // 死亡动画
        this.isDead = false;
        this.deathTimer = 0;
        
        // 被击中效果
        this.hitFlash = 0;
    }
    
    update(deltaTime) {
        if (this.isDead) {
            this.deathTimer += deltaTime;
            return;
        }
        
        // 更新行走动画（更快）
        this.walkTimer += deltaTime;
        if (this.walkTimer > 150) {
            this.walkFrame = (this.walkFrame + 1) % 4;
            this.walkTimer = 0;
        }
        
        // 更新身体晃动（更快）
        this.wobble += deltaTime * 0.008;
        
        // 更新慢速效果计时器
        if (this.isSlowed) {
            this.slowTimer -= deltaTime;
            if (this.slowTimer <= 0) {
                this.isSlowed = false;
                this.speed = this.baseSpeed * GameState.gameSpeed;
            }
        }
        
        // 更新被击中闪烁
        if (this.hitFlash > 0) {
            this.hitFlash -= deltaTime;
        }
        
        // 移动僵尸
        if (!this.isEating) {
            this.x -= this.speed * (deltaTime / 16);
        }
    }
    
    draw(ctx) {
        ctx.save();
        
        const centerX = this.x;
        const centerY = this.y;
        const width = this.width;
        const height = this.height;
        
        // 死亡动画
        if (this.isDead) {
            const fadePercent = Math.min(this.deathTimer / 1000, 1);
            ctx.globalAlpha = 1 - fadePercent;
            ctx.translate(centerX, centerY + height * fadePercent);
        } else {
            ctx.translate(centerX, centerY);
        }
        
        if (this.isSlowed && !this.isDead) {
            ctx.globalAlpha = 0.8;
        }
        
        const bodyX = 0;
        const bodyY = height * 0.35;
        
        // 腿部动画（更快）
        const legOffset = this.isEating ? 0 : Math.sin(this.walkFrame * Math.PI / 2) * 7;
        
        // 腿（更细长）
        ctx.fillStyle = '#3E2723';
        ctx.fillRect(bodyX - 6, bodyY + height * 0.6, 8, height * 0.3);
        ctx.fillRect(bodyX + 2, bodyY + height * 0.6 + legOffset * 0.3, 8, height * 0.3);
        
        // 鞋子（更小）
        ctx.fillStyle = '#1A1A1A';
        ctx.fillRect(bodyX - 10, bodyY + height * 0.85, 12, 5);
        ctx.fillRect(bodyX - 2, bodyY + height * 0.85 + legOffset * 0.3, 12, 5);
        
        // 身体（更瘦）
        ctx.fillStyle = '#4A4A4A';
        ctx.beginPath();
        ctx.ellipse(bodyX, bodyY + height * 0.4, width * 0.38, height * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 手臂（更细长）
        const armWobble = this.isEating ? Math.sin(this.eatTimer * 0.012) * 12 : Math.sin(this.wobble) * 4;
        ctx.fillStyle = '#4A4A4A';
        ctx.save();
        ctx.translate(bodyX - width * 0.35, bodyY + height * 0.25);
        ctx.rotate(-0.4 + armWobble * 0.025);
        ctx.fillRect(-4, 0, 8, height * 0.25);
        ctx.restore();
        
        // 右手臂
        ctx.save();
        ctx.translate(bodyX + width * 0.35, bodyY + height * 0.25);
        ctx.rotate(0.4 - armWobble * 0.025);
        ctx.fillRect(-4, 0, 8, height * 0.25);
        ctx.fillStyle = '#8AC0C9';
        ctx.beginPath();
        ctx.arc(0, height * 0.27, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        // 头部（稍小）
        const headY = bodyY + height * 0.15;
        const headWobble = Math.sin(this.wobble) * 3;
        
        if (this.hitFlash > 0) {
            ctx.fillStyle = '#FF4444';
        } else {
            ctx.fillStyle = '#8AC0C9';
        }
        
        ctx.beginPath();
        ctx.ellipse(bodyX + headWobble, headY, width * 0.35, height * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 头发（凌乱）
        ctx.fillStyle = '#2A2A2A';
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI - Math.PI;
            ctx.beginPath();
            ctx.ellipse(
                bodyX + headWobble + Math.cos(angle) * width * 0.3,
                headY - height * 0.15 + Math.sin(angle) * height * 0.1,
                3, 6, angle, 0, Math.PI * 2
            );
            ctx.fill();
        }
        
        // 眼睛（更大，更疯狂）
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.ellipse(bodyX - 5 + headWobble, headY - 2, 4, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(bodyX + 5 + headWobble, headY - 2, 4, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 眼珠（红色，表示疯狂）
        ctx.fillStyle = '#FF0000';
        ctx.beginPath();
        ctx.arc(bodyX - 4 + headWobble, headY - 1, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(bodyX + 6 + headWobble, headY - 1, 2.5, 0, Math.PI * 2);
        ctx.fill();
        
        // 瞳孔
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(bodyX - 4 + headWobble, headY, 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(bodyX + 6 + headWobble, headY, 1.2, 0, Math.PI * 2);
        ctx.fill();
        
        // 嘴巴（疯狂的笑）
        ctx.fillStyle = '#3E2723';
        ctx.beginPath();
        ctx.ellipse(bodyX + headWobble, headY + 7, 5, 3, 0, 0, Math.PI);
        ctx.fill();
        
        // 牙齿
        ctx.fillStyle = '#FFF';
        for (let i = -1; i <= 1; i++) {
            ctx.fillRect(bodyX + i * 2.5 + headWobble, headY + 4, 1.5, 3);
        }
        
        // 慢速效果（冰霜覆盖）
        if (this.isSlowed) {
            ctx.fillStyle = 'rgba(179, 229, 252, 0.3)';
            ctx.beginPath();
            ctx.ellipse(bodyX + headWobble, bodyY + height * 0.4, width * 0.45, height * 0.35, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // 绘制生命值条（如果受损）
        if (!this.isDead && this.health < this.maxHealth) {
            const barWidth = width * 0.8;
            const barHeight = 4;
            const barX = -barWidth / 2;
            const barY = -height * 0.15;
            
            ctx.fillStyle = '#333';
            ctx.fillRect(barX, barY, barWidth, barHeight);
            
            const healthPercent = this.health / this.maxHealth;
            ctx.fillStyle = healthPercent > 0.5 ? '#4CAF50' : healthPercent > 0.25 ? '#FF9800' : '#F44336';
            ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);
        }
        
        ctx.restore();
    }
    
    takeDamage(amount) {
        this.health -= amount;
        this.hitFlash = 200;
        
        if (this.health <= 0) {
            this.isDead = true;
            return true;
        }
        return false;
    }
    
    slow(duration) {
        this.isSlowed = true;
        this.slowTimer = duration;
        this.speed = this.baseSpeed * 0.5 * GameState.gameSpeed;
    }
    
    startEating() { this.isEating = true; }
    stopEating() { this.isEating = false; }
}

if (typeof window !== 'undefined') {
    window.FastZombie = FastZombie;
}
