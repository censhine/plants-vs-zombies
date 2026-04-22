/**
 * 工具函数库
 * 包含游戏通用的数学计算和辅助功能
 */

// 检查点是否在矩形内
function pointInRect(point, rect) {
    return point.x >= rect.x && point.x <= rect.x + rect.width &&
           point.y >= rect.y && point.y <= rect.y + rect.height;
}

// 计算两点距离
function distance(p1, p2) {
    return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
}

// 检查两个对象是否碰撞
function checkCollision(obj1, obj2) {
    return obj1.x < obj2.x + obj2.width &&
           obj1.x + obj1.width > obj2.x &&
           obj1.y < obj2.y + obj2.height &&
           obj1.y + obj1.height > obj2.y;
}

// 在网格中获取单元格位置
function getCellPosition(gridX, gridY) {
    return {
        x: CONSTANTS.LAWN_START_X + gridX * CONSTANTS.CELL_WIDTH,
        y: CONSTANTS.LAWN_START_Y + gridY * CONSTANTS.CELL_HEIGHT
    };
}

// 从鼠标位置获取网格坐标
function getGridFromMouse(mouseX, mouseY) {
    const gridX = Math.floor((mouseX - CONSTANTS.LAWN_START_X) / CONSTANTS.CELL_WIDTH);
    const gridY = Math.floor((mouseY - CONSTANTS.LAWN_START_Y) / CONSTANTS.CELL_HEIGHT);
    return { gridX, gridY };
}

// 创建投射物
function createProjectile(x, y, damage, speed, color, isSlow) {
    return {
        x: x,
        y: y,
        width: 15,
        height: 15,
        damage: damage,
        speed: speed,
        color: color,
        isSlow: isSlow || false,
        alive: true
    };
}

// 创建掉落的阳光
function createFallingSun(x, y, value, targetY) {
    return {
        x: x,
        y: y,
        width: 30,
        height: 30,
        value: value || 25,
        targetY: targetY,
        speed: 1.5,
        collected: false,
        opacity: 1,
        lifetime: 5000
    };
}

// 格式化时间
function formatTime(milliseconds) {
    const seconds = Math.floor(milliseconds / 1000);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// 随机数范围
function randomRange(min, max) {
    return Math.random() * (max - min) + min;
}

// 限制值在范围内
function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}
