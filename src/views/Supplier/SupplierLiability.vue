<template>
  <div class="liability-container">
    <!-- 列表视图 -->
    <div v-if="currentView === 'list'" class="list-view">
      <el-card shadow="never">
        <template #header>
          <div class="card-header">
            <span class="title">订单履约监控中心 (Live)</span>
            <div class="stats">
              收货地：<strong>福建·漳州总仓</strong> |
              运输中：<span class="normal">{{ normalCount }}</span> |
              异常：<span class="error">{{ errorCount }}</span>
            </div>
          </div>
        </template>

        <el-table :data="orders" stripe style="width: 100%">
          <el-table-column prop="id" label="订单编号" min-width="120">
            <template #default="{ row }">
              <span style="font-weight: 600;">{{ row.id }}</span>
            </template>
          </el-table-column>
          <el-table-column label="供应商 (发货地)" min-width="160">
            <template #default="{ row }">
              <div>{{ row.supplier }}</div>
              <div style="color: #999; font-size: 12px;">{{ row.origin }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="item" label="物料名称" min-width="100" />
          <el-table-column prop="time" label="发货时间" min-width="120" />
          <el-table-column label="实时状态" min-width="140">
            <template #default="{ row }">
              <el-tag v-if="row.status === 'normal'" type="success" size="small">
                <span class="tag-content"><Van class="tag-icon" /> 运输中 {{ row.progress }}%</span>
              </el-tag>
              <el-tag v-else-if="row.status === 'error_critical'" type="danger" size="small" effect="dark">
                <span class="tag-content"><CircleCloseFilled class="tag-icon" /> 严重事故</span>
              </el-tag>
              <el-tag v-else-if="row.status === 'error_mild'" type="warning" size="small">
                <span class="tag-content"><WarningFilled class="tag-icon" /> 货损异常</span>
              </el-tag>
              <el-tag v-else-if="row.status === 'error_force'" type="warning" size="small">
                <span class="tag-content"><Cloudy class="tag-icon" /> 延误预警</span>
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="130" fixed="right">
            <template #default="{ row }">
              <el-button
                v-if="row.status === 'normal'"
                type="primary"
                size="small"
                plain
                @click="openNormalDetail(row)"
              >
                查看详情
              </el-button>
              <el-tag v-else-if="row.completed" type="success" size="small">
                <span class="tag-content"><CircleCheckFilled class="tag-icon" /> 已处理</span>
              </el-tag>
              <el-button
                v-else
                :type="row.status === 'error_critical' ? 'danger' : 'warning'"
                size="small"
                @click="openHandleDetail(row)"
              >
                {{ row.status === 'error_critical' ? '立即定责' : '处理异常' }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 异常详情视图 -->
    <div v-else-if="currentView === 'detail'" class="detail-view">
      <div class="detail-header">
        <el-button text @click="backToList">
          <el-icon><ArrowLeft /></el-icon> 返回监控列表
        </el-button>
        <span class="divider">|</span>
        <span class="title">异常工单处理</span>
      </div>

      <div class="layout-grid">
        <!-- 左侧信息面板 -->
        <el-card class="info-panel" shadow="never">
          <!-- SVG地图 -->
          <div class="map-container" ref="mapContainer">
            <svg class="map-svg" viewBox="0 0 600 180" preserveAspectRatio="none">
              <path :d="getPathD(currentOrder?.pathType)" stroke="#cbd5e1" stroke-width="4" fill="none" stroke-dasharray="10,5" />
              <path :d="getPathD(currentOrder?.pathType)"
                    :stroke="getPathColor(currentOrder?.status)"
                    stroke-width="4" fill="none"
                    :stroke-dasharray="600"
                    :stroke-dashoffset="600 * (1 - (currentOrder?.progress || 0) / 100)" />
            </svg>
            <div class="map-node node-start" :style="getNodeStyle('start', currentOrder?.pathType)">
              <el-icon><HomeFilled /></el-icon> {{ currentOrder?.origin }}
            </div>
            <div class="map-node node-end" :style="getNodeStyle('end', currentOrder?.pathType)">
              <el-icon><OfficeBuilding /></el-icon> {{ currentOrder?.dest }}
            </div>
            <div class="truck-marker" :class="getTruckClass(currentOrder?.status)" :style="getTruckPosition(currentOrder)">
              <el-icon v-if="currentOrder?.status === 'error_critical'"><CircleCloseFilled /></el-icon>
              <el-icon v-else-if="currentOrder?.status === 'error_mild' || currentOrder?.status === 'error_force'"><WarningFilled /></el-icon>
              <el-icon v-else><Van /></el-icon>
            </div>
          </div>

          <div class="panel-title">订单与物流追踪档案</div>

          <div class="info-rows">
            <div class="kv-row">
              <span class="k">订单编号</span>
              <span class="v">{{ currentOrder?.id }}</span>
            </div>
            <div class="kv-row">
              <span class="k">供应商</span>
              <span class="v">{{ currentOrder?.supplier }} ({{ currentOrder?.origin }})</span>
            </div>
            <div class="kv-row">
              <span class="k">物料</span>
              <span class="v">{{ currentOrder?.item }}</span>
            </div>
          </div>

          <div class="logistics-track">
            <div class="track-title">GPS与物流数据记录：</div>
            <div class="track-timeline">
              <div v-for="(t, index) in currentOrder?.track" :key="index"
                   class="track-item" :class="{ error: t.isError, active: index === currentOrder?.track.length - 1 }">
                <div class="track-line" v-if="index !== currentOrder?.track.length - 1"></div>
                <div class="track-time">{{ t.time }}</div>
                <div class="track-dot"></div>
                <div class="track-content">{{ t.content }}</div>
              </div>
            </div>
          </div>
        </el-card>

        <!-- 右侧决策面板 -->
        <el-card class="decision-panel" shadow="never">
          <div class="panel-title">风险定责与处理</div>

          <el-alert type="warning" :closable="false" show-icon>
            <template #title>
              <strong>判责提示</strong>
            </template>
            <div class="alert-content">
              请结合左侧物流轨迹分析：<br>
              1. 质量问题/人为管理不当 (设备故障、颠簸) → 供应商违约<br>
              2. 天灾/政府禁令 (暴雨、地震) → 不可抗力
            </div>
          </el-alert>

          <div class="form-section">
            <div class="form-label">1. 请判定本次异常的风险类型</div>
            <div class="radio-cards">
              <div
                v-for="option in riskTypeOptions"
                :key="option.value"
                class="radio-card"
                :class="{ selected: selectedRiskType === option.value }"
                @click="selectedRiskType = option.value"
              >
                <el-radio v-model="selectedRiskType" :value="option.value">
                  <strong>{{ option.label }}：</strong>{{ option.desc }}
                </el-radio>
              </div>
            </div>
          </div>

          <div class="form-section">
            <div class="form-label">2. 请判定责任归属</div>
            <div class="radio-cards">
              <div
                v-for="option in respOptions"
                :key="option.value"
                class="radio-card"
                :class="{ selected: selectedResp === option.value }"
                @click="selectedResp = option.value"
              >
                <el-radio v-model="selectedResp" :value="option.value">
                  <strong>{{ option.label }}：</strong>{{ option.desc }}
                </el-radio>
              </div>
            </div>
          </div>

          <el-button type="danger" size="large" class="submit-btn" @click="submitDecision">
            <el-icon><Check /></el-icon> 确认定责并提交
          </el-button>
        </el-card>
      </div>
    </div>

    <!-- 正常订单弹窗 -->
    <el-dialog v-model="normalDialogVisible" title="订单实时详情" width="750px">
      <div class="normal-detail">
        <!-- SVG地图 -->
        <div class="map-container">
          <svg class="map-svg" viewBox="0 0 600 180" preserveAspectRatio="none">
            <path :d="getPathD(normalOrder?.pathType)" stroke="#cbd5e1" stroke-width="4" fill="none" stroke-dasharray="10,5" />
            <path :d="getPathD(normalOrder?.pathType)"
                  stroke="#1890ff"
                  stroke-width="4" fill="none"
                  :stroke-dasharray="600"
                  :stroke-dashoffset="600 * (1 - (normalOrder?.progress || 0) / 100)" />
          </svg>
          <div class="map-node node-start" :style="getNodeStyle('start', normalOrder?.pathType)">
            <el-icon><HomeFilled /></el-icon> {{ normalOrder?.origin }}
          </div>
          <div class="map-node node-end" :style="getNodeStyle('end', normalOrder?.pathType)">
            <el-icon><OfficeBuilding /></el-icon> {{ normalOrder?.dest }}
          </div>
          <div class="truck-marker" :style="getTruckPosition(normalOrder)">
            <el-icon><Van /></el-icon>
          </div>
        </div>

        <div class="info-rows">
          <div class="kv-row">
            <span class="k">订单号</span>
            <span class="v">{{ normalOrder?.id }}</span>
          </div>
          <div class="kv-row">
            <span class="k">供应商</span>
            <span class="v">{{ normalOrder?.supplier }} ({{ normalOrder?.origin }})</span>
          </div>
          <div class="kv-row">
            <span class="k">物料</span>
            <span class="v">{{ normalOrder?.item }}</span>
          </div>
        </div>

        <div class="dash-grid">
          <div class="dash-card">
            <div class="dash-label">实时温度</div>
            <div class="dash-val">{{ normalOrder?.temp }}</div>
          </div>
          <div class="dash-card">
            <div class="dash-label">相对湿度</div>
            <div class="dash-val">65%</div>
          </div>
          <div class="dash-card">
            <div class="dash-label">当前车速</div>
            <div class="dash-val">85 km/h</div>
          </div>
          <div class="dash-card">
            <div class="dash-label">剩余里程</div>
            <div class="dash-val">120 km</div>
          </div>
        </div>

        <div class="driver-info">
          <div><strong>承运司机：</strong> {{ normalOrder?.driver }} ({{ normalOrder?.plate }})</div>
          <div><strong>联系电话：</strong> 138****8888</div>
          <div><strong>当前位置：</strong> {{ normalOrder?.loc }}</div>
          <div class="status-line">
            <span class="status-ok"><el-icon><CircleCheckFilled /></el-icon> 车辆状态正常</span> |
            <span class="status-ok"><el-icon><CircleCheckFilled /></el-icon> 温控设备正常</span>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 结果弹窗 -->
    <el-dialog v-model="resultDialogVisible" :title="resultSuccess ? '定责成功' : '判定有误'" width="450px" :close-on-click-modal="false">
      <div class="result-content">
        <div v-if="resultSuccess" class="success-content">
          <el-icon class="success-icon"><CircleCheck /></el-icon>
          <div class="message">定责成功！系统已自动发起索赔流程。</div>
        </div>
        <div v-else class="error-content">
          <el-icon class="error-icon"><CircleClose /></el-icon>
          <div class="message">判定有误，请重试。</div>
          <div class="hint">提示：{{ currentOrder?.desc }}</div>
        </div>
      </div>
      <template #footer>
        <el-button v-if="!resultSuccess" type="primary" @click="resultDialogVisible = false">重新判断</el-button>
      </template>
    </el-dialog>

    <!-- 上帝模式弹窗 -->
    <el-dialog v-model="godModeVisible" title="上帝模式 - 答案速查" width="700px">
      <el-table :data="errorOrders" stripe>
        <el-table-column prop="id" label="订单编号" width="130" />
        <el-table-column prop="item" label="物料" width="100" />
        <el-table-column prop="desc" label="异常原因" width="120" />
        <el-table-column label="正确答案">
          <template #default="{ row }">
            <el-tag type="info" size="small">{{ getRiskTypeLabel(row.correct.type) }}</el-tag>
            <el-tag :type="row.correct.resp === 'force' ? 'success' : 'danger'" size="small" style="margin-left: 8px;">
              {{ row.correct.resp === 'force' ? '不可抗力(免责)' : '违约(追责)' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="判定解析" min-width="200">
          <template #default="{ row }">
            {{ getAnalysis(row) }}
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="godModeVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  ArrowLeft, CircleCheck, CircleClose, CircleCheckFilled, CircleCloseFilled,
  Van, WarningFilled, Cloudy, HomeFilled, OfficeBuilding, Check
} from '@element-plus/icons-vue'
import { useSystemStore } from '@/stores/system'

const systemStore = useSystemStore()
const year = computed(() => systemStore.systemYear)

// 订单数据 - 使用 ref 保持状态，避免返回列表时刷新
const orders = ref([
  // 异常1：生菜 - 设备故障
  {
    id: `PO-${year.value}-0125`, supplier: '阳光生态农场', origin: '厦门同安', dest: '漳州总仓', item: '有机生菜',
    time: '01-20 09:30', status: 'error_critical', progress: 85, pathType: 'flat',
    track: [
      { time: '01-20 09:30', content: '同安基地发货，温度3.5℃。' },
      { time: '01-20 23:45', content: '途经龙海，制冷机组故障停机！', isError: true },
      { time: '01-21 08:00', content: '到货验收：生菜全部腐烂，拒收。', isError: true }
    ],
    correct: { type: 'quality', resp: 'breach' }, desc: '冷链设备故障',
    completed: false
  },
  // 异常2：鸡蛋 - 山路颠簸
  {
    id: `PO-${year.value}-0130`, supplier: '快乐牧场', origin: '龙岩上杭', dest: '漳州总仓', item: '鲜鸡蛋',
    time: '01-20 07:30', status: 'error_mild', progress: 60, pathType: 'curve-up',
    track: [
      { time: '01-20 07:30', content: '上杭农场发货。' },
      { time: '01-20 13:00', content: '途经南靖山路，路面严重颠簸。' },
      { time: '01-21 09:00', content: '司机报备：震荡导致约10%破损。', isError: true }
    ],
    correct: { type: 'quality', resp: 'breach' }, desc: '路面颠簸破损',
    completed: false
  },
  // 异常3：草莓 - 暴雨
  {
    id: `PO-${year.value}-0127`, supplier: '丰收果园', origin: '南平建阳', dest: '漳州总仓', item: '红颜草莓',
    time: '01-20 10:00', status: 'error_force', progress: 30, pathType: 's-curve',
    track: [
      { time: '01-20 10:00', content: '建阳基地发货。' },
      { time: '01-20 16:00', content: '三明段突发暴雨，高速封路。', isError: true },
      { time: '01-21 14:00', content: '车辆滞留服务区，预计延误。', isError: true }
    ],
    correct: { type: 'delivery', resp: 'force' }, desc: '暴雨封路',
    completed: false
  },
  // 正常订单
  { id: 'PO-0126', supplier: '绿野农业', origin: '泉州安溪', dest: '漳州总仓', item: '有机西兰花', time: '01-20 08:00', status: 'normal', progress: 90, pathType: 'flat', driver: '张师傅', plate: '闽C-L8832', temp: '4.2℃', loc: '距仓库 10km' },
  { id: 'PO-0128', supplier: '山野土特产', origin: '宁德古田', dest: '漳州总仓', item: '干香菇', time: '01-19 14:00', status: 'normal', progress: 95, pathType: 'curve-down', driver: '王师傅', plate: '闽J-9921', temp: '常温', loc: '即将到达' },
  { id: 'PO-0129', supplier: '优质农产品', origin: '泉州晋江', dest: '漳州总仓', item: '有机胡萝卜', time: '01-20 10:00', status: 'normal', progress: 45, pathType: 'flat', driver: '李师傅', plate: '闽C-3301', temp: '5.0℃', loc: '沈海高速' },
  { id: 'PO-0131', supplier: '草原乳业', origin: '南平延平', dest: '漳州总仓', item: '鲜牛奶', time: '01-20 11:00', status: 'normal', progress: 70, pathType: 's-curve', driver: '赵师傅', plate: '闽H-552X', temp: '2.1℃', loc: '福银高速' },
  { id: 'PO-0132', supplier: '金谷粮油', origin: '江西赣州', dest: '漳州总仓', item: '丝苗米', time: '01-18 09:00', status: 'normal', progress: 98, pathType: 'curve-up', driver: '刘师傅', plate: '赣B-8821', temp: '常温', loc: '正在卸货' },
  { id: 'PO-0133', supplier: '四季蔬菜', origin: '漳州长泰', dest: '漳州总仓', item: '紫甘蓝', time: '01-20 12:00', status: 'normal', progress: 15, pathType: 'flat', driver: '陈师傅', plate: '闽E-1102', temp: '6.5℃', loc: '刚发货' },
  { id: 'PO-0134', supplier: '深海渔场', origin: '漳州东山', dest: '漳州总仓', item: '冷冻对虾', time: '01-19 16:00', status: 'normal', progress: 80, pathType: 'curve-down', driver: '吴师傅', plate: '闽E-7729', temp: '-18℃', loc: '距离 30km' }
])

// 视图状态
const currentView = ref('list')
const currentOrder = ref(null)
const normalDialogVisible = ref(false)
const normalOrder = ref(null)

// 表单状态
const selectedRiskType = ref('')
const selectedResp = ref('')

// 结果弹窗
const resultDialogVisible = ref(false)
const resultSuccess = ref(false)

// 上帝模式
const godModeVisible = ref(false)

// 计算属性
const normalCount = computed(() => orders.value.filter(o => o.status === 'normal').length)
const errorCount = computed(() => orders.value.filter(o => o.status !== 'normal').length)
const errorOrders = computed(() => orders.value.filter(o => o.status !== 'normal'))

// 表单选项
const riskTypeOptions = [
  { value: 'delivery', label: '交付风险', desc: '仅涉及时间延迟，货物完好。' },
  { value: 'quality', label: '质量风险', desc: '产品变质/破损/不合规。' },
  { value: 'finance', label: '财务风险', desc: '资金链或发票合规问题。' }
]

const respOptions = [
  { value: 'force', label: '不可抗力 (免责)', desc: '无法预见避免的客观情况。' },
  { value: 'breach', label: '供应商/物流违约 (追责)', desc: '管理不当导致。' }
]

// 地图路径
function getPathD(type) {
  switch(type) {
    case 'curve-up': return "M 60 140 Q 300 20, 540 140"
    case 'curve-down': return "M 60 40 Q 300 160, 540 40"
    case 's-curve': return "M 60 140 C 200 20, 400 160, 540 40"
    case 'flat': default: return "M 60 90 Q 300 90, 540 90"
  }
}

function getPathColor(status) {
  if (status === 'error_critical') return '#f5222d'
  if (status === 'error_mild' || status === 'error_force') return '#fa8c16'
  return '#1890ff'
}

function getNodeStyle(type, pathType) {
  if (type === 'start') {
    let top = '90px'
    if (pathType === 'curve-up' || pathType === 's-curve') top = '140px'
    else if (pathType === 'curve-down') top = '40px'
    return { left: '20px', top }
  } else {
    let top = '90px'
    if (pathType === 'curve-up') top = '140px'
    else if (pathType === 'curve-down' || pathType === 's-curve') top = '40px'
    return { right: '20px', top }
  }
}

function getTruckClass(status) {
  if (status === 'error_critical') return 'error'
  if (status === 'error_mild' || status === 'error_force') return 'warn'
  return ''
}

function getTruckPosition(order) {
  if (!order) return {}
  const progress = order.progress / 100
  const left = 60 + (540 - 60) * progress
  let top = 90
  if (order.pathType === 'curve-up') top = 140 - Math.sin(progress * Math.PI) * 120
  else if (order.pathType === 'curve-down') top = 40 + Math.sin(progress * Math.PI) * 120
  else if (order.pathType === 's-curve') top = 90 - Math.cos(progress * Math.PI) * 60
  return { left: `${left}px`, top: `${top}px` }
}

// 操作方法
function openHandleDetail(order) {
  currentOrder.value = order
  selectedRiskType.value = ''
  selectedResp.value = ''
  currentView.value = 'detail'
}

function openNormalDetail(order) {
  normalOrder.value = order
  normalDialogVisible.value = true
}

function backToList() {
  currentView.value = 'list'
  currentOrder.value = null
}

function submitDecision() {
  if (!selectedRiskType.value || !selectedResp.value) {
    ElMessage.warning('请完成所有判断！')
    return
  }

  const order = currentOrder.value
  if (selectedRiskType.value === order.correct.type && selectedResp.value === order.correct.resp) {
    resultSuccess.value = true
    // 标记订单为已完成
    const targetOrder = orders.value.find(o => o.id === order.id)
    if (targetOrder) {
      targetOrder.completed = true
    }
  } else {
    resultSuccess.value = false
  }
  resultDialogVisible.value = true
}

function handleResultConfirm() {
  resultDialogVisible.value = false
  backToList()
}

function getRiskTypeLabel(type) {
  const option = riskTypeOptions.find(o => o.value === type)
  return option ? option.label : type
}

function getAnalysis(order) {
  if (order.id === `PO-${year.value}-0125`) return '设备维护不当属于人为/管理可控因素，非不可抗力。'
  if (order.id === `PO-${year.value}-0130`) return '包装或运输防护不到位，属于物流方/供应商责任。'
  if (order.id === `PO-${year.value}-0127`) return '极端天气导致的延误属于不可抗力范围。'
  return ''
}

// 上帝模式快捷键
function handleKeydown(e) {
  if (e.ctrlKey && e.shiftKey && e.key === 'G') {
    e.preventDefault()
    godModeVisible.value = true
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.liability-container {
  padding: 20px;
  height: 100%;
  overflow-y: auto;
}

/* 图标样式 */
.tag-content {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.tag-icon {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

/* 列表视图 */
.list-view .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header .title {
  font-weight: 600;
  font-size: 16px;
}

.card-header .stats {
  color: #666;
  font-size: 13px;
}

.card-header .stats .normal {
  color: #52c41a;
  font-weight: 600;
}

.card-header .stats .error {
  color: #f5222d;
  font-weight: 600;
}

/* 详情视图 */
.detail-view {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.detail-header {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.detail-header .divider {
  color: #ddd;
  margin: 0 10px;
}

.detail-header .title {
  font-weight: 600;
  font-size: 16px;
}

.layout-grid {
  display: grid;
  grid-template-columns: 4fr 6fr;
  gap: 20px;
  flex: 1;
  overflow: hidden;
}

.info-panel, .decision-panel {
  overflow-y: auto;
}

.panel-title {
  font-weight: 600;
  border-left: 4px solid #1890ff;
  padding-left: 10px;
  margin-bottom: 20px;
  font-size: 15px;
}

/* 地图容器 */
.map-container {
  height: 180px;
  background: #eef2f8;
  border-radius: 6px;
  margin-bottom: 20px;
  position: relative;
  overflow: hidden;
  border: 1px solid #dbe4ee;
  background-image: radial-gradient(#cbd5e1 1.5px, transparent 1.5px);
  background-size: 20px 20px;
}

.map-svg {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}

.map-node {
  position: absolute;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  box-shadow: 0 2px 5px rgba(0,0,0,0.1);
  border: 2px solid;
  z-index: 2;
  white-space: nowrap;
}

.node-start {
  border-color: #1890ff;
  background: #e6f7ff;
  color: #1890ff;
}

.node-end {
  border-color: #52c41a;
  background: #f6ffed;
  color: #52c41a;
}

.truck-marker {
  position: absolute;
  width: 32px;
  height: 32px;
  margin-top: -16px;
  margin-left: -16px;
  z-index: 10;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
  border: 2px solid #1890ff;
  transition: all 0.5s ease-out;
  font-weight: 600;
}

.truck-marker.error {
  border-color: #f5222d;
  color: #f5222d;
}

.truck-marker.warn {
  border-color: #fa8c16;
  color: #fa8c16;
}

/* 信息行 */
.info-rows {
  margin-bottom: 20px;
}

.kv-row {
  display: flex;
  margin-bottom: 12px;
  font-size: 13px;
  border-bottom: 1px dashed #eee;
  padding-bottom: 8px;
}

.kv-row .k {
  color: #888;
  width: 80px;
}

.kv-row .v {
  color: #333;
  font-weight: 500;
  flex: 1;
}

/* 物流追踪 */
.logistics-track {
  background: #f9f9f9;
  padding: 15px;
  border-radius: 6px;
}

.track-title {
  font-weight: 600;
  margin-bottom: 15px;
  font-size: 13px;
}

.track-timeline {
  position: relative;
}

.track-item {
  display: flex;
  gap: 15px;
  margin-bottom: 15px;
  position: relative;
}

.track-item:last-child {
  margin-bottom: 0;
}

.track-time {
  font-size: 12px;
  color: #999;
  width: 80px;
  text-align: right;
  flex-shrink: 0;
}

.track-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #ddd;
  position: relative;
  z-index: 1;
  flex-shrink: 0;
  margin-top: 3px;
}

.track-content {
  flex: 1;
  font-size: 13px;
  color: #666;
}

.track-line {
  position: absolute;
  left: 99px;
  top: 13px;
  bottom: -15px;
  width: 2px;
  background: #eee;
}

.track-item.active .track-dot {
  background: #1890ff;
  box-shadow: 0 0 0 3px rgba(24, 144, 255, 0.2);
}

.track-item.error .track-dot {
  background: #f5222d;
  box-shadow: 0 0 0 3px rgba(245, 34, 45, 0.2);
}

.track-item.error .track-content {
  color: #f5222d;
  font-weight: 600;
  background: #fff1f0;
  padding: 8px;
  border-radius: 4px;
  margin-top: -5px;
  border: 1px solid #ffa39e;
}

/* 决策面板 */
.decision-panel .el-alert {
  margin-bottom: 25px;
}

.alert-content {
  font-size: 13px;
  color: #666;
  line-height: 1.6;
  margin-top: 5px;
}

.form-section {
  margin-bottom: 25px;
}

.form-label {
  font-weight: 600;
  margin-bottom: 10px;
  font-size: 14px;
}

.radio-cards {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.radio-card {
  border: 1px solid #e8e8e8;
  padding: 12px 15px;
  border-radius: 4px;
  cursor: pointer;
  transition: 0.2s;
  font-size: 13px;
}

.radio-card:hover {
  border-color: #1890ff;
  background: #f0f5ff;
}

.radio-card.selected {
  border-color: #1890ff;
  background: #e6f7ff;
}

.radio-card :deep(.el-radio__label) {
  white-space: normal;
}

.submit-btn {
  width: 100%;
  margin-top: 20px;
}

/* 正常订单弹窗 */
.normal-detail .map-container {
  margin-bottom: 15px;
}

.dash-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
  margin: 20px 0;
}

.dash-card {
  background: #f9f9f9;
  padding: 15px 10px;
  border-radius: 4px;
  border: 1px solid #eee;
  text-align: center;
}

.dash-val {
  font-size: 18px;
  font-weight: 600;
  color: #1890ff;
  margin-top: 5px;
}

.dash-label {
  font-size: 12px;
  color: #666;
}

.driver-info {
  background: #f9f9f9;
  padding: 15px;
  border-radius: 4px;
  font-size: 13px;
  line-height: 2;
}

.status-line {
  margin-top: 10px;
  border-top: 1px dashed #ddd;
  padding-top: 10px;
}

.status-ok {
  color: #52c41a;
}

/* 结果弹窗 */
.result-content {
  text-align: center;
  padding: 20px;
}

.success-content .success-icon {
  font-size: 64px;
  color: #52c41a;
}

.error-content .error-icon {
  font-size: 64px;
  color: #f5222d;
}

.result-content .message {
  font-size: 18px;
  font-weight: 600;
  margin-top: 15px;
}

.result-content .hint {
  color: #666;
  margin-top: 10px;
  font-size: 14px;
}
</style>
