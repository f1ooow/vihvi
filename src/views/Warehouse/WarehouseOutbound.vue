<template>
  <div class="warehouse-outbound">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>出库管理</h2>
      <p class="subtitle">订单拣选与出库作业管理</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card pending">
        <div class="stat-icon">
          <el-icon :size="28"><Clock /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ pendingCount }}</div>
          <div class="stat-label">待拣选订单</div>
        </div>
      </div>
      <div class="stat-card picking">
        <div class="stat-icon">
          <el-icon :size="28"><ShoppingCart /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ pickingCount }}</div>
          <div class="stat-label">拣选中</div>
        </div>
      </div>
      <div class="stat-card today">
        <div class="stat-icon">
          <el-icon :size="28"><Van /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ todayOutboundCount }}</div>
          <div class="stat-label">今日出库</div>
        </div>
      </div>
    </div>

    <!-- 订单列表 -->
    <el-card class="order-card">
      <template #header>
        <div class="card-header">
          <span class="title">
            <el-icon><List /></el-icon> 出库订单列表
          </span>
          <el-radio-group v-model="orderFilter" size="small">
            <el-radio-button value="all">全部</el-radio-button>
            <el-radio-button value="pending">待拣选</el-radio-button>
            <el-radio-button value="picking">拣选中</el-radio-button>
            <el-radio-button value="completed">已出库</el-radio-button>
          </el-radio-group>
        </div>
      </template>

      <el-table :data="filteredOrders" stripe border>
        <el-table-column prop="orderId" label="订单编号" min-width="140">
          <template #default="{ row }">
            <span class="order-id">{{ row.orderId }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="customer" label="客户名称" min-width="140" />
        <el-table-column prop="product" label="产品名称" min-width="90" />
        <el-table-column prop="quantity" label="数量" min-width="80" align="center">
          <template #default="{ row }">
            {{ row.quantity }} 箱
          </template>
        </el-table-column>
        <el-table-column prop="deliveryDate" label="要求交货时间" min-width="110" />
        <el-table-column prop="status" label="状态" min-width="90" align="center">
          <template #default="{ row }">
            <el-tag
              :type="getStatusType(row.status)"
              size="small"
            >
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="120" align="center" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === '待拣选'"
              type="primary"
              size="small"
              @click="startPicking(row)"
            >
              去拣选
            </el-button>
            <el-button
              v-if="row.status === '拣选中'"
              type="warning"
              size="small"
              @click="continuePicking(row)"
            >
              继续拣选
            </el-button>
            <el-button
              v-if="row.status === '已出库'"
              type="info"
              size="small"
              plain
              @click="viewOutboundRecord(row)"
            >
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 拣选弹窗 -->
    <el-dialog
      v-model="showPickingDialog"
      title="拣选作业"
      width="600px"
      :close-on-click-modal="false"
    >
      <div class="picking-content" v-if="currentOrder">
        <div class="order-info">
          <div class="info-row">
            <span class="label">订单编号</span>
            <span class="value mono">{{ currentOrder.orderId }}</span>
          </div>
          <div class="info-row">
            <span class="label">客户名称</span>
            <span class="value">{{ currentOrder.customer }}</span>
          </div>
          <div class="info-row">
            <span class="label">拣选数量</span>
            <span class="value highlight">{{ currentOrder.quantity }} 箱</span>
          </div>
          <div class="info-row">
            <span class="label">拣选货位</span>
            <span class="value">{{ currentOrder.pickLocation || 'B-01-01' }}</span>
          </div>
        </div>

        <el-divider content-position="left">拣选小车实物状态图</el-divider>

        <div class="photo-upload">
          <el-upload
            class="upload-area"
            drag
            action="#"
            :auto-upload="false"
            :on-change="handlePhotoChange"
            :file-list="photoList"
            list-type="picture"
            accept="image/*"
          >
            <el-icon :size="40"><Picture /></el-icon>
            <div class="upload-text">点击或拖拽上传拣选完成照片</div>
            <div class="upload-hint">请拍摄拣选小车装载完成后的实物状态图</div>
          </el-upload>
        </div>

        <div class="photo-preview" v-if="previewUrl">
          <img :src="previewUrl" alt="拣选照片" />
          <div class="preview-info">
            <el-icon><CircleCheck /></el-icon>
            照片已上传
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="showPickingDialog = false">暂存</el-button>
        <el-button type="success" :disabled="!previewUrl" @click="completePicking">
          <el-icon><CircleCheck /></el-icon> 完成拣选
        </el-button>
      </template>
    </el-dialog>

    <!-- 出库详情弹窗 -->
    <el-dialog
      v-model="showOutboundDetail"
      title="出库单详情"
      width="600px"
    >
      <div class="outbound-detail" v-if="currentOutbound">
        <div class="detail-header">
          <div class="outbound-no">
            <span class="label">出库单号</span>
            <span class="value">{{ currentOutbound.outboundNo }}</span>
          </div>
          <el-tag type="success" size="large">已出库</el-tag>
        </div>

        <el-descriptions :column="2" border class="detail-desc">
          <el-descriptions-item label="订单编号">{{ currentOutbound.orderId }}</el-descriptions-item>
          <el-descriptions-item label="客户名称">{{ currentOutbound.customer }}</el-descriptions-item>
          <el-descriptions-item label="产品名称">{{ currentOutbound.product }}</el-descriptions-item>
          <el-descriptions-item label="出库数量">
            <span class="highlight">{{ currentOutbound.quantity }} 箱</span>
          </el-descriptions-item>
          <el-descriptions-item label="拣选货位">{{ currentOutbound.pickLocation }}</el-descriptions-item>
          <el-descriptions-item label="出库时间">{{ currentOutbound.outboundTime }}</el-descriptions-item>
          <el-descriptions-item label="操作人员" :span="2">{{ currentOutbound.operator }}</el-descriptions-item>
        </el-descriptions>

        <div class="photo-section" v-if="currentOutbound.photo">
          <div class="section-title">拣选小车实物状态图</div>
          <div class="photo-display">
            <img :src="currentOutbound.photo" alt="拣选照片" />
          </div>
        </div>
      </div>

      <template #footer>
        <el-button type="primary" @click="showOutboundDetail = false">关闭预览</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Clock, ShoppingCart, Van, List, Picture, CircleCheck } from '@element-plus/icons-vue'
import { useSystemStore } from '@/stores/system'

const systemStore = useSystemStore()

// 订单筛选
const orderFilter = ref('all')

// 订单数据 - 使用 computed 实现年份动态化
const orders = computed(() => {
  const year = systemStore.systemYear
  return [
    {
      orderId: `SO-${year}-0122-001`,
      customer: '漳州新华超市连锁',
      product: '蜜柚干',
      quantity: 50,
      deliveryDate: `${year}-01-23`,
      status: '待拣选',
      pickLocation: 'B-01-01'
    },
    {
      orderId: `SO-${year}-0122-002`,
      customer: '厦门鹭岛食品批发',
      product: '蜜柚干',
      quantity: 80,
      deliveryDate: `${year}-01-23`,
      status: '待拣选',
      pickLocation: 'B-01-02'
    },
    {
      orderId: `SO-${year}-0121-003`,
      customer: '泉州海丝贸易公司',
      product: '蜜柚干',
      quantity: 120,
      deliveryDate: `${year}-01-22`,
      status: '拣选中',
      pickLocation: 'B-02-01',
      photo: null
    },
    {
      orderId: `SO-${year}-0120-001`,
      customer: '福州榕城商贸',
      product: '蜜柚干',
      quantity: 100,
      deliveryDate: `${year}-01-21`,
      status: '已出库',
      pickLocation: 'B-01-01',
      outboundRecord: {
        outboundNo: `OUT-${year}-0121-001`,
        customer: '福州榕城商贸',
        product: '蜜柚干',
        quantity: 100,
        pickLocation: 'B-01-01',
        outboundTime: `${year}-01-21 15:30`,
        operator: '张明',
        photo: '/images/picking-cart.jpg'
      }
    },
    {
      orderId: `SO-${year}-0119-002`,
      customer: '龙岩红土地农产品',
      product: '蜜柚干',
      quantity: 60,
      deliveryDate: `${year}-01-20`,
      status: '已出库',
      pickLocation: 'B-01-02',
      outboundRecord: {
        outboundNo: `OUT-${year}-0120-001`,
        customer: '龙岩红土地农产品',
        product: '蜜柚干',
        quantity: 60,
        pickLocation: 'B-01-02',
        outboundTime: `${year}-01-20 10:15`,
        operator: '张明',
        photo: '/images/picking-cart.jpg'
      }
    }
  ]
})

// 统计数据
const pendingCount = computed(() => orders.value.filter(o => o.status === '待拣选').length)
const pickingCount = computed(() => orders.value.filter(o => o.status === '拣选中').length)
const todayOutboundCount = computed(() => {
  return orders.value.filter(o => o.outboundRecord?.outboundTime?.startsWith(systemStore.systemDateISO)).length
})

// 筛选后的订单
const filteredOrders = computed(() => {
  if (orderFilter.value === 'all') return orders.value
  if (orderFilter.value === 'pending') return orders.value.filter(o => o.status === '待拣选')
  if (orderFilter.value === 'picking') return orders.value.filter(o => o.status === '拣选中')
  return orders.value.filter(o => o.status === '已出库')
})

// 获取状态类型
const getStatusType = (status) => {
  const map = {
    '待拣选': 'info',
    '拣选中': 'warning',
    '已出库': 'success'
  }
  return map[status] || 'info'
}

// 拣选相关
const showPickingDialog = ref(false)
const currentOrder = ref(null)
const photoList = ref([])
const previewUrl = ref('')

// 出库详情
const showOutboundDetail = ref(false)
const currentOutbound = ref(null)

// 开始拣选
const startPicking = (order) => {
  currentOrder.value = order
  photoList.value = []
  previewUrl.value = ''
  order.status = '拣选中'
  showPickingDialog.value = true
}

// 继续拣选
const continuePicking = (order) => {
  currentOrder.value = order
  photoList.value = []
  previewUrl.value = order.photo || ''
  showPickingDialog.value = true
}

// 处理照片上传
const handlePhotoChange = (file) => {
  if (file.raw) {
    const reader = new FileReader()
    reader.onload = (e) => {
      previewUrl.value = e.target.result
    }
    reader.readAsDataURL(file.raw)
  }
}

// 完成拣选
const completePicking = () => {
  if (!currentOrder.value) return

  const dateStr = systemStore.systemDateISO.replace(/-/g, '').slice(4) // MMDD
  const outboundNo = `OUT-${systemStore.systemYear}-${dateStr}-${String(Math.floor(Math.random() * 900) + 100).padStart(3, '0')}`

  // 更新订单状态
  const order = orders.value.find(o => o.orderId === currentOrder.value.orderId)
  if (order) {
    order.status = '已出库'
    order.outboundRecord = {
      outboundNo,
      orderId: order.orderId,
      customer: order.customer,
      product: order.product,
      quantity: order.quantity,
      pickLocation: order.pickLocation,
      outboundTime: systemStore.systemDateISO + ' ' + new Date().toTimeString().slice(0, 5),
      operator: '张明',
      photo: previewUrl.value
    }
  }

  showPickingDialog.value = false
  ElMessage.success(`订单 ${order.orderId} 拣选完成，已出库`)
}

// 查看出库记录
const viewOutboundRecord = (order) => {
  if (order.outboundRecord) {
    currentOutbound.value = order.outboundRecord
    showOutboundDetail.value = true
  }
}
</script>

<style scoped>
.warehouse-outbound {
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

.stat-card.pending .stat-icon { background: linear-gradient(135deg, #6366f1, #4f46e5); }
.stat-card.picking .stat-icon { background: linear-gradient(135deg, #f59e0b, #d97706); }
.stat-card.today .stat-icon { background: linear-gradient(135deg, #10b981, #059669); }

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

/* 拣选内容 */
.picking-content {
  padding: 8px 0;
}

.order-info {
  background: #f8fafc;
  border-radius: 8px;
  padding: 16px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.info-row {
  display: flex;
  justify-content: space-between;
}

.info-row .label {
  color: #6b7280;
  font-size: 13px;
}

.info-row .value {
  font-weight: 500;
  color: #1f2937;
}

.info-row .value.mono {
  font-family: monospace;
  color: #4f46e5;
}

.info-row .value.highlight {
  color: #059669;
  font-weight: 700;
}

.photo-upload {
  margin-top: 12px;
}

.upload-area {
  width: 100%;
}

.upload-area :deep(.el-upload-dragger) {
  padding: 30px;
  background: #f8fafc;
}

.upload-text {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-top: 8px;
}

.upload-hint {
  font-size: 12px;
  color: #9ca3af;
  margin-top: 4px;
}

.photo-preview {
  margin-top: 16px;
  text-align: center;
}

.photo-preview img {
  max-width: 100%;
  max-height: 200px;
  border-radius: 8px;
  border: 2px solid #e5e7eb;
}

.preview-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: #10b981;
  font-size: 13px;
  margin-top: 8px;
}

/* 出库详情 */
.outbound-detail {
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

.outbound-no .label {
  font-size: 12px;
  color: #9ca3af;
  display: block;
}

.outbound-no .value {
  font-size: 18px;
  font-weight: 700;
  font-family: monospace;
  color: #059669;
}

.detail-desc .highlight {
  font-weight: 700;
  color: #059669;
}

.photo-section {
  margin-top: 20px;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
  margin-bottom: 12px;
}

.photo-display {
  text-align: center;
  background: #f8fafc;
  border-radius: 8px;
  padding: 16px;
}

.photo-display img {
  max-width: 100%;
  max-height: 200px;
  border-radius: 4px;
}

:deep(.el-divider__text) {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
}

@media (max-width: 768px) {
  .stat-cards {
    grid-template-columns: 1fr;
  }

  .order-info {
    grid-template-columns: 1fr;
  }
}
</style>
