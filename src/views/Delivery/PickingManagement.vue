<template>
  <div class="picking-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <h2>拣货作业管理</h2>
      <p class="subtitle">拣货任务领取、作业执行、凭证采集与WMS同步</p>
    </div>

    <div class="main-content">
      <!-- 左侧：任务池 -->
      <div class="task-pool-panel" v-if="!currentTask">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>待处理任务池</span>
              <el-tag type="warning">{{ tasks.filter(t => t.status === '待领取').length }} 个待领取</el-tag>
            </div>
          </template>

          <el-table :data="tasks" border style="width: 100%">
            <el-table-column prop="taskId" label="任务ID" min-width="120" />
            <el-table-column prop="productName" label="商品名称" min-width="150" />
            <el-table-column prop="quantity" label="拣货量" min-width="80">
              <template #default="{ row }">
                <el-tag>{{ row.quantity }}箱</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="location" label="库位编号" min-width="100" />
            <el-table-column prop="status" label="状态" min-width="90">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" min-width="100" fixed="right">
              <template #default="{ row }">
                <el-button
                  v-if="row.status === '待领取'"
                  type="primary"
                  size="small"
                  @click="claimTask(row)"
                >
                  领取任务
                </el-button>
                <el-button
                  v-else-if="row.status === '已领取'"
                  type="success"
                  size="small"
                  @click="startPicking(row)"
                >
                  开始拣货
                </el-button>
                <span v-else class="text-muted">{{ row.status }}</span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>

      <!-- 右侧：拣货执行界面 -->
      <div class="picking-execution" v-if="currentTask">
        <el-row :gutter="20">
          <!-- 左列：任务详情 + 进度 -->
          <el-col :span="14">
            <el-card class="task-detail-card">
              <template #header>
                <div class="card-header">
                  <span>拣货作业执行</span>
                  <el-button size="small" @click="backToPool">
                    <el-icon><ArrowLeft /></el-icon> 返回任务池
                  </el-button>
                </div>
              </template>

              <!-- 商品详情 -->
              <div class="product-info">
                <h4>商品信息</h4>
                <el-descriptions :column="2" border size="small">
                  <el-descriptions-item label="任务ID">{{ currentTask.taskId }}</el-descriptions-item>
                  <el-descriptions-item label="商品名称">{{ currentTask.productName }}</el-descriptions-item>
                  <el-descriptions-item label="商品规格">{{ currentTask.spec }}</el-descriptions-item>
                  <el-descriptions-item label="库位编号">{{ currentTask.location }}</el-descriptions-item>
                  <el-descriptions-item label="所属批次">{{ currentTask.batchNo }}</el-descriptions-item>
                  <el-descriptions-item label="待拣总数">
                    <el-tag type="danger">{{ currentTask.quantity }}箱</el-tag>
                  </el-descriptions-item>
                </el-descriptions>
              </div>

              <!-- 作业进度 -->
              <div class="progress-section">
                <h4>作业进度</h4>
                <div class="progress-bar-wrapper">
                  <el-progress
                    :percentage="pickingProgress"
                    :status="pickingProgress >= 100 ? 'success' : ''"
                    :stroke-width="20"
                    :format="(p) => `${p}%`"
                  />
                </div>
                <div class="progress-stats">
                  <div class="stat-item">
                    <span class="stat-label">作业耗时</span>
                    <span class="stat-value">{{ formatTime(elapsedTime) }}</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-label">预计完成</span>
                    <span class="stat-value">{{ estimatedCompletion }}</span>
                  </div>
                </div>

                <!-- 拣货提醒 -->
                <div class="picking-reminder" v-if="isPicking && pickingProgress < 100">
                  <el-icon class="reminder-icon"><Bell /></el-icon>
                  <span>拣货作业进行中，请按库位顺序拣选商品...</span>
                </div>
              </div>

              <!-- 操作按钮 -->
              <div class="action-buttons">
                <el-button
                  v-if="!isPicking && pickingProgress === 0"
                  type="primary"
                  size="large"
                  @click="beginPicking"
                >
                  <el-icon><VideoPlay /></el-icon> 开始拣货
                </el-button>
                <el-button
                  v-if="isPicking || pickingProgress > 0"
                  type="success"
                  size="large"
                  :disabled="pickingProgress < 100"
                  @click="showConfirmDialog"
                >
                  <el-icon><CircleCheck /></el-icon> 确认拣货完成
                </el-button>
                <el-button
                  type="warning"
                  size="large"
                  @click="showExceptionDialog"
                >
                  <el-icon><Warning /></el-icon> 异常上报
                </el-button>
              </div>
            </el-card>
          </el-col>

          <!-- 右列：凭证上传 -->
          <el-col :span="10">
            <el-card class="voucher-card">
              <template #header>
                <span>凭证采集</span>
              </template>

              <!-- 进度截图 -->
              <div class="voucher-section">
                <h4>
                  <el-icon><Picture /></el-icon> 拣货进度截图
                </h4>
                <el-upload
                  class="voucher-uploader"
                  action="#"
                  :auto-upload="false"
                  :show-file-list="false"
                  :on-change="(file) => handleUpload(file, 'progress')"
                  accept="image/*"
                >
                  <div class="upload-area" v-if="!vouchers.progress">
                    <el-icon class="upload-icon"><Plus /></el-icon>
                    <span>点击上传进度截图</span>
                  </div>
                  <div class="preview-area" v-else>
                    <img :src="vouchers.progress" alt="进度截图" />
                    <div class="preview-mask">
                      <el-icon><ZoomIn /></el-icon>
                    </div>
                  </div>
                </el-upload>
              </div>

              <!-- 小车实物照片 -->
              <div class="voucher-section">
                <h4>
                  <el-icon><Box /></el-icon> 拣货小车实物状态
                </h4>
                <el-upload
                  class="voucher-uploader"
                  action="#"
                  :auto-upload="false"
                  :show-file-list="false"
                  :on-change="(file) => handleUpload(file, 'cart')"
                  accept="image/*"
                >
                  <div class="upload-area" v-if="!vouchers.cart">
                    <el-icon class="upload-icon"><Plus /></el-icon>
                    <span>点击上传小车照片</span>
                  </div>
                  <div class="preview-area" v-else>
                    <img :src="vouchers.cart" alt="小车照片" />
                    <div class="preview-mask">
                      <el-icon><ZoomIn /></el-icon>
                    </div>
                  </div>
                </el-upload>
              </div>

              <!-- 同步WMS按钮 -->
              <div class="sync-section">
                <el-button
                  type="primary"
                  size="large"
                  style="width: 100%;"
                  :disabled="!canSync"
                  @click="syncToWMS"
                >
                  <el-icon><Upload /></el-icon> 确认并同步WMS系统
                </el-button>
                <p class="sync-tip" v-if="!canSync">
                  请先完成拣货并上传凭证图片
                </p>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </div>

    <!-- 异常上报弹窗 -->
    <el-dialog v-model="exceptionDialogVisible" title="异常上报" width="500px">
      <el-form :model="exceptionForm" label-width="100px">
        <el-form-item label="异常类型" required>
          <el-select v-model="exceptionForm.type" placeholder="请选择异常类型" style="width: 100%;">
            <el-option label="包装破损" value="包装破损" />
            <el-option label="规格不符" value="规格不符" />
            <el-option label="批次错误" value="批次错误" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="详情描述" required>
          <el-input
            v-model="exceptionForm.description"
            type="textarea"
            :rows="4"
            placeholder="请详细描述异常情况..."
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="exceptionDialogVisible = false">取消</el-button>
        <el-button type="warning" @click="submitException">
          <el-icon><Warning /></el-icon> 立即上报
        </el-button>
      </template>
    </el-dialog>

    <!-- 确认完成弹窗 -->
    <el-dialog v-model="confirmDialogVisible" title="确认拣货完成" width="400px">
      <div class="confirm-content">
        <el-icon class="confirm-icon" color="#67c23a" :size="48"><CircleCheckFilled /></el-icon>
        <p>拣货作业已完成</p>
        <p class="confirm-detail">
          商品：{{ currentTask?.productName }}<br>
          数量：{{ currentTask?.quantity }}箱<br>
          耗时：{{ formatTime(elapsedTime) }}
        </p>
      </div>
      <template #footer>
        <el-button @click="confirmDialogVisible = false">返回修改</el-button>
        <el-button type="success" @click="confirmComplete">确认完成</el-button>
      </template>
    </el-dialog>

    <!-- 同步成功弹窗 -->
    <el-dialog v-model="syncSuccessVisible" title="同步成功" width="400px">
      <div class="sync-success-content">
        <el-icon class="success-icon" color="#67c23a" :size="64"><CircleCheckFilled /></el-icon>
        <h3>数据已同步至WMS系统</h3>
        <p>任务编号：{{ currentTask?.taskId }}</p>
        <p>完成时间：{{ new Date().toLocaleString() }}</p>
      </div>
      <template #footer>
        <el-button type="primary" @click="finishTask">完成并返回</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useSystemStore } from '@/stores/system'
import {
  ArrowLeft, VideoPlay, CircleCheck, Warning, Picture, Box, Plus,
  ZoomIn, Upload, Bell, CircleCheckFilled
} from '@element-plus/icons-vue'

// 系统状态
const systemStore = useSystemStore()

// 任务池数据 - 动态生成任务号和批次号
const tasks = ref([
  { taskId: `PK-${systemStore.systemYear}-001`, productName: '阳光蜜柚', quantity: 10, spec: '2500g/箱', location: 'A-01-02', batchNo: `BT${systemStore.systemYear}0115`, status: '待领取' },
  { taskId: `PK-${systemStore.systemYear}-002`, productName: '有机芥蓝', quantity: 8, spec: '500g/袋×10', location: 'B-02-05', batchNo: `BT${systemStore.systemYear}0116`, status: '待领取' },
  { taskId: `PK-${systemStore.systemYear}-003`, productName: '东山海产干货', quantity: 15, spec: '250g/包', location: 'C-03-01', batchNo: `BT${systemStore.systemYear}0114`, status: '已领取' },
  { taskId: `PK-${systemStore.systemYear}-004`, productName: '云霄枇杷膏', quantity: 6, spec: '500ml/瓶', location: 'D-01-03', batchNo: `BT${systemStore.systemYear}0117`, status: '已完成' },
  { taskId: `PK-${systemStore.systemYear}-005`, productName: '漳州水仙茶', quantity: 12, spec: '100g/盒', location: 'E-02-04', batchNo: `BT${systemStore.systemYear}0118`, status: '待领取' }
])

// 当前执行的任务
const currentTask = ref(null)

// 拣货状态
const isPicking = ref(false)
const pickingProgress = ref(0)
const elapsedTime = ref(0) // 秒
let progressTimer = null
let timeTimer = null

// 凭证
const vouchers = ref({
  progress: null,
  cart: null
})

// 弹窗状态
const exceptionDialogVisible = ref(false)
const confirmDialogVisible = ref(false)
const syncSuccessVisible = ref(false)

// 异常表单
const exceptionForm = ref({
  type: '',
  description: ''
})

// 任务完成标记
const taskCompleted = ref(false)

// 计算属性
const estimatedCompletion = computed(() => {
  if (pickingProgress.value >= 100) return '已完成'
  if (!isPicking.value && pickingProgress.value === 0) return '未开始'
  const remaining = (100 - pickingProgress.value) * 6 // 每1%需要6秒
  const mins = Math.floor(remaining / 60)
  const secs = remaining % 60
  return `约${mins}分${secs}秒`
})

const canSync = computed(() => {
  return taskCompleted.value && vouchers.value.progress && vouchers.value.cart
})

// 方法
const getStatusType = (status) => {
  const types = {
    '待领取': 'warning',
    '已领取': 'primary',
    '拣货中': 'success',
    '已完成': 'info'
  }
  return types[status] || 'info'
}

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const claimTask = (task) => {
  task.status = '已领取'
  ElMessage.success(`已领取任务：${task.taskId}`)
}

const startPicking = (task) => {
  currentTask.value = task
  pickingProgress.value = 0
  elapsedTime.value = 0
  isPicking.value = false
  taskCompleted.value = false
  vouchers.value = { progress: null, cart: null }
}

const backToPool = () => {
  stopTimers()
  currentTask.value = null
  isPicking.value = false
  pickingProgress.value = 0
  elapsedTime.value = 0
}

const beginPicking = () => {
  isPicking.value = true
  currentTask.value.status = '拣货中'

  // 进度定时器：每6秒增加1%（即60秒增加10%）
  progressTimer = setInterval(() => {
    if (pickingProgress.value < 100) {
      pickingProgress.value += 1
    } else {
      clearInterval(progressTimer)
    }
  }, 6000)

  // 计时器：每秒更新
  timeTimer = setInterval(() => {
    elapsedTime.value += 1
  }, 1000)

  ElMessage.success('拣货作业已开始')
}

const stopTimers = () => {
  if (progressTimer) {
    clearInterval(progressTimer)
    progressTimer = null
  }
  if (timeTimer) {
    clearInterval(timeTimer)
    timeTimer = null
  }
}

const showConfirmDialog = () => {
  confirmDialogVisible.value = true
}

const confirmComplete = () => {
  stopTimers()
  isPicking.value = false
  taskCompleted.value = true
  confirmDialogVisible.value = false
  ElMessage.success('拣货已确认完成，请上传凭证')
}

const showExceptionDialog = () => {
  exceptionForm.value = { type: '', description: '' }
  exceptionDialogVisible.value = true
}

const submitException = () => {
  if (!exceptionForm.value.type) {
    ElMessage.warning('请选择异常类型')
    return
  }
  if (!exceptionForm.value.description) {
    ElMessage.warning('请填写详情描述')
    return
  }

  ElMessage.success('异常已上报，等待处理')
  exceptionDialogVisible.value = false
}

const handleUpload = (file, type) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    vouchers.value[type] = e.target.result
    ElMessage.success(`${type === 'progress' ? '进度截图' : '小车照片'}已上传`)
  }
  reader.readAsDataURL(file.raw)
}

const syncToWMS = () => {
  syncSuccessVisible.value = true
}

const finishTask = () => {
  // 更新任务状态
  const task = tasks.value.find(t => t.taskId === currentTask.value.taskId)
  if (task) {
    task.status = '已完成'
  }

  syncSuccessVisible.value = false
  currentTask.value = null
  pickingProgress.value = 0
  elapsedTime.value = 0
  taskCompleted.value = false
  vouchers.value = { progress: null, cart: null }

  ElMessage.success('任务已完成')
}

// 清理定时器
onUnmounted(() => {
  stopTimers()
})
</script>

<style scoped>
.picking-page {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  font-size: 22px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 6px 0;
}

.page-header .subtitle {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.main-content {
  overflow: auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.text-muted {
  color: #909399;
  font-size: 12px;
}

/* 任务详情卡片 */
.task-detail-card {
  margin-bottom: 20px;
}

.product-info {
  margin-bottom: 24px;
}

.product-info h4,
.progress-section h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #303133;
  font-weight: 600;
}

.progress-section {
  margin-bottom: 24px;
}

.progress-bar-wrapper {
  margin-bottom: 16px;
}

.progress-stats {
  display: flex;
  gap: 40px;
}

.stat-item {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.picking-reminder {
  margin-top: 16px;
  padding: 12px 16px;
  background: #ecf5ff;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #409eff;
  font-size: 13px;
}

.reminder-icon {
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.action-buttons {
  display: flex;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

/* 凭证卡片 */
.voucher-card {
  height: 100%;
}

.voucher-section {
  margin-bottom: 20px;
}

.voucher-section h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 6px;
}

.voucher-uploader {
  width: 100%;
}

.upload-area {
  width: 100%;
  height: 120px;
  border: 2px dashed #dcdfe6;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
}

.upload-area:hover {
  border-color: #409eff;
  background: #ecf5ff;
}

.upload-icon {
  font-size: 32px;
  color: #c0c4cc;
  margin-bottom: 8px;
}

.upload-area span {
  font-size: 13px;
  color: #909399;
}

.preview-area {
  width: 100%;
  height: 120px;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
  cursor: pointer;
}

.preview-area img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-mask {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
  color: #fff;
  font-size: 24px;
}

.preview-area:hover .preview-mask {
  opacity: 1;
}

.sync-section {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.sync-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
  text-align: center;
}

/* 弹窗内容 */
.confirm-content {
  text-align: center;
  padding: 20px 0;
}

.confirm-icon {
  margin-bottom: 16px;
}

.confirm-content p {
  margin: 0 0 8px 0;
  font-size: 16px;
}

.confirm-detail {
  color: #606266;
  font-size: 14px !important;
  line-height: 1.8;
}

.sync-success-content {
  text-align: center;
  padding: 20px 0;
}

.success-icon {
  margin-bottom: 16px;
}

.sync-success-content h3 {
  margin: 0 0 16px 0;
  color: #67c23a;
}

.sync-success-content p {
  margin: 0 0 8px 0;
  color: #606266;
}
</style>
