<template>
  <div class="kpi-report-page">
    <!-- 面包屑 -->
    <div class="breadcrumb">
      绩效管理 / <span class="current">绩效报表</span>
    </div>

    <!-- 筛选区域 -->
    <el-card class="filter-card">
      <div class="filter-row">
        <div class="filter-item">
          <span class="filter-label">统计周期：</span>
          <el-date-picker
            v-model="dateRange"
            type="monthrange"
            range-separator="至"
            start-placeholder="开始月份"
            end-placeholder="结束月份"
            format="YYYY年MM月"
            value-format="YYYY-MM"
            :disabled-date="disabledDate"
            @change="fetchReportData"
          />
        </div>
        <div class="filter-item">
          <span class="filter-label">对比维度：</span>
          <el-select v-model="selectedDimension" placeholder="选择维度" style="width: 140px" @change="updateChart">
            <el-option label="全部维度" value="all" />
            <el-option label="可靠性" value="可靠性" />
            <el-option label="响应性" value="响应性" />
            <el-option label="成本" value="成本" />
            <el-option label="资产管理" value="资产管理" />
          </el-select>
        </div>
        <el-button type="success" @click="exportReport">
          <el-icon><Download /></el-icon>导出报表
        </el-button>
      </div>
    </el-card>

    <!-- 趋势图表 -->
    <div class="chart-grid">
      <!-- 综合得分趋势 -->
      <el-card class="chart-card">
        <template #header>
          <div class="card-title">综合绩效得分趋势</div>
        </template>
        <div class="chart-container" ref="scoreChartRef"></div>
      </el-card>

      <!-- 各维度对比 -->
      <el-card class="chart-card">
        <template #header>
          <div class="card-title">各维度得分对比</div>
        </template>
        <div class="chart-container" ref="dimensionChartRef"></div>
      </el-card>
    </div>

    <!-- KPI指标趋势 -->
    <el-card class="kpi-trend-card">
      <template #header>
        <div class="card-header">
          <div class="card-title">KPI指标趋势分析</div>
          <el-select v-model="selectedKPI" placeholder="选择指标" style="width: 200px" @change="updateKPIChart">
            <el-option
              v-for="kpi in kpiDefinitions"
              :key="kpi.key"
              :label="kpi.name"
              :value="kpi.key"
            />
          </el-select>
        </div>
      </template>
      <div class="kpi-trend-container">
        <div class="chart-container" ref="kpiTrendChartRef"></div>
        <div class="kpi-info" v-if="selectedKPIInfo">
          <div class="info-item">
            <span class="info-label">指标维度</span>
            <span class="info-value">{{ selectedKPIInfo.dimension }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">权重</span>
            <span class="info-value">{{ (selectedKPIInfo.weight * 100).toFixed(0) }}%</span>
          </div>
          <div class="info-item">
            <span class="info-label">红线值</span>
            <span class="info-value danger">{{ selectedKPIInfo.red_line }}{{ selectedKPIInfo.unit }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">基准值</span>
            <span class="info-value warning">{{ selectedKPIInfo.baseline }}{{ selectedKPIInfo.unit }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">挑战值</span>
            <span class="info-value success">{{ selectedKPIInfo.challenge }}{{ selectedKPIInfo.unit }}</span>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 月度绩效明细表 -->
    <el-card class="detail-card">
      <template #header>
        <div class="card-title">月度绩效明细</div>
      </template>
      <el-table :data="reportData" border stripe style="width: 100%">
        <el-table-column prop="month" label="月份" min-width="100" align="center" fixed>
          <template #default="{ row }">
            {{ formatMonth(row.month) }}
          </template>
        </el-table-column>
        <el-table-column label="订单履约率" min-width="110" align="right">
          <template #default="{ row }">
            {{ row.order_fulfillment_rate }}%
          </template>
        </el-table-column>
        <el-table-column label="来料合格率" min-width="110" align="right">
          <template #default="{ row }">
            {{ row.incoming_quality_rate }}%
          </template>
        </el-table-column>
        <el-table-column label="交付周期" min-width="100" align="right">
          <template #default="{ row }">
            {{ row.order_delivery_cycle }}天
          </template>
        </el-table-column>
        <el-table-column label="物流费用率" min-width="110" align="right">
          <template #default="{ row }">
            {{ row.logistics_cost_rate }}%
          </template>
        </el-table-column>
        <el-table-column label="库存损耗率" min-width="110" align="right">
          <template #default="{ row }">
            {{ row.inventory_loss_rate }}%
          </template>
        </el-table-column>
        <el-table-column label="库存周转率" min-width="110" align="right">
          <template #default="{ row }">
            {{ row.inventory_turnover }}次/年
          </template>
        </el-table-column>
        <el-table-column label="综合得分" min-width="100" align="center">
          <template #default="{ row }">
            <span :style="{ color: row.color, fontWeight: 'bold' }">{{ row.total_score }}</span>
          </template>
        </el-table-column>
        <el-table-column label="评级" min-width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="getTagType(row.level)" size="small">{{ row.level }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="环比变化" min-width="100" align="center">
          <template #default="{ row, $index }">
            <span v-if="$index > 0" :class="getChangeClass(row.total_score - reportData[$index - 1].total_score)">
              {{ formatChange(row.total_score - reportData[$index - 1].total_score) }}
            </span>
            <span v-else class="no-data">-</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 绩效分析总结 -->
    <el-card class="summary-card">
      <template #header>
        <div class="card-title">绩效分析总结</div>
      </template>
      <div class="summary-content">
        <div class="summary-item">
          <div class="summary-icon good">
            <el-icon><TrendCharts /></el-icon>
          </div>
          <div class="summary-text">
            <div class="summary-title">最佳表现月份</div>
            <div class="summary-value">{{ bestMonth?.month }} ({{ bestMonth?.total_score }}分)</div>
          </div>
        </div>
        <div class="summary-item">
          <div class="summary-icon warning">
            <el-icon><Warning /></el-icon>
          </div>
          <div class="summary-text">
            <div class="summary-title">需改进月份</div>
            <div class="summary-value">{{ worstMonth?.month }} ({{ worstMonth?.total_score }}分)</div>
          </div>
        </div>
        <div class="summary-item">
          <div class="summary-icon info">
            <el-icon><DataLine /></el-icon>
          </div>
          <div class="summary-text">
            <div class="summary-title">平均得分</div>
            <div class="summary-value">{{ averageScore }}分</div>
          </div>
        </div>
        <div class="summary-item">
          <div class="summary-icon" :class="trendDirection === 'up' ? 'good' : 'warning'">
            <el-icon><component :is="trendDirection === 'up' ? 'Top' : 'Bottom'" /></el-icon>
          </div>
          <div class="summary-text">
            <div class="summary-title">整体趋势</div>
            <div class="summary-value">{{ trendDirection === 'up' ? '上升' : '下降' }} {{ Math.abs(trendChange).toFixed(1) }}分</div>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { Download, TrendCharts, Warning, DataLine, Top, Bottom } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import * as XLSX from 'xlsx'
import { dbAPI } from '@/api/db'
import { useSystemStore } from '@/stores/system'

const systemStore = useSystemStore()

// 筛选条件 - 基于系统年份动态计算
const dateRange = ref([`${systemStore.systemYear - 1}-08`, `${systemStore.systemYear}-01`])
const selectedDimension = ref('all')
const selectedKPI = ref('order_fulfillment_rate')

// 数据
const reportData = ref([])
const kpiDefinitions = ref([])

// 图表引用
const scoreChartRef = ref(null)
const dimensionChartRef = ref(null)
const kpiTrendChartRef = ref(null)
let scoreChart = null
let dimensionChart = null
let kpiTrendChart = null

// 计算属性
const selectedKPIInfo = computed(() => {
  return kpiDefinitions.value.find(k => k.key === selectedKPI.value)
})

const bestMonth = computed(() => {
  if (!reportData.value.length) return null
  return reportData.value.reduce((a, b) => a.total_score > b.total_score ? a : b)
})

const worstMonth = computed(() => {
  if (!reportData.value.length) return null
  return reportData.value.reduce((a, b) => a.total_score < b.total_score ? a : b)
})

const averageScore = computed(() => {
  if (!reportData.value.length) return 0
  const sum = reportData.value.reduce((acc, item) => acc + item.total_score, 0)
  return (sum / reportData.value.length).toFixed(1)
})

const trendDirection = computed(() => {
  if (reportData.value.length < 2) return 'up'
  const first = reportData.value[0].total_score
  const last = reportData.value[reportData.value.length - 1].total_score
  return last >= first ? 'up' : 'down'
})

const trendChange = computed(() => {
  if (reportData.value.length < 2) return 0
  return reportData.value[reportData.value.length - 1].total_score - reportData.value[0].total_score
})

// 禁用未来日期（基于系统年份动态计算）
const disabledDate = (time) => {
  const maxDate = new Date(systemStore.systemYear, 0, 31) // 系统年份的1月31日
  return time.getTime() > maxDate.getTime()
}

const formatMonth = (month) => {
  const [year, mon] = month.split('-')
  return `${year}年${mon}月`
}

const getTagType = (level) => {
  const map = { '优秀': 'success', '良好': 'success', '合格': 'warning', '待改进': 'danger' }
  return map[level] || 'info'
}

const getChangeClass = (change) => {
  if (change > 0) return 'change-up'
  if (change < 0) return 'change-down'
  return 'change-flat'
}

const formatChange = (change) => {
  if (change > 0) return `+${change.toFixed(1)}`
  return change.toFixed(1)
}

// 获取报表数据
const fetchReportData = async () => {
  try {
    const [startMonth, endMonth] = dateRange.value
    const result = await dbAPI.getKpiReport(startMonth, endMonth)
    if (result.success && result.data) {
      // 转换数据格式以匹配表格需求
      reportData.value = result.data.map(item => {
        // 从 details 中提取各 KPI 的实际值
        const detailsMap = {}
        if (item.details) {
          item.details.forEach(d => {
            if (d.name === '订单履约率') detailsMap.order_fulfillment_rate = d.actual
            if (d.name === '来料合格率') detailsMap.incoming_quality_rate = d.actual
            if (d.name === '订单交付周期') detailsMap.order_delivery_cycle = d.actual
            if (d.name === '物流费用率') detailsMap.logistics_cost_rate = d.actual
            if (d.name === '库存损耗率') detailsMap.inventory_loss_rate = d.actual
            if (d.name === '库存周转率') detailsMap.inventory_turnover = d.actual
          })
        }
        return {
          month: item.month,
          order_fulfillment_rate: detailsMap.order_fulfillment_rate || 0,
          incoming_quality_rate: detailsMap.incoming_quality_rate || 0,
          order_delivery_cycle: detailsMap.order_delivery_cycle || 0,
          logistics_cost_rate: detailsMap.logistics_cost_rate || 0,
          inventory_loss_rate: detailsMap.inventory_loss_rate || 0,
          inventory_turnover: detailsMap.inventory_turnover || 0,
          total_score: item.total_score,
          level: item.level,
          color: item.total_score >= 80 ? '#52c41a' : item.total_score >= 70 ? '#faad14' : '#ff4d4f'
        }
      })
      updateCharts()
    } else {
      console.error('获取报表数据失败:', result.error)
      ElMessage.error('获取绩效报表失败')
    }
  } catch (error) {
    console.error('获取报表数据失败:', error)
    ElMessage.error('获取绩效报表失败')
  }
}

// 获取KPI定义（本地配置）
const initKPIDefinitions = () => {
  kpiDefinitions.value = [
    { key: 'order_fulfillment_rate', name: '订单履约率', dimension: '可靠性', weight: 0.20, unit: '%', red_line: 85, baseline: 93, challenge: 96 },
    { key: 'incoming_quality_rate', name: '来料合格率', dimension: '可靠性', weight: 0.15, unit: '%', red_line: 80, baseline: 89, challenge: 94 },
    { key: 'order_delivery_cycle', name: '订单交付周期', dimension: '响应性', weight: 0.15, unit: '天', red_line: 4.0, baseline: 2.7, challenge: 2.3 },
    { key: 'logistics_cost_rate', name: '物流费用率', dimension: '成本', weight: 0.18, unit: '%', red_line: 8.0, baseline: 5.8, challenge: 5.0 },
    { key: 'inventory_loss_rate', name: '库存损耗率', dimension: '成本', weight: 0.12, unit: '%', red_line: 5.0, baseline: 2.6, challenge: 2.0 },
    { key: 'inventory_turnover', name: '库存周转率', dimension: '资产管理', weight: 0.20, unit: '次/年', red_line: 6.0, baseline: 8.9, challenge: 10.0 }
  ]
}

// 初始化图表
const initCharts = () => {
  if (scoreChartRef.value) {
    scoreChart = echarts.init(scoreChartRef.value)
  }
  if (dimensionChartRef.value) {
    dimensionChart = echarts.init(dimensionChartRef.value)
  }
  if (kpiTrendChartRef.value) {
    kpiTrendChart = echarts.init(kpiTrendChartRef.value)
  }
}

// 更新所有图表
const updateCharts = () => {
  updateScoreChart()
  updateDimensionChart()
  updateKPIChart()
}

// 更新综合得分趋势图
const updateScoreChart = () => {
  if (!scoreChart || !reportData.value.length) return

  const months = reportData.value.map(d => formatMonth(d.month))
  const scores = reportData.value.map(d => d.total_score)

  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>综合得分: {c}分'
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
      data: months,
      axisLabel: { fontSize: 12 }
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 100,
      interval: 20,
      axisLabel: { formatter: '{value}分' }
    },
    series: [{
      name: '综合得分',
      type: 'line',
      data: scores,
      smooth: true,
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: { width: 3, color: '#1890ff' },
      itemStyle: { color: '#1890ff' },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(24, 144, 255, 0.3)' },
          { offset: 1, color: 'rgba(24, 144, 255, 0.05)' }
        ])
      },
      markLine: {
        silent: true,
        symbol: 'none',
        data: [
          { yAxis: 80, label: { formatter: '良好', position: 'insideEndTop', fontSize: 11, color: '#52c41a' }, lineStyle: { color: '#52c41a', type: 'dashed' } },
          { yAxis: 60, label: { formatter: '合格', position: 'insideEndTop', fontSize: 11, color: '#faad14' }, lineStyle: { color: '#faad14', type: 'dashed' } }
        ]
      }
    }]
  }

  scoreChart.setOption(option, { notMerge: true })
}

// 更新维度对比图
const updateDimensionChart = () => {
  if (!dimensionChart || !reportData.value.length) return

  const months = reportData.value.map(d => formatMonth(d.month))

  // 计算单个KPI得分（基于红线-基准-挑战值区间）
  const calcScore = (actual, redLine, baseline, challenge, higherIsBetter = true) => {
    if (actual === 0 || actual === undefined) return 70 // 无数据时给默认分
    if (higherIsBetter) {
      if (actual >= challenge) return 100
      if (actual >= baseline) return 80 + (actual - baseline) / (challenge - baseline) * 20
      if (actual >= redLine) return 60 + (actual - redLine) / (baseline - redLine) * 20
      return 60
    } else {
      // 越低越好（如费用率、损耗率、交付周期）
      if (actual <= challenge) return 100
      if (actual <= baseline) return 80 + (baseline - actual) / (baseline - challenge) * 20
      if (actual <= redLine) return 60 + (redLine - actual) / (redLine - baseline) * 20
      return 60
    }
  }

  // 计算各维度得分
  const allDimensions = {
    '可靠性': reportData.value.map(d => {
      const s1 = calcScore(d.order_fulfillment_rate, 85, 93, 96, true)
      const s2 = calcScore(d.incoming_quality_rate, 80, 89, 94, true)
      return Math.round((s1 + s2) / 2)
    }),
    '响应性': reportData.value.map(d => {
      return Math.round(calcScore(d.order_delivery_cycle, 4.0, 2.7, 2.3, false))
    }),
    '成本': reportData.value.map(d => {
      const s1 = calcScore(d.logistics_cost_rate, 8.0, 5.8, 5.0, false)
      const s2 = calcScore(d.inventory_loss_rate, 5.0, 2.6, 2.0, false)
      return Math.round((s1 + s2) / 2)
    }),
    '资产管理': reportData.value.map(d => {
      return Math.round(calcScore(d.inventory_turnover, 6.0, 8.9, 10.0, true))
    })
  }

  // 根据选择过滤维度
  const dimensions = selectedDimension.value === 'all'
    ? allDimensions
    : { [selectedDimension.value]: allDimensions[selectedDimension.value] }

  const colorMap = { '可靠性': '#1890ff', '响应性': '#52c41a', '成本': '#faad14', '资产管理': '#722ed1' }
  const series = Object.entries(dimensions).map(([name, data]) => ({
    name,
    type: 'bar',
    data: data.map(v => Math.round(v)),
    itemStyle: { color: colorMap[name] },
    barGap: '10%'
  }))

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    legend: {
      data: Object.keys(dimensions),
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: months
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 100,
      interval: 20,
      axisLabel: { formatter: '{value}分' }
    },
    series
  }

  dimensionChart.setOption(option, { notMerge: true })
}

// 更新KPI趋势图
const updateKPIChart = () => {
  if (!kpiTrendChart || !reportData.value.length) return

  const kpiInfo = selectedKPIInfo.value
  if (!kpiInfo) return

  const months = reportData.value.map(d => formatMonth(d.month))
  const values = reportData.value.map(d => d[selectedKPI.value])

  // 计算Y轴范围，确保包含所有参考线
  const allValues = [...values, kpiInfo.red_line, kpiInfo.baseline, kpiInfo.challenge]
  const minVal = Math.min(...allValues)
  const maxVal = Math.max(...allValues)
  const padding = (maxVal - minVal) * 0.15
  const yMin = Math.max(0, Math.floor((minVal - padding) / 5) * 5)
  const yMax = Math.ceil((maxVal + padding) / 5) * 5

  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: (params) => {
        const data = params[0]
        return `${data.name}<br/>${kpiInfo.name}: ${data.value}${kpiInfo.unit}`
      }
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
      data: months
    },
    yAxis: {
      type: 'value',
      min: yMin,
      max: yMax,
      splitNumber: 4,
      axisLabel: { formatter: `{value}${kpiInfo.unit}` }
    },
    series: [{
      name: kpiInfo.name,
      type: 'line',
      data: values,
      smooth: true,
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: { width: 3, color: '#722ed1' },
      itemStyle: { color: '#722ed1' },
      markLine: {
        silent: true,
        data: [
          { yAxis: kpiInfo.red_line, label: { formatter: '红线', position: 'end' }, lineStyle: { color: '#ff4d4f', type: 'dashed' } },
          { yAxis: kpiInfo.baseline, label: { formatter: '基准', position: 'end' }, lineStyle: { color: '#faad14', type: 'dashed' } },
          { yAxis: kpiInfo.challenge, label: { formatter: '挑战', position: 'end' }, lineStyle: { color: '#52c41a', type: 'dashed' } }
        ]
      }
    }]
  }

  kpiTrendChart.setOption(option, { notMerge: true })
}

const updateChart = () => {
  updateDimensionChart()
}

// 导出报表
const exportReport = () => {
  const data = reportData.value.map(item => ({
    '月份': formatMonth(item.month),
    '订单履约率(%)': item.order_fulfillment_rate,
    '来料合格率(%)': item.incoming_quality_rate,
    '订单交付周期(天)': item.order_delivery_cycle,
    '物流费用率(%)': item.logistics_cost_rate,
    '库存损耗率(%)': item.inventory_loss_rate,
    '库存周转率(次/年)': item.inventory_turnover,
    '综合得分': item.total_score,
    '评级': item.level
  }))

  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '绩效报表')

  const fileName = `供应链绩效报表_${dateRange.value[0]}_${dateRange.value[1]}.xlsx`
  XLSX.writeFile(wb, fileName)
  ElMessage.success(`已导出: ${fileName}`)
}

// 窗口大小变化时重绘图表
const handleResize = () => {
  scoreChart?.resize()
  dimensionChart?.resize()
  kpiTrendChart?.resize()
}

onMounted(async () => {
  initKPIDefinitions()
  await fetchReportData()
  await nextTick()
  // 延迟初始化图表，确保DOM已渲染完成
  setTimeout(() => {
    initCharts()
    updateCharts()
  }, 100)
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  scoreChart?.dispose()
  dimensionChart?.dispose()
  kpiTrendChart?.dispose()
})

// 监听系统年份变化
watch(() => systemStore.systemYear, async (newYear) => {
  dateRange.value = [`${newYear - 1}-08`, `${newYear}-01`]
  await fetchReportData()
  updateCharts()
})
</script>

<style scoped>
.kpi-report-page {
  padding: 0;
}

.breadcrumb {
  margin-bottom: 16px;
  font-size: 14px;
  color: #666;
}

.breadcrumb .current {
  color: #1890ff;
}

.filter-card {
  margin-bottom: 20px;
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-label {
  font-size: 14px;
  color: #666;
  white-space: nowrap;
}

.chart-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.chart-card {
  min-height: 350px;
  min-width: 0;
  overflow: hidden;
}

.chart-container {
  height: 280px;
  width: 100%;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.kpi-trend-card {
  margin-bottom: 20px;
}

.kpi-trend-container {
  display: flex;
  gap: 24px;
}

.kpi-trend-container .chart-container {
  flex: 1;
  height: 300px;
}

.kpi-info {
  width: 200px;
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  color: #666;
  font-size: 14px;
}

.info-value {
  font-weight: 600;
  color: #333;
}

.info-value.success {
  color: #52c41a;
}

.info-value.warning {
  color: #faad14;
}

.info-value.danger {
  color: #ff4d4f;
}

.detail-card {
  margin-bottom: 20px;
}

.change-up {
  color: #52c41a;
  font-weight: 600;
}

.change-down {
  color: #ff4d4f;
  font-weight: 600;
}

.change-flat {
  color: #999;
}

.no-data {
  color: #999;
}

.summary-card {
  margin-bottom: 20px;
}

.summary-content {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.summary-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: #fafafa;
  border-radius: 8px;
}

.summary-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.summary-icon.good {
  background: rgba(82, 196, 26, 0.1);
  color: #52c41a;
}

.summary-icon.warning {
  background: rgba(250, 173, 20, 0.1);
  color: #faad14;
}

.summary-icon.info {
  background: rgba(24, 144, 255, 0.1);
  color: #1890ff;
}

.summary-title {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.summary-value {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

@media (max-width: 1000px) {
  .chart-grid {
    grid-template-columns: 1fr;
  }

  .summary-content {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 1200px) {
  .kpi-trend-container {
    flex-direction: column;
  }

  .kpi-info {
    width: 100%;
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
  }

  .info-item {
    flex: 1;
    min-width: 120px;
    border-bottom: none;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}
</style>
