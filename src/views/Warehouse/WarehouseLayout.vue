<template>
  <div class="warehouse-layout">
    <!-- 页面 1：业务参数导入 -->
    <div v-if="currentPage === 'import'" class="import-page">
      <div class="import-card">
        <div class="card-left">
          <div class="brand-text">
            <h2>LAYOUT</h2>
            <h2>ENGINE</h2>
            <h2>PRO</h2>
          </div>
          <p class="desc">请录入详细业务参数。系统将根据包装类型与出入库频率，实时计算并生成功能区色彩分区建议。</p>
          <div class="status-indicator">
            <span class="dot"></span>
            <span>仿真环境就绪</span>
          </div>
        </div>
        <div class="card-right">
          <h3 class="section-title">
            <span class="step-num">1</span>
            配置业务基础参数
          </h3>

          <el-form :model="businessParams" label-position="top" class="params-form">
            <el-row :gutter="16">
              <el-col :span="12">
                <el-form-item label="仓库总面积 (㎡)">
                  <el-input-number v-model="totalArea" :min="100" :max="10000" :step="100" class="w-full" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="存储条件要求">
                  <el-select v-model="businessParams.condition" class="w-full">
                    <el-option label="常温储存" value="常温储存" />
                    <el-option label="冷藏(0-5℃)" value="冷藏" />
                    <el-option label="恒温恒湿" value="恒温恒湿" />
                    <el-option label="遮光处理" value="遮光处理" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="包装类型">
                  <el-select v-model="businessParams.packageType" class="w-full">
                    <el-option label="瓦楞纸箱" value="纸箱" />
                    <el-option label="标准化托盘 (1.2m×1.0m)" value="托盘" />
                    <el-option label="防潮塑封袋" value="袋装" />
                    <el-option label="塑料周转箱" value="周转箱" />
                    <el-option label="出口级加固木箱" value="木箱" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="单箱尺寸 (cm) 长x宽x高">
                  <el-input v-model="businessParams.boxSize" placeholder="示例：60x40x30" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="单箱重量 (kg)">
                  <el-input-number v-model="businessParams.boxWeight" :min="0.1" :max="500" :step="0.5" placeholder="示例：15" class="w-full" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="日均出/入库量 (箱)">
                  <div class="flex gap-2">
                    <el-input-number v-model="businessParams.dailyIn" :min="0" placeholder="入库" class="flex-1" />
                    <el-input-number v-model="businessParams.dailyOut" :min="0" placeholder="出库" class="flex-1" />
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>

          <h3 class="section-title mt-8">
            <span class="step-num">2</span>
            选择布局动线模板
          </h3>
          <div class="layout-templates">
            <div
              class="template-card"
              :class="{ active: selectedLayoutType === 'U' }"
              @click="selectLayout('U')"
            >
              <div class="template-icon">
                <el-icon :size="32"><RefreshRight /></el-icon>
              </div>
              <span>U型布局</span>
              <span class="template-desc">进出同侧</span>
            </div>
            <div
              class="template-card"
              :class="{ active: selectedLayoutType === 'I' }"
              @click="selectLayout('I')"
            >
              <div class="template-icon">
                <el-icon :size="32"><Sort /></el-icon>
              </div>
              <span>I型布局</span>
              <span class="template-desc">直线对穿</span>
            </div>
            <div
              class="template-card"
              :class="{ active: selectedLayoutType === 'L' }"
              @click="selectLayout('L')"
            >
              <div class="template-icon">
                <el-icon :size="32"><TopRight /></el-icon>
              </div>
              <span>L型布局</span>
              <span class="template-desc">转折贯通</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 页面 2：仿真画布 -->
    <div v-else class="canvas-page">
      <!-- 左侧属性编辑器 -->
      <aside class="property-sidebar">
        <div class="sidebar-header">
          <el-button link @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
            返回业务参数修改
          </el-button>
        </div>
        <div class="property-content">
          <div v-if="activeZoneIndex === null" class="empty-state">
            <el-icon :size="48"><Aim /></el-icon>
            <p>请点击画布中的功能分区<br>进行手动设备关联配置</p>
          </div>
          <div v-else class="zone-editor">
            <div class="zone-header" :style="{ background: activeZone.color }">
              <span class="label">正在配置功能区</span>
              <span class="name">{{ activeZone.name }}</span>
            </div>

            <div class="size-section">
              <h5>物理空间校准 (m)</h5>
              <el-row :gutter="12">
                <el-col :span="12">
                  <div class="size-input">
                    <span class="size-label">宽度 W</span>
                    <el-input-number
                      v-model="activeZoneMeters.w"
                      :min="1"
                      :step="0.5"
                      :controls="false"
                      @change="updateZoneSizeFromMeters"
                    />
                  </div>
                </el-col>
                <el-col :span="12">
                  <div class="size-input">
                    <span class="size-label">高度 H</span>
                    <el-input-number
                      v-model="activeZoneMeters.h"
                      :min="1"
                      :step="0.5"
                      :controls="false"
                      @change="updateZoneSizeFromMeters"
                    />
                  </div>
                </el-col>
              </el-row>
            </div>

            <div class="attrs-section">
              <h5>业务设备与品项关联</h5>
              <div class="attr-list">
                <label
                  v-for="attr in attrList"
                  :key="attr.id"
                  class="attr-item"
                  :class="{ active: activeZone.attrs.includes(attr.id) }"
                >
                  <span>{{ attr.icon }} {{ attr.name }}</span>
                  <el-checkbox
                    :model-value="activeZone.attrs.includes(attr.id)"
                    @change="toggleAttr(attr.id)"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <!-- 主画布区域 -->
      <main class="canvas-main">
        <div class="canvas-wrapper">
          <!-- 画布控制条 -->
          <div class="canvas-toolbar">
            <div class="toolbar-left">
              <div class="stat-item">
                <span class="stat-label">设计仓库面积</span>
                <span class="stat-value">{{ totalArea }} ㎡</span>
              </div>
              <el-divider direction="vertical" />
              <div class="stat-item">
                <span class="stat-label">实时空间利用率</span>
                <span class="stat-value highlight">{{ utilizationRate.toFixed(1) }}%</span>
              </div>
            </div>
            <div class="toolbar-right">
              <el-button @click="isDimensionsVisible = !isDimensionsVisible">
                {{ isDimensionsVisible ? '隐藏' : '显示' }}辅助尺寸线
              </el-button>
              <el-button type="warning" @click="showValidateModal = true">
                <el-icon><DataAnalysis /></el-icon>
                方案校验
              </el-button>
              <el-button type="primary" @click="showSaveModal = true">
                <el-icon><FolderOpened /></el-icon>
                保存方案
              </el-button>
            </div>
          </div>

          <!-- SVG 画布 -->
          <div
            class="svg-canvas-container"
            @mousedown="handleCanvasClick"
          >
            <svg
              ref="svgRef"
              viewBox="0 0 1000 600"
              class="svg-canvas"
              @mousemove="handleDrag"
              @mouseup="stopDrag"
              @mouseleave="stopDrag"
            >
              <!-- 仓库外框 -->
              <rect
                :x="boundaryOffset"
                :y="boundaryOffset"
                :width="boundaryWidth"
                :height="boundaryHeight"
                fill="#fff"
                stroke="#1e293b"
                stroke-width="4"
                rx="8"
              />

              <!-- 功能区 -->
              <g
                v-for="(zone, index) in zones"
                :key="zone.id"
                class="zone-group"
                :class="{ active: activeZoneIndex === index }"
                @mousedown.stop="startDrag($event, index)"
              >
                <rect
                  :x="zone.x"
                  :y="zone.y"
                  :width="zone.w"
                  :height="zone.h"
                  :fill="zone.color"
                  :stroke="zone.border"
                  :stroke-width="activeZoneIndex === index ? 3 : 2"
                  rx="6"
                />
                <!-- 属性标签 -->
                <foreignObject
                  :x="zone.x + 6"
                  :y="zone.y + 6"
                  :width="Math.max(0, zone.w - 12)"
                  :height="40"
                >
                  <div class="zone-attrs">
                    <span
                      v-for="attrId in zone.attrs.slice(0, 3)"
                      :key="attrId"
                      class="attr-tag"
                    >
                      {{ getAttrName(attrId) }}
                    </span>
                  </div>
                </foreignObject>
                <!-- 区域名称 -->
                <text
                  :x="zone.x + zone.w / 2"
                  :y="zone.y + zone.h / 2 + 5"
                  text-anchor="middle"
                  class="zone-label"
                >
                  {{ zone.name }}
                </text>
              </g>

              <!-- 尺寸线 -->
              <g v-if="isDimensionsVisible">
                <template v-for="zone in zones" :key="'dim-' + zone.id">
                  <!-- 宽度尺寸线 -->
                  <line
                    :x1="zone.x" :y1="zone.y + zone.h + 15"
                    :x2="zone.x + zone.w" :y2="zone.y + zone.h + 15"
                    stroke="#94a3b8" stroke-width="1"
                  />
                  <text
                    :x="zone.x + zone.w / 2"
                    :y="zone.y + zone.h + 28"
                    text-anchor="middle"
                    font-size="10"
                    fill="#94a3b8"
                  >
                    {{ (zone.w / scaleRatio).toFixed(1) }}m
                  </text>
                </template>
              </g>
            </svg>
          </div>
        </div>
      </main>
    </div>

    <!-- 弹窗：方案校验 -->
    <el-dialog v-model="showValidateModal" title="规划效能专家评审" width="580px" center>
      <div class="validate-content">
        <div class="rank-display" :class="validateResult.rankClass">
          <span class="rank-symbol">{{ validateResult.rank }}</span>
          <span class="rank-summary">{{ validateResult.summary }}</span>
        </div>

        <div class="suggestions-section">
          <h5>针对当前布局的改进建议</h5>
          <ul class="suggestions-list">
            <li v-for="(suggestion, idx) in validateResult.suggestions" :key="idx">
              <el-icon><Warning /></el-icon>
              <span>{{ suggestion }}</span>
            </li>
          </ul>
        </div>
      </div>
      <template #footer>
        <el-button type="primary" @click="showValidateModal = false">返回画布进行调整</el-button>
      </template>
    </el-dialog>

    <!-- 弹窗：保存方案 -->
    <el-dialog v-model="showSaveModal" title="保存规划方案" width="450px">
      <el-form label-width="80px">
        <el-form-item label="方案名称">
          <el-input v-model="schemeName" placeholder="示例：蜜柚干智能仓储功能分区方案" />
        </el-form-item>
      </el-form>
      <el-alert type="info" :closable="false" show-icon>
        保存后将生成参数报告并锁定画布
      </el-alert>
      <template #footer>
        <el-button @click="showSaveModal = false">取消</el-button>
        <el-button type="success" @click="saveAndExport">确认并存档</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import {
  ArrowLeft, Aim, RefreshRight, Sort, TopRight, DataAnalysis,
  FolderOpened, Warning
} from '@element-plus/icons-vue'

// 页面状态
const currentPage = ref('import')
const showValidateModal = ref(false)
const showSaveModal = ref(false)

// 业务参数
const totalArea = ref(1000)
const selectedLayoutType = ref(null)
const businessParams = reactive({
  condition: '常温储存',
  packageType: '纸箱',
  boxSize: '60x40x30',
  boxWeight: 15,
  dailyIn: 500,
  dailyOut: 480
})

// SVG 画布
const svgRef = ref(null)
const boundaryOffset = 50
const boundaryWidth = computed(() => 900 * Math.sqrt(totalArea.value / 1000))
const boundaryHeight = computed(() => 500 * Math.sqrt(totalArea.value / 1000))
const scaleRatio = computed(() => 20) // 1m = 20px

// 属性列表
const attrList = [
  { id: 'station', name: '验收工作站', icon: '📋' },
  { id: 'scale', name: '地磅/电子秤', icon: '⚖️' },
  { id: 'rack', name: '货架存储', icon: '🏢' },
  { id: 'vent', name: '防潮通风', icon: '🌬️' },
  { id: 'cart', name: '拣货车', icon: '🛒' },
  { id: 'rf', name: 'RF扫码终端', icon: '📱' },
  { id: 'pack', name: '打包台', icon: '📦' },
  { id: 'printer', name: '打印机', icon: '🖨️' },
  { id: 'isolate', name: '独立隔离', icon: '🚫' },
  { id: 'qc', name: '质检台', icon: '🔍' },
  { id: 'hot', name: '分畅销品区', icon: '🔥' },
  { id: 'normal', name: '普通品区', icon: '📦' }
]

// 默认布局配置
const defaultZones = {
  U: [
    { name: '收货验收区', x: 80, y: 80, w: 120, h: 180, color: '#fff7ed', border: '#fdba74', attrs: [] },
    { name: '存储区', x: 220, y: 80, w: 450, h: 440, color: '#f0f9ff', border: '#7dd3fc', attrs: [] },
    { name: '拣选区', x: 690, y: 80, w: 200, h: 180, color: '#faf5ff', border: '#d8b4fe', attrs: [] },
    { name: '分拣打包区', x: 690, y: 280, w: 200, h: 100, color: '#f5f3ff', border: '#c4b5fd', attrs: [] },
    { name: '发货区', x: 80, y: 280, w: 120, h: 240, color: '#f0fdf4', border: '#86efac', attrs: [] },
    { name: '退货区', x: 690, y: 400, w: 200, h: 120, color: '#fff1f2', border: '#fda4af', attrs: [] }
  ],
  I: [
    { name: '收货验收区', x: 80, y: 80, w: 150, h: 180, color: '#fff7ed', border: '#fdba74', attrs: [] },
    { name: '存储区', x: 250, y: 80, w: 450, h: 440, color: '#f0f9ff', border: '#7dd3fc', attrs: [] },
    { name: '发货区', x: 720, y: 80, w: 180, h: 180, color: '#f0fdf4', border: '#86efac', attrs: [] },
    { name: '拣选区', x: 80, y: 280, w: 150, h: 120, color: '#faf5ff', border: '#d8b4fe', attrs: [] },
    { name: '分拣打包区', x: 720, y: 280, w: 180, h: 120, color: '#f5f3ff', border: '#c4b5fd', attrs: [] },
    { name: '退货区', x: 80, y: 420, w: 150, h: 100, color: '#fff1f2', border: '#fda4af', attrs: [] }
  ],
  L: [
    { name: '收货验收区', x: 80, y: 400, w: 200, h: 120, color: '#fff7ed', border: '#fdba74', attrs: [] },
    { name: '存储区', x: 300, y: 150, w: 400, h: 370, color: '#f0f9ff', border: '#7dd3fc', attrs: [] },
    { name: '发货区', x: 720, y: 80, w: 180, h: 120, color: '#f0fdf4', border: '#86efac', attrs: [] },
    { name: '拣选区', x: 300, y: 80, w: 400, h: 60, color: '#faf5ff', border: '#d8b4fe', attrs: [] },
    { name: '分拣打包区', x: 720, y: 220, w: 180, h: 120, color: '#f5f3ff', border: '#c4b5fd', attrs: [] },
    { name: '退货区', x: 720, y: 360, w: 180, h: 160, color: '#fff1f2', border: '#fda4af', attrs: [] }
  ]
}

// 功能区状态
const zones = ref([])
const activeZoneIndex = ref(null)
const isDimensionsVisible = ref(false)

// 拖拽状态
const dragState = reactive({
  isDragging: false,
  zoneIndex: null,
  offsetX: 0,
  offsetY: 0
})

// 计算属性
const activeZone = computed(() =>
  activeZoneIndex.value !== null ? zones.value[activeZoneIndex.value] : null
)

const activeZoneMeters = computed(() => {
  if (!activeZone.value) return { w: 0, h: 0 }
  return {
    w: parseFloat((activeZone.value.w / scaleRatio.value).toFixed(1)),
    h: parseFloat((activeZone.value.h / scaleRatio.value).toFixed(1))
  }
})

const utilizationRate = computed(() => {
  const usedArea = zones.value.reduce((sum, z) => sum + (z.w * z.h), 0)
  const totalPixelArea = boundaryWidth.value * boundaryHeight.value
  if (totalPixelArea === 0) return 0
  return (usedArea / totalPixelArea) * 100
})

const validateResult = computed(() => {
  const rate = utilizationRate.value
  let rank, summary, suggestions = [], rankClass

  if (rate > 98) {
    rank = 'B'
    rankClass = 'rank-b'
    summary = '空间利用趋向饱和'
    suggestions = [
      '利用率极高，但可能导致作业通道宽度不足(建议保持1.5m以上)。',
      '请检查发货区与存储区之间的搬运动线是否受阻。'
    ]
  } else if (rate >= 90) {
    rank = 'A'
    rankClass = 'rank-a'
    summary = '空间配置非常均衡'
    suggestions = [
      '当前布局完美兼顾了存储密度与作业灵活性。',
      '建议根据畅销品区的勾选情况，将相关分区靠近出货口。'
    ]
  } else if (rate >= 80) {
    rank = 'C'
    rankClass = 'rank-c'
    summary = '建议紧凑化处理'
    suggestions = [
      '存储区面积相对业务量偏小，建议根据单箱尺寸优化货架排布。',
      '画布内存在显著的死角空间，可尝试拉伸分区面积。'
    ]
  } else {
    rank = 'D'
    rankClass = 'rank-d'
    summary = '规划方案存在缺陷'
    suggestions = [
      '仓库利用率显著低于行业标准，造成极大的场地租金浪费。',
      '功能分区面积不平衡，退货区或验收区可能过大或过小。',
      '发现关键设备（如打印机、打包台）未在对应的业务区内勾选。'
    ]
  }

  // 检查畅销品区是否定义
  const hasHotZone = zones.value.some(z => z.attrs.includes('hot'))
  if (!hasHotZone) {
    suggestions.push('建议：在存储区中划分出"分畅销品区"以提高拣货时效。')
  }

  return { rank, rankClass, summary, suggestions }
})

// 保存相关
const schemeName = ref('')

// 方法
const selectLayout = (type) => {
  selectedLayoutType.value = type
  zones.value = JSON.parse(JSON.stringify(defaultZones[type]))
  currentPage.value = 'canvas'
}

const goBack = () => {
  currentPage.value = 'import'
  activeZoneIndex.value = null
}

const getAttrName = (attrId) => {
  const attr = attrList.find(a => a.id === attrId)
  return attr ? attr.name : ''
}

const toggleAttr = (attrId) => {
  if (!activeZone.value) return
  const zone = zones.value[activeZoneIndex.value]
  const idx = zone.attrs.indexOf(attrId)
  if (idx > -1) {
    zone.attrs.splice(idx, 1)
  } else {
    zone.attrs.push(attrId)
  }
}

const updateZoneSizeFromMeters = () => {
  if (!activeZone.value) return
  const zone = zones.value[activeZoneIndex.value]
  zone.w = activeZoneMeters.value.w * scaleRatio.value
  zone.h = activeZoneMeters.value.h * scaleRatio.value
}

// 拖拽逻辑
const startDrag = (e, index) => {
  activeZoneIndex.value = index
  dragState.isDragging = true
  dragState.zoneIndex = index

  const zone = zones.value[index]
  const svgRect = svgRef.value.getBoundingClientRect()
  const svgPoint = getSVGPoint(e, svgRect)

  dragState.offsetX = svgPoint.x - zone.x
  dragState.offsetY = svgPoint.y - zone.y
}

const handleDrag = (e) => {
  if (!dragState.isDragging) return

  const svgRect = svgRef.value.getBoundingClientRect()
  const svgPoint = getSVGPoint(e, svgRect)

  const zone = zones.value[dragState.zoneIndex]
  zone.x = svgPoint.x - dragState.offsetX
  zone.y = svgPoint.y - dragState.offsetY
}

const stopDrag = () => {
  dragState.isDragging = false
}

const getSVGPoint = (e, svgRect) => {
  const scaleX = 1000 / svgRect.width
  const scaleY = 600 / svgRect.height
  return {
    x: (e.clientX - svgRect.left) * scaleX,
    y: (e.clientY - svgRect.top) * scaleY
  }
}

const handleCanvasClick = (e) => {
  if (e.target.tagName === 'svg' || e.target.tagName === 'rect' && !e.target.closest('.zone-group')) {
    activeZoneIndex.value = null
  }
}

const saveAndExport = () => {
  if (!schemeName.value) {
    const now = new Date()
    schemeName.value = `蜜柚干仓储布局方案_${now.getHours()}${now.getMinutes()}`
  }

  ElMessage.success(`方案 "${schemeName.value}" 保存成功`)
  showSaveModal.value = false
}

// 生命周期
onMounted(() => {
  // 初始化
})

onUnmounted(() => {
  // 清理
})
</script>

<style scoped>
.warehouse-layout {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #f8fafc;
}

/* 导入页面 */
.import-page {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.import-card {
  background: white;
  width: 100%;
  max-width: 900px;
  border-radius: 24px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  display: flex;
  min-height: 520px;
}

.card-left {
  width: 280px;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  padding: 40px;
  color: white;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.brand-text h2 {
  font-size: 32px;
  font-weight: 900;
  font-style: italic;
  line-height: 1.1;
  margin: 0;
}

.card-left .desc {
  font-size: 13px;
  color: #94a3b8;
  line-height: 1.6;
  margin-top: 24px;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #10b981;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.status-indicator .dot {
  width: 8px;
  height: 8px;
  background: currentColor;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.card-right {
  flex: 1;
  padding: 32px 40px;
  overflow-y: auto;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 20px;
}

.step-num {
  width: 28px;
  height: 28px;
  background: #eef2ff;
  color: #4f46e5;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
}

.params-form :deep(.el-form-item__label) {
  font-size: 11px;
  font-weight: 600;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.layout-templates {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.template-card {
  padding: 16px;
  border: 2px solid #e2e8f0;
  border-radius: 16px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.template-card:hover {
  border-color: #a5b4fc;
  background: #eef2ff;
}

.template-card.active {
  border-color: #4f46e5;
  background: #eef2ff;
}

.template-icon {
  margin-bottom: 8px;
  color: #64748b;
}

.template-card span {
  display: block;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #334155;
}

.template-desc {
  color: #94a3b8 !important;
  font-weight: 400 !important;
  margin-top: 2px;
}

/* 画布页面 */
.canvas-page {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.property-sidebar {
  width: 300px;
  background: white;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 12px 16px;
  border-bottom: 1px solid #f1f5f9;
}

.property-content {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
}

.empty-state {
  text-align: center;
  color: #cbd5e1;
  padding-top: 80px;
}

.empty-state p {
  margin-top: 12px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.6;
}

.zone-editor .zone-header {
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 20px;
  border-bottom: 4px solid #4f46e5;
}

.zone-header .label {
  display: block;
  font-size: 10px;
  font-weight: 700;
  color: rgba(79, 70, 229, 0.8);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.zone-header .name {
  display: block;
  font-size: 14px;
  font-weight: 700;
  color: #1e293b;
  margin-top: 4px;
}

.size-section h5,
.attrs-section h5 {
  font-size: 10px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 12px;
}

.size-input {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 8px 12px;
}

.size-label {
  display: block;
  font-size: 9px;
  color: #94a3b8;
  font-weight: 600;
  margin-bottom: 4px;
}

.size-input :deep(.el-input-number) {
  width: 100%;
}

.attrs-section {
  margin-top: 20px;
}

.attr-list {
  max-height: 280px;
  overflow-y: auto;
}

.attr-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.15s;
  border: 1px solid #f1f5f9;
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
}

.attr-item:hover {
  border-color: #c7d2fe;
}

.attr-item.active {
  background: #4f46e5;
  border-color: #4f46e5;
  color: white;
}

/* 主画布 */
.canvas-main {
  flex: 1;
  background: #f1f5f9;
  padding: 16px;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.canvas-wrapper {
  flex: 1;
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.canvas-toolbar {
  height: 56px;
  border-bottom: 1px solid #f1f5f9;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-item {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 9px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-value {
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
}

.stat-value.highlight {
  color: #4f46e5;
}

.toolbar-right {
  display: flex;
  gap: 8px;
}

.svg-canvas-container {
  flex: 1;
  background:
    radial-gradient(#cbd5e1 1px, transparent 1px);
  background-size: 20px 20px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.svg-canvas {
  width: 100%;
  height: 100%;
}

.zone-group {
  cursor: move;
  transition: filter 0.15s;
}

.zone-group:hover {
  filter: brightness(0.97);
}

.zone-group.active rect {
  outline: 3px solid #3b82f6;
  outline-offset: 3px;
}

.zone-label {
  font-size: 12px;
  font-weight: 700;
  fill: #334155;
  pointer-events: none;
}

.zone-attrs {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
}

.attr-tag {
  font-size: 9px;
  background: #4f46e5;
  color: white;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 700;
}

/* 校验弹窗 */
.validate-content {
  text-align: center;
  padding: 20px 0;
}

.rank-display {
  margin-bottom: 24px;
}

.rank-symbol {
  display: block;
  font-size: 96px;
  font-weight: 900;
  font-style: italic;
  line-height: 1;
}

.rank-summary {
  display: block;
  font-size: 16px;
  font-weight: 700;
  margin-top: 8px;
}

.rank-a .rank-symbol { color: #10b981; }
.rank-b .rank-symbol { color: #f59e0b; }
.rank-c .rank-symbol { color: #3b82f6; }
.rank-d .rank-symbol { color: #ef4444; }

.suggestions-section {
  background: #f8fafc;
  border-radius: 16px;
  padding: 20px;
  text-align: left;
}

.suggestions-section h5 {
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.suggestions-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.suggestions-list li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 0;
  font-size: 13px;
  color: #475569;
  line-height: 1.5;
}

.suggestions-list li .el-icon {
  flex-shrink: 0;
  margin-top: 2px;
  color: #94a3b8;
}

/* 工具类 */
.w-full { width: 100%; }
.flex { display: flex; }
.flex-1 { flex: 1; }
.gap-2 { gap: 8px; }
.mt-8 { margin-top: 32px; }
</style>
