<template>
  <div class="warehouse-stock">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>在库管理</h2>
      <p class="subtitle">库存监控、补货管理与账实核对</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card total">
        <div class="stat-icon">
          <el-icon :size="28"><Box /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ totalStock }}</div>
          <div class="stat-label">库存总量 (箱)</div>
        </div>
      </div>
      <div class="stat-card warning">
        <div class="stat-icon">
          <el-icon :size="28"><Warning /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ warningCount }}</div>
          <div class="stat-label">库存预警</div>
        </div>
      </div>
      <div class="stat-card replenish">
        <div class="stat-icon">
          <el-icon :size="28"><RefreshRight /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ pendingReplenishCount }}</div>
          <div class="stat-label">待补货</div>
        </div>
      </div>
    </div>

    <!-- 库存列表 -->
    <el-card class="stock-card">
      <template #header>
        <div class="card-header">
          <span class="title">
            <el-icon><List /></el-icon> 库存信息列表
          </span>
          <el-radio-group v-model="stockFilter" size="small">
            <el-radio-button value="all">全部</el-radio-button>
            <el-radio-button value="warning">库存预警</el-radio-button>
            <el-radio-button value="replenishing">补货中</el-radio-button>
          </el-radio-group>
        </div>
      </template>

      <el-table :data="filteredStock" stripe border>
        <el-table-column prop="product" label="产品名称" min-width="160">
          <template #default="{ row }">
            <div class="product-cell">
              <span class="product-name">{{ row.product }}</span>
              <el-tag v-if="row.stock < 10" type="danger" size="small">
                库存不足
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="spec" label="规格参数" min-width="140">
          <template #default="{ row }">
            <span class="spec-text">{{ row.packageType }} / {{ row.size }}cm</span>
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="当前库存" min-width="100" align="center">
          <template #default="{ row }">
            <span :class="['stock-num', { warning: row.stock < 10 }]">{{ row.stock }} 箱</span>
          </template>
        </el-table-column>
        <el-table-column prop="location" label="货位" min-width="100">
          <template #default="{ row }">
            <el-tag size="small" effect="plain">{{ row.location }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="expiryDate" label="保质期至" min-width="110" />
        <el-table-column prop="status" label="状态" min-width="90" align="center">
          <template #default="{ row }">
            <el-tag
              :type="row.status === '正常' ? 'success' : (row.status === '补货中' ? 'warning' : 'danger')"
              size="small"
            >
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="180" align="center" fixed="right">
          <template #default="{ row }">
            <div class="action-links">
              <el-button
                v-if="row.stock < 10 && row.status !== '补货中'"
                type="primary"
                link
                @click="openReplenishForm(row)"
              >
                创建补货单
              </el-button>
              <el-button
                v-if="row.status === '补货中'"
                type="info"
                link
                @click="viewReplenishRecord(row)"
              >
                查看补货单
              </el-button>
              <el-button
                v-if="row.status === '补货中'"
                type="success"
                link
                @click="openActualStockForm(row)"
              >
                录入库存
              </el-button>
              <span v-if="row.stock >= 10 && row.status !== '补货中'" class="no-action">-</span>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 创建补货单弹窗 -->
    <el-dialog
      v-model="showReplenishForm"
      title="创建补货单"
      width="550px"
      :close-on-click-modal="false"
    >
      <el-form :model="replenishForm" label-width="100px" class="replenish-form">
        <el-form-item label="待补货产品">
          <el-input v-model="replenishForm.product" disabled />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="当前库存">
              <el-input :model-value="replenishForm.currentStock + ' 箱'" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="当前缺口">
              <el-input :model-value="replenishForm.gap + ' 箱'" disabled class="gap-input" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="源货位">
              <el-select v-model="replenishForm.sourceLocation" style="width: 100%">
                <el-option value="A-01-01" label="A-01-01 (存储区)" />
                <el-option value="A-01-02" label="A-01-02 (存储区)" />
                <el-option value="A-02-01" label="A-02-01 (存储区)" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="目标货位">
              <el-input v-model="replenishForm.targetLocation" disabled />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="单件重量">
              <el-input v-model="replenishForm.weight" disabled>
                <template #suffix>kg</template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="包装尺寸">
              <el-input v-model="replenishForm.size" disabled>
                <template #suffix>cm</template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="本次补货数量" required>
          <el-input-number
            v-model="replenishForm.quantity"
            :min="1"
            :max="100"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showReplenishForm = false">取消</el-button>
        <el-button type="primary" @click="submitReplenish">
          <el-icon><CircleCheck /></el-icon> 确认并生成补货单
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看补货单详情弹窗 -->
    <el-dialog
      v-model="showReplenishDetail"
      title="补货单详情"
      width="500px"
    >
      <div class="replenish-detail" v-if="currentReplenish">
        <div class="detail-header">
          <div class="replenish-no">
            <span class="label">补货单号</span>
            <span class="value">{{ currentReplenish.replenishNo }}</span>
          </div>
          <el-tag type="warning" size="large">补货中</el-tag>
        </div>

        <el-descriptions :column="2" border class="detail-desc">
          <el-descriptions-item label="产品名称">{{ currentReplenish.product }}</el-descriptions-item>
          <el-descriptions-item label="补货数量">
            <span class="highlight">{{ currentReplenish.quantity }} 箱</span>
          </el-descriptions-item>
          <el-descriptions-item label="源货位">{{ currentReplenish.sourceLocation }}</el-descriptions-item>
          <el-descriptions-item label="目标货位">{{ currentReplenish.targetLocation }}</el-descriptions-item>
          <el-descriptions-item label="单件重量">{{ currentReplenish.weight }} kg</el-descriptions-item>
          <el-descriptions-item label="包装尺寸">{{ currentReplenish.size }} cm</el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="2">{{ currentReplenish.createTime }}</el-descriptions-item>
          <el-descriptions-item label="操作人员" :span="2">{{ currentReplenish.operator }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <template #footer>
        <el-button type="primary" @click="showReplenishDetail = false">关闭预览</el-button>
      </template>
    </el-dialog>

    <!-- 录入实际库存弹窗 -->
    <el-dialog
      v-model="showActualStockForm"
      title="录入实际库存"
      width="400px"
      :close-on-click-modal="false"
    >
      <div class="actual-stock-form">
        <div class="form-header">
          <span class="product-name">{{ actualStockForm.product }}</span>
          <span class="location">货位：{{ actualStockForm.location }}</span>
        </div>

        <div class="stock-compare">
          <div class="compare-item">
            <span class="label">账面库存</span>
            <span class="value book">{{ actualStockForm.bookStock }} 箱</span>
          </div>
          <el-icon :size="24" class="arrow"><ArrowRight /></el-icon>
          <div class="compare-item">
            <span class="label">实际库存</span>
            <el-input-number
              v-model="actualStockForm.actualStock"
              :min="0"
              :max="9999"
              size="large"
            />
          </div>
        </div>

        <div class="diff-info" v-if="stockDiff !== 0">
          <el-alert
            :type="stockDiff > 0 ? 'success' : 'warning'"
            :title="stockDiff > 0 ? `盘盈 ${stockDiff} 箱` : `盘亏 ${Math.abs(stockDiff)} 箱`"
            :closable="false"
            show-icon
          />
        </div>
      </div>

      <template #footer>
        <el-button @click="showActualStockForm = false">取消</el-button>
        <el-button type="primary" @click="submitActualStock">
          <el-icon><CircleCheck /></el-icon> 确认提交
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Box, Warning, RefreshRight, List, CircleCheck, ArrowRight } from '@element-plus/icons-vue'
import { useSystemStore } from '@/stores/system'

const systemStore = useSystemStore()

// 筛选
const stockFilter = ref('all')

// 库存数据 - 使用 computed 实现年份动态化
const stockList = computed(() => {
  const year = systemStore.systemYear
  const nextYear = year + 1
  return [
    {
      id: 1,
      product: '蜜柚干',
      packageType: '箱装',
      size: '35×25×18',
      weight: 2.5,
      stock: 8,
      location: 'B-01-01',
      expiryDate: `${nextYear}-01-15`,
      status: '库存不足',
      replenishRecord: null
    },
    {
      id: 2,
      product: '蜜柚干',
      packageType: '箱装',
      size: '35×25×18',
      weight: 2.5,
      stock: 6,
      location: 'B-01-02',
      expiryDate: `${nextYear}-01-12`,
      status: '补货中',
      replenishRecord: {
        replenishNo: `RP-${year}-0122-001`,
        product: '蜜柚干',
        quantity: 20,
        sourceLocation: 'A-01-01',
        targetLocation: 'B-01-02',
        weight: 2.5,
        size: '35×25×18',
        createTime: `${year}-01-22 09:30`,
        operator: '张明'
      }
    },
    {
      id: 3,
      product: '蜜柚干',
      packageType: '箱装',
      size: '35×25×18',
      weight: 2.5,
      stock: 450,
      location: 'A-01-01',
      expiryDate: `${nextYear}-01-15`,
      status: '正常',
      replenishRecord: null
    },
    {
      id: 4,
      product: '蜜柚干',
      packageType: '箱装',
      size: '35×25×18',
      weight: 2.5,
      stock: 598,
      location: 'A-01-02',
      expiryDate: `${nextYear}-01-12`,
      status: '正常',
      replenishRecord: null
    },
    {
      id: 5,
      product: '蜜柚干',
      packageType: '箱装',
      size: '35×25×18',
      weight: 2.5,
      stock: 5,
      location: 'B-02-01',
      expiryDate: `${nextYear}-01-10`,
      status: '库存不足',
      replenishRecord: null
    }
  ]
})

// 统计数据
const totalStock = computed(() => stockList.value.reduce((sum, item) => sum + item.stock, 0))
const warningCount = computed(() => stockList.value.filter(s => s.stock < 10).length)
const pendingReplenishCount = computed(() => stockList.value.filter(s => s.status === '补货中').length)

// 筛选后的库存
const filteredStock = computed(() => {
  if (stockFilter.value === 'all') return stockList.value
  if (stockFilter.value === 'warning') return stockList.value.filter(s => s.stock < 10)
  return stockList.value.filter(s => s.status === '补货中')
})

// 补货表单
const showReplenishForm = ref(false)
const replenishForm = reactive({
  stockId: 0,
  product: '',
  currentStock: 0,
  gap: 0,
  sourceLocation: 'A-01-01',
  targetLocation: '',
  weight: '',
  size: '',
  quantity: 20
})

// 补货单详情
const showReplenishDetail = ref(false)
const currentReplenish = ref(null)

// 实际库存录入
const showActualStockForm = ref(false)
const actualStockForm = reactive({
  stockId: 0,
  product: '',
  location: '',
  bookStock: 0,
  actualStock: 0
})

// 库存差异
const stockDiff = computed(() => actualStockForm.actualStock - actualStockForm.bookStock)

// 打开补货表单
const openReplenishForm = (stock) => {
  replenishForm.stockId = stock.id
  replenishForm.product = stock.product
  replenishForm.currentStock = stock.stock
  replenishForm.gap = 10 - stock.stock
  replenishForm.sourceLocation = 'A-01-01'
  replenishForm.targetLocation = stock.location
  replenishForm.weight = stock.weight
  replenishForm.size = stock.size
  replenishForm.quantity = Math.max(20, 10 - stock.stock)
  showReplenishForm.value = true
}

// 提交补货单
const submitReplenish = () => {
  const dateStr = systemStore.systemDateISO.replace(/-/g, '').slice(4) // MMDD
  const replenishNo = `RP-${systemStore.systemYear}-${dateStr}-${String(Math.floor(Math.random() * 900) + 100).padStart(3, '0')}`

  // 更新库存状态
  const stock = stockList.value.find(s => s.id === replenishForm.stockId)
  if (stock) {
    stock.status = '补货中'
    stock.replenishRecord = {
      replenishNo,
      product: replenishForm.product,
      quantity: replenishForm.quantity,
      sourceLocation: replenishForm.sourceLocation,
      targetLocation: replenishForm.targetLocation,
      weight: replenishForm.weight,
      size: replenishForm.size,
      createTime: systemStore.systemDateISO + ' ' + new Date().toTimeString().slice(0, 5),
      operator: '张明'
    }
  }

  showReplenishForm.value = false
  ElMessage.success(`补货单 ${replenishNo} 创建成功`)
}

// 查看补货记录
const viewReplenishRecord = (stock) => {
  if (stock.replenishRecord) {
    currentReplenish.value = stock.replenishRecord
    showReplenishDetail.value = true
  }
}

// 打开实际库存录入
const openActualStockForm = (stock) => {
  actualStockForm.stockId = stock.id
  actualStockForm.product = stock.product
  actualStockForm.location = stock.location
  actualStockForm.bookStock = stock.stock + (stock.replenishRecord?.quantity || 0)
  actualStockForm.actualStock = actualStockForm.bookStock
  showActualStockForm.value = true
}

// 提交实际库存
const submitActualStock = () => {
  const stock = stockList.value.find(s => s.id === actualStockForm.stockId)
  if (stock) {
    stock.stock = actualStockForm.actualStock
    stock.status = stock.stock >= 10 ? '正常' : '库存不足'
    stock.replenishRecord = null
  }

  showActualStockForm.value = false
  ElMessage.success('库存已更新，账实核对完成')
}
</script>

<style scoped>
.warehouse-stock {
  padding: 20px;
}

.page-header {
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

.stat-card.total .stat-icon { background: linear-gradient(135deg, #6366f1, #4f46e5); }
.stat-card.warning .stat-icon { background: linear-gradient(135deg, #ef4444, #dc2626); }
.stat-card.replenish .stat-icon { background: linear-gradient(135deg, #f59e0b, #d97706); }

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

/* 库存卡片 */
.stock-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header .title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  font-size: 15px;
}

.product-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: nowrap;
}

.product-cell .product-name {
  white-space: nowrap;
}

.spec-text {
  font-size: 12px;
  color: #6b7280;
}

.stock-num {
  font-weight: 600;
}

.stock-num.warning {
  color: #ef4444;
}

/* 操作链接 */
.action-links {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.action-links .el-button {
  padding: 0;
  font-size: 13px;
}

.no-action {
  color: #d1d5db;
}

/* 补货表单 */
.gap-input :deep(.el-input__inner) {
  color: #ef4444;
  font-weight: 600;
}

/* 补货单详情 */
.replenish-detail {
  padding: 8px 0;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e7eb;
}

.replenish-no .label {
  font-size: 12px;
  color: #9ca3af;
  display: block;
}

.replenish-no .value {
  font-size: 18px;
  font-weight: 700;
  font-family: monospace;
  color: #d97706;
}

.detail-desc .highlight {
  font-weight: 700;
  color: #059669;
}

/* 实际库存录入 */
.actual-stock-form {
  padding: 8px 0;
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e5e7eb;
}

.product-name {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.location {
  font-size: 13px;
  color: #6b7280;
}

.stock-compare {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  padding: 20px;
  background: #f8fafc;
  border-radius: 8px;
}

.compare-item {
  text-align: center;
}

.compare-item .label {
  display: block;
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 8px;
}

.compare-item .value {
  font-size: 24px;
  font-weight: 700;
}

.compare-item .value.book {
  color: #6b7280;
}

.arrow {
  color: #9ca3af;
}

.diff-info {
  margin-top: 16px;
}

@media (max-width: 768px) {
  .stat-cards {
    grid-template-columns: 1fr;
  }
}
</style>
