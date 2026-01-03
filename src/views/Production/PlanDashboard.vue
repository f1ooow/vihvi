<template>
  <div class="plan-dashboard page-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>生产计划看板</h2>
      <p class="subtitle">实时监控生产进度，设置预警阈值，查看统计数据与趋势分析</p>
    </div>

    <!-- Tab切换 -->
    <div class="tab-buttons">
      <el-button :type="activeTab === 'progress' ? 'primary' : 'default'" @click="activeTab = 'progress'">
        查看生产进度
      </el-button>
      <el-button :type="activeTab === 'threshold' ? 'primary' : 'default'" @click="activeTab = 'threshold'">
        设置数据阈值
      </el-button>
    </div>

    <!-- 查看生产进度 -->
    <div v-show="activeTab === 'progress'">
      <!-- 筛选条件 -->
      <el-card class="filter-card">
        <el-form :inline="true" :model="filterForm">
          <el-form-item label="产品编号">
            <el-input v-model="filterForm.code" placeholder="请输入产品编号" clearable style="width: 140px" />
          </el-form-item>
          <el-form-item label="产品名称">
            <el-input v-model="filterForm.name" placeholder="请输入产品名称" clearable style="width: 160px" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchProgress"><el-icon><Search /></el-icon> 查询</el-button>
            <el-button @click="resetFilter"><el-icon><RefreshLeft /></el-icon> 重置</el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <!-- 统计卡片 -->
      <div class="plan-stat-cards">
        <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-value primary">{{ stats.totalPlans }}</div>
              <div class="stat-label">计划总数</div>
            </div>
            <el-icon :size="40" class="stat-icon primary"><Document /></el-icon>
          </el-card>
        <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-value warning">{{ stats.inProgress }}</div>
              <div class="stat-label">进行中</div>
            </div>
            <el-icon :size="40" class="stat-icon warning"><Loading /></el-icon>
          </el-card>
        <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-value success">{{ stats.completed }}</div>
              <div class="stat-label">已完成</div>
            </div>
            <el-icon :size="40" class="stat-icon success"><CircleCheckFilled /></el-icon>
          </el-card>
        <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-value danger">{{ stats.delayed }}</div>
              <div class="stat-label">异常/延误</div>
            </div>
            <el-icon :size="40" class="stat-icon danger"><WarningFilled /></el-icon>
          </el-card>
      </div>

      <!-- 生产计划趋势图 -->
      <el-card class="chart-card">
        <template #header>
          <span class="card-title-bar">生产计划趋势图</span>
        </template>
        <div ref="trendChartRef" style="height: 300px"></div>
      </el-card>

      <!-- 生产计划明细表 -->
      <el-card class="form-card">
        <template #header>
          <div class="card-header-flex">
            <span class="card-title-bar">生产计划明细表</span>
            <el-button size="small" @click="exportDetail"><el-icon><Download /></el-icon> 导出</el-button>
          </div>
        </template>
        <el-table :data="paginatedDetailData" stripe border style="width: 100%">
          <el-table-column prop="planNo" label="计划编号" min-width="150" show-overflow-tooltip />
          <el-table-column prop="productCode" label="产品编号" min-width="100" show-overflow-tooltip />
          <el-table-column prop="productName" label="产品名称" min-width="160" show-overflow-tooltip />
          <el-table-column prop="planQty" label="计划数量" min-width="90" align="right" />
          <el-table-column prop="actualQty" label="实际数量" min-width="90" align="right" />
          <el-table-column label="完成率" min-width="120">
            <template #default="{ row }">
              <el-progress :percentage="row.rate" :stroke-width="12" :status="getProgressStatus(row.rate)" />
            </template>
          </el-table-column>
          <el-table-column prop="startDate" label="计划开始" min-width="110" align="center" />
          <el-table-column prop="endDate" label="计划结束" min-width="110" align="center" />
          <el-table-column label="状态" min-width="80" align="center">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-section">
          <span class="pagination-info">共 {{ detailData.length }} 条记录</span>
          <el-pagination v-model:current-page="detailPage" :page-size="10" :total="detailData.length" layout="prev, pager, next" />
        </div>
      </el-card>

      <!-- 生产状态监控表 -->
      <el-card class="form-card">
        <template #header>
          <span class="card-title-bar">生产状态监控表</span>
        </template>
        <el-table :data="monitorData" stripe border style="width: 100%">
          <el-table-column prop="productCode" label="产品编号" min-width="100" show-overflow-tooltip />
          <el-table-column prop="productName" label="产品名称" min-width="160" show-overflow-tooltip />
          <el-table-column prop="planQty" label="计划产量" min-width="90" align="right" />
          <el-table-column prop="actualQty" label="实际产量" min-width="90" align="right" />
          <el-table-column label="偏差率" min-width="90" align="right">
            <template #default="{ row }">
              <span :class="getDeviationClass(row.deviation)">{{ row.deviation }}</span>
            </template>
          </el-table-column>
          <el-table-column label="预警状态" min-width="90" align="center">
            <template #default="{ row }">
              <el-tag :type="row.alertType" size="small">{{ row.alertText }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="abnormal" label="异常信息" min-width="160" show-overflow-tooltip />
          <el-table-column label="决策建议" min-width="100" align="center" fixed="right">
            <template #default="{ row }">
              <el-button v-if="row.hasDecision" type="primary" link @click="showDecision(row)">
                <el-icon><View /></el-icon> 查看
              </el-button>
              <span v-else>-</span>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 设置数据阈值 -->
    <div v-show="activeTab === 'threshold'">
      <!-- 物资消耗与物流参数 -->
      <el-card class="form-card">
        <template #header>
          <span class="card-title-bar">物资消耗与物流参数</span>
        </template>
        <div class="search-section">
          <el-form :inline="true">
            <el-form-item label="产品编号">
              <el-input v-model="thresholdSearch.code" placeholder="请输入产品编号" clearable style="width: 140px" />
            </el-form-item>
            <el-form-item label="产品名称">
              <el-input v-model="thresholdSearch.name" placeholder="请输入产品名称" clearable style="width: 160px" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="searchThreshold"><el-icon><Search /></el-icon> 查询</el-button>
              <el-button @click="resetThresholdSearch"><el-icon><RefreshLeft /></el-icon> 重置</el-button>
            </el-form-item>
          </el-form>
        </div>
        <el-table :data="paginatedThresholdData" stripe border style="width: 100%">
          <el-table-column prop="productCode" label="产品编号" min-width="120" show-overflow-tooltip />
          <el-table-column prop="productName" label="产品名称" min-width="200" show-overflow-tooltip />
          <el-table-column prop="dailyConsume" label="日均消耗量" min-width="110" align="right" />
          <el-table-column prop="safetyStock" label="安全库存" min-width="100" align="right" />
          <el-table-column prop="leadTime" label="采购提前期(天)" min-width="130" align="right" />
          <el-table-column prop="transitTime" label="运输时间(天)" min-width="120" align="right" />
          <el-table-column label="操作" min-width="100" align="center" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link @click="editThreshold(row)"><el-icon><Edit /></el-icon> 编辑</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-section">
          <span class="pagination-info">共 {{ filteredThresholdData.length }} 条记录</span>
          <el-pagination v-model:current-page="thresholdPage" :page-size="10" :total="filteredThresholdData.length" layout="prev, pager, next" />
        </div>
      </el-card>

      <!-- 预警阈值配置 -->
      <el-card class="form-card">
        <template #header>
          <div class="card-header-flex">
            <span class="card-title-bar">预警阈值配置</span>
            <el-button type="primary" size="small" @click="saveThresholdConfig"><el-icon><Check /></el-icon> 保存配置</el-button>
          </div>
        </template>
        <el-form :model="thresholdConfig" label-width="180px">
          <el-divider content-position="left">库存管理</el-divider>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="库存下限预警(%)">
                <el-input-number v-model="thresholdConfig.stockLowerLimit" :min="0" :max="100" style="width: 200px" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="库存上限预警(%)">
                <el-input-number v-model="thresholdConfig.stockUpperLimit" :min="0" :max="500" style="width: 200px" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-divider content-position="left">生产管理</el-divider>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="进度偏差率-黄色预警(%)">
                <el-input-number v-model="thresholdConfig.progressYellow" :min="0" :max="100" style="width: 200px" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="进度偏差率-红色预警(%)">
                <el-input-number v-model="thresholdConfig.progressRed" :min="0" :max="100" style="width: 200px" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-divider content-position="left">调整动作</el-divider>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="库存过低调整动作">
                <el-input v-model="thresholdConfig.stockLowAction" placeholder="如：紧急联系供应商加急配送" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="库存过高调整动作">
                <el-input v-model="thresholdConfig.stockHighAction" placeholder="如：暂停新订单，优化仓储布局" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="进度异常调整动作">
                <el-input v-model="thresholdConfig.progressAction" placeholder="如：暂停生产，排查设备和流程问题" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-card>

      <!-- 导出预警报告 -->
      <el-card class="form-card">
        <template #header>
          <span class="card-title-bar">导出预警报告</span>
        </template>
        <div style="display: flex; gap: 12px;">
          <el-button type="primary" @click="exportAlertReport('excel')"><el-icon><Download /></el-icon> 导出Excel报告</el-button>
          <el-button @click="exportAlertReport('pdf')"><el-icon><Document /></el-icon> 导出PDF报告</el-button>
        </div>
      </el-card>
    </div>

    <!-- 动态调整决策弹窗 -->
    <el-dialog v-model="decisionDialogVisible" title="动态调整决策表" width="800px">
      <el-table :data="decisionData" border>
        <el-table-column prop="strategy" label="策略选项" min-width="180" />
        <el-table-column prop="cost" label="成本" min-width="140" />
        <el-table-column prop="result" label="时效/后果" min-width="300" />
      </el-table>
    </el-dialog>

    <!-- 预警报告打印模板(隐藏) -->
    <div ref="alertReportRef" class="alert-report-print">
      <h2 class="alert-report-title">生产预警报告</h2>
      <p class="alert-report-meta">生成日期：{{ systemStore.systemDateISO }}</p>
      <table class="alert-report-table">
        <thead>
          <tr>
            <th>产品编号</th>
            <th>产品名称</th>
            <th>计划产量</th>
            <th>实际产量</th>
            <th>偏差率</th>
            <th>预警状态</th>
            <th>异常信息</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in monitorData" :key="row.productCode">
            <td>{{ row.productCode }}</td>
            <td>{{ row.productName }}</td>
            <td>{{ row.planQty }}</td>
            <td>{{ row.actualQty }}</td>
            <td>{{ row.deviation }}</td>
            <td>{{ row.alertText }}</td>
            <td>{{ row.abnormal }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, shallowRef, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { Search, RefreshLeft, Download, Document, Check, View, Edit, Loading, CircleCheckFilled, WarningFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useSystemStore } from '@/stores/system'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import * as echarts from 'echarts'

const systemStore = useSystemStore()

// Tab切换
const activeTab = ref('progress')

// 筛选表单
const filterForm = ref({ code: '', name: '' })
const searchProgress = () => {}
const resetFilter = () => { filterForm.value = { code: '', name: '' } }

// 统计数据
const stats = ref({ totalPlans: 12, inProgress: 5, completed: 6, delayed: 1 })

// 趋势图
const trendChartRef = ref(null)
const trendChart = shallowRef(null)

// 预警报告打印容器
const alertReportRef = ref(null)

// 构建趋势图配置
function buildTrendOption(year) {
  return {
    tooltip: { trigger: 'axis' },
    legend: { data: ['计划产量', '实际产量'] },
    xAxis: { type: 'category', data: [`${year}-01-18`, `${year}-01-19`, `${year}-01-20`, `${year}-01-21`, `${year}-01-22`, `${year}-01-23`, `${year}-01-24`] },
    yAxis: { type: 'value', name: '产量(套)' },
    series: [
      { name: '计划产量', type: 'line', data: [2000, 2000, 2000, 2000, 2000, 2000, 2000], smooth: true },
      { name: '实际产量', type: 'line', data: [1850, 1950, 2100, 1800, 2050, 1900, 2000], smooth: true }
    ]
  }
}

// 确保图表实例存在
async function ensureChart() {
  await nextTick()
  if (!trendChartRef.value) return
  trendChart.value = echarts.getInstanceByDom(trendChartRef.value) ?? echarts.init(trendChartRef.value)
}

// 渲染趋势图
function renderTrend() {
  if (!trendChart.value) return
  trendChart.value.setOption(buildTrendOption(systemStore.systemYear), { notMerge: true })
}

// 处理窗口resize
const handleResize = () => trendChart.value?.resize()

onMounted(async () => {
  await ensureChart()
  renderTrend()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  trendChart.value?.dispose()
  trendChart.value = null
})

// 监听年份变化，更新图表
watch(() => systemStore.systemYear, async () => {
  await ensureChart()
  renderTrend()
}, { flush: 'post' })

// 构建明细数据
function buildDetailData(year) {
  return [
    { planNo: `SCP${year}01220001`, productCode: 'Ct95221', productName: '漳州风味·农家优选礼盒', planQty: 2500, actualQty: 2100, rate: 84, startDate: `${year}-01-18`, endDate: `${year}-01-22`, status: '进行中' },
    { planNo: `SCP${year}01220002`, productCode: 'Ct95222', productName: '黄金砂糖橘·如意分享装', planQty: 1875, actualQty: 1875, rate: 100, startDate: `${year}-01-18`, endDate: `${year}-01-21`, status: '已完成' },
    { planNo: `SCP${year}01220003`, productCode: 'Ct95223', productName: '智利进口车厘子 (双J双斤装)', planQty: 912, actualQty: 750, rate: 82, startDate: `${year}-01-19`, endDate: `${year}-01-23`, status: '进行中' },
    { planNo: `SCP${year}01220004`, productCode: 'Ct95225', productName: '团圆福气全家欢蔬菜大礼包', planQty: 2155, actualQty: 2155, rate: 100, startDate: `${year}-01-17`, endDate: `${year}-01-20`, status: '已完成' },
    { planNo: `SCP${year}01220005`, productCode: 'Ct95228', productName: '半成品净菜组合', planQty: 2922, actualQty: 1500, rate: 51, startDate: `${year}-01-20`, endDate: `${year}-01-25`, status: '延误' }
  ]
}

// 明细数据（响应年份变化）
const detailPage = ref(1)
const detailData = computed(() => buildDetailData(systemStore.systemYear))

const paginatedDetailData = computed(() => {
  const start = (detailPage.value - 1) * 10
  return detailData.value.slice(start, start + 10)
})

const getProgressStatus = (rate) => {
  if (rate >= 100) return 'success'
  if (rate >= 80) return ''
  if (rate >= 50) return 'warning'
  return 'exception'
}

const getStatusType = (status) => {
  const map = { '待开始': 'info', '进行中': 'primary', '已完成': 'success', '延误': 'danger' }
  return map[status] || 'info'
}

// 监控数据
const monitorData = ref([
  { productCode: 'Ct95221', productName: '漳州风味·农家优选礼盒', planQty: 2500, actualQty: 2100, deviation: '-16%', alertType: 'danger', alertText: '红色预警', abnormal: '包装产线故障，效率降至80%', hasDecision: true },
  { productCode: 'Ct95222', productName: '黄金砂糖橘·如意分享装', planQty: 1875, actualQty: 1875, deviation: '0%', alertType: 'success', alertText: '正常', abnormal: '-', hasDecision: false },
  { productCode: 'Ct95223', productName: '智利进口车厘子 (双J双斤装)', planQty: 912, actualQty: 750, deviation: '-18%', alertType: 'warning', alertText: '黄色预警', abnormal: '原料到货延迟1天', hasDecision: true },
  { productCode: 'Ct95228', productName: '半成品净菜组合', planQty: 2922, actualQty: 1500, deviation: '-49%', alertType: 'danger', alertText: '红色预警', abnormal: '寒潮封路，紫菜延误3天', hasDecision: true }
])

const getDeviationClass = (deviation) => {
  const val = parseInt(deviation)
  if (val <= -10) return 'text-danger'
  if (val < 0) return 'text-warning'
  return ''
}

// 决策弹窗
const decisionDialogVisible = ref(false)
const decisionData = ref([
  { strategy: '策略A：等待原产地恢复', cost: '成本0元', result: '需等待3天，导致1300套礼盒延迟交付。平台罚款：50元/单。' },
  { strategy: '策略B：温州基地紧急调货', cost: '运费溢价：+2元/kg', result: '空运当天可达。需调货量：1300套×0.2kg=260kg。' },
  { strategy: '策略C：生产外包', cost: '加工费溢价：+5元/套', result: '外协厂产能充足，可当日完成700套缺口。' },
  { strategy: '策略D：推迟交付', cost: '赔偿金：10元/套', result: '需与客户协商，存在退单风险。' }
])

const showDecision = () => { decisionDialogVisible.value = true }

// 阈值设置
const thresholdSearch = ref({ code: '', name: '' })
const thresholdPage = ref(1)

const thresholdData = ref([
  { productCode: 'Ct95221', productName: '漳州风味·农家优选礼盒', dailyConsume: 500, safetyStock: 1000, leadTime: 3, transitTime: 1 },
  { productCode: 'Ct95222', productName: '黄金砂糖橘·如意分享装', dailyConsume: 375, safetyStock: 750, leadTime: 2, transitTime: 1 },
  { productCode: 'Ct95223', productName: '智利进口车厘子 (双J双斤装)', dailyConsume: 180, safetyStock: 360, leadTime: 7, transitTime: 2 },
  { productCode: 'Ct95224', productName: '农家土鸡蛋·五谷杂粮组合', dailyConsume: 330, safetyStock: 660, leadTime: 2, transitTime: 1 },
  { productCode: 'Ct95225', productName: '团圆福气全家欢蔬菜大礼包', dailyConsume: 430, safetyStock: 860, leadTime: 1, transitTime: 1 },
  { productCode: 'Ct95226', productName: '精选有机时令蔬菜篮 (8味)', dailyConsume: 190, safetyStock: 380, leadTime: 1, transitTime: 1 },
  { productCode: 'Ct95227', productName: '闽南红柚·红红火火礼盒', dailyConsume: 240, safetyStock: 480, leadTime: 2, transitTime: 1 },
  { productCode: 'Ct95228', productName: '半成品净菜组合', dailyConsume: 580, safetyStock: 1160, leadTime: 1, transitTime: 1 },
  { productCode: 'Ct95229', productName: '农家粗粮杂粮大礼包', dailyConsume: 300, safetyStock: 600, leadTime: 3, transitTime: 1 },
  { productCode: 'Ct95230', productName: '野生干货菌菇礼包', dailyConsume: 40, safetyStock: 80, leadTime: 5, transitTime: 2 }
])

const filteredThresholdData = computed(() => {
  return thresholdData.value.filter(item => {
    const codeMatch = !thresholdSearch.value.code || item.productCode.toLowerCase().includes(thresholdSearch.value.code.toLowerCase())
    const nameMatch = !thresholdSearch.value.name || item.productName.includes(thresholdSearch.value.name)
    return codeMatch && nameMatch
  })
})

const paginatedThresholdData = computed(() => {
  const start = (thresholdPage.value - 1) * 10
  return filteredThresholdData.value.slice(start, start + 10)
})

const searchThreshold = () => { thresholdPage.value = 1 }
const resetThresholdSearch = () => { thresholdSearch.value = { code: '', name: '' }; thresholdPage.value = 1 }
const editThreshold = (row) => { ElMessage.info(`编辑阈值: ${row.productName}`) }

// 阈值配置
const thresholdConfig = ref({
  stockLowerLimit: 20,
  stockUpperLimit: 150,
  progressYellow: 5,
  progressRed: 10,
  stockLowAction: '紧急联系供应商加急配送',
  stockHighAction: '暂停新订单，优化仓储布局',
  progressAction: '暂停生产，排查设备和流程问题'
})

const saveThresholdConfig = () => { ElMessage.success('阈值配置已保存') }

// 导出生产计划明细
const exportDetail = () => {
  if (!detailData.value.length) {
    ElMessage.warning('暂无明细可导出')
    return
  }
  const data = detailData.value.map(item => ({
    '计划编号': item.planNo,
    '产品编号': item.productCode,
    '产品名称': item.productName,
    '计划数量': item.planQty,
    '实际数量': item.actualQty,
    '完成率': `${item.rate}%`,
    '计划开始': item.startDate,
    '计划结束': item.endDate,
    '状态': item.status
  }))
  const ws = XLSX.utils.json_to_sheet(data)
  ws['!cols'] = [
    { wch: 16 }, { wch: 12 }, { wch: 22 }, { wch: 12 }, { wch: 12 },
    { wch: 10 }, { wch: 14 }, { wch: 14 }, { wch: 10 }
  ]
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '生产计划明细')
  const fileName = `生产计划明细_${systemStore.systemDateISO}.xlsx`
  XLSX.writeFile(wb, fileName)
  ElMessage.success(`已导出: ${fileName}`)
}

// 导出预警报告
const exportAlertReport = async (type) => {
  if (!monitorData.value.length) {
    ElMessage.warning('暂无预警数据可导出')
    return
  }
  if (type === 'excel') {
    const data = monitorData.value.map(row => ({
      '产品编号': row.productCode,
      '产品名称': row.productName,
      '计划产量': row.planQty,
      '实际产量': row.actualQty,
      '偏差率': row.deviation,
      '预警状态': row.alertText,
      '异常信息': row.abnormal
    }))
    const ws = XLSX.utils.json_to_sheet(data)
    ws['!cols'] = [
      { wch: 12 }, { wch: 22 }, { wch: 12 }, { wch: 12 },
      { wch: 10 }, { wch: 12 }, { wch: 24 }
    ]
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, '生产预警报告')
    const fileName = `生产预警报告_${systemStore.systemDateISO}.xlsx`
    XLSX.writeFile(wb, fileName)
    ElMessage.success(`已导出: ${fileName}`)
    return
  }
  if (type === 'pdf') {
    if (!alertReportRef.value) {
      ElMessage.warning('预警报告模板未准备好')
      return
    }
    await nextTick()
    const canvas = await html2canvas(alertReportRef.value, { scale: 2, useCORS: true, backgroundColor: '#ffffff' })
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
    const fileName = `生产预警报告_${systemStore.systemDateISO}.pdf`
    pdf.save(fileName)
    ElMessage.success(`已导出: ${fileName}`)
    return
  }
  ElMessage.warning('未知导出类型')
}
</script>

<style scoped>
.page-container {
  padding: 20px;
  background-color: #f0f2f5;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  font-size: 22px;
  font-weight: 500;
  color: #303133;
  margin: 0;
}

.page-header .subtitle {
  font-size: 14px;
  color: #606266;
  margin-top: 8px;
}

.tab-buttons {
  margin-bottom: 20px;
  display: flex;
  gap: 12px;
}

.filter-card {
  margin-bottom: 20px;
}

.filter-card :deep(.el-form-item) {
  margin-bottom: 0;
}

:deep(.el-card) {
  border-radius: 8px;
  border: none;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.plan-stat-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  position: relative;
  overflow: hidden;
}

.stat-card :deep(.el-card__body) {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
}

.stat-content {
  z-index: 1;
}

.stat-value {
  font-size: 32px;
  font-weight: 600;
  line-height: 1;
  margin-bottom: 8px;
}

.stat-value.primary { color: #1890ff; }
.stat-value.warning { color: #faad14; }
.stat-value.success { color: #52c41a; }
.stat-value.danger { color: #ff4d4f; }

.stat-label {
  font-size: 14px;
  color: #606266;
}

.stat-icon {
  opacity: 0.15;
}

.stat-icon.primary { color: #1890ff; }
.stat-icon.warning { color: #faad14; }
.stat-icon.success { color: #52c41a; }
.stat-icon.danger { color: #ff4d4f; }

.chart-card {
  margin-bottom: 20px;
}

.form-card {
  margin-bottom: 20px;
}

.card-title-bar {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  padding-left: 10px;
  border-left: 3px solid #1890ff;
}

.card-header-flex {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-section {
  margin-bottom: 12px;
}

.search-section :deep(.el-form-item) {
  margin-bottom: 0;
}

.pagination-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16px;
}

.pagination-info {
  font-size: 13px;
  color: #606266;
}

.text-danger {
  color: #f56c6c;
  font-weight: 500;
}

.text-warning {
  color: #e6a23c;
  font-weight: 500;
}

/* 预警报告打印样式 */
.alert-report-print {
  position: fixed;
  left: -9999px;
  top: -9999px;
  width: 900px;
  background: #fff;
  color: #303133;
  padding: 20px;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.alert-report-title {
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 600;
  text-align: center;
}

.alert-report-meta {
  margin: 0 0 12px;
  font-size: 12px;
  color: #606266;
  text-align: center;
}

.alert-report-table {
  width: 100%;
  border-collapse: collapse;
}

.alert-report-table th,
.alert-report-table td {
  border: 1px solid #e4e7ed;
  padding: 8px 10px;
  font-size: 12px;
}

.alert-report-table th {
  background: #f5f7fa;
  text-align: left;
  font-weight: 600;
}

:deep(.el-card__header) {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

:deep(.el-card__body) {
  padding: 20px;
}
</style>
