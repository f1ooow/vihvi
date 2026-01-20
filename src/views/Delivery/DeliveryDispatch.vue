<template>
  <div class="dispatch-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-main">
        <div class="header-left">
          <el-button
            v-if="currentOrder"
            text
            @click="backToList"
            class="back-btn"
          >
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
          <h2>{{ currentOrder ? `订单 ${currentOrder.id}` : '配送管理' }}</h2>
        </div>
        <el-button type="primary" @click="showImportDialog" v-if="!currentOrder">
          <el-icon><Plus /></el-icon> 手动导入订单
        </el-button>
      </div>
      <p class="subtitle" v-if="!currentOrder">装车、配送路径规划、签收确认全流程管理</p>
    </div>

    <div class="main-content">
      <!-- 订单列表视图 -->
      <div v-if="!currentOrder" class="list-view">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>订单列表</span>
              <el-tag>{{ orders.length }} 个订单</el-tag>
            </div>
          </template>

          <el-table :data="orders" border @row-click="viewDetail" style="cursor: pointer;">
            <el-table-column prop="id" label="订单编号" min-width="130">
              <template #default="{ row }">
                <span class="order-id">{{ row.id }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="cargo" label="货物内容" min-width="150" />
            <el-table-column prop="address" label="目的地" min-width="200" />
            <el-table-column prop="status" label="当前状态" min-width="120">
              <template #default="{ row }">
                <div class="status-cell">
                  <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
                  <el-button
                    v-if="row.status === '配送异常'"
                    link
                    type="danger"
                    size="small"
                    @click.stop="showAnomalyDetail(row)"
                  >
                    <el-icon><Warning /></el-icon>
                  </el-button>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80" fixed="right">
              <template #default>
                <el-icon class="arrow-icon"><ArrowRight /></el-icon>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>

      <!-- 订单详情视图 -->
      <div v-else class="detail-view">
        <el-row :gutter="20">
          <!-- 左侧：订单信息 + 流程状态 -->
          <el-col :span="7">
            <!-- 订单信息卡片 -->
            <el-card class="order-info-card">
              <template #header>
                <span class="card-title">当前处理订单</span>
              </template>
              <h3 class="order-id-large">{{ currentOrder.id }}</h3>
              <div class="info-list">
                <div class="info-item">
                  <span class="label">货物/数量/时效</span>
                  <span class="value">{{ currentOrder.cargo }} / {{ currentOrder.time }}</span>
                </div>
                <div class="info-item">
                  <span class="label">收货客户</span>
                  <span class="value">{{ currentOrder.customer }}</span>
                </div>
                <div class="info-item">
                  <span class="label">目的地</span>
                  <span class="value highlight">{{ currentOrder.address }}</span>
                </div>
              </div>
            </el-card>

            <!-- 流程状态卡片 -->
            <el-card class="flow-card">
              <template #header>
                <span class="card-title">流程环节状态</span>
              </template>
              <div class="step-list">
                <div
                  v-for="(step, index) in steps"
                  :key="index"
                  class="step-item"
                  :class="{
                    'step-complete': currentStep > index + 1,
                    'step-active': currentStep === index + 1
                  }"
                >
                  <div class="step-node">
                    <el-icon v-if="currentStep > index + 1"><Check /></el-icon>
                    <span v-else>{{ index + 1 }}</span>
                  </div>
                  <span class="step-label">{{ step }}</span>
                </div>
                <div class="step-line"></div>
              </div>
              <el-button
                type="primary"
                size="large"
                style="width: 100%; margin-top: 20px;"
                :disabled="!canProceed"
                @click="nextStep"
              >
                进入下一环节 <el-icon><ArrowRight /></el-icon>
              </el-button>
            </el-card>
          </el-col>

          <!-- 右侧：动态工作区 -->
          <el-col :span="17">
            <el-card class="work-panel">
              <!-- 装车环节 -->
              <div v-if="currentStep === 1" class="panel-loading">
                <div class="panel-icon">
                  <el-icon :size="32"><Van /></el-icon>
                </div>
                <h4>装车准备确认</h4>
                <p class="panel-desc">请确认货物装载稳固，并提交装车实物照片进行环节确认。</p>

                <el-upload
                  class="photo-uploader"
                  action="#"
                  :auto-upload="false"
                  :show-file-list="false"
                  :on-change="(file) => handleUpload(file, 'loading')"
                  accept="image/*"
                >
                  <div class="upload-area" v-if="!photos.loading">
                    <el-icon class="upload-icon"><Plus /></el-icon>
                    <span>点击上传装车实物照片</span>
                  </div>
                  <div class="preview-area" v-else>
                    <img :src="photos.loading" alt="装车照片" />
                  </div>
                </el-upload>

                <div v-if="photos.loading" class="upload-success">
                  <el-icon color="#67c23a"><CircleCheckFilled /></el-icon>
                  <span>照片已提交成功</span>
                </div>
              </div>

              <!-- 配送环节 -->
              <div v-if="currentStep === 2" class="panel-delivery">
                <div class="delivery-header">
                  <div class="header-info">
                    <el-icon class="route-icon"><Location /></el-icon>
                    <span>配送路径规划</span>
                  </div>
                  <el-button size="small" @click="showDestEditor = true">
                    <el-icon><Edit /></el-icon> 修改目的地
                  </el-button>
                </div>

                <!-- SVG地图区域 -->
                <div class="map-container" ref="mapContainer">
                  <svg class="route-svg" :viewBox="`0 0 ${mapWidth} ${mapHeight}`">
                    <!-- 网格背景 -->
                    <defs>
                      <pattern id="grid-pattern" width="25" height="25" patternUnits="userSpaceOnUse">
                        <path d="M 25 0 L 0 0 0 25" fill="none" stroke="#e2e8f0" stroke-width="1"/>
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid-pattern)" />

                    <!-- 配送路线 -->
                    <path
                      :d="routePath"
                      fill="none"
                      stroke="#3b82f6"
                      stroke-width="4"
                      stroke-linecap="round"
                      stroke-dasharray="10"
                      class="route-line"
                    />

                    <!-- 起点标记 -->
                    <g :transform="`translate(${startPoint.x}, ${startPoint.y})`">
                      <circle r="16" fill="#1f2937" stroke="white" stroke-width="3" />
                      <text y="4" text-anchor="middle" fill="white" font-size="10">起</text>
                    </g>

                    <!-- 终点标记 -->
                    <g :transform="`translate(${endPoint.x}, ${endPoint.y})`">
                      <circle r="18" fill="#dc2626" stroke="white" stroke-width="3" class="pulse-marker" />
                      <text y="5" text-anchor="middle" fill="white" font-size="12">终</text>
                    </g>
                  </svg>

                  <!-- 路线信息卡片 -->
                  <div class="route-info-bar">
                    <div class="route-stat">
                      <span class="stat-label">预计路程</span>
                      <span class="stat-value blue">{{ routeDistance }} km</span>
                    </div>
                    <div class="divider"></div>
                    <div class="route-stat">
                      <span class="stat-label">预计耗时</span>
                      <span class="stat-value green">{{ routeTime }} min</span>
                    </div>
                    <el-button type="primary" @click="confirmArrival">确认到达</el-button>
                  </div>
                </div>

                <!-- 修改目的地弹窗 -->
                <el-dialog v-model="showDestEditor" title="修改目的地" width="400px">
                  <el-input v-model="newDestination" placeholder="输入新地址..." />
                  <template #footer>
                    <el-button @click="showDestEditor = false">取消</el-button>
                    <el-button type="primary" @click="updateDestination">保存修改</el-button>
                  </template>
                </el-dialog>
              </div>

              <!-- 签收环节 -->
              <div v-if="currentStep === 3" class="panel-signing">
                <h4>客户签收确认</h4>
                <p class="panel-desc">请根据客户现场验收情况进行最终确认</p>

                <!-- 签收类型选择 -->
                <div class="sign-type-selector" v-if="signType === null">
                  <div class="sign-option" @click="signType = 'normal'">
                    <div class="option-icon success">
                      <el-icon><Check /></el-icon>
                    </div>
                    <span>客户无异议</span>
                  </div>
                  <div class="sign-option" @click="signType = 'anomaly'">
                    <div class="option-icon danger">
                      <el-icon><Warning /></el-icon>
                    </div>
                    <span>有外观异议</span>
                  </div>
                </div>

                <!-- 正常签收流程 -->
                <div v-if="signType === 'normal'" class="sign-normal">
                  <div v-if="!isDelivered" class="deliver-action">
                    <el-button type="success" size="large" @click="markDelivered" style="width: 100%;">
                      <el-icon><Van /></el-icon> 送达
                    </el-button>
                  </div>
                  <div v-else class="sign-complete">
                    <div class="system-signed">
                      <el-icon><CircleCheckFilled /></el-icon>
                      <span>系统已签收</span>
                    </div>
                    <el-upload
                      class="photo-uploader small"
                      action="#"
                      :auto-upload="false"
                      :show-file-list="false"
                      :on-change="(file) => handleUpload(file, 'sign')"
                      accept="image/*"
                    >
                      <div class="upload-area small" v-if="!photos.sign">
                        <span>提交系统签收截图</span>
                      </div>
                      <div class="preview-area small" v-else>
                        <img :src="photos.sign" alt="签收截图" />
                      </div>
                    </el-upload>
                    <el-button
                      type="primary"
                      size="large"
                      style="width: 100%; margin-top: 16px;"
                      :disabled="!photos.sign"
                      @click="completeOrder(false)"
                    >
                      确认并归档订单
                    </el-button>
                  </div>
                </div>

                <!-- 异常签收流程 -->
                <div v-if="signType === 'anomaly'" class="sign-anomaly">
                  <el-input
                    v-model="anomalyNote"
                    type="textarea"
                    :rows="4"
                    placeholder="请详细记录异议详情..."
                  />
                  <el-button
                    type="danger"
                    size="large"
                    style="width: 100%; margin-top: 16px;"
                    @click="completeOrder(true)"
                  >
                    标记异常并反馈
                  </el-button>
                </div>

                <!-- 返回选择按钮 -->
                <el-button
                  v-if="signType !== null"
                  text
                  @click="signType = null; isDelivered = false"
                  style="margin-top: 12px;"
                >
                  <el-icon><ArrowLeft /></el-icon> 返回选择
                </el-button>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </div>

    <!-- 导入订单弹窗 -->
    <el-dialog v-model="importDialogVisible" title="手动导入订单" width="500px">
      <el-form :model="importForm" label-width="80px">
        <el-row :gutter="16">
          <el-col :span="16">
            <el-form-item label="货物名称">
              <el-input v-model="importForm.cargo" placeholder="例: 蜜柚干" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="数量">
              <el-input v-model="importForm.quantity" placeholder="20箱" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="时效">
          <el-select v-model="importForm.time" style="width: 100%;">
            <el-option label="当日达" value="当日达" />
            <el-option label="次日达" value="次日达" />
            <el-option label="隔日达" value="隔日达" />
          </el-select>
        </el-form-item>
        <el-form-item label="客户名称">
          <el-input v-model="importForm.customer" placeholder="例: 百乐超市" />
        </el-form-item>
        <el-form-item label="收货地址">
          <el-input v-model="importForm.address" placeholder="详细配送地址" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="importDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitImport">确认录入</el-button>
      </template>
    </el-dialog>

    <!-- 异常详情弹窗 -->
    <el-dialog v-model="anomalyDialogVisible" title="异常反馈详情" width="400px">
      <div class="anomaly-detail">
        <el-icon class="anomaly-icon" color="#f56c6c" :size="32"><Warning /></el-icon>
        <p>{{ selectedAnomaly?.anomalyReason || '暂无详细描述信息' }}</p>
      </div>
      <template #footer>
        <el-button type="primary" @click="anomalyDialogVisible = false">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  ArrowLeft, ArrowRight, Plus, Warning, Van, Location, Edit,
  Check, CircleCheckFilled
} from '@element-plus/icons-vue'
import { useSystemStore } from '@/stores/system'
import { dbAPI } from '@/api/db'

const systemStore = useSystemStore()

// 格式化订单ID（使用系统年份后两位）
const formatOrderId = (suffix) => `ORD-${String(systemStore.systemYear).slice(-2)}${suffix}`

// 订单数据（使用 computed 实现动态年份响应）
const initialOrders = computed(() => [
  { id: formatOrderId('52109'), cargo: '蜜柚干 20箱', customer: '百乐超市', address: '广州市天河区步文路2号', time: '当日达', status: '待处理', anomalyReason: '' },
  { id: formatOrderId('52110'), cargo: '有机芥蓝 15箱', customer: '永辉超市', address: '上海市浦东新区南昌路88号', time: '次日达', status: '待处理', anomalyReason: '' },
  { id: formatOrderId('52111'), cargo: '东山海产 30箱', customer: '海鲜坊', address: '北京市朝阳区胜利西路56号', time: '当日达', status: '待处理', anomalyReason: '' }
])

// 用户新增的订单
const userAddedOrders = ref([])

// 合并显示
const orders = computed(() => [...userAddedOrders.value, ...initialOrders.value])

// 当前选中订单
const currentOrder = ref(null)

// 流程状态
const steps = ['装车环节', '配送环节', '签收环节']
const currentStep = ref(1)

// 照片数据
const photos = ref({
  loading: null,
  sign: null
})

// 是否确认到达（用于配送环节验证）
const arrivalConfirmed = ref(false)

// 签收相关
const signType = ref(null)
const isDelivered = ref(false)
const anomalyNote = ref('')

// 地图相关
const mapContainer = ref(null)
const mapWidth = 800
const mapHeight = 400
const startPoint = ref({ x: 60, y: 340 })
const endPoint = ref({ x: 700, y: 80 })
const routeDistance = ref('12.5')
const routeTime = ref('28')

// 弹窗状态
const importDialogVisible = ref(false)
const anomalyDialogVisible = ref(false)
const showDestEditor = ref(false)
const selectedAnomaly = ref(null)
const newDestination = ref('')

// 导入表单
const importForm = ref({
  cargo: '',
  quantity: '',
  time: '当日达',
  customer: '',
  address: ''
})

// 计算属性
const routePath = computed(() => {
  const sx = startPoint.value.x
  const sy = startPoint.value.y
  const ex = endPoint.value.x
  const ey = endPoint.value.y
  const midX = sx + (ex - sx) * 0.5
  return `M ${sx} ${sy} L ${midX} ${sy} L ${midX} ${ey} L ${ex} ${ey}`
})

const canProceed = computed(() => {
  if (currentStep.value === 1) return !!photos.value.loading
  if (currentStep.value === 2) return arrivalConfirmed.value
  return false
})

// 方法
const getStatusType = (status) => {
  const types = {
    '待处理': 'warning',
    '装车中': 'info',
    '配送中': '',
    '已完成': 'success',
    '配送异常': 'danger'
  }
  return types[status] || 'info'
}

const viewDetail = (row) => {
  currentOrder.value = row
  currentStep.value = 1
  photos.value = { loading: null, sign: null }
  signType.value = null
  isDelivered.value = false
  anomalyNote.value = ''
  arrivalConfirmed.value = false
  generateRoute()
}

const backToList = () => {
  currentOrder.value = null
}

const generateRoute = () => {
  // 随机生成终点位置
  endPoint.value = {
    x: 550 + Math.random() * 150,
    y: 60 + Math.random() * 80
  }
  routeDistance.value = (8 + Math.random() * 10).toFixed(1)
  routeTime.value = Math.floor(20 + Math.random() * 20).toString()
}

const handleUpload = (file, type) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    photos.value[type] = e.target.result
    ElMessage.success(`${type === 'loading' ? '装车照片' : '签收截图'}已上传`)
  }
  reader.readAsDataURL(file.raw)
}

const nextStep = async () => {
  // 步骤1 -> 步骤2：装车环节验证
  if (currentStep.value === 1) {
    if (!photos.value.loading) {
      ElMessage.warning('请先上传装车实物照片')
      return
    }
    // 更新数据库装车状态
    if (currentOrder.value.dbId) {
      try {
        const res = await dbAPI.updateSimDispatchLoading(currentOrder.value.dbId, { loading_photo: photos.value.loading })
        if (!res.success) {
          console.error('更新装车状态失败:', res.error)
        }
      } catch (e) {
        console.error('更新装车状态失败:', e)
      }
    }
    currentStep.value++
    return
  }
  // 步骤2 -> 步骤3：配送环节验证（需要点击确认到达按钮）
  if (currentStep.value === 2) {
    if (!arrivalConfirmed.value) {
      ElMessage.warning('请先点击"确认到达"按钮')
      return
    }
    currentStep.value++
  }
}

const confirmArrival = async () => {
  arrivalConfirmed.value = true
  // 更新数据库配送中状态
  if (currentOrder.value.dbId) {
    try {
      const res = await dbAPI.updateSimDispatchDelivering(currentOrder.value.dbId)
      if (!res.success) {
        console.error('更新配送状态失败:', res.error)
      }
    } catch (e) {
      console.error('更新配送状态失败:', e)
    }
  }
  ElMessage.success('已确认到达目的地')
  nextStep()
}

const updateDestination = () => {
  if (newDestination.value) {
    currentOrder.value.address = newDestination.value
    generateRoute()
    showDestEditor.value = false
    newDestination.value = ''
    ElMessage.success('目的地已更新')
  }
}

const markDelivered = () => {
  isDelivered.value = true
}

const completeOrder = async (isAnomaly) => {
  // 异常签收验证
  if (isAnomaly && !anomalyNote.value.trim()) {
    ElMessage.warning('请填写异议详情描述')
    return
  }

  const newStatus = isAnomaly ? '配送异常' : '已完成'
  const anomalyReason = isAnomaly ? anomalyNote.value : ''

  // 更新数据库
  if (currentOrder.value.dbId) {
    try {
      let res
      if (isAnomaly) {
        res = await dbAPI.updateSimDispatchException(currentOrder.value.dbId, { anomaly_reason: anomalyReason })
      } else {
        res = await dbAPI.updateSimDispatchSigned(currentOrder.value.dbId, { sign_photo: photos.value.sign })
      }
      if (!res.success) {
        console.error('更新配送订单状态失败:', res.error)
      }
    } catch (e) {
      console.error('更新配送订单状态失败:', e)
    }
  }

  currentOrder.value.status = newStatus
  currentOrder.value.anomalyReason = anomalyReason

  ElMessage.success(isAnomaly ? '已标记为配送异常' : '订单已完成归档')
  backToList()
}

const showImportDialog = () => {
  importForm.value = { cargo: '', quantity: '', time: '当日达', customer: '', address: '' }
  importDialogVisible.value = true
}

const submitImport = async () => {
  if (!importForm.value.cargo || !importForm.value.customer || !importForm.value.address) {
    ElMessage.warning('请填写完整信息')
    return
  }

  const dispatchNo = formatOrderId(String(Math.floor(Math.random() * 90000 + 10000)))

  // 保存到数据库
  try {
    const res = await dbAPI.createSimDispatchOrder({
      dispatch_no: dispatchNo,
      cargo: `${importForm.value.cargo} ${importForm.value.quantity}`,
      customer: importForm.value.customer,
      address: importForm.value.address,
      dispatch_time: importForm.value.time,
      status: 'pending'
    })

    if (!res.success) {
      ElMessage.error('录入失败')
      return
    }

    const newOrder = {
      dbId: res.data?.id,
      id: dispatchNo,
      cargo: `${importForm.value.cargo} ${importForm.value.quantity}`,
      customer: importForm.value.customer,
      address: importForm.value.address,
      time: importForm.value.time,
      status: '待处理',
      anomalyReason: ''
    }

    userAddedOrders.value.unshift(newOrder)
    importDialogVisible.value = false
    ElMessage.success('订单已录入')
  } catch (e) {
    console.error('创建配送调度订单失败:', e)
    ElMessage.error('录入失败')
  }
}

const showAnomalyDetail = (order) => {
  selectedAnomaly.value = order
  anomalyDialogVisible.value = true
}

// 状态映射：后端状态 -> 前端显示
const statusMap = {
  pending: '待处理',
  loading: '装车中',
  delivering: '配送中',
  signed: '已完成',
  exception: '配送异常'
}

// 加载配送调度订单
const loadDispatchOrders = async () => {
  try {
    const res = await dbAPI.getSimDispatchOrders()
    if (res.success && res.data) {
      // 兼容 Electron ({ success, data: [] }) 和 HTTP ({ success, data: { items: [] } })
      const items = res.data.items || res.data || []
      if (Array.isArray(items)) {
        userAddedOrders.value = items.map(o => ({
          dbId: o.id,
          id: o.dispatch_no,
          cargo: o.cargo || '',
          customer: o.customer || '',
          address: o.address || '',
          time: o.dispatch_time || '当日达',
          status: statusMap[o.status] || o.status,
          anomalyReason: o.anomaly_reason || ''
        }))
      }
    }
  } catch (e) {
    console.error('加载配送调度订单失败:', e)
  }
}

onMounted(() => {
  loadDispatchOrders()
})
</script>

<style scoped>
.dispatch-page {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.header-main {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-left h2 {
  font-size: 22px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.back-btn {
  color: #6b7280 !important;
  padding: 8px;
}

.back-btn:hover {
  color: #1890ff !important;
}

.page-header .subtitle {
  font-size: 14px;
  color: #6b7280;
  margin: 6px 0 0 0;
}

.main-content {
  overflow: auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-id {
  color: #409eff;
  font-family: monospace;
  font-weight: 600;
}

.status-cell {
  display: flex;
  align-items: center;
  gap: 4px;
}

.arrow-icon {
  color: #c0c4cc;
}

/* 详情视图 */
.order-info-card {
  margin-bottom: 16px;
}

.card-title {
  font-size: 12px;
  color: #909399;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.order-id-large {
  font-size: 18px;
  font-weight: 700;
  color: #303133;
  margin: 8px 0 12px;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-item .label {
  font-size: 11px;
  color: #909399;
}

.info-item .value {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.info-item .value.highlight {
  color: #409eff;
}

/* 流程卡片 */
.flow-card {
  flex: 1;
}

.step-list {
  position: relative;
  padding-left: 8px;
}

.step-line {
  position: absolute;
  left: 19px;
  top: 20px;
  bottom: 20px;
  width: 2px;
  background: #e4e7ed;
}

.step-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  position: relative;
  z-index: 1;
}

.step-node {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid #e4e7ed;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  color: #c0c4cc;
  transition: all 0.3s;
}

.step-item.step-active .step-node {
  border-color: #409eff;
  color: #409eff;
  background: #ecf5ff;
}

.step-item.step-complete .step-node {
  border-color: #67c23a;
  color: #67c23a;
  background: #f0f9eb;
}

.step-label {
  font-size: 14px;
  font-weight: 500;
  color: #909399;
}

.step-item.step-active .step-label,
.step-item.step-complete .step-label {
  color: #303133;
}

/* 工作面板 */
.work-panel {
  height: 100%;
}

.panel-loading,
.panel-signing {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  text-align: center;
}

.panel-icon {
  width: 64px;
  height: 64px;
  background: #ecf5ff;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #409eff;
  margin-bottom: 16px;
}

.panel-loading h4,
.panel-signing h4 {
  font-size: 18px;
  margin: 0 0 6px;
  color: #303133;
}

.panel-desc {
  color: #909399;
  font-size: 13px;
  margin-bottom: 16px;
}

.photo-uploader {
  width: 100%;
  max-width: 400px;
}

.upload-area {
  border: 2px dashed #dcdfe6;
  border-radius: 12px;
  padding: 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.upload-area:hover {
  border-color: #409eff;
  background: #ecf5ff;
}

.upload-area.small {
  padding: 20px;
}

.upload-icon {
  font-size: 40px;
  color: #c0c4cc;
}

.upload-area span {
  font-size: 14px;
  color: #909399;
}

.preview-area {
  border-radius: 16px;
  overflow: hidden;
}

.preview-area img {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.preview-area.small img {
  height: 120px;
}

.upload-success {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  color: #67c23a;
  font-weight: 500;
}

/* 配送面板 */
.panel-delivery {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.delivery-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #ebeef5;
  background: #f5f7fa;
}

.header-info {
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 600;
}

.route-icon {
  width: 32px;
  height: 32px;
  background: #409eff;
  color: #fff;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.map-container {
  flex: 1;
  position: relative;
  background: #f1f5f9;
  min-height: 350px;
}

.route-svg {
  width: 100%;
  height: 100%;
}

.route-line {
  animation: dash 20s linear infinite;
}

@keyframes dash {
  to {
    stroke-dashoffset: -1000;
  }
}

.pulse-marker {
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.route-info-bar {
  position: absolute;
  bottom: 24px;
  left: 24px;
  right: 24px;
  background: rgba(15, 23, 42, 0.9);
  backdrop-filter: blur(8px);
  border-radius: 16px;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  gap: 24px;
  color: #fff;
}

.route-stat {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 11px;
  color: #94a3b8;
}

.stat-value {
  font-size: 18px;
  font-weight: 700;
}

.stat-value.blue {
  color: #60a5fa;
}

.stat-value.green {
  color: #4ade80;
}

.divider {
  width: 1px;
  height: 32px;
  background: #334155;
}

.route-info-bar .el-button {
  margin-left: auto;
}

/* 签收面板 */
.sign-type-selector {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
}

.sign-option {
  flex: 1;
  padding: 24px;
  border: 2px solid #ebeef5;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.sign-option:hover {
  border-color: #409eff;
}

.option-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.option-icon.success {
  background: #f0f9eb;
  color: #67c23a;
}

.option-icon.danger {
  background: #fef0f0;
  color: #f56c6c;
}

.sign-option span {
  font-weight: 500;
  color: #303133;
}

.sign-normal,
.sign-anomaly {
  width: 100%;
  max-width: 400px;
}

.system-signed {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  background: #f0f9eb;
  border: 1px solid #e1f3d8;
  border-radius: 12px;
  color: #67c23a;
  font-weight: 500;
  margin-bottom: 16px;
}

/* 异常详情弹窗 */
.anomaly-detail {
  text-align: center;
  padding: 20px;
}

.anomaly-icon {
  margin-bottom: 16px;
}

.anomaly-detail p {
  color: #606266;
  line-height: 1.6;
}
</style>
