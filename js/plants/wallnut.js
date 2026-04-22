// 坚果墙类 - 高生命值的防御植物
class WallNut {
    constructor(x, y, gridX, gridY) {
        this.x = x + CONSTANTS.CELL_WIDTH / 2;
        this.y = y + CONSTANTS.CELL_HEIGHT / 2;
        this.gridX = gridX;
        this.gridY = gridY;
        this.width = CONSTANTS.CELL_WIDTH * 0.65;
        this.height = CONSTANTS.CELL_HEIGHT * 0.7;
        this.health = PLANT_DATA.wallnut.health;
        this.maxHealth = this.health;
        this.type = 'wallnut';
        
        // 动画相关
        this.animFrame = 0;
        this.animTimer = 0;
        this.isDamaged = false;
        this.isCracked = false;
        
        // 被攻击动画
        this.hitAnimTimer = 0;
        this.isHit = false;
    }
    
    update(deltaTime) {
        // 更新动画计时器
        this.animTimer += deltaTime;
        
        // 检查是否受损（显示裂纹）
        if (this.health < this.maxHealth * 0.5 && !this.isCracked) {
            this.isCracked = true;
        }
        
        // 检查是否即将被摧毁
        if (this.health < this.maxHealth * 0.2) {
            this.isDamaged = true;
        }
        
        // 更新击中动画
        if (this.isHit) {
            this.hitAnimTimer += deltaTime;
            if (this.hitAnimTimer > 300) {
                this.isHit = false;
                this.hitAnimTimer = 0;
            }
        }
    }
    
    draw(ctx) {
        ctx.save();
        
        const centerX = this.x;
        const centerY = this.y;
        const radiusX = this.width / 2;
        const radiusY = this.height / 2;
        
        // 生命值低于50%时显示半透明效果
        if (this.health < this.maxHealth * 0.5) {
            ctx.globalAlpha = 0.85;
        }
        
        // 击中动画偏移
        const hitOffset = this.isHit ? Math.sin(this.hitAnimTimer * 0.05) * 3 : 0;
        
        // 坚果主体（椭圆形）
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.ellipse(centerX + hitOffset, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 坚果高光（左上方）
        ctx.fillStyle = '#A0522D';
        ctx.beginPath();
        ctx.ellipse(centerX - radiusX * 0.3 + hitOffset, centerY - radiusY * 0.3, 
                    radiusX * 0.4, radiusY * 0.25, -0.3, 0, Math.PI * 2);
        ctx.fill();
        
        // 裂纹（如果生命值低于50%）
        if (this.isCracked) {
            ctx.strokeStyle = '#5D3A1A';
            ctx.lineWidth = 2;
            
            // 主裂纹
            ctx.beginPath();
            ctx.moveTo(centerX - radiusX * 0.2 + hitOffset, centerY - radiusY * 0.8);
            ctx.lineTo(centerX + radiusX * 0.1 + hitOffset, centerY - radiusY * 0.2);
            ctx.lineTo(centerX - radiusX * 0.15 + hitOffset, centerY + radiusY * 0.3);
            ctx.lineTo(centerX + radiusX * 0.2 + hitOffset, centerY + radiusY * 0.7);
            ctx.stroke();
            
            // 分支裂纹
            ctx.beginPath();
            ctx.moveTo(centerX + radiusX * 0.1 + hitOffset, centerY - radiusY * 0.2);
            ctx.lineTo(centerX + radiusX * 0.4 + hitOffset, centerY - radiusY * 0.1);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(centerX - radiusX * 0.15 + hitOffset, centerY + radiusY * 0.3);
            ctx.lineTo(centerX - radiusX * 0.4 + hitOffset, centerY + radiusY * 0.35);
            ctx.stroke();
        }
        
        // 如果生命值很低，添加更多裂纹
        if (this.health < this.maxHealth * 0.2) {
            ctx.strokeStyle = '#3E2715';
            ctx.lineWidth = 2.5;
            
            // 更多裂纹
            ctx.beginPath();
            ctx.moveTo(centerX + radiusX * 0.3 + hitOffset, centerY - radiusY * 0.5);
            ctx.lineTo(centerX + radiusX * 0.15 + hitOffset, centerY);
            ctx.lineTo(centerX + radiusX * 0.35 + hitOffset, centerY + radiusY * 0.2);
            ctx.stroke();
        }
        
        // 眼睛（表情）
        // 左眼 - 根据生命值改变表情
        const eyeY = centerY - radiusY * 0.15;
        const leftEyeX = centerX - radiusX * 0.3 + hitOffset;
        const rightEyeX = centerX + radiusX * 0.1 + hitOffset;
        
        if (this.health > this.maxHealth * 0.5) {
            // 健康状态 - 正常眼睛
            this.drawNormalEyes(ctx, leftEyeX, rightEyeX, eyeY, radiusX, radiusY);
        } else if (this.health > this.maxHealth * 0.2) {
            // 受损状态 - 担忧的眼睛
            this.drawWorriedEyes(ctx, leftEyeX, rightEyeX, eyeY, radiusX, radiusY);
        } else {
            // 即将被摧毁 - 恐惧的眼睛
            this.drawScaredEyes(ctx, leftEyeX, rightEyeX, eyeY, radiusX, radiusY);
        }
        
        // 嘴巴（根据生命值改变表情）
        const mouthY = centerY + radiusY * 0.35;
        if (this.health > this.maxHealth * 0.5) {
            // 微笑
            ctx.strokeStyle = '#3E2715';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(centerX + hitOffset, mouthY - 3, radiusX * 0.25, 0.2, Math.PI - 0.2);
            ctx.stroke();
        } else if (this.health > this.maxHealth * 0.2) {
            // 中性表情（小嘴）
            ctx.strokeStyle = '#3E2715';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(centerX + hitOffset, mouthY, radiusX * 0.15, 0, Math.PI);
            ctx.stroke();
        } else {
            // 惊恐的嘴巴（张开的嘴）
            ctx.fillStyle = '#3E2715';
            ctx.beginPath();
            ctx.ellipse(centerX + hitOffset, mouthY + 5, radiusX * 0.2, radiusY * 0.15, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // 绘制生命值条（如果受损）
        if (this.health < this.maxHealth) {
            const barWidth = this.width * 0.8;
            const barHeight = 5;
            const barX = this.x - barWidth / 2;
            const barY = this.y - this.height / 2 - 10;
            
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
    
    drawNormalEyes(ctx, leftEyeX, rightEyeX, eyeY, radiusX) {
        // 左眼
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.ellipse(leftEyeX, eyeY, radiusX * 0.25, radiusX * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 左眼珠
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.ellipse(leftEyeX + 2, eyeY + 1, radiusX * 0.12, radiusX * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 右眼
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.ellipse(rightEyeX, eyeY, radiusX * 0.25, radiusX * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 右眼珠
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.ellipse(rightEyeX + 2, eyeY + 1, radiusX * 0.12, radiusX * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 眼白高光
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(leftEyeX - 3, eyeY - 3, radiusX * 0.06, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(rightEyeX - 3, eyeY - 3, radiusX * 0.06, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawWorriedEyes(ctx, leftEyeX, rightEyeX, eyeY) {
        // 担忧的眼睛（眉毛上扬）
        ctx.strokeStyle = '#3E2715';
        ctx.lineWidth = 2;
        
        // 左眉毛
        ctx.beginPath();
        ctx.moveTo(leftEyeX - 6, eyeY - 8);
        ctx.quadraticCurveTo(leftEyeX, eyeY - 10, leftEyeX + 6, eyeY - 8);
        ctx.stroke();
        
        // 右眉毛
        ctx.beginPath();
        ctx.moveTo(rightEyeX - 6, eyeY - 8);
        ctx.quadraticCurveTo(rightEyeX, eyeY - 10, rightEyeX + 6, eyeY - 8);
        ctx.stroke();
        
        // 眼睛（较小，表示担忧）
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.ellipse(leftEyeX, eyeY + 2, radiusX * 0.2, radiusX * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.ellipse(leftEyeX + 1, eyeY + 3, radiusX * 0.1, radiusX * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.ellipse(rightEyeX, eyeY + 2, radiusX * 0.2, radiusX * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.ellipse(rightEyeX + 1, eyeY + 3, radiusX * 0.1, radiusX * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawScaredEyes(ctx, leftEyeX, rightEyeX, eyeY) {
        // 恐惧的眼睛（大眼睛）
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.ellipse(leftEyeX, eyeY + 1, radiusX * 0.28, radiusX * 0.32, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 小眼珠（表示恐惧）
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(leftEyeX + 1, eyeY + 3, radiusX * 0.08, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.ellipse(rightEyeX, eyeY + 1, radiusX * 0.28, radiusX * 0.32, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(rightEyeX + 1, eyeY + 3, radiusX * 0.08, 0, Math.PI * 2);
        ctx.fill();
    }
    
    takeDamage(amount) {
        this.health -= amount;
        this.isHit = true;
        this.hitAnimTimer = 0;
        return this.health <= 0;
    }
}

if (typeof window !== 'undefined') {
    window.WallNut = WallNut;
}
