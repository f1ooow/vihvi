<template>
  <div class="supplier-quota">
    <!-- 列表视图 -->
    <div v-if="currentView === 'list'" class="list-view">
      <!-- 页面头部 -->
      <div class="page-header">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon><Box /></el-icon>
            订单配额管理中心
          </h2>
          <p class="page-desc">根据供应商季度绩效评估结果，对各品类供应商配额进行动态调整</p>
        </div>
        <div class="header-right">
          <div class="stat-badge pending">
            <el-icon><Clock /></el-icon>
            <span>待处理: {{ pendingCount }} 项</span>
          </div>
          <div class="stat-badge done">
            <el-icon><CircleCheckFilled /></el-icon>
            <span>已完成: {{ doneCount }} 项</span>
          </div>
        </div>
      </div>

      <!-- 任务列表卡片 -->
      <el-card class="task-list-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <span class="header-title">品类配额任务清单</span>
            <span class="header-quarter">当前季度: Q1 {{ systemStore.systemYear }}</span>
          </div>
        </template>

        <el-table :data="taskList" stripe class="task-table">
          <el-table-column prop="code" label="品类编码" min-width="130">
            <template #default="{ row }">
              <span class="code-text">{{ row.code }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="name" label="物料名称" min-width="120">
            <template #default="{ row }">
              <span :class="{ 'name-highlight': row.status === 'pending' }">{{ row.name }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="supplierCount" label="供应商数量" min-width="100" align="center">
            <template #default="{ row }">
              <el-tag size="small" type="info">{{ row.supplierCount }} 家</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="fluctuation" label="绩效波动情况" min-width="200">
            <template #default="{ row }">
              <div class="fluctuation-cell">
                <el-icon v-if="row.fluctuation.includes('差异')" class="icon-warning"><Warning /></el-icon>
                <el-icon v-else class="icon-success"><CircleCheckFilled /></el-icon>
                <span :class="getFluctuationClass(row.fluctuation)">{{ row.fluctuation }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="调整状态" min-width="110" align="center">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" effect="dark" size="small">
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="120" fixed="right" align="center">
            <template #default="{ row }">
              <el-button
                v-if="row.status === 'pending'"
                type="primary"
                size="small"
                @click="openDetail(row)"
              >
                <el-icon><Edit /></el-icon> 调整配额
              </el-button>
              <el-button
                v-else
                type="primary"
                size="small"
                plain
                @click="viewHistory(row)"
              >
                <el-icon><Document /></el-icon> 查看记录
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 详情视图 (配额调整) -->
    <div v-else-if="currentView === 'detail'" class="detail-view">
      <div class="detail-header">
        <div class="nav-breadcrumb">
          <span class="nav-back" @click="backToList">
            <el-icon><ArrowLeft /></el-icon> 返回列表
          </span>
          <span class="nav-sep">/</span>
          <span class="nav-current">配额调整：{{ currentTask.name }} ({{ currentTask.code }})</span>
        </div>
      </div>

      <!-- 供应商画像卡片 -->
      <div class="supplier-cards">
        <div
          v-for="supplier in suppliers"
          :key="supplier.id"
          class="supplier-card"
          :class="'card-grade-' + supplier.grade.toLowerCase()"
        >
          <div class="card-top">
            <div class="supplier-info">
              <span class="supplier-name">{{ supplier.name }}</span>
              <span class="grade-badge" :class="'badge-' + supplier.grade.toLowerCase()">
                {{ supplier.grade }}级
              </span>
            </div>
            <div class="score-display" :style="{ color: supplier.color }">
              <span class="score-num">{{ supplier.score }}</span>
              <span class="score-label">综合分</span>
            </div>
          </div>
          <div class="card-middle">
            <div class="chart-area" :ref="el => chartRefs[supplier.id] = el"></div>
          </div>
          <div class="card-bottom">
            <p class="desc-text">{{ supplier.desc }}</p>
            <p class="suggest-text">
              <el-icon><Compass /></el-icon>
              建议: <strong>{{ supplier.suggestion }}</strong>
            </p>
          </div>
        </div>
      </div>

      <!-- 策略制定面板 -->
      <el-card class="strategy-card" shadow="hover">
        <template #header>
          <div class="strategy-header">
            <div class="header-left">
              <el-icon><Setting /></el-icon>
              <span>Q2季度策略制定与配额分配</span>
            </div>
            <div class="header-tip">
              <el-icon><InfoFilled /></el-icon>
              原则: 奖优罚劣，总配额需维持 100%
            </div>
          </div>
        </template>

        <el-table :data="strategyData" border class="strategy-table">
          <el-table-column prop="name" label="供应商名称" min-width="160">
            <template #default="{ row }">
              <div class="supplier-name-cell">
                <span :class="{ 'font-bold': row.grade === 'A' }">{{ row.name }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="评级" min-width="80" align="center">
            <template #default="{ row }">
              <span class="grade-tag" :class="'grade-' + row.grade.toLowerCase()">
                {{ row.grade }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="Q1 配额" min-width="100" align="center">
            <template #default="{ row }">
              <span class="old-quota">{{ row.q1Quota }}%</span>
            </template>
          </el-table-column>
          <el-table-column label="Q2 配额调整" min-width="160" align="center">
            <template #default="{ row }">
              <el-input-number
                v-model="row.q2Quota"
                :min="0"
                :max="100"
                :precision="0"
                size="default"
                controls-position="right"
                @change="calcTotal"
              />
            </template>
          </el-table-column>
          <el-table-column label="协同改进方向" min-width="240">
            <template #default="{ row }">
              <el-select
                v-if="row.grade === 'C'"
                v-model="row.improveFocus"
                placeholder="请选择改进重点"
                size="default"
                style="width: 100%"
              >
                <el-option value="quality" label="提升产品品质稳定性" />
                <el-option value="delivery" label="改善交付准时率" />
                <el-option value="service" label="优化服务响应速度" />
                <el-option value="cost" label="进一步降低成本" />
              </el-select>
              <span v-else class="improve-text">
                {{ row.grade === 'A' ? '无须改进 (表现优秀)' : '维持现状 (暂无重点)' }}
              </span>
            </template>
          </el-table-column>
        </el-table>

        <!-- 配额汇总 -->
        <div class="quota-summary" :class="totalStatus">
          <div class="summary-left">
            <span class="summary-label">配额总计:</span>
            <span class="summary-value">{{ total }}%</span>
            <span class="summary-msg">{{ totalMsg }}</span>
          </div>
          <div class="summary-right">
            <el-button
              type="primary"
              size="large"
              :disabled="total !== 100"
              @click="submitStrategy"
            >
              <el-icon><DocumentChecked /></el-icon>
              提交策略方案
            </el-button>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 历史记录视图 -->
    <div v-else-if="currentView === 'history'" class="history-view">
      <div class="detail-header">
        <div class="nav-breadcrumb">
          <span class="nav-back" @click="backToList">
            <el-icon><ArrowLeft /></el-icon> 返回列表
          </span>
          <span class="nav-sep">/</span>
          <span class="nav-current">配额调整记录：{{ currentTask.name }} ({{ currentTask.code }})</span>
        </div>
      </div>

      <el-card class="history-card" shadow="hover">
        <template #header>
          <div class="history-header">
            <span class="header-title">
              <el-icon><Clock /></el-icon>
              历史调整记录
            </span>
            <el-tag type="success" effect="dark">{{ getStatusText(currentTask.status) }}</el-tag>
          </div>
        </template>

        <!-- 调整记录信息 -->
        <div class="history-content">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="品类编码">{{ currentTask.code }}</el-descriptions-item>
            <el-descriptions-item label="物料名称">{{ currentTask.name }}</el-descriptions-item>
            <el-descriptions-item label="供应商数量">{{ currentTask.supplierCount }} 家</el-descriptions-item>
            <el-descriptions-item label="绩效波动">{{ currentTask.fluctuation }}</el-descriptions-item>
            <el-descriptions-item label="调整时间">{{ historyRecord.adjustDate }}</el-descriptions-item>
            <el-descriptions-item label="操作人员">{{ historyRecord.operator }}</el-descriptions-item>
          </el-descriptions>

          <div class="quota-comparison">
            <h4><el-icon><TrendCharts /></el-icon> 配额调整对比</h4>
            <el-table :data="historyRecord.quotaChanges" border stripe>
              <el-table-column prop="name" label="供应商" min-width="160" />
              <el-table-column label="评级" min-width="80" align="center">
                <template #default="{ row }">
                  <span class="grade-tag" :class="'grade-' + row.grade.toLowerCase()">{{ row.grade }}</span>
                </template>
              </el-table-column>
              <el-table-column label="调整前" min-width="100" align="center">
                <template #default="{ row }">
                  <span class="old-quota">{{ row.before }}%</span>
                </template>
              </el-table-column>
              <el-table-column label="调整后" min-width="100" align="center">
                <template #default="{ row }">
                  <span class="new-quota">{{ row.after }}%</span>
                </template>
              </el-table-column>
              <el-table-column label="变化" min-width="100" align="center">
                <template #default="{ row }">
                  <span :class="getChangeClass(row.after - row.before)">
                    {{ row.after - row.before > 0 ? '+' : '' }}{{ row.after - row.before }}%
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="focus" label="改进方向" min-width="180" />
            </el-table>
          </div>

          <div class="decision-summary">
            <h4><el-icon><Medal /></el-icon> 决策评估</h4>
            <el-alert
              :title="historyRecord.evaluation.title"
              :type="historyRecord.evaluation.type"
              :description="historyRecord.evaluation.desc"
              show-icon
              :closable="false"
            />
          </div>
        </div>
      </el-card>
    </div>

    <!-- 评估结果弹窗 -->
    <el-dialog
      v-model="showResult"
      :title="resultData.title"
      width="500px"
      :show-close="false"
      :close-on-click-modal="false"
    >
      <div class="result-content">
        <div class="result-icon">
          <el-icon :size="56" :color="resultData.color">
            <Trophy v-if="resultData.icon === 'trophy'" />
            <WarningFilled v-else-if="resultData.icon === 'warning'" />
            <QuestionFilled v-else-if="resultData.icon === 'think'" />
            <Search v-else />
          </el-icon>
        </div>
        <div class="result-title" :style="{ color: resultData.color }">{{ resultData.title }}</div>
        <div class="result-desc" v-html="resultData.desc"></div>
      </div>
      <template #footer>
        <el-button type="primary" size="large" style="width: 100%" @click="handleResultClose">
          {{ resultData.success ? '确认并返回列表' : '返回修改' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 上帝模式 -->
    <div
      v-if="godModeActive"
      class="god-mode-overlay"
      @click.self="godModeActive = false"
    >
      <div class="god-mode-panel">
        <div class="god-mode-header">
          <span><el-icon><View /></el-icon> 上帝模式 - 标准答案</span>
          <el-button size="small" @click="godModeActive = false">关闭</el-button>
        </div>
        <div class="god-mode-body">
          <div class="answer-section">
            <h4>配额分配策略</h4>
            <p>A级 (阳光生态农场): <strong class="correct">>40%</strong> (示例: 50%)</p>
            <p>B级 (优质农产品合作社): <strong class="correct">=40%</strong></p>
            <p>C级 (新叶农场): <strong class="correct">&lt;20%</strong> (示例: 10%)</p>
          </div>
          <div class="answer-section">
            <h4>C级改进方向</h4>
            <p>正确选项: <strong class="correct">品质</strong> 或 <strong class="correct">交付</strong></p>
            <p class="text-muted">(根据雷达图，新叶农场品质55分、交付50分为短板，成本95分是优势)</p>
          </div>
          <el-button type="warning" style="width: 100%" @click="fillAnswers">一键填入答案</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import {
  Box, Calendar, Clock, Setting, ArrowLeft, DocumentChecked, View, Edit, Document,
  Trophy, WarningFilled, QuestionFilled, Search, CircleCheckFilled, Warning,
  Compass, InfoFilled, TrendCharts, Medal
} from '@element-plus/icons-vue'
import { useSystemStore } from '@/stores/system'

const systemStore = useSystemStore()

// 视图状态
const currentView = ref('list')
const currentTask = ref({})
const showResult = ref(false)
const godModeActive = ref(false)

// 图表refs
const chartRefs = reactive({})
const chartInstances = {}

// 任务列表
const taskList = computed(() => [
  {
    code: `CAT-${systemStore.systemYear}-001`,
    name: '有机黄瓜',
    supplierCount: 2,
    fluctuation: '稳定',
    status: 'normal',
    historyData: {
      adjustDate: `${systemStore.systemYear - 1}-10-15`,
      operator: '采购经理 张明',
      quotaChanges: [
        { name: '绿野农业', grade: 'A', before: 50, after: 50, focus: '无须改进' },
        { name: '田园合作社', grade: 'B', before: 50, after: 50, focus: '维持现状' }
      ],
      evaluation: { type: 'info', title: '无需调整', desc: '供应商绩效稳定，维持现有配额分配。' }
    }
  },
  {
    code: `CAT-${systemStore.systemYear}-002`,
    name: '有机西蓝花',
    supplierCount: 3,
    fluctuation: '差异显著 (A/B/C分布)',
    status: 'pending'
  },
  {
    code: `CAT-${systemStore.systemYear}-003`,
    name: '有机青椒',
    supplierCount: 2,
    fluctuation: '稳定',
    status: 'done',
    historyData: {
      adjustDate: `${systemStore.systemYear}-01-10`,
      operator: '采购经理 张明',
      quotaChanges: [
        { name: '阳光生态农场', grade: 'A', before: 40, after: 55, focus: '无须改进' },
        { name: '新希望农业', grade: 'B', before: 40, after: 35, focus: '维持现状' },
        { name: '绿源农场', grade: 'C', before: 20, after: 10, focus: '改善交付准时率' }
      ],
      evaluation: { type: 'success', title: '策略优秀', desc: '准确执行了"奖优罚劣"原则，A级获得激励，C级受到约束，同时正确识别了C级供应商的交付短板。' }
    }
  }
])

// 计算待处理和已完成数量
const pendingCount = computed(() => taskList.value.filter(t => t.status === 'pending').length)
const doneCount = computed(() => taskList.value.filter(t => t.status === 'done').length)

// 当前历史记录
const historyRecord = ref({})

// 供应商数据
const suppliers = [
  {
    id: 'a',
    name: '阳光生态农场',
    grade: 'A',
    score: 91.5,
    color: '#52c41a',
    desc: '品质、交付、服务表现优秀。',
    suggestion: '予以激励',
    radarData: [95, 85, 90, 95, 90]
  },
  {
    id: 'b',
    name: '优质农产品合作社',
    grade: 'B',
    score: 82.0,
    color: '#1890ff',
    desc: '表现均衡，无明显短板。',
    suggestion: '维持现状',
    radarData: [80, 85, 80, 85, 80]
  },
  {
    id: 'c',
    name: '新叶农场',
    grade: 'C',
    score: 68.5,
    color: '#f5222d',
    desc: '品质/交付短板明显。',
    suggestion: '约束/整改',
    radarData: [55, 95, 50, 70, 60]
  }
]

// 策略表格数据
const strategyData = reactive([
  { name: '阳光生态农场', grade: 'A', q1Quota: 40, q2Quota: null, improveFocus: '' },
  { name: '优质农产品合作社', grade: 'B', q1Quota: 40, q2Quota: null, improveFocus: '' },
  { name: '新叶农场', grade: 'C', q1Quota: 20, q2Quota: null, improveFocus: '' }
])

// 结果数据
const resultData = reactive({
  icon: '',
  title: '',
  desc: '',
  color: '',
  success: false
})

// 计算属性
const total = computed(() => {
  return strategyData.reduce((sum, item) => sum + (item.q2Quota || 0), 0)
})

const totalStatus = computed(() => {
  return total.value === 100 ? 'success' : 'error'
})

const totalMsg = computed(() => {
  return total.value === 100 ? '配额平衡' : `差额: ${100 - total.value}%`
})

// 方法
function getFluctuationClass(fluctuation) {
  if (fluctuation.includes('差异')) return 'text-warning'
  return 'text-success'
}

function getStatusType(status) {
  const map = { pending: 'warning', done: 'success', normal: 'info' }
  return map[status] || 'info'
}

function getStatusText(status) {
  const map = { pending: '待调整', done: '已完成', normal: '无需调整' }
  return map[status] || status
}

function getChangeClass(change) {
  if (change > 0) return 'change-up'
  if (change < 0) return 'change-down'
  return 'change-none'
}

function openDetail(row) {
  currentTask.value = row
  currentView.value = 'detail'
  // 重置表单
  strategyData.forEach(item => {
    item.q2Quota = null
    item.improveFocus = ''
  })
  nextTick(() => {
    renderCharts()
  })
}

function viewHistory(row) {
  currentTask.value = row
  historyRecord.value = row.historyData || {
    adjustDate: systemStore.systemDateISO,
    operator: '采购经理 张明',
    quotaChanges: [
      { name: '供应商A', grade: 'A', before: 40, after: 50, focus: '无须改进' },
      { name: '供应商B', grade: 'B', before: 40, after: 40, focus: '维持现状' },
      { name: '供应商C', grade: 'C', before: 20, after: 10, focus: '改善交付' }
    ],
    evaluation: { type: 'success', title: '策略合理', desc: '配额调整符合绩效评估原则。' }
  }
  currentView.value = 'history'
}

function backToList() {
  currentView.value = 'list'
  // 销毁图表
  Object.values(chartInstances).forEach(instance => {
    if (instance) instance.dispose()
  })
}

function renderCharts() {
  const labels = ['质量', '成本', '交付', '服务', '技术']
  const colors = { a: '#52c41a', b: '#1890ff', c: '#f5222d' }

  suppliers.forEach(supplier => {
    const el = chartRefs[supplier.id]
    if (!el) return

    if (chartInstances[supplier.id]) {
      chartInstances[supplier.id].dispose()
    }

    const chart = echarts.init(el)
    chartInstances[supplier.id] = chart

    chart.setOption({
      radar: {
        indicator: labels.map(name => ({ name, max: 100 })),
        center: ['50%', '50%'],
        radius: '65%',
        axisName: {
          fontSize: 11,
          color: '#666'
        },
        splitLine: {
          lineStyle: { color: '#e8e8e8' }
        },
        splitArea: {
          areaStyle: { color: ['#fff', '#f9f9f9'] }
        }
      },
      series: [{
        type: 'radar',
        data: [{
          value: supplier.radarData,
          areaStyle: { color: `${colors[supplier.id]}22` },
          lineStyle: { color: colors[supplier.id], width: 2 },
          itemStyle: { color: colors[supplier.id] }
        }]
      }]
    })
  })
}

function calcTotal() {
  // 触发computed重新计算
}

function submitStrategy() {
  const quotaA = strategyData[0].q2Quota || 0
  const quotaB = strategyData[1].q2Quota || 0
  const quotaC = strategyData[2].q2Quota || 0
  const improveFocus = strategyData[2].improveFocus

  const isQuotaGood = quotaA > 40 && quotaB === 40 && quotaC < 20
  const isImproveGood = improveFocus === 'quality' || improveFocus === 'delivery'

  if (isQuotaGood && isImproveGood) {
    resultData.icon = 'trophy'
    resultData.title = '策略优秀! 方案已通过'
    resultData.color = '#52c41a'
    resultData.desc = `<strong>决策分析:</strong><br>您准确执行了"奖优罚劣"原则（A增C减），并正确维持了B级份额。同时精准识别了新叶农场的"${improveFocus === 'quality' ? '品质' : '交付'}"短板。`
    resultData.success = true
  } else if (quotaB !== 40) {
    resultData.icon = 'warning'
    resultData.title = '策略偏差: B级供应商'
    resultData.color = '#f5222d'
    resultData.desc = `您调整了B级供应商配额（${quotaB}%）。B级绩效表现稳定，原则上应<strong>维持现状</strong>以保稳定。`
    resultData.success = false
  } else if (!isQuotaGood) {
    resultData.icon = 'think'
    resultData.title = '激励与约束力度不足'
    resultData.color = '#faad14'
    resultData.desc = `建议对A级给予更多激励（>40%），对C级进行更明显的约束（<20%）。`
    resultData.success = false
  } else {
    resultData.icon = 'search'
    resultData.title = '改进方向识别偏差'
    resultData.color = '#f5222d'
    resultData.desc = `新叶农场成本(Cost)表现良好，短板在于<strong>品质</strong>或<strong>交付</strong>。`
    resultData.success = false
  }

  showResult.value = true
}

function handleResultClose() {
  showResult.value = false
  if (resultData.success) {
    // 更新列表状态
    const task = taskList.value.find(t => t.code === currentTask.value.code)
    if (task) {
      task.status = 'done'
      task.historyData = {
        adjustDate: systemStore.systemDateISO,
        operator: '采购经理 张明',
        quotaChanges: strategyData.map(s => ({
          name: s.name,
          grade: s.grade,
          before: s.q1Quota,
          after: s.q2Quota,
          focus: s.grade === 'C' ? (s.improveFocus === 'quality' ? '提升产品品质' : '改善交付准时率') : (s.grade === 'A' ? '无须改进' : '维持现状')
        })),
        evaluation: { type: 'success', title: '策略优秀', desc: resultData.desc.replace(/<[^>]*>/g, '') }
      }
    }
    backToList()
  }
}

function fillAnswers() {
  strategyData[0].q2Quota = 50
  strategyData[1].q2Quota = 40
  strategyData[2].q2Quota = 10
  strategyData[2].improveFocus = 'quality'
  godModeActive.value = false
  ElMessage.success('答案已填入')
}

// 上帝模式快捷键
function handleKeydown(e) {
  if (e.ctrlKey && e.shiftKey && e.key === 'G') {
    godModeActive.value = !godModeActive.value
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  Object.values(chartInstances).forEach(instance => {
    if (instance) instance.dispose()
  })
})
</script>

<style scoped>
.supplier-quota {
  height: 100%;
  background: #f5f7fa;
  padding: 20px;
  box-sizing: border-box;
  overflow-y: auto;
  min-height: calc(100vh - 120px);
}

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  padding: 20px 24px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.page-title {
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-desc {
  margin: 0;
  font-size: 13px;
  color: #6b7280;
}

.header-right {
  display: flex;
  gap: 12px;
}

.stat-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
}

.stat-badge.pending {
  background: #fef3c7;
  color: #d97706;
}

.stat-badge.done {
  background: #d1fae5;
  color: #059669;
}

/* 列表视图 */
.list-view {
  display: flex;
  flex-direction: column;
  height: 100%;
}

/* 任务列表卡片 */
.task-list-card {
  border-radius: 8px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.task-list-card :deep(.el-card__body) {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.task-table {
  flex: 1;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-title {
  font-size: 15px;
  font-weight: 600;
  color: #374151;
}

.header-quarter {
  font-size: 13px;
  color: #9ca3af;
}

.task-table {
  --el-table-header-bg-color: #f9fafb;
}

.code-text {
  font-family: 'Monaco', 'Consolas', monospace;
  font-size: 12px;
  color: #6b7280;
}

.name-highlight {
  font-weight: 600;
  color: #1890ff;
}

.fluctuation-cell {
  display: flex;
  align-items: center;
  gap: 6px;
}

.icon-warning {
  color: #f59e0b;
}

.icon-success {
  color: #10b981;
}

.text-success {
  color: #10b981;
}

.text-warning {
  color: #f59e0b;
  font-weight: 500;
}

/* 详情视图 */
.detail-header {
  margin-bottom: 20px;
}

.nav-breadcrumb {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  color: #6b7280;
}

.nav-back {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #1890ff;
  cursor: pointer;
  font-weight: 500;
}

.nav-back:hover {
  text-decoration: underline;
}

.nav-sep {
  color: #d1d5db;
}

.nav-current {
  color: #374151;
  font-weight: 500;
}

/* 供应商卡片 */
.supplier-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.supplier-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  border-top: 4px solid transparent;
  transition: all 0.3s;
}

.supplier-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.12);
}

.card-grade-a { border-top-color: #52c41a; }
.card-grade-b { border-top-color: #1890ff; }
.card-grade-c { border-top-color: #f5222d; }

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.supplier-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.supplier-name {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.grade-badge {
  display: inline-block;
  padding: 2px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  color: white;
  width: fit-content;
}

.badge-a { background: #52c41a; }
.badge-b { background: #1890ff; }
.badge-c { background: #f5222d; }

.score-display {
  text-align: right;
}

.score-num {
  font-size: 32px;
  font-weight: 700;
  line-height: 1;
}

.score-label {
  display: block;
  font-size: 12px;
  color: #9ca3af;
  margin-top: 4px;
}

.card-middle {
  margin-bottom: 16px;
}

.chart-area {
  width: 100%;
  height: 180px;
}

.card-bottom {
  border-top: 1px solid #f3f4f6;
  padding-top: 12px;
}

.desc-text {
  margin: 0 0 8px;
  font-size: 13px;
  color: #6b7280;
}

.suggest-text {
  margin: 0;
  font-size: 13px;
  color: #374151;
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 策略卡片 */
.strategy-card {
  border-radius: 12px;
}

.strategy-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.strategy-header .header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #374151;
}

.header-tip {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #9ca3af;
}

.strategy-table {
  margin-bottom: 20px;
}

.supplier-name-cell {
  padding: 4px 0;
}

.font-bold {
  font-weight: 600;
}

.grade-tag {
  display: inline-block;
  padding: 3px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  color: white;
}

.grade-a { background: #52c41a; }
.grade-b { background: #1890ff; }
.grade-c { background: #f5222d; }

.old-quota {
  color: #9ca3af;
}

.new-quota {
  color: #1890ff;
  font-weight: 600;
}

.improve-text {
  color: #9ca3af;
  font-size: 13px;
}

/* 配额汇总 */
.quota-summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #f9fafb;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.quota-summary.success {
  background: #f0fdf4;
  border-color: #86efac;
}

.quota-summary.error {
  background: #fef2f2;
  border-color: #fca5a5;
}

.summary-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.summary-label {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.summary-value {
  font-size: 24px;
  font-weight: 700;
}

.quota-summary.success .summary-value { color: #10b981; }
.quota-summary.error .summary-value { color: #ef4444; }

.summary-msg {
  font-size: 13px;
  padding: 4px 12px;
  border-radius: 4px;
}

.quota-summary.success .summary-msg {
  background: #d1fae5;
  color: #059669;
}

.quota-summary.error .summary-msg {
  background: #fee2e2;
  color: #dc2626;
}

/* 历史记录视图 */
.history-card {
  border-radius: 12px;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.history-header .header-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #374151;
}

.history-content {
  padding: 0;
}

.quota-comparison {
  margin-top: 24px;
}

.quota-comparison h4,
.decision-summary h4 {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 15px;
  font-weight: 600;
  color: #374151;
  margin: 0 0 12px;
}

.decision-summary {
  margin-top: 24px;
}

.change-up {
  color: #10b981;
  font-weight: 600;
}

.change-down {
  color: #ef4444;
  font-weight: 600;
}

.change-none {
  color: #9ca3af;
}

/* 结果弹窗 */
.result-content {
  text-align: center;
  padding: 24px 0;
}

.result-icon {
  margin-bottom: 20px;
}

.result-title {
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 20px;
}

.result-desc {
  font-size: 14px;
  color: #4b5563;
  line-height: 1.8;
  background: #f9fafb;
  padding: 16px 20px;
  border-radius: 8px;
  text-align: left;
}

/* 上帝模式 */
.god-mode-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.god-mode-panel {
  background: white;
  border-radius: 12px;
  width: 420px;
  box-shadow: 0 20px 50px rgba(0,0,0,0.3);
  overflow: hidden;
}

.god-mode-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}

.god-mode-body {
  padding: 20px;
}

.answer-section {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f3f4f6;
}

.answer-section:last-of-type {
  border-bottom: none;
  margin-bottom: 16px;
}

.answer-section h4 {
  margin: 0 0 12px;
  color: #374151;
  font-size: 14px;
}

.answer-section p {
  margin: 6px 0;
  font-size: 13px;
  color: #6b7280;
}

.answer-section .correct {
  color: #10b981;
  font-weight: 600;
}

.text-muted {
  font-size: 12px;
  color: #9ca3af;
}

/* 响应式 */
@media (max-width: 1200px) {
  .supplier-cards {
    grid-template-columns: 1fr;
  }
}
</style>
