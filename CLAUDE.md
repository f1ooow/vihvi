# 智慧物流与供应链仿真平台 - Claude配置

## [最高优先级] 任何任务开始前，必须先完整阅读本文档

---

## [重要] 每次对话开始必做

1. **读取开发文档**: `Read docs/DEVELOPMENT.md`
2. **检查最近修改记录**: 了解项目当前状态
3. **完成任务后更新文档**: 每完成一个模块或重要修改，必须更新 `docs/DEVELOPMENT.md`

---

## 项目概述

整合七个项目的仿真工具为统一的本地桌面软件（Electron + Vue3 + SQLite）。

**技术栈**: Electron + Vue3 + Vite + Element Plus + ECharts + Leaflet + Python FastAPI + SQLite

**当前目录结构**:
```
platform/               <- 新窗口应在此目录启动
├── CLAUDE.md           <- 本文件
├── docs/DEVELOPMENT.md <- 详细开发文档
├── src/                <- Vue前端
├── backend/            <- FastAPI后端
├── database/           <- SQLite数据库
└── electron/           <- Electron配置
```

---

## [警告] 固定数据 - 不可修改

以下数据是老师出题的依据，必须原封不动保留：

| 数据源 | 条目数 | 文件路径（相对于仿真平台目录）|
|--------|--------|------------------------------|
| 客户分布 | 20 | `项目工具/项目5/任务2活动2.节约里程法计算工具/数据-20个客户分布数据.xlsx` |
| 禁行区域 | 4 | `项目工具/项目5/任务2活动1.城市配送地图标注系统/js/data.js` |
| 拥堵路段 | 10 | 同上 |
| 供应商 | 15 | `项目工具/智慧物流与供应链仿真系统（项目三）/任务一/` 各HTML内嵌 |
| 产品预测 | 10 | `项目工具/智慧物流与供应链仿真系统（项目二）/任务一/` docx数据表 |
| 物料BOM | 20 | 同上 |

---

## 模块开发流程

**每开发一个模块前，必须：**

### Step 1: 阅读原项目代码
原项目工具位于：
```
/Users/zhuyu/Project/漳州智慧物流/仿真平台/项目工具/
├── 项目（1+7）智慧物流与供应链仿真系统.html  [视觉参考]
├── 智慧物流与供应链仿真系统（项目二）/       [项目2-生产计划]
├── 智慧物流与供应链仿真系统（项目三）/       [项目3-供应商管理]
├── 项目4软件/                                [项目4-仓储管理]
├── 项目5/                                    [项目5-物流运输]
└── 项目6软件/                                [项目6-配送管理]
```

### Step 2: 确认模块命名（极其重要）

**严禁自行修改模块名称！** 必须使用原HTML侧边栏菜单的名称。

查找方法：打开原项目HTML文件，搜索 `submenu-item` 类名，查看菜单文本。

详细对照表见：`docs/DEVELOPMENT.md` -> "模块命名规范" 章节

### Step 3: 阅读说明文档
每个子模块都有 `【说明文档】.docx`，必须用 `Skill(docx)` 阅读

### Step 4: 确认数据结构
检查是否涉及固定数据，如涉及，必须兼容

### Step 5: 开发并测试

### Step 6: 更新DEVELOPMENT.md
- 更新模块状态
- 记录修改内容
- 更新最近修改记录

---

## 数据库表结构速查

### 基础表
- `products` - 产品(500+条)
- `suppliers` - 供应商(15+条，固定)
- `customers` - 客户(20+条，固定)
- `warehouses` - 仓库/分仓

### 业务表
- `sales_orders` - 销售订单
- `purchase_orders` - 采购订单
- `inventory` - 库存台账
- `expenses` - 费用明细
- `deliveries` - 物流配送

### 项目专用表
- `transport_modes` - 运输方式(项目5)
- `restriction_zones` - 禁行区域(项目5)
- `congestion_segments` - 拥堵路段(项目5)
- `materials` - 物料BOM(项目2)
- `product_forecasts` - 产品预测(项目2)

详细结构见: `database/schema.sql`

---

## 各项目模块路径

| 项目 | 原文件位置 | 目标Vue组件位置 |
|------|---------------------------|-----------------|
| 项目1+7 | `/Users/zhuyu/Project/漳州智慧物流/仿真平台/项目工具/项目（1+7）智慧物流与供应链仿真系统.html` | `src/views/DataCenter/` + `src/views/Performance/` |
| 项目2 | `/Users/zhuyu/Project/漳州智慧物流/仿真平台/项目工具/智慧物流与供应链仿真系统（项目二）/` | `src/views/Production/` |
| 项目3 | `/Users/zhuyu/Project/漳州智慧物流/仿真平台/项目工具/智慧物流与供应链仿真系统（项目三）/` | `src/views/Supplier/` |
| 项目4 | `/Users/zhuyu/Project/漳州智慧物流/仿真平台/项目工具/项目4软件/` | `src/views/Warehouse/` |
| 项目5 | `/Users/zhuyu/Project/漳州智慧物流/仿真平台/项目工具/项目5/` | `src/views/Logistics/` |
| 项目6 | `/Users/zhuyu/Project/漳州智慧物流/仿真平台/项目工具/项目6软件/` | `src/views/Delivery/` |

---

## 教材参考路径

开发数据中心和绩效模块时，需参考教材了解学生操作需求：

```
/Users/zhuyu/Project/漳州智慧物流/项目一 市场需求智能分析与预测/
├── 【教材】项目一.docx        # 教学内容
├── 【工作页】项目一.docx      # 学生练习
└── 工作页学习资源/*.xlsx      # 数据结构参考

/Users/zhuyu/Project/漳州智慧物流/项目七 供应链绩效评估与优化/
├── 【教材】项目七.docx
├── 【工作页】项目七.docx
└── 工作页学习资源/*.xlsx
```

---

## API设计规范

所有API遵循RESTful风格，基础路径 `/api/v1/`

- `GET /products` - 产品列表（支持分页、筛选）
- `GET /suppliers` - 供应商列表
- `GET /customers` - 客户列表
- `GET /sales-orders` - 销售订单
- `GET /system/export` - 导出Excel
- `POST /system/import` - 导入Excel

---

## 视觉风格参考

参考 `/Users/zhuyu/Project/漳州智慧物流/仿真平台/项目工具/项目（1+7）智慧物流与供应链仿真系统.html`：

- 头部背景: `linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)`
- 侧边栏: `#001529`
- 主色: `#1890ff`
- 成功: `#52c41a`
- 警告: `#faad14`
- 错误: `#ff4d4f`
- 卡片圆角: `8px`
- 字体: `PingFang SC, Microsoft YaHei, sans-serif`

---

## 开发注意事项

### [最高优先级] 移植原则 - 严禁从头开发

**原项目工具已经开发完成，你的工作是移植，不是重新开发！**

1. **先读原项目代码**: 开发任何模块前，必须先完整阅读原项目的 HTML/CSS/JS 代码
2. **保持原有布局**: 左侧面板放什么、右侧面板放什么、中间放什么，必须和原项目完全一致
3. **只做UI适配**: 移植后只做最小程度的样式调整，让它和系统整体风格不突兀（如白色主题）
4. **禁止擅自改布局**: 不要自作主张把原本在左边的东西移到右边，或者增删面板内容

**示例 - 项目5城市配送地图标注系统**:
- 原项目路径: `/Users/zhuyu/Project/漳州智慧物流/仿真平台/项目工具/项目5/任务2活动1.城市配送地图标注系统/index.html`
- 左侧面板: 客户数据导入、客户分布表、图层控制、拥堵等级图例、区域图例、紧迫等级图例
- 右侧面板: 标注工具箱、标注任务清单、标注统计、操作按钮
- **禁止把图例移到右侧！禁止把图层控制移到右侧！**

### [特殊处理] 项目5全屏页面策略

**背景**：项目5的三个复杂页面（冷链多式联运、城市配送地图、路线规划）原本就是全屏设计，强行压缩到有侧边栏的布局会严重破坏布局和功能。

**解决方案**：
1. **侧边栏自动收起**：打开这三个页面时，左侧系统侧边栏自动折叠
2. **悬浮显示**：鼠标移到侧边栏区域时悬浮展开，不影响页面内容
3. **直接照搬原代码**：从 `/Users/zhuyu/Project/漳州智慧物流/仿真平台/项目工具/项目5/` 直接复制原项目代码，保持功能完整
4. **仅做主题适配**：深色主题改为浅色主题，其他布局逻辑不变

**涉及页面**：
| 页面名称 | 原项目路径 | Vue组件 |
|---------|-----------|---------|
| 冷链多式联运仿真系统 | `项目5/任务1.冷链多式联运仿真系统/` | `Logistics/MultimodalTransport.vue` |
| 城市配送地图标注系统 | `项目5/任务2活动1.城市配送地图标注系统/` | `Logistics/CityDeliveryMap.vue` |
| 物流路线规划仿真系统 | `项目5/任务2活动3.物流路线规划仿真系统/` | `Logistics/RouteSimulation.vue` |

**开发流程**：
1. 实现侧边栏折叠/悬浮功能（App.vue）
2. 逐个照搬原项目代码到 Vue 组件
3. 仅调整主题色（背景色、文字色、边框色）
4. 测试所有原有功能是否正常

### 其他注意事项

1. **数据打通是核心**: 所有模块共享同一SQLite数据库
2. **保持风格统一**: 严格按照视觉参考实现
3. **固定数据不可改**: 任何涉及固定数据的修改必须先确认
4. **文档及时更新**: 每次重要修改后更新DEVELOPMENT.md
5. **项目6已就绪**: 配送管理模块需求已明确（订单管理、拣货管理、配送管理）
6. **表格列宽必须用min-width**: el-table-column 用 `min-width` 而非 `width`，让表格自动填满容器宽度
7. **[重要] 按需读取文档**: 每开发一个子模块时才读取该模块的说明文档，不要一次性读完所有文档，避免上下文溢出
8. **任务颗粒度要小**: 每次只开发1个子模块，完成后立即测试并更新DEVELOPMENT.md，再开发下一个
9. **[严禁] 图标占位符**: 禁止使用文本占位符如 `[Chart]`、`[OK]`、`[!]`、`[车]` 等代替图标，必须使用 Element Plus 图标组件
10. **[严禁] 写完不自检**: 每次修改前端代码后，必须自己审视布局效果。不要让用户当QA，不要等用户逐个指出问题。发现一个问题时，主动检查所有相关页面是否有同样问题，一次性全部修复

---

## 图标使用规范

**严禁使用文本占位符代替图标！** 所有图标必须使用 Element Plus 图标组件。

### 正确用法

```vue
<script setup>
import { Check, Warning, Van, Document } from '@element-plus/icons-vue'
</script>

<template>
  <!-- 独立图标 -->
  <el-icon><Check /></el-icon>

  <!-- 带尺寸 -->
  <el-icon :size="24"><Warning /></el-icon>

  <!-- 在按钮中 -->
  <el-button type="primary">
    <el-icon><Document /></el-icon> 保存
  </el-button>

  <!-- 条件渲染 -->
  <el-icon v-if="status === 'ok'"><CircleCheckFilled /></el-icon>
  <el-icon v-else><CircleCloseFilled /></el-icon>
</template>
```

### 错误用法（禁止）

```vue
<!-- 禁止：文本占位符 -->
<span>[OK]</span>
<span>[Chart]</span>
<span>[!]</span>
<span>[车]</span>

<!-- 禁止：在数据中使用占位符 -->
const data = [
  { icon: '[Warning]', text: '警告' }  // 错误
]
```

### 常用图标速查

| 场景 | 图标组件 |
|------|---------|
| 成功/通过 | `CircleCheckFilled`, `Check` |
| 失败/错误 | `CircleCloseFilled`, `Close` |
| 警告 | `WarningFilled`, `Warning` |
| 信息 | `InfoFilled`, `QuestionFilled` |
| 编辑 | `Edit`, `EditPen` |
| 删除 | `Delete` |
| 查看 | `View` |
| 文档 | `Document`, `Folder` |
| 图片 | `Picture` |
| 车辆 | `Van` |
| 箱子 | `Box` |
| 图表 | `DataLine`, `TrendCharts` |
| 设置 | `Setting` |
| 返回 | `ArrowLeft` |
| 发送 | `Promotion` |
| 仓库 | `House`, `OfficeBuilding` |
| 用户 | `User`, `Avatar` |
| 日历 | `Calendar` |

---

## 常见命令

```bash
# 开发模式 - 前端
npm run dev

# 开发模式 - 后端（必须先激活虚拟环境）
cd backend && source venv/bin/activate && python main.py

# 构建
npm run build

# Electron打包
npm run electron:build
```

---

## [待处理] 项目4-任务2: 入库/在库/出库管理 (React → Vue 转换)

**状态**: 待开发

### 源文件
- 路径: `/Users/zhuyu/Project/漳州智慧物流/仿真平台/优化1.4/3.项目4-任务2（入库、在库、出库代码）.txt`
- 说明文档: `/Users/zhuyu/Project/漳州智慧物流/仿真平台/优化1.4/3.项目4-任务2-入库、在库和出库管理说明文档.docx`
- 技术栈: **React + Antd** (670行)

### 目标文件
| 模块 | Vue组件 | 功能 |
|------|---------|------|
| 入库管理 | `src/views/Warehouse/WarehouseInbound.vue` | 入库单创建、产品明细、验收确认 |
| 在库管理 | `src/views/Warehouse/WarehouseStock.vue` | 调拨单、库存预警调拨、满仓调离 |
| 出库管理 | `src/views/Warehouse/WarehouseOutbound.vue` | 出库单、级联地址选择、拣货发货 |

### 转换要点 (已由 Codex 分析)

**React → Vue 核心映射**:
- `useState` → `ref` / `reactive`
- `useEffect([])` → `onMounted`
- `Form.useWatch` → `watch(() => form.field, cb)`
- `useMemo` → `computed`
- Antd Table → el-table
- Antd Form.Item → el-form-item
- Antd Upload → el-upload
- Antd Modal → el-dialog
- `message` → `ElMessage`

**建议 Pinia Store 结构** (`src/stores/warehouse.js`):
```javascript
// state
productCatalog, warehouses, departments, regionData, stocks, inbounds, transfers, outbounds

// actions
addInbound(payload)      // 入库并更新库存
addTransfer(payload)     // 调拨（扣减来源、增加目标）
addOutbound(payload)     // 出库并扣减库存
updatePhysicalStock({warehouseId, productId, batch, delta})
```

**关键常量** (需从 React 代码提取):
- `PRODUCT_CATALOG` - 5个产品
- `WAREHOUSES` - 4个仓库
- `DEPARTMENTS` - 6个部门
- `INBOUND_TYPES` - 9种入库类型
- `OUTBOUND_TYPES` - 9种出库类型
- `REGION_DATA` - 全国省市区级联数据

### 已完成的模块替换 (2026-01-04)

| 模块 | 状态 | 说明 |
|------|------|------|
| WarehouseLayout.vue | 已完成 | 用 `优化1.4/1.仓储布局规划（项目4-任务1）.html` 完全重写 |
| WarehouseEquipment.vue | 已完成 | 用 `优化1.4/2.设备配置（项目4-任务1）.html` 增量更新 |
| PickingManagement.vue | 已完成 | 用 `优化1.4/4.拣货管理（项目6）.html` 完全重写，布局5:7，含凭证上传 |
