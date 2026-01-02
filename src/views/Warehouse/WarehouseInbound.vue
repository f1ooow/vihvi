<template>
  <div class="warehouse-inbound">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>入库管理</h2>
      <p class="subtitle">货物入库验收与入库单管理</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card pending">
        <div class="stat-icon">
          <el-icon :size="28"><Clock /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ pendingCount }}</div>
          <div class="stat-label">待处理订单</div>
        </div>
      </div>
      <div class="stat-card today">
        <div class="stat-icon">
          <el-icon :size="28"><Document /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ todayInboundCount }}</div>
          <div class="stat-label">今日入库单</div>
        </div>
      </div>
      <div class="stat-card completed">
        <div class="stat-icon">
          <el-icon :size="28"><CircleCheck /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ completedCount }}</div>
          <div class="stat-label">已完成</div>
        </div>
      </div>
    </div>

    <!-- 订单列表 -->
    <el-card class="order-card">
      <template #header>
        <div class="card-header">
          <span class="title">
            <el-icon><List /></el-icon> 入库订单列表
          </span>
          <el-radio-group v-model="orderFilter" size="small">
            <el-radio-button value="all">全部</el-radio-button>
            <el-radio-button value="pending">待处理</el-radio-button>
            <el-radio-button value="completed">已入库</el-radio-button>
          </el-radio-group>
        </div>
      </template>

      <el-table :data="filteredOrders" stripe border>
        <el-table-column prop="orderId" label="订单编号" min-width="140">
          <template #default="{ row }">
            <span class="order-id">{{ row.orderId }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="supplier" label="供应商" min-width="140" />
        <el-table-column prop="product" label="产品名称" min-width="100" />
        <el-table-column prop="quantity" label="订单数量" min-width="90" align="center">
          <template #default="{ row }">
            {{ row.quantity }} 箱
          </template>
        </el-table-column>
        <el-table-column prop="expectedDate" label="预计到货" min-width="110" />
        <el-table-column prop="status" label="状态" min-width="100" align="center">
          <template #default="{ row }">
            <el-tag
              :type="row.status === '已入库' ? 'success' : (row.status === '待验收' ? 'warning' : 'info')"
              size="small"
            >
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="160" align="center" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === '待验收'"
              type="primary"
              size="small"
              @click="openInboundForm(row)"
            >
              创建入库单
            </el-button>
            <el-button
              v-if="row.status === '已入库'"
              type="info"
              size="small"
              plain
              @click="viewInboundRecord(row)"
            >
              查看入库单
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 创建入库单弹窗 -->
    <el-dialog
      v-model="showInboundForm"
      title="创建入库单"
      width="650px"
      :close-on-click-modal="false"
    >
      <el-form :model="inboundForm" label-width="100px" class="inbound-form">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="供应商">
              <el-input v-model="inboundForm.supplier" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="关联订单">
              <el-input v-model="inboundForm.orderId" disabled />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="产品名称">
              <el-input v-model="inboundForm.product" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="包装形式">
              <el-input v-model="inboundForm.packageType" disabled />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="单件重量">
              <el-input v-model="inboundForm.weight" disabled>
                <template #suffix>kg</template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="包装尺寸">
              <el-input v-model="inboundForm.size" disabled>
                <template #suffix>cm</template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">验收信息</el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="订单数量">
              <el-input :model-value="inboundForm.orderQuantity + ' 箱'" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="验收数量" required>
              <el-input-number
                v-model="inboundForm.acceptQuantity"
                :min="0"
                :max="inboundForm.orderQuantity"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="生产批次号" required>
              <el-input v-model="inboundForm.batchNo" :placeholder="`如：${systemStore.systemYear}0115A`" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="生产日期" required>
              <el-date-picker
                v-model="inboundForm.productionDate"
                type="date"
                placeholder="选择生产日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="保质期至" required>
              <el-date-picker
                v-model="inboundForm.expiryDate"
                type="date"
                placeholder="选择保质期截止"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="存放货位">
              <el-select v-model="inboundForm.location" style="width: 100%">
                <el-option value="A-01-01" label="A-01-01 (存储区)" />
                <el-option value="A-01-02" label="A-01-02 (存储区)" />
                <el-option value="A-02-01" label="A-02-01 (存储区)" />
                <el-option value="B-01-01" label="B-01-01 (拣选区)" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="验收备注">
          <el-input
            v-model="inboundForm.remark"
            type="textarea"
            :rows="2"
            placeholder="可选填验收备注信息"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showInboundForm = false">取消</el-button>
        <el-button type="primary" @click="submitInbound">
          <el-icon><CircleCheck /></el-icon> 创建入库单
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看入库单详情弹窗 -->
    <el-dialog
      v-model="showInboundDetail"
      title="入库单详情"
      width="600px"
    >
      <div class="inbound-detail" v-if="currentInbound">
        <div class="detail-header">
          <div class="inbound-no">
            <span class="label">入库单号</span>
            <span class="value">{{ currentInbound.inboundNo }}</span>
          </div>
          <el-tag type="success" size="large">已入库</el-tag>
        </div>

        <el-descriptions :column="2" border class="detail-desc">
          <el-descriptions-item label="供应商">{{ currentInbound.supplier }}</el-descriptions-item>
          <el-descriptions-item label="关联订单">{{ currentInbound.orderId }}</el-descriptions-item>
          <el-descriptions-item label="产品名称">{{ currentInbound.product }}</el-descriptions-item>
          <el-descriptions-item label="包装形式">{{ currentInbound.packageType }}</el-descriptions-item>
          <el-descriptions-item label="单件重量">{{ currentInbound.weight }} kg</el-descriptions-item>
          <el-descriptions-item label="包装尺寸">{{ currentInbound.size }} cm</el-descriptions-item>
          <el-descriptions-item label="验收数量">
            <span class="highlight">{{ currentInbound.acceptQuantity }} 箱</span>
          </el-descriptions-item>
          <el-descriptions-item label="存放货位">{{ currentInbound.location }}</el-descriptions-item>
          <el-descriptions-item label="生产批次号">{{ currentInbound.batchNo }}</el-descriptions-item>
          <el-descriptions-item label="生产日期">{{ currentInbound.productionDate }}</el-descriptions-item>
          <el-descriptions-item label="保质期至">{{ currentInbound.expiryDate }}</el-descriptions-item>
          <el-descriptions-item label="入库时间">{{ currentInbound.inboundTime }}</el-descriptions-item>
          <el-descriptions-item label="操作人员" :span="2">{{ currentInbound.operator }}</el-descriptions-item>
          <el-descriptions-item label="验收备注" :span="2">{{ currentInbound.remark || '无' }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <template #footer>
        <el-button type="primary" @click="showInboundDetail = false">关闭预览</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Clock, Document, CircleCheck, List } from '@element-plus/icons-vue'
import { useSystemStore } from '@/stores/system'

const systemStore = useSystemStore()

// 订单筛选
const orderFilter = ref('all')

// 订单数据 - 使用 computed 实现年份动态化
const orders = computed(() => {
  const year = systemStore.systemYear
  const nextYear = year + 1
  return [
    {
      orderId: `PO-${year}-0115-001`,
      supplier: '漳州绿源农业合作社',
      product: '蜜柚干',
      quantity: 500,
      expectedDate: `${year}-01-20`,
      status: '待验收',
      packageType: '箱装',
      weight: 2.5,
      size: '35×25×18'
    },
    {
      orderId: `PO-${year}-0115-002`,
      supplier: '平和县蜜柚加工厂',
      product: '蜜柚干',
      quantity: 300,
      expectedDate: `${year}-01-21`,
      status: '待验收',
      packageType: '箱装',
      weight: 2.5,
      size: '35×25×18'
    },
    {
      orderId: `PO-${year}-0112-001`,
      supplier: '漳州绿源农业合作社',
      product: '蜜柚干',
      quantity: 450,
      expectedDate: `${year}-01-18`,
      status: '已入库',
      packageType: '箱装',
      weight: 2.5,
      size: '35×25×18',
      inboundRecord: {
        inboundNo: `IN-${year}-0118-001`,
        acceptQuantity: 450,
        batchNo: `${year}0115A`,
        productionDate: `${year}-01-15`,
        expiryDate: `${nextYear}-01-15`,
        location: 'A-01-01',
        inboundTime: `${year}-01-18 14:30`,
        operator: '张明',
        remark: '验收合格，无破损'
      }
    },
    {
      orderId: `PO-${year}-0110-001`,
      supplier: '南靖土楼食品有限公司',
      product: '蜜柚干',
      quantity: 600,
      expectedDate: `${year}-01-16`,
      status: '已入库',
      packageType: '箱装',
      weight: 2.5,
      size: '35×25×18',
      inboundRecord: {
        inboundNo: `IN-${year}-0116-001`,
        acceptQuantity: 598,
        batchNo: `${year}0112B`,
        productionDate: `${year}-01-12`,
        expiryDate: `${nextYear}-01-12`,
        location: 'A-01-02',
        inboundTime: `${year}-01-16 09:45`,
        operator: '张明',
        remark: '2箱外包装破损，退回'
      }
    }
  ]
})

// 统计数据
const pendingCount = computed(() => orders.value.filter(o => o.status === '待验收').length)
const completedCount = computed(() => orders.value.filter(o => o.status === '已入库').length)
const todayInboundCount = computed(() => {
  return orders.value.filter(o => o.inboundRecord?.inboundTime?.startsWith(systemStore.systemDateISO)).length
})

// 筛选后的订单
const filteredOrders = computed(() => {
  if (orderFilter.value === 'all') return orders.value
  if (orderFilter.value === 'pending') return orders.value.filter(o => o.status === '待验收')
  return orders.value.filter(o => o.status === '已入库')
})

// 入库表单
const showInboundForm = ref(false)
const inboundForm = reactive({
  orderId: '',
  supplier: '',
  product: '',
  packageType: '',
  weight: '',
  size: '',
  orderQuantity: 0,
  acceptQuantity: 0,
  batchNo: '',
  productionDate: '',
  expiryDate: '',
  location: 'A-01-01',
  remark: ''
})

// 入库单详情
const showInboundDetail = ref(false)
const currentInbound = ref(null)

// 打开入库表单
const openInboundForm = (order) => {
  inboundForm.orderId = order.orderId
  inboundForm.supplier = order.supplier
  inboundForm.product = order.product
  inboundForm.packageType = order.packageType
  inboundForm.weight = order.weight
  inboundForm.size = order.size
  inboundForm.orderQuantity = order.quantity
  inboundForm.acceptQuantity = order.quantity
  inboundForm.batchNo = ''
  inboundForm.productionDate = ''
  inboundForm.expiryDate = ''
  inboundForm.location = 'A-01-01'
  inboundForm.remark = ''
  showInboundForm.value = true
}

// 提交入库单
const submitInbound = () => {
  if (!inboundForm.batchNo) {
    ElMessage.warning('请填写生产批次号')
    return
  }
  if (!inboundForm.productionDate) {
    ElMessage.warning('请选择生产日期')
    return
  }
  if (!inboundForm.expiryDate) {
    ElMessage.warning('请选择保质期截止日期')
    return
  }

  // 生成入库单号
  const dateStr = systemStore.systemDateISO.replace(/-/g, '').slice(4) // MMDD
  const inboundNo = `IN-${systemStore.systemYear}-${dateStr}-${String(Math.floor(Math.random() * 900) + 100).padStart(3, '0')}`

  // 更新订单状态
  const order = orders.value.find(o => o.orderId === inboundForm.orderId)
  if (order) {
    order.status = '已入库'
    order.inboundRecord = {
      inboundNo,
      supplier: inboundForm.supplier,
      orderId: inboundForm.orderId,
      product: inboundForm.product,
      packageType: inboundForm.packageType,
      weight: inboundForm.weight,
      size: inboundForm.size,
      acceptQuantity: inboundForm.acceptQuantity,
      batchNo: inboundForm.batchNo,
      productionDate: inboundForm.productionDate,
      expiryDate: inboundForm.expiryDate,
      location: inboundForm.location,
      inboundTime: systemStore.systemDateISO + ' ' + new Date().toTimeString().slice(0, 5),
      operator: '张明',
      remark: inboundForm.remark
    }
  }

  showInboundForm.value = false
  ElMessage.success(`入库单 ${inboundNo} 创建成功`)
}

// 查看入库记录
const viewInboundRecord = (order) => {
  if (order.inboundRecord) {
    currentInbound.value = {
      ...order.inboundRecord,
      supplier: order.supplier,
      orderId: order.orderId,
      product: order.product,
      packageType: order.packageType,
      weight: order.weight,
      size: order.size
    }
    showInboundDetail.value = true
  }
}
</script>

<style scoped>
.warehouse-inbound {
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

.stat-card.pending .stat-icon { background: linear-gradient(135deg, #f59e0b, #d97706); }
.stat-card.today .stat-icon { background: linear-gradient(135deg, #3b82f6, #2563eb); }
.stat-card.completed .stat-icon { background: linear-gradient(135deg, #10b981, #059669); }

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

/* 订单卡片 */
.order-card {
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

.order-id {
  font-family: monospace;
  font-size: 13px;
  color: #4f46e5;
}

/* 入库表单 */
.inbound-form :deep(.el-divider__text) {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
}

/* 入库单详情 */
.inbound-detail {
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

.inbound-no .label {
  font-size: 12px;
  color: #9ca3af;
  display: block;
}

.inbound-no .value {
  font-size: 18px;
  font-weight: 700;
  font-family: monospace;
  color: #1e40af;
}

.detail-desc .highlight {
  font-weight: 700;
  color: #059669;
}

@media (max-width: 768px) {
  .stat-cards {
    grid-template-columns: 1fr;
  }
}
</style>
