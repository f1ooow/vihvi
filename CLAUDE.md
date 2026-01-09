# 智慧物流与供应链仿真平台 - Claude配置

## [最高优先级] 任何任务开始前，必须先完整阅读本文档

---

## 项目概述

整合七个项目的仿真工具为统一的本地桌面软件（Electron + Vue3 + SQLite）。

**技术栈**: Electron + Vue3 + Vite + Element Plus + ECharts + Leaflet + Python FastAPI + SQLite

**目录结构**:
```
platform/
├── CLAUDE.md           <- 本文件
├── docs/DEVELOPMENT.md <- 详细开发文档
├── src/                <- Vue前端
├── backend/            <- FastAPI后端
├── database/           <- SQLite数据库
├── electron/           <- Electron配置
└── public/tools/       <- 独立工具（地图等）
```

---

## [当前任务] 去区域化改动 (2026-01)

### 改动目标

1. **去区域性特征**: 移除"漳州"地区硬编码，改为全国范围
2. **数据丰富化**: 产品使用800条真实农副产品数据
3. **客户全国化**: 客户从20家扩展到106家（覆盖全国主要城市）
4. **功能不受影响**: 原有功能、固定数据全部保留

### 改动范围

| 模块 | 文件 | 改动内容 | 状态 |
|------|------|----------|------|
| 数据库 | `database/schema.sql` | products表 `origin` 默认值改为NULL | done |
| 产品数据 | `backend/product_data_realistic.py` | 800条真实农副产品数据 | done |
| 客户数据 | `backend/init_data.py` | 扩展到106家客户（20漳州+86全国） | done |
| 供应商数据 | `backend/init_data.py` | 扩展到36家供应商（15漳州+21全国） | done |
| 仓库配置 | `backend/init_data.py` | 新增15个全国分仓 | done |
| 配送生成 | `backend/init_data.py` | 智能仓库匹配+数据交替排序 | done |
| 后端API | `backend/api/deliveries.py` | 新增region筛选参数 | done |
| 前端筛选 | `src/views/DataCenter/DeliveryData.vue` | 新增地区筛选器 | done |
| 路线规划 | `public/tools/route-planning/` | 多城市切换 + 10城市数据扩充 + 离线瓦片 | 部分完成 |
| 路线规划-拥堵区坐标 | `public/tools/route-planning/data-*.js` | 为拥堵区/限行区添加geoCoordinates | pending |
| 路线规划UI | `public/tools/route-planning/` | 城市选择器下拉菜单 | done |
| 冷链运输 | `public/tools/cold-chain-multimodal/` | 添加区域快速定位选择器 | done |

### 数据统计

| 数据类型 | 数量 | 说明 |
|----------|------|------|
| 产品 | 800 | 真实农副产品名称 |
| 客户 | 106 | 20漳州固定 + 86全国新增 |
| 供应商 | 36 | 15漳州固定 + 21全国新增 |
| 仓库 | 15 | 3漳州 + 12全国分仓 |
| 配送记录 | 500 | 交替排序，全国/漳州约4:6 |

### 全国客户覆盖城市

上海6、北京6、广州5、深圳5、杭州5、南京4、成都5、武汉5、西安4、重庆5、青岛4、大连4、苏州4、宁波4、无锡3、厦门4、福州4、长沙3、郑州3、东莞3

### 地图改造方案（已实施）

**瓦片源切换**（2026-01-08）：
- **原方案**：OSM（OpenStreetMap）瓦片，因批量下载违反使用政策被封锁
- **新方案**：高德地图瓦片（中文，离线存储）
- **瓦片URL**：`https://webrd01.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}`
- **坐标系统**：Web Mercator (EPSG:3857)，与 Leaflet 完全兼容
- **缩放范围**：zoom 3-11
- **共享存储**：两个工具共用同一份离线瓦片（`cold-chain-multimodal/tiles`）
- **路线规划**符号链接到冷链工具的 tiles 目录

**路线规划工具**（`public/tools/route-planning/`）：
- 城市切换下拉选择器：支持10个城市快速定位
- 多城市数据架构：
  - `data.js` - 漳州数据（depot + 20客户 + 10拥堵区 + 4限行区 + 距离矩阵）
  - `data-beijing.js` - 北京数据（depot + 12客户 + 5拥堵区 + 2限行区）
  - `data-shanghai.js` - 上海数据（depot + 12客户 + 5拥堵区 + 2限行区）
  - `data-guangzhou.js` - 广州数据（depot + 12客户 + 5拥堵区 + 2限行区）
  - `data-shenzhen.js` - 深圳数据（depot + 12客户 + 5拥堵区 + 2限行区）
  - `data-hangzhou.js` - 杭州数据（depot + 12客户 + 5拥堵区 + 2限行区）
  - `data-chengdu.js` - 成都数据（depot + 12客户 + 5拥堵区 + 2限行区）
  - `data-wuhan.js` - 武汉数据（depot + 12客户 + 5拥堵区 + 2限行区）
  - `data-xian.js` - 西安数据（depot + 12客户 + 5拥堵区 + 2限行区）
  - `data-chongqing.js` - 重庆数据（depot + 12客户 + 5拥堵区 + 2限行区）
- `app.js` 核心方法：
  - `CITY_CONFIGS` 静态配置（10城市中心点、缩放级别、数据源）
  - `backupOriginalData()` 备份漳州原始数据
  - `switchMapRegion()` 运行时切换城市数据（含数据加载失败保护）
  - `loadCityData()` 动态加载指定城市数据到全局变量
- 坐标系统：支持 geoCoordinates（经纬度）和 canvas coordinates 双模式

**离线瓦片下载**：
- 使用高德地图 API（无需 key）
- 下载范围：全国底图（zoom 3-8）+ 10城市区域（zoom 9-11）
- 存储位置：`public/tools/cold-chain-multimodal/tiles/`

**10城市练习数据统计** (2026-01-07更新):

| 城市 | 配送中心 | 客户数 | 拥堵区 | 限行区 | 距离矩阵 | 客户类型 |
|------|----------|--------|--------|--------|----------|----------|
| 福建漳州 | 绿鲜源物流中心 | 20 | 10 | 4 | 21x21 | 原版固定数据 |
| 北京市 | 新发地农产品物流中心 | 20 | 10 | 4 | 21x21 | 超市/酒店/高校/机场 |
| 上海市 | 江杨农产品物流中心 | 20 | 10 | 4 | 21x21 | 超市/酒店/高校/机场 |
| 广州市 | 江南果菜物流中心 | 20 | 10 | 4 | 21x21 | 超市/酒店/高校/机场 |
| 深圳市 | 海吉星农产品物流中心 | 20 | 10 | 4 | 21x21 | 超市/酒店/高校/华为 |
| 杭州市 | 勾庄农产品物流中心 | 20 | 10 | 4 | 21x21 | 超市/酒店/高校/阿里 |
| 成都市 | 白家农产品物流中心 | 20 | 10 | 4 | 21x21 | 超市/酒店/高校/软件园 |
| 武汉市 | 白沙洲农产品物流中心 | 20 | 10 | 4 | 21x21 | 超市/酒店/高校/东风 |
| 西安市 | 欣桥农产品物流中心 | 20 | 10 | 4 | 21x21 | 超市/酒店/高校/比亚迪 |
| 重庆市 | 双福农产品物流中心 | 20 | 10 | 4 | 21x21 | 超市/酒店/高校/长安 |

**[紧急修复] 路线规划工具优化** (2026-01-08 进行中):

### 已完成

1. **离线瓦片**: zoom 3-11 全国底图 + 10城市详图已下载完成
2. **maxZoom 扩展**: 从 10 改为 11（`app.js:98`, `mapManager.js:44`）
3. **热力图渲染恢复**: 恢复原版 SVG divIcon 实现
4. **拥堵区/限行区 region 统一**: 所有城市改为 160x80 像素（与漳州一致）
5. **客户点分散**: 所有城市客户坐标扩展到 x:120-660, y:70-450 范围
6. **默认城市改为广州**: `currentCity = 'guangzhou'`
7. **城市顺序调整**: 漳州移到下拉列表末尾
8. **时段滑动条优化**:
   - 范围扩展到 360-1200（6:00-20:00）
   - 同时监听 input 和 change 事件
   - 滑动条变化时同步更新时段选择框
9. **初始时间改为 8:00**: viewTime 默认 480（早高峰）

### 待完成

1. **时段选择框初始值**: 页面加载时应显示"早高峰"而非"当前时间"
2. **滑动条初始显示**: 应显示"08:00"而非"06:00"
3. **热力图效果验证**: 需测试各城市热力图是否正常显示（大小、位置、颜色）
4. **限行区效果验证**: 确认红色虚线框正常显示
5. **城市切换测试**: 确认所有10个城市数据加载和渲染正常

### 关键文件

| 文件 | 说明 |
|------|------|
| `app.js` | 主逻辑，CITY_DATA_MAP 配置、renderMapMarkers() 渲染 |
| `data.js` | 漳州数据（原版，不改） |
| `data-{city}.js` | 9个城市数据（已修改 region 和 coordinates） |
| `index.html` | 时段滑动条配置 |
| `styles.css` | 热力图样式 `.heatmap-halo-icon` |

### 漳州数据规格（参考标准）

```
客户坐标: x: 120-660, y: 70-450
拥堵区 region: 约 160x80 像素
热力图半径: radiusPixels = max(width, height) / 2 ≈ 80
SVG 大小: 160x160 像素
```

### 代码位置速查

- 热力图渲染: `app.js:656-761` (congestionZones.forEach)
- 限行区渲染: `app.js:764-797` (restrictedZones.forEach)
- 城市切换: `app.js:1705-1768` (switchCity)
- 时段控制: `app.js:234-259` (timeSlider 事件)
- 初始状态: `app.js:171` (viewTime: 480)

**城市选择器实现** (2026-01-07):
- `index.html` 添加城市下拉选择器（header-left 区域）
- `app.js` 添加 `CITY_DATA_MAP` 配置和 `switchCity()` 方法
- `data.js` 变量声明从 `const` 改为 `var` 以支持运行时切换
- 切换城市时自动更新：全局变量、地图视图、区域筛选器、车辆配置

**冷链多式联运工具**（`public/tools/cold-chain-multimodal/`）：
- 添加福建/北京/上海快速定位按钮在 toolbar-right
- `app.js` 新增 `switchToRegion()` 全局函数
- 已支持全国地图，添加省份快捷定位按钮

---

## [警告] 固定数据 - 不可修改

以下数据是老师出题的依据，**原封不动保留**：

| 数据源 | 条目数 | 说明 |
|--------|--------|------|
| 供应商(漳州) | 15 | 项目三固定数据，`backend/init_data.py:SUPPLIERS` 前15条 |
| 客户(漳州) | 20 | 项目五固定数据，`backend/init_data.py:CUSTOMERS` 前20条 |
| 禁行区域 | 4 | 项目五固定数据 |
| 拥堵路段 | 10 | 项目五固定数据 |
| 产品预测 | 10 | 项目二固定数据 |
| 物料BOM | 20 | 项目二固定数据 |

**扩展原则**：只新增数据，不删除、不修改、不重排现有固定数据。

---

## 数据库表结构速查

### 基础表
- `products` - 产品（800条真实数据）
- `suppliers` - 供应商（15条漳州固定 + 21条全国新增）
- `customers` - 客户（20条漳州固定 + 86条全国新增）
- `warehouses` - 仓库/分仓（3漳州 + 12全国）

### 业务表
- `sales_orders` / `sales_order_items` - 销售订单
- `purchase_orders` / `purchase_order_items` - 采购订单
- `inventory` - 库存台账
- `expenses` - 费用明细
- `deliveries` - 物流配送

### 项目专用表
- `transport_modes` - 运输方式(项目5)
- `materials` - 物料BOM(项目2)
- `product_forecasts` - 产品预测(项目2)

详细结构见: `database/schema.sql`

---

## 开发注意事项

### 开发流程规则

1. **任务完成后必须更新 CLAUDE.md** - 每完成一项改动，立即更新「改动范围」表格状态和「已完成改动记录」
2. **先读后改** - 修改任何文件前必须先 Read 获取完整内容

### 代码规范

1. **表格列宽**: `el-table-column` 必须用 `min-width` 而非 `width`
2. **图标使用**: 禁止文本占位符（`[OK]`等），必须用 Element Plus 图标组件
3. **数据API**: 所有API遵循RESTful，基础路径 `/api/v1/`

### 随机数据可复现

```python
# 必须固定随机种子
random.seed(42)
products = generate_products()
```

### 性能注意

- 6000+产品数据需分页加载
- 地图图层按需渲染，避免一次性加载全部标记

---

## 常见命令

```bash
# 开发模式 - 前端
npm run dev

# 开发模式 - 后端
cd backend && source venv/bin/activate && python main.py

# 重置数据库（慎用）
cd backend && python -c "from database import reset_db; reset_db()"

# 构建
npm run build

# Electron打包
npm run electron:build
```

---

## 视觉风格

- 主色: `#1890ff`
- 成功: `#52c41a`
- 警告: `#faad14`
- 错误: `#ff4d4f`
- 字体: `PingFang SC, Microsoft YaHei, sans-serif`
