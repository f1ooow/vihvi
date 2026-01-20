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
          <el-table-column prop="productName" label="产品名称" min-width="180" show-overflow-tooltip />
          <el-table-column prop="planDemand" label="计划需求量" min-width="100" align="right" />
          <el-table-column prop="actualDemand" label="实际需求量" min-width="100" align="center" />
          <el-table-column prop="unit" label="单位" min-width="60" align="center" />
          <el-table-column prop="demandIncreased" label="需求量是否增加" min-width="120" align="center" />
          <el-table-column label="生产线状态" min-width="100" align="center">
            <template #default="{ row }">
              <el-tag v-if="row.lineStatus === '正常'" type="success" size="small">正常</el-tag>
              <el-button v-else type="danger" size="small" @click="showLineStatus(row)">异常</el-button>
            </template>
          </el-table-column>
          <el-table-column label="原材料余量" min-width="100" align="center">
            <template #default="{ row }">
              <el-tag v-if="row.materialStatus === '正常'" type="success" size="small">正常</el-tag>
              <el-button v-else type="danger" size="small" @click="showMaterialStatus(row)">异常</el-button>
            </template>
          </el-table-column>
          <el-table-column label="应急方案" min-width="90" align="center" fixed="right">
            <template #default="{ row }">
              <el-button v-if="row.emergencyPlan === '查看'" type="primary" link @click="showDecision(row)">查看</el-button>
              <span v-else>无</span>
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
        <el-table :data="paginatedMaterialData" stripe border style="width: 100%">
          <el-table-column prop="id" label="编号" min-width="80" show-overflow-tooltip />
          <el-table-column prop="name" label="物料名称" min-width="140" show-overflow-tooltip />
          <el-table-column prop="unit" label="单位" min-width="70" align="center" />
          <el-table-column prop="dailyConsume" label="日均消耗量" min-width="100" align="right" />
          <el-table-column prop="safetyStock" label="安全库存" min-width="90" align="right" />
          <el-table-column prop="warehouseCapacity" label="仓库最大容量" min-width="110" align="right" />
          <el-table-column prop="lineCapacity" label="生产线容量" min-width="100" align="right" />
          <el-table-column prop="leadTime" label="采购提前期" min-width="100" align="center" />
          <el-table-column label="设置阈值" min-width="90" align="center" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link @click="showThresholdDialog(row)">展开</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-section">
          <span class="pagination-info">共 {{ materialData.length }} 条记录</span>
          <el-pagination v-model:current-page="materialPage" :page-size="10" :total="materialData.length" layout="prev, pager, next" />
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

    <!-- 生产线状态详情弹窗 -->
    <el-dialog v-model="lineStatusDialogVisible" title="生产线状态" width="700px">
      <el-table :data="lineStatusData" border>
        <el-table-column prop="item" label="指标项" min-width="140" />
        <el-table-column prop="planValue" label="原计划数值" min-width="120" align="center" />
        <el-table-column prop="actualValue" label="现实突发数值" min-width="120" align="center" />
        <el-table-column prop="remark" label="备注" min-width="200" />
      </el-table>
    </el-dialog>

    <!-- 原材料余量详情弹窗 -->
    <el-dialog v-model="materialStatusDialogVisible" title="原材料余量" width="700px">
      <el-table :data="materialStatusData" border>
        <el-table-column prop="item" label="指标项" min-width="140" />
        <el-table-column prop="planValue" label="原计划数值" min-width="120" align="center" />
        <el-table-column prop="actualValue" label="现实突发数值" min-width="120" align="center" />
        <el-table-column prop="remark" label="备注" min-width="200" />
      </el-table>
    </el-dialog>

    <!-- 阈值设置弹窗 -->
    <el-dialog v-model="thresholdDialogVisible" :title="`${selectedMaterial?.name || ''} - 供应链计划预警与调整模型`" width="900px">
      <div class="threshold-dialog-content">
        <!-- 设置说明 -->
        <div class="setting-desc">
          <div class="setting-desc-title">设置说明</div>
          <p>请根据实际生产需求设置各项阈值。系统将根据设置的阈值自动监控库存、生产进度等关键指标，并在达到阈值时发出预警。</p>
        </div>

        <!-- 一、库存管理 -->
        <div class="section-title">一、库存管理</div>
        <el-table :data="inventoryThresholdData" border class="threshold-table">
          <el-table-column prop="indicator" label="监控指标" width="100" />
          <el-table-column label="阈值设定(标准线)" min-width="200">
            <template #default="{ row }">
              <span>{{ row.limitLabel }}：</span>
              <el-input v-model="row.value" style="width: 80px" size="small" />
              <span style="margin-left: 4px">{{ selectedMaterial?.unit || '个' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态判定" width="100" />
          <el-table-column label="调整动作(Then)" min-width="180">
            <template #default="{ row }">
              <el-input v-model="row.action" size="small" placeholder="请输入调整动作" />
            </template>
          </el-table-column>
        </el-table>

        <!-- 二、生产管理 -->
        <div class="section-title">二、生产管理</div>
        <el-table :data="productionThresholdData" border class="threshold-table">
          <el-table-column prop="indicator" label="监控指标" width="100" />
          <el-table-column label="阈值设定(标准线)" min-width="200">
            <template #default="{ row }">
              <span>偏差率：</span>
              <el-input v-model="row.value" style="width: 100px" size="small" placeholder="如 <5%" />
            </template>
          </el-table-column>
          <el-table-column label="状态判定" width="140">
            <template #default="{ row }">
              <el-select v-model="row.status" size="small" style="width: 120px">
                <el-option label="绿色(正常)" value="normal" />
                <el-option label="黄色(预警)" value="warning" />
                <el-option label="红色(异常)" value="critical" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="调整动作(Then)" min-width="180">
            <template #default="{ row }">
              <el-input v-model="row.action" size="small" placeholder="请输入调整动作" />
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <el-button @click="thresholdDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveThresholdForm">保存</el-button>
      </template>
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
import { dbAPI } from '@/api/db'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import * as echarts from 'echarts'

const systemStore = useSystemStore()
const loading = ref(false)

// Tab切换
const activeTab = ref('progress')

// 筛选表单
const filterForm = ref({ code: '', name: '' })
const searchProgress = () => {}
const resetFilter = () => { filterForm.value = { code: '', name: '' } }

// 统计数据（从 API 加载）
const stats = ref({ totalPlans: 12, inProgress: 5, completed: 6, delayed: 1 })

// 趋势图
const trendChartRef = ref(null)
const trendChart = shallowRef(null)

// 趋势数据（从 API 加载）
const trendData = ref([
  { day_offset: 0, plan_qty: 2000, actual_qty: 1850 },
  { day_offset: 1, plan_qty: 2000, actual_qty: 1950 },
  { day_offset: 2, plan_qty: 2000, actual_qty: 2100 },
  { day_offset: 3, plan_qty: 2000, actual_qty: 1800 },
  { day_offset: 4, plan_qty: 2000, actual_qty: 2050 },
  { day_offset: 5, plan_qty: 2000, actual_qty: 1900 },
  { day_offset: 6, plan_qty: 2000, actual_qty: 2000 },
])

// 预警报告打印容器
const alertReportRef = ref(null)

// 构建趋势图配置
function buildTrendOption(year) {
  // 根据 day_offset 计算日期
  const baseDate = new Date(`${year}-01-18`)
  const dates = trendData.value.map(d => {
    const date = new Date(baseDate)
    date.setDate(date.getDate() + d.day_offset)
    return date.toISOString().slice(0, 10)
  })
  const planQty = trendData.value.map(d => d.plan_qty)
  const actualQty = trendData.value.map(d => d.actual_qty)

  return {
    tooltip: { trigger: 'axis' },
    legend: { data: ['计划产量', '实际产量'] },
    xAxis: { type: 'category', data: dates },
    yAxis: { type: 'value', name: '产量(套)' },
    series: [
      { name: '计划产量', type: 'line', data: planQty, smooth: true },
      { name: '实际产量', type: 'line', data: actualQty, smooth: true }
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

// 从 API 加载数据
async function loadData() {
  loading.value = true
  try {
    // 并行加载所有数据
    const [
      statsRes,
      trendRes,
      detailRes,
      monitorRes,
      lineStatusRes,
      materialStatusRes,
      decisionRes,
      materialRes
    ] = await Promise.all([
      dbAPI.getSimDashboardStats(),
      dbAPI.getSimDashboardTrend(),
      dbAPI.getSimDashboardDetail(),
      dbAPI.getSimDashboardMonitor(),
      dbAPI.getSimDashboardLineStatus(),
      dbAPI.getSimDashboardMaterialStatus(),
      dbAPI.getSimDashboardDecision(),
      dbAPI.getSimDashboardMaterial()
    ])

    // 统计数据
    if (statsRes.success && statsRes.data) {
      stats.value = {
        totalPlans: statsRes.data.total_plans ?? 12,
        inProgress: statsRes.data.in_progress ?? 5,
        completed: statsRes.data.completed ?? 6,
        delayed: statsRes.data.delayed ?? 1
      }
    }

    // 趋势数据
    if (trendRes.success && trendRes.data) {
      const trend = trendRes.data.items || trendRes.data || []
      if (Array.isArray(trend) && trend.length > 0) {
        trendData.value = trend
      }
    }

    // 明细数据
    if (detailRes.success && detailRes.data) {
      const detail = detailRes.data.items || detailRes.data || []
      if (Array.isArray(detail) && detail.length > 0) {
        rawDetailData.value = detail
      }
    }

    // 监控数据
    if (monitorRes.success && monitorRes.data) {
      const monitor = monitorRes.data.items || monitorRes.data || []
      if (Array.isArray(monitor) && monitor.length > 0) {
        monitorData.value = monitor.map(r => ({
          productCode: r.product_code,
          productName: r.product_name,
          planDemand: r.plan_demand,
          actualDemand: r.actual_demand,
          unit: r.unit,
          demandIncreased: r.demand_increased,
          lineStatus: r.line_status,
          materialStatus: r.material_status,
          emergencyPlan: r.emergency_plan
        }))
      }
    }

    // 生产线状态
    if (lineStatusRes.success && lineStatusRes.data) {
      const lineStatus = lineStatusRes.data.items || lineStatusRes.data || []
      if (Array.isArray(lineStatus) && lineStatus.length > 0) {
        lineStatusData.value = lineStatus.map(r => ({
          item: r.item,
          planValue: r.plan_value,
          actualValue: r.actual_value,
          remark: r.remark
        }))
      }
    }

    // 原材料余量
    if (materialStatusRes.success && materialStatusRes.data) {
      const matStatus = materialStatusRes.data.items || materialStatusRes.data || []
      if (Array.isArray(matStatus) && matStatus.length > 0) {
        materialStatusData.value = matStatus.map(r => ({
          item: r.item,
          planValue: r.plan_value,
          actualValue: r.actual_value,
          remark: r.remark
        }))
      }
    }

    // 决策数据
    if (decisionRes.success && decisionRes.data) {
      const decision = decisionRes.data.items || decisionRes.data || []
      if (Array.isArray(decision) && decision.length > 0) {
        decisionData.value = decision
      }
    }

    // 物资参数
    if (materialRes.success && materialRes.data) {
      const material = materialRes.data.items || materialRes.data || []
      if (Array.isArray(material) && material.length > 0) {
        materialData.value = material.map(r => ({
          id: r.material_id,
          name: r.name,
          unit: r.unit,
          dailyConsume: r.daily_consume,
          safetyStock: r.safety_stock,
          warehouseCapacity: r.warehouse_capacity,
          lineCapacity: r.line_capacity,
          leadTime: r.lead_time
        }))
      }
    }
  } catch (e) {
    console.error('加载看板数据失败:', e)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadData()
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

// 原始明细数据（从 API 加载）
const rawDetailData = ref([
  { plan_no_suffix: '01220001', product_code: 'Ct95221', product_name: '经典风味·农家优选礼盒', plan_qty: 2500, actual_qty: 2100, rate: 84, start_offset: 0, end_offset: 4, status: '进行中' },
  { plan_no_suffix: '01220002', product_code: 'Ct95222', product_name: '黄金砂糖橘·如意分享装', plan_qty: 1875, actual_qty: 1875, rate: 100, start_offset: 0, end_offset: 3, status: '已完成' },
  { plan_no_suffix: '01220003', product_code: 'Ct95223', product_name: '智利进口车厘子 (双J双斤装)', plan_qty: 912, actual_qty: 750, rate: 82, start_offset: 1, end_offset: 5, status: '进行中' },
  { plan_no_suffix: '01220004', product_code: 'Ct95225', product_name: '团圆福气全家欢蔬菜大礼包', plan_qty: 2155, actual_qty: 2155, rate: 100, start_offset: -1, end_offset: 2, status: '已完成' },
  { plan_no_suffix: '01220005', product_code: 'Ct95228', product_name: '半成品净菜组合', plan_qty: 2922, actual_qty: 1500, rate: 51, start_offset: 2, end_offset: 7, status: '延误' },
])

// 构建明细数据（根据年份动态生成日期）
function buildDetailData(year) {
  const baseDate = new Date(`${year}-01-18`)
  return rawDetailData.value.map(item => {
    const startDate = new Date(baseDate)
    startDate.setDate(startDate.getDate() + item.start_offset)
    const endDate = new Date(baseDate)
    endDate.setDate(endDate.getDate() + item.end_offset)
    return {
      planNo: `SCP${year}${item.plan_no_suffix}`,
      productCode: item.product_code,
      productName: item.product_name,
      planQty: item.plan_qty,
      actualQty: item.actual_qty,
      rate: item.rate,
      startDate: startDate.toISOString().slice(0, 10),
      endDate: endDate.toISOString().slice(0, 10),
      status: item.status
    }
  })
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

// 监控数据 - 数据表1
const monitorData = ref([
  { productCode: 'Ct95221', productName: '经典风味·农家优选礼盒', planDemand: 2000, actualDemand: '+15%', unit: '套', demandIncreased: '是', lineStatus: '异常', materialStatus: '异常', emergencyPlan: '查看' },
  { productCode: 'Ct95222', productName: '黄金砂糖橘·如意分享装', planDemand: 1788, actualDemand: '-1.5%', unit: '件', demandIncreased: '否', lineStatus: '正常', materialStatus: '正常', emergencyPlan: '无' },
  { productCode: 'Ct95223', productName: '智利进口车厘子 (双J双斤装)', planDemand: 1820, actualDemand: '-2%', unit: '箱', demandIncreased: '否', lineStatus: '正常', materialStatus: '正常', emergencyPlan: '无' },
  { productCode: 'Ct95224', productName: '农家土鸡蛋·五谷杂粮组合', planDemand: 940, actualDemand: '+5.2%', unit: '套', demandIncreased: '是', lineStatus: '正常', materialStatus: '正常', emergencyPlan: '无' },
  { productCode: 'Ct95225', productName: '团圆福气全家欢蔬菜大礼包', planDemand: 1523, actualDemand: '+7%', unit: '盒', demandIncreased: '是', lineStatus: '正常', materialStatus: '正常', emergencyPlan: '无' },
  { productCode: 'Ct95226', productName: '精选有机时令蔬菜篮 (8味)', planDemand: 1524, actualDemand: '+3.4%', unit: '套', demandIncreased: '是', lineStatus: '正常', materialStatus: '正常', emergencyPlan: '无' },
  { productCode: 'Ct95227', productName: '蜜香红柚·红红火火礼盒', planDemand: 925, actualDemand: '-2.6%', unit: '盒', demandIncreased: '否', lineStatus: '正常', materialStatus: '正常', emergencyPlan: '无' },
  { productCode: 'Ct95228', productName: '半成品净菜组合', planDemand: 850, actualDemand: '-8.8%', unit: '箱', demandIncreased: '否', lineStatus: '正常', materialStatus: '正常', emergencyPlan: '无' },
  { productCode: 'Ct95229', productName: '农家粗粮杂粮大礼包', planDemand: 1955, actualDemand: '+9.5%', unit: '套', demandIncreased: '是', lineStatus: '正常', materialStatus: '正常', emergencyPlan: '无' },
  { productCode: 'Ct95230', productName: '野生干货菌菇礼包', planDemand: 140, actualDemand: '+6.3%', unit: '盒', demandIncreased: '是', lineStatus: '正常', materialStatus: '正常', emergencyPlan: '无' }
])

// 生产线状态详情弹窗 - 数据表2
const lineStatusDialogVisible = ref(false)
const lineStatusData = ref([
  { item: '包装产线日产能', planValue: '2000套', actualValue: '1600套', remark: '真空机故障，效率降至80%' }
])
const showLineStatus = () => { lineStatusDialogVisible.value = true }

// 原材料余量详情弹窗 - 数据表3
const materialStatusDialogVisible = ref(false)
const materialStatusData = ref([
  { item: '东山紫菜到货量', planValue: '5000kg', actualValue: '0kg', remark: '寒潮封路，预计延误3天' },
  { item: '现有紫菜库存', planValue: '200kg', actualValue: '200kg', remark: '仅够维持极少量生产' }
])
const showMaterialStatus = () => { materialStatusDialogVisible.value = true }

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

// 物资消耗与物流参数 - 数据表5
const materialPage = ref(1)
const materialData = ref([
  { id: 'WL001', name: '纸箱', unit: '个', dailyConsume: 500, safetyStock: 200, warehouseCapacity: 3000, lineCapacity: 1000, leadTime: '3天' },
  { id: 'WL002', name: '诏安富硒蛋', unit: '箱', dailyConsume: 380, safetyStock: 610, warehouseCapacity: 2400, lineCapacity: 870, leadTime: '2天' },
  { id: 'WL003', name: '东山虾皮', unit: '千克', dailyConsume: 50, safetyStock: 30, warehouseCapacity: 1350, lineCapacity: 980, leadTime: '5天' },
  { id: 'WL004', name: '头水紫菜', unit: '包', dailyConsume: 560, safetyStock: 270, warehouseCapacity: 6250, lineCapacity: 880, leadTime: '7天' },
  { id: 'WL005', name: '平和琯溪蜜柚', unit: '箱', dailyConsume: 325, safetyStock: 530, warehouseCapacity: 3150, lineCapacity: 790, leadTime: '2天' },
  { id: 'WL006', name: '诏安红星青梅', unit: '千克', dailyConsume: 1000, safetyStock: 3600, warehouseCapacity: 10800, lineCapacity: 2490, leadTime: '6天' },
  { id: 'WL007', name: '云霄枇杷', unit: '箱', dailyConsume: 220, safetyStock: 80, warehouseCapacity: 6650, lineCapacity: 1050, leadTime: '6天' },
  { id: 'WL008', name: '漳浦六鳌地瓜', unit: '箱', dailyConsume: 635, safetyStock: 260, warehouseCapacity: 3550, lineCapacity: 970, leadTime: '6天' },
  { id: 'WL009', name: '龙海浮宫杨梅', unit: '篮', dailyConsume: 375, safetyStock: 780, warehouseCapacity: 4650, lineCapacity: 800, leadTime: '3天' },
  { id: 'WL010', name: '华安铁观音', unit: '盒', dailyConsume: 120, safetyStock: 340, warehouseCapacity: 1700, lineCapacity: 170, leadTime: '4天' },
  { id: 'WL011', name: '南靖金线莲', unit: '千克', dailyConsume: 655, safetyStock: 2010, warehouseCapacity: 6000, lineCapacity: 1370, leadTime: '5天' },
  { id: 'WL012', name: '长泰芦柑', unit: '箱', dailyConsume: 745, safetyStock: 2730, warehouseCapacity: 13650, lineCapacity: 1170, leadTime: '5天' },
  { id: 'WL013', name: '东山鲍鱼', unit: '千克', dailyConsume: 55, safetyStock: 320, warehouseCapacity: 1100, lineCapacity: 1530, leadTime: '6天' },
  { id: 'WL014', name: '诏安八仙茶', unit: '包', dailyConsume: 235, safetyStock: 1030, warehouseCapacity: 5150, lineCapacity: 400, leadTime: '6天' },
  { id: 'WL015', name: '漳浦乌石荔枝', unit: '篮', dailyConsume: 405, safetyStock: 1100, warehouseCapacity: 5500, lineCapacity: 990, leadTime: '3天' },
  { id: 'WL016', name: '龙文豆皮', unit: '包', dailyConsume: 880, safetyStock: 2420, warehouseCapacity: 9650, lineCapacity: 1960, leadTime: '3天' },
  { id: 'WL017', name: '手工面线', unit: '箱', dailyConsume: 710, safetyStock: 850, warehouseCapacity: 8900, lineCapacity: 960, leadTime: '7天' },
  { id: 'WL018', name: '东山巴浪鱼干', unit: '箱', dailyConsume: 285, safetyStock: 140, warehouseCapacity: 1100, lineCapacity: 400, leadTime: '2天' },
  { id: 'WL019', name: '杜浔酥糖', unit: '包', dailyConsume: 270, safetyStock: 1160, warehouseCapacity: 6950, lineCapacity: 360, leadTime: '7天' },
  { id: 'WL020', name: '真空包装袋', unit: '捆', dailyConsume: 90, safetyStock: 300, warehouseCapacity: 1500, lineCapacity: 130, leadTime: '4天' }
])

const paginatedMaterialData = computed(() => {
  const start = (materialPage.value - 1) * 10
  return materialData.value.slice(start, start + 10)
})

// 阈值设置弹窗 - 数据表6
const thresholdDialogVisible = ref(false)
const selectedMaterial = ref(null)

// 库存管理表格数据
const inventoryThresholdData = ref([
  { indicator: '库存量', limitLabel: '下限(再订货点)', value: '', status: '低于下限', action: '' },
  { indicator: '库存量', limitLabel: '上限(最大库存)', value: '', status: '高于上限', action: '' }
])

// 生产管理表格数据
const productionThresholdData = ref([
  { indicator: '进度偏差率', value: '', status: 'normal', action: '' },
  { indicator: '进度偏差率', value: '', status: 'warning', action: '' },
  { indicator: '进度偏差率', value: '', status: 'critical', action: '' }
])

const showThresholdDialog = (row) => {
  selectedMaterial.value = row
  // 根据物料数据初始化表格（不设置默认值，让用户自行填写）
  inventoryThresholdData.value = [
    { indicator: '库存量', limitLabel: '下限(再订货点)', value: '', status: '低于下限', action: '' },
    { indicator: '库存量', limitLabel: '上限(最大库存)', value: '', status: '高于上限', action: '' }
  ]
  productionThresholdData.value = [
    { indicator: '进度偏差率', value: '', status: 'normal', action: '' },
    { indicator: '进度偏差率', value: '', status: 'warning', action: '' },
    { indicator: '进度偏差率', value: '', status: 'critical', action: '' }
  ]
  thresholdDialogVisible.value = true
}

const saveThresholdForm = () => {
  ElMessage.success(`物料 ${selectedMaterial.value.name} 的阈值已保存`)
  thresholdDialogVisible.value = false
}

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

/* 阈值设置弹窗样式 */
.threshold-dialog-content {
  padding: 0 10px;
}

.setting-desc {
  background: #f5f7fa;
  border-radius: 4px;
  padding: 12px 16px;
  margin-bottom: 20px;
}

.setting-desc-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
}

.setting-desc p {
  font-size: 13px;
  color: #606266;
  margin: 0;
  line-height: 1.6;
}

.section-title {
  font-size: 15px;
  font-weight: 500;
  color: #303133;
  margin: 16px 0 12px;
}

.threshold-table {
  margin-bottom: 16px;
}

.threshold-table :deep(.el-table__cell) {
  padding: 12px 0;
}
</style>
