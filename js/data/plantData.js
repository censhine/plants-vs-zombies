/**
 * 植物数据配置
 * 包含所有植物的属性定义
 */

const PLANT_DATA = {
    sunflower: {
        cost: 50,
        health: 100,
        cooldown: 5000,
        color: '#FFD700',
        produceSun: true,
        sunInterval: 8000
    },
    peashooter: {
        cost: 100,
        health: 150,
        cooldown: 5000,
        color: '#4CAF50',
        shootProjectile: true,
        damage: 20,
        shootInterval: 1500,
        projectileSpeed: 5,
        projectileColor: '#8BC34A'
    },
    wallnut: {
        cost: 50,
        health: 800,
        cooldown: 15000,
        color: '#8B4513'
    },
    snowpea: {
        cost: 175,
        health: 150,
        cooldown: 5000,
        color: '#2196F3',
        shootProjectile: true,
        damage: 20,
        shootInterval: 1500,
        projectileSpeed: 5,
        projectileColor: '#B3E5FC',
        slowEffect: true
    }
};
