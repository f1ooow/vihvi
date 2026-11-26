<template>
  <div class="warehouse-stock">
    <!-- 列表视图 -->
    <template v-if="!showTransferForm">
      <!-- 页面标题 -->
      <div class="page-header">
        <div>
          <h2>在库管理</h2>
          <p class="subtitle">库存调拨单创建、执行调离、库存同步</p>
        </div>
        <el-button type="primary" @click="showTransferForm = true">
          <el-icon><Switch /></el-icon> 发起调拨单
        </el-button>
      </div>

      <!-- 统计卡片 -->
      <div class="stat-cards">
        <div class="stat-card pending">
          <div class="stat-icon">
            <el-icon :size="28"><Clock /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ pendingCount }}</div>
            <div class="stat-label">待调拨</div>
          </div>
        </div>
        <div class="stat-card completed">
          <div class="stat-icon">
            <el-icon :size="28"><CircleCheck /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ completedCount }}</div>
            <div class="stat-label">调拨完成</div>
          </div>
        </div>
        <div class="stat-card total">
          <div class="stat-icon">
            <el-icon :size="28"><Box /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ totalTransferQty }}</div>
            <div class="stat-label">调拨总量</div>
          </div>
        </div>
      </div>

      <!-- 仓库库存概览 -->
      <el-row :gutter="16" class="stock-overview">
        <el-col :span="12" v-for="wh in WAREHOUSES.slice(0, 2)" :key="wh">
          <el-card shadow="hover">
            <template #header>
              <span class="wh-title">{{ wh }} - 当前可用库存</span>
            </template>
            <el-row :gutter="8">
              <el-col :span="8" v-for="prod in PRODUCT_CATALOG" :key="prod.code">
                <div class="stock-item">
                  <div class="stock-name">{{ prod.name }}</div>
                  <div :class="['stock-value', { warning: getStockCount(wh, prod.code) < 100 }]">
                    {{ getStockCount(wh, prod.code) }}
                    <span class="unit">{{ prod.unit }}</span>
                  </div>
                </div>
              </el-col>
            </el-row>
          </el-card>
        </el-col>
      </el-row>

      <!-- 调拨单列表 -->
      <el-card style="margin-top: 16px">
        <template #header>
          <div class="card-header">
            <span class="title">
              <el-icon><List /></el-icon> 调拨单据列表
            </span>
          </div>
        </template>

        <el-table :data="transferOrders" stripe border row-key="id">
          <el-table-column prop="id" label="调拨单号" min-width="180">
            <template #default="{ row }">
              <span class="order-id">{{ row.id }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="type" label="类型" min-width="120" />
          <el-table-column label="路线" min-width="220">
            <template #default="{ row }">
              <span class="route">{{ row.fromWh }} <el-icon><Right /></el-icon> {{ row.toWh }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="totalQty" label="调拨总数" min-width="90" align="center">
            <template #default="{ row }">
              <span class="qty-num">{{ row.totalQty }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" min-width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="row.status === '调拨完成' ? 'success' : 'primary'" size="small">
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="260" align="center" fixed="right">
            <template #default="{ row }">
              <el-button size="small" @click="viewDetail(row)">
                <el-icon><View /></el-icon> 查看调拨单
              </el-button>
              <el-button
                v-if="row.status === '待调拨'"
                size="small"
                type="danger"
                @click="executeTransfer(row)"
              >
                <el-icon><Switch /></el-icon> 库存调拨
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-empty v-if="transferOrders.length === 0" description="暂无调拨单据" />
      </el-card>
    </template>

    <!-- 发起调拨单表单 -->
    <template v-else>
      <el-card>
        <template #header>
          <div class="form-header">
            <el-button :icon="ArrowLeft" link @click="showTransferForm = false">返回</el-button>
            <span class="title">发起调拨单</span>
          </div>
        </template>

        <el-form :model="form" label-width="110px" class="transfer-form">
          <el-divider content-position="left">调拨基本信息</el-divider>
          <el-row :gutter="16">
            <el-col :span="6">
              <el-form-item label="调拨单编号">
                <el-input v-model="form.orderId" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="调拨类型" required>
                <el-select v-model="form.type" placeholder="请选择类型" style="width: 100%">
                  <el-option value="库存预警" label="库存预警调拨" />
                  <el-option value="满仓调离" label="满仓调离调拨" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="申请日期">
                <el-date-picker
                  v-model="form.applyDate"
                  type="date"
                  placeholder="选择日期"
                  style="width: 100%"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="期望到货日期">
                <el-date-picker
                  v-model="form.expectDate"
                  type="date"
                  placeholder="选择日期"
                  style="width: 100%"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="16">
            <el-col :span="6">
              <el-form-item label="申请人" required>
                <el-input v-model="form.applicant" placeholder="填写申请人" />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="申请人归属部门">
                <el-select v-model="form.dept" placeholder="请选择部门" style="width: 100%">
                  <el-option v-for="d in DEPARTMENTS" :key="d" :label="d" :value="d" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="16">
            <el-col :span="12">
              <el-card class="wh-card from-card" shadow="never">
                <template #header>调出仓信息</template>
                <el-form-item label="调出仓库" required>
                  <el-select v-model="form.fromWh" placeholder="请选择仓库" style="width: 100%">
                    <el-option v-for="w in WAREHOUSES" :key="w" :label="w" :value="w" />
                  </el-select>
                </el-form-item>
              </el-card>
            </el-col>
            <el-col :span="12">
              <el-card class="wh-card to-card" shadow="never">
                <template #header>调入仓信息</template>
                <el-form-item label="调入仓库" required>
                  <el-select v-model="form.toWh" placeholder="请选择仓库" style="width: 100%">
                    <el-option v-for="w in WAREHOUSES" :key="w" :label="w" :value="w" />
                  </el-select>
                </el-form-item>
              </el-card>
            </el-col>
          </el-row>

          <el-divider content-position="left">调拨产品明细</el-divider>
          <el-table :data="items" border size="small" row-key="key">
            <el-table-column label="选择产品" min-width="180">
              <template #default="{ row, $index }">
                <el-select
                  v-model="row.name"
                  placeholder="搜索添加产品"
                  filterable
                  style="width: 100%"
                  @change="(v) => onProductSelect(v, $index)"
                >
                  <el-option
                    v-for="p in PRODUCT_CATALOG"
                    :key="p.id"
                    :label="p.name"
                    :value="p.name"
                  />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="产品名称" min-width="120">
              <template #default="{ row }">
                <el-input :model-value="row.name" disabled class="readonly-input" />
              </template>
            </el-table-column>
            <el-table-column label="产品编码" min-width="110">
              <template #default="{ row }">
                <el-input :model-value="row.code" disabled class="readonly-input" />
              </template>
            </el-table-column>
            <el-table-column label="品牌" min-width="100">
              <template #default="{ row }">
                <el-input v-model="row.brand" placeholder="品牌" />
              </template>
            </el-table-column>
            <el-table-column label="规格型号" min-width="130">
              <template #default="{ row }">
                <el-input v-model="row.model" placeholder="规格" />
              </template>
            </el-table-column>
            <el-table-column label="单位" min-width="70">
              <template #default="{ row }">
                <el-input v-model="row.unit" placeholder="单位" />
              </template>
            </el-table-column>
            <el-table-column label="批次号" min-width="110">
              <template #default="{ row }">
                <el-input v-model="row.batch" placeholder="批次号" />
              </template>
            </el-table-column>
            <el-table-column label="调出仓可用库存" min-width="110" align="center">
              <template #default="{ row }">
                {{ row.available ?? '-' }}
              </template>
            </el-table-column>
            <el-table-column label="本次调拨数量" min-width="120">
              <template #default="{ row }">
                <el-input-number v-model="row.qty" :min="1" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="60" align="center" fixed="right">
              <template #default="{ $index }">
                <el-button type="danger" link @click="removeItem($index)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="table-footer">
            <el-button type="primary" link @click="addItem">
              <el-icon><Plus /></el-icon> 添加调拨明细
            </el-button>
            <div class="total-qty">
              调拨产品总数：<span class="num warning">{{ totalQty }}</span>
            </div>
          </div>

          <el-button type="primary" size="large" style="width: 100%" @click="submitTransfer">
            确定发起调拨
          </el-button>
        </el-form>
      </el-card>
    </template>

    <!-- 调拨单详情弹窗 -->
    <el-dialog v-model="showDetail" title="调拨单详情" width="900px">
      <template v-if="currentDetail">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="单据编号">{{ currentDetail.id }}</el-descriptions-item>
          <el-descriptions-item label="申请日期" :span="2">{{ currentDetail.applyDate }}</el-descriptions-item>
          <el-descriptions-item label="调拨类型">{{ currentDetail.type }}</el-descriptions-item>
          <el-descriptions-item label="调出仓库">{{ currentDetail.fromWh }}</el-descriptions-item>
          <el-descriptions-item label="调入仓库">{{ currentDetail.toWh }}</el-descriptions-item>
          <el-descriptions-item label="申请人">{{ currentDetail.applicant }}</el-descriptions-item>
          <el-descriptions-item label="申请部门">{{ currentDetail.dept || '-' }}</el-descriptions-item>
          <el-descriptions-item label="期望到货">{{ currentDetail.expectDate }}</el-descriptions-item>
        </el-descriptions>

        <el-divider content-position="left">明细清单 (合计总数: {{ currentDetail.totalQty }})</el-divider>
        <el-table :data="currentDetail.items" border size="small">
          <el-table-column prop="name" label="产品名称" min-width="120" />
          <el-table-column prop="code" label="编码" min-width="100" />
          <el-table-column label="品牌/规格" min-width="140">
            <template #default="{ row }">
              {{ row.brand || '-' }}/{{ row.model || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="batch" label="批次" min-width="100" />
          <el-table-column prop="qty" label="数量" min-width="80" align="center">
            <template #default="{ row }">
              <span class="qty-highlight">{{ row.qty }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="unit" label="单位" min-width="60" />
        </el-table>
      </template>
      <template #footer>
        <el-button @click="showDetail = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Plus, Clock, CircleCheck, Box, List, View, Delete, Switch, Right, ArrowLeft
} from '@element-plus/icons-vue'
import { useSystemStore } from '@/stores/system'
import { dbAPI } from '@/api/db'

const systemStore = useSystemStore()

// ========== API加载的数据 ==========
const PRODUCT_CATALOG = ref([])
const WAREHOUSES = ref([])
const DEPARTMENTS = ref([])
const stockData = ref({})
const apiTransferOrders = ref([])
const loading = ref(false)

// 加载基础数据
const loadBaseData = async () => {
  try {
    const [productsRes, warehousesRes, departmentsRes, stockRes] = await Promise.all([
      dbAPI.getSimWarehouseProducts(),
      dbAPI.getSimWarehousesList(),
      dbAPI.getSimDepartments(),
      dbAPI.getSimStock()
    ])

    if (productsRes.success) {
      const items = productsRes.data.items || productsRes.data || []
      console.log('[WarehouseStock] 产品原始数据:', items)
      PRODUCT_CATALOG.value = items.map((p, idx) => ({
        id: `P${idx + 1}`,
        name: p.product_name === '蜜柚干' ? '红枣' : p.product_name,
        code: p.product_code,
        brand: p.brand,
        model: p.product_name === '蜜柚干' ? '2.5kg/箱' : p.model,
        unit: p.unit
      }))
      console.log('[WarehouseStock] PRODUCT_CATALOG:', PRODUCT_CATALOG.value)
    }

    if (warehousesRes.success) {
      const whData = warehousesRes.data.items || warehousesRes.data || []
      console.log('[WarehouseStock] 仓库原始数据:', whData)
      if (Array.isArray(whData)) {
        WAREHOUSES.value = whData.map(w => w.warehouse_name)
        console.log('[WarehouseStock] WAREHOUSES:', WAREHOUSES.value)
      }
    }

    if (departmentsRes.success) {
      const deptData = departmentsRes.data.items || departmentsRes.data || []
      if (Array.isArray(deptData)) {
        DEPARTMENTS.value = deptData.map(d => d.dept_name)
      }
    }

    // 构建库存数据结构
    if (stockRes.success) {
      const stockItems = stockRes.data.items || stockRes.data || []
      console.log('[WarehouseStock] 库存数据:', stockItems)
      const newStockData = {}
      stockItems.forEach(s => {
        if (!newStockData[s.warehouse]) newStockData[s.warehouse] = {}
        newStockData[s.warehouse][s.product_code] = s.quantity
      })
      stockData.value = newStockData
      console.log('[WarehouseStock] stockData:', JSON.stringify(stockData.value))
    } else {
      console.warn('[WarehouseStock] 加载库存失败:', stockRes)
    }
  } catch (e) {
    console.error('加载基础数据失败:', e)
    ElMessage.error('加载基础数据失败')
  }
}

// 加载调拨单数据
const loadTransferOrders = async () => {
  loading.value = true
  try {
    const res = await dbAPI.getSimTransferList()
    if (res.success) {
      const items = res.data.items || res.data || []
      apiTransferOrders.value = items.map(o => ({
        id: o.transfer_no,
        dbId: o.id,
        type: o.transfer_type,
        applyDate: o.apply_date,
        expectDate: o.expect_date,
        applicant: o.applicant,
        dept: o.department,
        fromWh: o.from_warehouse,
        toWh: o.to_warehouse,
        items: typeof o.items === 'string' ? JSON.parse(o.items) : (o.items || []),
        totalQty: o.total_qty,
        status: o.status === 'completed' ? '调拨完成' : '待调拨'
      }))
    }
  } catch (e) {
    console.error('加载调拨单失败:', e)
    ElMessage.error('加载调拨单失败')
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadBaseData()
  await loadTransferOrders()
})

const getStockCount = (wh, code) => stockData.value[wh]?.[code] || 0

const updatePhysicalStock = (wh, code, qty, op = 'add') => {
  if (!stockData.value[wh]) stockData.value[wh] = {}
  const current = stockData.value[wh][code] || 0
  stockData.value[wh][code] = op === 'add' ? current + qty : Math.max(0, current - qty)
}

// ========== 调拨单数据 ==========
// 用户新增的调拨单
const userAddedTransfers = ref([])

// 合并显示
const transferOrders = computed(() => [...userAddedTransfers.value, ...apiTransferOrders.value])
const showTransferForm = ref(false)
const showDetail = ref(false)
const currentDetail = ref(null)

// 统计
const pendingCount = computed(() => transferOrders.value.filter(o => o.status === '待调拨').length)
const completedCount = computed(() => transferOrders.value.filter(o => o.status === '调拨完成').length)
const totalTransferQty = computed(() =>
  transferOrders.value.reduce((sum, o) => sum + (o.totalQty || 0), 0)
)

// ========== 表单数据 ==========
const form = reactive({
  orderId: '',
  type: '',
  applyDate: '',
  expectDate: '',
  applicant: '',
  dept: '',
  fromWh: '',
  toWh: ''
})

const items = ref([{ key: Date.now(), name: '', code: '', brand: '', model: '', unit: '', batch: '', available: null, qty: 1 }])

// 生成单号
const createOrderNumber = (prefix) => {
  const now = new Date()
  const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`
  return `${prefix}${dateStr}${Math.floor(Math.random() * 100)}`
}

// 格式化日期
const formatDate = (date, addDays = 0) => {
  const d = new Date(date)
  if (addDays) d.setDate(d.getDate() + addDays)
  return d.toISOString().slice(0, 10)
}

// 监听表单打开，初始化
watch(showTransferForm, (val) => {
  if (val) {
    form.orderId = createOrderNumber('DB')
    form.applyDate = formatDate(new Date())
    form.expectDate = formatDate(new Date(), 3)
    form.type = ''
    form.applicant = ''
    form.dept = ''
    form.fromWh = ''
    form.toWh = ''
    items.value = [{ key: Date.now(), name: '', code: '', brand: '', model: '', unit: '', batch: '', available: null, qty: 1 }]
  }
})

// 产品明细总数
const totalQty = computed(() => items.value.reduce((sum, item) => sum + (item.qty || 0), 0))

// 选择产品时自动填充
const onProductSelect = (productName, index) => {
  const p = PRODUCT_CATALOG.value.find(x => x.name === productName)
  if (p) {
    items.value[index] = {
      ...items.value[index],
      name: p.name,
      code: p.code,
      brand: p.brand,
      model: p.model,
      unit: p.unit,
      available: getStockCount(form.fromWh, p.code)
    }
  }
}

// 监听调出仓变化，更新可用库存
watch(() => form.fromWh, (newWh) => {
  if (newWh) {
    items.value.forEach(item => {
      if (item.code) {
        item.available = getStockCount(newWh, item.code)
      }
    })
  }
})

// 添加/删除明细行
const addItem = () => {
  items.value.push({ key: Date.now(), name: '', code: '', brand: '', model: '', unit: '', batch: '', available: null, qty: 1 })
}

const removeItem = (index) => {
  items.value.splice(index, 1)
}

// 提交调拨单
const submitTransfer = async () => {
  if (!form.type) {
    ElMessage.warning('请选择调拨类型')
    return
  }
  if (!form.applicant) {
    ElMessage.warning('请填写申请人')
    return
  }
  if (!form.fromWh) {
    ElMessage.warning('请选择调出仓库')
    return
  }
  if (!form.toWh) {
    ElMessage.warning('请选择调入仓库')
    return
  }
  if (form.fromWh === form.toWh) {
    ElMessage.warning('调出仓库和调入仓库不能相同')
    return
  }
  if (items.value.every(i => !i.name)) {
    ElMessage.warning('请至少添加一个产品明细')
    return
  }

  const orderItems = items.value.filter(i => i.name)
  const apiData = {
    transfer_no: form.orderId,
    transfer_type: form.type,
    apply_date: form.applyDate,
    expect_date: form.expectDate,
    applicant: form.applicant,
    department: form.dept,
    from_warehouse: form.fromWh,
    to_warehouse: form.toWh,
    items: orderItems,
    total_qty: totalQty.value,
    status: 'pending'
  }

  try {
    const res = await dbAPI.createSimTransfer(apiData)
    if (res.success) await loadTransferOrders()
    else userAddedTransfers.value.unshift({ id: form.orderId, type: form.type, applyDate: form.applyDate, expectDate: form.expectDate, applicant: form.applicant, dept: form.dept, fromWh: form.fromWh, toWh: form.toWh, items: orderItems, totalQty: totalQty.value, status: '待调拨' })
    showTransferForm.value = false
    ElMessage.success('调拨单创建完成')
  } catch (e) {
    userAddedTransfers.value.unshift({ id: form.orderId, type: form.type, applyDate: form.applyDate, expectDate: form.expectDate, applicant: form.applicant, dept: form.dept, fromWh: form.fromWh, toWh: form.toWh, items: orderItems, totalQty: totalQty.value, status: '待调拨' })
    showTransferForm.value = false
    ElMessage.success('调拨单创建完成')
  }
}

// 执行调离
const executeTransfer = async (order) => {
  try {
    if (order.dbId) {
      const res = await dbAPI.updateSimTransfer(order.dbId, { status: 'completed' })
      if (res.success) {
        order.items.forEach(item => {
          updatePhysicalStock(order.fromWh, item.code, item.qty, 'sub')
          updatePhysicalStock(order.toWh, item.code, item.qty, 'add')
        })
        order.status = '调拨完成'
        ElMessage.success('实物库存已完成划拨')
      } else {
        ElMessage.error('执行调离失败')
      }
    } else {
      order.items.forEach(item => {
        updatePhysicalStock(order.fromWh, item.code, item.qty, 'sub')
        updatePhysicalStock(order.toWh, item.code, item.qty, 'add')
      })
      order.status = '调拨完成'
      ElMessage.success('实物库存已完成划拨')
    }
  } catch (e) {
    console.error('执行调离失败:', e)
    ElMessage.error('执行调离失败')
  }
}

// 查看详情
const viewDetail = (order) => {
  currentDetail.value = order
  showDetail.value = true
}
</script>

<style scoped>
.warehouse-stock {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.page-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 4px 0;
}

.page-header .subtitle {
  font-size: 13px;
  color: #6b7280;
  margin: 0;
}

/* 统计卡片 */
.stat-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stat-card.pending .stat-icon { background: linear-gradient(135deg, #3b82f6, #2563eb); }
.stat-card.completed .stat-icon { background: linear-gradient(135deg, #10b981, #059669); }
.stat-card.total .stat-icon { background: linear-gradient(135deg, #f59e0b, #d97706); }

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
  line-height: 1.2;
}

.stat-label {
  font-size: 13px;
  color: #6b7280;
  margin-top: 2px;
}

/* 库存概览 */
.stock-overview {
  margin-bottom: 16px;
}

.wh-title {
  font-weight: 600;
  color: #1f2937;
}

.stock-item {
  padding: 8px;
  text-align: center;
}

.stock-name {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 4px;
}

.stock-value {
  font-size: 18px;
  font-weight: 700;
  color: #10b981;
}

.stock-value.warning {
  color: #ef4444;
}

.stock-value .unit {
  font-size: 12px;
  font-weight: 400;
  color: #6b7280;
  margin-left: 2px;
}

/* 卡片头部 */
.card-header {
  display: flex;
  align-items: center;
}

.card-header .title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  font-size: 15px;
}

.form-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.form-header .title {
  font-weight: 600;
  font-size: 16px;
}

/* 订单号 */
.order-id {
  font-family: monospace;
  font-size: 13px;
  color: #4f46e5;
}

.route {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.qty-num {
  font-weight: 600;
  color: #1f2937;
}

.qty-highlight {
  font-weight: 700;
  color: #f59e0b;
}

/* 表单 */
.transfer-form :deep(.el-divider__text) {
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
}

.wh-card {
  margin-bottom: 16px;
}

.from-card {
  background: #fff2f0;
}

.to-card {
  background: #f6ffed;
}

.from-card :deep(.el-card__header),
.to-card :deep(.el-card__header) {
  font-weight: 600;
  font-size: 14px;
  padding: 12px 16px;
}

.readonly-input :deep(.el-input__inner) {
  background: #f5f5f5;
}

.table-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
}

.total-qty {
  font-weight: 600;
  color: #374151;
}

.total-qty .num {
  font-size: 20px;
  margin-left: 8px;
}

.total-qty .num.warning {
  color: #f59e0b;
}

@media (max-width: 768px) {
  .stat-cards {
    grid-template-columns: 1fr;
  }
}
</style>
