<template>
  <div class="sandbox-container">
    <!-- 开始界面 -->
    <div v-if="!gameStarted" class="start-screen">
      <div class="start-card">
        <h1>需求波动决策沙盘</h1>
        <p class="subtitle">12周经营挑战</p>

        <!-- 历史趋势图 -->
        <div class="chart-section">
          <div class="section-title">历史销量数据</div>
          <div ref="startChartRef" class="start-chart"></div>
        </div>

        <!-- 三栏信息 -->
        <div class="info-cards">
          <div class="info-card">
            <div class="info-title">你的角色</div>
            <p>「绿鲜源」供应链专员</p>
            <p>负责礼盒产品备货决策</p>
          </div>
          <div class="info-card">
            <div class="info-title">预测公式</div>
            <p><code>上周×0.6 + 上上周×0.4</code></p>
            <p>安全系数 1.05~1.15</p>
          </div>
          <div class="info-card">
            <div class="info-title">胜负规则</div>
            <p>备多积压亏损，备少缺货扣分</p>
            <p>声誉≤40 游戏结束</p>
          </div>
        </div>

        <el-button type="primary" size="large" @click="startGame">
          开始挑战
        </el-button>
      </div>
    </div>

    <!-- 游戏主界面 -->
    <div v-else class="game-screen">
      <!-- 顶部状态 -->
      <div class="top-bar">
        <div class="week-info">
          <span class="week-label">第 {{ currentWeek }} 周</span>
          <span class="week-progress">/ 12</span>
        </div>
        <div class="stats">
          <div class="stat">
            <span class="stat-label">库存</span>
            <span class="stat-value">{{ currentStock }}</span>
          </div>
          <div class="stat">
            <span class="stat-label">资金</span>
            <span class="stat-value">¥{{ funds.toLocaleString() }}</span>
          </div>
          <div class="stat">
            <span class="stat-label">声誉</span>
            <span class="stat-value" :class="reputationColor">{{ reputation }}</span>
          </div>
          <div class="stat">
            <span class="stat-label">累计利润</span>
            <span class="stat-value" :class="totalProfit >= 0 ? 'positive' : 'negative'">
              ¥{{ totalProfit.toLocaleString() }}
            </span>
          </div>
        </div>
      </div>

      <!-- Game Over (声誉过低) -->
      <div v-if="isGameOver" class="end-screen">
        <div class="end-card game-over">
          <div class="grade grade-d">GAME OVER</div>
          <div class="end-title">{{ gameOverReason }}</div>
          <div class="end-profit">
            累计利润：<strong>¥{{ totalProfit.toLocaleString() }}</strong>
          </div>
          <div class="end-stats">
            <div class="end-stat">
              <span class="label">坚持周数</span>
              <span class="value">{{ currentWeek }} 周</span>
            </div>
            <div class="end-stat">
              <span class="label">最终声誉</span>
              <span class="value">{{ reputation }} 分</span>
            </div>
          </div>
          <el-button type="primary" @click="resetGame">重新开始</el-button>
        </div>
      </div>

      <!-- 正常游戏结束 -->
      <div v-else-if="gameEnded" class="end-screen">
        <div class="end-card">
          <div class="grade" :class="'grade-' + finalGrade.toLowerCase()">{{ finalGrade }}</div>
          <div class="end-title">挑战完成</div>
          <div class="end-profit">
            累计利润：<strong>¥{{ totalProfit.toLocaleString() }}</strong>
          </div>
          <div class="end-stats">
            <div class="end-stat">
              <span class="label">总销量</span>
              <span class="value">{{ totalSales }} 件</span>
            </div>
            <div class="end-stat">
              <span class="label">缺货次数</span>
              <span class="value">{{ stockoutCount }} 次</span>
            </div>
            <div class="end-stat">
              <span class="label">积压次数</span>
              <span class="value">{{ excessCount }} 次</span>
            </div>
          </div>
          <div class="grade-hint">
            A: 利润≥6万 | B: ≥4万 | C: ≥2万 | D: &lt;2万
          </div>
          <el-button type="primary" @click="resetGame">再来一次</el-button>
        </div>
      </div>

      <!-- 主游戏区域 -->
      <div v-else class="main-area">
        <!-- 左侧：市场信息 -->
        <div class="market-panel">
          <div class="panel-header">历史销量趋势</div>

          <!-- 销量图表 -->
          <div class="chart-container">
            <div ref="chartRef" class="sales-chart"></div>
          </div>

          <!-- 市场事件 -->
          <div class="panel-header" style="margin-top: 16px;">本周市场情报</div>
          <div class="event-box" :class="currentEvent ? 'has-event' : ''">
            <div v-if="currentEvent" class="event-content">
              <span class="event-icon">{{ currentEvent.icon }}</span>
              <div class="event-info">
                <span class="event-text">{{ currentEvent.text }}</span>
                <span class="event-hint">{{ currentEvent.hint }}</span>
              </div>
            </div>
            <div v-else class="event-content no-event">
              <span class="event-icon">-</span>
              <span class="event-text">本周市场平稳，无特殊情况</span>
            </div>
          </div>

          <!-- 经营记录 -->
          <div class="history-box" v-if="history.length">
            <div class="panel-header">经营记录</div>
            <div class="history-list">
              <div v-for="h in history" :key="h.week" class="history-item">
                <span class="h-week">W{{ h.week + 7 }}</span>
                <span class="h-demand">需{{ h.demand }}</span>
                <span class="h-stock">备{{ h.prepared }}</span>
                <span class="h-result" :class="h.status">{{ h.statusText }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧：决策区 -->
        <div class="decision-panel">
          <!-- 策略卡选择 -->
          <div class="strategy-section">
            <div class="panel-header">策略卡（每周限用1张）</div>
            <div class="card-list">
              <div
                v-for="card in strategyCards"
                :key="card.id"
                class="strategy-card"
                :class="{ selected: selectedCard?.id === card.id, disabled: card.uses <= 0 }"
                @click="selectCard(card)"
              >
                <div class="card-name">{{ card.name }}</div>
                <div class="card-desc">{{ card.desc }}</div>
                <div class="card-footer">
                  <span class="card-uses">{{ card.uses }}/{{ card.maxUses }}</span>
                  <span class="card-rep" :class="card.rep >= 0 ? 'positive' : 'negative'">
                    声誉{{ card.rep >= 0 ? '+' : '' }}{{ card.rep }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div class="panel-header">备货决策</div>

          <div class="current-status">
            <div class="status-row">
              <span>当前库存</span>
              <strong>{{ currentStock }} 件</strong>
            </div>
          </div>

          <div class="order-section">
            <div class="order-label">本周采购量</div>
            <div class="order-input">
              <el-input-number
                v-model="orderAmount"
                :min="0"
                :max="maxOrder"
                :step="100"
                size="large"
              />
              <span class="order-hint">
                上限 {{ maxOrder }} 件（{{ orderLimit.reason }}）
                <template v-if="selectedCard?.id === 'restock'">
                  · 已启用紧急调货
                </template>
              </span>
            </div>
            <div class="order-cost" :class="{ markup: selectedCard?.id === 'restock' && orderAmount > SUPPLY_LIMIT }">
              采购成本：¥{{ calculateOrderCost(orderAmount).toLocaleString() }}
              <span v-if="selectedCard?.id === 'restock' && orderAmount > SUPPLY_LIMIT" class="cost-hint">
                （超额{{ orderAmount - SUPPLY_LIMIT }}件+50%）
              </span>
            </div>
          </div>

          <el-button
            type="primary"
            size="large"
            class="confirm-btn"
            @click="confirmWeek"
          >
            确认，进入下周
          </el-button>
        </div>
      </div>

      <!-- 周结算弹窗 -->
      <el-dialog v-model="showResult" title="本周结算" width="400" :close-on-click-modal="false">
        <div class="result-content">
          <div class="result-row">
            <span>实际需求</span>
            <strong>{{ weekResult.demand }} 件</strong>
          </div>
          <div class="result-row">
            <span>可售库存</span>
            <strong>{{ weekResult.available }} 件</strong>
          </div>
          <div class="result-row">
            <span>实际销售</span>
            <strong>{{ weekResult.sales }} 件</strong>
          </div>
          <div class="result-row" v-if="weekResult.stockout > 0">
            <span>缺货数量</span>
            <strong class="negative">{{ weekResult.stockout }} 件</strong>
          </div>
          <div class="result-row" v-if="weekResult.excess > 0">
            <span>库存积压</span>
            <strong class="warning">{{ weekResult.excess }} 件</strong>
          </div>
          <div class="result-row" v-if="weekResult.spoilage > 0">
            <span>库存腐损</span>
            <strong class="warning">-{{ weekResult.spoilage }} 件</strong>
          </div>
          <div class="result-divider"></div>
          <div class="result-row">
            <span>销售收入</span>
            <strong>¥{{ weekResult.revenue?.toLocaleString() }}</strong>
          </div>
          <div class="result-row">
            <span>采购成本</span>
            <strong>-¥{{ weekResult.cost?.toLocaleString() }}</strong>
          </div>
          <div class="result-row">
            <span>声誉变化</span>
            <strong :class="weekResult.reputationChange >= 0 ? 'positive' : 'negative'">
              {{ weekResult.reputationChange >= 0 ? '+' : '' }}{{ weekResult.reputationChange }}
            </strong>
          </div>
          <div class="result-divider"></div>
          <div class="result-row profit">
            <span>本周利润</span>
            <strong :class="weekResult.profit >= 0 ? 'positive' : 'negative'">
              {{ weekResult.profit >= 0 ? '+' : '' }}¥{{ weekResult.profit?.toLocaleString() }}
            </strong>
          </div>
        </div>
        <template #footer>
          <el-button type="primary" @click="nextWeek">
            {{ currentWeek < 12 ? '继续' : '查看结果' }}
          </el-button>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'

// 常量
const UNIT_COST = 60
const BASE_SELL_PRICE = 100
const SPOILAGE_RATE = 0.08 // 8%腐损率
const INITIAL_FUNDS = 100000 // 初始现金（不含库存）
const INITIAL_STOCK = 2400   // 初始库存（视为已有资产）
const SUPPLY_LIMIT = 2000

// 事件库 - 分为需求侧和供给侧
const demandEvents = [
  { text: '春节临近，礼盒需求上涨', icon: '🎁', hint: '需求预计上涨', multiplier: 1.6 },
  { text: '网红推荐，订单暴增', icon: '🔥', hint: '需求大幅上涨', multiplier: 1.8 },
  { text: '竞品促销，客户流失', icon: '📉', hint: '需求可能下降', multiplier: 0.75 },
  { text: '节后淡季，购买意愿低', icon: '😴', hint: '需求明显下降', multiplier: 0.6 },
  { text: '周末效应，销量上升', icon: '📈', hint: '需求小幅上涨', multiplier: 1.3 },
  { text: '电商大促，流量激增', icon: '🛒', hint: '需求大幅上涨', multiplier: 1.7 },
  { text: '负面舆情，销量受挫', icon: '⚠️', hint: '需求可能下降', multiplier: 0.7 },
]

const supplyEvents = [
  { text: '天气恶劣，物流受阻', icon: '🌧️', hint: '产能受限', supplyMultiplier: 0.5 },
  { text: '原料紧张，供应商涨价', icon: '💰', hint: '采购成本上涨', costMultiplier: 1.3 },
]

const allEvents = [...demandEvents, ...supplyEvents]

// 策略卡定义
const STRATEGY_CARDS = [
  { id: 'restock', name: '紧急调货', desc: '产能翻倍，超额部分+50%', rep: -5, maxUses: 2 },
  { id: 'price_up', name: '提价抑流', desc: '售价+20%', rep: -8, maxUses: 2 },
  { id: 'promo', name: '降价促销', desc: '售价-15%, 销量+20%', rep: 3, maxUses: 3 },
]

// 游戏状态
const gameStarted = ref(false)
const gameEnded = ref(false)
const isGameOver = ref(false)
const gameOverReason = ref('')
const currentWeek = ref(1)
const currentStock = ref(0)
const funds = ref(INITIAL_FUNDS)
const reputation = ref(100)
const history = ref([])
const orderAmount = ref(0)
const showResult = ref(false)
const weekResult = ref({})
const currentEvent = ref(null)

// 策略卡状态
const strategyCards = ref([])
const selectedCard = ref(null)

// 图表相关
const chartRef = ref(null)
const startChartRef = ref(null)
let chartInstance = null
let startChartInstance = null

// 历史数据（销量、库存、现金）- 虚拟历史经营数据
// week: 负数表示历史周，0表示游戏开始前，正数表示游戏周
const historicalData = ref([
  { week: -6, demand: 1850, stock: 2800, funds: 85000 },
  { week: -5, demand: 2100, stock: 2600, funds: 88000 },
  { week: -4, demand: 1920, stock: 2900, funds: 92000 },
  { week: -3, demand: 2350, stock: 2500, funds: 89000 },
  { week: -2, demand: 2080, stock: 2700, funds: 95000 },
  { week: -1, demand: 2165, stock: 2550, funds: 97000 },
  { week: 0, demand: 2275, stock: INITIAL_STOCK, funds: INITIAL_FUNDS },  // 游戏开始前
])

// 历史需求数据
const demandHistory = ref([2165, 2275]) // 第7、8周

// 计算属性
const prevDemand1 = computed(() => demandHistory.value[demandHistory.value.length - 1])
const prevDemand2 = computed(() => demandHistory.value[demandHistory.value.length - 2])
const forecastDemand = computed(() => Math.round(prevDemand1.value * 0.6 + prevDemand2.value * 0.4))

// 当前产能上限（考虑紧急调货和供给侧事件）
const currentSupplyLimit = computed(() => {
  let limit = SUPPLY_LIMIT
  // 紧急调货可突破
  if (selectedCard.value?.id === 'restock') {
    limit *= 2
  }
  // 供给侧事件影响产能
  if (currentEvent.value?.supplyMultiplier) {
    limit = Math.round(limit * currentEvent.value.supplyMultiplier)
  }
  return limit
})

// 基础采购单价（只考虑供给侧事件）
const baseUnitCost = computed(() => {
  let cost = UNIT_COST
  // 供给侧事件影响成本
  if (currentEvent.value?.costMultiplier) {
    cost = Math.round(cost * currentEvent.value.costMultiplier)
  }
  return cost
})

// 紧急调货加价率（超出常规产能部分的加价）
const EMERGENCY_MARKUP = 1.5

// 计算采购总成本（紧急调货时分段计价）
function calculateOrderCost(amount) {
  const base = baseUnitCost.value
  if (selectedCard.value?.id === 'restock' && amount > SUPPLY_LIMIT) {
    // 常规产能内原价，超出部分加价50%
    const normalPart = SUPPLY_LIMIT * base
    const emergencyPart = (amount - SUPPLY_LIMIT) * Math.round(base * EMERGENCY_MARKUP)
    return normalPart + emergencyPart
  }
  return amount * base
}

// 当前采购单价（用于显示，紧急调货时显示混合价格）
const currentUnitCost = computed(() => {
  return baseUnitCost.value
})

// 采购上限及限制原因
const orderLimit = computed(() => {
  const byFunds = Math.floor(funds.value / currentUnitCost.value)
  const byCapacity = currentSupplyLimit.value

  if (byFunds <= byCapacity) {
    return { max: byFunds, reason: '资金限制' }
  } else {
    return { max: byCapacity, reason: '产能限制' }
  }
})

const maxOrder = computed(() => orderLimit.value.max)
const expectedDemand = computed(() => {
  let base = forecastDemand.value
  if (currentEvent.value) {
    base = Math.round(base * currentEvent.value.multiplier)
  }
  // 促销卡增加20%需求
  if (selectedCard.value?.id === 'promo') {
    base = Math.round(base * 1.2)
  }
  return base
})

const stockGap = computed(() => currentStock.value - expectedDemand.value)

// 声誉颜色
const reputationColor = computed(() => {
  if (reputation.value > 60) return 'positive'
  if (reputation.value > 40) return 'warning'
  return 'negative'
})

const totalProfit = computed(() => history.value.reduce((sum, h) => sum + h.profit, 0))
const totalSales = computed(() => history.value.reduce((sum, h) => sum + h.sales, 0))
const stockoutCount = computed(() => history.value.filter(h => h.stockout > 0).length)
const excessCount = computed(() => history.value.filter(h => h.excess > 50).length)

const finalGrade = computed(() => {
  const profit = totalProfit.value
  if (profit >= 60000) return 'A'
  if (profit >= 40000) return 'B'
  if (profit >= 20000) return 'C'
  return 'D'
})

// 方法
function startGame() {
  gameStarted.value = true
  gameEnded.value = false
  isGameOver.value = false
  gameOverReason.value = ''
  currentWeek.value = 1
  currentStock.value = INITIAL_STOCK
  funds.value = INITIAL_FUNDS
  reputation.value = 100
  history.value = []
  demandHistory.value = [2165, 2275]
  orderAmount.value = 0

  // 重置历史数据
  historicalData.value = [
    { week: -6, demand: 1850, stock: 2800, funds: 85000 },
    { week: -5, demand: 2100, stock: 2600, funds: 88000 },
    { week: -4, demand: 1920, stock: 2900, funds: 92000 },
    { week: -3, demand: 2350, stock: 2500, funds: 89000 },
    { week: -2, demand: 2080, stock: 2700, funds: 95000 },
    { week: -1, demand: 2165, stock: 2550, funds: 97000 },
    { week: 0, demand: 2275, stock: INITIAL_STOCK, funds: INITIAL_FUNDS },
  ]

  // 重置策略卡
  strategyCards.value = STRATEGY_CARDS.map(c => ({ ...c, uses: c.maxUses }))
  selectedCard.value = null
  rollEvent()

  // 初始化图表
  nextTick(() => {
    initChart()
  })
}

function rollEvent() {
  // 60%概率有事件
  if (Math.random() < 0.6) {
    currentEvent.value = allEvents[Math.floor(Math.random() * allEvents.length)]
  } else {
    currentEvent.value = null
  }
}

// 选择/取消策略卡
function selectCard(card) {
  if (card.uses <= 0) return
  if (selectedCard.value?.id === card.id) {
    selectedCard.value = null
  } else {
    selectedCard.value = card
  }
}

function confirmWeek() {
  // 应用策略卡效果
  let sellPrice = BASE_SELL_PRICE
  let demandBonus = 1.0
  let reputationChange = 0

  if (selectedCard.value) {
    const card = selectedCard.value
    reputationChange += card.rep

    switch (card.id) {
      case 'restock':
        // 紧急调货：成本翻倍（已在 currentUnitCost 中处理）
        break
      case 'price_up':
        // 提价抑流：售价+20%
        sellPrice = Math.round(BASE_SELL_PRICE * 1.2)
        break
      case 'promo':
        // 降价促销：售价-15%，需求+20%
        sellPrice = Math.round(BASE_SELL_PRICE * 0.85)
        demandBonus = 1.2
        break
    }

    // 扣减策略卡使用次数
    const usedCard = strategyCards.value.find(c => c.id === card.id)
    if (usedCard) usedCard.uses--
  }

  // 采购（使用分段计价）
  const orderCost = calculateOrderCost(orderAmount.value)
  funds.value -= orderCost
  const available = currentStock.value + orderAmount.value

  // 生成实际需求（随机因子收窄为0.9~1.15）
  const baseMultiplier = currentEvent.value?.multiplier || 1.0
  const randomFactor = 0.9 + Math.random() * 0.25
  const actualDemand = Math.round(forecastDemand.value * baseMultiplier * demandBonus * randomFactor)

  // 计算销售
  const sales = Math.min(available, actualDemand)
  const revenue = sales * sellPrice
  funds.value += revenue

  // 缺货和积压
  const stockout = Math.max(0, actualDemand - available)
  const excess = Math.max(0, available - actualDemand)

  // 声誉系统
  if (stockout > 0) {
    // 缺货扣分：min(10, 2 + 缺货量×0.002)
    const penalty = Math.min(10, 2 + stockout * 0.002)
    reputationChange -= penalty
  } else if (actualDemand > 0) {
    // 服务率>=95%且有需求时恢复2分
    const serviceRate = sales / actualDemand
    if (serviceRate >= 0.95) {
      reputationChange += 2
    }
  }
  reputation.value = Math.max(0, Math.min(100, Math.round(reputation.value + reputationChange)))

  // 腐损系统（替代仓储费）
  const remainingStock = available - sales
  const spoilage = Math.round(remainingStock * SPOILAGE_RATE)

  // 更新库存（扣除腐损）
  currentStock.value = remainingStock - spoilage

  // 计算利润（无仓储费）
  const profit = revenue - orderCost

  // 记录结果
  weekResult.value = {
    demand: actualDemand,
    available,
    sales,
    stockout,
    excess,
    revenue,
    cost: orderCost,
    spoilage,
    reputationChange: Math.round(reputationChange * 10) / 10,
    profit
  }

  // 记录历史
  let status = 'normal'
  let statusText = '正常'
  if (stockout > 0) {
    status = 'stockout'
    statusText = `缺${stockout}`
  } else if (excess > 50) {
    status = 'excess'
    statusText = `压${excess}`
  }

  history.value.push({
    week: currentWeek.value,
    demand: actualDemand,
    prepared: available,
    sales,
    stockout,
    excess,
    spoilage, // 记录腐损
    profit,
    status,
    statusText
  })

  // 更新需求历史
  demandHistory.value.push(actualDemand)

  // 更新图表数据（直接使用游戏周次）
  historicalData.value.push({
    week: currentWeek.value,
    demand: actualDemand,
    stock: currentStock.value,  // 周末库存
    funds: funds.value          // 周末资金
  })

  // 强制更新图表
  nextTick(() => {
    updateChart()
  })

  // 重置策略卡选择
  selectedCard.value = null

  showResult.value = true
}

function nextWeek() {
  showResult.value = false

  // 检查声誉是否过低
  if (reputation.value <= 40) {
    gameOver('声誉过低，挑战失败！')
    return
  }

  if (currentWeek.value >= 12) {
    gameEnded.value = true
    return
  }

  currentWeek.value++
  orderAmount.value = 0
  rollEvent()

  // 刷新图表
  nextTick(() => {
    updateChart()
  })
}

function gameOver(reason) {
  isGameOver.value = true
  gameEnded.value = true
  gameOverReason.value = reason
}

function resetGame() {
  gameStarted.value = false
  gameEnded.value = false
  isGameOver.value = false
}

// 初始化开始界面图表
function initStartChart() {
  if (!startChartRef.value) return

  if (startChartInstance) {
    startChartInstance.dispose()
  }

  startChartInstance = echarts.init(startChartRef.value)

  const initData = [
    { week: -6, demand: 1850 },
    { week: -5, demand: 2100 },
    { week: -4, demand: 1920 },
    { week: -3, demand: 2350 },
    { week: -2, demand: 2080 },
    { week: -1, demand: 2165 },
    { week: 0, demand: 2275 },
  ]

  const option = {
    grid: { top: 20, right: 20, bottom: 30, left: 45 },
    xAxis: {
      type: 'category',
      data: initData.map(d => `历史${d.week + 7}`),
      axisLine: { lineStyle: { color: '#ddd' } },
      axisLabel: { color: '#666', fontSize: 11 }
    },
    yAxis: {
      type: 'value',
      min: 1500,
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#f0f0f0' } },
      axisLabel: { color: '#666', fontSize: 11 }
    },
    series: [{
      type: 'line',
      data: initData.map(d => d.demand),
      smooth: true,
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: { color: '#1890ff', width: 2 },
      itemStyle: { color: '#1890ff' },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(24, 144, 255, 0.3)' },
          { offset: 1, color: 'rgba(24, 144, 255, 0.05)' }
        ])
      },
      label: { show: true, position: 'top', color: '#1890ff', fontSize: 11 }
    }],
    tooltip: { trigger: 'axis', formatter: '{b}<br/>销量: {c} 件' }
  }

  startChartInstance.setOption(option)
}

// 初始化游戏图表
function initChart() {
  if (!chartRef.value) return

  if (chartInstance) {
    chartInstance.dispose()
  }

  chartInstance = echarts.init(chartRef.value)
  updateChart()
}

// 更新图表（三轴：销量、库存、现金）
function updateChart() {
  if (!chartInstance) return

  const data = historicalData.value
  // 周次标签：负数/0显示"历史"，正数显示"第X周"
  const weeks = data.map(d => d.week <= 0 ? `历史${d.week + 7}` : `第${d.week}周`)
  const demands = data.map(d => d.demand)
  const stocks = data.map(d => d.stock)
  const fundsList = data.map(d => d.funds)

  const option = {
    grid: {
      top: 40,
      right: 60,
      bottom: 30,
      left: 50
    },
    legend: {
      data: ['销量', '库存', '现金'],
      top: 5,
      textStyle: { fontSize: 11 }
    },
    xAxis: {
      type: 'category',
      data: weeks,
      axisLine: { lineStyle: { color: '#ddd' } },
      axisLabel: { color: '#666', fontSize: 10 }
    },
    yAxis: [
      {
        type: 'value',
        name: '件',
        position: 'left',
        min: (value) => Math.floor(value.min * 0.8 / 100) * 100,
        axisLine: { show: false },
        splitLine: { lineStyle: { color: '#f0f0f0' } },
        axisLabel: { color: '#666', fontSize: 10 }
      },
      {
        type: 'value',
        name: '元',
        position: 'right',
        min: 0,
        axisLine: { show: false },
        splitLine: { show: false },
        axisLabel: {
          color: '#52c41a',
          fontSize: 10,
          formatter: (v) => v >= 10000 ? (v/10000) + 'w' : v
        }
      }
    ],
    series: [
      {
        name: '销量',
        type: 'line',
        data: demands,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { color: '#1890ff', width: 2 },
        itemStyle: { color: '#1890ff' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(24, 144, 255, 0.2)' },
            { offset: 1, color: 'rgba(24, 144, 255, 0.02)' }
          ])
        }
      },
      {
        name: '库存',
        type: 'line',
        data: stocks,
        smooth: true,
        symbol: 'diamond',
        symbolSize: 6,
        lineStyle: { color: '#faad14', width: 2 },
        itemStyle: { color: '#faad14' },
        connectNulls: true
      },
      {
        name: '现金',
        type: 'line',
        yAxisIndex: 1,
        data: fundsList,
        smooth: true,
        symbol: 'rect',
        symbolSize: 5,
        lineStyle: { color: '#52c41a', width: 2, type: 'dashed' },
        itemStyle: { color: '#52c41a' },
        connectNulls: true
      }
    ],
    tooltip: {
      trigger: 'axis',
      formatter: (params) => {
        let tip = params[0].axisValue + '<br/>'
        params.forEach(p => {
          if (p.value !== null) {
            const unit = p.seriesName === '现金' ? '元' : '件'
            const val = p.seriesName === '现金' ? '¥' + p.value.toLocaleString() : p.value
            tip += `${p.marker}${p.seriesName}: ${val}${p.seriesName !== '现金' ? unit : ''}<br/>`
          }
        })
        return tip
      }
    }
  }

  chartInstance.setOption(option)
}

// 页面加载时初始化开始界面图表
onMounted(() => {
  nextTick(() => {
    initStartChart()
  })
})

// 监听历史数据变化更新图表
watch(historicalData, () => {
  updateChart()
}, { deep: true })
</script>

<style scoped>
.sandbox-container {
  min-height: calc(100vh - 120px);
  background: #f0f2f5;
}

/* 开始界面 */
.start-screen {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 120px);
  padding: 20px;
}

.start-card {
  background: white;
  border-radius: 12px;
  padding: 40px;
  max-width: 720px;
  width: 100%;
  text-align: center;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
}

.chart-section {
  background: #fafafa;
  border-radius: 8px;
  padding: 16px 20px;
  margin-bottom: 20px;
}

.section-title {
  font-size: 13px;
  font-weight: 500;
  color: #666;
  margin-bottom: 8px;
  text-align: left;
}

.start-chart {
  width: 100%;
  height: 160px;
}

.info-cards {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
}

.info-card {
  flex: 1;
  background: #f8f9fa;
  border-radius: 8px;
  padding: 16px;
  text-align: left;
}

.info-card .info-title {
  font-size: 12px;
  font-weight: 600;
  color: #1890ff;
  margin-bottom: 8px;
}

.info-card p {
  margin: 0 0 4px 0;
  font-size: 13px;
  color: #444;
  line-height: 1.5;
}

.info-card p:last-child {
  margin-bottom: 0;
}

.info-card code {
  background: #e6f7ff;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
  color: #1890ff;
}

.start-card h1 {
  margin: 0 0 8px 0;
  font-size: 28px;
  color: #1a1a2e;
}

.subtitle {
  color: #666;
  margin-bottom: 24px;
}

.intro-text {
  text-align: left;
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  line-height: 1.8;
  color: #444;
}

.intro-text p {
  margin: 0 0 8px 0;
}

.intro-text p:last-child {
  margin-bottom: 0;
}

.tip-box {
  text-align: left;
  background: #e8f4fd;
  border: 1px solid #b3d7f5;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.tip-title {
  font-weight: 600;
  color: #1976d2;
  margin-bottom: 8px;
}

.tip-box p {
  margin: 4px 0;
  color: #444;
  font-size: 14px;
}

.tip-box code {
  background: #fff;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: monospace;
}

.initial-data {
  background: #f0f9eb;
  border: 1px solid #c2e7b0;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 24px;
}

.data-title {
  font-weight: 600;
  color: #67c23a;
  margin-bottom: 8px;
}

.data-row {
  display: flex;
  justify-content: space-around;
  color: #444;
}

.data-row strong {
  color: #1a1a2e;
}

/* 游戏界面 */
.game-screen {
  padding: 20px;
}

.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  padding: 16px 24px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}

.week-info {
  font-size: 20px;
  font-weight: 600;
}

.week-label {
  color: #1a1a2e;
}

.week-progress {
  color: #999;
}

.stats {
  display: flex;
  gap: 32px;
}

.stat {
  text-align: center;
}

.stat-label {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a2e;
}

.stat-value.positive { color: #52c41a; }
.stat-value.negative { color: #f5222d; }
.stat-value.warning { color: #faad14; }

/* 主区域 */
.main-area {
  display: flex;
  gap: 20px;
  height: calc(100vh - 200px);  /* 固定高度 */
}

.market-panel, .decision-panel {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}

.market-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;  /* 重要：允许 flex 子项收缩 */
}

.chart-container {
  background: #fafafa;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
}

.sales-chart {
  width: 100%;
  height: 220px;
}

.decision-panel {
  width: 420px;
}

.panel-header {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

/* 事件 */
.event-box {
  background: #f5f5f5;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
}

.event-box.has-event {
  background: #fff7e6;
  border: 1px solid #ffd591;
}

.event-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.event-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.event-icon {
  font-size: 24px;
}

.event-text {
  font-size: 15px;
  color: #1a1a2e;
}

.event-hint {
  font-size: 13px;
  color: #f5222d;
  font-weight: 500;
}

.no-event .event-text {
  color: #999;
}

/* 预测 */
.forecast-box {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
}

.forecast-title {
  font-size: 13px;
  color: #666;
  margin-bottom: 12px;
}

.forecast-row {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  font-size: 14px;
  color: #666;
}

.forecast-row strong {
  color: #1a1a2e;
}

.forecast-row.highlight {
  background: #e6f7ff;
  margin: 8px -12px -4px;
  padding: 10px 12px;
  border-radius: 6px;
  color: #1890ff;
}

.forecast-row.highlight strong {
  color: #1890ff;
  font-size: 16px;
}

.forecast-tip {
  margin-top: 12px;
  padding: 10px 12px;
  background: #fffbe6;
  border: 1px solid #ffe58f;
  border-radius: 6px;
  font-size: 12px;
  color: #ad6800;
}

/* 历史 */
.history-box {
  margin-top: 16px;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.history-title {
  font-size: 13px;
  color: #666;
  margin-bottom: 8px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
  overflow-y: auto;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  padding: 8px 12px;
  background: #fafafa;
  border-radius: 6px;
}

.h-week {
  font-weight: 600;
  color: #1890ff;
  width: 36px;
}

.h-demand, .h-stock {
  color: #666;
}

.h-result {
  margin-left: auto;
  font-weight: 500;
}

.h-result.normal { color: #52c41a; }
.h-result.stockout { color: #f5222d; }
.h-result.excess { color: #faad14; }

/* 策略卡 */
.strategy-section {
  margin-bottom: 20px;
}

.card-list {
  display: flex;
  gap: 8px;
}

.strategy-card {
  flex: 1;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  text-align: center;
  background: white;
}

.strategy-card:hover {
  border-color: #409eff;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,0.1);
}

.strategy-card.selected {
  border-color: #409eff;
  background: #ecf5ff;
}

.strategy-card.disabled {
  cursor: not-allowed;
  background: #f5f7fa;
  opacity: 0.5;
}

.card-name {
  font-weight: 600;
  font-size: 13px;
  color: #1a1a2e;
  margin-bottom: 4px;
}

.card-desc {
  font-size: 11px;
  color: #909399;
  margin-bottom: 8px;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
}

.card-uses {
  color: #666;
}

.card-rep.positive { color: #52c41a; }
.card-rep.negative { color: #f5222d; }

/* 采购成本高亮 */
.order-cost.markup {
  color: #faad14;
  font-weight: 500;
}

.cost-hint {
  font-size: 12px;
  color: #faad14;
}

/* 决策区 */
.current-status {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
}

.status-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 14px;
  color: #666;
}

.status-row strong {
  color: #1a1a2e;
}

.status-row strong.highlight {
  color: #1890ff;
}

.status-row strong.positive {
  color: #52c41a;
}

.status-row strong.negative {
  color: #f5222d;
}

.status-row.hint {
  font-size: 12px;
  color: #999;
  border-top: 1px dashed #e0e0e0;
  margin-top: 8px;
  padding-top: 8px;
}

.status-row.hint span {
  color: #999;
}

.order-section {
  margin-bottom: 20px;
}

.order-label {
  font-size: 14px;
  font-weight: 500;
  color: #1a1a2e;
  margin-bottom: 12px;
}

.order-input {
  margin-bottom: 8px;
}

.order-input :deep(.el-input-number) {
  width: 100%;
}

.order-hint {
  display: block;
  font-size: 12px;
  color: #999;
  margin-top: 6px;
}

.order-cost {
  font-size: 14px;
  color: #666;
  text-align: right;
}

.confirm-btn {
  width: 100%;
}

/* 结算弹窗 */
.result-content {
  padding: 10px 0;
}

.result-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  font-size: 14px;
  color: #666;
}

.result-row strong {
  color: #1a1a2e;
}

.result-row strong.positive { color: #52c41a; }
.result-row strong.negative { color: #f5222d; }
.result-row strong.warning { color: #faad14; }

.result-row.profit {
  font-size: 16px;
  font-weight: 500;
}

.result-divider {
  height: 1px;
  background: #f0f0f0;
  margin: 12px 0;
}

/* 结束界面 */
.end-screen {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.end-card {
  background: white;
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
  min-width: 360px;
}

.grade {
  font-size: 64px;
  font-weight: 700;
  margin-bottom: 12px;
}

.grade-a { color: #52c41a; }
.grade-b { color: #1890ff; }
.grade-c { color: #faad14; }
.grade-d { color: #f5222d; }

.end-title {
  font-size: 20px;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 8px;
}

.end-profit {
  font-size: 16px;
  color: #666;
  margin-bottom: 24px;
}

.end-profit strong {
  font-size: 24px;
  color: #1890ff;
}

.end-stats {
  display: flex;
  justify-content: center;
  gap: 32px;
  margin-bottom: 20px;
}

.end-stat {
  text-align: center;
}

.end-stat .label {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

.end-stat .value {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a2e;
}

.grade-hint {
  font-size: 12px;
  color: #999;
  margin-bottom: 20px;
}
</style>
