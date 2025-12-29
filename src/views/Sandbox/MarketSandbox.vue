<template>
  <div class="sandbox-page">
    <!-- 预测录入 -->
    <el-card v-if="!started" class="box-card">
      <template #header>
        <div class="card-header">
          <span>预测备货量录入</span>
          <span class="formula">公式：预测值 = 第8周×0.6 + 第7周×0.4，备货量 = 预测值 × 安全系数</span>
        </div>
      </template>
      <el-table :data="productData" stripe border>
        <el-table-column prop="category" label="品类" min-width="120" />
        <el-table-column prop="week7" label="第7周销量" min-width="100" align="center" />
        <el-table-column prop="week8" label="第8周销量" min-width="100" align="center" />
        <el-table-column prop="safetyFactor" label="安全系数" min-width="80" align="center" />
        <el-table-column label="建议备货量" min-width="160" align="center">
          <template #default="{ row }">
            <el-input-number v-model="row.forecast" :min="0" :max="2000" />
          </template>
        </el-table-column>
      </el-table>
      <div class="table-footer">
        <div class="footer-info">
          <span>合计备货：<strong>{{ totalForecast }}</strong> 件</span>
          <span class="cost-info">
            采购成本：<strong :class="{ 'over-budget': !canAffordInitial }">¥{{ initialCost.toLocaleString() }}</strong>
            <span class="budget-hint">（初始资金 ¥{{ INITIAL_FUNDS.toLocaleString() }}）</span>
          </span>
        </div>
        <el-button type="primary" :disabled="!isInputValid || !canAffordInitial" @click="startSimulation">
          开始模拟
        </el-button>
      </div>
    </el-card>

    <!-- 沙盘主界面 -->
    <template v-else>
      <div class="sandbox-layout">
        <!-- 左侧：图表区 -->
        <div class="chart-area">
          <el-card class="chart-card main-chart">
            <template #header>库存与需求趋势</template>
            <div ref="mainChartRef" class="chart-container"></div>
          </el-card>
          <!-- 经营概况和经营日志并列 -->
          <div class="bottom-row">
            <el-card class="summary-card">
              <template #header>本季度经营概况</template>
              <div class="summary-content">
                <div class="summary-grid">
                  <div class="summary-item">
                    <div class="summary-label">累计销量</div>
                    <div class="summary-value">{{ totalSales.toLocaleString() }} 件</div>
                  </div>
                  <div class="summary-item">
                    <div class="summary-label">累计利润</div>
                    <div class="summary-value" :class="totalProfit >= 0 ? 'profit-positive' : 'profit-negative'">
                      ¥{{ totalProfit.toLocaleString() }}
                    </div>
                  </div>
                  <div class="summary-item">
                    <div class="summary-label">当前库存</div>
                    <div class="summary-value" :class="currentStock > 0 ? 'highlight-blue' : 'highlight-red'">
                      {{ currentStock.toLocaleString() }} 件
                    </div>
                  </div>
                  <div class="summary-item">
                    <div class="summary-label">本周仓储费</div>
                    <div class="summary-value cost">¥{{ (currentStock * HOLDING_COST).toLocaleString() }}</div>
                  </div>
                </div>
                <div class="summary-grid" style="margin-top: 12px;">
                  <div class="summary-item">
                    <div class="summary-label">累计仓储</div>
                    <div class="summary-value cost">¥{{ totalHoldingCost.toLocaleString() }}</div>
                  </div>
                  <div class="summary-item">
                    <div class="summary-label">累计过期</div>
                    <div class="summary-value cost">¥{{ totalSpoilageLoss.toLocaleString() }}</div>
                  </div>
                  <div class="summary-item">
                    <div class="summary-label">累计缺货</div>
                    <div class="summary-value cost">¥{{ totalStockoutLoss.toLocaleString() }}</div>
                  </div>
                  <div class="summary-item">
                    <div class="summary-label">库存健康度</div>
                    <div class="summary-value" :style="{ color: stockHealthColor }">{{ stockHealthPercent }}%</div>
                  </div>
                </div>
              </div>
            </el-card>
            <el-card class="history-card">
              <template #header>经营日志</template>
              <div class="history-list">
                <div v-for="h in history" :key="h.week" class="history-item">
                  <span class="h-day">第{{ h.week }}周</span>
                  <span class="h-event">{{ h.event }}</span>
                  <span class="h-data">需{{ h.demand }}/售{{ h.sales }}/存{{ h.endStock }}</span>
                  <span class="h-profit" :class="{ negative: h.profit < 0 }">{{ h.profit >= 0 ? '+' : '' }}{{ h.profit.toLocaleString() }}</span>
                  <el-tag :type="h.statusType" size="small">{{ h.status }}</el-tag>
                </div>
                <div v-if="!history.length" class="history-empty">暂无经营记录</div>
              </div>
            </el-card>
          </div>
        </div>

        <!-- 右侧：操作区 -->
        <div class="control-area">
          <!-- 本周状态卡片 -->
          <el-card class="control-card">
            <template #header>
              <div class="card-header">
                <span>第 {{ currentWeek }} / {{ TOTAL_WEEKS }} 周</span>
                <el-tag v-if="currentWeek <= TOTAL_WEEKS" type="primary">进行中</el-tag>
                <el-tag v-else type="success">已完成</el-tag>
              </div>
            </template>

            <div v-if="currentWeek <= TOTAL_WEEKS" class="day-panel">
              <!-- 新闻广播（移到卡片内部，避免布局跳动） -->
              <div class="news-broadcast" :class="{ 'no-event': !todayEvent }">
                <template v-if="todayEvent">
                  <div class="broadcast-icon">{{ todayEvent.icon }}</div>
                  <div class="broadcast-content">
                    <div class="broadcast-label">市场快讯</div>
                    <div class="broadcast-text">{{ todayEvent.text }}</div>
                  </div>
                </template>
                <template v-else>
                  <div class="broadcast-icon">📊</div>
                  <div class="broadcast-content">
                    <div class="broadcast-label">市场快讯</div>
                    <div class="broadcast-text">本周市场平稳，无重大事件</div>
                  </div>
                </template>
              </div>

              <!-- 本周经营状况 -->
              <div class="section-title">本周经营状况</div>
              <div class="status-grid">
                <div class="status-item">
                  <div class="status-label">期初库存</div>
                  <div class="status-value">{{ currentStock }} 件</div>
                </div>
                <div class="status-item">
                  <div class="status-label">本周到货</div>
                  <div class="status-value" :class="pendingReplenish > 0 ? 'highlight-green' : ''">
                    {{ pendingReplenish > 0 ? '+' : '' }}{{ pendingReplenish }} 件
                  </div>
                </div>
                <div class="status-item">
                  <div class="status-label">可用库存</div>
                  <div class="status-value highlight-blue">{{ currentStock + pendingReplenish }} 件</div>
                </div>
                <div class="status-item">
                  <div class="status-label">预计需求</div>
                  <div class="status-value highlight-orange">{{ expectedDemand }} 件</div>
                </div>
                <div class="status-item">
                  <div class="status-label">当前售价</div>
                  <div class="status-value">¥{{ currentPriceVal }}</div>
                </div>
                <div class="status-item">
                  <div class="status-label">可用资金</div>
                  <div class="status-value" :class="funds >= 0 ? 'highlight-blue' : 'highlight-red'">
                    ¥{{ funds.toLocaleString() }}
                  </div>
                </div>
              </div>

              <!-- 需求预测参考 -->
              <div class="forecast-hint">
                <div class="hint-title">需求预测参考（加权移动平均）</div>
                <div class="hint-row">
                  <span>{{ prevWeekLabel1 }}需求：{{ prevDemand1 }}</span>
                  <span>{{ prevWeekLabel2 }}需求：{{ prevDemand2 }}</span>
                  <span class="hint-result">预测 = {{ prevDemand2 }}×0.6 + {{ prevDemand1 }}×0.4 = <strong>{{ suggestedForecast }}</strong></span>
                </div>
              </div>

              <el-divider>下周决策</el-divider>

              <!-- 定价决策 -->
              <div class="decision-box">
                <div class="decision-header">
                  <span class="decision-title">定价调整</span>
                  <span class="current-price">当前 ¥{{ currentPriceVal }}</span>
                  <span class="price-effect" :class="priceEffectClass">{{ priceEffectText }}</span>
                </div>
                <div class="decision-controls">
                  <el-button size="small" :disabled="currentPriceVal <= 60" @click="adjustPrice(-10)">
                    降价 -¥10
                  </el-button>
                  <el-button size="small" type="info" plain @click="adjustPrice(0)">维持</el-button>
                  <el-button size="small" :disabled="currentPriceVal >= 150" @click="adjustPrice(10)">
                    涨价 +¥10
                  </el-button>
                </div>
              </div>

              <!-- 订货决策 -->
              <div class="decision-box">
                <div class="decision-header">
                  <span class="decision-title">订货量（下周到货）</span>
                  <el-checkbox v-model="useEmergencySupply" :disabled="!canUseEmergency" size="small">
                    紧急调货+400件（+¥30/件）
                  </el-checkbox>
                </div>
                <div class="supply-info">
                  供应上限：{{ maxReplenish }} 件
                  <span v-if="todayEvent?.effect === 'supply'" class="supply-warning">（供应受限）</span>
                  <span v-if="funds < 0" class="supply-warning">（资金不足！）</span>
                </div>
                <el-slider
                  v-model="replenishAmount"
                  :min="0"
                  :max="Math.max(100, maxReplenish)"
                  :step="100"
                  show-input
                  :disabled="maxReplenish === 0"
                />
                <div class="order-cost">订货成本：¥{{ orderCost.toLocaleString() }}</div>
              </div>

              <el-button type="primary" size="large" class="confirm-btn" @click="confirmWeek">
                确认决策，结算本周
              </el-button>
            </div>

            <div v-else class="result-panel">
              <div class="result-grade" :class="gradeClass">{{ grade }}</div>
              <div class="result-profit">
                累计利润：<strong :class="{ negative: totalProfit < 0 }">¥{{ totalProfit.toLocaleString() }}</strong>
              </div>
              <div class="result-stats">
                <div>总销量：{{ totalSales }} 件</div>
                <div>仓储成本：¥{{ totalHoldingCost.toLocaleString() }}</div>
                <div>过期损失：¥{{ totalSpoilageLoss.toLocaleString() }}</div>
                <div>缺货损失：¥{{ totalStockoutLoss.toLocaleString() }}</div>
              </div>
              <div class="grade-hint">
                A级：利润≥8万 | B级：利润≥5万 | C级：利润≥2万 | D级：利润&lt;2万
              </div>
              <el-button type="primary" @click="resetAll">重新开始</el-button>
            </div>
          </el-card>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'

const productData = ref([
  { category: '海产干货礼盒', week7: 530, week8: 555, safetyFactor: 1.05, forecast: null },
  { category: '禽蛋制品礼盒', week7: 560, week8: 590, safetyFactor: 1.10, forecast: null },
  { category: '粮油调味礼盒', week7: 415, week8: 430, safetyFactor: 1.05, forecast: null },
  { category: '综合组合礼盒', week7: 660, week8: 700, safetyFactor: 1.08, forecast: null }
])

// 突发事件库（随机触发，效果更强）
const eventPool = [
  { text: '【爆款】某顶流博主带货推荐，订单瞬间涌入！', effect: 'demand', multiplier: 2.5, icon: '🔥' },
  { text: '【热搜】本地特产登上热搜榜，搜索量暴涨', effect: 'demand', multiplier: 1.8, icon: '📈' },
  { text: '【旺季】春节前两周，礼盒需求进入高峰', effect: 'demand', multiplier: 2.0, icon: '🎁' },
  { text: '【萧条】双十一刚结束，消费者购买意愿大幅下降', effect: 'demand', multiplier: 0.4, icon: '📉' },
  { text: '【低迷】经济下行，客户纷纷削减采购预算', effect: 'demand', multiplier: 0.5, icon: '💸' },
  { text: '【舆情】网传产品质量问题（虽已辟谣），销量骤降', effect: 'demand', multiplier: 0.35, icon: '⚠️' },
  { text: '【台风】台风登陆，物流全线瘫痪，本周供应严重受限', effect: 'supply', supplyLimit: 0.3, icon: '🌀' },
  { text: '【限供】主要供应商产能告急，本周供货量减半', effect: 'supply', supplyLimit: 0.5, icon: '🏭' },
]

// 经济参数
const TOTAL_WEEKS = 12         // 模拟12周（一个季度）
const BASE_PRICE = 100
const UNIT_COST = 60
const HOLDING_COST = 15        // 每周每件仓储费15元
const STOCKOUT_PENALTY = 40    // 缺货损失40元/件
const SPOILAGE_RATE = 0.15     // 超额库存每周损耗15%
const INITIAL_FUNDS = 150000   // 初始资金15万
const BASE_SUPPLY = 2000       // 每周基础供应能力
const EMERGENCY_FEE = 30       // 紧急调货额外费用/件

const started = ref(false)
const currentWeek = ref(1)
const currentStock = ref(0)
const replenishAmount = ref(0)
const pendingReplenish = ref(0)  // 上周下单、本周到货的数量
const history = ref([])
const funds = ref(INITIAL_FUNDS)

// 当日事件（可能为null）
const todayEvent = ref(null)
// 当前售价（可动态调整）
const currentPriceVal = ref(BASE_PRICE)
// 是否启用紧急调货
const useEmergencySupply = ref(false)

const mainChartRef = ref(null)
let mainChart = null

// 历史销量数据（第7、8周，用于预测参考）
const historyWeeks = [
  { week: 7, demand: 2165 },  // 530+560+415+660 = 2165
  { week: 8, demand: 2275 }   // 555+590+430+700 = 2275
]

// 基准周需求（约等于预测值总和）
const baseDemand = 2400
const totalForecast = computed(() => productData.value.reduce((s, i) => s + (i.forecast || 0), 0))
const isInputValid = computed(() => productData.value.every(i => i.forecast > 0))
const initialCost = computed(() => totalForecast.value * UNIT_COST)
const canAffordInitial = computed(() => initialCost.value <= INITIAL_FUNDS)

// 预测参考数据（用于显示上两周需求）
const prevWeekLabel1 = computed(() => {
  // 倒数第二周
  if (history.value.length >= 2) return `第${history.value[history.value.length - 2].week}周`
  if (history.value.length === 1) return '历史W7'
  return '历史W7'
})
const prevWeekLabel2 = computed(() => {
  // 最近一周
  if (history.value.length >= 1) return `第${history.value[history.value.length - 1].week}周`
  return '历史W8'
})
const prevDemand1 = computed(() => {
  if (history.value.length >= 2) return history.value[history.value.length - 2].demand
  if (history.value.length === 1) return historyWeeks[0].demand
  return historyWeeks[0].demand
})
const prevDemand2 = computed(() => {
  if (history.value.length >= 1) return history.value[history.value.length - 1].demand
  return historyWeeks[1].demand
})
const suggestedForecast = computed(() => {
  return Math.round(prevDemand2.value * 0.6 + prevDemand1.value * 0.4)
})

// 价格对需求的影响（每涨10元需求-10%，每降10元需求+15%）
const priceMultiplier = computed(() => {
  const priceDiff = currentPriceVal.value - BASE_PRICE
  if (priceDiff > 0) {
    // 涨价：每10元需求-10%
    return Math.max(0.5, 1 - (priceDiff / 10) * 0.1)
  } else if (priceDiff < 0) {
    // 降价：每10元需求+15%
    return Math.min(1.5, 1 + (-priceDiff / 10) * 0.15)
  }
  return 1.0
})

// 调整价格
function adjustPrice(delta) {
  const newPrice = currentPriceVal.value + delta
  // 限制价格范围：60-150（不能低于成本，不能太高）
  currentPriceVal.value = Math.max(UNIT_COST, Math.min(150, newPrice))
}

// 价格效果显示
const priceEffectClass = computed(() => {
  const diff = currentPriceVal.value - BASE_PRICE
  if (diff > 0) return 'effect-up'
  if (diff < 0) return 'effect-down'
  return 'effect-normal'
})
const priceEffectText = computed(() => {
  const diff = currentPriceVal.value - BASE_PRICE
  const multiplier = priceMultiplier.value
  if (diff > 0) return `需求${Math.round((1 - multiplier) * 100)}%↓`
  if (diff < 0) return `需求${Math.round((multiplier - 1) * 100)}%↑`
  return '需求正常'
})

// 库存缺口
const stockGap = computed(() => {
  const available = currentStock.value + pendingReplenish.value
  return available - expectedDemand.value
})
const stockGapClass = computed(() => {
  if (stockGap.value < 0) return 'highlight-red'
  if (stockGap.value < 500) return 'highlight-orange'
  return 'highlight-green'
})
const stockGapText = computed(() => {
  if (stockGap.value >= 0) return `+${stockGap.value} 件`
  return `${stockGap.value} 件`
})

// 库存健康度（用进度条代替仪表盘）
const stockHealthPercent = computed(() => {
  const available = currentStock.value + pendingReplenish.value
  // 健康标准：库存为预计需求的80%-150%
  const ratio = available / Math.max(1, expectedDemand.value)
  if (ratio < 0.5) return Math.round(ratio * 50)  // 0-25%
  if (ratio < 0.8) return Math.round(25 + (ratio - 0.5) * 83)  // 25-50%
  if (ratio <= 1.5) return Math.round(50 + (ratio - 0.8) * 71)  // 50-100%
  return 100
})
const stockHealthColor = computed(() => {
  if (stockHealthPercent.value < 30) return '#f56c6c'
  if (stockHealthPercent.value < 60) return '#e6a23c'
  return '#67c23a'
})
const stockHealthHint = computed(() => {
  const available = currentStock.value + pendingReplenish.value
  const ratio = available / Math.max(1, expectedDemand.value)
  if (ratio < 0.5) return '库存严重不足，可能大量缺货'
  if (ratio < 0.8) return '库存偏低，建议补货'
  if (ratio <= 1.2) return '库存健康，供需平衡'
  if (ratio <= 1.5) return '库存充足，注意控制'
  return '库存过剩，有积压风险'
})

// 是否可以使用紧急调货
const canUseEmergency = computed(() => todayEvent.value?.effect === 'supply')

// 订货成本
const orderCost = computed(() => {
  const unitCost = UNIT_COST + (useEmergencySupply.value ? EMERGENCY_FEE : 0)
  return replenishAmount.value * unitCost
})

// 事件对需求的影响
const eventDemandMultiplier = computed(() => {
  if (todayEvent.value?.effect === 'demand') return todayEvent.value.multiplier
  return 1.0
})

// 预估需求（考虑价格和事件）
const expectedDemand = computed(() => {
  return Math.round(baseDemand * priceMultiplier.value * eventDemandMultiplier.value)
})

// 供应能力（考虑事件和紧急调货）
const baseSupplyToday = computed(() => {
  if (todayEvent.value?.effect === 'supply') return Math.round(BASE_SUPPLY * todayEvent.value.supplyLimit)
  return BASE_SUPPLY
})
const actualSupplyLimit = computed(() => {
  return useEmergencySupply.value ? baseSupplyToday.value + 400 : baseSupplyToday.value
})

// 补货上限（必须>=0）
const maxByFunds = computed(() => {
  const unitCost = UNIT_COST + (useEmergencySupply.value ? EMERGENCY_FEE : 0)
  return Math.max(0, Math.floor(funds.value / unitCost))
})
const maxReplenish = computed(() => Math.max(0, Math.min(actualSupplyLimit.value, maxByFunds.value)))

const sliderMarks = computed(() => ({
  0: '0',
  [maxReplenish.value]: `${maxReplenish.value}`
}))

const totalProfit = computed(() => history.value.reduce((s, h) => s + h.profit, 0))
const totalSales = computed(() => history.value.reduce((s, h) => s + h.sales, 0))
const totalHoldingCost = computed(() => history.value.reduce((s, h) => s + h.holdingCost, 0))
const totalStockoutLoss = computed(() => history.value.reduce((s, h) => s + h.stockoutLoss, 0))
const totalSpoilageLoss = computed(() => history.value.reduce((s, h) => s + (h.spoilageLoss || 0), 0))

const grade = computed(() => {
  const profit = totalProfit.value
  if (profit >= 80000) return 'A'
  if (profit >= 50000) return 'B'
  if (profit >= 20000) return 'C'
  return 'D'
})
const gradeClass = computed(() => `grade-${grade.value.toLowerCase()}`)

// 随机决定今天是否有事件（约40%概率）
function rollEvent() {
  if (Math.random() < 0.4) {
    const idx = Math.floor(Math.random() * eventPool.length)
    todayEvent.value = eventPool[idx]
  } else {
    todayEvent.value = null
  }
}

function startSimulation() {
  started.value = true
  funds.value = INITIAL_FUNDS - totalForecast.value * UNIT_COST
  currentStock.value = totalForecast.value
  currentWeek.value = 1
  history.value = []
  replenishAmount.value = 0
  currentPriceVal.value = BASE_PRICE
  useEmergencySupply.value = false
  pendingReplenish.value = 0
  rollEvent()

  nextTick(() => {
    // 给 DOM 更多时间渲染
    setTimeout(() => {
      initCharts()
      updateCharts()
    }, 100)
  })
}

function initCharts() {
  // 确保先销毁旧实例
  if (mainChart) {
    mainChart.dispose()
    mainChart = null
  }

  // 重新初始化
  if (mainChartRef.value) {
    mainChart = echarts.init(mainChartRef.value)
  }
}

function updateCharts() {
  if (!mainChart) return

  // 构建完整的周数据：历史参考 + 模拟周
  const weeks = [
    '历史W7', '历史W8',  // 历史参考数据
    '初始',
    ...history.value.map(h => `第${h.week}周`)
  ]
  const stockData = [
    null, null,  // 历史周没有库存数据
    totalForecast.value,
    ...history.value.map(h => h.endStock)
  ]
  const demandData = [
    ...historyWeeks.map(h => h.demand),
    null,  // 初始时刻没有需求
    ...history.value.map(h => h.demand)
  ]
  const salesData = [
    ...historyWeeks.map(h => h.demand),  // 历史周假设销量=需求
    null,
    ...history.value.map(h => h.sales)
  ]
  const priceData = [
    100, 100,  // 历史周价格
    100,  // 初始价格
    ...history.value.map(h => h.price)
  ]

  mainChart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['库存', '需求', '销量', '价格'], bottom: 0 },
    grid: { left: 60, right: 60, top: 30, bottom: 50, containLabel: true },
    xAxis: { type: 'category', data: weeks },
    yAxis: [
      { type: 'value', name: '数量', position: 'left', min: 0, max: 5000, interval: 1000 },
      { type: 'value', name: '价格', position: 'right', min: 50, max: 150, interval: 20 }
    ],
    series: [
      { name: '库存', type: 'line', data: stockData, smooth: true, lineStyle: { width: 3 }, itemStyle: { color: '#409eff' }, areaStyle: { color: 'rgba(64,158,255,0.1)' } },
      { name: '需求', type: 'bar', data: demandData, itemStyle: { color: '#e6a23c' } },
      { name: '销量', type: 'bar', data: salesData, itemStyle: { color: '#67c23a' } },
      { name: '价格', type: 'line', yAxisIndex: 1, data: priceData, smooth: true, lineStyle: { width: 2, type: 'dashed' }, itemStyle: { color: '#f56c6c' }, symbol: 'diamond', symbolSize: 8 }
    ]
  })
}

function confirmWeek() {
  // 1. 上周订单到货（本周期初入库）
  const arrivedStock = pendingReplenish.value
  currentStock.value += arrivedStock

  // 2. 下单本周订单（下周到货），扣除成本
  const unitCostThisWeek = UNIT_COST + (useEmergencySupply.value ? EMERGENCY_FEE : 0)
  const replenishCost = replenishAmount.value * unitCostThisWeek
  funds.value -= replenishCost

  // 3. 随机生成实际需求（预估±15%）
  const actualDemand = Math.round(expectedDemand.value * (0.85 + Math.random() * 0.3))

  // 销售（使用当前定价）
  const sales = Math.min(currentStock.value, actualDemand)
  const revenue = sales * currentPriceVal.value
  funds.value += revenue
  currentStock.value -= sales

  // 缺货数量（用于评分，不影响资金）
  const stockout = Math.max(0, actualDemand - sales)
  // 缺货损失 = 机会成本（本来能赚的利润没赚到），仅用于评分统计
  const stockoutLoss = stockout * (currentPriceVal.value - UNIT_COST)

  // 库存损耗（超过基准需求的部分会过期）
  const excessStock = Math.max(0, currentStock.value - baseDemand)
  const spoilage = Math.round(excessStock * SPOILAGE_RATE)
  const spoilageLoss = spoilage * UNIT_COST  // 过期商品按成本价计算损失（真实损失）
  currentStock.value -= spoilage

  // 仓储成本（期末库存 × 每件仓储费）
  const holdingCost = currentStock.value * HOLDING_COST

  // 本周利润 = 销售收入 - 采购成本 - 仓储成本 - 过期损失
  // 注：缺货损失是机会成本，不影响实际利润，但会影响评分
  const weekProfit = revenue - replenishCost - holdingCost - spoilageLoss
  // 资金变动：只扣真实支出（仓储成本 + 过期损失），缺货不扣钱
  funds.value -= holdingCost + spoilageLoss

  // 状态
  let status = '正常'
  let statusType = 'success'
  if (stockout > 0) {
    status = '缺货'
    statusType = 'danger'
  } else if (spoilage > 0) {
    status = `过期${spoilage}件`
    statusType = 'warning'
  }

  history.value.push({
    week: currentWeek.value,
    event: todayEvent.value ? todayEvent.value.text : '市场平稳',
    demand: actualDemand,
    arrived: arrivedStock,      // 本周到货（上周订单）
    ordered: replenishAmount.value,  // 本周下单（下周到货）
    sales,
    spoilage,
    price: currentPriceVal.value,
    endStock: currentStock.value,
    profit: weekProfit,
    holdingCost,
    stockoutLoss,
    spoilageLoss,
    status,
    statusType
  })

  // 保存本周订单，下周到货
  pendingReplenish.value = replenishAmount.value

  if (currentWeek.value < TOTAL_WEEKS) {
    currentWeek.value++
    replenishAmount.value = 0
    // 价格策略保持不变，由学生主动调整
    useEmergencySupply.value = false
    rollEvent()  // 下一周重新抽事件
  } else {
    currentWeek.value = TOTAL_WEEKS + 1  // 结束
  }

  updateCharts()
}

function resetAll() {
  started.value = false
  productData.value.forEach(p => { p.forecast = null })
  currentStock.value = 0
  currentWeek.value = 1
  history.value = []
  replenishAmount.value = 0
  pendingReplenish.value = 0
  funds.value = INITIAL_FUNDS
  todayEvent.value = null
  currentPriceVal.value = BASE_PRICE
  useEmergencySupply.value = false
  if (mainChart) mainChart.dispose()
  mainChart = null
}
</script>

<style scoped>
.sandbox-page { padding: 16px; }

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.card-header .formula {
  font-size: 12px;
  color: #909399;
}

.table-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}
.footer-info { display: flex; flex-direction: column; gap: 4px; }
.table-footer strong { color: #409eff; font-size: 18px; }
.cost-info { font-size: 13px; color: #606266; }
.cost-info strong { font-size: 14px; }
.over-budget { color: #f56c6c !important; }
.budget-hint { color: #909399; font-size: 12px; }

.sandbox-layout {
  display: flex;
  gap: 16px;
  height: calc(100vh - 100px);
  align-items: stretch;
}

.chart-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.chart-card { flex: 0 0 auto; }
.main-chart { flex: 1; min-height: 300px; }
.chart-container { width: 100%; height: 100%; min-height: 280px; }

/* 经营概况和经营日志并列 - 固定高度 */
.bottom-row {
  display: flex;
  gap: 16px;
  height: 220px;  /* 固定高度 */
}
.bottom-row .summary-card,
.bottom-row .history-card {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.bottom-row :deep(.el-card__body) {
  flex: 1;
  padding: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.history-list {
  flex: 1;
  overflow-y: auto;
}
.summary-content { padding: 8px 0; }
.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}
.summary-item {
  text-align: center;
  padding: 8px 4px;
  background: #f5f7fa;
  border-radius: 6px;
}
.summary-label {
  font-size: 11px;
  color: #909399;
  margin-bottom: 4px;
}
.summary-value {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}
.summary-value.profit-positive { color: #67c23a; }
.summary-value.profit-negative { color: #f56c6c; }
.summary-value.cost { color: #e6a23c; }

.control-area {
  width: 400px;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.control-card {
  flex: 1;
  overflow-y: auto;
}

/* 左侧经营日志样式 */
.bottom-row .history-card :deep(.el-card__body) {
  padding: 12px;
  overflow-y: auto;
  flex: 1;
}

/* 新闻广播样式 */
.news-broadcast {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 16px;
  background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
  border: 1px solid #ffb74d;
  border-radius: 8px;
  margin-bottom: 16px;
  animation: pulse 2s infinite;
}
.news-broadcast.no-event {
  background: linear-gradient(135deg, #f5f7fa 0%, #e8eaed 100%);
  border-color: #dcdfe6;
  animation: none;
}
.news-broadcast.no-event .broadcast-label { color: #909399; }
.news-broadcast.no-event .broadcast-text { color: #606266; }
@keyframes pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(255, 152, 0, 0.4); }
  50% { box-shadow: 0 0 0 8px rgba(255, 152, 0, 0); }
}
.broadcast-icon { font-size: 24px; }
.broadcast-content { flex: 1; }
.broadcast-label { font-size: 12px; color: #e65100; font-weight: 600; margin-bottom: 4px; }
.broadcast-text { font-size: 13px; color: #bf360c; line-height: 1.4; }

.control-card { flex-shrink: 0; }

.day-panel { padding: 8px 0; }

/* 章节标题 */
.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 2px solid #409eff;
}

/* 本周状态网格 */
.status-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}
.status-item {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 12px;
  text-align: center;
}
.status-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}
.status-value {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}
.highlight-green { color: #67c23a; }
.highlight-orange { color: #e6a23c; }
.highlight-blue { color: #409eff; }
.highlight-red { color: #f56c6c; }

/* 预测参考区域 */
.forecast-hint {
  background: #f0f9eb;
  border: 1px solid #c2e7b0;
  border-radius: 6px;
  padding: 10px 12px;
  margin-bottom: 12px;
  font-size: 13px;
}
.hint-title { font-weight: 600; color: #67c23a; margin-bottom: 6px; }
.hint-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  color: #606266;
  font-size: 12px;
}
.hint-result { color: #409eff; font-weight: 500; }
.hint-data { display: flex; gap: 16px; color: #606266; margin-bottom: 4px; }
.hint-formula { color: #409eff; font-weight: 500; }

/* 决策区块 */
.decision-box {
  background: #fafafa;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 14px;
  margin-bottom: 14px;
}
.decision-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}
.decision-title {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
}
.current-price {
  font-size: 16px;
  font-weight: 700;
  color: #f56c6c;
}
.price-effect {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 10px;
}
.decision-controls {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.supply-info {
  font-size: 12px;
  color: #909399;
  margin-bottom: 10px;
}
.supply-warning {
  color: #f56c6c;
  font-weight: 500;
}
.order-cost {
  font-size: 13px;
  color: #606266;
  margin-top: 8px;
  text-align: right;
}

/* 定价调整 */
.pricing-box {
  background: #fef0f0;
  border: 1px solid #fde2e2;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 12px;
}
.pricing-header { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
.pricing-title { font-size: 13px; color: #606266; }
.pricing-value { font-size: 20px; font-weight: 700; color: #f56c6c; }
.pricing-effect { font-size: 12px; padding: 2px 8px; border-radius: 10px; }
.effect-up { background: #fef0f0; color: #f56c6c; }
.effect-down { background: #f0f9eb; color: #67c23a; }
.effect-normal { background: #f4f4f5; color: #909399; }
.pricing-controls { display: flex; gap: 8px; margin-bottom: 8px; }
.pricing-hint { font-size: 11px; color: #909399; }

.stats-row {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}
.stat-item {
  flex: 1;
  background: #f5f7fa;
  border-radius: 8px;
  padding: 12px;
  text-align: center;
}
.stat-label { font-size: 12px; color: #909399; margin-bottom: 4px; }
.stat-value { font-size: 18px; font-weight: 600; color: #303133; }
.stat-value.limited { color: #f56c6c; }
.stat-value.funds { color: #67c23a; font-size: 14px; }

.action-box {
  background: #ecf5ff;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
}
.action-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.action-title { font-size: 14px; font-weight: 500; }
.supply-hint { font-size: 12px; color: #909399; margin-bottom: 12px; display: flex; gap: 8px; flex-wrap: wrap; }
.pending-hint { color: #67c23a; font-weight: 500; }

.confirm-btn { width: 100%; }

.result-panel { text-align: center; padding: 20px 0; }
.result-grade {
  font-size: 48px;
  font-weight: 700;
  margin-bottom: 16px;
}
.result-profit { font-size: 18px; margin-bottom: 12px; }
.result-profit strong { font-size: 24px; color: #67c23a; }
.result-profit .negative { color: #f56c6c; }
.grade-a { color: #67c23a; }
.grade-b { color: #409eff; }
.grade-c { color: #e6a23c; }
.grade-d { color: #f56c6c; }

.result-stats {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-bottom: 12px;
  color: #606266;
}
.grade-hint { font-size: 12px; color: #909399; margin-bottom: 16px; }

.history-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  border-bottom: 1px solid #ebeef5;
  font-size: 12px;
}
.h-day { font-weight: 600; color: #409eff; width: 48px; flex-shrink: 0; }
.h-event { flex: 1; color: #606266; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.h-data { color: #909399; font-size: 11px; flex-shrink: 0; }
.h-profit { font-size: 12px; font-weight: 500; color: #67c23a; min-width: 60px; text-align: right; flex-shrink: 0; }
.h-profit.negative { color: #f56c6c; }
</style>
