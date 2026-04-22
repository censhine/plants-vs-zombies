/**
 * 游戏核心逻辑
 * 包含游戏主循环、更新逻辑和事件处理
 */

// 启动游戏
function startGame() {
    GameState.isRunning = true;
    GameState.waveNumber = 0;
    GameState.zombiesSpawned = 0;
    GameState.spawnTimer = 0;
    GameState.waveDelay = GAME_CONFIG.WAVE_DELAY;
    GameState.isWaveActive = false;
}

// 初始化游戏
function initGame() {
    const { canvas, ctx } = initCanvas();
    
    // 初始化UI
    initSpeedControl();
    drawPlantPreviews();
    updateSunDisplay();
    
    // 游戏主循环
    let lastTime = 0;
    function gameLoop(timestamp) {
        const deltaTime = timestamp - lastTime;
        lastTime = timestamp;
        
        update(deltaTime);
        draw(ctx);
        
        // 更新UI状态
        updateWaveDisplay();
        updateCooldowns();
        
        requestAnimationFrame(gameLoop);
    }
    
    // 启动游戏
    startGame();
    
    // 开始游戏循环
    requestAnimationFrame(gameLoop);
    
    // 初始化事件监听器（在 gameLoop 定义之后）
    initEventListeners();
}

// 更新游戏状态
function update(deltaTime) {
    if (!GameState.isRunning) return;
    
    const scaledDeltaTime = deltaTime * GameState.gameSpeed;
    
    // 更新波次系统
    updateWaveSystem(scaledDeltaTime);
    
    // 生成自然阳光
    spawnNaturalSun(scaledDeltaTime);
    
    // 更新植物（传入时间戳用于射击逻辑）
    GameState.plants.forEach(plant => plant.update(scaledDeltaTime, Date.now()));
    
    // 更新僵尸
    GameState.zombies.forEach(zombie => zombie.update(scaledDeltaTime));
    
    // 更新投射物
    GameState.projectiles.forEach(projectile => projectile.update(scaledDeltaTime));
    
    // 更新掉落的阳光
    GameState.fallingSuns = GameState.fallingSuns.filter(sun => !sun.update(scaledDeltaTime));
    
    // 检查投射物与僵尸的碰撞
    checkProjectileCollisions();
    
    // 检查僵尸与植物的碰撞
    checkZombiePlantCollision();
    
    // 清理死亡的物体
    cleanupDeadEntities();
    
    // 检查游戏结束条件
    checkGameOver();
}

// 波次系统更新
function updateWaveSystem(deltaTime) {
    if (!GameState.isWaveActive) {
        // 波次间隔
        GameState.waveDelay -= deltaTime;
        if (GameState.waveDelay <= 0) {
            // 开始新的波次
            GameState.isWaveActive = true;
            GameState.waveNumber++;
            GameState.zombiesSpawned = 0; // 重置生成计数器
            spawnWaveZombies();
        }
    } else {
        // 检查当前波次是否完成
        // 修复：不再依赖 TOTAL_ZOMBIES_PER_WAY，而是根据当前波次要生成的僵尸数量来判断
        if (GameState.zombies.filter(z => !z.isDead).length === 0 && 
            GameState.zombiesSpawned >= getCurrentWaveZombieCount()) {
            // 波次完成，设置间隔
            GameState.isWaveActive = false;
            GameState.waveDelay = GAME_CONFIG.WAVE_DELAY;
            GameState.zombiesSpawned = 0;
        }
    }
}

// 获取当前波次的僵尸数量
function getCurrentWaveZombieCount() {
    const wave = GameState.waveNumber;
    return Math.min(3 + Math.floor(wave / 2), 8);
}

// 生成波次僵尸
function spawnWaveZombies() {
    const wave = GameState.waveNumber;
    
    // 根据波次决定僵尸类型和数量
    const zombieCount = getCurrentWaveZombieCount();
    let zombieTypes = []; // 修复：添加 let 声明
    
    // 第一波只有普通僵尸
    if (wave <= 2) {
        zombieTypes.push('basic');
    } 
    // 第三波开始有快速僵尸
    else if (wave <= 5) {
        zombieTypes.push('basic', 'fast');
    } 
    // 第五波开始有路障僵尸
    else if (wave <= 8) {
        zombieTypes.push('basic', 'fast', 'cone');
    } 
    // 最终波次所有类型
    else {
        zombieTypes.push('basic', 'fast', 'cone');
    }
    
    // 生成僵尸
    const count = zombieCount; // 保存引用避免作用域问题
    for (let i = 0; i < count; i++) {
        setTimeout(() => {
            if (!GameState.isRunning) return;
            
            const type = zombieTypes[Math.floor(Math.random() * zombieTypes.length)];
            const row = Math.floor(Math.random() * CONSTANTS.GRID_ROWS);
            
            spawnZombie(type, row);
        }, i * 1500);
    }
}

// 生成自然阳光
function spawnNaturalSun(deltaTime) {
    GameState.naturalSunTimer = (GameState.naturalSunTimer || 0) + deltaTime;
    if (GameState.naturalSunTimer >= GAME_CONFIG.NATURAL_SUN_INTERVAL) {
        GameState.naturalSunTimer = 0;
        
        // 在草坪随机位置生成阳光
        const x = CONSTANTS.LAWN_START_X + Math.random() * (CONSTANTS.GRID_COLS * CONSTANTS.CELL_WIDTH);
        const y = CONSTANTS.LAWN_START_Y + Math.random() * (CONSTANTS.GRID_ROWS * CONSTANTS.CELL_HEIGHT);
        
        // 使用 FallingSun 类创建阳光，确保 spawnTime 正确设置
        const targetY = CONSTANTS.LAWN_START_Y + CONSTANTS.GRID_ROWS * CONSTANTS.CELL_HEIGHT - 50;
        const sun = new FallingSun(x, y, 25, targetY);
        GameState.fallingSuns.push(sun);
    }
}

// 生成单个僵尸（注意：row 参数必须有效）
function spawnZombie(type, row) {
    let zombie = null; // 修复：明确声明并初始化为 null
    const speedMultiplier = 1 + (GameState.waveNumber - 1) * 0.1;
    
    switch(type) {
        case 'basic':
            zombie = new BasicZombieOnly(row, speedMultiplier);
            break;
        case 'fast':
            zombie = new FastZombie(row, speedMultiplier);
            break;
        case 'cone':
            zombie = new ConeZombie(row, speedMultiplier);
            break;
    }
    
    if (zombie) {
        GameState.zombies.push(zombie);
        GameState.zombiesSpawned++;
    }
}

// 检查投射物与僵尸的碰撞
function checkProjectileCollisions() {
    GameState.projectiles.forEach(projectile => {
        if (!projectile.alive) return;
        
        GameState.zombies.forEach(zombie => {
            if (zombie.isDead) return;
            
            if (checkCollision(projectile, zombie)) {
                projectile.alive = false;
                
                // 对僵尸造成伤害
                const killed = zombie.takeDamage(projectile.damage);
                
                // 如果是慢速投射物，应用减速效果
                if (projectile.isSlow) {
                    zombie.slow(3000); // 减速3秒
                }
            }
        });
    });
}

// 检查僵尸与植物的碰撞
function checkZombiePlantCollision() {
    GameState.zombies.forEach(zombie => {
        if (zombie.isDead) return;
        
        let eatingPlant = null;
        
        GameState.plants.forEach(plant => {
            if (plant.gridY === zombie.gridY && 
                Math.abs(plant.x - zombie.x) < (plant.width + zombie.width) / 2) {
                eatingPlant = plant;
            }
        });
        
        if (eatingPlant) {
            zombie.startEating();
            const damageDealt = zombie.damage * (GameState.gameSpeed * 16 / 1000);
            const killed = eatingPlant.takeDamage(damageDealt);
            if (killed) {
                const index = GameState.plants.indexOf(eatingPlant);
                if (index > -1) {
                    // 重要：植物被移除后，立即停止这个僵尸的进食状态
                    GameState.plants.splice(index, 1);
                    zombie.stopEating();
                }
            }
        } else {
            zombie.stopEating();
        }
    });
}

// 清理死亡的物体
function cleanupDeadEntities() {
    // 清理死亡的僵尸
    GameState.zombies = GameState.zombies.filter(zombie => {
        if (zombie.isDead && zombie.deathTimer > 1000) {
            return false;
        }
        return !zombie.isDead || zombie.deathTimer < 1000;
    });
    
    // 清理死亡的投射物
    GameState.projectiles = GameState.projectiles.filter(p => p.alive);
}

// 检查游戏结束条件
function checkGameOver() {
    // 检查是否有僵尸到达房子
    const reachedZombie = GameState.zombies.find(zombie => {
        return zombie.x <= CONSTANTS.LAWN_START_X + 10;
    });
    
    if (reachedZombie && !reachedZombie.isDead) {
        showGameOver();
        return;
    }
    
    // 检查是否所有波次都已完成且僵尸全部清除
    if (GameState.waveNumber >= GAME_CONFIG.TOTAL_WAVES && 
        GameState.zombies.length === 0 && 
        !GameState.isWaveActive) {
        showWinScreen();
    }
}

// 初始化画布 - 动态适配容器尺寸
function initCanvas() {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    
    // 获取容器的实际尺寸
    const container = document.getElementById('gameContainer');
    const rect = container.getBoundingClientRect();
    
    // 设置canvas的内部分辨率以匹配显示尺寸
    const dpr = window.devicePixelRatio || 1;
    const displayWidth = Math.floor(rect.width);
    const displayHeight = Math.floor(rect.height);
    
    canvas.width = displayWidth * dpr;
    canvas.height = displayHeight * dpr;
    
    // 清除之前设置的样式（由CSS控制）
    canvas.style.width = '';
    canvas.style.height = '';
    
    // 缩放上下文以匹配高DPI屏幕
    ctx.scale(dpr, dpr);
    
    // 更新常量以匹配实际尺寸
    CONSTANTS.CANVAS_WIDTH = displayWidth;
    CONSTANTS.CANVAS_HEIGHT = displayHeight;
    
    // 重新计算网格配置以适应新的尺寸
    CONSTANTS.CELL_WIDTH = (displayWidth - CONSTANTS.LEFT_MARGIN - CONSTANTS.RIGHT_MARGIN) / CONSTANTS.GRID_COLS;
    CONSTANTS.CELL_HEIGHT = (displayHeight - CONSTANTS.TOP_BAR_HEIGHT - CONSTANTS.BOTTOM_MARGIN) / CONSTANTS.GRID_ROWS;
    CONSTANTS.MAX_CELL_X = CONSTANTS.LAWN_START_X + CONSTANTS.GRID_COLS * CONSTANTS.CELL_WIDTH;
    CONSTANTS.MAX_CELL_Y = CONSTANTS.LAWN_START_Y + CONSTANTS.GRID_ROWS * CONSTANTS.CELL_HEIGHT;
    CONSTANTS.LAWN_WIDTH = CONSTANTS.GRID_COLS * CONSTANTS.CELL_WIDTH;
    CONSTANTS.LAWN_HEIGHT = CONSTANTS.GRID_ROWS * CONSTANTS.CELL_HEIGHT;
    
    return { canvas, ctx };
}

// 绘制草坪背景
function drawLawn(ctx) {
    // 顶部区域（背景色）- 用于显示UI控件
    const topGradient = ctx.createLinearGradient(0, 0, 0, CONSTANTS.TOP_BAR_HEIGHT);
    topGradient.addColorStop(0, '#5D3A1A');
    topGradient.addColorStop(1, '#6B4423');
    ctx.fillStyle = topGradient;
    ctx.fillRect(0, 0, CONSTANTS.CANVAS_WIDTH, CONSTANTS.TOP_BAR_HEIGHT);
    
    // 草坪背景 - 从顶部栏下方一直延伸到底部，充分利用整个画布
    const lawnGradient = ctx.createLinearGradient(0, CONSTANTS.LAWN_START_Y, 0, CONSTANTS.CANVAS_HEIGHT);
    lawnGradient.addColorStop(0, '#228B22');
    lawnGradient.addColorStop(1, '#006400');
    ctx.fillStyle = lawnGradient;
    ctx.fillRect(CONSTANTS.LAWN_START_X, CONSTANTS.LAWN_START_Y, 
                 CONSTANTS.GRID_COLS * CONSTANTS.CELL_WIDTH, 
                 CONSTANTS.CANVAS_HEIGHT - CONSTANTS.LAWN_START_Y);
    
    // 绘制网格线（可选）
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    
    // 绘制垂直网格线
    for (let i = 0; i <= CONSTANTS.GRID_COLS; i++) {
        const x = CONSTANTS.LAWN_START_X + i * CONSTANTS.CELL_WIDTH;
        ctx.beginPath();
        ctx.moveTo(x, CONSTANTS.LAWN_START_Y);
        ctx.lineTo(x, CONSTANTS.CANVAS_HEIGHT - CONSTANTS.BOTTOM_MARGIN);
        ctx.stroke();
    }
    
    // 绘制水平网格线
    for (let i = 0; i <= CONSTANTS.GRID_ROWS; i++) {
        const y = CONSTANTS.LAWN_START_Y + i * CONSTANTS.CELL_HEIGHT;
        ctx.beginPath();
        ctx.moveTo(CONSTANTS.LAWN_START_X, y);
        ctx.lineTo(CONSTANTS.LAWN_START_X + CONSTANTS.GRID_COLS * CONSTANTS.CELL_WIDTH, y);
        ctx.stroke();
    }
}

// 绘制游戏对象
function draw(ctx) {
    // 清空画布
    ctx.clearRect(0, 0, CONSTANTS.CANVAS_WIDTH, CONSTANTS.CANVAS_HEIGHT);
    
    // 绘制草坪背景
    drawLawn(ctx);
    
    // 绘制植物
    GameState.plants.forEach(plant => plant.draw(ctx));
    
    // 绘制僵尸
    GameState.zombies.forEach(zombie => zombie.draw(ctx));
    
    // 绘制投射物
    GameState.projectiles.forEach(projectile => projectile.draw(ctx));
    
    // 绘制掉落的阳光
    GameState.fallingSuns.forEach(sun => sun.draw(ctx));
}

// 初始化事件监听器
function initEventListeners() {
    const canvas = document.getElementById('gameCanvas');
    
    // 鼠标点击事件
    canvas.addEventListener('click', function(e) {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        handleCanvasClick(mouseX, mouseY);
    });
    
    // 鼠标悬停效果
    canvas.addEventListener('mousemove', function(e) {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        handleCanvasHover(mouseX, mouseY);
    });
    
    // 窗口大小改变时重新调整canvas
    window.addEventListener('resize', function() {
        resizeCanvas();
    });
}

// 调整canvas尺寸
function resizeCanvas() {
    const canvas = document.getElementById('gameCanvas');
    const container = document.getElementById('gameContainer');
    const rect = container.getBoundingClientRect();
    
    const dpr = window.devicePixelRatio || 1;
    const displayWidth = Math.floor(rect.width);
    const displayHeight = Math.floor(rect.height);
    
    // 更新canvas内部分辨率
    canvas.width = displayWidth * dpr;
    canvas.height = displayHeight * dpr;
    
    // 更新常量
    CONSTANTS.CANVAS_WIDTH = displayWidth;
    CONSTANTS.CANVAS_HEIGHT = displayHeight;
    
    // 重新计算网格配置
    CONSTANTS.CELL_WIDTH = (displayWidth - CONSTANTS.LEFT_MARGIN - CONSTANTS.RIGHT_MARGIN) / CONSTANTS.GRID_COLS;
    CONSTANTS.CELL_HEIGHT = (displayHeight - CONSTANTS.TOP_BAR_HEIGHT - CONSTANTS.BOTTOM_MARGIN) / CONSTANTS.GRID_ROWS;
    CONSTANTS.MAX_CELL_X = CONSTANTS.LAWN_START_X + CONSTANTS.GRID_COLS * CONSTANTS.CELL_WIDTH;
    CONSTANTS.MAX_CELL_Y = CONSTANTS.LAWN_START_Y + CONSTANTS.GRID_ROWS * CONSTANTS.CELL_HEIGHT;
    CONSTANTS.LAWN_WIDTH = CONSTANTS.GRID_COLS * CONSTANTS.CELL_WIDTH;
    CONSTANTS.LAWN_HEIGHT = CONSTANTS.GRID_ROWS * CONSTANTS.CELL_HEIGHT;
}

// 处理画布点击
function handleCanvasClick(mouseX, mouseY) {
    // 检查是否点击了阳光（使用圆形检测，因为阳光是圆形的）
    for (let i = GameState.fallingSuns.length - 1; i >= 0; i--) {
        const sun = GameState.fallingSuns[i];
        const sunCenterX = sun.x;
        const sunCenterY = sun.y;
        const sunRadius = sun.width / 2; // 半径是 width 的一半
        
        // 计算鼠标到阳光中心的距离
        const dx = mouseX - sunCenterX;
        const dy = mouseY - sunCenterY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // 如果点击在阳光圆形范围内（增加一些余量使点击更容易）
        if (distance <= sunRadius + 10) {
            GameState.sun += sun.value;
            updateSunDisplay();
            
            // 添加收集动画效果
            sun.collected = true;
            GameState.fallingSuns.splice(i, 1);
            return; // 重要：收集阳光后立即返回，不执行种植逻辑
        }
    }
    
    // 种植物
    if (GameState.selectedPlant) {
        const gridPos = getGridFromMouse(mouseX, mouseY);
        
        if (gridPos.gridX >= 0 && gridPos.gridX < CONSTANTS.GRID_COLS &&
            gridPos.gridY >= 0 && gridPos.gridY < CONSTANTS.GRID_ROWS) {
            // 检查该位置是否已有植物
            const existingPlant = GameState.plants.find(plant => 
                plant.gridX === gridPos.gridX && plant.gridY === gridPos.gridY
            );
            
            if (!existingPlant) {
                const plantData = PLANT_DATA[GameState.selectedPlant];
                if (GameState.sun >= plantData.cost) {
                    const pos = getCellPosition(gridPos.gridX, gridPos.gridY);
                    
                    // 创建植物实例
                    let plant;
                    switch (GameState.selectedPlant) {
                        case 'sunflower':
                            plant = new Sunflower(pos.x, pos.y, gridPos.gridX, gridPos.gridY);
                            break;
                        case 'peashooter':
                            plant = new Peashooter(pos.x, pos.y, gridPos.gridX, gridPos.gridY);
                            break;
                        case 'wallnut':
                            plant = new WallNut(pos.x, pos.y, gridPos.gridX, gridPos.gridY);
                            break;
                        case 'snowpea':
                            plant = new SnowPea(pos.x, pos.y, gridPos.gridX, gridPos.gridY);
                            break;
                    }
                    
                    if (plant) {
                        GameState.plants.push(plant);
                        GameState.sun -= plantData.cost;
                        
                        // 设置冷却时间
                        GameState.cooldownTimers[GameState.selectedPlant] = Date.now() + plantData.cooldown;
                        
                        updateSunDisplay();
                    }
                }
            }
        }
    }
}

// 处理画布悬停
function handleCanvasHover(mouseX, mouseY) {
    // 可以添加鼠标悬停效果，如高亮网格等
}

// 绘制植物卡片预览
function drawPlantPreviews() {
    const cards = document.querySelectorAll('.plant-card');
    cards.forEach(card => {
        const previewCanvas = card.querySelector('.card-preview');
        if (previewCanvas) {
            const ctx = previewCanvas.getContext('2d');
            const plantType = card.dataset.plant;
            
            // 根据植物类型绘制预览图
            ctx.clearRect(0, 0, 40, 40);
            
            switch (plantType) {
                case 'sunflower':
                    drawSunflowerPreview(ctx);
                    break;
                case 'peashooter':
                    drawPeashooterPreview(ctx);
                    break;
                case 'wallnut':
                    drawWallNutPreview(ctx);
                    break;
                case 'snowpea':
                    drawSnowPeaPreview(ctx);
                    break;
            }
        }
    });
}

function drawSunflowerPreview(ctx) {
    // 花瓣
    ctx.fillStyle = '#FFD700';
    for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.translate(20, 20);
        ctx.rotate(i * Math.PI / 4);
        ctx.beginPath();
        ctx.ellipse(0, -12, 5, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    // 花心
    ctx.fillStyle = '#8B4513';
    ctx.beginPath();
    ctx.arc(20, 20, 8, 0, Math.PI * 2);
    ctx.fill();
}

function drawPeashooterPreview(ctx) {
    // 身体
    ctx.fillStyle = '#4CAF50';
    ctx.beginPath();
    ctx.arc(20, 25, 12, 0, Math.PI * 2);
    ctx.fill();
    // 炮管
    ctx.fillStyle = '#388E3C';
    ctx.fillRect(25, 15, 12, 8);
}

function drawWallNutPreview(ctx) {
    // 坚果
    ctx.fillStyle = '#8B4513';
    ctx.beginPath();
    ctx.ellipse(20, 22, 12, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    // 裂纹
    ctx.strokeStyle = '#5D3A1A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, 15);
    ctx.lineTo(22, 25);
    ctx.stroke();
}

function drawSnowPeaPreview(ctx) {
    // 身体（浅蓝色）
    ctx.fillStyle = '#2196F3';
    ctx.beginPath();
    ctx.arc(20, 25, 12, 0, Math.PI * 2);
    ctx.fill();
    // 炮管
    ctx.fillStyle = '#1976D2';
    ctx.fillRect(25, 15, 12, 8);
    // 冰晶效果
    ctx.fillStyle = '#B3E5FC';
    ctx.beginPath();
    ctx.arc(18, 20, 3, 0, Math.PI * 2);
    ctx.fill();
}

// 当所有文件加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', initGame);
