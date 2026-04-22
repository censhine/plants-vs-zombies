// 基础僵尸类
class BasicZombie {
    constructor(row, speedMultiplier) {
        this.gridY = row;
        const cellPos = getCellPosition(0, row);
        this.x = CONSTANTS.CANVAS_WIDTH + 50;
        this.y = cellPos.y + CONSTANTS.CELL_HEIGHT * 0.3;
        this.width = CONSTANTS.CELL_WIDTH * 0.55;
        this.height = CONSTANTS.CELL_HEIGHT * 0.65;
        
        const data = ZOMBIE_DATA.basicZombie;
        this.health = data.health;
        this.maxHealth = data.health;
        this.baseSpeed = data.speed * (speedMultiplier || 1);
        this.speed = this.baseSpeed;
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
        
        // 更新行走动画
        this.walkTimer += deltaTime;
        if (this.walkTimer > 200) {
            this.walkFrame = (this.walkFrame + 1) % 4;
            this.walkTimer = 0;
        }
        
        // 更新身体晃动
        this.wobble += deltaTime * 0.005;
        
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
        
        // 更新吃植物动画
        if (this.isEating) {
            this.eatTimer += deltaTime;
        } else {
            // 移动僵尸
            this.x -= this.speed * (deltaTime / 16);
        }
    }
    
    draw(ctx) {
        ctx.save();
        
        const centerX = this.x;
        const centerY = this.y;
        const width = this.width;
        const height = this.height;
        
        // 死亡动画（逐渐透明）
        if (this.isDead) {
            const fadePercent = Math.min(this.deathTimer / 1000, 1);
            ctx.globalAlpha = 1 - fadePercent;
            ctx.translate(centerX, centerY + height * fadePercent);
        } else {
            ctx.translate(centerX, centerY);
        }
        
        // 慢速效果（蓝色半透明）
        if (this.isSlowed && !this.isDead) {
            ctx.globalAlpha = 0.8;
        }
        
        const bodyX = 0;
        const bodyY = height * 0.3;
        
        // 腿部动画
        const legOffset = this.isEating ? 0 : Math.sin(this.walkFrame * Math.PI / 2) * 5;
        
        // 左腿
        ctx.fillStyle = '#3E2723';
        ctx.fillRect(bodyX - 8, bodyY + height * 0.6, 10, height * 0.35);
        // 右腿
        ctx.fillRect(bodyX + 2, bodyY + height * 0.6 + legOffset * 0.3, 10, height * 0.35);
        
        // 鞋子
        ctx.fillStyle = '#1A1A1A';
        ctx.fillRect(bodyX - 12, bodyY + height * 0.9, 14, 6);
        ctx.fillRect(bodyX - 2, bodyY + height * 0.9 + legOffset * 0.3, 14, 6);
        
        // 身体（西装）
        ctx.fillStyle = '#4A4A4A';
        ctx.beginPath();
        ctx.ellipse(bodyX, bodyY + height * 0.4, width * 0.45, height * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 西装细节（领带）
        ctx.fillStyle = '#8B0000';
        ctx.beginPath();
        ctx.moveTo(bodyX, bodyY + height * 0.15);
        ctx.lineTo(bodyX - 4, bodyY + height * 0.35);
        ctx.lineTo(bodyX + 4, bodyY + height * 0.35);
        ctx.closePath();
        ctx.fill();
        
        // 手臂
        const armWobble = this.isEating ? Math.sin(this.eatTimer * 0.01) * 10 : Math.sin(this.wobble) * 3;
        ctx.fillStyle = '#4A4A4A';
        // 左手臂（向后）
        ctx.save();
        ctx.translate(bodyX - width * 0.4, bodyY + height * 0.25);
        ctx.rotate(-0.3 + armWobble * 0.02);
        ctx.fillRect(-5, 0, 10, height * 0.3);
        ctx.restore();
        
        // 右手臂（向前）
        ctx.save();
        ctx.translate(bodyX + width * 0.4, bodyY + height * 0.25);
        ctx.rotate(0.3 - armWobble * 0.02);
        ctx.fillRect(-5, 0, 10, height * 0.3);
        // 手
        ctx.fillStyle = '#9ACBD6';
        ctx.beginPath();
        ctx.arc(0, height * 0.32, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        // 头部
        const headY = bodyY + height * 0.1;
        const headWobble = Math.sin(this.wobble) * 2;
        
        // 被击中时闪烁红色
        if (this.hitFlash > 0) {
            ctx.fillStyle = '#FF4444';
        } else {
            ctx.fillStyle = '#9ACBD6';
        }
        
        ctx.beginPath();
        ctx.ellipse(bodyX + headWobble, headY, width * 0.4, height * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 眼睛
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.ellipse(bodyX - 6 + headWobble, headY - 3, 5, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(bodyX + 6 + headWobble, headY - 3, 5, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 眼珠
        ctx.fillStyle = '#8B0000';
        ctx.beginPath();
        ctx.arc(bodyX - 5 + headWobble, headY - 2, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(bodyX + 7 + headWobble, headY - 2, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // 瞳孔
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(bodyX - 5 + headWobble, headY - 1, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(bodyX + 7 + headWobble, headY - 1, 1.5, 0, Math.PI * 2);
        ctx.fill();
        
        // 嘴巴（张开）
        ctx.fillStyle = '#3E2723';
        ctx.beginPath();
        ctx.ellipse(bodyX + headWobble, headY + 8, 6, 4, 0, 0, Math.PI);
        ctx.fill();
        
        // 牙齿
        ctx.fillStyle = '#FFF';
        for (let i = -2; i <= 2; i++) {
            ctx.fillRect(bodyX + i * 3 + headWobble, headY + 5, 2, 4);
        }
        
        // 慢速效果（冰霜覆盖）
        if (this.isSlowed) {
            ctx.fillStyle = 'rgba(179, 229, 252, 0.3)';
            ctx.beginPath();
            ctx.ellipse(bodyX + headWobble, bodyY + height * 0.4, width * 0.5, height * 0.4, 0, 0, Math.PI * 2);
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

// 快速僵尸类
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
        this.speed = this.baseSpeed;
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

// 路障僵尸类
class ConeZombie {
    constructor(row, speedMultiplier) {
        this.gridY = row;
        const cellPos = getCellPosition(0, row);
        this.x = CONSTANTS.CANVAS_WIDTH + 50;
        this.y = cellPos.y + CONSTANTS.CELL_HEIGHT * 0.3;
        this.width = CONSTANTS.CELL_WIDTH * 0.55;
        this.height = CONSTANTS.CELL_HEIGHT * 0.68;
        
        const data = ZOMBIE_DATA.coneZombie;
        this.health = data.health - (data.coneHealth || 0);
        this.maxHealth = this.health;
        this.coneHealth = data.coneHealth || 150;
        this.hasCone = true;
        this.baseSpeed = data.speed * (speedMultiplier || 1);
        this.speed = this.baseSpeed;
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
        
        // 更新行走动画
        this.walkTimer += deltaTime;
        if (this.walkTimer > 200) {
            this.walkFrame = (this.walkFrame + 1) % 4;
            this.walkTimer = 0;
        }
        
        // 更新身体晃动
        this.wobble += deltaTime * 0.005;
        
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
        const bodyY = height * 0.3;
        
        // 腿部动画
        const legOffset = this.isEating ? 0 : Math.sin(this.walkFrame * Math.PI / 2) * 5;
        
        // 腿
        ctx.fillStyle = '#3E2723';
        ctx.fillRect(bodyX - 8, bodyY + height * 0.6, 10, height * 0.35);
        ctx.fillRect(bodyX + 2, bodyY + height * 0.6 + legOffset * 0.3, 10, height * 0.35);
        
        // 鞋子
        ctx.fillStyle = '#1A1A1A';
        ctx.fillRect(bodyX - 12, bodyY + height * 0.9, 14, 6);
        ctx.fillRect(bodyX - 2, bodyY + height * 0.9 + legOffset * 0.3, 14, 6);
        
        // 身体（西装）
        ctx.fillStyle = '#4A4A4A';
        ctx.beginPath();
        ctx.ellipse(bodyX, bodyY + height * 0.4, width * 0.45, height * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 西装细节（领带）
        ctx.fillStyle = '#8B0000';
        ctx.beginPath();
        ctx.moveTo(bodyX, bodyY + height * 0.15);
        ctx.lineTo(bodyX - 4, bodyY + height * 0.35);
        ctx.lineTo(bodyX + 4, bodyY + height * 0.35);
        ctx.closePath();
        ctx.fill();
        
        // 手臂
        const armWobble = this.isEating ? Math.sin(this.eatTimer * 0.01) * 10 : Math.sin(this.wobble) * 3;
        ctx.fillStyle = '#4A4A4A';
        ctx.save();
        ctx.translate(bodyX - width * 0.4, bodyY + height * 0.25);
        ctx.rotate(-0.3 + armWobble * 0.02);
        ctx.fillRect(-5, 0, 10, height * 0.3);
        ctx.restore();
        
        // 右手臂
        ctx.save();
        ctx.translate(bodyX + width * 0.4, bodyY + height * 0.25);
        ctx.rotate(0.3 - armWobble * 0.02);
        ctx.fillRect(-5, 0, 10, height * 0.3);
        ctx.fillStyle = '#9ACBD6';
        ctx.beginPath();
        ctx.arc(0, height * 0.32, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        // 头部
        const headY = bodyY + height * 0.1;
        const headWobble = Math.sin(this.wobble) * 2;
        
        if (this.hitFlash > 0) {
            ctx.fillStyle = '#FF4444';
        } else {
            ctx.fillStyle = '#9ACBD6';
        }
        
        ctx.beginPath();
        ctx.ellipse(bodyX + headWobble, headY, width * 0.4, height * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 眼睛
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.ellipse(bodyX - 6 + headWobble, headY - 3, 5, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(bodyX + 6 + headWobble, headY - 3, 5, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 眼珠
        ctx.fillStyle = '#8B0000';
        ctx.beginPath();
        ctx.arc(bodyX - 5 + headWobble, headY - 2, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(bodyX + 7 + headWobble, headY - 2, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // 瞳孔
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(bodyX - 5 + headWobble, headY - 1, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(bodyX + 7 + headWobble, headY - 1, 1.5, 0, Math.PI * 2);
        ctx.fill();
        
        // 嘴巴（张开）
        ctx.fillStyle = '#3E2723';
        ctx.beginPath();
        ctx.ellipse(bodyX + headWobble, headY + 8, 6, 4, 0, 0, Math.PI);
        ctx.fill();
        
        // 牙齿
        ctx.fillStyle = '#FFF';
        for (let i = -2; i <= 2; i++) {
            ctx.fillRect(bodyX + i * 3 + headWobble, headY + 5, 2, 4);
        }
        
        // 路障（橙色锥形桶）
        if (this.hasCone) {
            const coneHealthPercent = this.coneHealth / ZOMBIE_DATA.coneZombie.coneHealth;
            
            // 路障主体
            ctx.fillStyle = coneHealthPercent > 0.5 ? '#FF8C00' : coneHealthPercent > 0.25 ? '#E67600' : '#CC6600';
            ctx.beginPath();
            ctx.moveTo(bodyX - 10 + headWobble, headY - height * 0.2);
            ctx.lineTo(bodyX + 10 + headWobble, headY - height * 0.2);
            ctx.lineTo(bodyX + 5 + headWobble, headY - height * 0.4);
            ctx.lineTo(bodyX - 5 + headWobble, headY - height * 0.4);
            ctx.closePath();
            ctx.fill();
            
            // 路障白色条纹
            ctx.fillStyle = '#FFF';
            ctx.globalAlpha = 0.5;
            ctx.fillRect(bodyX - 6 + headWobble, headY - height * 0.35, 12, 4);
            ctx.globalAlpha = this.isSlowed ? 0.8 : 1;
            
            // 路障破损时显示裂纹
            if (coneHealthPercent < 0.5) {
                ctx.strokeStyle = '#8B4513';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(bodyX - 3 + headWobble, headY - height * 0.38);
                ctx.lineTo(bodyX + 5 + headWobble, headY - height * 0.25);
                ctx.stroke();
            }
        }
        
        // 慢速效果（冰霜覆盖）
        if (this.isSlowed) {
            ctx.fillStyle = 'rgba(179, 229, 252, 0.3)';
            ctx.beginPath();
            ctx.ellipse(bodyX + headWobble, bodyY + height * 0.4, width * 0.5, height * 0.4, 0, 0, Math.PI * 2);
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
        
        // 绘制路障生命值条
        if (this.hasCone && this.coneHealth < ZOMBIE_DATA.coneZombie.coneHealth) {
            const barWidth = width * 0.6;
            const barHeight = 3;
            const barX = -barWidth / 2;
            const barY = headY - height * 0.45;
            
            ctx.fillStyle = '#333';
            ctx.fillRect(barX, barY, barWidth, barHeight);
            
            const conePercent = this.coneHealth / ZOMBIE_DATA.coneZombie.coneHealth;
            ctx.fillStyle = conePercent > 0.5 ? '#FF8C00' : '#E67600';
            ctx.fillRect(barX, barY, barWidth * conePercent, barHeight);
        }
        
        ctx.restore();
    }
    
    takeDamage(amount) {
        // 如果有路障，先损坏路障
        if (this.hasCone && this.coneHealth > 0) {
            this
