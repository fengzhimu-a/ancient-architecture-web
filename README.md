# 华夏古建志（Vue 3 + Django 5 + MySQL 8）

中国古建筑通识文化网站框架：前端采用 **Vue 3 + Vite + Vue Router + Three.js**，后端采用 **Python Django 5 + MySQL 8（PyMySQL）**，自带中文后台管理系统。

## 目录结构

```text
C:\web期末任务\
├── public/data/                      # 离线中国省级 GeoJSON 数据
├── src/
│   ├── api/buildingApi.js            # 前端接口层（对接 Django /api/，未启动后端时自动降级本地）
│   ├── components/
│   │   ├── layout/                   # 顶栏与页脚
│   │   ├── home/                     # 首屏轮播、卷轴装饰、章节导览条、2.5D 地图、全景图文轮播
│   │   └── building/                 # 详情页参数卡、历史时间轴、观感笔记留言板
│   ├── data/                         # 轮播文案、营造常识与本地兜底建筑数据
│   ├── utils/createChinaMapScene.js  # 2.5D Three.js 中国地形引擎
│   └── views/                        # 首页 / 建筑详览页 / 营造常识页 / 关于本站
└── backend/                          # Django 5 + MySQL 8 后端工程
    ├── .env                          # MySQL 数据库连接密码配置（勿提交到公网仓库）
    ├── init_mysql.sql                # 创建 ancient_architecture 数据库的 SQL
    ├── requirements.txt              # Django, PyMySQL, cryptography, python-dotenv
    ├── manage.py
    ├── config/                       # Django 全局配置与路由
    └── heritage/                     # 古建筑模型、中文后台、JSON API 与种子导入命令
```

## 首次对接本机 MySQL 8 步骤

1. **创建数据库**：在 MySQL / Navicat / MySQL Workbench 中执行 `backend/init_mysql.sql`：
   ```sql
   CREATE DATABASE IF NOT EXISTS ancient_architecture
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_unicode_ci;
   ```
2. **填写 MySQL 密码**：打开 `backend/.env`，把 `DB_PASSWORD` 改为你本机 MySQL `root` 的真实密码。
3. **建表并导入初始古建筑数据**：
   ```powershell
   cd C:\web期末任务\backend
   .\.venv\Scripts\python.exe manage.py migrate
   .\.venv\Scripts\python.exe manage.py seed_buildings
   .\.venv\Scripts\python.exe manage.py createsuperuser
   ```
4. **同时启动前后端**：
   - 终端 1（启动 Django 后端 `http://127.0.0.1:8000`）：
     ```powershell
     cd C:\web期末任务\backend
     .\.venv\Scripts\python.exe manage.py runserver
     ```
   - 终端 2（启动 Vue 前端 `http://localhost:5173`）：
     ```powershell
     cd C:\web期末任务
     npm run dev
     ```
5. **访问管理后台**：打开 `http://127.0.0.1:8000/admin/`，用刚创建的管理员账号登录，即可直接在网页中新增/编辑古建筑档案、查看与管理访客笔记。
