<template>
  <div class="equipment-page">
    <!-- 页面头部 -->
    <header class="page-header">
      <div class="breadcrumb">
        <span class="text-muted">智能仓储管理</span>
        <el-icon><ArrowRight /></el-icon>
        <span class="current">设备配置与诊断</span>
      </div>
      <div class="step-indicator">
        <div class="step-item" :class="{ active: currentStep === 1, done: currentStep > 1 }">
          <span class="dot"></span>
          <span class="label">1. 参数输入</span>
        </div>
        <div class="step-line"></div>
        <div class="step-item" :class="{ active: currentStep === 2, done: currentStep > 2 }">
          <span class="dot"></span>
          <span class="label">2. 设备匹配</span>
        </div>
        <div class="step-line"></div>
        <div class="step-item" :class="{ active: currentStep === 3 }">
          <span class="dot"></span>
          <span class="label">3. 报告与诊断</span>
        </div>
      </div>
    </header>

    <div class="content-viewport">
      <!-- STEP 1: 参数配置 -->
      <section v-show="currentStep === 1" class="step-section">
        <div class="config-card">
          <div class="card-header-blue">
            <h2>基础业务参数配置</h2>
            <p>请输入产品特性及仓库物理条件</p>
          </div>

          <div class="card-body">
            <div class="config-grid">
              <!-- 左侧：物理环境与成本 -->
              <div class="config-section">
                <h3 class="section-title blue">物理环境与成本</h3>
                <div class="form-grid">
                  <div class="form-item">
                    <label>单箱重量 (kg)</label>
                    <el-input-number v-model="params.weight" :min="0.1" :max="500" :precision="1" placeholder="待输入" controls-position="right" />
                  </div>
                  <div class="form-item">
                    <label>仓库净高 (m)</label>
                    <el-input-number v-model="params.height" :min="3" :max="30" :precision="1" placeholder="待输入" controls-position="right" />
                  </div>
                  <div class="form-item">
                    <label>作业面积 (㎡)</label>
                    <el-input-number v-model="params.area" :min="100" :max="100000" placeholder="待输入" controls-position="right" />
                  </div>
                  <div class="form-item">
                    <label class="text-primary">采购总预算约束 (元)</label>
                    <el-input-number v-model="params.budget" :min="0" :max="100000000" :step="100000" placeholder="不填则无约束" controls-position="right" class="budget-input" />
                  </div>
                </div>
              </div>

              <!-- 右侧：吞吐量与排班 -->
              <div class="config-section">
                <h3 class="section-title green">吞吐量与排班</h3>
                <div class="form-grid">
                  <div class="form-item">
                    <label>日均入库量 (箱)</label>
                    <el-input-number v-model="params.inbound" :min="0" :max="100000" placeholder="待输入" controls-position="right" />
                  </div>
                  <div class="form-item">
                    <label>日均出库量 (箱)</label>
                    <el-input-number v-model="params.outbound" :min="0" :max="100000" placeholder="待输入" controls-position="right" />
                  </div>
                  <div class="form-item">
                    <label>班次工作时长 (h)</label>
                    <el-input-number v-model="params.hours" :min="4" :max="12" controls-position="right" />
                  </div>
                  <div class="form-item">
                    <label>班次数</label>
                    <el-select v-model="params.shifts">
                      <el-option :value="1" label="单班" />
                      <el-option :value="2" label="双班" />
                      <el-option :value="3" label="三班" />
                    </el-select>
                  </div>
                </div>
                <div class="form-item full">
                  <label>作业精度</label>
                  <el-select v-model="params.precision">
                    <el-option value="normal" label="一般精度要求" />
                    <el-option value="high" label="高精度要求 (批次追溯)" />
                  </el-select>
                </div>
              </div>
            </div>
          </div>

          <div class="card-footer">
            <el-button type="primary" size="large" @click="goToStep2">
              下一步：匹配设备
            </el-button>
          </div>
        </div>
      </section>

      <!-- STEP 2: 设备选型 -->
      <section v-show="currentStep === 2" class="step-section">
        <div class="selection-layout">
          <!-- 设备目录 -->
          <div class="catalog-area">
            <div class="catalog-grid">
              <div v-for="cat in categories" :key="cat" class="catalog-card">
                <div class="catalog-header">{{ cat }}</div>
                <div class="catalog-items">
                  <div
                    v-for="equip in getEquipmentByCategory(cat)"
                    :key="equip.id"
                    class="equip-item"
                    :class="{ selected: selected[equip.id] }"
                  >
                    <div class="equip-info" @click="toggleEquipment(equip.id)">
                      <div class="equip-icon" :class="{ active: selected[equip.id] }">
                        <el-icon><component :is="equip.icon" /></el-icon>
                      </div>
                      <div class="equip-text">
                        <p class="equip-name">{{ equip.name }}</p>
                        <p class="equip-cost">¥{{ equip.cost.toLocaleString() }}</p>
                      </div>
                    </div>
                    <el-input-number
                      v-if="selected[equip.id]"
                      v-model="selected[equip.id]"
                      :min="1"
                      :max="100"
                      size="small"
                      controls-position="right"
                      @change="calcTotal"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 汇总面板 -->
          <div class="summary-panel">
            <div class="summary-card">
              <p class="summary-label">当前采购预估</p>
              <h4 class="summary-total">¥ {{ totalCost.toLocaleString() }}</h4>
              <div v-if="params.budget" class="budget-progress">
                <div class="budget-info">
                  <span>预算占用</span>
                  <span>{{ budgetPercent }}%</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" :style="{ width: Math.min(budgetPercent, 100) + '%' }" :class="{ over: budgetPercent > 100 }"></div>
                </div>
              </div>
              <div class="summary-actions">
                <el-button type="primary" @click="goToStep3" :disabled="Object.keys(selected).length === 0" style="width:100%;margin:0;border-radius:12px;">生成分析报告</el-button>
                <el-button @click="currentStep = 1" style="width:100%;margin:0;border-radius:12px;">返回修改参数</el-button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- STEP 3: 报告 -->
      <section v-show="currentStep === 3" class="step-section">
        <div class="report-header">
          <h2>仿真选型分析报告</h2>
          <el-button type="primary" @click="handlePrint" :icon="Download">导出PDF</el-button>
        </div>

        <!-- 打印区域 -->
        <div ref="printAreaRef" class="print-area">
          <!-- 报告标题 -->
          <div class="pdf-header">
            <h1>仓储设备选型分析报告</h1>
            <p>生成日期：{{ systemStore.systemDate }}</p>
          </div>

          <!-- 业务参数摘要 -->
          <div class="report-card">
            <h3 class="card-title">业务参数摘要</h3>
            <div class="params-grid">
              <div class="param-item">
                <span class="param-label">单箱重量</span>
                <span class="param-value">{{ params.weight || '-' }} kg</span>
              </div>
              <div class="param-item">
                <span class="param-label">仓库净高</span>
                <span class="param-value">{{ params.height || '-' }} m</span>
              </div>
              <div class="param-item">
                <span class="param-label">作业面积</span>
                <span class="param-value">{{ params.area?.toLocaleString() || '-' }} m²</span>
              </div>
              <div class="param-item">
                <span class="param-label">采购预算</span>
                <span class="param-value">{{ params.budget ? '¥' + params.budget.toLocaleString() : '无约束' }}</span>
              </div>
              <div class="param-item">
                <span class="param-label">日入库量</span>
                <span class="param-value">{{ params.inbound?.toLocaleString() || '-' }} 件</span>
              </div>
              <div class="param-item">
                <span class="param-label">日出库量</span>
                <span class="param-value">{{ params.outbound?.toLocaleString() || '-' }} 件</span>
              </div>
            </div>
          </div>

          <!-- 成本分析 -->
          <div class="report-card">
            <h3 class="card-title">成本构成分析</h3>
            <div class="cost-analysis">
              <div class="chart-section">
                <div ref="costChartRef" class="cost-chart"></div>
              </div>
              <div class="table-section">
                <table class="cost-table">
                  <thead>
                    <tr>
                      <th>设备分类</th>
                      <th>采购成本</th>
                      <th>安装调试(5%)</th>
                      <th>小计</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="row in costSummary" :key="row.category">
                      <td>{{ row.category }}</td>
                      <td class="text-right">¥{{ row.purchase.toLocaleString() }}</td>
                      <td class="text-right">¥{{ row.install.toLocaleString() }}</td>
                      <td class="text-right text-bold">¥{{ row.total.toLocaleString() }}</td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colspan="3" class="text-right">合计</td>
                      <td class="text-right text-bold text-primary">¥{{ grandTotal.toLocaleString() }}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>

          <!-- 瓶颈核验 -->
          <div class="report-card">
            <h3 class="card-title">配置数量瓶颈核验</h3>
            <table class="bottleneck-table">
              <thead>
                <tr>
                  <th>设备名称</th>
                  <th>实配数量</th>
                  <th>建议数量</th>
                  <th>状态</th>
                  <th>优化建议</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in bottleneckData" :key="row.name">
                  <td>{{ row.name }}</td>
                  <td class="text-center text-bold">{{ row.realQty }}</td>
                  <td class="text-center">{{ row.suggestedQty }}</td>
                  <td class="text-center">
                    <span class="status-badge" :class="row.statusType">{{ row.status }}</span>
                  </td>
                  <td>{{ row.advice }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- 诊断区域 -->
          <div class="report-card">
            <h3 class="card-title">业务原则诊断</h3>
            <div class="diagnostic-grid">
              <div v-for="diag in diagnostics" :key="diag.title" class="diag-card">
                <div class="diag-header">
                  <span class="diag-title">{{ diag.title }}</span>
                  <span class="diag-icon" :class="diag.pass ? 'pass' : 'warn'">{{ diag.pass ? '✓' : '!' }}</span>
                </div>
                <p class="diag-verdict">{{ diag.verdict }}</p>
                <p class="diag-advice">{{ diag.advice }}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="report-actions">
          <el-button @click="currentStep = 1">重新配置</el-button>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { ArrowRight, Printer, Search, CircleCheck, CircleCheckFilled, WarningFilled, Van, Top, Cpu, Monitor, ShoppingCart, Grid, OfficeBuilding, Rank, Position, Lightning, More, Sort, Operation, Cellphone, Connection, Opportunity, Download } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import { useSystemStore } from '@/stores/system'

const systemStore = useSystemStore()

const currentStep = ref(1)

const params = reactive({
  weight: null,
  height: null,
  area: null,
  budget: null,
  inbound: null,
  outbound: null,
  hours: 8,
  shifts: 1,
  precision: 'normal'
})

// 设备数据库 - 直接存储组件引用
const equipmentDB = [
  { id: 'h_pal', name: '手动液压搬运车', cat: '搬运设备', cost: 2500, cap: 50, icon: Van },
  { id: 'f_counter', name: '电动平衡重叉车', cat: '搬运设备', cost: 95000, cap: 130, icon: Van },
  { id: 'f_reach', name: '电动前移式叉车 (中高位)', cat: '搬运设备', cost: 175000, cap: 110, icon: Top },
  { id: 'agv_jack', name: '潜伏式顶升AGV', cat: '搬运设备', cost: 180000, cap: 220, icon: Cpu },
  { id: 'agv_fork', name: '无人驾驶叉车 (AGV)', cat: '搬运设备', cost: 350000, cap: 150, icon: Monitor },
  { id: 'trolley', name: '手推车', cat: '搬运设备', cost: 1200, cap: 35, icon: ShoppingCart },
  { id: 'rack_std', name: '普通横梁货架 (组)', cat: '存取设备', cost: 1500, cap: 0, icon: Grid },
  { id: 'rack_vna', name: '高位窄巷道货架 (组)', cat: '存取设备', cost: 3200, cap: 0, icon: OfficeBuilding },
  { id: 'stacker', name: '单立柱堆垛机', cat: '存取设备', cost: 450000, cap: 180, icon: Rank },
  { id: 'shuttle4', name: '四向穿梭车', cat: '存取设备', cost: 110000, cap: 200, icon: Position },
  { id: 'smart_rack', name: '智能货架', cat: '存取设备', cost: 18000, cap: 0, icon: Lightning },
  { id: 'conv_roll', name: '动力滚筒输送线 (10m)', cat: '分拣设备', cost: 65000, cap: 450, icon: More },
  { id: 'sort_cross', name: '交叉带自动分拣机', cat: '分拣设备', cost: 950000, cap: 6500, icon: Sort },
  { id: 'sort_slider', name: '滑块式分拣机', cat: '分拣设备', cost: 450000, cap: 3500, icon: Operation },
  { id: 'pda', name: 'PDA (手持终端)', cat: '辅助设备', cost: 5500, cap: 100, icon: Cellphone },
  { id: 'rfid', name: 'RFID 读写器', cat: '辅助设备', cost: 42000, cap: 0, icon: Connection },
  { id: 'dps', name: '电子标签拣选', cat: '辅助设备', cost: 28000, cap: 180, icon: Opportunity }
]

const categories = ['搬运设备', '存取设备', '分拣设备', '辅助设备']
const selected = reactive({})

const getEquipmentByCategory = (cat) => equipmentDB.filter(e => e.cat === cat)

const toggleEquipment = (id) => {
  if (selected[id]) {
    delete selected[id]
  } else {
    selected[id] = 1
  }
  calcTotal()
}

const totalCost = ref(0)
const calcTotal = () => {
  let sum = 0
  for (const id in selected) {
    const equip = equipmentDB.find(e => e.id === id)
    if (equip) sum += equip.cost * selected[id]
  }
  totalCost.value = sum
}

const budgetPercent = computed(() => {
  if (!params.budget || params.budget <= 0) return 0
  const pct = Math.round((totalCost.value / params.budget) * 100)
  return Math.min(pct, 9999) // 限制最大显示
})

const goToStep2 = () => {
  if (!params.weight || !params.height || !params.inbound || !params.outbound) {
    ElMessage.warning('请填写关键业务参数')
    return
  }
  currentStep.value = 2
}

const goToStep3 = () => {
  if (Object.keys(selected).length === 0) {
    ElMessage.warning('请至少配置一项设备')
    return
  }
  currentStep.value = 3
  nextTick(() => renderCostChart())
}

const costSummary = computed(() => {
  const catCosts = { '搬运设备': 0, '存取设备': 0, '分拣设备': 0, '辅助设备': 0 }
  for (const id in selected) {
    const equip = equipmentDB.find(e => e.id === id)
    if (equip) catCosts[equip.cat] += equip.cost * selected[id]
  }
  return Object.entries(catCosts).map(([cat, val]) => ({
    category: cat,
    purchase: val,
    install: Math.round(val * 0.05),
    total: Math.round(val * 1.05)
  }))
})

const grandTotal = computed(() => costSummary.value.reduce((sum, row) => sum + row.total, 0))

const bottleneckData = computed(() => {
  const demand = (params.inbound || 0) + (params.outbound || 0)
  const results = []
  for (const id in selected) {
    const equip = equipmentDB.find(e => e.id === id)
    if (!equip) continue
    const realQty = selected[id]
    let suggestedQty = '-'
    let status = '辅助配置'
    let statusType = 'info'
    let advice = '符合逻辑。'
    if (equip.cap > 0) {
      const capacityPerUnit = equip.cap * params.hours * params.shifts * 0.75
      suggestedQty = Math.ceil(demand / capacityPerUnit)
      if (realQty < suggestedQty) {
        status = '数量缺口'; statusType = 'danger'; advice = `建议增加至 ${suggestedQty} 台。`
      } else if (realQty > suggestedQty + 2) {
        status = '配置冗余'; statusType = 'primary'; advice = '建议适当减配。'
      } else {
        status = '匹配达标'; statusType = 'success'
      }
    }
    results.push({ name: equip.name, realQty, suggestedQty, status, statusType, advice })
  }
  return results
})

const diagnostics = computed(() => {
  const demand = (params.inbound || 0) + (params.outbound || 0)
  let supply = 0
  for (const id in selected) {
    const equip = equipmentDB.find(e => e.id === id)
    if (equip && equip.cap > 0) supply += equip.cap * selected[id] * params.hours * params.shifts * 0.75
  }
  return [
    checkHeight(), checkCargo(), checkThroughput(demand, supply), checkBudget()
  ]
})

const checkHeight = () => {
  const h = params.height || 0
  if (h < 6 && (selected.f_reach || selected.rack_vna)) return { title: '空间利用', pass: false, verdict: '高度冗余', advice: '6m以下不建议配高位设备。' }
  if (h > 10 && !selected.stacker && !selected.rack_vna) return { title: '空间利用', pass: false, verdict: '效率损耗', advice: '高库房建议采用堆垛机。' }
  return { title: '空间利用', pass: true, verdict: '适配合理', advice: '垂直空间利用率正常。' }
}
const checkCargo = () => {
  const w = params.weight || 0
  if (w > 100 && (selected.h_pal || selected.trolley)) return { title: '负载匹配', pass: false, verdict: '劳动强度过大', advice: '重件建议采用机械叉车。' }
  return { title: '负载匹配', pass: true, verdict: '适配合理', advice: '设备载荷满足单箱重量。' }
}
const checkThroughput = (demand, supply) => {
  if (supply < demand) return { title: '吞吐匹配', pass: false, verdict: '能力不足', advice: '配置无法覆盖日均作业量。' }
  return { title: '吞吐匹配', pass: true, verdict: '匹配达标', advice: '作业能力覆盖日均吞吐。' }
}
const checkBudget = () => {
  if (!params.budget) return { title: '预算分析', pass: true, verdict: '无预算约束', advice: `当前方案成本 ¥${totalCost.value.toLocaleString()}` }
  const isOk = totalCost.value <= params.budget
  return { title: '预算分析', pass: isOk, verdict: isOk ? '预算达标' : '预算超支', advice: isOk ? `剩余：¥${(params.budget - totalCost.value).toLocaleString()}` : `超支：¥${(totalCost.value - params.budget).toLocaleString()}` }
}

const costChartRef = ref(null)
const printAreaRef = ref(null)
let costChart = null

const renderCostChart = () => {
  if (!costChartRef.value) return
  if (costChart) costChart.dispose()
  costChart = echarts.init(costChartRef.value)
  const data = costSummary.value.map(row => ({ name: row.category, value: row.total }))
  costChart.setOption({
    tooltip: { trigger: 'item', formatter: '{b}: ¥{c} ({d}%)' },
    legend: { orient: 'vertical', right: 10, top: 'center', textStyle: { fontSize: 12 } },
    series: [{ type: 'pie', radius: ['50%', '75%'], center: ['35%', '50%'], label: { show: false }, data, color: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'] }]
  })
}

const handlePrint = async () => {
  if (!printAreaRef.value) {
    ElMessage.warning('报告未准备好')
    return
  }
  ElMessage.info('正在生成PDF...')
  await nextTick()
  const canvas = await html2canvas(printAreaRef.value, { scale: 2, useCORS: true, backgroundColor: '#ffffff' })
  const imgData = canvas.toDataURL('image/png')
  const pdf = new jsPDF('p', 'mm', 'a4')
  const pdfWidth = pdf.internal.pageSize.getWidth()
  const pdfHeight = (canvas.height * pdfWidth) / canvas.width
  const pageHeight = pdf.internal.pageSize.getHeight()
  let heightLeft = pdfHeight
  let position = 0
  pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight)
  heightLeft -= pageHeight
  while (heightLeft > 0) {
    position -= pageHeight
    pdf.addPage()
    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight)
    heightLeft -= pageHeight
  }
  const fileName = `设备选型分析报告_${systemStore.systemDateISO}.pdf`
  pdf.save(fileName)
  ElMessage.success(`已导出: ${fileName}`)
}
const handleResize = () => { if (costChart) costChart.resize() }

onMounted(() => window.addEventListener('resize', handleResize))
onUnmounted(() => { window.removeEventListener('resize', handleResize); if (costChart) { costChart.dispose(); costChart = null } })
</script>

<style scoped>
.equipment-page { background: white; min-height: 100vh; margin: -24px; padding: 24px; }

.page-header { height: 56px; background: white; border-bottom: 1px solid #e5e7eb; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; }
.breadcrumb { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500; }
.breadcrumb .text-muted { color: #9ca3af; }
.breadcrumb .current { color: #1f2937; font-weight: 700; }

.step-indicator { display: flex; align-items: center; gap: 16px; }
.step-item { display: flex; align-items: center; gap: 6px; }
.step-item .dot { width: 10px; height: 10px; border-radius: 50%; background: #e5e7eb; }
.step-item.active .dot { background: #3b82f6; }
.step-item.done .dot { background: #10b981; }
.step-item .label { font-size: 11px; font-weight: 700; color: #9ca3af; }
.step-item.active .label { color: #374151; }
.step-line { width: 32px; height: 1px; background: #e5e7eb; }

.content-viewport { padding: 24px; padding-bottom: 40px; max-width: 1200px; margin: 0 auto; }
.step-section { animation: fadeIn 0.3s ease; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }

/* Step 1 */
.config-card { background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.05); }
.card-header-blue { background: linear-gradient(135deg, #1e40af, #3b82f6); padding: 24px 32px; color: white; }
.card-header-blue h2 { font-size: 22px; font-weight: 700; margin: 0 0 4px 0; }
.card-header-blue p { font-size: 13px; opacity: 0.8; margin: 0; }
.card-body { padding: 32px; }
.config-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; }
.config-section { }
.section-title { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; margin: 0 0 20px 0; padding-left: 12px; border-left: 3px solid; }
.section-title.blue { color: #3b82f6; border-color: #3b82f6; }
.section-title.green { color: #10b981; border-color: #10b981; }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.form-item { }
.form-item.full { grid-column: span 2; margin-top: 16px; }
.form-item label { display: block; font-size: 11px; font-weight: 700; color: #6b7280; margin-bottom: 6px; }
.form-item label.text-primary { color: #3b82f6; }
.form-item :deep(.el-input-number), .form-item :deep(.el-select) { width: 100%; }
.budget-input :deep(.el-input__inner) { color: #3b82f6; font-weight: 600; }
.card-footer { padding: 24px 32px; background: #f9fafb; border-top: 1px solid #f3f4f6; text-align: right; }
.card-footer .el-button { padding: 14px 40px; font-size: 15px; }

/* Step 2 */
.selection-layout { display: flex; gap: 24px; align-items: flex-start; }
.catalog-area { flex: 1; }
.catalog-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: stretch; }
.catalog-card { background: white; border-radius: 16px; border: 1px solid #e5e7eb; overflow: hidden; height: 100%; }
.catalog-header { background: #f8fafc; padding: 10px 16px; border-bottom: 1px solid #f3f4f6; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #6b7280; }
.catalog-items { padding: 12px; }
.equip-item { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; border-radius: 12px; border: 1px solid #f3f4f6; margin-bottom: 8px; cursor: pointer; transition: all 0.2s; }
.equip-item:hover { border-color: #bfdbfe; }
.equip-item.selected { border-color: #93c5fd; background: rgba(59,130,246,0.05); }
.equip-info { display: flex; align-items: center; gap: 10px; flex: 1; }
.equip-icon { width: 32px; height: 32px; border-radius: 8px; background: #f3f4f6; display: flex; align-items: center; justify-content: center; color: #9ca3af; font-size: 12px; }
.equip-icon.active { background: #3b82f6; color: white; }
.equip-name { font-size: 12px; font-weight: 600; color: #374151; margin: 0 0 2px 0; }
.equip-cost { font-size: 10px; color: #9ca3af; margin: 0; }
.equip-item :deep(.el-input-number) { width: 72px; }

.summary-panel { width: 280px; }
.summary-card { background: white; border-radius: 20px; padding: 24px; color: #1f2937; border: 1px solid #e5e7eb; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
.summary-label { font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #6b7280; margin: 0 0 8px 0; }
.summary-total { font-size: 28px; font-weight: 800; font-family: 'Menlo', monospace; margin: 0 0 16px 0; color: #1f2937; }
.budget-progress { margin-bottom: 24px; }
.budget-info { display: flex; justify-content: space-between; font-size: 10px; color: #6b7280; margin-bottom: 6px; }
.progress-bar { height: 6px; background: #e5e7eb; border-radius: 3px; overflow: hidden; }
.progress-fill { height: 100%; background: #3b82f6; transition: width 0.3s; border-radius: 3px; }
.progress-fill.over { background: #ef4444; }
.summary-actions { display: flex; flex-direction: column; gap: 12px; padding-top: 20px; border-top: 1px solid #e5e7eb; align-items: stretch; }
.summary-actions :deep(.el-button) { width: 100% !important; border-radius: 12px !important; padding: 12px 0 !important; font-weight: 600; box-sizing: border-box !important; margin: 0 !important; }
.summary-actions :deep(.el-button--primary) { background: #3b82f6; border-color: #3b82f6; }
.summary-actions :deep(.el-button--default) { background: white; border: 1px solid #e5e7eb; color: #374151; }

/* Step 3 */
.report-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.report-header h2 { font-size: 24px; font-weight: 800; color: #0f172a; margin: 0; padding-left: 16px; border-left: 6px solid #3b82f6; }

/* 打印区域 */
.print-area { background: white; border-radius: 12px; padding: 32px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); }

.pdf-header { text-align: center; padding-bottom: 24px; margin-bottom: 24px; border-bottom: 2px solid #e2e8f0; }
.pdf-header h1 { font-size: 24px; font-weight: 700; color: #1e293b; margin: 0 0 8px 0; }
.pdf-header p { font-size: 14px; color: #64748b; margin: 0; }

.report-card { background: #f8fafc; border-radius: 12px; padding: 24px; margin-bottom: 24px; border: 1px solid #e2e8f0; }
.report-card .card-title { font-size: 16px; font-weight: 700; color: #1e293b; margin: 0 0 20px 0; padding-bottom: 12px; border-bottom: 1px solid #e2e8f0; }

/* 参数摘要 */
.params-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.param-item { background: white; border-radius: 8px; padding: 16px; border: 1px solid #e2e8f0; }
.param-label { display: block; font-size: 12px; color: #64748b; margin-bottom: 4px; }
.param-value { font-size: 18px; font-weight: 700; color: #1e293b; }

/* 成本分析 */
.cost-analysis { display: grid; grid-template-columns: 1fr 1.5fr; gap: 24px; }
.cost-chart { height: 200px; }

/* 表格样式 */
.cost-table, .bottleneck-table { width: 100%; border-collapse: collapse; font-size: 14px; }
.cost-table th, .cost-table td, .bottleneck-table th, .bottleneck-table td { padding: 12px; border: 1px solid #e2e8f0; }
.cost-table th, .bottleneck-table th { background: #f1f5f9; font-weight: 600; color: #475569; text-align: left; }
.cost-table tbody tr:nth-child(even), .bottleneck-table tbody tr:nth-child(even) { background: white; }
.cost-table tfoot td { background: #f1f5f9; font-weight: 600; }
.text-right { text-align: right; }
.text-center { text-align: center; }
.text-bold { font-weight: 700; }
.text-primary { color: #3b82f6; }

/* 状态徽章 */
.status-badge { display: inline-block; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; }
.status-badge.success { background: #dcfce7; color: #166534; }
.status-badge.danger { background: #fee2e2; color: #991b1b; }
.status-badge.primary { background: #dbeafe; color: #1e40af; }
.status-badge.info { background: #e0e7ff; color: #3730a3; }

/* 诊断区域 */
.diagnostic-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.diag-card { background: white; border-radius: 8px; padding: 16px; border: 1px solid #e2e8f0; }
.diag-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.diag-title { font-size: 11px; font-weight: 700; text-transform: uppercase; color: #64748b; }
.diag-icon { width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; }
.diag-icon.pass { background: #dcfce7; color: #166534; }
.diag-icon.warn { background: #fef3c7; color: #92400e; }
.diag-verdict { font-size: 16px; font-weight: 700; color: #1e293b; margin: 0 0 4px 0; }
.diag-advice { font-size: 12px; color: #64748b; margin: 0; line-height: 1.5; }

.report-actions { text-align: center; padding: 20px 0; }

@media (max-width: 1024px) {
  .config-grid { grid-template-columns: 1fr; gap: 32px; }
  .selection-layout { flex-direction: column; }
  .summary-panel { width: 100%; }
  .summary-card { position: static; }
  .catalog-grid { grid-template-columns: 1fr; }
  .cost-analysis { grid-template-columns: 1fr; }
  .diagnostic-grid { grid-template-columns: repeat(2, 1fr); }
  .params-grid { grid-template-columns: repeat(2, 1fr); }
}
</style>
