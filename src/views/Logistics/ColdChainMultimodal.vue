<template>
  <div class="cold-chain-page">
    <div class="main-container">
      <!-- 左侧工具面板 -->
      <aside class="left-panel">
        <!-- 节点库 -->
        <div class="panel-section">
          <h3 class="section-title">节点库</h3>
          <div class="tool-group">
            <div
              v-for="nodeType in nodeTypes"
              :key="nodeType.type"
              class="tool-item node-tool"
              draggable="true"
              @dragstart="handleToolDragStart($event, nodeType.type)"
            >
              <span class="tool-icon" :style="{ backgroundColor: nodeType.color }">
                <el-icon v-if="nodeType.type === 'origin'"><Location /></el-icon>
                <el-icon v-else-if="nodeType.type === 'transfer'"><OfficeBuilding /></el-icon>
                <el-icon v-else><Flag /></el-icon>
              </span>
              <span class="tool-label">{{ nodeType.label }}</span>
            </div>
          </div>
        </div>

        <!-- 连线工具 -->
        <div class="panel-section">
          <h3 class="section-title">连线工具</h3>
          <div class="tool-group">
            <div
              v-for="transport in transportTypes"
              :key="transport.type"
              class="tool-item line-tool"
              :class="{ active: currentTransport === transport.type }"
              @click="handleLineToolClick(transport.type)"
            >
              <span class="line-preview" :class="transport.type"></span>
              <span class="tool-label">{{ transport.label }}</span>
            </div>
          </div>
        </div>

        <!-- 标签工具 -->
        <div class="panel-section">
          <h3 class="section-title">标签工具</h3>
          <div class="tool-group">
            <div
              v-for="label in labelTypes"
              :key="label.type"
              class="tool-item label-tool"
              :class="{ active: currentLabelTool === label.type }"
              @click="handleLabelToolClick(label.type)"
            >
              <el-icon :size="16"><component :is="label.icon" /></el-icon>
              <span class="tool-label">{{ label.label }}</span>
            </div>
          </div>
        </div>

        <!-- 快捷操作 -->
        <div class="panel-section">
          <h3 class="section-title">快捷操作</h3>
          <div class="tool-group action-buttons">
            <el-button size="small" @click="loadTemplate">加载模板</el-button>
            <el-button size="small" @click="clearCanvas">清空画布</el-button>
          </div>
        </div>
      </aside>

      <!-- 中央画布区 -->
      <div class="canvas-container">
        <!-- 工具栏 -->
        <div class="canvas-toolbar">
          <div class="toolbar-left">
            <el-button-group>
              <el-button size="small" @click="undo" :disabled="historyIndex <= 0">
                <el-icon><RefreshLeft /></el-icon> 撤销
              </el-button>
              <el-button size="small" @click="redo" :disabled="historyIndex >= history.length - 1">
                <el-icon><RefreshRight /></el-icon> 重做
              </el-button>
            </el-button-group>
            <el-button size="small" @click="deleteSelected" :disabled="!selectedElement" style="margin-left: 8px;">
              <el-icon><Delete /></el-icon> 删除
            </el-button>
          </div>
          <div class="toolbar-center">
            <span class="canvas-info">画布尺寸：{{ canvasWidth }} × {{ canvasHeight }}</span>
          </div>
          <div class="toolbar-right">
            <!-- 缩放功能已移除，画布固定大小 -->
          </div>
        </div>

        <!-- SVG画布 -->
        <div
          class="canvas-wrapper"
          ref="canvasWrapper"
          @dragover.prevent
          @drop="handleDrop"
        >
          <svg
            ref="mainCanvas"
            :width="canvasWidth"
            :height="canvasHeight"
            @click="handleCanvasClick"
          >
            <!-- 网格背景 -->
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e0e0e0" stroke-width="0.5"/>
              </pattern>
              <!-- 箭头标记 -->
              <marker id="arrowhead-road" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#43A047"/>
              </marker>
              <marker id="arrowhead-rail" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#1E88E5"/>
              </marker>
              <marker id="arrowhead-air" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#FB8C00"/>
              </marker>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)"/>

            <!-- 连线层 -->
            <g class="lines-layer">
              <g
                v-for="line in lines"
                :key="line.id"
                class="line-group"
                @click.stop="selectLine(line)"
              >
                <path
                  :d="getLinePath(line)"
                  :class="['transport-line', line.transport, { selected: selectedElement?.id === line.id }]"
                  :marker-end="`url(#arrowhead-${line.transport})`"
                />
                <!-- 运输方式标签 -->
                <rect
                  :x="getLineMidpoint(line).x - 30"
                  :y="getLineMidpoint(line).y - 20"
                  width="60" height="20" rx="3"
                  class="line-label-bg"
                />
                <text
                  :x="getLineMidpoint(line).x"
                  :y="getLineMidpoint(line).y - 6"
                  text-anchor="middle"
                  class="line-label-text"
                >{{ getTransportName(line.transport) }}</text>
              </g>
            </g>

            <!-- 节点层 -->
            <g class="nodes-layer">
              <g
                v-for="node in nodes"
                :key="node.id"
                :transform="`translate(${node.x}, ${node.y})`"
                class="node-group"
                :class="{ selected: selectedElement?.id === node.id, 'line-start': lineStartNode === node.id }"
                @mousedown="handleNodeMouseDown($event, node)"
              >
                <!-- 节点形状 -->
                <rect
                  v-if="node.type === 'transfer'"
                  x="-25" y="-25" width="50" height="50" rx="5"
                  :fill="getNodeColor(node.type)"
                  stroke="#fff" stroke-width="2"
                  class="node-shape"
                />
                <circle
                  v-else
                  r="28"
                  :fill="getNodeColor(node.type)"
                  stroke="#fff" stroke-width="2"
                  class="node-shape"
                />
                <!-- 换装时间标签 -->
                <text
                  v-if="node.type === 'transfer' && node.transferTime > 0"
                  y="-35" text-anchor="middle"
                  :fill="node.transferTime > TASK_INFO.maxBreakTime ? '#E53935' : '#FB8C00'"
                  font-size="11"
                >换装:{{ node.transferTime }}分钟</text>
                <!-- 节点名称 -->
                <text y="45" text-anchor="middle" fill="#333" font-size="13" class="node-label">{{ node.name }}</text>
                <!-- 设施信息 -->
                <text
                  v-if="node.facilities && node.facilities.length > 0"
                  y="60" text-anchor="middle" fill="#666" font-size="11"
                >({{ node.facilities.join('、') }})</text>
              </g>
            </g>

            <!-- 标签层 -->
            <g class="labels-layer">
              <g
                v-for="label in labels"
                :key="label.id"
                :transform="`translate(${label.x}, ${label.y})`"
                :class="['label-group', { selected: selectedElement?.id === label.id }]"
                @mousedown="handleLabelMouseDown($event, label)"
                @dblclick="handleLabelDblClick(label)"
              >
                <rect
                  x="-5" y="-18" rx="4"
                  :width="getLabelWidth(label)"
                  height="26"
                  :fill="getLabelStyle(label.type).bg"
                  :stroke="getLabelStyle(label.type).border"
                  stroke-width="2"
                />
                <text x="5" y="0" font-size="14">{{ getLabelStyle(label.type).icon }}</text>
                <text x="25" y="0" fill="#333" font-size="13">{{ label.text }}</text>
              </g>
            </g>
          </svg>
        </div>

        <!-- 状态栏 -->
        <div class="canvas-footer">
          <span class="status-text">{{ statusText }}</span>
        </div>
      </div>

      <!-- 右侧属性面板 -->
      <aside class="right-panel">
        <!-- 任务信息 -->
        <div class="panel-section">
          <h3 class="section-title">任务信息</h3>
          <div class="info-card">
            <div class="info-row">
              <span class="info-label">货物：</span>
              <span class="info-value">有机叶菜 {{ TASK_INFO.cargoWeight }}吨</span>
            </div>
            <div class="info-row">
              <span class="info-label">起点：</span>
              <span class="info-value">{{ TASK_INFO.origin }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">终点：</span>
              <span class="info-value">{{ TASK_INFO.destination }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">距离：</span>
              <span class="info-value">约{{ TASK_INFO.distance }}公里</span>
            </div>
            <div class="info-row">
              <span class="info-label">温控：</span>
              <span class="info-value highlight">{{ TASK_INFO.tempControl.min }}-{{ TASK_INFO.tempControl.max }}℃</span>
            </div>
            <div class="info-row">
              <span class="info-label">断链上限：</span>
              <span class="info-value highlight">≤{{ TASK_INFO.maxBreakTime }}分钟</span>
            </div>
          </div>
        </div>

        <!-- 节点属性面板 -->
        <div class="panel-section" v-if="selectedElement && selectedType === 'node'">
          <h3 class="section-title">节点属性</h3>
          <el-form label-width="80px" size="small">
            <el-form-item label="节点名称">
              <el-input v-model="selectedElement.name" placeholder="输入节点名称" />
            </el-form-item>
            <el-form-item label="节点类型">
              <el-select v-model="selectedElement.type" style="width: 100%;">
                <el-option label="产地" value="origin" />
                <el-option label="中转站" value="transfer" />
                <el-option label="目的地" value="destination" />
              </el-select>
            </el-form-item>
            <el-form-item label="位置信息">
              <el-input v-model="selectedElement.location" placeholder="如：福建省漳州市" />
            </el-form-item>
            <el-form-item label="设施配置">
              <el-checkbox-group v-model="selectedElement.facilities">
                <el-checkbox label="冷库" />
                <el-checkbox label="预冷库" />
              </el-checkbox-group>
            </el-form-item>
            <el-form-item v-if="selectedElement.type === 'transfer'" label="换装时间">
              <el-input-number
                v-model="selectedElement.transferTime"
                :min="0" :max="60"
                placeholder="分钟"
                style="width: 100%;"
              />
              <div v-if="selectedElement.transferTime > TASK_INFO.maxBreakTime" class="warning-tip">
                <el-icon color="#E53935"><Warning /></el-icon>
                <span style="color: #E53935; margin-left: 4px;">换装时间超过{{ TASK_INFO.maxBreakTime }}分钟!</span>
              </div>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="applyNodeChanges" style="width: 100%;">应用修改</el-button>
            </el-form-item>
          </el-form>
        </div>

        <!-- 连线属性面板 -->
        <div class="panel-section" v-if="selectedElement && selectedType === 'line'">
          <h3 class="section-title">运输段信息</h3>
          <el-form label-width="80px" size="small">
            <el-form-item label="起点">
              <el-input :value="getNodeById(selectedElement.from)?.name" readonly />
            </el-form-item>
            <el-form-item label="终点">
              <el-input :value="getNodeById(selectedElement.to)?.name" readonly />
            </el-form-item>
            <el-form-item label="运输方式">
              <el-input :value="TRANSPORT_PARAMS[selectedElement.transport]?.name" readonly />
            </el-form-item>
          </el-form>
          <p class="tip-text">提示：使用"距离标签"和"时间标签"在连线旁标注运输距离和时间</p>
        </div>

        <!-- 温控设置 -->
        <div class="panel-section">
          <h3 class="section-title">温度控制设置</h3>
          <el-form label-width="90px" size="small">
            <el-form-item label="目标温度(℃)">
              <div style="display: flex; align-items: center; gap: 4px;">
                <el-input-number v-model="tempControl.min" :min="-10" :max="10" size="small" :controls="false" style="width: 50px;" />
                <span>～</span>
                <el-input-number v-model="tempControl.max" :min="-10" :max="10" size="small" :controls="false" style="width: 50px;" />
              </div>
            </el-form-item>
            <el-form-item label="预警阈值(℃)">
              <el-input-number v-model="tempControl.warning" :min="0" :max="20" size="small" style="width: 100%;" />
            </el-form-item>
          </el-form>
        </div>

        <!-- 运输汇总 -->
        <div class="panel-section">
          <h3 class="section-title">全程运输汇总</h3>
          <div class="summary-card">
            <div class="summary-row">
              <span class="summary-label">运输距离合计：</span>
              <span class="summary-value">{{ totalDistance }} 公里</span>
            </div>
            <div class="summary-row">
              <span class="summary-label">运输时间合计：</span>
              <span class="summary-value">{{ formatTime(totalTransportTime) }}</span>
            </div>
            <div class="summary-row">
              <span class="summary-label">换装时间合计：</span>
              <span class="summary-value">{{ totalTransferTime }} 分钟</span>
            </div>
            <div class="summary-row total">
              <span class="summary-label">全程总耗时：</span>
              <span class="summary-value">{{ formatTime(totalTime) }}</span>
            </div>
            <el-divider />
            <div class="summary-row">
              <span class="summary-label">时效评估：</span>
              <span :class="['summary-value', timeStatusClass]">{{ timeStatus }}</span>
            </div>
            <div class="summary-row">
              <span class="summary-label">断链达标：</span>
              <span :class="['summary-value', transferStatusClass]">{{ transferStatus }}</span>
            </div>
          </div>
        </div>
      </aside>
    </div>

    <!-- 底部操作栏 -->
    <div class="footer-bar">
      <div class="footer-left">
        <el-button @click="saveDraft">
          <el-icon><FolderChecked /></el-icon> 保存草稿
        </el-button>
      </div>
      <div class="footer-center">
        <el-button type="primary" @click="validatePlan">
          <el-icon><CircleCheck /></el-icon> 校验方案
        </el-button>
        <el-button type="success" @click="exportImage">
          <el-icon><Picture /></el-icon> 导出流程图
        </el-button>
        <el-button type="success" @click="showReportDialog">
          <el-icon><Document /></el-icon> 生成报告
        </el-button>
      </div>
      <div class="footer-right">
        <el-button @click="showHelpDialog">
          <el-icon><QuestionFilled /></el-icon> 帮助
        </el-button>
      </div>
    </div>

    <!-- 校验结果弹窗 -->
    <el-dialog v-model="validateDialogVisible" title="方案校验结果" width="500px">
      <div class="validate-summary">
        <span style="color: #43A047;">通过 {{ validateResults.filter(r => r.type === 'success').length }}</span> |
        <span style="color: #FB8C00;">警告 {{ validateResults.filter(r => r.type === 'warning').length }}</span> |
        <span style="color: #E53935;">错误 {{ validateResults.filter(r => r.type === 'error').length }}</span>
      </div>
      <div class="validate-list">
        <div
          v-for="(result, index) in validateResults"
          :key="index"
          :class="['validate-item', result.type]"
        >
          <el-icon v-if="result.type === 'success'" color="#43A047"><CircleCheckFilled /></el-icon>
          <el-icon v-else-if="result.type === 'warning'" color="#FB8C00"><WarningFilled /></el-icon>
          <el-icon v-else color="#E53935"><CircleCloseFilled /></el-icon>
          <div class="validate-content">
            <div class="validate-title">{{ result.title }}</div>
            <div class="validate-desc">{{ result.desc }}</div>
          </div>
        </div>
      </div>
      <div
        v-if="validateResults.filter(r => r.type === 'error').length === 0 && validateResults.filter(r => r.type === 'warning').length === 0"
        class="validate-success-tip"
      >
        恭喜! 方案设计完整规范，可以导出报告。
      </div>
      <template #footer>
        <el-button type="primary" @click="validateDialogVisible = false">确定</el-button>
      </template>
    </el-dialog>

    <!-- 报告预览弹窗 -->
    <el-dialog v-model="reportDialogVisible" title="冷链多式联运方案报告" width="900px" top="5vh">
      <div class="report-content" v-html="reportHtml"></div>
      <template #footer>
        <el-button @click="reportDialogVisible = false">关闭</el-button>
        <el-button type="success" @click="downloadReport">下载报告</el-button>
      </template>
    </el-dialog>

    <!-- 帮助弹窗 -->
    <el-dialog v-model="helpDialogVisible" title="使用帮助" width="600px">
      <h4>操作步骤：</h4>
      <ol>
        <li><strong>添加节点：</strong>从左侧"节点库"拖拽节点到画布中</li>
        <li><strong>绘制连线：</strong>点击"连线工具"选择运输方式，然后在画布上依次点击起点和终点节点</li>
        <li><strong>编辑属性：</strong>点击画布上的节点或连线，在右侧面板编辑属性</li>
        <li><strong>添加标签：</strong>使用"标签工具"添加时间、温度等标注信息</li>
        <li><strong>校验方案：</strong>点击"校验方案"检查方案完整性</li>
        <li><strong>导出成果：</strong>点击"导出流程图"保存PNG图片</li>
      </ol>
      <h4>流程图标注要求：</h4>
      <ul>
        <li>标注各节点名称（蔬菜基地、始发站、终点站、北京批发市场）</li>
        <li>标注各段运输方式（公路/铁路/航空）</li>
        <li>标注各段预计运输时间</li>
        <li>标注转运节点的换装时间</li>
        <li>标注全程温度控制要求</li>
      </ul>
      <h4>快捷键：</h4>
      <ul>
        <li><code>Delete</code> - 删除选中元素</li>
        <li><code>Ctrl+Z</code> - 撤销</li>
        <li><code>Ctrl+Y</code> - 重做</li>
        <li><code>Escape</code> - 退出当前模式</li>
      </ul>
      <template #footer>
        <el-button type="primary" @click="helpDialogVisible = false">知道了</el-button>
      </template>
    </el-dialog>

    <!-- 时间输入弹窗 -->
    <el-dialog v-model="timeInputVisible" title="设置运输时间" width="300px">
      <el-form label-width="60px">
        <el-form-item label="小时">
          <el-input-number v-model="timeInputHours" :min="0" :max="99" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="分钟">
          <el-input-number v-model="timeInputMinutes" :min="0" :max="59" style="width: 100%;" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="timeInputVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmTimeInput">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import html2canvas from 'html2canvas'
import {
  Location, OfficeBuilding, Flag, RefreshLeft, RefreshRight, Delete,
  FolderChecked, CircleCheck, Picture, Document, QuestionFilled,
  Warning, CircleCheckFilled, WarningFilled, CircleCloseFilled,
  Odometer, Timer, Sunny, Van
} from '@element-plus/icons-vue'

// 运输方式参数 - 照搬原项目 data.js
const TRANSPORT_PARAMS = {
  road: {
    name: '公路冷链运输（冷藏车）',
    nameShort: '公路',
    color: '#43A047',
    unitPrice: 0.35,
    avgSpeed: 65,
    tempControl: '精准控温',
    flexibility: '高',
    description: '灵活性高，适合短途和末端配送'
  },
  rail: {
    name: '铁路冷链运输（冷藏集装箱）',
    nameShort: '铁路',
    color: '#1E88E5',
    unitPrice: 0.80,
    avgSpeed: 120,
    tempControl: '集装箱控温',
    flexibility: '中',
    description: '适合长距离大批量运输，成本适中'
  },
  air: {
    name: '航空冷链运输（冷链货舱）',
    nameShort: '航空',
    color: '#FB8C00',
    unitPrice: 3.50,
    avgSpeed: 800,
    tempControl: '专业冷链舱',
    flexibility: '低',
    description: '速度最快，适合高价值、时效性强货物'
  }
}

// 任务信息 - 照搬原项目 data.js
const TASK_INFO = {
  customerName: '绿鲜源有限公司',
  cargoType: '有机叶菜（菜心、芥蓝等）',
  cargoWeight: 5,
  origin: '漳州蔬菜基地',
  destination: '北京批发市场',
  distance: 2000,
  tempControl: { min: 0, max: 4 },
  maxBreakTime: 20,
  notes: '叶菜类断链敏感度高，温度波动>5℃易损伤'
}

// 节点类型配置
const nodeTypes = [
  { type: 'origin', label: '产地节点', color: '#43A047' },
  { type: 'transfer', label: '中转站节点', color: '#1E88E5' },
  { type: 'destination', label: '目的地节点', color: '#E53935' }
]

// 运输方式配置
const transportTypes = [
  { type: 'road', label: '公路运输' },
  { type: 'rail', label: '铁路运输' },
  { type: 'air', label: '航空运输' }
]

// 标签类型配置
const labelTypes = [
  { type: 'distance', label: '距离标签', icon: Odometer },
  { type: 'time', label: '时间标签', icon: Timer },
  { type: 'temp', label: '温度标签', icon: Sunny }
]

// 画布状态
const canvasWidth = ref(900)
const canvasHeight = ref(550)
const canvasWrapper = ref(null)
const mainCanvas = ref(null)
const statusText = ref('就绪 - 从左侧拖拽节点到画布开始设计')

// 数据状态
const nodes = ref([])
const lines = ref([])
const labels = ref([])
let nodeIdCounter = 1
let lineIdCounter = 1
let labelIdCounter = 1

// 选择状态
const selectedElement = ref(null)
const selectedType = ref(null) // 'node', 'line', 'label'

// 工具状态
const currentTransport = ref(null)
const currentLabelTool = ref(null)
const isDrawingLine = ref(false)
const lineStartNode = ref(null)

// 历史记录
const history = ref([])
const historyIndex = ref(-1)

// 温控设置
const tempControl = ref({ min: 0, max: 4, warning: 6 })

// 弹窗状态
const validateDialogVisible = ref(false)
const reportDialogVisible = ref(false)
const helpDialogVisible = ref(false)
const timeInputVisible = ref(false)
const validateResults = ref([])
const reportHtml = ref('')

// 时间输入
const timeInputHours = ref(0)
const timeInputMinutes = ref(0)
const editingLabel = ref(null)

// 计算属性
const totalDistance = computed(() => {
  return labels.value
    .filter(l => l.type === 'distance')
    .reduce((sum, l) => sum + (l.value || 0), 0)
})

const totalTransportTime = computed(() => {
  return labels.value
    .filter(l => l.type === 'time')
    .reduce((sum, l) => sum + (l.value || 0), 0)
})

const totalTransferTime = computed(() => {
  return nodes.value
    .filter(n => n.type === 'transfer')
    .reduce((sum, n) => sum + (n.transferTime || 0), 0)
})

const totalTime = computed(() => {
  return totalTransportTime.value + totalTransferTime.value
})

const timeStatus = computed(() => {
  const hours = totalTime.value / 60
  if (totalTime.value === 0) return '待计算'
  if (hours <= 15) return '优秀'
  if (hours <= 24) return '一般'
  return '较差'
})

const timeStatusClass = computed(() => {
  if (totalTime.value === 0) return 'status-pending'
  const hours = totalTime.value / 60
  if (hours <= 15) return 'status-success'
  if (hours <= 24) return 'status-warning'
  return 'status-error'
})

const transferStatus = computed(() => {
  const transferNodes = nodes.value.filter(n => n.type === 'transfer')
  if (transferNodes.length === 0) return '待计算'
  const overTimeNodes = transferNodes.filter(n => n.transferTime > TASK_INFO.maxBreakTime)
  if (overTimeNodes.length > 0) {
    return `${overTimeNodes.map(n => n.name).join('、')}超时`
  }
  return '全部达标'
})

const transferStatusClass = computed(() => {
  const transferNodes = nodes.value.filter(n => n.type === 'transfer')
  if (transferNodes.length === 0) return 'status-pending'
  const overTimeNodes = transferNodes.filter(n => n.transferTime > TASK_INFO.maxBreakTime)
  return overTimeNodes.length > 0 ? 'status-warning' : 'status-success'
})

// 方法
const formatTime = (minutes) => {
  if (!minutes) return '0'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h > 0 && m > 0) return `${h}小时${m}分钟`
  if (h > 0) return `${h}小时`
  return `${m}分钟`
}

const getNodeColor = (type) => {
  const colors = { origin: '#43A047', transfer: '#1E88E5', destination: '#E53935' }
  return colors[type] || '#1E88E5'
}

const getTransportName = (transport) => {
  return TRANSPORT_PARAMS[transport]?.nameShort || transport
}

const getNodeById = (id) => {
  return nodes.value.find(n => n.id === id)
}

const getLinePath = (line) => {
  const fromNode = getNodeById(line.from)
  const toNode = getNodeById(line.to)
  if (!fromNode || !toNode) return ''
  return `M ${fromNode.x} ${fromNode.y} L ${toNode.x} ${toNode.y}`
}

const getLineMidpoint = (line) => {
  const fromNode = getNodeById(line.from)
  const toNode = getNodeById(line.to)
  if (!fromNode || !toNode) return { x: 0, y: 0 }
  return {
    x: (fromNode.x + toNode.x) / 2,
    y: (fromNode.y + toNode.y) / 2
  }
}

const getLabelStyle = (type) => {
  const styles = {
    distance: { bg: '#e8f5e9', border: '#43A047', icon: '📏' },
    time: { bg: '#fff3e0', border: '#FB8C00', icon: '⏱' },
    temp: { bg: '#e3f2fd', border: '#1E88E5', icon: '🌡' }
  }
  return styles[type] || styles.temp
}

const getLabelWidth = (label) => {
  return label.text.length * 10 + 40
}

// 历史记录
const saveHistory = () => {
  const state = {
    nodes: JSON.parse(JSON.stringify(nodes.value)),
    lines: JSON.parse(JSON.stringify(lines.value)),
    labels: JSON.parse(JSON.stringify(labels.value))
  }
  history.value = history.value.slice(0, historyIndex.value + 1)
  history.value.push(state)
  historyIndex.value = history.value.length - 1
  if (history.value.length > 50) {
    history.value.shift()
    historyIndex.value--
  }
}

const loadState = (state) => {
  nodes.value = JSON.parse(JSON.stringify(state.nodes))
  lines.value = JSON.parse(JSON.stringify(state.lines))
  labels.value = JSON.parse(JSON.stringify(state.labels))
  clearSelection()
}

const undo = () => {
  if (historyIndex.value <= 0) return
  historyIndex.value--
  loadState(history.value[historyIndex.value])
  statusText.value = '已撤销'
}

const redo = () => {
  if (historyIndex.value >= history.value.length - 1) return
  historyIndex.value++
  loadState(history.value[historyIndex.value])
  statusText.value = '已重做'
}

// 节点操作
const createNode = (type, x, y) => {
  const defaultNames = { origin: '产地节点', transfer: '中转站', destination: '目的地' }
  const node = {
    id: `node_${nodeIdCounter++}`,
    type,
    name: defaultNames[type],
    location: '',
    x,
    y,
    facilities: [],
    transferTime: type === 'transfer' ? 15 : 0
  }
  nodes.value.push(node)
  saveHistory()
  return node
}

const handleToolDragStart = (e, type) => {
  e.dataTransfer.setData('nodeType', type)
}

const handleDrop = (e) => {
  const nodeType = e.dataTransfer.getData('nodeType')
  if (!nodeType) return

  const svg = mainCanvas.value
  const rect = svg.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top

  createNode(nodeType, Math.max(30, Math.min(canvasWidth.value - 30, x)), Math.max(30, Math.min(canvasHeight.value - 30, y)))
  statusText.value = '已添加节点，点击节点可编辑属性'
}

const handleNodeMouseDown = (e, node) => {
  e.preventDefault()
  e.stopPropagation()

  // 连线模式
  if (isDrawingLine.value) {
    handleLineNodeClick(node)
    return
  }

  // 拖拽逻辑
  const startX = e.clientX
  const startY = e.clientY
  const origX = node.x
  const origY = node.y
  let moved = false

  const onMouseMove = (moveEvent) => {
    const dx = moveEvent.clientX - startX
    const dy = moveEvent.clientY - startY
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      moved = true
      node.x = Math.max(30, Math.min(canvasWidth.value - 30, origX + dx))
      node.y = Math.max(30, Math.min(canvasHeight.value - 30, origY + dy))
    }
  }

  const onMouseUp = () => {
    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseup', onMouseUp)
    if (moved) {
      saveHistory()
    } else {
      selectNode(node)
    }
  }

  document.addEventListener('mousemove', onMouseMove)
  document.addEventListener('mouseup', onMouseUp)
}

const selectNode = (node) => {
  clearSelection()
  selectedElement.value = node
  selectedType.value = 'node'
  statusText.value = `已选中节点"${node.name}"，在右侧面板编辑属性`
}

const applyNodeChanges = () => {
  saveHistory()
  statusText.value = '节点属性已更新'
  ElMessage.success('节点属性已更新')
}

// 连线操作
const handleLineToolClick = (transport) => {
  currentLabelTool.value = null
  if (currentTransport.value === transport) {
    currentTransport.value = null
    isDrawingLine.value = false
    lineStartNode.value = null
    statusText.value = '已取消连线模式'
  } else {
    currentTransport.value = transport
    isDrawingLine.value = true
    lineStartNode.value = null
    statusText.value = `已选择${TRANSPORT_PARAMS[transport].name}，请依次点击起点和终点节点`
  }
}

const handleLineNodeClick = (node) => {
  if (!lineStartNode.value) {
    lineStartNode.value = node.id
    statusText.value = `已选择起点"${node.name}"，请点击终点节点`
  } else if (lineStartNode.value !== node.id) {
    createLine(lineStartNode.value, node.id, currentTransport.value)
    lineStartNode.value = null
    statusText.value = '连线创建成功，继续点击节点创建新连线，或点击其他工具退出'
  }
}

const createLine = (fromId, toId, transport) => {
  const line = {
    id: `line_${lineIdCounter++}`,
    from: fromId,
    to: toId,
    transport
  }
  lines.value.push(line)
  saveHistory()
  return line
}

const selectLine = (line) => {
  clearSelection()
  selectedElement.value = line
  selectedType.value = 'line'
  statusText.value = '已选中运输段，查看右侧面板信息'
}

// 标签操作
const handleLabelToolClick = (type) => {
  currentTransport.value = null
  isDrawingLine.value = false
  lineStartNode.value = null

  if (currentLabelTool.value === type) {
    currentLabelTool.value = null
    statusText.value = '已取消标签模式'
  } else {
    currentLabelTool.value = type
    const labelNames = { distance: '距离', time: '时间', temp: '温度' }
    statusText.value = `已选择${labelNames[type]}标签，请在画布上点击添加`
  }
}

const handleCanvasClick = (e) => {
  if (e.target.tagName === 'rect' && e.target.getAttribute('fill') === 'url(#grid)') {
    if (currentLabelTool.value) {
      const rect = e.currentTarget.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      createLabel(currentLabelTool.value, x, y)
      const labelNames = { distance: '距离', time: '时间', temp: '温度' }
      statusText.value = `已添加${labelNames[currentLabelTool.value]}标签，双击可编辑数值`
      currentLabelTool.value = null
    } else {
      clearSelection()
    }
  }
}

const createLabel = (type, x, y) => {
  const defaultTexts = {
    distance: '双击输入距离',
    time: '双击输入时间',
    temp: '0-4℃'
  }
  const label = {
    id: `label_${labelIdCounter++}`,
    type,
    x,
    y,
    value: 0,
    hours: 0,
    minutes: 0,
    text: defaultTexts[type]
  }
  labels.value.push(label)
  saveHistory()
  return label
}

const handleLabelMouseDown = (e, label) => {
  e.preventDefault()
  e.stopPropagation()

  // 选中标签
  selectedElement.value = label
  selectedType.value = 'label'

  const startX = e.clientX
  const startY = e.clientY
  const origX = label.x
  const origY = label.y
  let moved = false

  const onMouseMove = (moveEvent) => {
    const dx = moveEvent.clientX - startX
    const dy = moveEvent.clientY - startY
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      moved = true
      label.x = origX + dx
      label.y = origY + dy
    }
  }

  const onMouseUp = () => {
    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseup', onMouseUp)
    if (moved) {
      saveHistory()
    }
  }

  document.addEventListener('mousemove', onMouseMove)
  document.addEventListener('mouseup', onMouseUp)
}

const handleLabelDblClick = (label) => {
  editingLabel.value = label
  if (label.type === 'temp') {
    ElMessageBox.prompt('请输入温度控制要求：', '温度标签', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputValue: label.text
    }).then(({ value }) => {
      label.text = value
      saveHistory()
    }).catch(() => {})
  } else if (label.type === 'distance') {
    ElMessageBox.prompt('请输入距离（公里）：', '距离标签', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputValue: label.value || '',
      inputType: 'number'
    }).then(({ value }) => {
      label.value = parseFloat(value) || 0
      label.text = label.value > 0 ? `${label.value} km` : '双击输入距离'
      saveHistory()
    }).catch(() => {})
  } else if (label.type === 'time') {
    timeInputHours.value = label.hours || 0
    timeInputMinutes.value = label.minutes || 0
    timeInputVisible.value = true
  }
}

const confirmTimeInput = () => {
  if (editingLabel.value) {
    editingLabel.value.hours = timeInputHours.value
    editingLabel.value.minutes = timeInputMinutes.value
    editingLabel.value.value = timeInputHours.value * 60 + timeInputMinutes.value

    const h = timeInputHours.value
    const m = timeInputMinutes.value
    if (h > 0 && m > 0) {
      editingLabel.value.text = `${h}小时${m}分钟`
    } else if (h > 0) {
      editingLabel.value.text = `${h}小时`
    } else if (m > 0) {
      editingLabel.value.text = `${m}分钟`
    } else {
      editingLabel.value.text = '双击输入时间'
    }
    saveHistory()
  }
  timeInputVisible.value = false
}

// 选择操作
const clearSelection = () => {
  selectedElement.value = null
  selectedType.value = null
}

const deleteSelected = () => {
  if (!selectedElement.value) return

  if (selectedType.value === 'node') {
    const nodeId = selectedElement.value.id
    lines.value = lines.value.filter(l => l.from !== nodeId && l.to !== nodeId)
    nodes.value = nodes.value.filter(n => n.id !== nodeId)
  } else if (selectedType.value === 'line') {
    lines.value = lines.value.filter(l => l.id !== selectedElement.value.id)
  } else if (selectedType.value === 'label') {
    labels.value = labels.value.filter(l => l.id !== selectedElement.value.id)
  }

  clearSelection()
  saveHistory()
  statusText.value = '已删除选中元素'
}

// 模板和清空
const loadTemplate = () => {
  if (nodes.value.length > 0) {
    ElMessageBox.confirm('加载参考布局将清空当前画布，是否继续？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      doLoadTemplate()
    }).catch(() => {})
  } else {
    doLoadTemplate()
  }
}

const doLoadTemplate = () => {
  nodes.value = []
  lines.value = []
  labels.value = []
  nodeIdCounter = 1
  lineIdCounter = 1
  labelIdCounter = 1

  // 根据画布大小动态计算节点位置
  const w = canvasWidth.value
  const h = canvasHeight.value
  const margin = 60
  const spacing = (w - margin * 2) / 3

  const templateNodes = [
    { type: 'origin', name: '产地节点', x: margin, y: h / 2 },
    { type: 'transfer', name: '中转站1', x: margin + spacing, y: h / 2 },
    { type: 'transfer', name: '中转站2', x: margin + spacing * 2, y: h / 2 },
    { type: 'destination', name: '目的地节点', x: w - margin, y: h / 2 }
  ]

  templateNodes.forEach(t => {
    nodes.value.push({
      id: `node_${nodeIdCounter++}`,
      type: t.type,
      name: t.name,
      location: '',
      x: t.x,
      y: t.y,
      facilities: [],
      transferTime: t.type === 'transfer' ? 0 : 0
    })
  })

  saveHistory()
  statusText.value = '已加载参考布局，请点击各节点填写名称和属性，然后使用连线工具连接节点'
}

const clearCanvas = () => {
  if (nodes.value.length === 0 && lines.value.length === 0 && labels.value.length === 0) {
    statusText.value = '画布已经是空的'
    return
  }

  ElMessageBox.confirm('确定要清空画布吗？此操作可通过撤销恢复。', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    nodes.value = []
    lines.value = []
    labels.value = []
    clearSelection()
    saveHistory()
    statusText.value = '画布已清空'
  }).catch(() => {})
}

// 校验
const validatePlan = () => {
  const results = []

  const hasOrigin = nodes.value.some(n => n.type === 'origin')
  const hasDestination = nodes.value.some(n => n.type === 'destination')

  if (!hasOrigin) {
    results.push({ type: 'error', title: '缺少产地节点', desc: '请添加一个产地节点作为运输起点' })
  } else {
    results.push({ type: 'success', title: '产地节点', desc: '已设置产地节点' })
  }

  if (!hasDestination) {
    results.push({ type: 'error', title: '缺少目的地节点', desc: '请添加一个目的地节点作为运输终点' })
  } else {
    results.push({ type: 'success', title: '目的地节点', desc: '已设置目的地节点' })
  }

  if (nodes.value.length < 2) {
    results.push({ type: 'error', title: '节点数量不足', desc: '请至少添加2个节点' })
  }

  if (lines.value.length === 0 && nodes.value.length > 1) {
    results.push({ type: 'error', title: '缺少运输连线', desc: '请使用连线工具连接各节点' })
  } else if (lines.value.length > 0) {
    const connectedNodes = new Set()
    lines.value.forEach(line => {
      connectedNodes.add(line.from)
      connectedNodes.add(line.to)
    })
    const unconnectedNodes = nodes.value.filter(n => !connectedNodes.has(n.id))
    if (unconnectedNodes.length > 0) {
      results.push({ type: 'warning', title: '存在未连接的节点', desc: `节点"${unconnectedNodes.map(n => n.name).join('、')}"未与其他节点连接` })
    } else {
      results.push({ type: 'success', title: '节点连接完整', desc: '所有节点已正确连接' })
    }
  }

  const transferNodes = nodes.value.filter(n => n.type === 'transfer')
  if (transferNodes.length > 0) {
    const overTimeNodes = transferNodes.filter(n => n.transferTime > TASK_INFO.maxBreakTime)
    if (overTimeNodes.length > 0) {
      results.push({ type: 'warning', title: '换装时间超标', desc: `${overTimeNodes.map(n => n.name).join('、')}的换装时间超过${TASK_INFO.maxBreakTime}分钟` })
    } else {
      results.push({ type: 'success', title: '换装时间达标', desc: `所有中转站换装时间均≤${TASK_INFO.maxBreakTime}分钟` })
    }
    const noTimeNodes = transferNodes.filter(n => !n.transferTime)
    if (noTimeNodes.length > 0) {
      results.push({ type: 'warning', title: '换装时间未设置', desc: `${noTimeNodes.map(n => n.name).join('、')}未设置换装时间` })
    }
  }

  const hasTempLabel = labels.value.some(l => l.type === 'temp')
  if (!hasTempLabel) {
    results.push({ type: 'warning', title: '缺少温度控制标注', desc: '请使用温度标签工具添加全程温控要求标注' })
  } else {
    results.push({ type: 'success', title: '温度控制标注', desc: '已添加温度控制要求标注' })
  }

  validateResults.value = results
  validateDialogVisible.value = true
}

// 导出图片
const exportImage = async () => {
  if (nodes.value.length === 0) {
    ElMessage.warning('画布为空，请先设计方案')
    return
  }

  statusText.value = '正在生成图片...'

  try {
    // 获取canvas-wrapper元素（包含SVG的容器）
    const canvasWrapper = document.querySelector('.cold-chain-page .canvas-wrapper')
    if (!canvasWrapper) {
      throw new Error('找不到画布容器')
    }

    // 临时移除选中状态样式
    const selectedElements = canvasWrapper.querySelectorAll('.selected, .line-start')
    selectedElements.forEach(el => {
      el.classList.add('temp-hide-selection')
      el.classList.remove('selected', 'line-start')
    })

    // 使用html2canvas渲染
    const canvas = await html2canvas(canvasWrapper, {
      backgroundColor: '#ffffff',
      scale: 2, // 2倍清晰度
      useCORS: true,
      allowTaint: true,
      logging: false
    })

    // 恢复选中状态
    selectedElements.forEach(el => {
      el.classList.remove('temp-hide-selection')
    })

    // 下载图片
    canvas.toBlob((blob) => {
      if (blob) {
        const blobUrl = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = blobUrl
        link.download = '冷链多式联运流程图.png'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(blobUrl)

        statusText.value = '流程图已导出'
        ElMessage.success('流程图已导出')
      } else {
        throw new Error('生成图片失败')
      }
    }, 'image/png', 1.0)
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败，请重试')
    statusText.value = '导出失败'
  }
}

const inlineStylesToSvg = (svgClone) => {
  const colors = {
    primary: '#1E88E5',
    success: '#43A047',
    warning: '#FB8C00',
    error: '#E53935'
  }

  // 运输线条
  svgClone.querySelectorAll('.transport-line').forEach(line => {
    line.setAttribute('fill', 'none')
    line.setAttribute('stroke-width', '3')
    if (line.classList.contains('road')) {
      line.setAttribute('stroke', colors.success)
    } else if (line.classList.contains('rail')) {
      line.setAttribute('stroke', colors.primary)
      line.setAttribute('stroke-dasharray', '10, 5')
    } else if (line.classList.contains('air')) {
      line.setAttribute('stroke', colors.warning)
      line.setAttribute('stroke-dasharray', '5, 3, 1, 3')
    }
  })

  // 连线标签背景
  svgClone.querySelectorAll('.line-label-bg').forEach(bg => {
    bg.setAttribute('fill', '#ffffff')
    bg.setAttribute('fill-opacity', '0.95')
    bg.setAttribute('stroke', '#e0e0e0')
    bg.setAttribute('stroke-width', '1')
  })

  // 连线标签文字
  svgClone.querySelectorAll('.line-label-text').forEach(text => {
    text.setAttribute('font-size', '11px')
    text.setAttribute('font-family', 'Microsoft YaHei, sans-serif')
    text.setAttribute('fill', '#333')
  })

  // 节点形状 - 确保填充色和边框
  svgClone.querySelectorAll('.node-shape').forEach(shape => {
    if (!shape.getAttribute('fill')) {
      shape.setAttribute('fill', colors.primary)
    }
    if (!shape.getAttribute('stroke')) {
      shape.setAttribute('stroke', '#fff')
    }
    shape.setAttribute('stroke-width', '2')
  })

  // 节点标签
  svgClone.querySelectorAll('.node-label').forEach(label => {
    label.setAttribute('font-size', '13px')
    label.setAttribute('font-family', 'Microsoft YaHei, sans-serif')
    label.setAttribute('text-anchor', 'middle')
    if (!label.getAttribute('fill')) {
      label.setAttribute('fill', '#333')
    }
  })

  // 标签组 - 处理所有标签
  svgClone.querySelectorAll('.label-group').forEach(group => {
    // 标签背景矩形
    group.querySelectorAll('rect').forEach(rect => {
      const currentFill = rect.getAttribute('fill')
      if (!currentFill || currentFill === 'none') {
        rect.setAttribute('fill', '#e8f5e9')
      }
      const currentStroke = rect.getAttribute('stroke')
      if (currentStroke) {
        rect.setAttribute('stroke-width', '2')
      }
    })
    // 标签文字
    group.querySelectorAll('text').forEach(text => {
      text.setAttribute('font-family', 'Microsoft YaHei, sans-serif')
      if (!text.getAttribute('fill')) {
        text.setAttribute('fill', '#333')
      }
    })
  })

  // 节点组中的所有文字
  svgClone.querySelectorAll('.node-group text').forEach(text => {
    text.setAttribute('font-family', 'Microsoft YaHei, sans-serif')
    if (!text.getAttribute('fill')) {
      text.setAttribute('fill', '#333')
    }
  })

  // 确保marker箭头正确显示
  const defs = svgClone.querySelector('defs')
  if (defs) {
    defs.querySelectorAll('marker').forEach(marker => {
      const polygon = marker.querySelector('polygon')
      if (polygon) {
        const markerId = marker.getAttribute('id')
        if (markerId === 'arrowhead-road') {
          polygon.setAttribute('fill', colors.success)
        } else if (markerId === 'arrowhead-rail') {
          polygon.setAttribute('fill', colors.primary)
        } else if (markerId === 'arrowhead-air') {
          polygon.setAttribute('fill', colors.warning)
        }
      }
    })
  }

  // 移除可能导致问题的transform
  svgClone.querySelectorAll('[transform]').forEach(el => {
    // 保留节点和标签的transform（它们需要定位）
    if (!el.classList.contains('node-group') &&
        !el.classList.contains('label-group') &&
        !el.tagName.toLowerCase() === 'g') {
      // 其他元素的transform可能需要处理
    }
  })
}

// 报告
const showReportDialog = () => {
  if (nodes.value.length === 0) {
    ElMessage.warning('请先完成方案设计')
    return
  }
  generateReportHtml()
  reportDialogVisible.value = true
}

const generateReportHtml = () => {
  const originNode = nodes.value.find(n => n.type === 'origin')
  const destNode = nodes.value.find(n => n.type === 'destination')
  const transportModes = [...new Set(lines.value.map(l => l.transport))]
  const transportMode = transportModes.length > 1
    ? transportModes.map(t => TRANSPORT_PARAMS[t]?.nameShort).join('+') + '联运'
    : (TRANSPORT_PARAMS[transportModes[0]]?.nameShort || '多式联运')

  const today = new Date()
  const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`

  const transferNodes = nodes.value.filter(n => n.type === 'transfer')

  reportHtml.value = `
    <div class="report-section">
      <h3>一、方案概述</h3>
      <table class="report-table">
        <tr><th style="width:120px;">项目</th><th>内容</th></tr>
        <tr><td>客户名称</td><td>绿鲜源有限公司</td></tr>
        <tr><td>货物信息</td><td>有机叶菜（菜心、芥蓝等），${TASK_INFO.cargoWeight}吨</td></tr>
        <tr><td>运输路线</td><td>${originNode?.name || TASK_INFO.origin} → ${destNode?.name || TASK_INFO.destination}</td></tr>
        <tr><td>运输方式</td><td>${transportMode}</td></tr>
        <tr><td>预计时间</td><td>${formatTime(totalTime.value)}</td></tr>
        <tr><td>温控要求</td><td>${tempControl.value.min}-${tempControl.value.max}℃</td></tr>
        <tr><td>方案日期</td><td>${dateStr}</td></tr>
      </table>
    </div>

    <div class="report-section">
      <h3>二、详细运输计划表</h3>
      <table class="report-table">
        <tr><th>运输段次</th><th>运输方式</th><th>起止地点</th><th>距离</th><th>时间</th></tr>
        ${lines.value.map((line, index) => {
          const fromNode = getNodeById(line.from)
          const toNode = getNodeById(line.to)
          const params = TRANSPORT_PARAMS[line.transport]
          return `<tr>
            <td>第${index + 1}段</td>
            <td>${params?.name || '-'}</td>
            <td>${fromNode?.name || '-'} → ${toNode?.name || '-'}</td>
            <td>-</td>
            <td>-</td>
          </tr>`
        }).join('')}
        <tr style="font-weight:bold;background:#f5f5f5;">
          <td>合计</td><td>-</td><td>-</td>
          <td>${totalDistance.value > 0 ? totalDistance.value + ' km' : '-'}</td>
          <td>${formatTime(totalTransportTime.value)}</td>
        </tr>
      </table>
    </div>

    <div class="report-section">
      <h3>三、转运节点换装安排</h3>
      ${transferNodes.length > 0 ? `
      <table class="report-table">
        <tr><th>中转站</th><th>换装时间</th><th>是否达标(≤${TASK_INFO.maxBreakTime}分钟)</th><th>备注</th></tr>
        ${transferNodes.map(node => `
        <tr>
          <td>${node.name}</td>
          <td>${node.transferTime || 0} 分钟</td>
          <td style="color:${(node.transferTime || 0) <= TASK_INFO.maxBreakTime ? '#43A047' : '#E53935'}">
            ${(node.transferTime || 0) <= TASK_INFO.maxBreakTime ? '达标' : '超标'}
          </td>
          <td>${(node.transferTime || 0) > TASK_INFO.maxBreakTime ? '需优化换装流程' : '正常'}</td>
        </tr>
        `).join('')}
        <tr style="font-weight:bold;background:#f5f5f5;">
          <td>合计</td><td>${totalTransferTime.value} 分钟</td><td>-</td><td>-</td>
        </tr>
      </table>` : '<p>本方案无中转站，采用直达运输方式。</p>'}
    </div>

    <div class="report-section">
      <h3>四、时间汇总</h3>
      <table class="report-table">
        <tr><th style="width:150px;">项目</th><th>时间</th><th>说明</th></tr>
        <tr><td>运输时间合计</td><td>${formatTime(totalTransportTime.value)}</td><td>各运输段时间标签之和</td></tr>
        <tr><td>换装时间合计</td><td>${totalTransferTime.value} 分钟</td><td>各中转站换装时间之和</td></tr>
        <tr style="font-weight:bold;background:#e3f2fd;"><td>全程总耗时</td><td>${formatTime(totalTime.value)}</td><td>运输时间 + 换装时间</td></tr>
      </table>
    </div>

    <div class="report-section">
      <h3>五、温度控制说明</h3>
      <table class="report-table">
        <tr><th style="width:150px;">项目</th><th>要求</th></tr>
        <tr><td>目标温度</td><td>${tempControl.value.min}-${tempControl.value.max}℃</td></tr>
        <tr><td>断链时间上限</td><td>每次换装 ≤${TASK_INFO.maxBreakTime}分钟</td></tr>
        <tr><td>货物特性</td><td>${TASK_INFO.notes}</td></tr>
      </table>
    </div>

    <div class="report-section">
      <h3>六、风险提示</h3>
      <div style="background:#fff8e1;padding:15px;border-radius:4px;border-left:4px solid #FB8C00;">
        <p style="margin:0 0 10px 0;"><strong>1. 天气风险：</strong>如遇恶劣天气，运输可能延误，建议预留缓冲时间。</p>
        <p style="margin:0 0 10px 0;"><strong>2. 换装风险：</strong>中转站换装时需确保冷链不断，控制断链时间≤${TASK_INFO.maxBreakTime}分钟。</p>
        <p style="margin:0 0 10px 0;"><strong>3. 温控风险：</strong>全程需保持${tempControl.value.min}-${tempControl.value.max}℃，温度波动>5℃会造成货物损伤。</p>
        <p style="margin:0;"><strong>4. 时效风险：</strong>叶菜类货物保鲜期短，建议全程控制在24小时以内。</p>
      </div>
    </div>

    <div class="report-section">
      <h3>七、方案评估</h3>
      <table class="report-table">
        <tr><th>评估维度</th><th>结果</th><th>说明</th></tr>
        <tr>
          <td>时效性</td>
          <td style="color:${totalTime.value/60 <= 15 ? '#43A047' : totalTime.value/60 <= 24 ? '#FB8C00' : '#E53935'}">
            ${totalTime.value/60 <= 15 ? '优秀' : totalTime.value/60 <= 24 ? '良好' : '需优化'}
          </td>
          <td>全程${formatTime(totalTime.value)}</td>
        </tr>
        <tr>
          <td>冷链完整性</td>
          <td style="color:${transferNodes.every(n => (n.transferTime || 0) <= TASK_INFO.maxBreakTime) ? '#43A047' : '#E53935'}">
            ${transferNodes.every(n => (n.transferTime || 0) <= TASK_INFO.maxBreakTime) ? '达标' : '存在风险'}
          </td>
          <td>${transferNodes.length > 0 ? `${transferNodes.length}个换装点，换装时间合计${totalTransferTime.value}分钟` : '无换装'}</td>
        </tr>
      </table>
    </div>
  `
}

const downloadReport = () => {
  const printWindow = window.open('', '_blank')
  printWindow.document.write(`
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>冷链多式联运方案报告</title>
  <style>
    body { font-family: "Microsoft YaHei", sans-serif; padding: 40px; color: #333; line-height: 1.6; }
    h1 { text-align: center; color: #1E88E5; border-bottom: 2px solid #1E88E5; padding-bottom: 10px; }
    h3 { color: #1E88E5; border-left: 4px solid #1E88E5; padding-left: 10px; margin-top: 25px; }
    table { width: 100%; border-collapse: collapse; margin: 15px 0; }
    th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
    th { background: #f5f5f5; }
    .report-section { margin-bottom: 20px; }
  </style>
</head>
<body>
  <h1>冷链多式联运方案报告</h1>
  ${reportHtml.value}
  <script>window.onload = function() { window.print(); };<\/script>
</body>
</html>
  `)
  printWindow.document.close()
  ElMessage.success('请在打印对话框中选择"另存为PDF"')
}

// 保存草稿
const saveDraft = () => {
  try {
    const planData = {
      nodes: nodes.value,
      lines: lines.value,
      labels: labels.value,
      tempControl: tempControl.value
    }
    localStorage.setItem('coldChainPlanDraft', JSON.stringify(planData))
    statusText.value = '草稿已保存'
    ElMessage.success('草稿已保存到本地')
  } catch (error) {
    ElMessage.error('保存失败，请重试')
  }
}

// 帮助
const showHelpDialog = () => {
  helpDialogVisible.value = true
}

// 键盘事件
const handleKeyDown = (e) => {
  if ((e.key === 'Delete' || e.key === 'Backspace') && !e.target.matches('input, textarea')) {
    e.preventDefault()
    deleteSelected()
  }
  if (e.ctrlKey && e.key === 'z') {
    e.preventDefault()
    undo()
  }
  if (e.ctrlKey && e.key === 'y') {
    e.preventDefault()
    redo()
  }
  if (e.key === 'Escape') {
    currentTransport.value = null
    currentLabelTool.value = null
    isDrawingLine.value = false
    lineStartNode.value = null
    statusText.value = '已退出当前模式'
  }
}

// 生命周期
onMounted(() => {
  saveHistory()
  document.addEventListener('keydown', handleKeyDown)

  // 计算画布大小以填满容器
  nextTick(() => {
    updateCanvasSize()
    window.addEventListener('resize', updateCanvasSize)
  })
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('resize', updateCanvasSize)
})

const updateCanvasSize = () => {
  if (canvasWrapper.value) {
    const rect = canvasWrapper.value.getBoundingClientRect()
    // 留出一点边距
    canvasWidth.value = Math.floor(rect.width - 20)
    canvasHeight.value = Math.floor(rect.height - 20)
  }
}
</script>

<style scoped>
.cold-chain-page {
  height: calc(100vh - 60px);
  background: #f5f7fa;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 顶部标题栏 - 照搬原项目样式 */
.page-header {
  height: 50px;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-text {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 1px;
}

.header-center {
  flex: 1;
  text-align: center;
}

.task-title {
  font-size: 14px;
  opacity: 0.9;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-info {
  font-size: 13px;
  opacity: 0.85;
}

.main-container {
  flex: 1;
  display: flex;
  overflow: hidden;
  min-height: 0;
}

/* 左侧面板 */
.left-panel {
  width: 200px;
  background: #fff;
  border-right: 1px solid #e0e0e0;
  padding: 10px;
  overflow-y: auto;
}

.panel-section {
  margin-bottom: 10px;
}

.section-title {
  font-size: 12px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
  padding-bottom: 6px;
  border-bottom: 1px solid #eee;
}

.tool-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.tool-group.action-buttons .el-button {
  width: 100%;
  margin-left: 0;
}

.tool-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  background: #f8f9fa;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.tool-item:hover {
  background: #e3f2fd;
  border-color: #1E88E5;
}

.tool-item.active {
  background: #e3f2fd;
  border-color: #1E88E5;
  box-shadow: 0 0 0 2px rgba(30, 136, 229, 0.2);
}

.node-tool {
  cursor: grab;
}

.node-tool:active {
  cursor: grabbing;
}

.tool-icon {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 12px;
}

.tool-label {
  font-size: 12px;
  color: #333;
}

.line-preview {
  width: 36px;
  height: 3px;
  border-radius: 2px;
}

.line-preview.road {
  background: #43A047;
}

.line-preview.rail {
  background: repeating-linear-gradient(90deg, #1E88E5 0, #1E88E5 6px, transparent 6px, transparent 10px);
}

.line-preview.air {
  background: repeating-linear-gradient(90deg, #FB8C00 0, #FB8C00 4px, transparent 4px, transparent 7px, #FB8C00 7px, #FB8C00 8px, transparent 8px, transparent 11px);
}

/* 中央画布 */
.canvas-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #fff;
  margin: 8px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  overflow: hidden;
  min-width: 0;
  min-height: 0;
}

.canvas-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  background: #f8f9fa;
  border-bottom: 1px solid #e0e0e0;
}

.toolbar-left, .toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.canvas-info {
  font-size: 12px;
  color: #666;
}

.canvas-wrapper {
  flex: 1;
  overflow: hidden;
  background: #e8e8e8;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
}

.canvas-wrapper svg {
  display: block;
  background: #fafafa;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}

.canvas-footer {
  padding: 8px 12px;
  background: #f8f9fa;
  border-top: 1px solid #e0e0e0;
}

.status-text {
  font-size: 12px;
  color: #666;
}

/* SVG样式 */
.transport-line {
  fill: none;
  stroke-width: 3;
  cursor: pointer;
}

.transport-line.road {
  stroke: #43A047;
}

.transport-line.rail {
  stroke: #1E88E5;
  stroke-dasharray: 10, 5;
}

.transport-line.air {
  stroke: #FB8C00;
  stroke-dasharray: 5, 3, 1, 3;
}

.transport-line.selected {
  stroke-width: 5;
}

.line-label-bg {
  fill: #fff;
  fill-opacity: 0.95;
  stroke: #e0e0e0;
}

.line-label-text {
  font-size: 11px;
  fill: #333;
}

.node-group {
  cursor: pointer;
}

.node-group.selected .node-shape {
  stroke: #FFD700 !important;
  stroke-width: 4px !important;
}

.node-group.line-start .node-shape {
  stroke: #FFD700 !important;
  stroke-width: 4px !important;
}

.node-label {
  font-size: 13px;
  fill: #333;
}

.label-group {
  cursor: move;
}

.label-group.selected rect {
  stroke: #1890ff !important;
  stroke-width: 3px;
  filter: drop-shadow(0 0 4px rgba(24, 144, 255, 0.5));
}

/* 右侧面板 */
.right-panel {
  width: 280px;
  background: #fff;
  border-left: 1px solid #e0e0e0;
  padding: 12px;
  overflow-y: auto;
  overflow-x: hidden;
  min-height: 0;
}

.info-card {
  background: #f8f9fa;
  border-radius: 6px;
  padding: 12px;
}

.info-row {
  display: flex;
  margin-bottom: 8px;
}

.info-row:last-child {
  margin-bottom: 0;
}

.info-label {
  width: 80px;
  color: #666;
  font-size: 13px;
}

.info-value {
  flex: 1;
  color: #333;
  font-size: 13px;
}

.info-value.highlight {
  color: #E53935;
  font-weight: 500;
}

.info-note {
  font-size: 12px;
  color: #999;
  font-style: italic;
}

.warning-tip {
  display: flex;
  align-items: center;
  margin-top: 8px;
  font-size: 12px;
}

.tip-text {
  font-size: 12px;
  color: #666;
  margin-top: 12px;
}

.summary-card {
  background: #f8f9fa;
  border-radius: 6px;
  padding: 12px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 13px;
}

.summary-row.total {
  font-weight: 600;
  color: #1E88E5;
}

.summary-label {
  color: #666;
}

.summary-value {
  color: #333;
}

.summary-value.status-pending {
  color: #999;
}

.summary-value.status-success {
  color: #43A047;
}

.summary-value.status-warning {
  color: #FB8C00;
}

.summary-value.status-error {
  color: #E53935;
}

/* 底部操作栏 - 照搬原项目 */
.footer-bar {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  background: #fff;
  border-top: 1px solid #e0e0e0;
  flex-shrink: 0;
}

.footer-center {
  display: flex;
  gap: 12px;
}

/* 校验结果 */
.validate-summary {
  margin-bottom: 16px;
  padding: 12px;
  background: #f5f5f5;
  border-radius: 4px;
  text-align: center;
  font-weight: 500;
}

.validate-list {
  max-height: 400px;
  overflow-y: auto;
}

.validate-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  border-radius: 4px;
  margin-bottom: 8px;
}

.validate-item.success {
  background: #e8f5e9;
}

.validate-item.warning {
  background: #fff3e0;
}

.validate-item.error {
  background: #ffebee;
}

.validate-content {
  flex: 1;
}

.validate-title {
  font-weight: 500;
  margin-bottom: 4px;
}

.validate-desc {
  font-size: 12px;
  color: #666;
}

.validate-success-tip {
  margin-top: 16px;
  padding: 15px;
  background: #e8f5e9;
  border-radius: 4px;
  text-align: center;
  color: #43A047;
  font-weight: 500;
}

/* 报告样式 */
.report-content {
  max-height: 70vh;
  overflow-y: auto;
}

:deep(.report-section) {
  margin-bottom: 20px;
}

:deep(.report-section h3) {
  color: #1E88E5;
  border-left: 4px solid #1E88E5;
  padding-left: 10px;
  margin: 20px 0 12px 0;
  font-size: 15px;
}

:deep(.report-table) {
  width: 100%;
  border-collapse: collapse;
}

:deep(.report-table th),
:deep(.report-table td) {
  border: 1px solid #e0e0e0;
  padding: 10px;
  text-align: left;
  font-size: 13px;
}

:deep(.report-table th) {
  background: #f5f5f5;
  font-weight: 500;
}
</style>
