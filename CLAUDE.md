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
2. **数据丰富化**: 产品从600条扩展到6000+条
3. **地图全国化**: 物流工具支持全国地图 + 区域选择器
4. **功能不受影响**: 原有功能、固定数据全部保留

### 改动范围

| 模块 | 文件 | 改动内容 |
|------|------|----------|
| 数据库 | `database/schema.sql` | products表 `origin` 默认值改为空 |
| 数据生成 | `backend/init_data.py` | 重构产品生成逻辑，扩展到6000+ |
| 路线规划 | `public/tools/route-planning/` | 地图中心点动态化 + 区域选择器 |
| 冷链运输 | `public/tools/cold-chain-multimodal/` | 添加区域快速定位选择器 |

### 数据扩充策略（混合方案）

**五大一级类目配置**：
```python
CATEGORY_CONFIG = {
    "海鲜水产": { target: 1200, seeds: [...], price_range: (30, 300) },
    "水果": { target: 1400, seeds: [...], price_range: (5, 100) },
    "蔬菜": { target: 1500, seeds: [...], price_range: (3, 50) },
    "茶叶": { target: 800, seeds: [...], price_range: (50, 500) },
    "其他农产品": { target: 1100, seeds: [...], price_range: (10, 200) }
}
```

**全国产地列表**：
```python
NATIONAL_ORIGINS = [
    # 华东
    "山东省威海市", "浙江省舟山市", "江苏省南通市", "福建省福州市",
    # 华南
    "广东省湛江市", "广西北海市", "海南省海口市",
    # 华北
    "河北省秦皇岛市", "天津市滨海新区",
    # 东北
    "辽宁省大连市", "吉林省延边州",
    # 西南/西北/华中 ...
]
```

### 地图改造方案

**路线规划工具**（`public/tools/route-planning/`）：
```javascript
// 区域配置
const REGIONS = {
    fujian: { center: [24.51, 117.65], zoom: 12, name: "福建漳州" },
    beijing: { center: [39.9, 116.4], zoom: 11, name: "北京" },
    shanghai: { center: [31.23, 121.47], zoom: 11, name: "上海" },
    nationwide: { center: [35, 105], zoom: 5, name: "全国" }
};

// 区域切换
function switchRegion(regionKey) {
    const cfg = REGIONS[regionKey];
    map.setView(cfg.center, cfg.zoom);
    loadRegionData(regionKey);
}
```

**冷链多式联运工具**（`public/tools/cold-chain-multimodal/`）：
- 已支持全国地图，添加省份快捷定位按钮

---

## [警告] 固定数据 - 不可修改

以下数据是老师出题的依据，**原封不动保留**：

| 数据源 | 条目数 | 说明 |
|--------|--------|------|
| 供应商 | 15 | 项目三固定数据，`backend/init_data.py:SUPPLIERS` |
| 客户分布 | 20 | 项目五固定数据，`backend/init_data.py:CUSTOMERS` |
| 禁行区域 | 4 | 项目五固定数据 |
| 拥堵路段 | 10 | 项目五固定数据 |
| 产品预测 | 10 | 项目二固定数据 |
| 物料BOM | 20 | 项目二固定数据 |

**扩展原则**：只新增数据，不删除、不修改、不重排现有固定数据。

---

## 数据库表结构速查

### 基础表
- `products` - 产品（目标6000+条）
- `suppliers` - 供应商（15条固定 + 新增全国案例）
- `customers` - 客户（20条固定 + 新增全国案例）
- `warehouses` - 仓库/分仓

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
