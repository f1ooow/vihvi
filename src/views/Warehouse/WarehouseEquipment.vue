<template>
  <div class="warehouse-equipment">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>设备配置</h2>
      <p class="subtitle">智能仓储设备选型仿真系统</p>
    </div>

    <!-- 步骤条 -->
    <div class="steps-bar">
      <div
        v-for="(step, idx) in steps"
        :key="idx"
        class="step-item"
        :class="{ active: currentStep === idx }"
      >
        <span class="step-num">0{{ idx + 1 }}.</span>
        <span class="step-text">{{ step }}</span>
      </div>
    </div>

    <!-- 步骤1：基础配置参数 -->
    <div v-show="currentStep === 0" class="step-content">
      <div class="config-grid">
        <!-- 环境与预算约束 -->
        <el-card class="config-card">
          <template #header>
            <span class="card-title primary">环境与预算约束</span>
          </template>
          <el-form label-position="top">
            <el-form-item label="采购总预算约束 (元)">
              <el-input-number
                v-model="params.budget"
                :min="100000"
                :max="10000000"
                :step="100000"
                style="width: 100%"
                class="budget-input"
              />
            </el-form-item>
            <el-form-item label="仓库净高度 (m)">
              <el-select v-model="params.height" style="width: 100%">
                <el-option value="5" label="低于 6米 (普通货架)" />
                <el-option value="8" label="6-10米 (中高位货架)" />
                <el-option value="12" label="超过 10米 (自动化立体库)" />
              </el-select>
            </el-form-item>
            <el-form-item label="作业精度要求">
              <el-select v-model="params.precision" style="width: 100%">
                <el-option value="normal" label="一般精度 (条码/PDA)" />
                <el-option value="high" label="极高精度 (RFID/全程追溯)" />
              </el-select>
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 货物物理特性 -->
        <el-card class="config-card">
          <template #header>
            <span class="card-title primary">货物物理特性</span>
          </template>
          <el-form label-position="top">
            <el-form-item label="主要货物类型">
              <el-select v-model="params.cargoType" style="width: 100%">
                <el-option value="agri" label="农副产品 (生鲜/粮油/蜜柚干)" />
                <el-option value="elec" label="电子/高价值精密元器件" />
                <el-option value="fmcg" label="快消品 (纸品/百货)" />
                <el-option value="auto" label="汽车零部件 (标准件)" />
                <el-option value="beauty" label="日化美妆 (高SKU/小件)" />
              </el-select>
            </el-form-item>
            <el-form-item label="包装形式">
              <el-select v-model="params.packageType" style="width: 100%">
                <el-option value="box" label="箱装 (小件)" />
                <el-option value="pallet" label="托盘/单元化 (大件)" />
              </el-select>
            </el-form-item>
            <el-form-item label="单件重量 (kg)">
              <el-input-number
                v-model="params.weight"
                :min="0.1"
                :max="500"
                :step="0.5"
                style="width: 100%"
              />
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 吞吐量与利用率 -->
        <el-card class="config-card">
          <template #header>
            <span class="card-title primary">吞吐量与利用率</span>
          </template>
          <el-form label-position="top">
            <el-form-item label="日均吞吐总量 (箱/托)">
              <el-input-number
                v-model="params.throughput"
                :min="100"
                :max="50000"
                :step="100"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item label="单班作业时长 (h)">
              <el-input-number
                v-model="params.shiftHours"
                :min="4"
                :max="12"
                :step="1"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item label="设备预期利用率 (%)">
              <el-input-number
                v-model="params.utilization"
                :min="50"
                :max="100"
                :step="5"
                style="width: 100%"
                class="util-input"
              />
            </el-form-item>
          </el-form>
        </el-card>
      </div>

      <div class="action-center">
        <el-button type="primary" size="large" @click="matchSchemes">
          <el-icon><Operation /></el-icon> 一键匹配全场景方案
        </el-button>
      </div>
    </div>

    <!-- 步骤2：方案差异化匹配 -->
    <div v-show="currentStep === 1" class="step-content">
      <h3 class="section-title">全流程设备匹配结果</h3>

      <!-- 方案卡片 -->
      <div class="scheme-cards">
        <div
          v-for="(scheme, idx) in schemes"
          :key="idx"
          class="scheme-card"
          :class="{ selected: selectedScheme === idx }"
          @click="selectScheme(idx)"
        >
          <div class="scheme-title">{{ scheme.title }}</div>
          <div class="scheme-cost">¥{{ scheme.totalCost.toLocaleString() }}</div>
          <div class="scheme-ratio">预算占用: {{ ((scheme.totalCost / params.budget) * 100).toFixed(1) }}%</div>
        </div>
      </div>

      <!-- 选配清单 -->
      <el-card class="detail-card">
        <template #header>
          <div class="detail-header">
            <div>
              <span class="detail-title">选配清单 (差异化对比)</span>
              <span class="detail-hint">已根据预算系数自动调整设备配比</span>
            </div>
            <el-tag type="primary" effect="plain">{{ currentScheme?.title || '--' }}</el-tag>
          </div>
        </template>

        <el-table :data="currentScheme?.items || []" stripe border>
          <el-table-column prop="category" label="设备类别" min-width="100">
            <template #default="{ row }">
              <el-tag size="small" effect="plain">{{ row.category }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="name" label="典型设备名称" min-width="140" />
          <el-table-column prop="count" label="配置数量" min-width="80" align="center">
            <template #default="{ row }">
              <b>{{ row.count }}</b>
            </template>
          </el-table-column>
          <el-table-column label="小计 (元)" min-width="100" align="right">
            <template #default="{ row }">
              ¥{{ (row.cost * row.count).toLocaleString() }}
            </template>
          </el-table-column>
        </el-table>

        <div class="total-row">
          <span>方案总计:</span>
          <span class="total-value">¥{{ currentScheme?.totalCost?.toLocaleString() || 0 }}</span>
        </div>
      </el-card>

      <div class="action-buttons">
        <el-button @click="currentStep = 0">
          <el-icon><ArrowLeft /></el-icon> 修改参数
        </el-button>
        <el-button type="primary" @click="startSimulation">
          确认进入仿真 <el-icon><ArrowRight /></el-icon>
        </el-button>
      </div>
    </div>

    <!-- 步骤3：仿真效率报告 -->
    <div v-show="currentStep === 2" class="step-content">
      <div class="report-header">
        <h3 class="report-title">配置方案效率仿真报告</h3>
        <el-button type="primary" size="small" @click="currentStep = 0">重新配置</el-button>
      </div>

      <!-- 仪表盘统计 -->
      <div class="dashboard-grid">
        <div class="dashboard-item">
          <div class="dash-label">系统峰值吞吐</div>
          <div class="dash-value">{{ simResult.peakThroughput.toLocaleString() }} <span>箱/小时</span></div>
        </div>
        <div class="dashboard-item">
          <div class="dash-label">预计人力节约</div>
          <div class="dash-value">{{ simResult.laborSaving }}% <span>较传统人工</span></div>
        </div>
        <div class="dashboard-item">
          <div class="dash-label">核心设备群利用率</div>
          <div class="dash-value">{{ simResult.utilization }}%</div>
        </div>
        <div class="dashboard-item">
          <div class="dash-label">协同效率评价</div>
          <div class="dash-value">{{ simResult.rating }}</div>
        </div>
      </div>

      <!-- 图表和分析区 -->
      <div class="chart-analysis-grid">
        <!-- 仿真曲线 -->
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span class="chart-title">
                <span class="dot indigo"></span> 24H 作业负载仿真曲线 (模拟)
              </span>
              <div class="legend">
                <span class="legend-item"><span class="line indigo"></span> 预计作业负荷</span>
                <span class="legend-item"><span class="line red"></span> 设备处理红线</span>
              </div>
            </div>
          </template>
          <div ref="chartRef" class="chart-container"></div>
        </el-card>

        <!-- 瓶颈分析 -->
        <div class="analysis-column">
          <el-card class="bottleneck-card">
            <template #header>
              <span class="bottleneck-title">作业瓶颈点分析</span>
            </template>
            <div class="bottleneck-list">
              <div class="bottleneck-item indigo">
                <div class="bn-label">分拣区流速</div>
                <div class="bn-desc">当前设备能力支持 {{ Math.round(simResult.peakThroughput * 1.1) }} 箱/时，处于安全区间。</div>
              </div>
              <div class="bottleneck-item orange">
                <div class="bn-label">存取压力评价</div>
                <div class="bn-desc">下午 16:00 峰值期间，瞬时负荷接近能力上限，建议调整错峰排班。</div>
              </div>
            </div>
          </el-card>

          <el-card class="env-card">
            <template #header>
              <span class="env-title">仿真环境描述</span>
            </template>
            <div class="env-list">
              <div class="env-row">
                <span>模拟策略:</span>
                <span class="env-value">先进先出 (FIFO)</span>
              </div>
              <div class="env-row">
                <span>货位周转:</span>
                <span class="env-value">高频区集中存储</span>
              </div>
              <div class="env-row">
                <span>异常波动:</span>
                <span class="env-value">±5% 随机负载干扰</span>
              </div>
            </div>
          </el-card>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Operation, ArrowLeft, ArrowRight } from '@element-plus/icons-vue'
import * as echarts from 'echarts'

// 步骤配置
const steps = ['基础配置参数', '方案差异化匹配', '仿真效率报告']
const currentStep = ref(0)

// 配置参数
const params = reactive({
  budget: 2000000,
  height: '8',
  precision: 'normal',
  cargoType: 'agri',
  packageType: 'box',
  weight: 2.5,
  throughput: 1150,
  shiftHours: 8,
  utilization: 85
})

// 设备库
const DEVICE_LIB = {
  '搬运设备': [
    { id: 'agv', name: '潜伏式AGV', cost: 220000, cap: 60, laborSaving: 0.8 },
    { id: 'forklift', name: '电动叉车', cost: 135000, cap: 40, laborSaving: 0.4 },
    { id: 'trolley', name: '手动搬运车', cost: 1200, cap: 12, laborSaving: 0.1 }
  ],
  '存取设备': [
    { id: 'stacker', name: '智能堆垛机', cost: 680000, cap: 90, laborSaving: 0.9 },
    { id: 'shuttle', name: '四向穿梭车', cost: 110000, cap: 75, laborSaving: 0.7 }
  ],
  '分拣设备': [
    { id: 'sorter', name: '自动分拣机', cost: 950000, cap: 4500, laborSaving: 0.95 },
    { id: 'conveyor', name: '皮带输送线', cost: 160000, cap: 1800, laborSaving: 0.6 }
  ],
  '信息采集': [
    { id: 'rfid', name: 'RFID读写器', cost: 55000, cap: 3000, laborSaving: 0.5 },
    { id: 'pda', name: '手持终端(PDA)', cost: 5800, cap: 30, laborSaving: 0.3 }
  ],
  '辅助设备': [
    { id: 'dps', name: '电子标签系统', cost: 140000, cap: 800, laborSaving: 0.6 },
    { id: 'smart', name: '智能货架', cost: 28000, cap: 120, laborSaving: 0.2 }
  ]
}

// 方案数据
const schemes = ref([])
const selectedScheme = ref(0)
const currentScheme = computed(() => schemes.value[selectedScheme.value])

// 仿真结果
const simResult = reactive({
  peakThroughput: 0,
  laborSaving: 0,
  utilization: 0,
  rating: '优'
})

// 图表引用
const chartRef = ref(null)
let chartInstance = null

// 生成方案
const generateScheme = (title, budgetRatio, prefIds) => {
  const items = []
  let currentTotal = 0
  const targetBudget = params.budget * budgetRatio

  Object.keys(DEVICE_LIB).forEach(cat => {
    const available = DEVICE_LIB[cat]
    const selected = available.find(d => prefIds.includes(d.id)) || available[0]
    let count = 1
    if (cat === '辅助设备' && selected.id === 'smart') count = 10
    if (cat === '信息采集' && selected.id === 'pda') count = 5
    items.push({ ...selected, category: cat, count })
    currentTotal += selected.cost * count
  })

  // 调整设备数量以接近目标预算
  let iterations = 0
  while (currentTotal < targetBudget * 0.96 && iterations < 60) {
    const targetItem = items[iterations % 4]
    if (currentTotal + targetItem.cost <= targetBudget) {
      targetItem.count++
      currentTotal += targetItem.cost
    }
    iterations++
  }

  return { title, items, totalCost: currentTotal }
}

// 匹配方案
const matchSchemes = () => {
  schemes.value = [
    generateScheme('全自动化标杆方案', 1.0, ['agv', 'stacker', 'sorter', 'rfid', 'smart']),
    generateScheme('半自动化均衡方案', 0.75, ['forklift', 'shuttle', 'conveyor', 'pda', 'dps']),
    generateScheme('数字化精益方案', 0.5, ['trolley', 'shuttle', 'conveyor', 'pda', 'dps'])
  ]
  selectedScheme.value = 0
  currentStep.value = 1
}

// 选择方案
const selectScheme = (idx) => {
  selectedScheme.value = idx
}

// 开始仿真
const startSimulation = () => {
  currentStep.value = 2
  runSimulation()
}

// 运行仿真
const runSimulation = () => {
  const scheme = currentScheme.value
  if (!scheme) return

  // 计算峰值吞吐
  const capRef = scheme.items.find(i => i.category === '分拣设备' || i.category === '存取设备')
  const systemRawCap = capRef.cap * capRef.count
  const redLine = systemRawCap * (params.utilization / 100)
  simResult.peakThroughput = Math.round(redLine)

  // 计算人力节约
  const avgLaborSaving = scheme.items.reduce((acc, curr) => acc + curr.laborSaving, 0) / scheme.items.length
  simResult.laborSaving = Math.round(avgLaborSaving * 100)

  // 计算利用率
  const simulatedUtil = 75 + Math.random() * 20
  simResult.utilization = Math.round(simulatedUtil)
  simResult.rating = simulatedUtil > 90 ? '极优' : (simulatedUtil > 80 ? '优' : '良')

  // 绘制图表
  nextTick(() => {
    renderChart(redLine)
  })
}

// 渲染图表
const renderChart = (redLine) => {
  if (!chartRef.value) return

  if (chartInstance) {
    chartInstance.dispose()
  }

  chartInstance = echarts.init(chartRef.value)

  const labels = Array.from({ length: 24 }, (_, i) => `${i}:00`)
  const base = params.throughput / params.shiftHours * 0.2

  const demandData = labels.map((_, i) => {
    const mPeak = 3 * Math.exp(-Math.pow(i - 10, 2) / 4)
    const aPeak = 4.5 * Math.exp(-Math.pow(i - 16, 2) / 6)
    const val = base + (mPeak + aPeak) * (params.throughput / params.shiftHours * 0.3)
    return Math.max(20, val + (Math.random() * 50 - 25))
  })

  const redLineData = labels.map(() => redLine + (Math.random() * 10 - 5))

  const option = {
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: labels,
      axisLine: { lineStyle: { color: '#e5e7eb' } },
      axisLabel: { color: '#6b7280', fontSize: 10 }
    },
    yAxis: {
      type: 'value',
      name: '作业量 (箱/时)',
      nameTextStyle: { color: '#9ca3af', fontSize: 10 },
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#f3f4f6' } },
      axisLabel: { color: '#6b7280', fontSize: 10 }
    },
    series: [
      {
        name: '预计作业负荷',
        type: 'line',
        data: demandData,
        smooth: true,
        lineStyle: { color: '#6366f1', width: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(99, 102, 241, 0.2)' },
              { offset: 1, color: 'rgba(99, 102, 241, 0)' }
            ]
          }
        },
        symbol: 'circle',
        symbolSize: 4
      },
      {
        name: '设备处理红线',
        type: 'line',
        data: redLineData,
        lineStyle: { color: '#f43f5e', width: 3 },
        symbol: 'none'
      }
    ]
  }

  chartInstance.setOption(option)
}

// 监听步骤变化，重新渲染图表
watch(currentStep, (val) => {
  if (val === 2 && currentScheme.value) {
    nextTick(() => {
      const scheme = currentScheme.value
      const capRef = scheme.items.find(i => i.category === '分拣设备' || i.category === '存取设备')
      const redLine = capRef.cap * capRef.count * (params.utilization / 100)
      renderChart(redLine)
    })
  }
})

// 窗口resize时重新渲染
onMounted(() => {
  window.addEventListener('resize', () => {
    if (chartInstance) {
      chartInstance.resize()
    }
  })
})
</script>

<style scoped>
.warehouse-equipment {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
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

/* 步骤条 */
.steps-bar {
  display: flex;
  justify-content: center;
  gap: 48px;
  margin-bottom: 24px;
}

.step-item {
  padding-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #9ca3af;
  border-bottom: 3px solid transparent;
  transition: all 0.3s;
}

.step-item.active {
  color: #4f46e5;
  border-bottom-color: #4f46e5;
}

.step-num {
  margin-right: 4px;
}

/* 配置表单 */
.config-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.config-card {
  height: fit-content;
}

.card-title {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.card-title.primary {
  color: #4f46e5;
}

.budget-input :deep(.el-input__inner) {
  font-size: 18px;
  font-weight: 700;
  color: #4f46e5;
}

.util-input :deep(.el-input__inner) {
  font-weight: 700;
  color: #f97316;
}

.action-center {
  text-align: center;
  padding: 16px 0;
}

.action-center .el-button {
  padding: 16px 48px;
  font-size: 15px;
  border-radius: 12px;
}

/* 步骤2：方案匹配 */
.section-title {
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 16px;
}

.scheme-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.scheme-card {
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.2s;
}

.scheme-card:hover {
  border-color: #a5b4fc;
}

.scheme-card.selected {
  border-color: #4f46e5;
  background: rgba(79, 70, 229, 0.03);
}

.scheme-title {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: #4f46e5;
  margin-bottom: 8px;
}

.scheme-cost {
  font-size: 24px;
  font-weight: 800;
  color: #1e293b;
}

.scheme-ratio {
  font-size: 10px;
  color: #94a3b8;
  margin-top: 8px;
}

.detail-card {
  margin-bottom: 20px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-title {
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  color: #374151;
}

.detail-hint {
  display: block;
  font-size: 10px;
  color: #9ca3af;
  margin-top: 2px;
}

.total-row {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: rgba(79, 70, 229, 0.05);
  margin-top: 1px;
}

.total-row span:first-child {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #312e81;
}

.total-value {
  font-size: 18px;
  font-weight: 800;
  color: #312e81;
  letter-spacing: -0.5px;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 16px;
}

.action-buttons .el-button {
  padding: 12px 32px;
}

/* 步骤3：仿真报告 */
.report-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 16px;
}

.report-title {
  font-size: 20px;
  font-weight: 800;
  color: #0f172a;
  text-transform: uppercase;
  letter-spacing: -0.5px;
  margin: 0;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 20px;
}

.dashboard-item {
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.dash-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  color: #9ca3af;
  margin-bottom: 4px;
}

.dash-value {
  font-size: 24px;
  font-weight: 800;
  color: #1e293b;
}

.dash-value span {
  font-size: 10px;
  font-weight: 500;
  color: #6b7280;
}

.chart-analysis-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 16px;
}

.chart-card {
  min-height: 400px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
}

.chart-title .dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.chart-title .dot.indigo { background: #6366f1; }

.legend {
  display: flex;
  gap: 16px;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.legend-item .line {
  width: 12px;
  height: 2px;
}

.legend-item .line.indigo { background: #6366f1; }
.legend-item .line.red { background: #f43f5e; }

.chart-container {
  height: 320px;
}

.analysis-column {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.bottleneck-card {
  background: white;
}

.bottleneck-title {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
}

.bottleneck-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.bottleneck-item {
  padding-left: 12px;
  border-left: 3px solid;
}

.bottleneck-item.indigo { border-left-color: #6366f1; }
.bottleneck-item.orange { border-left-color: #f97316; }

.bn-label {
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 4px;
}

.bottleneck-item.indigo .bn-label { color: #4f46e5; }
.bottleneck-item.orange .bn-label { color: #ea580c; }

.bn-desc {
  font-size: 13px;
  color: #4b5563;
  line-height: 1.5;
}

.env-title {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
}

.env-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.env-row {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #64748b;
}

.env-value {
  font-weight: 700;
  color: #0f172a;
}

@media (max-width: 1200px) {
  .config-grid {
    grid-template-columns: 1fr;
  }

  .scheme-cards {
    grid-template-columns: 1fr;
  }

  .dashboard-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .chart-analysis-grid {
    grid-template-columns: 1fr;
  }
}
</style>
