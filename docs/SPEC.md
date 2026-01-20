# 智慧物流与供应链仿真平台 - 设计文档

> 最后更新：2026-01-16

## 项目概述

整合七个职业教育项目的仿真工具为统一的本地桌面软件，支持物流全流程演示和教学仿真。

## 技术栈

| 层级 | 技术 | 版本 | 说明 |
|------|------|------|------|
| 前端框架 | Vue.js | 3.4+ | 响应式 UI |
| 路由 | Vue Router | 4.2+ | Hash 模式 |
| 状态管理 | Pinia | 2.1+ | 全局状态 |
| UI 组件 | Element Plus | 2.4+ | 企业级组件库 |
| 图表 | ECharts | 5.4+ | 数据可视化 |
| 地图 | Leaflet | 1.9+ | 离线地图可视化 |
| HTTP | Axios | 1.6+ | API 请求 |
| 样式 | TailwindCSS | 3.4+ | 原子化 CSS |
| 构建工具 | Vite | 5.0+ | 快速构建 |
| 后端框架 | FastAPI | 0.109+ | Python API |
| 数据库 | SQLite | - | 本地存储 |
| 桌面框架 | Electron | 28+ | 跨平台桌面应用 |

## 项目结构

```
zhangzhou-logistics/
├── src/                         # Vue 前端源码
│   ├── main.js                  # 入口文件
│   ├── App.vue                  # 根组件
│   ├── router/index.js          # 路由配置 (30+ 路由)
│   ├── stores/system.js         # Pinia 状态
│   ├── api/                     # API 封装
│   └── views/                   # 页面组件 (34个)
│       ├── DataCenter/          # 数据中心 (5)
│       ├── Supplier/            # 供应商管理 (12)
│       ├── Warehouse/           # 仓储管理 (5)
│       ├── Production/          # 生产计划 (4)
│       ├── Delivery/            # 配送管理 (3)
│       ├── Logistics/           # 物流运输 (2)
│       ├── Performance/         # 绩效管理 (2)
│       └── Sandbox/             # 沙盘模拟 (1)
│
├── backend/                     # Python FastAPI 后端
│   ├── main.py                  # 入口
│   ├── database.py              # 数据库操作
│   ├── init_data.py             # 初始化数据
│   ├── product_data_realistic.py # 800条农副产品
│   └── api/                     # API 路由 (11个模块)
│
├── electron/                    # Electron 桌面应用
│   ├── main.js                  # 主进程
│   └── preload.js               # 预加载脚本
│
├── database/                    # SQLite 数据库
│   ├── schema.sql               # 表结构定义
│   └── logistics.db             # 主数据库
│
└── public/tools/                # 独立仿真工具
    ├── cold-chain-multimodal/   # 冷链多式联运
    └── route-planning/          # 路线规划 (10城市)
```

## 核心功能模块

### 1. 数据中心

| 页面 | 功能 |
|------|------|
| SalesData | 销售数据管理 |
| PurchaseData | 采购数据管理 |
| InventoryData | 库存数据管理 |
| DeliveryData | 配送数据管理（支持地区筛选） |
| ExpenseData | 费用数据管理 |

### 2. 供应商管理（12个页面）

完整的供应商全生命周期管理：准入审核 → RFI → 评级 → AVL → 采购执行 → 合同 → 跟踪 → 三单匹配 → 绩效 → 配额 → 责任 → 索赔

### 3. 仓储管理

布局规划 → 设备管理 → 入库 → 在库 → 出库

### 4. 独立地图工具

#### 冷链多式联运 (`public/tools/cold-chain-multimodal/`)
- Leaflet 地图可视化
- 高德离线瓦片 (zoom 3-11)
- 全国快速定位按钮
- 多式联运路径规划

#### 路线规划 (`public/tools/route-planning/`)
- 10城市数据支持
- 城市切换下拉选择器
- 拥堵区/限行区热力图
- 时段滑动条控制

## 数据模型

### 核心实体

```
products (800条)
├── code, name, category_l1/l2/l3
├── unit, price, cost, shelf_life
└── storage_temp, origin, description

customers (106条: 20漳州固定 + 86全国)
├── code, name, type, region, address
└── contact, phone, coordinates

suppliers (36条: 15漳州固定 + 21全国)
├── code, name, type, region, address
└── contact, phone, rating

warehouses (15个: 3漳州 + 12全国分仓)
├── code, name, type, region, address
└── area, capacity
```

### 业务实体

```
sales_orders / sales_order_items
purchase_orders / purchase_order_items
inventory
deliveries
expenses
```

## API 设计

基础路径: `/api/v1/`

| 模块 | 端点 | 说明 |
|------|------|------|
| products | `/products` | 产品 CRUD |
| customers | `/customers` | 客户 CRUD |
| suppliers | `/suppliers` | 供应商 CRUD |
| sales | `/sales` | 销售订单 |
| purchases | `/purchases` | 采购订单 |
| inventory | `/inventory` | 库存管理 |
| deliveries | `/deliveries?region=` | 配送（支持地区筛选） |
| expenses | `/expenses` | 费用管理 |
| kpi | `/kpi` | 绩效指标 |
| system | `/system` | 系统设置 |

## 离线地图架构

```
public/tools/cold-chain-multimodal/tiles/
├── 3/                  # 全国概览
├── 4-8/                # 全国底图
└── 9-11/               # 10城市详图
    ├── 北京、上海、广州、深圳、杭州
    └── 成都、武汉、西安、重庆、漳州

瓦片源: 高德地图 (webrd01.is.autonavi.com)
坐标系: Web Mercator (EPSG:3857)
格式: PNG 256x256
```

## 部署架构

```
┌─────────────────────────────────────┐
│           Electron Shell            │
├─────────────────────────────────────┤
│  Vue3 SPA (Vite Build)              │
│  ├── Element Plus UI                │
│  ├── ECharts 图表                   │
│  └── Leaflet 地图                   │
├─────────────────────────────────────┤
│  FastAPI Backend (Uvicorn)          │
│  └── RESTful API                    │
├─────────────────────────────────────┤
│  SQLite Database                    │
│  └── better-sqlite3                 │
└─────────────────────────────────────┘
```

## 固定数据约束

以下数据为教学出题依据，**禁止修改**：

| 数据 | 数量 | 位置 |
|------|------|------|
| 供应商(漳州) | 15 | `init_data.py:SUPPLIERS` 前15条 |
| 客户(漳州) | 20 | `init_data.py:CUSTOMERS` 前20条 |
| 禁行区域 | 4 | `route-planning/data.js` |
| 拥堵路段 | 10 | `route-planning/data.js` |
| 产品预测 | 10 | `init_data.py:PRODUCT_FORECASTS_BASE` |
| 物料BOM | 20 | `init_data.py:MATERIALS` |

---

## 数据导入导出功能（v1.1）

> 需求来源：甲方需要老师能够自定义练习数据
> 设计原则：老师只接触 Excel，软件自动完成 Excel ↔ SQLite 转换
> 范围限制：仅限 SQLite 业务数据，不含独立地图工具数据

### 功能概述

```
老师工作流：
  导出 → 得到 Excel → 用 WPS/Office 编辑 → 导入 → 数据生效

软件内部：
  SQLite → 自动转 Excel → 老师编辑 → 校验 → 自动写回 SQLite
```

### 导出数据范围

共 14 张业务表，分为 3 类：

| 分类 | 表名 | Sheet 中文名 | 说明 |
|------|------|-------------|------|
| **基础数据** | products | 产品数据 | 800 条农副产品 |
| | suppliers | 供应商数据 | 36 条（15漳州+21全国） |
| | customers | 客户数据 | 106 条（20漳州+86全国） |
| | warehouses | 仓库数据 | 15 个分仓 |
| **业务数据** | sales_orders | 销售订单 | 订单主表 |
| | sales_order_items | 销售订单明细 | 订单行项 |
| | purchase_orders | 采购订单 | 采购主表 |
| | purchase_order_items | 采购订单明细 | 采购行项 |
| | inventory | 库存台账 | 库存记录 |
| | deliveries | 配送记录 | 500 条配送 |
| | expenses | 费用明细 | 成本记录 |
| **项目专用** | materials | 物料BOM | 项目二，20条 |
| | product_forecasts | 产品预测 | 项目二，10条 |
| | transport_modes | 运输方式 | 项目五 |

### Excel 模板设计

**文件命名**：`教学数据_YYYYMMDD_HHmmss.xlsx`

**Sheet 结构**（按上表顺序排列）：

每个 Sheet 的表头使用**中文列名**，并在第一行添加隐藏的英文字段名用于导入映射。

示例 - 产品数据 Sheet：

| 产品编号 | 产品名称 | 一级分类 | 二级分类 | 三级分类 | 单位 | 售价 | 成本 | 保质期(天) | 存储温度 | 产地 |
|---------|---------|---------|---------|---------|-----|------|------|-----------|---------|-----|
| PRD001 | 红富士苹果 | 水果 | 仁果类 | 苹果 | 斤 | 8.5 | 5.0 | 30 | 0-4℃ | 山东烟台 |

### API 设计

基于现有 `backend/api/system.py` 扩展：

```python
# 现有 API（需完善）
GET  /api/v1/system/export          # 导出全量数据为 Excel
POST /api/v1/system/import          # 导入 Excel 覆盖数据
POST /api/v1/system/reset           # 重置为初始数据
GET  /api/v1/system/stats           # 获取各表数据统计

# 新增 API
GET  /api/v1/system/template        # 下载空白数据模板
POST /api/v1/system/validate        # 导入前校验（不执行导入）
GET  /api/v1/system/backup          # 手动备份当前数据
GET  /api/v1/system/backups         # 获取备份列表
POST /api/v1/system/restore/{id}    # 从指定备份恢复
```

### 导入校验规则

| 校验项 | 规则 | 错误提示 |
|--------|------|---------|
| Sheet 存在 | 必须包含至少 1 个有效 Sheet | "文件中没有可识别的数据表" |
| 表头匹配 | 列名必须与模板一致 | "'产品数据' 缺少必填列：产品编号" |
| 数据类型 | 数字/日期/文本类型校验 | "'售价' 列第 15 行不是有效数字" |
| 必填字段 | 主键、名称等必填 | "'产品名称' 列第 23 行为空" |
| 外键引用 | 订单中的客户/产品必须存在 | "'销售订单' 第 5 行引用了不存在的客户 'C999'" |

### UI 设计

**入口位置**：主导航栏 → 系统设置 → 数据管理

```
┌─────────────────────────────────────────────────────────┐
│  数据管理                                                │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │ 数据统计                                          │   │
│  │ 产品: 800  客户: 106  供应商: 36  配送: 500      │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  导出数据                                                │
│  ┌─────────────────────────────────────────────────┐   │
│  │ [下载数据模板]  [导出当前数据]                     │   │
│  └─────────────────────────────────────────────────┘   │
│  说明：导出为 Excel 文件，可用 Office 或 WPS 编辑        │
│                                                         │
│  导入数据                                                │
│  ┌─────────────────────────────────────────────────┐   │
│  │ 将 Excel 文件拖放到此处，或 [点击选择文件]        │   │
│  └─────────────────────────────────────────────────┘   │
│  注意：导入将覆盖现有数据                                │
│                                                         │
│  数据重置                                                │
│  ┌─────────────────────────────────────────────────┐   │
│  │ [恢复出厂数据]                                    │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  备份管理                                                │
│  ┌─────────────────────────────────────────────────┐   │
│  │ [创建备份]  最近备份: 2026-01-16 10:30           │   │
│  │ ────────────────────────────────────────────── │   │
│  │ backup_20260116_103000.xlsx  [恢复] [删除]      │   │
│  │ backup_20260115_142000.xlsx  [恢复] [删除]      │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 导入确认弹窗

```
┌─────────────────────────────────────────────────────────┐
│  导入数据确认                                      [X]  │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  文件: 教学数据_20260116.xlsx                           │
│                                                         │
│  校验结果:                                              │
│  ┌─────────────────────────────────────────────────┐   │
│  │ [OK] 产品数据: 800 条                            │   │
│  │ [OK] 客户数据: 106 条                            │   │
│  │ [OK] 供应商数据: 36 条                           │   │
│  │ [!]  销售订单: 3 条数据格式警告                   │   │
│  │ [--] 物料BOM: 未包含，将保留现有数据              │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  [x] 导入前自动备份当前数据（推荐）                      │
│                                                         │
│  ⚠️  导入将覆盖现有数据，此操作无法撤销                  │
│  [ ] 我已了解风险，确认执行导入                          │
│                                                         │
│              [取消]          [确认导入]                  │
└─────────────────────────────────────────────────────────┘
```

### 开发任务分解

#### Phase 1: 后端 API（优先级 P0）

| 任务 | 文件 | 说明 |
|------|------|------|
| 1.1 完善导出表列表 | `backend/api/system.py` | 确保覆盖全部 14 张表 |
| 1.2 中文列名映射 | `backend/api/system.py` | 导出时转中文表头 |
| 1.3 模板下载 API | `backend/api/system.py` | 生成空白模板 |
| 1.4 导入前校验 API | `backend/api/system.py` | 返回校验结果，不执行 |
| 1.5 带校验的导入 | `backend/api/system.py` | 事务化导入 + 错误报告 |
| 1.6 备份/恢复 API | `backend/api/system.py` | 备份列表、创建、恢复、删除 |

#### Phase 2: 前端页面（优先级 P1）

| 任务 | 文件 | 说明 |
|------|------|------|
| 2.1 数据管理页面 | `src/views/System/DataManagement.vue` | 新建页面 |
| 2.2 路由配置 | `src/router/index.js` | 添加路由 |
| 2.3 导航菜单 | `src/App.vue` | 添加入口 |
| 2.4 导入确认弹窗 | `src/components/ImportConfirmDialog.vue` | 校验结果展示 |
| 2.5 备份列表组件 | `src/components/BackupList.vue` | 备份管理 |

#### Phase 3: Electron 集成（优先级 P2）

| 任务 | 文件 | 说明 |
|------|------|------|
| 3.1 文件保存对话框 | `electron/main.js` | 导出文件保存位置 |
| 3.2 文件选择对话框 | `electron/main.js` | 导入文件选择 |
| 3.3 备份目录管理 | `electron/main.js` | userData/backups 目录 |

### 技术要点

1. **事务保护**：导入操作必须在事务中执行，失败时完整回滚
2. **外键顺序**：删除时先子表后父表，插入时先父表后子表
3. **空表处理**：即使表为空也要导出 Sheet（仅含表头），确保覆盖语义一致
4. **日期格式**：统一使用 `YYYY-MM-DD HH:mm:ss`，避免 Excel 自动转换问题
5. **数字精度**：金额保留 2 位小数，避免浮点误差

### 备份策略

- **存储位置**：`{userData}/backups/`
- **文件格式**：`backup_YYYYMMDD_HHmmss.xlsx`
- **自动清理**：保留最近 10 个备份
- **导入前自动备份**：默认开启

### 测试用例

| 场景 | 预期结果 |
|------|---------|
| 导出后立即导入 | 数据无变化 |
| 修改产品价格后导入 | 价格更新 |
| 删除部分客户后导入 | 客户减少 |
| 新增客户后导入 | 客户增加 |
| 导入不完整 Excel（缺 Sheet） | 提示缺失，询问是否继续 |
| 导入格式错误 Excel | 校验失败，显示具体错误行 |
| 导入时断电 | 数据回滚到导入前状态 |
| 从备份恢复 | 数据恢复到备份时刻 |
