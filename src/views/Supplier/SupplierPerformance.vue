<template>
  <div class="supplier-performance">
    <!-- 向导页 -->
    <div v-if="currentView === 'setup'" class="setup-view">
      <div class="setup-panel">
        <div class="setup-box">
          <div class="setup-icon"><el-icon :size="48"><DataLine /></el-icon></div>
          <h2>绩效看板构建向导</h2>
          <p>请选择本季度需要进行绩效评估的供应商，系统将初始化相应的数据录入模板。</p>

          <div class="select-label">选择考核对象：</div>
          <el-select v-model="selectedSupplier" placeholder="-- 请选择 --" class="supplier-select">
            <el-option value="sunshine" label="阳光生态农场 (VEN-001)" />
            <el-option value="green" label="绿野农业合作社 (VEN-002)" />
            <el-option value="other" label="其他供应商..." />
          </el-select>

          <el-button type="primary" class="btn-start" @click="startWorkbench">
            启动工作台
          </el-button>
        </div>
      </div>
    </div>

    <!-- 工作台 -->
    <div v-else class="workbench-view">
      <div class="workbench-container">
        <!-- 左侧数据中心 -->
        <div class="data-center">
          <div class="panel-header"><el-icon><Folder /></el-icon> 数据中心</div>
          <div class="data-list">
            <div class="data-btn" @click="openModal('delivery')">
              <div class="data-icon delivery"><el-icon><Van /></el-icon></div>
              <div class="data-info">
                <div class="data-title">交付日志</div>
                <div class="data-subtitle">Delivery Log (Q1)</div>
              </div>
            </div>
            <div class="data-btn" @click="openModal('qc')">
              <div class="data-icon qc"><el-icon><MagicStick /></el-icon></div>
              <div class="data-info">
                <div class="data-title">质检报告</div>
                <div class="data-subtitle">QC Report (Q1)</div>
              </div>
            </div>
            <div class="data-btn" @click="openModal('summary')">
              <div class="data-icon summary"><el-icon><List /></el-icon></div>
              <div class="data-info">
                <div class="data-title">综合表现记录</div>
                <div class="data-subtitle">含月度总评 (Summary)</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧工作区 -->
        <div class="work-area">
          <div class="input-panel">
            <div class="section-title">
              <span class="title-icon"><el-icon><EditPen /></el-icon></span>
              供应商绩效数据录入 - <span class="supplier-name">阳光生态农场</span>
            </div>

            <!-- 评分规则 -->
            <div class="rule-card">
              <div class="rule-title"><el-icon><Document /></el-icon> 评分规则 (QCDS)</div>
              <div class="rule-grid">
                <div class="rule-item"><strong>Q (质量)</strong> = 批次合格率% x 100</div>
                <div class="rule-item"><strong>D (交付)</strong> = 准时交货率% x 100</div>
                <div class="rule-item"><strong>C (成本)</strong>: 单价 &lt;= 市场价(90-100); 高0-5%(80-89)</div>
                <div class="rule-item"><strong>S (服务)</strong>: 响应 &lt; 2h(90-100); 2-8h(80-89)</div>
              </div>
            </div>

            <!-- 核心KPI -->
            <div class="form-section">
              <div class="form-label">1. 核心 KPI 指标 (根据左侧日志计算)</div>
              <div class="input-row two-cols">
                <div class="input-group">
                  <label>准时交货率 (%)</label>
                  <el-input-number
                    v-model="form.deliveryRate"
                    :min="0"
                    :max="100"
                    :precision="0"
                    placeholder="0-100"
                    @change="syncScores"
                  />
                </div>
                <div class="input-group">
                  <label>批次合格率 (%)</label>
                  <el-input-number
                    v-model="form.qualityRate"
                    :min="0"
                    :max="100"
                    :precision="0"
                    placeholder="0-100"
                    @change="syncScores"
                  />
                </div>
              </div>
            </div>

            <!-- QCDS评分 -->
            <div class="form-section">
              <div class="form-label">2. 各维度评分 (Q/D自动同步，C/S需判断录入)</div>
              <div class="input-row four-cols">
                <div class="input-group">
                  <label>Q 质量控制 (自动)</label>
                  <el-input v-model="scores.Q" disabled class="auto-input" />
                </div>
                <div class="input-group">
                  <label>D 交付能力 (自动)</label>
                  <el-input v-model="scores.D" disabled class="auto-input" />
                </div>
                <div class="input-group">
                  <label>C 成本管理 (请打分)</label>
                  <el-input-number
                    v-model="scores.C"
                    :min="0"
                    :max="100"
                    :precision="0"
                    placeholder="0-100"
                  />
                </div>
                <div class="input-group">
                  <label>S 服务响应 (请打分)</label>
                  <el-input-number
                    v-model="scores.S"
                    :min="0"
                    :max="100"
                    :precision="0"
                    placeholder="0-100"
                  />
                </div>
              </div>
            </div>

            <!-- 月度趋势 -->
            <div class="form-section">
              <div class="form-label">3. 月度绩效趋势 (请查阅"综合表现记录"后直接填入)</div>
              <div class="input-row trend-row">
                <div class="input-group">
                  <label>1月总分</label>
                  <el-input-number
                    v-model="trends.jan"
                    :min="0"
                    :max="100"
                    :precision="1"
                    placeholder="查阅填入"
                  />
                </div>
                <div class="input-group">
                  <label>2月总分</label>
                  <el-input-number
                    v-model="trends.feb"
                    :min="0"
                    :max="100"
                    :precision="1"
                    placeholder="查阅填入"
                  />
                </div>
                <div class="input-group">
                  <label>3月总分</label>
                  <el-input-number
                    v-model="trends.mar"
                    :min="0"
                    :max="100"
                    :precision="1"
                    placeholder="查阅填入"
                  />
                </div>
                <div class="input-group btn-group">
                  <el-button type="primary" class="btn-generate" @click="generateDashboard">
                    <el-icon><Promotion /></el-icon> 生成并预览看板
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 数据弹窗 - 交付日志 -->
    <el-dialog v-model="modals.delivery" title="Q1 订单交付日志" width="800px">
      <el-table :data="deliveryLog" stripe size="small">
        <el-table-column prop="orderId" label="订单号" min-width="80" />
        <el-table-column prop="supplier" label="供应商" min-width="120" />
        <el-table-column prop="promisedDate" label="约定交期" min-width="80" />
        <el-table-column prop="actualDate" label="实际到货" min-width="80" />
        <el-table-column prop="status" label="状态" min-width="80">
          <template #default="{ row }">
            <span :class="row.status === '准时' ? 'status-ok' : 'status-ng'">
              <el-icon class="status-icon"><CircleCheckFilled v-if="row.status === '准时'" /><CircleCloseFilled v-else /></el-icon>
              {{ row.status === '准时' ? '准时' : '延误' }}
            </span>
          </template>
        </el-table-column>
      </el-table>
      <div class="modal-summary">
        <span>总订单数：<strong>10单</strong></span>
        <span>准时单数：<strong>8单</strong></span>
        <span>延误单数：<strong class="text-danger">2单</strong></span>
        <span class="formula">D = (8/10) x 100 = <strong>80%</strong></span>
      </div>
    </el-dialog>

    <!-- 数据弹窗 - 质检报告 -->
    <el-dialog v-model="modals.qc" title="Q1 进料质检报告" width="800px">
      <el-table :data="qcReport" stripe size="small">
        <el-table-column prop="batchId" label="批次号" min-width="80" />
        <el-table-column prop="supplier" label="供应商" min-width="120" />
        <el-table-column prop="material" label="物料" min-width="100" />
        <el-table-column prop="result" label="结果" min-width="80">
          <template #default="{ row }">
            <span :class="row.result === '合格' ? 'status-ok' : 'status-ng'">
              <el-icon class="status-icon"><CircleCheckFilled v-if="row.result === '合格'" /><CircleCloseFilled v-else /></el-icon>
              {{ row.result === '合格' ? '合格' : '不合格' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="action" label="处置" min-width="60" />
      </el-table>
      <div class="modal-summary">
        <span>总批次数：<strong>10批</strong></span>
        <span>合格批次：<strong>9批</strong></span>
        <span>不合格：<strong class="text-danger">1批</strong></span>
        <span class="formula">Q = (9/10) x 100 = <strong>90%</strong></span>
      </div>
    </el-dialog>

    <!-- 数据弹窗 - 综合表现记录 -->
    <el-dialog v-model="modals.summary" title="综合表现记录" width="800px">
      <div class="summary-section">
        <div class="summary-header blue">1. 采购单价与服务事件记录</div>
        <el-table :data="priceEvents" stripe size="small">
          <el-table-column prop="date" label="日期" min-width="80" />
          <el-table-column prop="orderId" label="订单号" min-width="80" />
          <el-table-column prop="price" label="采购单价" min-width="100" />
          <el-table-column prop="marketPrice" label="当月市场均价" min-width="100" />
          <el-table-column prop="eventType" label="事件类型" min-width="80" />
          <el-table-column prop="eventDesc" label="事件描述" min-width="120" />
          <el-table-column prop="responseTime" label="响应时间" min-width="80">
            <template #default="{ row }">
              <span v-if="row.responseTime" class="text-primary">{{ row.responseTime }}</span>
              <span v-else>-</span>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="summary-section">
        <div class="summary-header orange">2. 月度绩效总评 (请查阅)</div>
        <el-table :data="monthlyScores" stripe size="small">
          <el-table-column prop="label" label="月份" min-width="100" />
          <el-table-column prop="jan" label="1月" min-width="80" align="center">
            <template #default="{ row }">
              <strong class="score-value">{{ row.jan }}</strong>
            </template>
          </el-table-column>
          <el-table-column prop="feb" label="2月" min-width="80" align="center">
            <template #default="{ row }">
              <strong class="score-value">{{ row.feb }}</strong>
            </template>
          </el-table-column>
          <el-table-column prop="mar" label="3月" min-width="80" align="center">
            <template #default="{ row }">
              <strong class="score-value">{{ row.mar }}</strong>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="tip-box">
        <strong>评分建议：</strong><br>
        C(成本)：采购价始终低于市场价 -> 建议得分 90-100<br>
        S(服务)：响应时间 1.5小时 &lt; 2小时 -> 建议得分 90-95
      </div>
    </el-dialog>

    <!-- 看板预览弹窗 -->
    <el-dialog
      v-model="showDashboard"
      width="90%"
      top="40px"
      :show-close="false"
      class="dashboard-dialog"
    >
      <template #header>
        <div class="dashboard-header">
          <div class="header-title"><el-icon><DataLine /></el-icon> 供应商绩效评估报告 - 预览</div>
          <div class="header-actions">
            <el-button v-if="!isSubmitted" @click="showDashboard = false">返回修改</el-button>
          </div>
        </div>
      </template>

      <div class="dashboard-content">
        <div class="report-paper" :class="{ submitted: isSubmitted }">
          <!-- 报告头部 -->
          <div class="report-header">
            <div class="report-title">供应商综合绩效分析</div>
            <div class="report-meta">
              <div class="supplier-name">阳光生态农场</div>
              <div class="report-period">报告周期: {{ year }}年 Q1</div>
            </div>
          </div>

          <!-- 主体内容 -->
          <div class="report-grid">
            <!-- 左侧可视化 -->
            <div class="visual-column">
              <!-- KPI卡片行 -->
              <div class="kpi-row">
                <div class="kpi-card">
                  <div class="kpi-info">
                    <div class="kpi-label">准时交货率 (D)</div>
                    <div class="kpi-value">{{ form.deliveryRate || 0 }}%</div>
                    <el-tag :type="form.deliveryRate >= 80 ? 'success' : 'warning'" size="small">
                      {{ form.deliveryRate >= 90 ? '优秀' : (form.deliveryRate >= 80 ? '良好' : '需改进') }}
                    </el-tag>
                  </div>
                  <div class="mini-chart" ref="miniChartD"></div>
                </div>
                <div class="kpi-card">
                  <div class="kpi-info">
                    <div class="kpi-label">批次合格率 (Q)</div>
                    <div class="kpi-value">{{ form.qualityRate || 0 }}%</div>
                    <el-tag :type="form.qualityRate >= 90 ? 'success' : 'warning'" size="small">
                      {{ form.qualityRate >= 95 ? '优秀' : (form.qualityRate >= 90 ? '良好' : '需改进') }}
                    </el-tag>
                  </div>
                  <div class="mini-chart" ref="miniChartQ"></div>
                </div>
              </div>

              <!-- 图表行 -->
              <div class="chart-row">
                <div class="chart-box">
                  <div class="chart-title">综合能力雷达图 (QCDS)</div>
                  <div class="chart-wrapper" ref="radarChart"></div>
                </div>
                <div class="chart-box">
                  <div class="chart-title">季度绩效趋势变化</div>
                  <div class="chart-wrapper" ref="lineChart"></div>
                </div>
              </div>
            </div>

            <!-- 右侧分析 -->
            <div class="analysis-column">
              <div class="insight-section">
                <div class="insight-title"><el-icon><Cpu /></el-icon> 系统洞察 (AI Insights)</div>
                <div class="insight-item">
                  <span class="insight-label"><el-icon><TrendCharts /></el-icon> 总体趋势判定</span>
                  <strong class="insight-value">{{ trendText }}</strong>
                </div>
                <div class="insight-item">
                  <span class="insight-label"><el-icon><WarningFilled /></el-icon> 关键改进维度</span>
                  <strong class="insight-value danger">{{ weakDimension }}</strong>
                </div>
              </div>

              <div class="analysis-section">
                <div class="insight-title"><el-icon><EditPen /></el-icon> 采购员分析结论</div>
                <el-input
                  v-model="analysisText"
                  type="textarea"
                  :rows="8"
                  :disabled="isSubmitted"
                  placeholder="请基于左侧图表数据，简要分析供应商优势与不足，并给出管理建议..."
                />
              </div>

              <el-button
                v-if="!isSubmitted"
                type="primary"
                class="btn-submit"
                @click="submitReport"
              >
                <el-icon><Check /></el-icon> 提交并归档
              </el-button>
            </div>
          </div>

          <!-- 归档印章 -->
          <div v-if="isSubmitted" class="stamp">
            已归档<br>{{ year }}-01-22
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 上帝模式 -->
    <div
      v-if="godModeActive"
      class="god-mode-panel"
      @click.self="godModeActive = false"
    >
      <div class="god-mode-content">
        <div class="god-mode-header">
          <span><el-icon><View /></el-icon> 上帝模式 - 标准答案</span>
          <el-button size="small" @click="godModeActive = false">关闭</el-button>
        </div>
        <div class="god-mode-body">
          <div class="answer-section">
            <h4>核心KPI（必须精确）</h4>
            <p>准时交货率 (D) = <strong class="correct">80%</strong> (8/10准时)</p>
            <p>批次合格率 (Q) = <strong class="correct">90%</strong> (9/10合格)</p>
          </div>
          <div class="answer-section">
            <h4>QCDS评分（建议范围）</h4>
            <p>Q = 90 (自动同步)</p>
            <p>C = 90-100 (单价低于市场价)</p>
            <p>D = 80 (自动同步)</p>
            <p>S = 90-95 (响应时间1.5h&lt;2h)</p>
          </div>
          <div class="answer-section">
            <h4>月度趋势（必须精确）</h4>
            <p>1月：<strong class="correct">92.0</strong></p>
            <p>2月：<strong class="correct">89.5</strong></p>
            <p>3月：<strong class="correct">91.0</strong></p>
          </div>
          <el-button type="warning" size="small" @click="fillAnswers">一键填入答案</el-button>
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
  DataLine, Folder, Van, MagicStick, List, EditPen, Document, Promotion,
  CircleCheckFilled, CircleCloseFilled, Cpu, TrendCharts, WarningFilled, Check, View, Top, Bottom, Right
} from '@element-plus/icons-vue'
import { useSystemStore } from '@/stores/system'
import { dbAPI } from '@/api/db'

const systemStore = useSystemStore()
const year = computed(() => systemStore.systemYear)
const loading = ref(false)

// 视图状态
const currentView = ref('setup')
const selectedSupplier = ref('')
const showDashboard = ref(false)
const isSubmitted = ref(false)
const godModeActive = ref(false)

// 弹窗状态
const modals = reactive({
  delivery: false,
  qc: false,
  summary: false
})

// 表单数据
const form = reactive({
  deliveryRate: null,
  qualityRate: null
})

const scores = reactive({
  Q: '',
  C: null,
  D: '',
  S: null
})

const trends = reactive({
  jan: null,
  feb: null,
  mar: null
})

const analysisText = ref('')

// 图表实例
let radarChartInstance = null
let lineChartInstance = null
let miniChartDInstance = null
let miniChartQInstance = null

const radarChart = ref(null)
const lineChart = ref(null)
const miniChartD = ref(null)
const miniChartQ = ref(null)

// 预设数据
const deliveryLog = ref([])
const qcReport = ref([])
const priceEvents = ref([])
const monthlyScores = ref([])

// 加载绩效数据
async function loadPerformanceData() {
  loading.value = true
  try {
    const res = await dbAPI.getSimPerformanceData()
    if (res.success && res.data) {
      // 数据库返回的是记录数组，取第一条
      const items = res.data.items || res.data || []
      const record = Array.isArray(items) && items.length > 0 ? items[0] : null
      if (record) {
        // 解析 JSON 字段
        const parseJson = (val) => typeof val === 'string' ? JSON.parse(val) : (val || [])
        deliveryLog.value = parseJson(record.delivery_log)
        qcReport.value = parseJson(record.qc_report)
        priceEvents.value = parseJson(record.price_events)
        monthlyScores.value = parseJson(record.monthly_scores)
      }
    }
  } catch (error) {
    console.error('加载绩效数据失败:', error)
    // 回退到默认数据
    deliveryLog.value = [
      { orderId: 'PO-001', supplier: '阳光生态农场', promisedDate: '01-05', actualDate: '01-05', status: '准时' },
      { orderId: 'PO-003', supplier: '阳光生态农场', promisedDate: '01-12', actualDate: '01-12', status: '准时' },
      { orderId: 'PO-005', supplier: '阳光生态农场', promisedDate: '01-20', actualDate: '01-21', status: '延误' },
      { orderId: 'PO-008', supplier: '阳光生态农场', promisedDate: '01-25', actualDate: '01-25', status: '准时' },
      { orderId: 'PO-012', supplier: '阳光生态农场', promisedDate: '02-02', actualDate: '02-02', status: '准时' },
      { orderId: 'PO-015', supplier: '阳光生态农场', promisedDate: '02-10', actualDate: '02-11', status: '延误' },
      { orderId: 'PO-018', supplier: '阳光生态农场', promisedDate: '02-15', actualDate: '02-15', status: '准时' },
      { orderId: 'PO-022', supplier: '阳光生态农场', promisedDate: '02-20', actualDate: '02-20', status: '准时' },
      { orderId: 'PO-025', supplier: '阳光生态农场', promisedDate: '03-05', actualDate: '03-05', status: '准时' },
      { orderId: 'PO-028', supplier: '阳光生态农场', promisedDate: '03-10', actualDate: '03-10', status: '准时' }
    ]
    qcReport.value = [
      { batchId: 'QC-001', supplier: '阳光生态农场', material: '有机芹菜', result: '合格', action: '入库' },
      { batchId: 'QC-004', supplier: '阳光生态农场', material: '有机胡萝卜', result: '合格', action: '入库' },
      { batchId: 'QC-007', supplier: '阳光生态农场', material: '有机番茄', result: '合格', action: '入库' },
      { batchId: 'QC-011', supplier: '阳光生态农场', material: '有机生菜', result: '合格', action: '入库' },
      { batchId: 'QC-015', supplier: '阳光生态农场', material: '有机黄瓜', result: '合格', action: '入库' },
      { batchId: 'QC-018', supplier: '阳光生态农场', material: '有机芹菜', result: '不合格', action: '退货' },
      { batchId: 'QC-022', supplier: '阳光生态农场', material: '有机白菜', result: '合格', action: '入库' },
      { batchId: 'QC-025', supplier: '阳光生态农场', material: '有机菠菜', result: '合格', action: '入库' },
      { batchId: 'QC-028', supplier: '阳光生态农场', material: '有机菜心', result: '合格', action: '入库' },
      { batchId: 'QC-030', supplier: '阳光生态农场', material: '有机茄子', result: '合格', action: '入库' }
    ]
    priceEvents.value = [
      { date: '1月10日', orderId: 'PO-001', price: '120元/箱', marketPrice: '125元/箱', eventType: '-', eventDesc: '-', responseTime: '' },
      { date: '2月15日', orderId: 'PO-025', price: '122元/箱', marketPrice: '128元/箱', eventType: '质量异常', eventDesc: '1箱西兰花黄叶', responseTime: '1.5小时' }
    ]
    monthlyScores.value = [
      { label: '综合加权总分', jan: '92.0', feb: '89.5', mar: '91.0' }
    ]
  } finally {
    loading.value = false
  }
}

// 计算属性
const trendText = computed(() => {
  const jan = trends.jan || 0
  const mar = trends.mar || 0
  if (mar > jan) return '稳步上升'
  if (mar < jan) return '有所下滑'
  return '保持平稳'
})

const weakDimension = computed(() => {
  const dims = [
    { name: '质量(Q)', score: Number(scores.Q) || 0 },
    { name: '成本(C)', score: scores.C || 0 },
    { name: '交付(D)', score: Number(scores.D) || 0 },
    { name: '服务(S)', score: scores.S || 0 }
  ]
  const min = dims.reduce((a, b) => a.score < b.score ? a : b)
  return `${min.name} (${min.score}分)`
})

// 方法
function startWorkbench() {
  if (!selectedSupplier.value) {
    ElMessage.warning('请先选择供应商')
    return
  }

  if (selectedSupplier.value !== 'sunshine') {
    ElMessage.warning('当前季度该供应商非考核重点对象，请优先完成【阳光生态农场】的绩效评估')
    selectedSupplier.value = ''
    return
  }

  currentView.value = 'workbench'
}

function openModal(type) {
  modals[type] = true
}

function syncScores() {
  scores.Q = form.qualityRate ? String(form.qualityRate) : ''
  scores.D = form.deliveryRate ? String(form.deliveryRate) : ''
}

function generateDashboard() {
  if (!form.deliveryRate && !form.qualityRate) {
    ElMessage.warning('请先完成数据录入')
    return
  }

  // 校验逻辑
  const isCorrect = form.deliveryRate === 80 && form.qualityRate === 90
  if (isCorrect) {
    ElMessage.success('核心 KPI 计算准确！看板已生成')
  } else {
    ElMessage.warning('注意：KPI 计算结果与系统核对不符，请核查')
  }

  showDashboard.value = true
  isSubmitted.value = false

  nextTick(() => {
    renderCharts()
  })
}

function renderCharts() {
  // 雷达图
  if (radarChart.value) {
    if (radarChartInstance) radarChartInstance.dispose()
    radarChartInstance = echarts.init(radarChart.value)
    radarChartInstance.setOption({
      radar: {
        indicator: [
          { name: 'Quality', max: 100 },
          { name: 'Cost', max: 100 },
          { name: 'Delivery', max: 100 },
          { name: 'Service', max: 100 }
        ],
        radius: '65%'
      },
      series: [{
        type: 'radar',
        data: [{
          value: [
            Number(scores.Q) || 0,
            scores.C || 0,
            Number(scores.D) || 0,
            scores.S || 0
          ],
          name: '阳光生态农场',
          areaStyle: { color: 'rgba(24,144,255,0.2)' },
          lineStyle: { color: '#1890ff' },
          itemStyle: { color: '#1890ff' }
        }]
      }]
    })
  }

  // 趋势图
  if (lineChart.value) {
    if (lineChartInstance) lineChartInstance.dispose()
    lineChartInstance = echarts.init(lineChart.value)
    lineChartInstance.setOption({
      grid: { left: 50, right: 20, top: 30, bottom: 30 },
      xAxis: {
        type: 'category',
        data: ['1月', '2月', '3月']
      },
      yAxis: {
        type: 'value',
        min: 60,
        max: 100
      },
      series: [{
        type: 'line',
        data: [trends.jan || 0, trends.feb || 0, trends.mar || 0],
        smooth: true,
        lineStyle: { color: '#fa8c16' },
        itemStyle: { color: '#fa8c16' },
        areaStyle: { color: 'rgba(250,140,22,0.1)' }
      }]
    })
  }

  // 迷你图D
  if (miniChartD.value) {
    if (miniChartDInstance) miniChartDInstance.dispose()
    miniChartDInstance = echarts.init(miniChartD.value)
    const d = form.deliveryRate || 0
    miniChartDInstance.setOption({
      grid: { left: 5, right: 5, top: 5, bottom: 5 },
      xAxis: { type: 'category', show: false },
      yAxis: { type: 'value', show: false },
      series: [{
        type: 'bar',
        data: [d - 5, d, d + 2],
        itemStyle: { color: '#1890ff' },
        barWidth: '60%'
      }]
    })
  }

  // 迷你图Q
  if (miniChartQ.value) {
    if (miniChartQInstance) miniChartQInstance.dispose()
    miniChartQInstance = echarts.init(miniChartQ.value)
    const q = form.qualityRate || 0
    miniChartQInstance.setOption({
      grid: { left: 5, right: 5, top: 5, bottom: 5 },
      xAxis: { type: 'category', show: false },
      yAxis: { type: 'value', show: false },
      series: [{
        type: 'bar',
        data: [q, q - 2, q],
        itemStyle: { color: '#52c41a' },
        barWidth: '60%'
      }]
    })
  }
}

function submitReport() {
  if (analysisText.value.length < 5) {
    ElMessage.warning('请撰写分析结论后再提交')
    return
  }

  isSubmitted.value = true
  ElMessage.success('报告已归档！当前页面已锁定')
}

function fillAnswers() {
  form.deliveryRate = 80
  form.qualityRate = 90
  scores.Q = '90'
  scores.D = '80'
  scores.C = 95
  scores.S = 92
  trends.jan = 92.0
  trends.feb = 89.5
  trends.mar = 91.0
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
  loadPerformanceData()
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  if (radarChartInstance) radarChartInstance.dispose()
  if (lineChartInstance) lineChartInstance.dispose()
  if (miniChartDInstance) miniChartDInstance.dispose()
  if (miniChartQInstance) miniChartQInstance.dispose()
})
</script>

<style scoped>
.supplier-performance {
  height: 100%;
  background: #f0f2f5;
}

/* 向导页 */
.setup-view {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.setup-panel {
  background: white;
  border-radius: 8px;
  padding: 40px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.08);
}

.setup-box {
  width: 400px;
  text-align: center;
}

.setup-icon {
  font-size: 48px;
  color: #1890ff;
  margin-bottom: 20px;
}

.setup-box h2 {
  margin: 0 0 10px;
  color: #333;
}

.setup-box p {
  color: #666;
  font-size: 13px;
  margin-bottom: 20px;
}

.select-label {
  text-align: left;
  font-weight: bold;
  font-size: 13px;
  margin-bottom: 8px;
}

.supplier-select {
  width: 100%;
  margin-bottom: 20px;
}

.btn-start {
  width: 100%;
  height: 44px;
  font-size: 15px;
}

/* 工作台 */
.workbench-view {
  height: 100%;
  padding: 20px;
  box-sizing: border-box;
}

.workbench-container {
  display: flex;
  gap: 20px;
  height: 100%;
}

/* 数据中心 */
.data-center {
  width: 260px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  flex-shrink: 0;
}

.panel-header {
  padding: 15px 20px;
  font-weight: bold;
  border-bottom: 1px solid #f0f0f0;
  background: #fafafa;
  border-radius: 8px 8px 0 0;
}

.data-list {
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.data-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.data-btn:hover {
  border-color: #1890ff;
  box-shadow: 0 4px 12px rgba(24,144,255,0.15);
  transform: translateX(3px);
}

.data-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.data-icon.delivery { background: #e6f7ff; color: #1890ff; }
.data-icon.qc { background: #f6ffed; color: #52c41a; }
.data-icon.summary { background: #fff7e6; color: #fa8c16; }

.data-title {
  font-weight: bold;
  font-size: 14px;
}

.data-subtitle {
  font-size: 11px;
  color: #999;
}

/* 工作区 */
.work-area {
  flex: 1;
  overflow: hidden;
}

.input-panel {
  background: white;
  border-radius: 8px;
  padding: 20px;
  height: 100%;
  box-sizing: border-box;
  overflow-y: auto;
}

.section-title {
  font-weight: bold;
  font-size: 15px;
  margin-bottom: 15px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.title-icon {
  color: #1890ff;
}

.supplier-name {
  color: #1890ff;
}

/* 规则卡片 */
.rule-card {
  background: #fffbe6;
  border: 1px solid #ffe58f;
  border-radius: 6px;
  padding: 15px;
  margin-bottom: 20px;
}

.rule-title {
  font-weight: bold;
  color: #fa8c16;
  margin-bottom: 10px;
}

.rule-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  font-size: 12px;
  color: #666;
}

/* 表单区域 */
.form-section {
  margin-bottom: 20px;
}

.form-label {
  font-size: 12px;
  color: #666;
  font-weight: bold;
  margin-bottom: 10px;
}

.input-row {
  display: grid;
  gap: 15px;
}

.input-row.two-cols {
  grid-template-columns: 1fr 1fr;
}

.input-row.four-cols {
  grid-template-columns: repeat(4, 1fr);
}

.input-row.trend-row {
  grid-template-columns: 1fr 1fr 1fr 1.5fr;
  align-items: end;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.input-group label {
  font-size: 12px;
  color: #666;
}

.input-group :deep(.el-input-number) {
  width: 100%;
}

.auto-input :deep(.el-input__inner) {
  background: #f5f5f5;
  text-align: center;
  font-weight: bold;
  color: #1890ff;
}

.btn-group {
  justify-content: flex-end;
}

.btn-generate {
  height: 40px;
  padding: 0 30px;
}

/* 弹窗样式 */
.status-ok { color: #52c41a; font-weight: bold; }
.status-ng { color: #f5222d; font-weight: bold; }
.text-danger { color: #f5222d; }
.text-primary { color: #1890ff; font-weight: bold; }

.modal-summary {
  display: flex;
  gap: 20px;
  padding: 15px;
  background: #fafafa;
  border-top: 1px solid #f0f0f0;
  margin-top: 10px;
  font-size: 13px;
}

.modal-summary .formula {
  margin-left: auto;
  color: #1890ff;
}

.summary-section {
  margin-bottom: 20px;
}

.summary-header {
  padding: 12px 15px;
  font-weight: bold;
  font-size: 13px;
}

.summary-header.blue {
  background: #e6f7ff;
  color: #1890ff;
}

.summary-header.orange {
  background: #fff7e6;
  color: #fa8c16;
  border-top: 2px solid #ffe58f;
}

.score-value {
  font-size: 16px;
  color: #1890ff;
}

.tip-box {
  background: #f6ffed;
  border: 1px solid #b7eb8f;
  border-radius: 4px;
  padding: 12px;
  font-size: 12px;
  color: #52c41a;
  line-height: 1.8;
}

/* 看板弹窗 */
.dashboard-dialog :deep(.el-dialog__header) {
  padding: 0;
  margin: 0;
}

.dashboard-dialog :deep(.el-dialog__body) {
  padding: 0;
  background: #f0f2f5;
  max-height: calc(100vh - 140px);
  overflow-y: auto;
}

.dashboard-header {
  background: #001529;
  color: white;
  padding: 0 20px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-title {
  font-weight: bold;
  font-size: 16px;
}

.dashboard-content {
  padding: 20px;
  display: flex;
  justify-content: center;
}

.report-paper {
  background: white;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
  width: 1200px;
  max-width: 100%;
  position: relative;
}

.report-paper.submitted {
  pointer-events: none;
}

.report-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 2px solid #333;
  padding-bottom: 15px;
  margin-bottom: 25px;
}

.report-title {
  font-size: 22px;
  font-weight: 900;
  color: #333;
}

.report-meta {
  text-align: right;
}

.report-meta .supplier-name {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.report-period {
  font-size: 12px;
  color: #999;
}

.report-grid {
  display: grid;
  grid-template-columns: 7fr 3fr;
  gap: 25px;
}

/* 可视化列 */
.visual-column {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.kpi-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.kpi-card {
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 15px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.kpi-label {
  color: #888;
  font-size: 13px;
  margin-bottom: 5px;
}

.kpi-value {
  font-size: 32px;
  font-weight: bold;
  color: #333;
  margin: 5px 0;
}

.mini-chart {
  width: 80px;
  height: 40px;
}

.chart-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.chart-box {
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 15px;
  background: white;
}

.chart-title {
  font-size: 14px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
  padding-left: 10px;
  border-left: 3px solid #1890ff;
}

.chart-wrapper {
  height: 260px;
}

/* 分析列 */
.analysis-column {
  background: #f9f9f9;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  flex-direction: column;
}

.insight-section {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px dashed #ddd;
}

.insight-title {
  font-weight: bold;
  font-size: 14px;
  margin-bottom: 12px;
  color: #333;
}

.insight-item {
  margin-bottom: 12px;
}

.insight-label {
  display: block;
  font-size: 12px;
  color: #666;
  margin-bottom: 3px;
}

.insight-value {
  font-size: 14px;
}

.insight-value.danger {
  color: #f5222d;
}

.analysis-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-bottom: 15px;
}

.analysis-section :deep(.el-textarea__inner) {
  height: 100%;
  min-height: 150px;
}

.btn-submit {
  width: 100%;
  height: 44px;
}

/* 印章 */
.stamp {
  position: absolute;
  bottom: 30px;
  right: 30px;
  width: 100px;
  height: 100px;
  border: 4px solid #f5222d;
  border-radius: 50%;
  color: #f5222d;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-size: 14px;
  font-weight: bold;
  transform: rotate(-15deg);
  opacity: 0.8;
  animation: stampIn 0.3s ease-out;
}

@keyframes stampIn {
  from {
    transform: scale(2) rotate(0deg);
    opacity: 0;
  }
  to {
    transform: scale(1) rotate(-15deg);
    opacity: 0.8;
  }
}

/* 上帝模式 */
.god-mode-panel {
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

.god-mode-content {
  background: white;
  border-radius: 8px;
  width: 400px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.3);
}

.god-mode-header {
  background: #722ed1;
  color: white;
  padding: 15px 20px;
  border-radius: 8px 8px 0 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
}

.god-mode-body {
  padding: 20px;
}

.answer-section {
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #f0f0f0;
}

.answer-section:last-of-type {
  border-bottom: none;
  margin-bottom: 10px;
}

.answer-section h4 {
  margin: 0 0 10px;
  color: #333;
  font-size: 14px;
}

.answer-section p {
  margin: 5px 0;
  font-size: 13px;
  color: #666;
}

.answer-section .correct {
  color: #52c41a;
}
</style>
