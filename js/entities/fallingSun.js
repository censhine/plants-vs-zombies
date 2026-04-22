/**
 * 掉落阳光类
 * 负责管理从向日葵和天空掉落的阳光
 */

class FallingSun {
    constructor(x, y, value, targetY) {
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 30;
        this.value = value || 25;
        this.targetY = targetY || y + 50;
        this.speed = 1.5;
        this.collected = false;
        this.opacity = 1;
        this.lifetime = 5000;
        this.spawnTime = Date.now();
        
        // 动画相关
        this.pulseTimer = 0;
        this.glowIntensity = 0;
    }
    
    update(deltaTime) {
        // 更新脉冲动画
        this.pulseTimer += deltaTime;
        this.glowIntensity = (Math.sin(this.pulseTimer * 0.005) + 1) / 2;
        
        // 移动阳光到目标位置
        if (this.y < this.targetY) {
            this.y += this.speed * (deltaTime / 16);
            if (this.y > this.targetY) {
                this.y = this.targetY;
            }
        }
        
        // 检查是否过期
        const age = Date.now() - this.spawnTime;
        if (age > this.lifetime) {
            // 淡出效果
            this.opacity = Math.max(0, 1 - (age - this.lifetime) / 1000);
        }
        
        return age > this.lifetime + 1000; // 返回是否应该移除
    }
    
    draw(ctx) {
        ctx.save();
        
        // 应用透明度
        ctx.globalAlpha = this.opacity;
        
        const centerX = this.x;
        const centerY = this.y;
        const radius = this.width / 2;
        
        // 绘制发光效果
        const glowSize = radius + 5 + this.glowIntensity * 3;
        const gradient = ctx.createRadialGradient(centerX, centerY, radius * 0.5, centerX, centerY, glowSize);
        gradient.addColorStop(0, 'rgba(255, 215, 0, 0.3)');
        gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, glowSize, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制阳光主体（圆形）
        const sunGradient = ctx.createRadialGradient(centerX - 3, centerY - 3, 2, centerX, centerY, radius);
        sunGradient.addColorStop(0, '#FFF176');
        sunGradient.addColorStop(0.5, '#FFD700');
        sunGradient.addColorStop(1, '#FFA000');
        
        ctx.fillStyle = sunGradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制阳光射线
        ctx.strokeStyle = '#FFA000';
        ctx.lineWidth = 2;
        const rayCount = 8;
        const rayLength = radius + 5;
        for (let i = 0; i < rayCount; i++) {
            const angle = (i / rayCount) * Math.PI * 2 + this.pulseTimer * 0.001;
            const innerR = radius * 0.8;
            const outerR = innerR + rayLength;
            
            ctx.beginPath();
            ctx.moveTo(centerX + Math.cos(angle) * innerR, centerY + Math.sin(angle) * innerR);
            ctx.lineTo(centerX + Math.cos(angle) * outerR, centerY + Math.sin(angle) * outerR);
            ctx.stroke();
        }
        
        // 绘制数值文字
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.value, centerX, centerY);
        
        ctx.restore();
    }
    
    collect() {
        this.collected = true;
        // 添加收集动画效果
        this.opacity = 0.5;
    }
}

// 导出
if (typeof window !== 'undefined') {
    window.FallingSun = FallingSun;
}
