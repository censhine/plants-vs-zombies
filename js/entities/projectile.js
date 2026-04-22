/**
 * 投射物类
 * 负责管理所有植物发射的投射物（豌豆、雪球等）
 */

class Projectile {
    constructor(x, y, damage, speed, color, isSlow) {
        this.x = x;
        this.y = y;
        this.width = 15;
        this.height = 15;
        this.damage = damage;
        this.speed = speed;
        this.color = color;
        this.isSlow = isSlow || false;
        this.alive = true;
        
        // 动画相关
        this.rotation = 0;
    }
    
    update(deltaTime) {
        // 移动投射物
        this.x += this.speed * (deltaTime / 16);
        
        // 旋转动画
        this.rotation += deltaTime * 0.01;
        
        // 检查是否超出屏幕
        if (this.x > CONSTANTS.CANVAS_WIDTH + 20) {
            this.alive = false;
        }
    }
    
    draw(ctx) {
        ctx.save();
        
        // 绘制投射物
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 慢速投射物添加冰晶效果
        if (this.isSlow) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.width / 2 + 3, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        ctx.restore();
    }
}

// 导出（如果使用模块化的话）
if (typeof window !== 'undefined') {
    window.Projectile = Projectile;
}
