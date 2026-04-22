# 植物大战僵尸 (Plants vs Zombies)

一个基于 HTML5、CSS3 和 JavaScript 开发的植物大战僵尸 H5 游戏。

## 项目结构

```
plants-vs-zombies/
├── index.html          # 主页面
├── css/
│   ├── game.css       # 游戏样式
│   ├── components.css # 组件样式
│   └── ui.css         # UI 样式
└── js/
    ├── constants.js   # 常量定义
    ├── utils.js       # 工具函数
    ├── data/
    │   ├── plantData.js    # 植物数据
    │   └── zombieData.js   # 僵尸数据
    ├── entities/
    │   ├── fallingSun.js      # 阳光实体
    │   └── projectile.js      # 投射物实体
    ├── game/
    │   ├── core.js       # 游戏核心逻辑
    │   └── state.js      # 游戏状态管理
    ├── plants/
    │   ├── peashooter.js # 豌豆射手
    │   ├── sunflower.js  # 向日葵
    │   ├── snowpea.js    # 寒冰射手
    │   └── wallnut.js    # 坚果墙
    └── zomies/
        ├── basicZombie.js      # 普通僵尸
        ├── fastZombie.js       # 快跑僵尸
        └── coneZombie.js       # 路障僵尸
```

## 功能特性

- 🌻 多种植物角色：豌豆射手、向日葵、寒冰射手、坚果墙
- 🧟 多种僵尸敌人：普通僵尸、快跑僵尸、路障僵尸
- 🎮 完整的游戏循环和状态管理
- 🎨 精美的游戏画面和 UI 设计

## 技术栈

- HTML5
- CSS3
- Vanilla JavaScript

## 如何运行

1. 直接在浏览器中打开 `index.html` 文件
2. 或者使用本地服务器运行：
   ```bash
   python3 -m http.server 8080
   ```
   然后访问 `http://localhost:8080`

## 许可证

MIT License
