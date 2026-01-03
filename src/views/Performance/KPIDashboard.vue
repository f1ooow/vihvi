<template>
  <div class="kpi-dashboard-page">
    <!-- 面包屑 -->
    <div class="breadcrumb">
      绩效管理 / <span class="current">绩效仪表盘</span>
    </div>

    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card highlight">
        <div class="stat-label">综合绩效得分</div>
        <div class="stat-value" :style="{ color: dashboard.color }">{{ dashboard.total_score }}</div>
        <div class="stat-trend">评级：{{ dashboard.level }}</div>
      </div>
      <div class="stat-card" v-for="(value, key) in dashboard.dimension_summary" :key="key">
        <div class="stat-label">{{ key }}维度</div>
        <div class="stat-value">{{ value.score }}</div>
        <div class="stat-trend" :class="getTrendClass(value.score)">
          {{ value.level }}
        </div>
      </div>
    </div>

    <!-- 双栏布局：仪表盘 + 维度对比 -->
    <div class="dashboard-grid">
      <!-- 综合绩效仪表盘 -->
      <el-card class="gauge-card">
        <template #header>
          <div class="card-title">综合绩效得分</div>
        </template>
        <div class="gauge-container">
          <div class="gauge" :style="gaugeStyle">
            <div class="gauge-value">
              <div class="gauge-number">{{ dashboard.total_score }}</div>
              <div class="gauge-label">{{ dashboard.level }}</div>
            </div>
          </div>
        </div>
        <div class="score-legend">
          <div class="legend-item"><span class="dot excellent"></span> 优秀 (90+)</div>
          <div class="legend-item"><span class="dot good"></span> 良好 (80-90)</div>
          <div class="legend-item"><span class="dot warning"></span> 合格 (70-80)</div>
          <div class="legend-item"><span class="dot danger"></span> 待改进 (&lt;70)</div>
        </div>
      </el-card>

      <!-- 各维度得分对比 -->
      <el-card class="dimension-card">
        <template #header>
          <div class="card-title">各维度得分对比</div>
        </template>
        <div class="dimension-list">
          <div class="dimension-item" v-for="(value, key) in dashboard.dimension_summary" :key="key">
            <div class="dimension-header">
              <span class="dimension-name">{{ key }}</span>
              <span class="dimension-score">{{ value.score }}分</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" :class="getProgressClass(value.score)" :style="{ width: value.score + '%' }"></div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- KPI指标明细表 -->
    <el-card class="kpi-detail-card">
      <template #header>
        <div class="card-header">
          <div class="card-title">KPI指标明细</div>
          <div class="card-actions">
            <el-select v-model="selectedMonth" placeholder="选择月份" style="width: 140px" @change="fetchDashboard">
              <el-option
                v-for="opt in monthOptions"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
            <el-button type="success" @click="exportKPIExcel">
              <el-icon><Download /></el-icon>导出Excel
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="dashboard.kpi_details" border stripe style="width: 100%">
        <el-table-column prop="dimension" label="评估维度" width="100" />
        <el-table-column prop="name" label="KPI指标" min-width="120" />
        <el-table-column prop="weight_pct" label="权重" width="80" align="center" />
        <el-table-column label="红线值" width="90" align="right">
          <template #default="{ row }">
            {{ formatValue(row.red_line, row.unit) }}
          </template>
        </el-table-column>
        <el-table-column label="基准值" width="90" align="right">
          <template #default="{ row }">
            {{ formatValue(row.baseline, row.unit) }}
          </template>
        </el-table-column>
        <el-table-column label="挑战值" width="90" align="right">
          <template #default="{ row }">
            {{ formatValue(row.challenge, row.unit) }}
          </template>
        </el-table-column>
        <el-table-column label="实际值" width="100" align="right">
          <template #default="{ row }">
            <span :style="{ color: row.color, fontWeight: 'bold' }">
              {{ formatValue(row.actual, row.unit) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="单项得分" width="90" align="right">
          <template #default="{ row }">
            <span :style="{ color: row.color }">{{ row.score }}</span>
          </template>
        </el-table-column>
        <el-table-column label="加权得分" width="90" align="right">
          <template #default="{ row }">
            {{ row.weighted_score }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="getTagType(row.level)" size="small">{{ row.level }}</el-tag>
          </template>
        </el-table-column>
      </el-table>

      <!-- 汇总行 -->
      <div class="summary-row">
        <span class="summary-label">综合绩效得分</span>
        <span class="summary-value" :style="{ color: dashboard.color }">{{ dashboard.total_score }}</span>
        <el-tag :type="getTagType(dashboard.level)" size="large">{{ dashboard.level }}</el-tag>
      </div>
    </el-card>

    <!-- 问题指标分析 -->
    <el-card class="analysis-card" v-if="analysis.problem_count > 0">
      <template #header>
        <div class="card-header">
          <div class="card-title">
            <el-icon style="color: #faad14"><WarningFilled /></el-icon>
            问题指标分析（{{ analysis.problem_count }}项需关注）
          </div>
        </div>
      </template>

      <el-table :data="analysis.problem_indicators" border stripe>
        <el-table-column prop="name" label="指标名称" width="140" />
        <el-table-column prop="dimension" label="维度" width="100" />
        <el-table-column label="实际值" width="100" align="right">
          <template #default="{ row }">{{ row.actual }}</template>
        </el-table-column>
        <el-table-column label="基准值" width="100" align="right">
          <template #default="{ row }">{{ row.baseline }}</template>
        </el-table-column>
        <el-table-column label="差距" width="100" align="right">
          <template #default="{ row }">
            <span :style="{ color: row.gap > 0 ? '#ff4d4f' : '#52c41a' }">
              {{ row.gap > 0 ? '+' : '' }}{{ row.gap }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="得分" width="80" align="center">
          <template #default="{ row }">
            <span :style="{ color: row.score < 70 ? '#ff4d4f' : '#faad14' }">{{ row.score }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.priority === '高' ? 'danger' : 'warning'" size="small">{{ row.priority }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="suggestion" label="改进建议" min-width="250" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { Download, WarningFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import * as XLSX from 'xlsx'
import { dbAPI } from '@/api/db'
import { useSystemStore } from '@/stores/system'

const systemStore = useSystemStore()

// 动态月份选项
const monthOptions = computed(() => {
  const year = systemStore.systemYear
  const prevYear = year - 1
  return [
    { label: `${year}年01月`, value: `${year}-01` },
    { label: `${prevYear}年12月`, value: `${prevYear}-12` },
    { label: `${prevYear}年11月`, value: `${prevYear}-11` },
    { label: `${prevYear}年10月`, value: `${prevYear}-10` }
  ]
})

const selectedMonth = ref(`${systemStore.systemYear}-01`)

const dashboard = ref({
  total_score: 0,
  level: '加载中',
  color: '#666',
  dimension_summary: {},
  kpi_details: []
})

const analysis = ref({
  problem_count: 0,
  problem_indicators: []
})

// 计算仪表盘渐变样式
const gaugeStyle = computed(() => {
  const score = dashboard.value.total_score || 0
  const degree = (score / 100) * 360
  let color = '#52c41a'
  if (score < 70) color = '#ff4d4f'
  else if (score < 80) color = '#faad14'

  return {
    background: `conic-gradient(${color} 0deg ${degree}deg, #e8e8e8 ${degree}deg 360deg)`
  }
})

const getTrendClass = (score) => {
  if (score >= 80) return 'trend-up'
  if (score >= 70) return 'trend-warning'
  return 'trend-down'
}

const getProgressClass = (score) => {
  if (score >= 80) return 'good'
  if (score >= 70) return 'warning'
  return 'danger'
}

const getTagType = (level) => {
  const map = { '优秀': 'success', '良好': 'success', '合格': 'warning', '待改进': 'danger' }
  return map[level] || 'info'
}

const formatValue = (value, unit) => {
  if (unit === '%') return value + '%'
  if (unit === '天') return value + '天'
  if (unit === '次/年') return value + '次'
  return value
}

const fetchDashboard = async () => {
  try {
    if (!selectedMonth.value) {
      console.warn('月份未设置')
      return
    }
    // 转换为基准年份查询数据库
    const apiMonth = systemStore.deoffsetDate(selectedMonth.value)
    const result = await dbAPI.getKpiDashboard(apiMonth)
    if (result.success) {
      dashboard.value = result.data
      // 从 kpi_details 中提取问题指标（得分低于80的）
      updateAnalysis(result.data.kpi_details)
    } else {
      console.error('获取仪表盘数据失败:', result.error)
      ElMessage.error('获取绩效数据失败')
    }
  } catch (error) {
    console.error('获取仪表盘数据失败:', error)
    ElMessage.error('获取绩效数据失败')
  }
}

// 从KPI明细中提取问题指标
const updateAnalysis = (kpiDetails) => {
  const problems = kpiDetails
    .filter(kpi => kpi.score < 80)
    .map(kpi => ({
      name: kpi.name,
      dimension: kpi.dimension,
      actual: kpi.actual + (kpi.unit === '%' ? '%' : kpi.unit === '天' ? '天' : ''),
      baseline: kpi.baseline + (kpi.unit === '%' ? '%' : kpi.unit === '天' ? '天' : ''),
      gap: (kpi.actual - kpi.baseline).toFixed(2),
      score: kpi.score,
      priority: kpi.score < 70 ? '高' : '中',
      suggestion: getSuggestion(kpi.name, kpi.score)
    }))

  analysis.value = {
    problem_count: problems.length,
    problem_indicators: problems
  }
}

// 根据指标名称生成改进建议
const getSuggestion = (name, score) => {
  const suggestions = {
    '订单履约率': '优化订单处理流程，提升库存准确性，加强供应链协同',
    '来料合格率': '加强供应商质量管控，完善来料检验标准，建立供应商考核机制',
    '订单交付周期': '优化配送路线，提升仓储效率，加强物流资源调度',
    '物流费用率': '优化运输路线，提高装载率，整合物流资源降低成本',
    '库存损耗率': '改善仓储条件，加强库存管理，优化先进先出策略',
    '库存周转率': '优化库存结构，加快滞销品处理，提升需求预测准确性'
  }
  return suggestions[name] || '需进一步分析并制定改进措施'
}


const exportKPIExcel = () => {
  const data = dashboard.value.kpi_details.map(item => ({
    '评估维度': item.dimension,
    'KPI指标': item.name,
    '权重': item.weight_pct,
    '红线值': item.red_line,
    '基准值': item.baseline,
    '挑战值': item.challenge,
    '实际值': item.actual,
    '单位': item.unit,
    '单项得分': item.score,
    '加权得分': item.weighted_score,
    '评估等级': item.level
  }))

  // 添加汇总行
  data.push({
    '评估维度': '综合绩效',
    'KPI指标': '',
    '权重': '100%',
    '红线值': '',
    '基准值': '',
    '挑战值': '',
    '实际值': '',
    '单位': '',
    '单项得分': '',
    '加权得分': dashboard.value.total_score,
    '评估等级': dashboard.value.level
  })

  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '绩效评分表')

  const fileName = `供应链绩效评分表_${selectedMonth.value}.xlsx`
  XLSX.writeFile(wb, fileName)
  ElMessage.success(`已导出: ${fileName}`)
}

onMounted(() => {
  fetchDashboard()
})

// 监听系统年份变化
watch(() => systemStore.systemYear, (newYear) => {
  selectedMonth.value = `${newYear}-01`
  fetchDashboard()
})
</script>

<style scoped>
.kpi-dashboard-page {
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

.stat-cards {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.stat-card.highlight {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
}

.stat-card.highlight .stat-label {
  color: rgba(255, 255, 255, 0.85);
}

.stat-card.highlight .stat-value {
  color: white !important;
}

.stat-card.highlight .stat-trend {
  color: rgba(255, 255, 255, 0.75);
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #333;
}

.stat-trend {
  font-size: 13px;
  margin-top: 8px;
  color: #999;
}

.stat-trend.trend-up {
  color: #52c41a;
}

.stat-trend.trend-warning {
  color: #faad14;
}

.stat-trend.trend-down {
  color: #ff4d4f;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
}

.gauge-card :deep(.el-card__body) {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
}

.gauge-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

.gauge {
  width: 180px;
  height: 180px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.gauge::before {
  content: "";
  position: absolute;
  width: 140px;
  height: 140px;
  background: white;
  border-radius: 50%;
}

.gauge-value {
  position: relative;
  z-index: 1;
  text-align: center;
}

.gauge-number {
  font-size: 36px;
  font-weight: 600;
  color: #333;
}

.gauge-label {
  font-size: 14px;
  color: #666;
}

.score-legend {
  display: flex;
  gap: 20px;
  margin-top: 16px;
  flex-wrap: wrap;
  justify-content: center;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #666;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.dot.excellent {
  background: #52c41a;
}

.dot.good {
  background: #52c41a;
}

.dot.warning {
  background: #faad14;
}

.dot.danger {
  background: #ff4d4f;
}

.dimension-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 10px 0;
}

.dimension-item {
  width: 100%;
}

.dimension-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.dimension-name {
  font-size: 14px;
  color: #333;
}

.dimension-score {
  font-size: 14px;
  color: #666;
}

.progress-bar {
  height: 10px;
  background: #f0f0f0;
  border-radius: 5px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 5px;
  transition: width 0.3s ease;
}

.progress-fill.good {
  background: #52c41a;
}

.progress-fill.warning {
  background: #faad14;
}

.progress-fill.danger {
  background: #ff4d4f;
}

.kpi-detail-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-actions {
  display: flex;
  gap: 12px;
}

.summary-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  padding: 16px 20px;
  background: #fafafa;
  border-top: 1px solid #f0f0f0;
  margin-top: 16px;
}

.summary-label {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.summary-value {
  font-size: 28px;
  font-weight: 700;
}

.analysis-card {
  margin-bottom: 20px;
}

.analysis-card .card-title {
  color: #faad14;
}

@media (max-width: 1400px) {
  .stat-cards {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 1200px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}
</style>
