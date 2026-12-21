# 华夏古建志（Vue 3 + Django 5 + MySQL 8）

中国古建筑通识文化交互网站：前端采用 **Vue 3 + Vite 6 + Vue Router 4 + Three.js**，后端采用 **Python Django 5 + MySQL 8（PyMySQL）**，自带中文后台管理系统与离线兜底机制。

## 核心亮点与功能

- **首页策展式展陈**：
  - **首屏高清实景轮播** + **卷首人文序言与「中国古建筑四重气韵」导读**
  - **2.5D Three.js 山河营造舆图**：34 省古玉浮雕轮廓、34 省古风省名标注与显隐开关、6 座「一建一貌」3D 微缩地标及双色徽章名牌，悬停浮起联动，点击直达建筑详览页
  - **三联全景图文联动轮播**：左右双向景深滑切与键盘方向键切换
  - **交互式《营造法式》营造白描图谱**：重檐庑殿四重木构立面交互解剖 + 古建五式屋顶礼制谱系矩阵
  - **木构工坊三关互动小游戏**：燕尾榫合契 → 梁柱穿插落销（零铁钉）→ 筑造五铺作斗拱并启动 7 级地震抗震试炼（含 Web Audio 木槌轻音效）
  - **典籍与诗文回响** + **「九州寻迹实况」**：实时对接 MySQL 展示全站古建/印章/收藏/札记统计、六枚朱砂印谱入口、首页快捷留痕与古建探访热度榜
- **古建筑详览页**：
  - **全屏无界高清实景细部导览**：3K/4K 实景摄影 + 24 处校准结构热点 + Hi-DPI 无损缩放平移漫游与全屏灯箱
  - **建筑核心参数、营造特色与历史沿革时间轴**
  - **「一建一题」通识问答与朱砂集章打卡**：答对触发朱砂盖章动画并实时写入 MySQL `stamps` 表，与顶栏「印谱 X/6」及全局游学印谱卷轴弹窗实时同步
  - **观感札记留言板与典藏收藏**：实时持久化至 MySQL `comments` / `favorites` 表

## 目录结构

```text
ancient-architecture-web/
├── public/
│   ├── data/                         # 离线中国省级 GeoJSON 数据（35 要素）
│   └── images/                       # 6 座代表古建 3K/4K 实景高清摄影图
├── src/
│   ├── api/buildingApi.js            # 前端接口层（对接 /api/，后端未启动时自动降级本地缓存）
│   ├── composables/useStamps.js      # 全局共享的朱砂集章响应式状态
│   ├── components/
│   │   ├── layout/                   # 顶部导航栏（含印谱入口）与页脚
│   │   ├── home/                     # 首屏轮播、人文序言、2.5D 舆图、全景轮播、白描图谱、木构小游戏、典籍回响、实时印谱实况
│   │   └── building/                 # 高清实景热点导览、参数卡、时间轴、一建一题与朱砂印章、全局印谱弹窗、留言板
│   ├── data/                         # 古建档案、热点坐标、通识题库、白描图谱与木构小游戏配置
│   ├── utils/                        # Three.js 地图引擎、3D 微缩地标工厂与 Web Audio 木声合成器
│   └── views/                        # 首页 / 建筑详览页 / 营造常识页 / 关于本站
└── backend/                          # Django 5 + MySQL 8 后端工程
    ├── .env.example                  # 环境变量模板（复制为 .env 填写本机 MySQL 密码，勿提交 .env）
    ├── init_mysql.sql                # 创建 ancient_architecture 数据库的 SQL
    ├── requirements.txt              # Django, PyMySQL, cryptography, python-dotenv
    ├── manage.py
    ├── config/                       # Django 全局配置与路由
    └── heritage/                     # Building / Comment / Favorite / StampRecord 模型、JSON API、中文后台与种子脚本
```

## 快速启动指南

### 方式一：完整运行（Vue 前端 + Django + MySQL 8）

1. **安装前端依赖**：
   ```powershell
   npm install
   ```
2. **创建 MySQL 数据库**：在 DBeaver / MySQL 命令行执行 `backend/init_mysql.sql`：
   ```sql
   CREATE DATABASE IF NOT EXISTS ancient_architecture
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_unicode_ci;
   ```
3. **配置后端环境与数据库连接**：
   - 将 `backend/.env.example` 复制一份命名为 `backend/.env`，填写你本机 MySQL 的账号密码。
   - 在 `backend` 目录下创建虚拟环境并安装依赖：
     ```powershell
     cd backend
     python -m venv .venv
     .\.venv\Scripts\pip.exe install -r requirements.txt
     ```
4. **初始化数据表与 6 座古建基础数据**：
   ```powershell
   .\.venv\Scripts\python.exe manage.py migrate
   .\.venv\Scripts\python.exe manage.py seed_buildings
   # 可选：创建后台管理员账号（访问 http://127.0.0.1:8000/admin/）
   .\.venv\Scripts\python.exe manage.py createsuperuser
   ```
5. **同时启动前后端**：
   - 终端 1（启动 Django 后端 `http://127.0.0.1:8000`）：
     ```powershell
     cd backend
     .\.venv\Scripts\python.exe manage.py runserver
     ```
   - 终端 2（启动 Vue 前端 `http://localhost:5173`）：
     ```powershell
     npm run dev
     ```

### 方式二：仅预览前端（无需安装 Python 与 MySQL）

直接运行 `npm install` 后执行 `npm run dev` 即可完整游览全部页面、交互地图、高清热点与木构小游戏，留言、收藏与朱砂集章会自动降级保存在本地浏览器缓存中。

### 生产打包与内网穿透预览

```powershell
npm run build
npm run preview
```
`vite.config.js` 已同时为开发与预览模式配置好 `/api` 后端代理与 `allowedHosts: true`，可直接配合 cpolar / Cloudflare Tunnel 等穿透工具分享访问。
