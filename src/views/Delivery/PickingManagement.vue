<template>
  <div class="picking-page">
    <!-- 顶部状态栏 -->
    <header class="page-header">
      <div class="header-left">
        <div class="logo">W</div>
        <h2>智能仓储拣货终端</h2>
      </div>
      <div class="current-time">{{ currentTime }}</div>
    </header>

    <!-- 主内容区 -->
    <div class="main-content">
      <!-- 任务标题 -->
      <div class="task-header">
        <div class="status-tag" :class="statusClass">{{ statusText }}</div>
        <h3>当前任务：{{ currentTask.taskNo }}</h3>
      </div>

      <div class="content-grid">
        <!-- 左侧：商品信息 & 动态进度 -->
        <div class="left-panel">
          <!-- SKU 信息卡片 -->
          <div class="info-card">
            <h4 class="section-title">SKU 信息明细</h4>
            <div class="info-list">
              <div class="info-row">
                <span class="label">商品名称</span>
                <span class="value">{{ currentItem.name }}</span>
              </div>
              <div class="info-row">
                <span class="label">规格</span>
                <span class="value">{{ currentItem.spec }}</span>
              </div>
              <div class="info-row">
                <span class="label">库位</span>
                <span class="value location-badge">{{ currentItem.location }}</span>
              </div>
              <div class="info-row">
                <span class="label">批次</span>
                <span class="value batch-code">{{ currentItem.batch }}</span>
              </div>
              <div class="info-row quantity-row">
                <span class="label">待拣总数</span>
                <span class="value quantity">{{ currentItem.quantity }} <small>箱</small></span>
              </div>
            </div>

            <!-- 动态进度条 -->
            <div class="progress-container" :class="{ visible: showProgress }">
              <div class="progress-header">
                <span class="progress-label" :class="progressLabelClass">{{ progressLabelText }}</span>
                <span class="progress-pct" :class="progressPctClass">{{ progress }}%</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" :class="progressFillClass" :style="{ width: progress + '%' }"></div>
              </div>
            </div>

            <!-- 操作按钮 -->
            <div class="action-buttons">
              <button
                v-if="!isPicking && !isCompleted"
                class="btn-primary"
                @click="startPicking"
              >
                到达库位，开始拣货
              </button>
              <button
                v-if="isPicking || isCompleted"
                class="btn-success"
                :disabled="isCompleted"
                :class="{ disabled: isCompleted }"
                @click="finishPicking"
              >
                {{ isCompleted ? '作业已确认' : '拣货完成' }}
              </button>
            </div>
          </div>
        </div>

        <!-- 右侧：路径规划 + 凭证上传 -->
        <div class="right-panel">
          <div class="route-card">
            <div class="route-header">
              <h4>实时最优路径规划</h4>
              <span class="route-hint">动态虚线展示路线</span>
            </div>

            <div class="route-canvas">
              <svg viewBox="0 0 600 450" class="route-svg">
                <!-- 货架布局 - A区 -->
                <g>
                  <rect x="50" y="50" width="80" height="40" rx="4" class="shelf" />
                  <rect x="50" y="100" width="80" height="40" rx="4" class="shelf" />
                  <rect x="50" y="150" width="80" height="40" rx="4" class="shelf-target" />
                  <text x="90" y="175" text-anchor="middle" fill="white" font-size="10" font-weight="bold">A-01-02</text>
                  <rect x="50" y="200" width="80" height="40" rx="4" class="shelf" />
                  <rect x="50" y="250" width="80" height="40" rx="4" class="shelf" />
                </g>

                <!-- B区 -->
                <g>
                  <rect x="220" y="50" width="80" height="40" rx="4" class="shelf" />
                  <rect x="220" y="100" width="80" height="40" rx="4" class="shelf" />
                  <rect x="220" y="150" width="80" height="40" rx="4" class="shelf" />
                  <rect x="220" y="200" width="80" height="40" rx="4" class="shelf" />
                  <rect x="220" y="250" width="80" height="40" rx="4" class="shelf" />
                </g>

                <!-- C区 -->
                <g>
                  <rect x="390" y="50" width="80" height="40" rx="4" class="shelf" />
                  <rect x="390" y="100" width="80" height="40" rx="4" class="shelf" />
                  <rect x="390" y="150" width="80" height="40" rx="4" class="shelf" />
                  <rect x="390" y="200" width="80" height="40" rx="4" class="shelf" />
                  <rect x="390" y="250" width="80" height="40" rx="4" class="shelf" />
                </g>

                <!-- 路径 -->
                <g>
                  <!-- 静态底色路径 -->
                  <path d="M 550 400 L 175 400 L 175 170 L 130 170" fill="none" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round" />
                  <!-- 动态虚线流动路径 -->
                  <path d="M 550 400 L 175 400 L 175 170 L 130 170" fill="none" stroke="#3b82f6" stroke-width="4" stroke-linecap="round" class="path-flow" />
                </g>

                <!-- 起点标记 -->
                <circle cx="550" cy="400" r="10" fill="#1e293b" />
                <text x="550" y="430" text-anchor="middle" font-size="12" font-weight="bold" fill="#64748b">起点</text>

                <!-- 终点指示箭头 -->
                <polygon points="135,165 135,175 125,170" fill="#3b82f6" />
              </svg>
            </div>
          </div>

          <!-- 凭证上传面板 -->
          <div class="upload-panel" :class="{ active: isCompleted }">
            <h4 class="upload-title">上传证据 (Pick-to-Done)</h4>
            <div class="upload-grid">
              <div class="upload-box" @click="handleUpload('progress')">
                <el-icon :size="28" color="#94a3b8"><Camera /></el-icon>
                <span>进度截图</span>
                <div v-if="vouchers.progress" class="upload-done">
                  <el-icon color="#22c55e"><CircleCheckFilled /></el-icon>
                </div>
              </div>
              <div class="upload-box" @click="handleUpload('cart')">
                <el-icon :size="28" color="#94a3b8"><ShoppingCart /></el-icon>
                <span>小车实物状态</span>
                <div v-if="vouchers.cart" class="upload-done">
                  <el-icon color="#22c55e"><CircleCheckFilled /></el-icon>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 隐藏的文件上传 -->
    <input
      ref="fileInput"
      type="file"
      accept="image/*"
      style="display: none"
      @change="onFileChange"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useSystemStore } from '@/stores/system'
import { dbAPI } from '@/api/db'
import { Camera, ShoppingCart, CircleCheckFilled } from '@element-plus/icons-vue'

const systemStore = useSystemStore()

// 当前任务数据（从API加载或使用默认值）
const currentTask = ref({
  id: null,
  dbId: null,
  taskNo: `PK-${systemStore.systemYear}-001`,
  orderNo: '',
  warehouse: '',
  picker: '',
  status: 'pending',
  items: [
    { name: '蜜柚干', spec: '2500g/箱', location: 'A-01-02', batch: `BT${systemStore.systemYear}0115`, quantity: 10 }
  ]
})

// 状态
const currentTime = ref('')
const isPicking = ref(false)
const isCompleted = ref(false)
const progress = ref(0)
const showProgress = ref(false)

// 凭证
const vouchers = ref({
  progress: null,
  cart: null
})
const currentUploadType = ref('')
const fileInput = ref(null)

// 计时器
let pickingTimer = null
let timeTimer = null

const currentItem = computed(() => {
  const items = currentTask.value.items || []
  return items[0] || { name: '蜜柚干', spec: '2500g/箱', location: 'A-01-02', batch: `BT${systemStore.systemYear}0115`, quantity: 10 }
})

// 计算属性
const statusClass = computed(() => {
  if (isCompleted.value) return 'status-done'
  if (isPicking.value) return 'status-picking'
  return 'status-pending'
})

const statusText = computed(() => {
  if (isCompleted.value) return '拣货完成'
  if (isPicking.value) return '正在拣货'
  return '待命'
})

const progressLabelClass = computed(() => {
  if (isCompleted.value) return 'done'
  if (progress.value >= 99) return 'warning'
  return 'active'
})

const progressLabelText = computed(() => {
  if (isCompleted.value) return '拣货已闭环'
  if (progress.value >= 99) return '拣货中...请完成后确认'
  return '正在模拟拣货作业...'
})

const progressPctClass = computed(() => isCompleted.value ? 'done' : '')
const progressFillClass = computed(() => isCompleted.value ? 'done' : '')

// 方法
const updateTime = () => {
  currentTime.value = new Date().toLocaleString('zh-CN', { hour12: false })
}

const startPicking = () => {
  isPicking.value = true
  showProgress.value = true
  progress.value = 0

  // 进度定时器：每2秒增加1%
  pickingTimer = setInterval(() => {
    if (progress.value < 99) {
      progress.value += 1
    } else {
      clearInterval(pickingTimer)
    }
  }, 2000)
}

const finishPicking = async () => {
  if (pickingTimer) {
    clearInterval(pickingTimer)
    pickingTimer = null
  }

  progress.value = 100
  isPicking.value = false
  isCompleted.value = true

  // 更新任务状态到数据库
  if (currentTask.value.dbId) {
    try {
      const res = await dbAPI.updateSimPickingTask(currentTask.value.dbId, { status: 'completed' })
      if (res.success) {
        currentTask.value.status = 'completed'
      } else {
        console.error('更新拣货任务状态失败:', res.error)
      }
    } catch (e) {
      console.error('更新拣货任务状态失败:', e)
    }
  }

  ElMessage.success('拣货作业已完成，请上传凭证')
}

const handleUpload = (type) => {
  if (!isCompleted.value) {
    ElMessage.warning('请先完成拣货作业')
    return
  }
  currentUploadType.value = type
  fileInput.value?.click()
}

const onFileChange = (e) => {
  const file = e.target.files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = () => {
    vouchers.value[currentUploadType.value] = reader.result
    ElMessage.success(`${currentUploadType.value === 'progress' ? '进度截图' : '小车照片'}已上传`)
  }
  reader.readAsDataURL(file)

  // 清空 input 以便重复选择同一文件
  e.target.value = ''
}

// 加载拣货任务
const loadTask = async () => {
  try {
    const res = await dbAPI.getSimPickingTasks({ status: 'pending', page_size: 1 })
    if (res.success && res.data) {
      // 兼容 Electron ({ success, data: [] }) 和 HTTP ({ success, data: { items: [] } })
      const taskList = res.data.items || res.data || []
      if (Array.isArray(taskList) && taskList.length > 0) {
        const task = taskList[0]
        const items = typeof task.items === 'string' ? JSON.parse(task.items) : (task.items || [])
        currentTask.value = {
          id: task.id,
          dbId: task.id,
          taskNo: task.task_no || `PK-${systemStore.systemYear}-001`,
          orderNo: task.order_no || '',
          warehouse: task.warehouse || '',
          picker: task.picker || '',
          status: task.status || 'pending',
          items: items.length > 0 ? items : currentTask.value.items
        }
      }
    }
  } catch (e) {
    console.error('加载拣货任务失败:', e)
  }
}

// 生命周期
onMounted(async () => {
  updateTime()
  timeTimer = setInterval(updateTime, 1000)
  await loadTask()
})

onUnmounted(() => {
  if (pickingTimer) clearInterval(pickingTimer)
  if (timeTimer) clearInterval(timeTimer)
})
</script>

<style scoped>
.picking-page {
  height: 100vh;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 顶部栏 */
.page-header {
  height: 64px;
  background: white;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo {
  width: 32px;
  height: 32px;
  background: #2563eb;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 14px;
}

.page-header h2 {
  font-size: 18px;
  font-weight: 700;
  color: #334155;
  margin: 0;
  letter-spacing: -0.5px;
}

.current-time {
  font-size: 14px;
  font-family: monospace;
  color: #94a3b8;
  background: #f8fafc;
  padding: 6px 16px;
  border-radius: 9999px;
  border: 1px solid #e2e8f0;
}

/* 主内容 */
.main-content {
  flex: 1;
  padding: 16px 20px;
  overflow: hidden;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.task-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
  flex-shrink: 0;
}

.status-tag {
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 700;
}

.status-pending {
  background: #fef3c7;
  color: #b45309;
}

.status-picking {
  background: #dbeafe;
  color: #1d4ed8;
}

.status-done {
  background: #dcfce7;
  color: #15803d;
}

.task-header h3 {
  font-size: 20px;
  font-weight: 900;
  color: #1e293b;
  margin: 0;
}

/* 网格布局 */
.content-grid {
  display: grid;
  grid-template-columns: 5fr 7fr;
  gap: 20px;
  flex: 1;
  min-height: 0;
}

/* 左侧面板 */
.left-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 0;
  overflow-y: auto;
}

.info-card {
  background: white;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  flex: 1;
  display: flex;
  flex-direction: column;
}

.section-title {
  font-size: 11px;
  font-weight: 900;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin: 0 0 24px 0;
}

.info-list {
  display: flex;
  flex-direction: column;
  flex: 1;
  justify-content: space-evenly;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f1f5f9;
}

.info-row .label {
  color: #64748b;
  font-size: 14px;
}

.info-row .value {
  font-weight: 700;
  color: #1e293b;
  font-size: 14px;
}

.location-badge {
  font-family: monospace;
  background: #2563eb;
  color: white !important;
  padding: 4px 12px;
  border-radius: 4px;
  box-shadow: 0 1px 2px rgba(0,0,0,0.1);
}

.batch-code {
  font-family: monospace;
  color: #64748b !important;
}

.quantity-row {
  border-bottom: none;
  padding-top: 16px;
}

.quantity-row .label {
  font-weight: 700;
}

.quantity {
  font-size: 30px !important;
  font-weight: 900 !important;
}

.quantity small {
  font-size: 14px;
  font-weight: 400;
  color: #94a3b8;
}

/* 进度条 */
.progress-container {
  margin-top: 32px;
  opacity: 0;
  transition: opacity 0.5s;
}

.progress-container.visible {
  opacity: 1;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 8px;
}

.progress-label {
  font-size: 12px;
  font-weight: 700;
  font-style: italic;
}

.progress-label.active {
  color: #2563eb;
}

.progress-label.warning {
  color: #d97706;
}

.progress-label.done {
  color: #16a34a;
}

.progress-pct {
  font-size: 24px;
  font-weight: 900;
  color: #2563eb;
}

.progress-pct.done {
  color: #16a34a;
}

.progress-track {
  width: 100%;
  height: 12px;
  background: #f1f5f9;
  border-radius: 9999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #3b82f6;
  border-radius: 9999px;
  transition: width 2s linear;
}

.progress-fill.done {
  background: #22c55e;
  transition: width 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

/* 按钮 */
.action-buttons {
  margin-top: auto;
  padding-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.btn-primary {
  width: 100%;
  padding: 16px;
  background: #1e293b;
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  transition: all 0.2s;
}

.btn-primary:hover {
  background: #0f172a;
}

.btn-primary:active {
  transform: scale(0.98);
}

.btn-success {
  width: 100%;
  padding: 16px;
  background: #16a34a;
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(22,163,74,0.3);
  transition: all 0.2s;
}

.btn-success:hover {
  background: #15803d;
}

.btn-success:active {
  transform: scale(0.98);
}

.btn-success.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 上传面板 */
.upload-panel {
  background: white;
  padding: 16px;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  opacity: 0.3;
  pointer-events: none;
  transition: all 0.3s;
  flex-shrink: 0;
}

.upload-panel.active {
  opacity: 1;
  pointer-events: auto;
  border-color: #86efac;
  background: linear-gradient(to bottom, white, #f0fdf4);
}

.upload-title {
  font-size: 13px;
  font-weight: 700;
  color: #334155;
  margin: 0 0 12px 0;
}

.upload-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.upload-box {
  border: 2px dashed #cbd5e1;
  border-radius: 12px;
  padding: 14px 12px;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.upload-box:hover {
  border-color: #3b82f6;
  background: #eff6ff;
}

.upload-box span {
  font-size: 10px;
  font-weight: 700;
  color: #94a3b8;
}

.upload-done {
  position: absolute;
  top: 8px;
  right: 8px;
}

/* 右侧面板 */
.right-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 0;
  overflow-y: auto;
}

.route-card {
  background: white;
  padding: 20px;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.route-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.route-header h4 {
  font-size: 15px;
  font-weight: 900;
  color: #334155;
  margin: 0;
}

.route-hint {
  font-size: 10px;
  background: #eff6ff;
  color: #2563eb;
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: 700;
  font-style: italic;
  letter-spacing: -0.5px;
}

.route-canvas {
  flex: 1;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px dashed #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  min-height: 200px;
}

.route-svg {
  width: 100%;
  height: 100%;
  max-width: 500px;
}

.shelf {
  fill: #e2e8f0;
  stroke: #cbd5e1;
  stroke-width: 1;
}

.shelf-target {
  fill: #3b82f6;
  stroke: #1d4ed8;
  stroke-width: 2;
}

/* 路径流动动画 */
@keyframes flowing {
  from { stroke-dashoffset: 40; }
  to { stroke-dashoffset: 0; }
}

.path-flow {
  stroke-dasharray: 10, 5;
  animation: flowing 1s linear infinite;
}

/* 响应式 */
@media (max-width: 1024px) {
  .content-grid {
    grid-template-columns: 1fr;
  }
}
</style>
