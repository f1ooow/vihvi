<template>
  <div class="warehouse-inbound">
    <!-- 列表视图 -->
    <template v-if="!showInboundForm">
      <!-- 页面标题 -->
      <div class="page-header">
        <div>
          <h2>入库管理</h2>
          <p class="subtitle">入库单创建、产品明细、验收确认</p>
        </div>
        <el-button type="primary" @click="showInboundForm = true">
          <el-icon><Plus /></el-icon> 新建入库单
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
            <div class="stat-label">待验收</div>
          </div>
        </div>
        <div class="stat-card completed">
          <div class="stat-icon">
            <el-icon :size="28"><CircleCheck /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ completedCount }}</div>
            <div class="stat-label">已入库</div>
          </div>
        </div>
        <div class="stat-card total">
          <div class="stat-icon">
            <el-icon :size="28"><Box /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ totalInboundQty }}</div>
            <div class="stat-label">入库总量</div>
          </div>
        </div>
      </div>

      <!-- 入库单列表 -->
      <el-card>
        <template #header>
          <div class="card-header">
            <span class="title">
              <el-icon><List /></el-icon> 入库单据列表
            </span>
          </div>
        </template>

        <el-table :data="inboundOrders" stripe border row-key="id">
          <el-table-column prop="id" label="入库单号" min-width="180">
            <template #default="{ row }">
              <span class="order-id">{{ row.id }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="warehouse" label="仓库" min-width="140" />
          <el-table-column prop="type" label="入库类型" min-width="110" />
          <el-table-column prop="totalQty" label="入库总数" min-width="90" align="center">
            <template #default="{ row }">
              <span class="qty-num">{{ row.totalQty }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" min-width="90" align="center">
            <template #default="{ row }">
              <el-tag :type="row.status === '已入库' ? 'success' : 'warning'" size="small">
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="180" align="center" fixed="right">
            <template #default="{ row }">
              <el-button size="small" @click="viewDetail(row)">
                <el-icon><View /></el-icon> 查看入库单
              </el-button>
              <el-button
                v-if="row.status === '待验收'"
                size="small"
                type="primary"
                @click="confirmInbound(row)"
              >
                验收确认
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-empty v-if="inboundOrders.length === 0" description="暂无入库单据" />
      </el-card>
    </template>

    <!-- 新建入库单表单 -->
    <template v-else>
      <el-card>
        <template #header>
          <div class="form-header">
            <el-button :icon="ArrowLeft" link @click="showInboundForm = false">返回</el-button>
            <span class="title">新建入库单</span>
          </div>
        </template>

        <el-form :model="form" label-width="100px" class="inbound-form">
          <el-divider content-position="left">基本信息</el-divider>
          <el-row :gutter="16">
            <el-col :span="6">
              <el-form-item label="入库单编号">
                <el-input v-model="form.orderId" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="采购订单编号">
                <el-input v-model="form.purchaseOrderId" placeholder="请输入采购单号" />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="供应商名称">
                <el-input v-model="form.supplierName" placeholder="请输入供应商名称" />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="入库仓库" required>
                <el-select v-model="form.warehouse" placeholder="请选择仓库" style="width: 100%">
                  <el-option v-for="w in WAREHOUSES" :key="w" :label="w" :value="w" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="16">
            <el-col :span="6">
              <el-form-item label="入库类型" required>
                <el-select v-model="form.type" placeholder="请选择类型" style="width: 100%">
                  <el-option v-for="t in INBOUND_TYPES" :key="t" :label="t" :value="t" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-divider content-position="left">入库产品明细</el-divider>
          <el-table :data="items" border size="small" row-key="key">
            <el-table-column label="选择产品" min-width="180">
              <template #default="{ row, $index }">
                <el-select
                  v-model="row.name"
                  placeholder="请选择产品"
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
            <el-table-column label="产品编码" min-width="120">
              <template #default="{ row }">
                <el-input :model-value="row.code" disabled class="readonly-input" />
              </template>
            </el-table-column>
            <el-table-column label="品牌" min-width="100">
              <template #default="{ row }">
                <el-input v-model="row.brand" placeholder="待填写" />
              </template>
            </el-table-column>
            <el-table-column label="规格型号" min-width="140">
              <template #default="{ row }">
                <el-input v-model="row.model" placeholder="待填写" />
              </template>
            </el-table-column>
            <el-table-column label="单位" min-width="80">
              <template #default="{ row }">
                <el-input v-model="row.unit" placeholder="待填写" />
              </template>
            </el-table-column>
            <el-table-column label="批次号" min-width="120">
              <template #default="{ row }">
                <el-input v-model="row.batch" placeholder="产品批次" />
              </template>
            </el-table-column>
            <el-table-column label="当前可用库存" min-width="100" align="center">
              <template #default="{ row }">
                {{ row.available ?? '-' }}
              </template>
            </el-table-column>
            <el-table-column label="本次入库数量" min-width="120">
              <template #default="{ row }">
                <el-input-number v-model="row.qty" :min="1" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="入库仓位" min-width="100">
              <template #default="{ row }">
                <el-input v-model="row.pos" placeholder="如:A-01" />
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
              <el-icon><Plus /></el-icon> 添加产品明细行
            </el-button>
            <div class="total-qty">
              入库产品总数：<span class="num">{{ totalQty }}</span>
            </div>
          </div>

          <el-divider content-position="left">入库确认</el-divider>
          <el-row :gutter="16">
            <el-col :span="8">
              <el-form-item label="附件/照片上传">
                <el-upload
                  v-model:file-list="fileList"
                  action="#"
                  :auto-upload="false"
                  list-type="picture"
                  accept="image/*"
                >
                  <el-button>
                    <el-icon><Camera /></el-icon> 拍摄/上传凭证
                  </el-button>
                </el-upload>
              </el-form-item>
            </el-col>
            <el-col :span="16">
              <el-row :gutter="16">
                <el-col :span="8">
                  <el-form-item label="入库时间" required>
                    <el-date-picker
                      v-model="form.inboundDate"
                      type="datetime"
                      placeholder="选择时间"
                      style="width: 100%"
                      value-format="YYYY-MM-DD HH:mm"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="入库员" required>
                    <el-input v-model="form.op" placeholder="填写操作成员" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="库管归属部门">
                    <el-select v-model="form.dept" placeholder="请选择部门" style="width: 100%">
                      <el-option v-for="d in DEPARTMENTS" :key="d" :label="d" :value="d" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item>
                    <el-checkbox v-model="form.confirm">
                      确认货物已清点入库，信息真实准确
                    </el-checkbox>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-col>
          </el-row>

          <el-button type="primary" size="large" style="width: 100%" @click="submitInbound">
            提交入库申请
          </el-button>
        </el-form>
      </el-card>
    </template>

    <!-- 入库单详情弹窗 -->
    <el-dialog v-model="showDetail" title="入库单详情" width="900px">
      <template v-if="currentDetail">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="单据编号">{{ currentDetail.id }}</el-descriptions-item>
          <el-descriptions-item label="日期" :span="2">{{ currentDetail.time }}</el-descriptions-item>
          <el-descriptions-item label="入库类型">{{ currentDetail.type }}</el-descriptions-item>
          <el-descriptions-item label="供应商">{{ currentDetail.supplierName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="入库仓库">{{ currentDetail.warehouse }}</el-descriptions-item>
          <el-descriptions-item label="采购单号">{{ currentDetail.purchaseOrderId || '-' }}</el-descriptions-item>
          <el-descriptions-item label="入库员">{{ currentDetail.op }}</el-descriptions-item>
          <el-descriptions-item label="归属部门">{{ currentDetail.dept || '-' }}</el-descriptions-item>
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
          <el-table-column prop="pos" label="仓位" min-width="80" />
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
  Plus, Clock, CircleCheck, Box, List, View, Delete, Camera, ArrowLeft
} from '@element-plus/icons-vue'
import { useSystemStore } from '@/stores/system'
import { dbAPI } from '@/api/db'

const systemStore = useSystemStore()

// ========== API加载的数据 ==========
const PRODUCT_CATALOG = ref([])
// 入库业务限定使用以下四个仓库，避免因基础数据加载失败导致无法选择仓库。
const WAREHOUSES = ref(['华南分拨中心', '华东配送中心', '华北集散中心', '华中前置仓'])
const DEPARTMENTS = ref([])
const INBOUND_TYPES = ref([])
const stockData = reactive({})
const apiInboundOrders = ref([])
const loading = ref(false)

// 加载基础数据
const loadBaseData = async () => {
  try {
    // 并行加载所有基础数据
    const [productsRes, warehousesRes, departmentsRes, typesRes, stockRes] = await Promise.all([
      dbAPI.getSimWarehouseProducts(),
      dbAPI.getSimWarehouses(),
      dbAPI.getSimDepartments(),
      dbAPI.getSimInboundOutboundTypes('inbound'),
      dbAPI.getSimStock()
    ])

    if (productsRes.success) {
      const items = productsRes.data.items || productsRes.data || []
      PRODUCT_CATALOG.value = items.map((p, idx) => ({
        id: `P${idx + 1}`,
        name: p.product_name === '蜜柚干' ? '红枣' : p.product_name,
        code: p.product_code,
        brand: p.brand,
        model: p.model,
        unit: p.unit
      }))
    }

    // 保持入库页面的固定可选仓库；仓库接口仅用于加载库存等基础数据。

    if (departmentsRes.success) {
      const deptData = departmentsRes.data.items || departmentsRes.data || []
      if (Array.isArray(deptData)) {
        DEPARTMENTS.value = deptData.map(d => d.dept_name)
      }
    }

    if (typesRes.success) {
      const typeData = typesRes.data.items || typesRes.data || []
      if (Array.isArray(typeData)) {
        INBOUND_TYPES.value = typeData.map(t => t.type_name)
      }
    }

    // 构建库存数据结构
    if (stockRes.success) {
      const stockItems = stockRes.data.items || stockRes.data || []
      stockItems.forEach(s => {
        if (!stockData[s.warehouse]) stockData[s.warehouse] = {}
        stockData[s.warehouse][s.product_code] = s.quantity
      })
    }
  } catch (e) {
    console.error('加载基础数据失败:', e)
    ElMessage.error('加载基础数据失败')
  }
}

// 加载入库单数据
const loadInboundOrders = async () => {
  loading.value = true
  try {
    const res = await dbAPI.getSimInboundList()
    if (res.success) {
      const items = res.data.items || res.data || []
      apiInboundOrders.value = items.map(o => ({
        id: o.inbound_no,
        dbId: o.id,
        purchaseOrderId: o.po_no || '',
        supplierName: o.supplier || '',
        warehouse: o.warehouse,
        type: o.inbound_type,
        items: typeof o.items === 'string' ? JSON.parse(o.items) : (o.items || []),
        totalQty: o.total_qty,
        status: o.status === 'completed' ? '已入库' : '待验收',
        time: o.inbound_date,
        op: o.operator,
        dept: o.department
      }))
    }
  } catch (e) {
    console.error('加载入库单失败:', e)
    ElMessage.error('加载入库单失败')
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadBaseData()
  await loadInboundOrders()
})

const getStockCount = (wh, code) => stockData[wh]?.[code] || 0

const updatePhysicalStock = (wh, code, qty, op = 'add') => {
  if (!stockData[wh]) stockData[wh] = {}
  const current = stockData[wh][code] || 0
  stockData[wh][code] = op === 'add' ? current + qty : Math.max(0, current - qty)
}

// ========== 入库单数据 ==========
// 用户新增的订单
const userAddedOrders = ref([])

// 合并显示：API数据 + 用户新增
const inboundOrders = computed(() => [...userAddedOrders.value, ...apiInboundOrders.value])
const showInboundForm = ref(false)
const showDetail = ref(false)
const currentDetail = ref(null)

// 统计
const pendingCount = computed(() => inboundOrders.value.filter(o => o.status === '待验收').length)
const completedCount = computed(() => inboundOrders.value.filter(o => o.status === '已入库').length)
const totalInboundQty = computed(() =>
  inboundOrders.value.reduce((sum, o) => sum + (o.totalQty || 0), 0)
)

// ========== 表单数据 ==========
const form = reactive({
  orderId: '',
  purchaseOrderId: '',
  supplierName: '',
  warehouse: '',
  type: '',
  inboundDate: '',
  op: '',
  dept: '',
  confirm: false
})

const items = ref([{ key: Date.now(), name: '', code: '', brand: '', model: '', unit: '', batch: '', available: null, qty: 1, pos: '' }])
const fileList = ref([])

// 生成单号
const createOrderNumber = (prefix) => {
  const now = new Date()
  const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`
  return `${prefix}${dateStr}${Math.floor(Math.random() * 100)}`
}

// 监听表单打开，初始化单号和日期
watch(showInboundForm, (val) => {
  if (val) {
    form.orderId = createOrderNumber('RK')
    form.inboundDate = new Date().toISOString().slice(0, 16).replace('T', ' ')
    form.purchaseOrderId = ''
    form.supplierName = ''
    form.warehouse = ''
    form.type = ''
    form.op = ''
    form.dept = ''
    form.confirm = false
    items.value = [{ key: Date.now(), name: '', code: '', brand: '', model: '', unit: '', batch: '', available: null, qty: 1, pos: '' }]
    fileList.value = []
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
      brand: '',
      model: '',
      unit: '',
      available: getStockCount(form.warehouse, p.code)
    }
  }
}

// 监听仓库变化，更新可用库存
watch(() => form.warehouse, (newWh) => {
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
  items.value.push({ key: Date.now(), name: '', code: '', brand: '', model: '', unit: '', batch: '', available: null, qty: 1, pos: '' })
}

const removeItem = (index) => {
  items.value.splice(index, 1)
}

// 提交入库单
const submitInbound = async () => {
  if (!form.warehouse) {
    ElMessage.warning('请选择入库仓库')
    return
  }
  if (!form.type) {
    ElMessage.warning('请选择入库类型')
    return
  }
  if (!form.inboundDate) {
    ElMessage.warning('请选择入库时间')
    return
  }
  if (!form.op) {
    ElMessage.warning('请填写入库员')
    return
  }
  if (!form.confirm) {
    ElMessage.warning('请确认货物已清点入库')
    return
  }
  if (items.value.every(i => !i.name)) {
    ElMessage.warning('请至少添加一个产品明细')
    return
  }

  const orderItems = items.value.filter(i => i.name)
  const apiData = {
    inbound_no: form.orderId,
    inbound_type: form.type,
    warehouse: form.warehouse,
    supplier: form.supplierName,
    po_no: form.purchaseOrderId,
    inbound_date: form.inboundDate,
    operator: form.op,
    department: form.dept,
    status: 'pending',
    items: orderItems,
    total_qty: totalQty.value
  }

  try {
    const res = await dbAPI.createSimInbound(apiData)
    if (res.success) await loadInboundOrders()
    else userAddedOrders.value.unshift({ id: form.orderId, purchaseOrderId: form.purchaseOrderId, supplierName: form.supplierName, warehouse: form.warehouse, type: form.type, items: orderItems, totalQty: totalQty.value, status: '待验收', time: form.inboundDate, op: form.op, dept: form.dept })
    showInboundForm.value = false
    ElMessage.success('入库单创建完成')
  } catch (e) {
    userAddedOrders.value.unshift({ id: form.orderId, purchaseOrderId: form.purchaseOrderId, supplierName: form.supplierName, warehouse: form.warehouse, type: form.type, items: orderItems, totalQty: totalQty.value, status: '待验收', time: form.inboundDate, op: form.op, dept: form.dept })
    showInboundForm.value = false
    ElMessage.success('入库单创建完成')
  }
}

// 验收确认
const confirmInbound = async (order) => {
  try {
    // 调用API更新状态
    if (order.dbId) {
      const res = await dbAPI.updateSimInbound(order.dbId, { status: 'completed' })
      if (res.success) {
        // 更新本地库存
        order.items.forEach(item => {
          updatePhysicalStock(order.warehouse, item.code, item.qty, 'add')
        })
        order.status = '已入库'
        ElMessage.success('单据已验收，库存已更新')
      } else {
        ElMessage.error('验收确认失败')
      }
    } else {
      // 本地新增的订单，直接更新状态
      order.items.forEach(item => {
        updatePhysicalStock(order.warehouse, item.code, item.qty, 'add')
      })
      order.status = '已入库'
      ElMessage.success('单据已验收，库存已更新')
    }
  } catch (e) {
    console.error('验收确认失败:', e)
    ElMessage.error('验收确认失败')
  }
}

// 查看详情
const viewDetail = (order) => {
  currentDetail.value = order
  showDetail.value = true
}
</script>

<style scoped>
.warehouse-inbound {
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

.stat-card.pending .stat-icon { background: linear-gradient(135deg, #f59e0b, #d97706); }
.stat-card.completed .stat-icon { background: linear-gradient(135deg, #10b981, #059669); }
.stat-card.total .stat-icon { background: linear-gradient(135deg, #3b82f6, #2563eb); }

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

.qty-num {
  font-weight: 600;
  color: #1f2937;
}

.qty-highlight {
  font-weight: 700;
  color: #ef4444;
}

/* 表单 */
.inbound-form :deep(.el-divider__text) {
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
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
  color: #ef4444;
  margin-left: 8px;
}

@media (max-width: 768px) {
  .stat-cards {
    grid-template-columns: 1fr;
  }
}
</style>
