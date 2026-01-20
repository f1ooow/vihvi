# 模拟数据迁移计划

> 目标：将前端硬编码数据迁移到数据库，前端改为调用 API
>
> **状态：前端对接已完成 (2026-01-18)**

## 一、已完成工作

### 1.1 基础架构

| 文件 | 改动 | 状态 |
|------|------|------|
| `database/sim_schema.sql` | 更新 `sim_supplier_audit` 表结构，添加 owner/trap_type/trap_reason 字段 | ✅ |
| `backend/api/sim_supplier.py` | 更新 AuditCreate 模型和 create/update API | ✅ |
| `backend/init_sim_data.py` | 创建初始化脚本，包含 SIM_SUPPLIER_AUDIT 和 SIM_SUPPLIER_AVL 数据 | ✅ |
| `backend/init_data.py` | 集成调用 init_all_sim_data() | ✅ |
| `src/api/db.js` | sim_* API 方法已存在 | ✅ |

### 1.2 前端改造示例

| 文件 | 状态 |
|------|------|
| `src/views/Supplier/SupplierAudit.vue` | ✅ 已改造 |

### 1.3 Codex 代码审查修复 (2026-01-18)

**问题**：浏览器环境下 `dbAPI` 的 HTTP 适配器通过 `wrapResult()` 返回 `{ success: true, data }` 格式，原代码直接访问 `res.items` / `res.id` 会导致数据读取失败。

**修复内容**：
- 统一 API 响应处理：`res.success && res.data?.xxx` 模式
- 补充状态映射：`loading`、`delivering` 状态（DeliveryDispatch.vue）
- 涉及文件：PickingManagement.vue、DeliveryDispatch.vue

---

## 二、页面改造清单（已完成）

### 2.1 Supplier 模块 (12个页面)

| 页面 | 硬编码数据 | 对应 API | 对应表 | 状态 |
|------|-----------|---------|--------|------|
| SupplierAudit.vue | `suppliers` 10条 | getSimAuditList | sim_supplier_audit | ✅ |
| SupplierAVL.vue | `vendors` 15条 | getSimAVLList | sim_supplier_avl | ✅ |
| SupplierRFI.vue | 需检查 | getSimRFIList | sim_rfi | ✅ |
| SupplierRating.vue | `allSuppliers` | getSimRatingList | sim_supplier_rating | ✅ |
| PurchaseOrder.vue | `approvedSuppliers` | getSimPurchaseOrders | sim_purchase_orders | ✅ |
| ElectronicContract.vue | 需检查 | getSimContracts | sim_contracts | ✅ |
| OrderTracking.vue | `eventList` | getSimOrderTracking | sim_order_tracking | ✅ |
| ThreeWayMatch.vue | `orders` 3条 | getSimThreeWayMatch | sim_three_way_match | ✅ |
| SupplierPerformance.vue | 需检查 | getSimPerformance | sim_supplier_performance | ✅ |
| SupplierQuota.vue | 需检查 | getSimQuotaTasks | sim_supplier_quota_tasks | ✅ |
| SupplierLiability.vue | `orders` 10条 | getSimLiabilityOrders | sim_liability_orders | ✅ |
| SupplierClaim.vue | 需检查 | getSimClaims | sim_claims | ✅ |

### 2.2 Production 模块 (4个页面)

| 页面 | 硬编码数据 | 对应 API | 对应表 | 状态 |
|------|-----------|---------|--------|------|
| PlanDashboard.vue | `monitorData`, `lineStatusData`, `materialStatusData`, `decisionData`, `materialData`, `inventoryThresholdData`, `productionThresholdData` | getSimPlans | sim_plan_dashboard | ✅ |
| PlanFormulation.vue | `purchaseData`, `productionData`, `distributionData` | getSimPlans | sim_plan_formulations | ✅ |
| PlanRequirement.vue | `planDetails`, `currentDemandData`, `currentBOMData`, `currentInventoryData` | - | sim_plan_requirements | ✅ |
| WorkOrder.vue | `materialData`, `processData`, `qualityData` | getSimWorkOrders | sim_work_orders | ✅ |

### 2.3 Warehouse 模块 (3个核心页面)

| 页面 | 硬编码数据 | 对应 API | 对应表 | 状态 |
|------|-----------|---------|--------|------|
| WarehouseInbound.vue | `userAddedOrders` | getSimInbound | sim_warehouse_inbound | ✅ |
| WarehouseStock.vue | `userAddedTransfers` | getSimStock, getSimTransfer | sim_warehouse_stock, sim_warehouse_transfer | ✅ |
| WarehouseOutbound.vue | `userAddedOutbounds` | getSimOutbound | sim_warehouse_outbound | ✅ |

### 2.4 Delivery 模块 (3个页面)

| 页面 | 硬编码数据 | 对应 API | 对应表 | 状态 |
|------|-----------|---------|--------|------|
| OrderManagement.vue | `warehouses`, `auditItems` | getSimDeliveryOrders | sim_delivery_orders | ✅ |
| PickingManagement.vue | 需检查 | getSimPickingTasks | sim_picking_tasks | ✅ |
| DeliveryDispatch.vue | `userAddedOrders` | getSimDispatchOrders | sim_dispatch_orders | ✅ |

---

## 三、改造步骤模板

### 3.1 每个页面的改造步骤

```
1. 读取 Vue 文件，找到硬编码数据（const xxx = ref([...])）
2. 将数据转换为 Python 格式，添加到 init_sim_data.py
3. 确认 sim_schema.sql 表结构匹配（必要时更新）
4. 确认后端 API 已实现（sim_*.py）
5. 修改 Vue 文件：
   - import { onMounted } from 'vue'
   - import dbAPI from '@/api/db'
   - 将硬编码数据改为 ref([])
   - 添加 loadData 函数
   - 添加 onMounted 调用
6. 测试功能正常
```

### 3.2 代码改造模板

**改造前**:
```javascript
<script setup>
import { ref, computed } from 'vue'

const suppliers = ref([
  { id: 1, name: "xxx", ... },
  { id: 2, name: "yyy", ... },
])
</script>
```

**改造后**:
```javascript
<script setup>
import { ref, computed, onMounted } from 'vue'
import dbAPI from '@/api/db'

const suppliers = ref([])
const loading = ref(false)

async function loadData() {
  loading.value = true
  try {
    const res = await dbAPI.getSimXXXList()
    if (res.success) {
      suppliers.value = res.data.items.map(item => ({
        // 字段映射
      }))
    }
  } catch (e) {
    console.error('加载失败:', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>
```

---

## 四、关键文件位置

| 文件 | 用途 |
|------|------|
| `database/sim_schema.sql` | 模拟数据表结构定义 |
| `backend/api/sim_supplier.py` | 供应商模块 API |
| `backend/api/sim_production.py` | 生产模块 API |
| `backend/api/sim_warehouse.py` | 仓储模块 API |
| `backend/api/sim_delivery.py` | 配送模块 API |
| `backend/init_sim_data.py` | 初始化数据脚本 |
| `src/api/db.js` | 前端 API 调用封装 |

---

## 五、db.js 中已有的 sim_* API 方法

### Supplier 模块
- `getSimAuditList(params)` / `getSimAuditDetail(id)` / `createSimAudit(data)` / `updateSimAudit(id, data)`
- `getSimAVLList(params)` / `getSimAVLDetail(id)` / `createSimAVL(data)` / `updateSimAVL(id, data)` / `deleteSimAVL(id)`
- `getSimRFIList(params)` / `getSimRFIDetail(id)` / `createSimRFI(data)` / `updateSimRFI(id, data)`
- `getSimRatingList()` / `createSimRating(data)` / `updateSimRating(id, data)`
- `getSimPurchaseOrders(params)` / `getSimPurchaseOrderDetail(id)` / `createSimPurchaseOrder(data)` / `updateSimPurchaseOrder(id, data)`
- `getSimContracts(params)` / `getSimContractDetail(id)` / `createSimContract(data)` / `updateSimContract(id, data)`
- `getSimOrderTracking()` / `getSimOrderTrackingDetail(id)` / `createSimOrderTracking(data)`
- `getSimThreeWayMatch(params)` / `getSimThreeWayMatchDetail(id)` / `createSimThreeWayMatch(data)` / `updateSimThreeWayMatch(id, data)`
- `getSimPerformance()` / `getSimPerformanceDetail(id)` / `createSimPerformance(data)`
- `getSimQuotaTasks()` / `getSimQuotaTaskDetail(id)` / `createSimQuotaTask(data)` / `updateSimQuotaProfile(taskId, profileId, data)`
- `getSimLiabilityOrders()` / `getSimLiabilityOrderDetail(id)` / `createSimLiabilityOrder(data)` / `updateSimLiabilityOrder(id, data)`
- `getSimClaims()` / `getSimClaimDetail(id)` / `createSimClaim(data)` / `updateSimClaim(id, data)`

### Production 模块
- `getSimPlans(params)` / `getSimPlanDetail(id)` / `createSimPlan(data)` / `updateSimPlan(id, data)` / `deleteSimPlan(id)`
- `getSimWorkOrders(params)` / `getSimWorkOrderDetail(id)` / `createSimWorkOrder(data)` / `updateSimWorkOrder(id, data)` / `deleteSimWorkOrder(id)` / `updateSimWorkOrderProcess(processId, data)`
- `getSimMaterials()` / `getSimForecast()`

### Warehouse 模块
- `getSimWarehouseProducts(params)` / `createSimWarehouseProduct(data)` / `batchCreateSimWarehouseProducts(data)`
- `getSimWarehouses()` / `createSimWarehouse(data)` / `batchCreateSimWarehouses(data)`
- `getSimInbound(params)` / `getSimInboundDetail(id)` / `createSimInbound(data)` / `updateSimInbound(id, data)` / `deleteSimInbound(id)`
- `getSimStock(params)` / `createSimStock(data)` / `updateSimStock(id, data)` / `deleteSimStock(id)` / `batchCreateSimStock(data)`
- `getSimTransfer(params)` / `getSimTransferDetail(id)` / `createSimTransfer(data)` / `updateSimTransfer(id, data)` / `deleteSimTransfer(id)`
- `getSimOutbound(params)` / `getSimOutboundDetail(id)` / `createSimOutbound(data)` / `updateSimOutbound(id, data)` / `deleteSimOutbound(id)`
- `getSimRegions()` / `getSimCities(province)` / `getSimDistricts(province, city)` / `batchCreateSimRegions(data)`
- `getSimInboundOutboundTypes(params)` / `batchCreateSimInboundOutboundTypes(data)`
- `getSimDepartments()` / `batchCreateSimDepartments(data)`

### Delivery 模块
- `getSimDeliveryOrders(params)` / `getSimDeliveryOrderDetail(id)` / `createSimDeliveryOrder(data)` / `updateSimDeliveryOrder(id, data)` / `deleteSimDeliveryOrder(id)` / `batchCreateSimDeliveryOrders(data)`
- `getSimPickingTasks(params)` / `getSimPickingTaskDetail(id)` / `createSimPickingTask(data)` / `updateSimPickingTask(id, data)` / `deleteSimPickingTask(id)` / `batchCreateSimPickingTasks(data)`
- `getSimDispatchOrders(params)` / `getSimDispatchOrderDetail(id)` / `createSimDispatchOrder(data)` / `updateSimDispatchOrder(id, data)` / `deleteSimDispatchOrder(id)` / `batchCreateSimDispatchOrders(data)`
- `updateSimDispatchLoading(id, data)` / `updateSimDispatchDelivering(id)` / `updateSimDispatchSigned(id, data)` / `updateSimDispatchException(id, data)`

---

## 六、init_sim_data.py 当前状态

已完成:
- `SIM_SUPPLIER_AUDIT` - 10条供应商准入审核数据
- `SIM_SUPPLIER_AVL` - 15条 AVL 名录数据
- `init_sim_supplier_audit()` - 初始化函数
- `init_sim_supplier_avl()` - 初始化函数

待添加:
- 所有其他模块的数据和初始化函数

---

## 七、系统导出功能

还需要更新 `backend/services/excel_meta.py` 的 `EXPORT_TABLES` 列表，添加 sim_* 表。

当前只导出 14 个业务表，需要添加约 40 个 sim_* 表。

---

## 八、测试计划

1. 重置数据库: `cd backend && python -c "from database import reset_db; reset_db()"`
2. 启动后端: `cd backend && python main.py`
3. 启动前端: `npm run dev`
4. 访问各页面验证数据加载正常
5. 导出系统数据验证 sim_* 表包含在内
