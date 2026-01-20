# 供应商管理模块待检查清单

> 创建时间：2026-01-19
> 状态：待处理

## 背景

生产计划模块发现数据库表结构与初始化脚本不匹配的问题，导致页面空白。供应商管理模块可能存在类似问题。

## 检查清单

### 1. 数据库表结构检查

**涉及表**（sim_schema.sql 中定义）：
- `sim_supplier_audit` - 供应商准入审核
- `sim_supplier_rfi` - RFI信息邀请
- `sim_supplier_avl` - AVL名录
- `sim_supplier_rating` - 供应商评分
- `sim_contracts` - 电子合同
- `sim_order_tracking` - 订单履约跟踪
- `sim_three_way_match` - 三单匹配
- `sim_supplier_performance` - 供应商绩效
- `sim_supplier_quota` - 供应商配额
- `sim_liability` - 履约异常
- `sim_claims` - 商业索赔

**检查方法**：
```bash
# 查看实际数据库表结构
sqlite3 database/simulation.db "PRAGMA table_info(sim_supplier_audit);"

# 对比 database/sim_schema.sql 中的定义
# 对比 backend/init_sim_data.py 中的 INSERT 语句字段
```

### 2. 初始化脚本检查

**文件**：`backend/init_sim_data.py`

**检查点**：
- 每个 `init_sim_*` 函数的 INSERT 语句字段列表
- 与数据源数组的字段数量是否匹配
- 与数据库表结构是否一致

**示例**（生产计划模块发现的错误）：
```python
# 错误示例：
execute_many(
    """INSERT INTO sim_plan_forecast
       (product_code, product_name, unit, t1, t2, t3, t4, t5)  # 8个字段
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
    SIM_PLAN_FORECAST  # 数据源只有 8 个元素
)

# 但数据库表结构是：
# (product_code, product_name, moving_avg, exp_smooth, trend, seasonal, ai_predict, final_predict)
# 字段完全不匹配！
```

### 3. 前端数据映射检查

**涉及文件**（src/views/Supplier/ 下）：
- SupplierAudit.vue
- SupplierAVL.vue
- SupplierRFI.vue
- SupplierRating.vue
- ElectronicContract.vue
- OrderTracking.vue
- ThreeWayMatch.vue
- SupplierPerformance.vue
- SupplierQuota.vue
- SupplierLiability.vue
- SupplierClaim.vue

**检查点**：
在每个文件的 `loadData()` 或类似函数中，检查数据映射是否正确：

```javascript
// 错误示例：
const res = await dbAPI.getSimSupplierAudit()
if (res.success && res.data) {
  data.value = res.data.map(item => ({
    code: item.code,           // ❌ 应该是 item.supplier_code
    name: item.name,           // ❌ 应该是 item.supplier_name
    status: item.status        // ✓ 正确
  }))
}
```

**快速查找方法**：
```bash
# 查找所有数据映射代码
grep -n "\.map(.*=>.*{" src/views/Supplier/*.vue

# 查找字段名模式
grep -n "item\.\|p\.\|d\.\|r\." src/views/Supplier/*.vue
```

### 4. 数据验证

**步骤**：
1. 启动后端：`cd backend && python main.py`
2. 测试 API：`curl http://localhost:8000/api/v1/sim/supplier/audit`
3. 检查返回数据的字段名
4. 对比前端期望的字段名

### 5. 修复模板

**如果发现问题，参考生产计划模块的修复方法**：

#### 5.1 重建数据库表
```sql
DROP TABLE IF EXISTS sim_supplier_xxx;
CREATE TABLE sim_supplier_xxx (
    -- 按 sim_schema.sql 的定义重建
);
```

#### 5.2 修正初始化脚本
```python
# backend/init_sim_data.py
def init_sim_supplier_xxx():
    execute_many(
        """INSERT INTO sim_supplier_xxx
           (field1, field2, field3)  # 确保字段名与表结构一致
           VALUES (?, ?, ?)""",
        SIM_SUPPLIER_XXX_DATA
    )
```

#### 5.3 修正前端映射
```javascript
// src/views/Supplier/SupplierXXX.vue
const res = await dbAPI.getSimSupplierXXX()
if (res.success && res.data) {
  data.value = res.data.map(item => ({
    code: item.supplier_code,      // 使用数据库实际返回的字段名
    name: item.supplier_name,
    status: item.audit_status
  }))
}
```

## 优先级

**高**：影响页面显示的核心表
- sim_supplier_audit（准入审核页面）
- sim_supplier_avl（AVL名录页面）
- sim_supplier_performance（绩效页面）

**中**：功能页面
- sim_contracts（电子合同）
- sim_three_way_match（三单匹配）
- sim_supplier_rating（评分）

**低**：辅助功能
- sim_supplier_rfi（RFI）
- sim_supplier_quota（配额）
- sim_liability（履约异常）
- sim_claims（索赔）

## 参考

- 生产计划模块修复记录：`docs/PROGRESS.md` 第 62-90 行
- 数据库 schema：`database/sim_schema.sql` 第 1-200+ 行
- 初始化脚本：`backend/init_sim_data.py`
- 前端页面：`src/views/Supplier/`
