/**
 * 僵尸数据配置
 * 包含所有僵尸的属性定义
 */

const ZOMBIE_DATA = {
    basicZombie: {
        health: 150,
        speed: 0.5,
        damage: 20,
        eatInterval: 1000,
        color: '#556B2F'
    },
    fastZombie: {
        health: 100,
        speed: 1.0,
        damage: 20,
        eatInterval: 1000,
        color: '#6B8E23'
    },
    coneZombie: {
        health: 300,
        speed: 0.4,
        damage: 20,
        eatInterval: 1000,
        color: '#8B7355',
        coneHealth: 150
    }
};
