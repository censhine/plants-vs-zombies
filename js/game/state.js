/**
 * 游戏状态管理
 * 负责维护游戏的整体状态和数据
 */

// 全局游戏状态
const GameState = {
    sun: 150,
    selectedPlant: null,
    plants: [],
    zombies: [],
    projectiles: [],
    fallingSuns: [],
    gameSpeed: 1,
    isRunning: false,
    waveNumber: 0,
    totalWaves: 10,
    zombiesSpawned: 0,
    lastTime: 0,
    spawnTimer: 0,
    waveDelay: 0,
    isWaveActive: false,
    cooldownTimers: {},
    // 时间追踪
    lastTimestamp: 0,
    deltaTime: 0
};

// 初始化速度滑块
function initSpeedControl() {
    const slider = document.getElementById('speedSlider');
    const speedValue = document.getElementById('speedValue');
    
    if (slider) {
        slider.addEventListener('input', function() {
            GameState.gameSpeed = parseFloat(this.value);
            speedValue.textContent = GameState.gameSpeed.toFixed(1) + 'x';
        });
    }
}

// 选择植物类型
function selectPlant(plantType) {
    const data = PLANT_DATA[plantType];
    if (!data || GameState.sun < data.cost) return;
    
    // 取消之前的选择
    document.querySelectorAll('.plant-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    if (GameState.selectedPlant === plantType) {
        GameState.selectedPlant = null;
    } else {
        GameState.selectedPlant = plantType;
        document.querySelector(`.plant-card[data-plant="${plantType}"]`)?.classList.add('selected');
    }
}

// 更新阳光显示
function updateSunDisplay() {
    const sunValue = document.getElementById('sunValue');
    if (sunValue) {
        sunValue.textContent = GameState.sun;
    }
    
    // 更新植物卡片状态
    document.querySelectorAll('.plant-card').forEach(card => {
        const plantType = card.dataset.plant;
        const data = PLANT_DATA[plantType];
        if (data) {
            if (GameState.sun < data.cost) {
                card.classList.add('disabled');
            } else {
                card.classList.remove('disabled');
            }
        }
    });
}

// 更新波次显示
function updateWaveDisplay() {
    const waveNumber = document.getElementById('waveNumber');
    if (waveNumber) {
        waveNumber.textContent = GameState.waveNumber;
    }
}

// 更新冷却时间显示
function updateCooldowns() {
    const now = Date.now();
    document.querySelectorAll('.plant-card').forEach(card => {
        const plantType = card.dataset.plant;
        const cooldownTimer = GameState.cooldownTimers[plantType];
        const overlay = card.querySelector('.cooldown-overlay');
        
        if (cooldownTimer && now < cooldownTimer) {
            const remaining = Math.ceil((cooldownTimer - now) / 1000);
            if (overlay) {
                overlay.style.display = 'block';
                overlay.textContent = remaining + 's';
            }
        } else if (overlay) {
            overlay.style.display = 'none';
        }
    });
}

// 显示游戏结束界面
function showGameOver() {
    document.getElementById('gameOverScreen').classList.remove('hidden');
    
    // 显示游戏统计信息
    const statsElement = document.getElementById('gameOverStats');
    if (statsElement) {
        statsElement.textContent = `你坚持到了第 ${GameState.waveNumber} 波`;
    }
    
    GameState.isRunning = false;
}

// 显示胜利界面
function showWinScreen() {
    document.getElementById('winScreen').classList.remove('hidden');
    
    // 显示胜利统计信息
    const statsElement = document.getElementById('winStats');
    if (statsElement) {
        statsElement.textContent = `你成功守住了花园! 用完了 ${GameState.waveNumber} 波`;
    }
    
    GameState.isRunning = false;
}

// 重启游戏
function restartGame() {
    document.getElementById('gameOverScreen').classList.add('hidden');
    document.getElementById('winScreen').classList.add('hidden');
    
    // 重置游戏状态
    GameState.sun = GAME_CONFIG.INITIAL_SUN;
    GameState.selectedPlant = null;
    GameState.plants = [];
    GameState.zombies = [];
    GameState.projectiles = [];
    GameState.fallingSuns = [];
    GameState.waveNumber = 0;
    GameState.zombiesSpawned = 0;
    GameState.spawnTimer = 0;
    GameState.waveDelay = GAME_CONFIG.WAVE_DELAY;
    GameState.isWaveActive = false;
    GameState.cooldownTimers = {};
    
    // 重置UI
    document.querySelectorAll('.plant-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    updateSunDisplay();
    updateWaveDisplay();
}

// 启动游戏
function startGame() {
    GameState.isRunning = true;
    GameState.waveNumber = 0;
    GameState.zombiesSpawned = 0;
    GameState.spawnTimer = 0;
    GameState.waveDelay = GAME_CONFIG.WAVE_DELAY;
    GameState.isWaveActive = false;
}

// 重置游戏时间追踪器
function resetGameTime() {
    GameState.lastTimestamp = 0;
    GameState.deltaTime = 0;
}
