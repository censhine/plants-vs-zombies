/**
 * 工具模块（已重构）
 * 此文件现在主要作为其他模块的兼容入口
 * 
 * 原有的代码已经拆分到以下文件中：
 * - constants.js: 游戏常量
 * - data/plantData.js: 植物数据
 * - data/zombieData.js: 僵尸数据  
 * - utils/helpers.js: 工具函数
 * - game/state.js: 游戏状态
 * - game/core.js: 游戏核心逻辑
 */

// 兼容性保留：如果其他文件引用了 CONSTANTS，可以通过此文件访问
// 新的代码应该直接从 constants.js 导入
