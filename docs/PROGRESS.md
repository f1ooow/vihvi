# 开发进度

> 最后更新：2026-01-19

## 当前焦点

- [x] **数据导入导出功能**（v1.1 核心功能已完成）
- [x] **沙盘模拟功能**（已完成）
- [x] **数据管理入口迁移 + UI 美化**（已完成）
- [x] **模拟数据迁移到数据库**（已完成，含导出集成）
- [x] **生产计划模块数据库修复**（2026-01-19 完成）
- [x] **供应商管理模块数据库检查**（2026-01-19 完成）
- [x] **路线规划工具优化收尾**（2026-01-19 完成：时段初始值、geoCoordinates）

### 模拟数据前端对接完成清单 (2026-01-18)

| 模块 | 页面 | 状态 |
|------|------|------|
| Supplier | SupplierAudit.vue | done |
| Supplier | SupplierAVL.vue | done |
| Supplier | SupplierRFI.vue | done |
| Supplier | SupplierRating.vue | done |
| Supplier | PurchaseOrder.vue | done |
| Supplier | ElectronicContract.vue | done |
| Supplier | OrderTracking.vue | done |
| Supplier | ThreeWayMatch.vue | done |
| Supplier | SupplierPerformance.vue | done |
| Supplier | SupplierQuota.vue | done |
| Supplier | SupplierLiability.vue | done |
| Supplier | SupplierClaim.vue | done |
| Production | PlanDashboard.vue | done |
| Production | PlanFormulation.vue | done |
| Production | PlanRequirement.vue | done |
| Production | WorkOrder.vue | done |
| Warehouse | WarehouseInbound.vue | done |
| Warehouse | WarehouseStock.vue | done |
| Warehouse | WarehouseOutbound.vue | done |
| Delivery | OrderManagement.vue | done |
| Delivery | PickingManagement.vue | done |
| Delivery | DeliveryDispatch.vue | done |

**Codex 代码审查修复**：
- 统一 API 响应处理：`res.success && res.data?.xxx` 模式
- 补充状态映射：`loading`、`delivering` 状态

**wrapResult Bug 修复清单 (2026-01-18)**：

| 文件 | 问题 | 修复 |
|------|------|------|
| SupplierRFI.vue | `loadSupplierOptions()` 直接使用 API 返回值 | 改为 `res.success && res.data` |
| SupplierRFI.vue | `loadRfiList()` 直接使用 API 返回值 | 改为 `res.success && res.data` |
| SupplierRating.vue | `loadSuppliers()` 直接使用 API 返回值 | 改为 `res.success && res.data` |
| SupplierPerformance.vue | `loadPerformanceData()` 直接使用 API 返回值 | 改为 `res.success && res.data` |
| ElectronicContract.vue | `loadContracts()` 直接使用 API 返回值 | 改为 `res.success && res.data` |
| ThreeWayMatch.vue | `loadOrders()` 直接使用 API 返回值 | 改为 `res.success && res.data` |
| PlanFormulation.vue | `loadData()` 4处 API 调用 | 改为 `res.success && res.data` |
| PlanRequirement.vue | `loadData()` 4处 API 调用 | 改为 `res.success && res.data` |
| WorkOrder.vue | `loadData()` 3处 API 调用 | 改为 `res.success && res.data` |
| PickingManagement.vue | `loadTasks()` 状态映射缺失 | 补充 `loading` 状态 |
| DeliveryDispatch.vue | `loadTasks()` 状态映射缺失 | 补充 `delivering` 状态 |

### 生产计划模块数据库修复 (2026-01-19)

**问题**：数据库表结构使用旧 schema，与初始化脚本和前端代码不匹配，导致页面空白。

**修复内容**：

1. **数据库表重建**：
   - `sim_plan_forecast`: 删除旧表，按新 schema 重建（含 `unit, t1-t5` 字段）
   - `sim_plan_distribution`: 删除旧表，按新 schema 重建（含 `destination, weight, stock, transport_time, cold_chain`）
   - `sim_plan_demand`: 删除旧表，按新 schema 重建（含完整 9 个字段）

2. **数据初始化**：
   - 预测数据：10 条产品，T1-T5 时段预测值
   - 区域分布：35 条分销数据（10 产品 × 多仓库）
   - 时段需求：20 条需求数据（10 产品 × T1/T7）

3. **前端字段映射修复**：
   | 文件 | 修复内容 | 位置 |
   |------|---------|------|
   | PlanRequirement.vue | 产品选项、预测表、分布表数据映射 | 728-765 行 |
   | PlanFormulation.vue | 产品选项数据映射 | 494-501 行 |
   | WorkOrder.vue | 产品选项数据映射 | 776-784 行 |

   **字段映射修正**：
   - `p.code` → `p.product_code`
   - `p.name` → `p.product_name`
   - `d.region` → `d.destination`
   - 预测表：完整映射 `code, name, unit, t1-t5`
   - 分布表：完整映射 `code, name, destination, weight, stock, time, cold`

### 供应商管理模块数据库修复 (2026-01-19)

**问题**：部分表结构缺失字段或表不存在。

**检查结果**：

| 表名 | 状态 | 问题 |
|------|------|------|
| sim_supplier_audit | 结构不匹配 | 缺失 `owner`, `trap_type`, `trap_reason` |
| sim_rfi | 表不存在 | schema 定义但未创建 |
| sim_supplier_quota_tasks | 表不存在 | schema 定义但未创建 |
| sim_supplier_quota_profiles | 表不存在 | schema 定义但未创建 |
| sim_liability_orders | 表不存在 | schema 定义但未创建 |
| 其他 7 个表 | 正常 | - |

**修复内容**：

1. **sim_supplier_audit 表重建**：
   - 添加 `owner`, `trap_type`, `trap_reason` 字段
   - 迁移旧数据

2. **创建缺失表**：
   - `sim_rfi` - RFI 信息邀请
   - `sim_supplier_quota_tasks` - 配额调整任务
   - `sim_supplier_quota_profiles` - 配额供应商画像
   - `sim_liability_orders` - 履约异常订单

3. **初始化脚本修复**（`backend/init_sim_data.py`）：
   - `init_sim_supplier_audit()`: 修复 INSERT 语句，包含完整 8 字段

## 进度表

| Phase | 任务 | 状态 | 窗口 | 开始 | 完成 | 备注 |
|-------|------|------|------|------|------|------|
| 0 | 项目初始化 | done | - | 2026-01 | 2026-01 | Electron + Vue3 + FastAPI |
| 1 | 去区域化 - 数据库改造 | done | - | 2026-01-05 | 2026-01-05 | products.origin 默认值改 NULL |
| 1 | 去区域化 - 产品数据 | done | - | 2026-01-05 | 2026-01-06 | 800条真实农副产品 |
| 1 | 去区域化 - 客户数据 | done | - | 2026-01-06 | 2026-01-06 | 106家（20漳州+86全国） |
| 1 | 去区域化 - 供应商数据 | done | - | 2026-01-06 | 2026-01-06 | 36家（15漳州+21全国） |
| 1 | 去区域化 - 仓库配置 | done | - | 2026-01-06 | 2026-01-06 | 15个全国分仓 |
| 1 | 去区域化 - 配送生成 | done | - | 2026-01-06 | 2026-01-06 | 智能仓库匹配+交替排序 |
| 1 | 去区域化 - 后端API | done | - | 2026-01-06 | 2026-01-06 | deliveries region 筛选 |
| 1 | 去区域化 - 前端筛选 | done | - | 2026-01-06 | 2026-01-06 | DeliveryData 地区筛选器 |
| 2 | 路线规划 - 城市选择器 | done | - | 2026-01-07 | 2026-01-07 | 10城市下拉菜单 |
| 2 | 路线规划 - 多城市数据 | done | - | 2026-01-07 | 2026-01-07 | 10城市 data-*.js |
| 2 | 路线规划 - 离线瓦片 | done | - | 2026-01-08 | 2026-01-08 | 高德瓦片 zoom 3-11 |
| 2 | 路线规划 - 热力图修复 | done | - | 2026-01-08 | 2026-01-08 | SVG divIcon 恢复 |
| 2 | 路线规划 - 时段滑动条 | done | - | 2026-01-08 | 2026-01-08 | 6:00-20:00 范围 |
| 2 | 路线规划 - 时段初始值 | done | - | 2026-01-19 | 2026-01-19 | 默认早高峰 08:00 |
| 2 | 路线规划 - 效果验证 | done | - | 2026-01-19 | 2026-01-19 | 代码兼容 geoCoordinates |
| 2 | 路线规划 - geoCoordinates | done | - | 2026-01-19 | 2026-01-19 | 漳州10拥堵区+1限行区 |
| 3 | 冷链运输 - 快速定位 | done | - | 2026-01-07 | 2026-01-07 | 福建/北京/上海按钮 |
| 3 | 冷链运输 - maxZoom 限制 | done | - | 2026-01-09 | 2026-01-09 | 限制 zoom 9 防瓦片缺失 |
| 4 | Windows 打包 | done | - | 2026-01-09 | 2026-01-12 | v1.0.3 发布 |
| 5 | 沙盘模拟 - 游戏设计 | done | - | 2026-01 | 2026-01 | 见 sandbox-game-design.md |
| 5 | 沙盘模拟 - 功能开发 | done | - | 2026-01 | 2026-01-18 | MarketSandbox.vue 完整实现 |
| 6 | Colab 初始化 | done | - | 2026-01-16 | 2026-01-16 | /colab:init |
| 7 | 数据导入导出 - 后端导出完善 | done | - | 2026-01-17 | 2026-01-17 | 14张表中文表头导出 |
| 7 | 数据导入导出 - 模板下载API | done | - | 2026-01-17 | 2026-01-17 | GET /system/template |
| 7 | 数据导入导出 - 导入校验API | done | - | 2026-01-17 | 2026-01-17 | POST /system/validate |
| 7 | 数据导入导出 - 事务化导入 | done | - | 2026-01-17 | 2026-01-17 | POST /system/import |
| 7 | 数据导入导出 - 备份恢复API | done | - | 2026-01-17 | 2026-01-17 | backup/backups/restore |
| 7 | 数据导入导出 - 前端页面 | done | - | 2026-01-17 | 2026-01-17 | DataManagement.vue |
| 7 | 数据导入导出 - 导入确认弹窗 | done | - | 2026-01-17 | 2026-01-17 | 校验结果弹窗 |
| 7 | 数据导入导出 - Electron集成 | planned | - | 2026-01-19 | - | 计划: .claude/plan/electron-data-management.md |
| 8 | 数据管理 - 入口迁移 | done | - | 2026-01-18 | 2026-01-18 | 从侧边栏移至右上角用户区 |
| 8 | 数据管理 - 界面重构 | done | - | 2026-01-18 | 2026-01-18 | 改为弹窗形式，简洁列表布局 |
| 9 | 模拟数据迁移 - 评估分析 | done | - | 2026-01-18 | 2026-01-18 | 确定20个页面可迁移，2个不可迁移 |
| 9 | 模拟数据迁移 - 表结构设计 | done | - | 2026-01-18 | 2026-01-18 | sim_schema.sql 40+表 |
| 9 | 模拟数据迁移 - 后端API | done | - | 2026-01-18 | 2026-01-18 | 4模块33表完整CRUD |
| 9 | 模拟数据迁移 - 初始化脚本 | done | - | 2026-01-18 | 2026-01-18 | init_sim_data.py (2/12模块) |
| 9 | 模拟数据迁移 - SupplierAudit | done | - | 2026-01-18 | 2026-01-18 | 首个页面改造完成 |
| 9 | 模拟数据迁移 - 前端对接 | done | - | 2026-01-18 | 2026-01-18 | 4模块22页面完成，详见下方 |
| 9 | 模拟数据迁移 - API响应修复 | done | - | 2026-01-18 | 2026-01-18 | Codex审查+修复wrapResult模式 |
| 9 | 模拟数据迁移 - 导出集成 | done | - | 2026-01-19 | 2026-01-19 | 63张表含模块前缀Sheet名 |
| 10 | 生产计划模块 - 数据库表重建 | done | - | 2026-01-19 | 2026-01-19 | forecast/distribution/demand 3表 |
| 10 | 生产计划模块 - 数据初始化 | done | - | 2026-01-19 | 2026-01-19 | 10+35+20条数据 |
| 10 | 生产计划模块 - 前端映射修复 | done | - | 2026-01-19 | 2026-01-19 | 3个页面字段映射修正 |
| 11 | 供应商管理模块 - 数据库检查 | done | - | 2026-01-19 | 2026-01-19 | 表结构修复+缺失表创建 |
| 11 | 供应商管理模块 - 字段映射检查 | done | - | 2026-01-19 | 2026-01-19 | init_sim_supplier_audit 修复 |

## 阻塞/待决策

| 问题 | 状态 | 决策 |
|------|------|------|
| 路线规划工具拥堵区是否需要真实经纬度 | 已解决 | 10城市拥堵区均已有 geoCoordinates，无需额外处理 |
| 供应商管理模块数据库一致性 | 已解决 | 表结构重建 + 缺失表创建 + 初始化脚本修复 |

## 版本记录

| 版本 | 日期 | 说明 |
|------|------|------|
| v1.0.3 | 2026-01-12 | 去区域化 + 高德瓦片 |
| v1.0.2 | 2026-01-09 | 路线规划多城市 |
| v1.0.1 | 2026-01-07 | 城市选择器 |
| v1.0.0 | 2026-01-05 | 基础功能完成 |
