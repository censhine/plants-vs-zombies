/**
 * 游戏常量配置
 * 包含画布尺寸、网格设置等固定不变的数值
 */

// 画布尺寸
const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 600;

// UI配置 - 顶部栏高度（包含植物卡片和状态信息）
const TOP_BAR_HEIGHT = 85;

// 网格配置 - 最大化利用画布空间
const GRID_ROWS = 5;
const GRID_COLS = 9;
const LEFT_MARGIN = 10;
const RIGHT_MARGIN = 10;
const BOTTOM_MARGIN = 10;
const CELL_WIDTH = (CANVAS_WIDTH - LEFT_MARGIN - RIGHT_MARGIN) / GRID_COLS;
const CELL_HEIGHT = (CANVAS_HEIGHT - TOP_BAR_HEIGHT - BOTTOM_MARGIN) / GRID_ROWS;

// 草坪区域 - 延伸到画布边缘
const LAWN_START_X = LEFT_MARGIN;
const LAWN_START_Y = TOP_BAR_HEIGHT;

// 植物类型枚举
const PLANT_TYPES = {
    SUNFLOWER: 'sunflower',
    PEASHOOTER: 'peashooter',
    WALLNUT: 'wallnut',
    SNOWPEA: 'snowpea'
};

// 僵尸类型枚举
const ZOMBIE_TYPES = {
    BASIC: 'basicZombie',
    FAST: 'fastZombie',
    CONE: 'coneZombie'
};

// 游戏配置
const GAME_CONFIG = {
    INITIAL_SUN: 150,
    TOTAL_WAVES: 10,
    WAVE_DELAY: 5000,
    NATURAL_SUN_INTERVAL: 7000, // 自然阳光生成间隔（毫秒）
    TOTAL_ZOMBIES_PER_WAY: 100, // 用于标记波次完成
    MIN_CELL_X: LAWN_START_X,
    MAX_CELL_X: LAWN_START_X + GRID_COLS * CELL_WIDTH,
    MIN_CELL_Y: LAWN_START_Y,
    MAX_CELL_Y: LAWN_START_Y + GRID_ROWS * CELL_HEIGHT,
    // 草坪实际尺寸（用于计算）
    LAWN_WIDTH: GRID_COLS * CELL_WIDTH,
    LAWN_HEIGHT: GRID_ROWS * CELL_HEIGHT
};

// 兼容旧代码
const CONSTANTS = {
    CANVAS_WIDTH: CANVAS_WIDTH,
    CANVAS_HEIGHT: CANVAS_HEIGHT,
    TOP_BAR_HEIGHT: TOP_BAR_HEIGHT,
    GRID_ROWS: GRID_ROWS,
    GRID_COLS: GRID_COLS,
    CELL_WIDTH: CELL_WIDTH,
    CELL_HEIGHT: CELL_HEIGHT,
    LAWN_START_X: LAWN_START_X,
    LAWN_START_Y: LAWN_START_Y,
    LEFT_MARGIN: LEFT_MARGIN,
    RIGHT_MARGIN: RIGHT_MARGIN,
    BOTTOM_MARGIN: BOTTOM_MARGIN
};
