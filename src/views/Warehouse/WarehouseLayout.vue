<template>
  <div class="warehouse-layout">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>布局规划</h2>
      <p class="subtitle">实时计算空间利用率并导出规划方案</p>
    </div>

    <!-- 操作按钮区 -->
    <div class="action-bar">
      <div class="left-actions">
        <el-button type="primary" @click="showImportModal = true">
          <el-icon><Upload /></el-icon> 导入产品参数
        </el-button>
        <el-button :disabled="!productData" @click="showParamsModal = true">
          <el-icon><View /></el-icon> 产品参数查看
        </el-button>
      </div>
      <div class="right-actions">
        <el-button
          :type="isConfirmed ? 'success' : 'warning'"
          :disabled="!productData"
          @click="confirmLayout"
        >
          <el-icon><CircleCheck /></el-icon> 确认调整
        </el-button>
        <el-button :disabled="!isConfirmed" @click="showSaveModal = true">
          <el-icon><FolderOpened /></el-icon> 保存布局
        </el-button>
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="main-content">
      <!-- 左侧：规划画布 -->
      <el-card class="canvas-card">
        <template #header>
          <div class="canvas-header">
            <span class="title">
              <el-icon><MapLocation /></el-icon> 规划画布
            </span>
            <div class="total-area">
              <span>总面积: <b>{{ totalArea }}</b> m²</span>
              <el-button link type="primary" @click="showTotalAreaModal = true">
                <el-icon><Edit /></el-icon>
              </el-button>
            </div>
          </div>
        </template>

        <div
          ref="canvasRef"
          class="layout-canvas"
        >
          <!-- 空状态提示 -->
          <div v-if="!productData" class="empty-state">
            <el-icon :size="48"><Box /></el-icon>
            <p>待导入产品数据以初始化布局</p>
          </div>

          <!-- 功能区块 -->
          <div
            v-for="(area, key) in areas"
            v-show="productData"
            :key="key"
            class="functional-area"
            :style="getAreaStyle(area)"
            @mousedown="startDrag($event, key, 'move')"
          >
            <div class="area-content">
              <div class="area-name">{{ area.name }}</div>
              <div class="area-size">{{ area.displayArea.toFixed(1) }} m²</div>
            </div>
            <!-- 8个调整手柄 -->
            <div class="resize-handle nw" @mousedown.stop="startDrag($event, key, 'nw')"></div>
            <div class="resize-handle n" @mousedown.stop="startDrag($event, key, 'n')"></div>
            <div class="resize-handle ne" @mousedown.stop="startDrag($event, key, 'ne')"></div>
            <div class="resize-handle w" @mousedown.stop="startDrag($event, key, 'w')"></div>
            <div class="resize-handle e" @mousedown.stop="startDrag($event, key, 'e')"></div>
            <div class="resize-handle sw" @mousedown.stop="startDrag($event, key, 'sw')"></div>
            <div class="resize-handle s" @mousedown.stop="startDrag($event, key, 's')"></div>
            <div class="resize-handle se" @mousedown.stop="startDrag($event, key, 'se')"></div>
          </div>
        </div>
      </el-card>

      <!-- 右侧：实时监测面板 -->
      <el-card class="monitor-card">
        <template #header>
          <span class="title">
            <el-icon><DataLine /></el-icon> 实时监测面板
          </span>
        </template>

        <!-- 空间利用率仪表 -->
        <div class="utilization-section">
          <div class="gauge-wrapper">
            <div class="gauge-chart">
              <svg viewBox="0 0 200 120" class="gauge-svg">
                <!-- 背景弧 -->
                <path
                  d="M 20 100 A 80 80 0 0 1 180 100"
                  fill="none"
                  stroke="#e2e8f0"
                  stroke-width="16"
                  stroke-linecap="round"
                />
                <!-- 进度弧 -->
                <path
                  :d="getGaugeArc()"
                  fill="none"
                  :stroke="utilizationRate >= 85 ? '#10B981' : '#F59E0B'"
                  stroke-width="16"
                  stroke-linecap="round"
                />
              </svg>
            </div>
          </div>
          <div class="utilization-info">
            <span class="label">空间利用率</span>
            <div class="value">{{ utilizationRate.toFixed(1) }}%</div>
            <el-tag
              :type="getStatusType()"
              size="small"
              effect="dark"
            >
              {{ getStatusText() }}
            </el-tag>
            <div class="threshold">阈值: <b>85%</b></div>
          </div>
        </div>

        <!-- 各区域面积统计 -->
        <div class="area-stats">
          <div
            v-for="(area, key) in areas"
            :key="key"
            class="stat-item"
          >
            <span class="dot" :style="{ background: area.color }"></span>
            <span class="name">{{ area.name }}</span>
            <span class="value">{{ area.displayArea.toFixed(1) }} m²</span>
          </div>
        </div>

        <!-- 总面积校验 -->
        <div class="sum-section">
          <div class="sum-row">
            <span class="label">总面积校验 (Σ)</span>
            <span class="value">{{ sumArea.toFixed(1) }} m²</span>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 弹窗：导入产品参数 -->
    <el-dialog v-model="showImportModal" title="导入产品参数" width="500px">
      <el-tabs v-model="importTab">
        <el-tab-pane label="文件识别" name="file">
          <el-upload
            class="upload-area"
            drag
            action="#"
            :auto-upload="false"
            :on-change="handleFileChange"
            accept=".xlsx,.xls,.csv,.txt"
          >
            <el-icon :size="40"><Document /></el-icon>
            <div class="upload-text">点击上传产品规格表</div>
            <div class="upload-hint">系统将自动提取"蜜柚干"包装尺寸</div>
          </el-upload>
        </el-tab-pane>
        <el-tab-pane label="手动输入" name="manual">
          <el-form :model="manualParams" label-width="80px">
            <el-form-item label="产品名称">
              <el-input v-model="manualParams.name" disabled />
            </el-form-item>
            <el-form-item label="尺寸">
              <div class="dimension-inputs">
                <div class="dimension-item">
                  <span class="dimension-label">长(cm)</span>
                  <el-input-number v-model="manualParams.length" :min="1" :max="200" :controls="true" />
                </div>
                <div class="dimension-item">
                  <span class="dimension-label">宽(cm)</span>
                  <el-input-number v-model="manualParams.width" :min="1" :max="200" :controls="true" />
                </div>
                <div class="dimension-item">
                  <span class="dimension-label">高(cm)</span>
                  <el-input-number v-model="manualParams.height" :min="1" :max="200" :controls="true" />
                </div>
              </div>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <el-button @click="showImportModal = false">取消</el-button>
        <el-button type="primary" @click="confirmImport">完成导入</el-button>
      </template>
    </el-dialog>

    <!-- 弹窗：查看产品参数 -->
    <el-dialog v-model="showParamsModal" title="产品属性详情" width="400px">
      <div class="params-detail" v-if="productData">
        <div class="param-row">
          <span class="label">产品名称</span>
          <span class="value">{{ productData.name }}</span>
        </div>
        <div class="param-row">
          <span class="label">外包装长度</span>
          <span class="value highlight">{{ productData.length }} cm</span>
        </div>
        <div class="param-row">
          <span class="label">外包装宽度</span>
          <span class="value highlight">{{ productData.width }} cm</span>
        </div>
        <div class="param-row">
          <span class="label">外包装高度</span>
          <span class="value highlight">{{ productData.height }} cm</span>
        </div>
        <div class="param-row">
          <span class="label">系统SKU</span>
          <span class="value mono">{{ productData.sku }}</span>
        </div>
      </div>
      <template #footer>
        <el-button type="primary" @click="showParamsModal = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 弹窗：修改总面积 -->
    <el-dialog v-model="showTotalAreaModal" title="修改中心总面积" width="350px">
      <div class="total-area-input">
        <el-input-number
          v-model="newTotalArea"
          :min="100"
          :max="10000"
          :step="100"
          size="large"
        />
        <span class="unit">m²</span>
      </div>
      <template #footer>
        <el-button @click="showTotalAreaModal = false">取消</el-button>
        <el-button type="primary" @click="updateTotalArea">更新基准</el-button>
      </template>
    </el-dialog>

    <!-- 弹窗：保存布局 -->
    <el-dialog v-model="showSaveModal" title="保存方案" width="400px">
      <el-form label-width="80px">
        <el-form-item label="方案名称">
          <el-input v-model="schemeName" placeholder="请输入方案名称" />
        </el-form-item>
      </el-form>
      <el-alert
        type="info"
        :closable="false"
        description="保存后将自动下载当前布局的可视化规划图。"
        show-icon
      />
      <template #footer>
        <el-button @click="showSaveModal = false">取消</el-button>
        <el-button type="success" @click="saveAndExport">确认并导出</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import html2canvas from 'html2canvas'
import {
  Upload, View, CircleCheck, FolderOpened, MapLocation, Edit, Box,
  DataLine, Document
} from '@element-plus/icons-vue'

// 画布相关
const canvasRef = ref(null)
const canvasHeight = ref(500)
const canvasWidth = ref(800)

// 总面积
const totalArea = ref(1000)
const newTotalArea = ref(1000)

// 产品数据
const productData = ref(null)

// 布局状态
const isConfirmed = ref(false)

// 弹窗控制
const showImportModal = ref(false)
const showParamsModal = ref(false)
const showTotalAreaModal = ref(false)
const showSaveModal = ref(false)

// 导入相关
const importTab = ref('file')
const manualParams = reactive({
  name: '蜜柚干',
  length: 35,
  width: 25,
  height: 18
})

// 保存相关
const schemeName = ref('')

// 功能区配置
const areas = reactive({
  inbound: {
    name: '入库区',
    color: '#3B82F6',
    x: 20, y: 20, w: 160, h: 200,
    displayArea: 0
  },
  storage: {
    name: '存储区',
    color: '#10B981',
    x: 200, y: 20, w: 380, h: 340,
    displayArea: 0
  },
  sorting: {
    name: '分拣区',
    color: '#F59E0B',
    x: 20, y: 240, w: 160, h: 160,
    displayArea: 0
  },
  outbound: {
    name: '出库区',
    color: '#8B5CF6',
    x: 200, y: 380, w: 180, h: 100,
    displayArea: 0
  },
  buffer: {
    name: '缓冲区',
    color: '#EC4899',
    x: 400, y: 380, w: 180, h: 100,
    displayArea: 0
  }
})

// 计算各区域面积
const updateAreaSizes = () => {
  const canvasArea = canvasWidth.value * canvasHeight.value
  Object.keys(areas).forEach(key => {
    const area = areas[key]
    area.displayArea = (area.w * area.h / canvasArea) * totalArea.value
  })
}

// 计算总面积
const sumArea = computed(() => {
  return Object.values(areas).reduce((sum, area) => sum + area.displayArea, 0)
})

// 计算空间利用率
const utilizationRate = computed(() => {
  if (!productData.value || areas.storage.displayArea <= 0) return 0

  // 产品底面积 (cm² -> m²)
  const productBaseArea = (productData.value.length * productData.value.width) / 10000
  // 存储区净面积 (75%有效利用)
  const storageNetArea = areas.storage.displayArea * 0.75
  // 按5500件货物、5层堆叠计算所需面积
  const requiredArea = 5500 * productBaseArea / 5
  // 利用率
  let rate = (requiredArea / storageNetArea) * 100
  return Math.min(rate, 99.9)
})

// 获取状态类型
const getStatusType = () => {
  if (!productData.value) return 'info'
  return utilizationRate.value >= 85 ? 'success' : 'warning'
}

// 获取状态文本
const getStatusText = () => {
  if (!productData.value) return '待数据导入'
  return utilizationRate.value >= 85 ? '状态：合格' : '状态：不合格'
}

// 获取仪表盘弧形路径
const getGaugeArc = () => {
  const rate = Math.min(utilizationRate.value, 100) / 100
  if (rate <= 0) return ''
  const angle = rate * Math.PI
  const x = 100 - 80 * Math.cos(angle)
  const y = 100 - 80 * Math.sin(angle)
  // 半圆仪表盘的弧长最多180度，large-arc-flag 始终为 0
  return `M 20 100 A 80 80 0 0 1 ${x} ${y}`
}

// 获取区域样式
const getAreaStyle = (area) => {
  return {
    left: area.x + 'px',
    top: area.y + 'px',
    width: area.w + 'px',
    height: area.h + 'px',
    backgroundColor: area.color
  }
}

// 拖拽相关
let dragState = null

const startDrag = (e, areaKey, mode) => {
  if (isConfirmed.value) {
    isConfirmed.value = false
  }

  const area = areas[areaKey]
  dragState = {
    areaKey,
    mode,
    startX: e.clientX,
    startY: e.clientY,
    initialX: area.x,
    initialY: area.y,
    initialW: area.w,
    initialH: area.h
  }

  document.addEventListener('mousemove', onDrag)
  document.addEventListener('mouseup', stopDrag)
}

const onDrag = (e) => {
  if (!dragState) return

  const dx = e.clientX - dragState.startX
  const dy = e.clientY - dragState.startY
  const area = areas[dragState.areaKey]
  const mode = dragState.mode
  const minSize = 40

  if (mode === 'move') {
    area.x = Math.max(0, Math.min(canvasWidth.value - area.w, dragState.initialX + dx))
    area.y = Math.max(0, Math.min(canvasHeight.value - area.h, dragState.initialY + dy))
  } else {
    // 调整大小
    if (mode.includes('e')) {
      area.w = Math.max(minSize, dragState.initialW + dx)
    }
    if (mode.includes('s')) {
      area.h = Math.max(minSize, dragState.initialH + dy)
    }
    if (mode.includes('w')) {
      const newW = dragState.initialW - dx
      if (newW >= minSize) {
        area.x = dragState.initialX + dx
        area.w = newW
      }
    }
    if (mode.includes('n')) {
      const newH = dragState.initialH - dy
      if (newH >= minSize) {
        area.y = dragState.initialY + dy
        area.h = newH
      }
    }
  }

  updateAreaSizes()
}

const stopDrag = () => {
  dragState = null
  document.removeEventListener('mousemove', onDrag)
  document.removeEventListener('mouseup', stopDrag)
}

// 处理文件上传
const handleFileChange = (file) => {
  ElMessage.info('正在识别文件中蜜柚干包装数据...')
  setTimeout(() => {
    productData.value = {
      name: '蜜柚干',
      length: 35,
      width: 25,
      height: 18,
      sku: 'MYG-2024'
    }
    showImportModal.value = false
    ElMessage.success(`参数同步成功：35×25×18cm`)
    updateAreaSizes()
  }, 800)
}

// 确认导入
const confirmImport = () => {
  if (importTab.value === 'manual') {
    productData.value = {
      name: manualParams.name,
      length: manualParams.length,
      width: manualParams.width,
      height: manualParams.height,
      sku: 'MYG-2024'
    }
  } else {
    productData.value = {
      name: '蜜柚干',
      length: 35,
      width: 25,
      height: 18,
      sku: 'MYG-2024'
    }
  }
  showImportModal.value = false
  ElMessage.success(`参数同步成功：${productData.value.length}×${productData.value.width}×${productData.value.height}cm`)
  updateAreaSizes()
}

// 更新总面积
const updateTotalArea = () => {
  totalArea.value = newTotalArea.value
  showTotalAreaModal.value = false
  updateAreaSizes()
}

// 确认布局
const confirmLayout = () => {
  isConfirmed.value = true
  ElMessage.success('布局方案已锁定')
}

// 保存并导出图片
const saveAndExport = async () => {
  if (!schemeName.value) {
    const now = new Date()
    schemeName.value = `方案_蜜柚干_${now.getHours()}${now.getMinutes()}`
  }

  try {
    // 截取画布区域为图片
    const canvas = await html2canvas(canvasRef.value, {
      backgroundColor: '#f8fafc',
      scale: 2
    })

    // 下载图片
    const link = document.createElement('a')
    link.download = `${schemeName.value}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()

    showSaveModal.value = false
    ElMessage.success('布局图片导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败，请重试')
  }
}

// 初始化
onMounted(() => {
  if (canvasRef.value) {
    canvasWidth.value = canvasRef.value.clientWidth || 800
    canvasHeight.value = canvasRef.value.clientHeight || 500
  }
  newTotalArea.value = totalArea.value
  updateAreaSizes()
})

onUnmounted(() => {
  document.removeEventListener('mousemove', onDrag)
  document.removeEventListener('mouseup', stopDrag)
})
</script>

<style scoped>
.warehouse-layout {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
  min-height: 0;
}

.page-header {
  margin-bottom: 20px;
  flex-shrink: 0;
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

.action-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
  flex-shrink: 0;
}

.left-actions, .right-actions {
  display: flex;
  gap: 8px;
}

.main-content {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 16px;
  flex: 1;
  min-height: 0;
}

/* 画布卡片 */
.canvas-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.canvas-card :deep(.el-card__body) {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 16px;
}

.canvas-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.canvas-header .title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
}

.total-area {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #f1f5f9;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 13px;
}

.total-area b {
  color: #1e40af;
}

/* 画布 */
.layout-canvas {
  position: relative;
  background: #f8fafc;
  border: 2px dashed #cbd5e1;
  border-radius: 8px;
  overflow: hidden;
  flex: 1;
  min-height: 300px;
}

.empty-state {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #9ca3af;
  background: #f8fafc;
}

.empty-state p {
  margin-top: 8px;
  font-size: 14px;
}

/* 功能区块 */
.functional-area {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: move;
  border: 2px solid rgba(255, 255, 255, 0.5);
  border-radius: 4px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  transition: box-shadow 0.2s;
}

.functional-area:hover {
  box-shadow: 0 8px 12px -2px rgba(0, 0, 0, 0.15);
}

.area-content {
  text-align: center;
  color: white;
  pointer-events: none;
}

.area-name {
  font-size: 14px;
  font-weight: 600;
  opacity: 0.95;
}

.area-size {
  font-size: 11px;
  font-family: monospace;
  margin-top: 2px;
}

/* 调整手柄 */
.resize-handle {
  position: absolute;
  width: 10px;
  height: 10px;
  background: white;
  border: 1.5px solid #4f46e5;
  border-radius: 50%;
  z-index: 10;
  opacity: 0;
  transition: opacity 0.15s;
}

.functional-area:hover .resize-handle {
  opacity: 1;
}

.resize-handle.nw { top: -5px; left: -5px; cursor: nw-resize; }
.resize-handle.n { top: -5px; left: 50%; transform: translateX(-50%); cursor: n-resize; }
.resize-handle.ne { top: -5px; right: -5px; cursor: ne-resize; }
.resize-handle.w { left: -5px; top: 50%; transform: translateY(-50%); cursor: w-resize; }
.resize-handle.e { right: -5px; top: 50%; transform: translateY(-50%); cursor: e-resize; }
.resize-handle.sw { bottom: -5px; left: -5px; cursor: sw-resize; }
.resize-handle.s { bottom: -5px; left: 50%; transform: translateX(-50%); cursor: s-resize; }
.resize-handle.se { bottom: -5px; right: -5px; cursor: se-resize; }

/* 监测面板 */
.monitor-card {
  overflow-y: auto;
}

.monitor-card :deep(.el-card__header) {
  padding: 12px 16px;
  flex-shrink: 0;
}

.monitor-card .title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  font-size: 14px;
}

/* 空间利用率 */
.utilization-section {
  background: #f8fafc;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 16px;
}

.gauge-wrapper {
  display: flex;
  justify-content: center;
  margin-bottom: 8px;
}

.gauge-chart {
  width: 160px;
  height: 90px;
}

.gauge-svg {
  width: 100%;
  height: 100%;
}

.utilization-info {
  text-align: center;
}

.utilization-info .label {
  font-size: 10px;
  color: #9ca3af;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.utilization-info .value {
  font-size: 32px;
  font-weight: 800;
  color: #1f2937;
  line-height: 1.2;
}

.utilization-info .threshold {
  font-size: 10px;
  color: #9ca3af;
  margin-top: 8px;
}

/* 区域统计 */
.area-stats {
  margin-bottom: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
  padding: 8px 0;
  font-size: 12px;
  border-bottom: 1px solid #f3f4f6;
}

.stat-item:last-child {
  border-bottom: none;
}

.stat-item .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  margin-right: 8px;
}

.stat-item .name {
  flex: 1;
  color: #6b7280;
}

.stat-item .value {
  font-weight: 600;
  color: #374151;
}

/* 总面积校验 */
.sum-section {
  background: #eef2ff;
  border: 1px solid #c7d2fe;
  border-radius: 8px;
  padding: 12px;
}

.sum-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sum-row .label {
  font-size: 12px;
  font-weight: 600;
  color: #4338ca;
}

.sum-row .value {
  font-size: 18px;
  font-weight: 700;
  font-family: monospace;
  color: #4f46e5;
}

/* 弹窗样式 */
.upload-area {
  width: 100%;
}

.upload-area :deep(.el-upload-dragger) {
  padding: 40px;
}

.upload-text {
  font-size: 14px;
  font-weight: 500;
  margin-top: 8px;
}

.upload-hint {
  font-size: 12px;
  color: #9ca3af;
  margin-top: 4px;
}

.params-detail {
  padding: 8px 0;
}

.param-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #f3f4f6;
}

.param-row:last-child {
  border-bottom: none;
}

.param-row .label {
  color: #6b7280;
}

.param-row .value {
  font-weight: 500;
}

.param-row .value.highlight {
  color: #4f46e5;
  font-weight: 600;
}

.param-row .value.mono {
  font-family: monospace;
  font-size: 12px;
}

.total-area-input {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 20px;
}

.total-area-input .unit {
  font-size: 16px;
  color: #6b7280;
}

/* 尺寸输入组 */
.dimension-inputs {
  display: flex;
  gap: 16px;
}

.dimension-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dimension-label {
  font-size: 12px;
  color: #6b7280;
}

.dimension-item :deep(.el-input-number) {
  width: 110px;
}
</style>
