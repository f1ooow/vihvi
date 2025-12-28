<template>
  <div class="sandbox-page">
    <!-- 顶部信息栏 -->
    <div class="top-bar">
      <div class="title-section">
        <h1>农产品配送中心经营沙盘</h1>
        <p>扮演采购经理，用14天学会市场需求应对策略</p>
      </div>
      <div class="status-section">
        <div class="status-item">
          <span class="label">进度</span>
          <span class="value">{{ currentDay }} / 14 天</span>
        </div>
        <div class="status-item">
          <span class="label">累计得分</span>
          <span class="value" :class="scoreClass">{{ totalScore }}</span>
        </div>
        <div class="status-item">
          <span class="label">客户满意度</span>
          <span class="value" :class="satisfactionClass">{{ customerSatisfaction }}%</span>
        </div>
        <div class="status-item">
          <span class="label">资金余额</span>
          <span class="value">{{ formatMoney(cashBalance) }}</span>
        </div>
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="main-area">
      <!-- 开始界面 -->
      <div v-if="phase === 'start'" class="start-screen">
        <div class="start-card">
          <div class="store-icon">🥬</div>
          <h2>欢迎来到"鲜优达"农产品配送中心</h2>
          <p class="intro">
            你刚被任命为"鲜优达"的采购经理。<br>
            这家配送中心专门为周边50家超市和餐饮店供应新鲜蔬菜水果。<br>
            接下来14天，你将面对各种市场波动，做出采购和应对决策。
          </p>

          <div class="scenario-preview">
            <h4>你将会遇到</h4>
            <div class="preview-tags">
              <span class="tag tag-season">节假日采购高峰</span>
              <span class="tag tag-weather">恶劣天气影响</span>
              <span class="tag tag-supply">产地供应短缺</span>
              <span class="tag tag-competition">竞争对手促销</span>
              <span class="tag tag-demand">需求突然下降</span>
            </div>
          </div>

          <div class="learning-goals">
            <h4>学习目标</h4>
            <ul>
              <li>识别不同类型的市场需求波动</li>
              <li>为每种波动选择匹配的应对策略</li>
              <li>理解决策后果，权衡风险与收益</li>
            </ul>
          </div>

          <el-button type="primary" size="large" @click="startGame">
            开始经营
          </el-button>
        </div>
      </div>

      <!-- 每日决策界面 -->
      <div v-else-if="phase === 'decision'" class="decision-screen">
        <div class="decision-layout">
          <!-- 左侧：今日情境 -->
          <div class="situation-panel">
            <div class="panel-header">
              <span class="day-badge">第 {{ currentDay }} 天</span>
              <span class="date-text">{{ currentScenario.date }}</span>
            </div>

            <div class="event-card" :class="currentScenario.eventClass">
              <div class="event-type">{{ currentScenario.eventType }}</div>
              <h3 class="event-title">{{ currentScenario.title }}</h3>
              <p class="event-desc">{{ currentScenario.description }}</p>
            </div>

            <div class="data-section">
              <h4>当前状况</h4>
              <div class="data-cards">
                <div class="data-card">
                  <span class="data-label">今日预测需求</span>
                  <span class="data-value">{{ currentScenario.expectedDemand }} 箱</span>
                </div>
                <div class="data-card">
                  <span class="data-label">当前库存</span>
                  <span class="data-value" :class="inventoryStatusClass">{{ inventory }} 箱</span>
                </div>
                <div class="data-card">
                  <span class="data-label">明日到货</span>
                  <span class="data-value">{{ inTransit }} 箱</span>
                </div>
                <div class="data-card">
                  <span class="data-label">供应情况</span>
                  <span class="data-value" :class="currentScenario.supplyClass">
                    {{ currentScenario.supplyStatus }}
                  </span>
                </div>
              </div>
            </div>

            <div class="hint-box">
              <div class="hint-header">
                <el-icon><InfoFilled /></el-icon>
                <span>知识提示</span>
              </div>
              <p class="hint-text">{{ currentScenario.knowledgeHint }}</p>
            </div>
          </div>

          <!-- 右侧：策略选择 -->
          <div class="strategy-panel">
            <h3>选择应对策略</h3>
            <p class="strategy-prompt">针对今天的情况，你打算怎么做？</p>

            <div class="strategy-options">
              <div
                v-for="(strategy, index) in currentScenario.strategies"
                :key="index"
                class="strategy-option"
                :class="{
                  selected: selectedStrategy === index,
                  [strategy.riskClass]: true
                }"
                @click="selectedStrategy = index"
              >
                <div class="option-header">
                  <span class="option-name">{{ strategy.name }}</span>
                  <span class="option-tag" :class="strategy.tagClass">{{ strategy.tag }}</span>
                </div>
                <p class="option-desc">{{ strategy.description }}</p>
                <div class="option-preview">
                  <span class="preview-label">可能结果：</span>
                  <span class="preview-text">{{ strategy.preview }}</span>
                </div>
              </div>
            </div>

            <div class="decision-footer">
              <el-button
                type="primary"
                size="large"
                :disabled="selectedStrategy === null"
                @click="confirmDecision"
              >
                确认决策
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- 结果反馈界面 -->
      <div v-else-if="phase === 'result'" class="result-screen">
        <div class="result-card">
          <div class="result-header" :class="dayResult.resultClass">
            <span class="result-day">第 {{ currentDay }} 天结果</span>
            <span class="result-badge">{{ dayResult.resultText }}</span>
          </div>

          <div class="result-body">
            <!-- 你的决策 -->
            <div class="result-section">
              <h4>你的决策</h4>
              <div class="choice-display">
                {{ currentScenario.strategies[selectedStrategy].name }}
              </div>
            </div>

            <!-- 实际发生 -->
            <div class="result-section">
              <h4>实际发生了什么</h4>
              <p class="happened-text">{{ dayResult.narrative }}</p>
            </div>

            <!-- 数据变化 -->
            <div class="result-section">
              <h4>经营数据</h4>
              <div class="metrics-grid">
                <div class="metric-item">
                  <span class="metric-label">实际需求</span>
                  <span class="metric-value">{{ dayResult.actualDemand }} 箱</span>
                </div>
                <div class="metric-item">
                  <span class="metric-label">成功供货</span>
                  <span class="metric-value success">{{ dayResult.fulfilled }} 箱</span>
                </div>
                <div class="metric-item" v-if="dayResult.stockout > 0">
                  <span class="metric-label">缺货数量</span>
                  <span class="metric-value danger">{{ dayResult.stockout }} 箱</span>
                </div>
                <div class="metric-item" v-if="dayResult.waste > 0">
                  <span class="metric-label">损耗报废</span>
                  <span class="metric-value warning">{{ dayResult.waste }} 箱</span>
                </div>
                <div class="metric-item">
                  <span class="metric-label">剩余库存</span>
                  <span class="metric-value">{{ dayResult.newInventory }} 箱</span>
                </div>
                <div class="metric-item">
                  <span class="metric-label">今日得分</span>
                  <span class="metric-value" :class="dayResult.scoreClass">+{{ dayResult.score }}</span>
                </div>
              </div>
            </div>

            <!-- 策略点评 -->
            <div class="result-section">
              <h4>策略点评</h4>
              <div class="feedback-box" :class="dayResult.feedbackClass">
                {{ dayResult.feedback }}
              </div>
              <div v-if="dayResult.betterChoice" class="better-tip">
                <span class="tip-label">更好的做法：</span>
                <span class="tip-text">{{ dayResult.betterChoice }}</span>
              </div>
            </div>
          </div>

          <div class="result-footer">
            <el-button v-if="currentDay < 14" type="primary" size="large" @click="nextDay">
              进入第 {{ currentDay + 1 }} 天
            </el-button>
            <el-button v-else type="success" size="large" @click="showReport">
              查看经营报告
            </el-button>
          </div>
        </div>
      </div>

      <!-- 最终报告 -->
      <div v-else-if="phase === 'report'" class="report-screen">
        <div class="report-layout">
          <!-- 左侧：成绩和统计 -->
          <div class="report-left">
            <div class="report-panel grade-panel">
              <h3>经营成绩</h3>
              <div class="grade-display">
                <div class="grade-circle" :class="finalGrade.gradeClass">
                  <span class="grade-letter">{{ finalGrade.grade }}</span>
                </div>
                <div class="grade-info">
                  <div class="grade-score">{{ totalScore }} 分</div>
                  <p class="grade-comment">{{ finalGrade.comment }}</p>
                </div>
              </div>
            </div>

            <div class="report-panel stats-panel">
              <h3>经营数据</h3>
              <div class="stats-grid">
                <div class="stat-card">
                  <span class="stat-num">14</span>
                  <span class="stat-label">决策总数</span>
                </div>
                <div class="stat-card success">
                  <span class="stat-num">{{ goodDecisions }}</span>
                  <span class="stat-label">优秀决策</span>
                </div>
                <div class="stat-card danger">
                  <span class="stat-num">{{ badDecisions }}</span>
                  <span class="stat-label">失误决策</span>
                </div>
                <div class="stat-card">
                  <span class="stat-num">{{ totalStockout }}</span>
                  <span class="stat-label">累计缺货(箱)</span>
                </div>
                <div class="stat-card warning">
                  <span class="stat-num">{{ totalWaste }}</span>
                  <span class="stat-label">累计损耗(箱)</span>
                </div>
                <div class="stat-card">
                  <span class="stat-num">{{ customerSatisfaction }}%</span>
                  <span class="stat-label">最终满意度</span>
                </div>
              </div>
              <div class="final-cash">
                <span class="cash-label">最终资金余额</span>
                <span class="cash-value">{{ formatMoney(cashBalance) }}</span>
              </div>
            </div>
          </div>

          <!-- 右侧：学习总结和知识点 -->
          <div class="report-right">
            <div class="report-panel summary-panel">
              <h3>学习总结</h3>
              <ul class="summary-list">
                <li v-for="(item, i) in learningSummary" :key="i">{{ item }}</li>
              </ul>
            </div>

            <div class="report-panel knowledge-panel">
              <h3>知识点回顾</h3>
              <div class="knowledge-table">
                <div class="knowledge-row header">
                  <span class="kp-col-type">波动类型</span>
                  <span class="kp-col-strategy">应对策略</span>
                </div>
                <div class="knowledge-row" v-for="(point, i) in knowledgePoints" :key="i">
                  <span class="kp-col-type">{{ point.type }}</span>
                  <span class="kp-col-strategy">{{ point.strategy }}</span>
                </div>
              </div>
            </div>

            <div class="report-actions">
              <el-button type="primary" size="large" @click="resetGame">
                重新开始
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { InfoFilled } from '@element-plus/icons-vue'

// ==================== 游戏状态 ====================
const phase = ref('start') // start, decision, result, report
const currentDay = ref(1)
const totalScore = ref(0)
const customerSatisfaction = ref(85)
const inventory = ref(300) // 初始库存300箱
const inTransit = ref(150) // 在途补货
const cashBalance = ref(50000) // 初始资金5万
const selectedStrategy = ref(null)
const dayResult = ref({})
const decisionHistory = ref([])

// ==================== 14天剧情线 ====================
// 连贯的农产品配送中心经营故事
const storyLine = [
  {
    day: 1,
    date: '3月15日 周一',
    eventType: '日常经营',
    eventClass: 'event-normal',
    title: '新官上任第一天',
    description: '今天是你正式接手采购工作的第一天。仓库里有300箱蔬菜水果存货，明天会有150箱补货到达。客户订单显示今天需要发出约200箱货。一切看起来很平稳。',
    expectedDemand: 200,
    supplyStatus: '正常供应',
    supplyClass: 'supply-normal',
    knowledgeHint: '日常经营时，保持适度安全库存可以应对小幅波动。安全库存通常按"日均需求×波动天数"计算。',
    strategies: [
      {
        name: '按部就班',
        tag: '稳健',
        tagClass: 'tag-stable',
        riskClass: 'risk-low',
        description: '按照正常节奏运营，今天正常发货，明天照常补货。',
        preview: '平稳度过，库存保持健康水平',
        effect: { demandMod: 1, orderAmount: 0, costMod: 0, satisfactionMod: 0 }
      },
      {
        name: '多备点货',
        tag: '谨慎',
        tagClass: 'tag-conservative',
        riskClass: 'risk-low',
        description: '额外订购100箱，增加库存缓冲。',
        preview: '库存增加，资金占用略多',
        effect: { demandMod: 1, orderAmount: 100, costMod: 5, satisfactionMod: 0 }
      },
      {
        name: '减少订货',
        tag: '激进',
        tagClass: 'tag-aggressive',
        riskClass: 'risk-high',
        description: '取消明天的补货，消化现有库存。',
        preview: '降低库存成本，但如果需求突增可能缺货',
        effect: { demandMod: 1, orderAmount: -150, costMod: -5, satisfactionMod: 0 }
      }
    ],
    bestStrategy: 0,
    demandRange: [180, 220]
  },
  {
    day: 2,
    date: '3月16日 周二',
    eventType: '日常经营',
    eventClass: 'event-normal',
    title: '熟悉业务流程',
    description: '第二天，你开始熟悉各个供应商和客户的情况。菜农老张打来电话说这周蔬菜产量稳定，可以按需供货。餐饮店客户反馈昨天到货质量不错。',
    expectedDemand: 210,
    supplyStatus: '充足供应',
    supplyClass: 'supply-good',
    knowledgeHint: '供应稳定时期是优化库存结构的好时机。观察各品类的销售速度，调整采购比例。',
    strategies: [
      {
        name: '保持现状',
        tag: '稳健',
        tagClass: 'tag-stable',
        riskClass: 'risk-low',
        description: '维持现有采购节奏不变。',
        preview: '继续平稳运营',
        effect: { demandMod: 1, orderAmount: 0, costMod: 0, satisfactionMod: 1 }
      },
      {
        name: '优化品类',
        tag: '优化',
        tagClass: 'tag-stable',
        riskClass: 'risk-low',
        description: '分析销售数据，减少滞销品采购，增加畅销品。',
        preview: '提高周转率，降低损耗',
        effect: { demandMod: 1.05, orderAmount: 50, costMod: 0, satisfactionMod: 2 }
      },
      {
        name: '大量囤货',
        tag: '激进',
        tagClass: 'tag-aggressive',
        riskClass: 'risk-high',
        description: '趁供应充足，大量采购储备。',
        preview: '短期成本上升，且农产品保质期有限',
        effect: { demandMod: 1, orderAmount: 200, costMod: 15, satisfactionMod: 0 }
      }
    ],
    bestStrategy: 1,
    demandRange: [190, 230]
  },
  {
    day: 3,
    date: '3月17日 周三',
    eventType: '需求上升',
    eventClass: 'event-rise',
    title: '周末备货开始',
    description: '超市客户通知：本周六日有促销活动，需要提前备货。预计周四周五的订单量会增加30%左右。同时，有两家新餐厅联系你希望建立供货关系。',
    expectedDemand: 260,
    supplyStatus: '正常供应',
    supplyClass: 'supply-normal',
    knowledgeHint: '促销带动的需求波动是"可预测波动"，应该提前增加采购。关键是控制好量，避免促销结束后积压。',
    strategies: [
      {
        name: '提前备货',
        tag: '主动',
        tagClass: 'tag-aggressive',
        riskClass: 'risk-medium',
        description: '增加采购量30%，同时接洽新客户。',
        preview: '抓住机会扩大业务，但库存压力增加',
        effect: { demandMod: 1.3, orderAmount: 150, costMod: 10, satisfactionMod: 3 }
      },
      {
        name: '适度增加',
        tag: '稳健',
        tagClass: 'tag-stable',
        riskClass: 'risk-low',
        description: '小幅增加采购20%，对新客户先观望。',
        preview: '稳步增长，风险可控',
        effect: { demandMod: 1.2, orderAmount: 80, costMod: 5, satisfactionMod: 2 }
      },
      {
        name: '不作调整',
        tag: '保守',
        tagClass: 'tag-conservative',
        riskClass: 'risk-medium',
        description: '维持现有采购量，让客户自行安排。',
        preview: '可能无法满足部分增量需求',
        effect: { demandMod: 1.1, orderAmount: 0, costMod: 0, satisfactionMod: -2 }
      }
    ],
    bestStrategy: 1,
    demandRange: [240, 290]
  },
  {
    day: 4,
    date: '3月18日 周四',
    eventType: '供应预警',
    eventClass: 'event-warning',
    title: '天气预报：周末有大雨',
    description: '气象台发布预警：周六周日将有大到暴雨，可能影响周边地区的蔬菜采收和运输。往年类似天气曾导致蔬菜价格上涨20%以上。',
    expectedDemand: 280,
    supplyStatus: '供应可能受影响',
    supplyClass: 'supply-warning',
    knowledgeHint: '天气因素属于"供应链中断风险"。提前囤货可以锁定价格，但农产品保质期短，囤多了会增加损耗。',
    strategies: [
      {
        name: '抢先囤货',
        tag: '激进',
        tagClass: 'tag-aggressive',
        riskClass: 'risk-high',
        description: '趁还没涨价，大量采购储备3天用量。',
        preview: '锁定成本，但增加损耗风险',
        effect: { demandMod: 1, orderAmount: 300, costMod: 5, satisfactionMod: 1 }
      },
      {
        name: '适当增购',
        tag: '稳健',
        tagClass: 'tag-stable',
        riskClass: 'risk-low',
        description: '多采购1天的安全库存，并锁定明天的采购价格。',
        preview: '平衡风险和损耗',
        effect: { demandMod: 1, orderAmount: 100, costMod: 3, satisfactionMod: 0 }
      },
      {
        name: '观望等待',
        tag: '保守',
        tagClass: 'tag-conservative',
        riskClass: 'risk-medium',
        description: '天气预报也不一定准，先看看情况再说。',
        preview: '如果真的下大雨，可能面临涨价和缺货',
        effect: { demandMod: 1, orderAmount: 0, costMod: 0, satisfactionMod: -1 }
      }
    ],
    bestStrategy: 1,
    demandRange: [260, 300]
  },
  {
    day: 5,
    date: '3月19日 周五',
    eventType: '需求高峰',
    eventClass: 'event-peak',
    title: '周末促销前的订单高峰',
    description: '今天是周末前最后一个工作日，客户订单果然激增。超市和餐厅都在为周末做准备，订单量比平时高出40%。好消息是明天的供货还未受天气影响。',
    expectedDemand: 320,
    supplyStatus: '今日正常，明日不确定',
    supplyClass: 'supply-warning',
    knowledgeHint: '需求高峰期的关键是"优先保障大客户"。如果库存不足，应该优先满足长期稳定的大客户订单。',
    strategies: [
      {
        name: '全力满足',
        tag: '激进',
        tagClass: 'tag-aggressive',
        riskClass: 'risk-medium',
        description: '紧急调货，确保所有订单都能满足。',
        preview: '客户满意度提升，但成本增加',
        effect: { demandMod: 1.4, orderAmount: 200, costMod: 15, satisfactionMod: 5 }
      },
      {
        name: '优先大客户',
        tag: '稳健',
        tagClass: 'tag-stable',
        riskClass: 'risk-low',
        description: '优先保障超市等大客户，小订单延迟或部分满足。',
        preview: '大客户满意，小客户可能有意见',
        effect: { demandMod: 1.2, orderAmount: 100, costMod: 5, satisfactionMod: 2 }
      },
      {
        name: '按库存发货',
        tag: '保守',
        tagClass: 'tag-conservative',
        riskClass: 'risk-high',
        description: '有多少发多少，不够就让客户等周一。',
        preview: '控制成本，但可能流失客户',
        effect: { demandMod: 1, orderAmount: 0, costMod: 0, satisfactionMod: -5 }
      }
    ],
    bestStrategy: 1,
    demandRange: [300, 350]
  },
  {
    day: 6,
    date: '3月20日 周六',
    eventType: '供应中断',
    eventClass: 'event-danger',
    title: '暴雨来袭，供应链受阻',
    description: '预报准确，今天大雨倾盆。多个产地来电说菜地积水无法采收，高速公路部分路段封闭。供应商表示今天只能供应正常量的40%，而且价格要上涨15%。',
    expectedDemand: 250,
    supplyStatus: '严重短缺',
    supplyClass: 'supply-danger',
    knowledgeHint: '供应链中断时有三个应对方向：1.启用备用供应商 2.向客户解释争取谅解 3.调整产品结构（用充足的品类替代短缺的）',
    strategies: [
      {
        name: '高价采购',
        tag: '激进',
        tagClass: 'tag-aggressive',
        riskClass: 'risk-high',
        description: '接受涨价，从各渠道尽可能采购，保证供应不断。',
        preview: '维持供货但利润大幅下降',
        effect: { demandMod: 1, orderAmount: 150, costMod: 25, satisfactionMod: 3 }
      },
      {
        name: '主动沟通',
        tag: '稳健',
        tagClass: 'tag-stable',
        riskClass: 'risk-low',
        description: '向客户说明情况，部分品类缺货可用其他品类替代，大客户优先保障。',
        preview: '客户理解，损失可控',
        effect: { demandMod: 0.8, orderAmount: 50, costMod: 10, satisfactionMod: 0 }
      },
      {
        name: '暂停接单',
        tag: '保守',
        tagClass: 'tag-conservative',
        riskClass: 'risk-high',
        description: '今天暂停接受新订单，只处理已确认订单。',
        preview: '避免承诺无法兑现，但可能流失客户',
        effect: { demandMod: 0.5, orderAmount: 0, costMod: 0, satisfactionMod: -8 }
      }
    ],
    bestStrategy: 1,
    demandRange: [220, 280]
  },
  {
    day: 7,
    date: '3月21日 周日',
    eventType: '恢复期',
    eventClass: 'event-recovery',
    title: '雨停，供应逐步恢复',
    description: '雨已经停了，但道路还有积水。供应商表示今天可以恢复到70%的供货量，明天应该能完全恢复。价格仍然比平时高10%。周末促销基本结束，需求回落。',
    expectedDemand: 200,
    supplyStatus: '逐步恢复',
    supplyClass: 'supply-warning',
    knowledgeHint: '危机恢复期要注意"牛鞭效应"——不要因为刚经历短缺就过度采购，导致后面积压。',
    strategies: [
      {
        name: '大量补货',
        tag: '激进',
        tagClass: 'tag-aggressive',
        riskClass: 'risk-high',
        description: '刚经历缺货，赶紧多备点库存以防万一。',
        preview: '库存恢复但可能过量',
        effect: { demandMod: 1, orderAmount: 200, costMod: 10, satisfactionMod: 1 }
      },
      {
        name: '按需补货',
        tag: '稳健',
        tagClass: 'tag-stable',
        riskClass: 'risk-low',
        description: '根据实际消耗量补货，逐步恢复正常库存水平。',
        preview: '库存健康，避免积压',
        effect: { demandMod: 1, orderAmount: 80, costMod: 5, satisfactionMod: 0 }
      },
      {
        name: '暂缓采购',
        tag: '保守',
        tagClass: 'tag-conservative',
        riskClass: 'risk-medium',
        description: '价格还是高，等完全恢复后再采购。',
        preview: '节省成本，但库存可能偏低',
        effect: { demandMod: 1, orderAmount: 0, costMod: 0, satisfactionMod: -2 }
      }
    ],
    bestStrategy: 1,
    demandRange: [180, 220]
  },
  {
    day: 8,
    date: '3月22日 周一',
    eventType: '竞争动态',
    eventClass: 'event-competition',
    title: '竞争对手搞促销',
    description: '市场部反馈：隔壁"菜鲜生"配送中心为了抢客户，推出"满500减50"促销活动，有几个小餐厅已经转到他们那边去了。',
    expectedDemand: 180,
    supplyStatus: '正常供应',
    supplyClass: 'supply-normal',
    knowledgeHint: '面对竞争不一定要打价格战。可以从"服务差异化"入手：配送时间更准时、品质更稳定、账期更灵活等。',
    strategies: [
      {
        name: '跟进促销',
        tag: '激进',
        tagClass: 'tag-aggressive',
        riskClass: 'risk-high',
        description: '同样推出满减活动，甚至力度更大。',
        preview: '留住客户，但利润大幅下降',
        effect: { demandMod: 1.1, orderAmount: 50, costMod: 20, satisfactionMod: 3 }
      },
      {
        name: '强化服务',
        tag: '稳健',
        tagClass: 'tag-stable',
        riskClass: 'risk-low',
        description: '不打价格战，而是提升配送服务：保证送货时间、免费退换货等。',
        preview: '稳住核心客户，差异化竞争',
        effect: { demandMod: 0.95, orderAmount: 0, costMod: 5, satisfactionMod: 2 }
      },
      {
        name: '无视竞争',
        tag: '保守',
        tagClass: 'tag-conservative',
        riskClass: 'risk-medium',
        description: '不理会对手动作，专注自己的运营。',
        preview: '可能流失价格敏感型客户',
        effect: { demandMod: 0.85, orderAmount: 0, costMod: 0, satisfactionMod: -3 }
      }
    ],
    bestStrategy: 1,
    demandRange: [160, 200]
  },
  {
    day: 9,
    date: '3月23日 周二',
    eventType: '供应波动',
    eventClass: 'event-warning',
    title: '产地通知：叶菜减产',
    description: '主要叶菜供应商通知：由于上周暴雨影响，本周叶菜（生菜、小白菜、菠菜等）产量下降30%，价格上涨20%。但根茎类蔬菜（萝卜、土豆、胡萝卜）供应正常。',
    expectedDemand: 200,
    supplyStatus: '部分品类短缺',
    supplyClass: 'supply-warning',
    knowledgeHint: '品类结构调整是应对部分短缺的有效策略。分析客户的替代接受度，用充足品类填补短缺品类的需求。',
    strategies: [
      {
        name: '高价保量',
        tag: '激进',
        tagClass: 'tag-aggressive',
        riskClass: 'risk-high',
        description: '接受涨价，保证叶菜供应量不减。',
        preview: '维持品类齐全，但成本大增',
        effect: { demandMod: 1, orderAmount: 100, costMod: 20, satisfactionMod: 2 }
      },
      {
        name: '品类替代',
        tag: '稳健',
        tagClass: 'tag-stable',
        riskClass: 'risk-low',
        description: '主动向客户推荐根茎类蔬菜替代，叶菜按实际供应量配给。',
        preview: '控制成本，客户基本接受',
        effect: { demandMod: 0.95, orderAmount: 50, costMod: 8, satisfactionMod: 0 }
      },
      {
        name: '减少叶菜',
        tag: '保守',
        tagClass: 'tag-conservative',
        riskClass: 'risk-medium',
        description: '暂时减少叶菜采购，等价格回落。',
        preview: '成本最低，但部分客户可能不满',
        effect: { demandMod: 0.85, orderAmount: 0, costMod: 0, satisfactionMod: -4 }
      }
    ],
    bestStrategy: 1,
    demandRange: [180, 220]
  },
  {
    day: 10,
    date: '3月24日 周三',
    eventType: '需求变化',
    eventClass: 'event-drop',
    title: '订单量意外下降',
    description: '今天的订单量比预期低了20%。你打电话给几个客户了解情况：有的说库存还没消化完，有的说最近生意不好，还有的说在比较不同供应商的价格。',
    expectedDemand: 160,
    supplyStatus: '正常供应',
    supplyClass: 'supply-normal',
    knowledgeHint: '需求下降时要区分原因：是季节性的、竞争性的、还是经济周期性的。不同原因对应不同的应对策略。',
    strategies: [
      {
        name: '促销拉动',
        tag: '激进',
        tagClass: 'tag-aggressive',
        riskClass: 'risk-high',
        description: '推出限时优惠活动，刺激客户下单。',
        preview: '可能提升销量，但利润下降',
        effect: { demandMod: 1.2, orderAmount: 0, costMod: 15, satisfactionMod: 2 }
      },
      {
        name: '减少采购',
        tag: '稳健',
        tagClass: 'tag-stable',
        riskClass: 'risk-low',
        description: '根据实际订单减少采购量，避免库存积压。',
        preview: '控制损耗，等待需求恢复',
        effect: { demandMod: 1, orderAmount: -50, costMod: 0, satisfactionMod: 0 }
      },
      {
        name: '维持不变',
        tag: '保守',
        tagClass: 'tag-conservative',
        riskClass: 'risk-medium',
        description: '也许只是暂时波动，继续按原计划采购。',
        preview: '如果需求持续低迷，库存会积压',
        effect: { demandMod: 1, orderAmount: 50, costMod: 5, satisfactionMod: -1 }
      }
    ],
    bestStrategy: 1,
    demandRange: [140, 180]
  },
  {
    day: 11,
    date: '3月25日 周四',
    eventType: '机会出现',
    eventClass: 'event-opportunity',
    title: '大客户询价',
    description: '一家连锁火锅店（10家分店）的采购经理联系你，他们原来的供应商出了质量问题，想考察你们能否接单。如果合作成功，日均订单会增加100箱。',
    expectedDemand: 180,
    supplyStatus: '正常供应',
    supplyClass: 'supply-normal',
    knowledgeHint: '大客户是双刃剑：业务量大但议价能力强，而且一旦流失影响大。接大客户前要评估自己的供应能力。',
    strategies: [
      {
        name: '全力争取',
        tag: '激进',
        tagClass: 'tag-aggressive',
        riskClass: 'risk-medium',
        description: '给出优惠报价，同时联系供应商确保产能。',
        preview: '可能拿下大单，但利润率偏低',
        effect: { demandMod: 1.5, orderAmount: 150, costMod: 10, satisfactionMod: 3 }
      },
      {
        name: '稳健合作',
        tag: '稳健',
        tagClass: 'tag-stable',
        riskClass: 'risk-low',
        description: '先从3家店试点合作，验证供应能力后再扩大。',
        preview: '稳步拓展，风险可控',
        effect: { demandMod: 1.2, orderAmount: 80, costMod: 3, satisfactionMod: 2 }
      },
      {
        name: '婉拒合作',
        tag: '保守',
        tagClass: 'tag-conservative',
        riskClass: 'risk-low',
        description: '目前产能有限，先服务好现有客户。',
        preview: '错失机会，但运营压力小',
        effect: { demandMod: 1, orderAmount: 0, costMod: 0, satisfactionMod: 0 }
      }
    ],
    bestStrategy: 1,
    demandRange: [160, 200]
  },
  {
    day: 12,
    date: '3月26日 周五',
    eventType: '质量事故',
    eventClass: 'event-danger',
    title: '客户投诉：水果有问题',
    description: '一家超市投诉今早到货的草莓有部分发霉，要求退货赔偿。经查是供应商发货前检查不严。这批货价值3000元，客户要求双倍赔偿。',
    expectedDemand: 200,
    supplyStatus: '正常供应',
    supplyClass: 'supply-normal',
    knowledgeHint: '质量事故处理的原则是"快速响应、真诚道歉、合理补偿"。处理得好可以转危为机，增加客户信任。',
    strategies: [
      {
        name: '全额赔偿',
        tag: '大方',
        tagClass: 'tag-aggressive',
        riskClass: 'risk-medium',
        description: '接受客户的双倍赔偿要求，并送一次免费货作为歉意。',
        preview: '客户满意，但损失较大',
        effect: { demandMod: 1, orderAmount: 0, costMod: 25, satisfactionMod: 5 }
      },
      {
        name: '合理处理',
        tag: '稳健',
        tagClass: 'tag-stable',
        riskClass: 'risk-low',
        description: '退货退款，额外补偿500元，并向供应商追责。',
        preview: '客户基本接受，向供应商追回部分损失',
        effect: { demandMod: 1, orderAmount: 0, costMod: 12, satisfactionMod: 2 }
      },
      {
        name: '推卸责任',
        tag: '保守',
        tagClass: 'tag-conservative',
        riskClass: 'risk-high',
        description: '只退货不赔偿，说这是供应商的问题。',
        preview: '成本最低，但客户可能流失',
        effect: { demandMod: 0.9, orderAmount: 0, costMod: 0, satisfactionMod: -10 }
      }
    ],
    bestStrategy: 1,
    demandRange: [180, 220]
  },
  {
    day: 13,
    date: '3月27日 周六',
    eventType: '信息混乱',
    eventClass: 'event-uncertainty',
    title: '市场信号不一致',
    description: '今天收到的信息很矛盾：超市说周末需求会增加，但餐厅说最近订单在减少；供应商说下周可能涨价，但批发市场今天的价格却在跌。你该相信谁？',
    expectedDemand: 220,
    supplyStatus: '不确定',
    supplyClass: 'supply-warning',
    knowledgeHint: '信息不确定时的策略是"保持灵活"：不要押注单一情境，保持适度库存和供应商沟通，随时准备调整。',
    strategies: [
      {
        name: '相信涨价',
        tag: '激进',
        tagClass: 'tag-aggressive',
        riskClass: 'risk-high',
        description: '趁现在便宜多买点，赌下周会涨。',
        preview: '如果涨价赚到，如果不涨会积压',
        effect: { demandMod: 1.1, orderAmount: 150, costMod: 5, satisfactionMod: 1 }
      },
      {
        name: '保持灵活',
        tag: '稳健',
        tagClass: 'tag-stable',
        riskClass: 'risk-low',
        description: '维持正常库存，但和供应商确认明天可以随时加单。',
        preview: '左右逢源，不论涨跌都能应对',
        effect: { demandMod: 1, orderAmount: 50, costMod: 2, satisfactionMod: 0 }
      },
      {
        name: '减少采购',
        tag: '保守',
        tagClass: 'tag-conservative',
        riskClass: 'risk-medium',
        description: '餐厅订单减少是事实，还是保守点好。',
        preview: '避免积压风险，但可能缺货',
        effect: { demandMod: 0.9, orderAmount: -30, costMod: 0, satisfactionMod: -2 }
      }
    ],
    bestStrategy: 1,
    demandRange: [190, 250]
  },
  {
    day: 14,
    date: '3月28日 周日',
    eventType: '综合考验',
    eventClass: 'event-final',
    title: '最后一天：三件事同时发生',
    description: '最后一天遇到多重状况：1) 火锅店大客户确认下周开始合作；2) 竞争对手"菜鲜生"据说资金链出问题，可能有客户回流；3) 天气预报下周有冷空气，蔬菜可能受冻减产。如何应对？',
    expectedDemand: 250,
    supplyStatus: '正常但预期变化',
    supplyClass: 'supply-warning',
    knowledgeHint: '多重因素叠加时要分清主次：大客户合作是确定的好事，竞争对手困难是机会，天气是风险。综合权衡后做决策。',
    strategies: [
      {
        name: '全面扩张',
        tag: '激进',
        tagClass: 'tag-aggressive',
        riskClass: 'risk-high',
        description: '抓住机遇大量备货，同时主动联系可能回流的客户。',
        preview: '如果判断准确则大发展，判断错误则损失大',
        effect: { demandMod: 1.5, orderAmount: 250, costMod: 15, satisfactionMod: 5 }
      },
      {
        name: '稳健增长',
        tag: '稳健',
        tagClass: 'tag-stable',
        riskClass: 'risk-low',
        description: '确认火锅店合作，增加相应备货；对回流客户保持开放但不激进；适度增加安全库存应对天气风险。',
        preview: '抓住确定性机会，为风险留有余地',
        effect: { demandMod: 1.2, orderAmount: 120, costMod: 5, satisfactionMod: 3 }
      },
      {
        name: '保持谨慎',
        tag: '保守',
        tagClass: 'tag-conservative',
        riskClass: 'risk-medium',
        description: '先不急着扩张，把这周的事情稳定下来再说。',
        preview: '错失部分机会，但风险最小',
        effect: { demandMod: 1, orderAmount: 0, costMod: 0, satisfactionMod: -2 }
      }
    ],
    bestStrategy: 1,
    demandRange: [220, 280]
  }
]

const currentScenario = ref(null)

// ==================== 计算属性 ====================
const scoreClass = computed(() => {
  if (totalScore.value >= 100) return 'score-excellent'
  if (totalScore.value >= 70) return 'score-good'
  if (totalScore.value >= 40) return 'score-medium'
  return 'score-poor'
})

const satisfactionClass = computed(() => {
  if (customerSatisfaction.value >= 80) return 'satisfaction-good'
  if (customerSatisfaction.value >= 60) return 'satisfaction-medium'
  return 'satisfaction-poor'
})

const inventoryStatusClass = computed(() => {
  if (inventory.value < 100) return 'inventory-danger'
  if (inventory.value > 500) return 'inventory-warning'
  return 'inventory-normal'
})

const goodDecisions = computed(() => decisionHistory.value.filter(d => d.score >= 8).length)
const badDecisions = computed(() => decisionHistory.value.filter(d => d.score <= 4).length)
const totalStockout = computed(() => decisionHistory.value.reduce((sum, d) => sum + (d.stockout || 0), 0))
const totalWaste = computed(() => decisionHistory.value.reduce((sum, d) => sum + (d.waste || 0), 0))

const finalGrade = computed(() => {
  const score = totalScore.value
  if (score >= 120) return { grade: 'A', gradeClass: 'grade-a', comment: '太棒了！你展现了优秀的市场应变能力，已经是一名合格的采购经理了。' }
  if (score >= 100) return { grade: 'B', gradeClass: 'grade-b', comment: '做得不错！大部分决策合理，继续积累经验会更好。' }
  if (score >= 70) return { grade: 'C', gradeClass: 'grade-c', comment: '及格了。需要加强对市场波动类型的识别和策略匹配。' }
  return { grade: 'D', gradeClass: 'grade-d', comment: '还需努力。建议重新学习需求预测和库存管理的知识点。' }
})

const learningSummary = computed(() => {
  const tips = []
  if (goodDecisions.value >= 10) tips.push('你能准确识别不同类型的市场波动，并选择匹配的应对策略。')
  if (goodDecisions.value >= 7 && goodDecisions.value < 10) tips.push('大部分情况下你的判断是正确的，但仍有提升空间。')
  if (badDecisions.value >= 5) tips.push('注意区分"激进"和"稳健"策略的适用场景，不要总是选择极端选项。')
  if (totalStockout.value > 200) tips.push('缺货次数较多，说明安全库存意识不足，面对需求上升要提前准备。')
  if (totalWaste.value > 150) tips.push('损耗较高，农产品保质期短，备货要精准，避免过量采购。')
  if (customerSatisfaction.value >= 80) tips.push('客户满意度保持良好，说明你在服务质量和供货稳定性上做得不错。')
  if (customerSatisfaction.value < 60) tips.push('客户满意度偏低，要更重视大客户的需求，及时沟通处理问题。')
  if (tips.length === 0) tips.push('完成了14天的模拟经营，建议多次练习巩固所学。')
  return tips
})

const knowledgePoints = [
  { type: '季节/节假日波动', strategy: '提前备货，但控制量，避免节后积压' },
  { type: '天气影响供应', strategy: '适度增加安全库存，锁定价格，但不要过度囤货' },
  { type: '供应链中断', strategy: '启用备用供应商、品类替代、优先保障大客户' },
  { type: '竞争对手动态', strategy: '差异化竞争优于价格战，强化服务是长久之计' },
  { type: '需求下降', strategy: '减少采购控制损耗，分析原因区分应对' },
  { type: '信息不确定', strategy: '保持灵活，不押注单一情境，留有调整余地' }
]

// ==================== 方法 ====================
function formatMoney(value) {
  return '¥' + value.toLocaleString()
}

function startGame() {
  currentDay.value = 1
  totalScore.value = 0
  customerSatisfaction.value = 85
  inventory.value = 300
  inTransit.value = 150
  cashBalance.value = 50000
  decisionHistory.value = []
  loadDayScenario()
  phase.value = 'decision'
}

function loadDayScenario() {
  currentScenario.value = storyLine[currentDay.value - 1]
  selectedStrategy.value = null
}

function confirmDecision() {
  if (selectedStrategy.value === null) return

  const scenario = currentScenario.value
  const strategy = scenario.strategies[selectedStrategy.value]
  const effect = strategy.effect

  // 计算实际需求
  const [minDemand, maxDemand] = scenario.demandRange
  const baseDemand = minDemand + Math.random() * (maxDemand - minDemand)
  const actualDemand = Math.round(baseDemand * effect.demandMod)

  // 更新库存（加上在途货物和新订货）
  inventory.value += inTransit.value + effect.orderAmount
  inTransit.value = Math.round(80 + Math.random() * 100) // 明日到货

  // 计算满足和缺货
  const fulfilled = Math.min(actualDemand, inventory.value)
  const stockout = Math.max(0, actualDemand - inventory.value)

  // 农产品损耗（库存超过400箱开始有损耗）
  let waste = 0
  if (inventory.value > 400) {
    waste = Math.round((inventory.value - 400) * 0.1) // 10%的损耗率
  }

  // 更新库存
  inventory.value = Math.max(0, inventory.value - actualDemand - waste)

  // 更新资金
  const revenue = fulfilled * 25 // 每箱收入25元
  const cost = (effect.orderAmount > 0 ? effect.orderAmount * 15 : 0) + (effect.costMod / 100 * 2000)
  cashBalance.value += revenue - cost

  // 更新满意度
  let satChange = effect.satisfactionMod
  if (stockout > 0) satChange -= Math.min(8, Math.round(stockout / 20))
  if (waste > 30) satChange -= 2
  customerSatisfaction.value = Math.max(0, Math.min(100, customerSatisfaction.value + satChange))

  // 计算得分
  let score = 5
  if (selectedStrategy.value === scenario.bestStrategy) score += 4
  else if (Math.abs(selectedStrategy.value - scenario.bestStrategy) === 1) score += 2
  if (stockout === 0) score += 1
  if (waste === 0) score += 1
  if (effect.costMod > 15) score -= 1
  score = Math.max(1, Math.min(10, score))
  totalScore.value += score

  // 生成叙事
  let narrative = ''
  if (actualDemand > scenario.expectedDemand * 1.1) {
    narrative = `实际需求达到${actualDemand}箱，比预期高出不少。`
  } else if (actualDemand < scenario.expectedDemand * 0.9) {
    narrative = `实际需求只有${actualDemand}箱，比预期偏低。`
  } else {
    narrative = `实际需求${actualDemand}箱，基本符合预期。`
  }

  if (stockout > 0) {
    narrative += `由于库存不足，有${stockout}箱订单无法满足，部分客户表示不满。`
  } else {
    narrative += `所有订单都顺利完成，客户比较满意。`
  }

  if (waste > 0) {
    narrative += `另外，有${waste}箱蔬菜因为存放过久出现损耗，只能报废处理。`
  }

  // 生成反馈
  let feedback = ''
  let feedbackClass = ''
  let betterChoice = ''

  if (selectedStrategy.value === scenario.bestStrategy) {
    feedback = '这是当前情境下的最优选择。你准确判断了市场状况，选择了匹配的应对策略。'
    feedbackClass = 'feedback-good'
  } else if (score >= 7) {
    feedback = '决策基本合理，但还有更好的选择。'
    feedbackClass = 'feedback-medium'
    betterChoice = scenario.strategies[scenario.bestStrategy].name + ' - ' + scenario.strategies[scenario.bestStrategy].description
  } else {
    feedback = '这个选择与当前情境不太匹配。' + scenario.strategies[scenario.bestStrategy].name + '可能是更好的选择。'
    feedbackClass = 'feedback-poor'
    betterChoice = scenario.strategies[scenario.bestStrategy].name + ' - ' + scenario.strategies[scenario.bestStrategy].description
  }

  dayResult.value = {
    actualDemand,
    fulfilled,
    stockout,
    waste,
    newInventory: inventory.value,
    score,
    scoreClass: score >= 8 ? 'score-good' : score >= 5 ? 'score-medium' : 'score-poor',
    resultClass: score >= 8 ? 'result-good' : score >= 5 ? 'result-medium' : 'result-poor',
    resultText: score >= 8 ? '决策优秀' : score >= 5 ? '决策合格' : '决策失误',
    narrative,
    feedback,
    feedbackClass,
    betterChoice
  }

  decisionHistory.value.push({
    day: currentDay.value,
    scenario: scenario.title,
    strategy: strategy.name,
    score,
    stockout,
    waste
  })

  phase.value = 'result'
}

function nextDay() {
  currentDay.value++
  loadDayScenario()
  phase.value = 'decision'
}

function showReport() {
  phase.value = 'report'
}

function resetGame() {
  phase.value = 'start'
}
</script>

<style scoped>
.sandbox-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #f0f2f5;
}

/* 顶部栏 */
.top-bar {
  background: white;
  color: #333;
  padding: 16px 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-shrink: 0;
  border-bottom: 1px solid #e8e8e8;
}

.title-section h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1e3c72;
}

.title-section p {
  margin: 4px 0 0;
  font-size: 13px;
  color: #888;
}

.status-section {
  display: flex;
  gap: 40px;
}

.status-item {
  text-align: center;
}

.status-item .label {
  display: block;
  font-size: 12px;
  color: #888;
  margin-bottom: 4px;
}

.status-item .value {
  font-size: 18px;
  font-weight: 700;
  color: #333;
}

.score-excellent { color: #52c41a !important; }
.score-good { color: #1890ff !important; }
.score-medium { color: #faad14 !important; }
.score-poor { color: #ff4d4f !important; }

.satisfaction-good { color: #52c41a !important; }
.satisfaction-medium { color: #faad14 !important; }
.satisfaction-poor { color: #ff4d4f !important; }

/* 主内容区 */
.main-area {
  flex: 1;
  padding: 24px;
  overflow: auto;
}

/* 开始界面 */
.start-screen {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100%;
}

.start-card {
  background: white;
  border-radius: 16px;
  padding: 48px;
  max-width: 560px;
  text-align: center;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
}

.store-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.start-card h2 {
  margin: 0 0 16px;
  color: #1e3c72;
  font-size: 24px;
}

.start-card .intro {
  color: #666;
  line-height: 1.8;
  margin-bottom: 24px;
}

.scenario-preview {
  margin-bottom: 24px;
}

.scenario-preview h4 {
  margin: 0 0 12px;
  color: #333;
  font-size: 14px;
}

.preview-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}

.preview-tags .tag {
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 12px;
}

.tag-season { background: #fff3e0; color: #e65100; }
.tag-weather { background: #e3f2fd; color: #1565c0; }
.tag-supply { background: #fce4ec; color: #c2185b; }
.tag-competition { background: #f3e5f5; color: #7b1fa2; }
.tag-demand { background: #e8f5e9; color: #2e7d32; }

.learning-goals {
  background: #f0f5ff;
  border-radius: 12px;
  padding: 20px;
  text-align: left;
  margin-bottom: 24px;
}

.learning-goals h4 {
  margin: 0 0 12px;
  color: #1e3c72;
}

.learning-goals ul {
  margin: 0;
  padding-left: 20px;
  color: #555;
}

.learning-goals li {
  margin-bottom: 8px;
}

/* 决策界面 */
.decision-screen {
  height: 100%;
}

.decision-layout {
  display: flex;
  gap: 24px;
  height: 100%;
}

.situation-panel {
  flex: 1;
  background: white;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.day-badge {
  background: #1e3c72;
  color: white;
  padding: 6px 16px;
  border-radius: 20px;
  font-weight: 600;
}

.date-text {
  color: #888;
  font-size: 14px;
}

.event-card {
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
}

.event-normal { background: #f5f5f5; }
.event-rise { background: #e3f2fd; }
.event-peak { background: #fff3e0; }
.event-warning { background: #fff8e1; }
.event-danger { background: #ffebee; }
.event-recovery { background: #e8f5e9; }
.event-competition { background: #f3e5f5; }
.event-drop { background: #fce4ec; }
.event-opportunity { background: #e0f2f1; }
.event-uncertainty { background: #eceff1; }
.event-final { background: linear-gradient(135deg, #e8f5e9, #fff3e0); }

.event-type {
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 8px;
  opacity: 0.8;
}

.event-title {
  margin: 0 0 12px;
  font-size: 20px;
  color: #333;
}

.event-desc {
  margin: 0;
  color: #555;
  line-height: 1.7;
}

.data-section {
  margin-bottom: 20px;
}

.data-section h4 {
  margin: 0 0 12px;
  font-size: 14px;
  color: #333;
}

.data-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.data-card {
  background: #f8f9fa;
  padding: 12px 16px;
  border-radius: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.data-label {
  font-size: 13px;
  color: #666;
}

.data-value {
  font-weight: 600;
  color: #333;
}

.inventory-danger { color: #d32f2f; }
.inventory-warning { color: #f57c00; }
.inventory-normal { color: #333; }

.supply-good { color: #2e7d32; }
.supply-normal { color: #333; }
.supply-warning { color: #f57c00; }
.supply-danger { color: #d32f2f; }

.hint-box {
  background: #f0f5ff;
  border-radius: 8px;
  padding: 16px;
  margin-top: auto;
}

.hint-header {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #1e3c72;
  font-weight: 600;
  margin-bottom: 8px;
}

.hint-text {
  margin: 0;
  color: #555;
  font-size: 13px;
  line-height: 1.6;
}

/* 策略面板 */
.strategy-panel {
  width: 420px;
  background: white;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
}

.strategy-panel h3 {
  margin: 0 0 8px;
  font-size: 18px;
  color: #333;
}

.strategy-prompt {
  margin: 0 0 20px;
  color: #888;
  font-size: 14px;
}

.strategy-options {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.strategy-option {
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s;
}

.strategy-option:hover {
  border-color: #81c784;
  background: #f9fdf9;
}

.strategy-option.selected {
  border-color: #2e7d32;
  background: #e8f5e9;
}

.option-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.option-name {
  font-weight: 600;
  color: #333;
}

.option-tag {
  font-size: 12px;
  padding: 3px 10px;
  border-radius: 12px;
}

.tag-stable { background: #e3f2fd; color: #1565c0; }
.tag-aggressive { background: #fff3e0; color: #e65100; }
.tag-conservative { background: #f5f5f5; color: #757575; }

.option-desc {
  margin: 0 0 8px;
  font-size: 13px;
  color: #555;
}

.option-preview {
  font-size: 12px;
  color: #888;
}

.preview-label {
  color: #aaa;
}

.decision-footer {
  margin-top: 20px;
  text-align: center;
}

/* 结果界面 */
.result-screen {
  display: flex;
  justify-content: center;
}

.result-card {
  background: white;
  border-radius: 12px;
  max-width: 700px;
  width: 100%;
  overflow: hidden;
}

.result-header {
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.result-header.result-good { background: #e8f5e9; }
.result-header.result-medium { background: #fff8e1; }
.result-header.result-poor { background: #ffebee; }

.result-day {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.result-badge {
  padding: 6px 16px;
  border-radius: 16px;
  font-weight: 600;
  font-size: 14px;
}

.result-good .result-badge { background: #2e7d32; color: white; }
.result-medium .result-badge { background: #f57c00; color: white; }
.result-poor .result-badge { background: #d32f2f; color: white; }

.result-body {
  padding: 24px;
}

.result-section {
  margin-bottom: 24px;
}

.result-section h4 {
  margin: 0 0 12px;
  font-size: 15px;
  color: #333;
}

.choice-display {
  background: #f5f5f5;
  padding: 12px 16px;
  border-radius: 8px;
  font-weight: 600;
  color: #1565c0;
}

.happened-text {
  margin: 0;
  color: #555;
  line-height: 1.7;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.metric-item {
  background: #f8f9fa;
  padding: 12px;
  border-radius: 8px;
  text-align: center;
}

.metric-label {
  display: block;
  font-size: 12px;
  color: #888;
  margin-bottom: 4px;
}

.metric-value {
  font-size: 18px;
  font-weight: 700;
  color: #333;
}

.metric-value.success { color: #2e7d32; }
.metric-value.danger { color: #d32f2f; }
.metric-value.warning { color: #f57c00; }
.metric-value.score-good { color: #2e7d32; }
.metric-value.score-medium { color: #f57c00; }
.metric-value.score-poor { color: #d32f2f; }

.feedback-box {
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 12px;
}

.feedback-box.feedback-good { background: #e8f5e9; color: #1b5e20; }
.feedback-box.feedback-medium { background: #fff8e1; color: #e65100; }
.feedback-box.feedback-poor { background: #ffebee; color: #c62828; }

.better-tip {
  font-size: 13px;
}

.tip-label {
  color: #888;
}

.tip-text {
  color: #1565c0;
}

.result-footer {
  padding: 20px 24px;
  text-align: center;
  border-top: 1px solid #f0f0f0;
}

/* 报告界面 - 桌面端布局 */
.report-screen {
  height: 100%;
}

.report-layout {
  display: flex;
  gap: 24px;
  height: 100%;
}

.report-left {
  width: 400px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.report-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.report-panel {
  background: white;
  border-radius: 12px;
  padding: 24px;
}

.report-panel h3 {
  margin: 0 0 20px;
  font-size: 16px;
  color: #333;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

/* 成绩面板 */
.grade-display {
  display: flex;
  align-items: center;
  gap: 24px;
}

.grade-circle {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
}

.grade-a { background: linear-gradient(135deg, #52c41a, #73d13d); }
.grade-b { background: linear-gradient(135deg, #1890ff, #40a9ff); }
.grade-c { background: linear-gradient(135deg, #faad14, #ffc53d); }
.grade-d { background: linear-gradient(135deg, #ff4d4f, #ff7875); }

.grade-letter {
  font-size: 48px;
  font-weight: 700;
  color: white;
}

.grade-info {
  flex: 1;
}

.grade-score {
  font-size: 28px;
  font-weight: 700;
  color: #333;
  margin-bottom: 8px;
}

.grade-comment {
  margin: 0;
  color: #666;
  line-height: 1.6;
}

/* 统计面板 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}

.stat-card {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 16px;
  text-align: center;
}

.stat-card.success { background: #f6ffed; }
.stat-card.danger { background: #fff2f0; }
.stat-card.warning { background: #fffbe6; }

.stat-num {
  display: block;
  font-size: 24px;
  font-weight: 700;
  color: #333;
  margin-bottom: 4px;
}

.stat-card.success .stat-num { color: #52c41a; }
.stat-card.danger .stat-num { color: #ff4d4f; }
.stat-card.warning .stat-num { color: #faad14; }

.stats-grid .stat-label {
  font-size: 12px;
  color: #888;
}

.final-cash {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #e6f7ff;
  padding: 16px;
  border-radius: 8px;
}

.cash-label {
  color: #1890ff;
  font-weight: 500;
}

.cash-value {
  font-size: 24px;
  font-weight: 700;
  color: #1890ff;
}

/* 学习总结面板 */
.summary-panel .summary-list {
  margin: 0;
  padding-left: 20px;
  color: #555;
  line-height: 2;
}

.summary-panel .summary-list li {
  margin-bottom: 8px;
}

/* 知识点表格 */
.knowledge-table {
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  overflow: hidden;
}

.knowledge-row {
  display: flex;
  border-bottom: 1px solid #f0f0f0;
}

.knowledge-row:last-child {
  border-bottom: none;
}

.knowledge-row.header {
  background: #fafafa;
  font-weight: 600;
}

.kp-col-type {
  width: 140px;
  padding: 12px 16px;
  border-right: 1px solid #f0f0f0;
  color: #1890ff;
  font-weight: 500;
  flex-shrink: 0;
}

.knowledge-row.header .kp-col-type {
  color: #333;
}

.kp-col-strategy {
  flex: 1;
  padding: 12px 16px;
  color: #555;
}

.report-actions {
  text-align: center;
  padding-top: 8px;
}
</style>
