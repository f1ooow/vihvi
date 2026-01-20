<template>
  <div class="plan-formulation page-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>生产计划制定</h2>
      <p class="subtitle">编制供应链计划，包含物资采购、生产作业和库存发运计划</p>
    </div>

    <!-- 供应链计划基本信息 -->
    <el-card class="form-card">
      <template #header>
        <span class="card-title-bar">供应链计划基本信息</span>
      </template>
      <el-form :model="basicForm" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="计划编号">
              <el-input :value="generatedPlanNo" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="计划名称">
              <el-input v-model="basicForm.planName" placeholder="请输入计划名称" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="产品选择">
              <el-select v-model="basicForm.productCode" placeholder="请选择产品" style="width: 100%" @change="onProductChange">
                <el-option v-for="p in productOptions" :key="p.code" :label="p.name" :value="p.code" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="开始日期">
              <el-date-picker v-model="basicForm.startDate" type="date" placeholder="选择开始日期" style="width: 100%" :default-value="defaultDate" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="结束日期">
              <el-date-picker v-model="basicForm.endDate" type="date" placeholder="选择结束日期" style="width: 100%" :default-value="defaultDate" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="计划负责人">
              <el-input v-model="basicForm.manager" placeholder="请输入负责人姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="计划说明">
              <el-input v-model="basicForm.description" type="textarea" :rows="2" placeholder="请输入计划说明（选填）" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <!-- 物资采购计划表 -->
    <el-card class="form-card">
      <template #header>
        <div class="card-header-flex">
          <span class="card-title-bar">数据表1：物资采购计划表</span>
          <div class="header-buttons">
            <el-button size="small" @click="importSamplePurchaseData">一键导入示例</el-button>
            <el-button type="primary" size="small" @click="addPurchaseRow"><el-icon><Plus /></el-icon> 添加行</el-button>
          </div>
        </div>
      </template>
      <el-table :data="purchaseData" border style="width: 100%">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="物料名称" min-width="150" show-overflow-tooltip>
          <template #default="{ row }">
            <el-select v-model="row.materialName" placeholder="请选择物料" filterable style="width: 100%">
              <el-option-group v-for="group in materialGroups" :key="group.label" :label="group.label">
                <el-option v-for="item in group.options" :key="item" :label="item" :value="item" />
              </el-option-group>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="规格" min-width="100" show-overflow-tooltip>
          <template #default="{ row }"><el-input v-model="row.spec" placeholder="规格" /></template>
        </el-table-column>
        <el-table-column label="BOM用量" min-width="90">
          <template #default="{ row }"><el-input-number v-model="row.bomQty" :min="0" controls-position="right" style="width: 100%" /></template>
        </el-table-column>
        <el-table-column label="净需求" min-width="90">
          <template #default="{ row }"><el-input-number v-model="row.netDemand" :min="0" controls-position="right" style="width: 100%" /></template>
        </el-table-column>
        <el-table-column label="提前期(天)" min-width="95">
          <template #default="{ row }"><el-input-number v-model="row.leadTime" :min="0" controls-position="right" style="width: 100%" /></template>
        </el-table-column>
        <el-table-column label="下单时间" min-width="135">
          <template #default="{ row }"><el-date-picker v-model="row.orderTime" type="date" placeholder="选择日期" style="width: 100%" /></template>
        </el-table-column>
        <el-table-column label="备注" min-width="120" show-overflow-tooltip>
          <template #default="{ row }"><el-input v-model="row.remark" placeholder="备注" /></template>
        </el-table-column>
        <el-table-column label="操作" width="70" align="center" fixed="right">
          <template #default="{ $index }">
            <el-button type="danger" link @click="removePurchaseRow($index)"><el-icon><Delete /></el-icon></el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 生产作业计划表 -->
    <el-card class="form-card">
      <template #header>
        <div class="card-header-flex">
          <span class="card-title-bar">数据表2：生产作业计划表</span>
          <div class="header-buttons">
            <el-button size="small" @click="importSampleProductionData">一键导入示例</el-button>
            <el-button type="primary" size="small" @click="addProductionRow"><el-icon><Plus /></el-icon> 添加行</el-button>
          </div>
        </div>
      </template>
      <el-table :data="productionData" border style="width: 100%">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="时间" min-width="135">
          <template #default="{ row }"><el-date-picker v-model="row.date" type="date" placeholder="选择日期" style="width: 100%" /></template>
        </el-table-column>
        <el-table-column label="班次类型" min-width="130">
          <template #default="{ row }">
            <el-select v-model="row.shiftType" placeholder="请选择" style="width: 100%">
              <el-option label="正常班(8小时)" value="正常班(8小时)" />
              <el-option label="加班(2小时)" value="加班(2小时)" />
              <el-option label="加班(4小时)" value="加班(4小时)" />
              <el-option label="外包生产" value="外包生产" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="计划产量(份)" min-width="110">
          <template #default="{ row }"><el-input-number v-model="row.planQty" :min="0" controls-position="right" style="width: 100%" @change="updateCumulativeProduction" /></template>
        </el-table-column>
        <el-table-column prop="cumulativeQty" label="累计产量(份)" min-width="110" show-overflow-tooltip />
        <el-table-column label="配套资源要求" min-width="180" show-overflow-tooltip>
          <template #default="{ row }"><el-input v-model="row.resources" placeholder="如：人员、设备等" /></template>
        </el-table-column>
        <el-table-column label="操作" width="70" align="center" fixed="right">
          <template #default="{ $index }">
            <el-button type="danger" link @click="removeProductionRow($index)"><el-icon><Delete /></el-icon></el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 库存与发运计划表 -->
    <el-card class="form-card">
      <template #header>
        <div class="card-header-flex">
          <span class="card-title-bar">数据表3：库存与发运计划表</span>
          <div class="header-buttons">
            <el-button size="small" @click="importSampleDistributionData">一键导入示例</el-button>
            <el-button type="primary" size="small" @click="addDistributionRow"><el-icon><Plus /></el-icon> 添加行</el-button>
          </div>
        </div>
      </template>
      <el-table :data="distributionData" border style="width: 100%">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="目标区域" min-width="120" show-overflow-tooltip>
          <template #default="{ row }">
            <el-select v-model="row.targetArea" placeholder="请选择" style="width: 100%">
              <el-option v-for="area in areaOptions" :key="area" :label="area" :value="area" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="分配数量(份)" min-width="110">
          <template #default="{ row }"><el-input-number v-model="row.allocQty" :min="0" controls-position="right" style="width: 100%" /></template>
        </el-table-column>
        <el-table-column label="发运时间" min-width="170">
          <template #default="{ row }"><el-date-picker v-model="row.shipTime" type="datetime" placeholder="选择时间" style="width: 100%" /></template>
        </el-table-column>
        <el-table-column label="运输方式" min-width="130" show-overflow-tooltip>
          <template #default="{ row }">
            <el-select v-model="row.transportMode" placeholder="请选择" style="width: 100%">
              <el-option label="4.2米冷链专车" value="4.2米冷链专车" />
              <el-option label="普通货运" value="普通货运" />
              <el-option label="快递配送" value="快递配送" />
              <el-option label="自提" value="自提" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="70" align="center" fixed="right">
          <template #default="{ $index }">
            <el-button type="danger" link @click="removeDistributionRow($index)"><el-icon><Delete /></el-icon></el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="form-footer">
        <el-button @click="saveDraft"><el-icon><Document /></el-icon> 保存草稿</el-button>
        <el-button type="success" @click="submitPlan"><el-icon><Check /></el-icon> 提交计划</el-button>
      </div>
    </el-card>

    <!-- 供应链计划报告明细表 -->
    <el-card class="form-card">
      <template #header>
        <div class="card-header-flex">
          <span class="card-title-bar">供应链计划报告明细表</span>
          <el-button size="small" @click="exportReports"><el-icon><Download /></el-icon> 导出报告</el-button>
        </div>
      </template>
      <el-table :data="paginatedReportData" stripe border style="width: 100%">
        <el-table-column prop="planNo" label="计划编号" min-width="160" show-overflow-tooltip />
        <el-table-column prop="planName" label="计划名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="productName" label="产品名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="manager" label="计划负责人" min-width="120" show-overflow-tooltip />
        <el-table-column prop="createTime" label="创建时间" min-width="160" show-overflow-tooltip />
        <el-table-column label="状态" min-width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="120" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="viewReport(row)"><el-icon><View /></el-icon> 查看</el-button>
            <el-button type="danger" link @click="deleteReport(row)"><el-icon><Delete /></el-icon> 删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="reportData.length === 0" class="empty-state">
        <el-icon :size="48" color="#c0c4cc"><Document /></el-icon>
        <p>暂无供应链计划报告数据，请先填写并提交计划</p>
      </div>
      <div v-else class="pagination-section">
        <span class="pagination-info">共 {{ reportData.length }} 条记录</span>
        <el-pagination v-model:current-page="reportPage" :page-size="10" :total="reportData.length" layout="prev, pager, next" />
      </div>
    </el-card>

    <!-- 查看详情弹窗 -->
    <el-dialog v-model="detailModalVisible" title="供应链计划详情" width="900px">
      <div v-if="currentReport">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="计划编号">{{ currentReport.planNo }}</el-descriptions-item>
          <el-descriptions-item label="计划名称">{{ currentReport.planName }}</el-descriptions-item>
          <el-descriptions-item label="产品名称">{{ currentReport.productName }}</el-descriptions-item>
          <el-descriptions-item label="负责人">{{ currentReport.manager }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentReport.createTime }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(currentReport.status)">{{ currentReport.status }}</el-tag>
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Plus, Delete, Document, Check, Download, View, Edit } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as XLSX from 'xlsx'
import { useSystemStore } from '@/stores/system'
import { dbAPI } from '@/api/db'

const systemStore = useSystemStore()
const loading = ref(false)

// 默认日期
const defaultDate = computed(() => systemStore.systemDate)

// 生成计划编号（动态年份）
const generatedPlanNo = computed(() => {
  const year = systemStore.systemYear
  const month = String(systemStore.FIXED_MONTH).padStart(2, '0')
  const day = String(systemStore.FIXED_DAY).padStart(2, '0')
  return `SCP${year}${month}${day}0001`
})

// 产品选项（从 API 加载）
const productOptions = ref([
  { code: 'Ct95221', name: '经典风味·农家优选礼盒' },
  { code: 'Ct95222', name: '黄金砂糖橘·如意分享装' },
  { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)' },
  { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合' },
  { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包' },
  { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)' },
  { code: 'Ct95227', name: '蜜香红柚·红红火火礼盒' },
  { code: 'Ct95228', name: '半成品净菜组合' },
  { code: 'Ct95229', name: '农家粗粮杂粮大礼包' },
  { code: 'Ct95230', name: '野生干货菌菇礼包' }
])

// 物料分组（从 API 加载）
const materialGroups = ref([
  { label: '成品', options: ['经典风味·农家优选礼盒', '黄金砂糖橘·如意分享装', '智利进口车厘子 (双J双斤装)', '农家土鸡蛋·五谷杂粮组合', '团圆福气全家欢蔬菜大礼包', '精选有机时令蔬菜篮 (8味)', '蜜香红柚·红红火火礼盒', '半成品净菜组合', '农家粗粮杂粮大礼包', '野生干货菌菇礼包'] },
  { label: '包材', options: ['定制礼盒(包材)', '定制包装盒(包材)', '泡沫保温箱', '环保纸箱(包材)', '竹编菜篮(包材)', '气调保鲜盒(包材)', '保鲜袋', '冰袋', '防震垫', '冷链保鲜袋', '防震网套', '冷链保温袋', '蛋托'] },
  { label: '水果类', options: ['黄金砂糖橘', '智利车厘子JJ级', '蜜香红柚'] },
  { label: '海鲜干货类', options: ['东山虾皮', '头水紫菜', '野生黑木耳', '野生香菇', '松茸干', '羊肚菌'] },
  { label: '蛋类', options: ['诏安富硒蛋', '农家土鸡蛋'] },
  { label: '蔬菜类', options: ['有机白菜', '有机萝卜', '有机青菜', '有机西红柿', '有机生菜', '有机菠菜', '有机芹菜', '有机小白菜', '有机油菜', '净菜土豆丝', '净菜芹菜段', '净菜胡萝卜片', '净菜青椒丝'] },
  { label: '粗粮杂粮类', options: ['五谷杂粮包', '黑米', '红豆', '绿豆', '燕麦', '藜麦'] }
])

// 区域选项（从 API 加载）
const areaOptions = ref(['广州中心仓', '深圳分仓', '上海分仓', '北京分仓', '杭州分仓', '成都分仓', '武汉分仓', '西安分仓', '南京分仓'])

// 基本信息表单
const basicForm = ref({
  planName: '',
  productCode: '',
  startDate: null,
  endDate: null,
  manager: '',
  description: ''
})

const onProductChange = () => {}

// 采购计划数据
const purchaseData = ref([
  { materialName: '', spec: '', bomQty: 0, netDemand: 0, leadTime: 0, orderTime: null, remark: '' }
])

const addPurchaseRow = () => {
  purchaseData.value.push({ materialName: '', spec: '', bomQty: 0, netDemand: 0, leadTime: 0, orderTime: null, remark: '' })
}

const removePurchaseRow = (index) => {
  if (purchaseData.value.length > 1) purchaseData.value.splice(index, 1)
}

const importSamplePurchaseData = () => {
  purchaseData.value = [
    { materialName: '定制礼盒(包材)', spec: '1个', bomQty: 1, netDemand: 2500, leadTime: 3, orderTime: new Date(`${systemStore.systemYear}-01-05`), remark: '需提前下单' },
    { materialName: '东山虾皮', spec: '250g/袋', bomQty: 2, netDemand: 5000, leadTime: 2, orderTime: new Date(`${systemStore.systemYear}-01-06`), remark: '' },
    { materialName: '头水紫菜', spec: '100g/包', bomQty: 2, netDemand: 5000, leadTime: 3, orderTime: new Date(`${systemStore.systemYear}-01-05`), remark: '' },
    { materialName: '诏安富硒蛋', spec: '30枚/盒', bomQty: 1, netDemand: 2500, leadTime: 3, orderTime: new Date(`${systemStore.systemYear}-01-05`), remark: '需冷链运输' }
  ]
  ElMessage.success('采购计划示例数据已导入')
}

// 生产作业计划数据
const productionData = ref([
  { date: null, shiftType: '', planQty: 0, cumulativeQty: 0, resources: '' }
])

const addProductionRow = () => {
  productionData.value.push({ date: null, shiftType: '', planQty: 0, cumulativeQty: 0, resources: '' })
  updateCumulativeProduction()
}

const removeProductionRow = (index) => {
  if (productionData.value.length > 1) {
    productionData.value.splice(index, 1)
    updateCumulativeProduction()
  }
}

const updateCumulativeProduction = () => {
  let cumulative = 0
  productionData.value.forEach(row => {
    cumulative += row.planQty || 0
    row.cumulativeQty = cumulative
  })
}

const importSampleProductionData = () => {
  const year = systemStore.systemYear
  productionData.value = [
    { date: new Date(`${year}-01-08`), shiftType: '正常班(8小时)', planQty: 500, cumulativeQty: 500, resources: '生产线A，8名工人' },
    { date: new Date(`${year}-01-09`), shiftType: '正常班(8小时)', planQty: 600, cumulativeQty: 1100, resources: '生产线A，8名工人' },
    { date: new Date(`${year}-01-10`), shiftType: '加班(2小时)', planQty: 750, cumulativeQty: 1850, resources: '生产线A，8名工人，加班2小时' },
    { date: new Date(`${year}-01-11`), shiftType: '正常班(8小时)', planQty: 650, cumulativeQty: 2500, resources: '生产线A，8名工人' }
  ]
  ElMessage.success('生产作业计划示例数据已导入')
}

// 库存与发运计划数据
const distributionData = ref([
  { targetArea: '', allocQty: 0, shipTime: null, transportMode: '' }
])

const addDistributionRow = () => {
  distributionData.value.push({ targetArea: '', allocQty: 0, shipTime: null, transportMode: '' })
}

const removeDistributionRow = (index) => {
  if (distributionData.value.length > 1) distributionData.value.splice(index, 1)
}

const importSampleDistributionData = () => {
  const year = systemStore.systemYear
  distributionData.value = [
    { targetArea: '广州中心仓', allocQty: 1250, shipTime: new Date(`${year}-01-12T08:00`), transportMode: '4.2米冷链专车' },
    { targetArea: '深圳分仓', allocQty: 750, shipTime: new Date(`${year}-01-12T10:00`), transportMode: '4.2米冷链专车' },
    { targetArea: '上海分仓', allocQty: 500, shipTime: new Date(`${year}-01-12T14:00`), transportMode: '普通货运' }
  ]
  ElMessage.success('库存与发运计划示例数据已导入')
}

// 保存草稿
const saveDraft = () => {
  ElMessage.success('草稿已保存')
}

// 格式化系统创建时间（年份使用仿真年份，时分使用真实时间）
function formatSystemCreateTime(now) {
  const y = systemStore.systemYear
  const m = String(systemStore.FIXED_MONTH).padStart(2, '0')
  const d = String(systemStore.FIXED_DAY).padStart(2, '0')
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${d} ${hh}:${mm}`
}

// 提交计划
const submitPlan = () => {
  if (!basicForm.value.planName || !basicForm.value.productCode) {
    ElMessage.warning('请填写完整的基本信息')
    return
  }
  const product = productOptions.value.find(p => p.code === basicForm.value.productCode)
  const now = new Date()
  const newReport = {
    planNo: generatedPlanNo.value,
    planName: basicForm.value.planName,
    productName: product?.name || '',
    manager: basicForm.value.manager,
    createTime: formatSystemCreateTime(now),
    status: '已提交'
  }
  reportData.value.unshift(newReport)
  ElMessage.success('计划提交成功')
}

// 报告数据
const reportData = ref([])
const reportPage = ref(1)

const paginatedReportData = computed(() => {
  const start = (reportPage.value - 1) * 10
  return reportData.value.slice(start, start + 10)
})

const getStatusType = (status) => {
  const map = { '草稿': 'info', '已提交': 'primary', '已审批': 'success', '已驳回': 'danger' }
  return map[status] || 'info'
}

// 弹窗
const detailModalVisible = ref(false)
const currentReport = ref(null)

const viewReport = (row) => {
  currentReport.value = row
  detailModalVisible.value = true
}

const editReport = (row) => {
  ElMessage.info('编辑功能开发中')
}

const deleteReport = (row) => {
  ElMessageBox.confirm('确定要删除此计划吗？', '提示', { type: 'warning' }).then(() => {
    const index = reportData.value.findIndex(r => r.planNo === row.planNo)
    if (index > -1) {
      reportData.value.splice(index, 1)
      ElMessage.success('删除成功')
    }
  }).catch(() => {})
}

const exportReports = () => {
  if (reportData.value.length === 0) {
    ElMessage.warning('暂无数据可导出')
    return
  }
  const data = reportData.value.map(r => ({
    '计划编号': r.planNo,
    '计划名称': r.planName,
    '产品名称': r.productName,
    '计划负责人': r.manager,
    '创建时间': r.createTime,
    '状态': r.status
  }))
  const ws = XLSX.utils.json_to_sheet(data)
  ws['!cols'] = [{ wch: 18 }, { wch: 25 }, { wch: 25 }, { wch: 12 }, { wch: 16 }, { wch: 10 }]
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '供应链计划报告')
  XLSX.writeFile(wb, `供应链计划报告_${systemStore.systemDateISO}.xlsx`)
  ElMessage.success('导出成功')
}

// ==================== 数据加载 ====================
async function loadData() {
  loading.value = true
  try {
    // 加载产品选项
    const productsRes = await dbAPI.getSimPlanProducts()
    if (productsRes.success && productsRes.data) {
      const products = productsRes.data.items || productsRes.data || []
      if (Array.isArray(products) && products.length > 0) {
        productOptions.value = products.map(p => ({
          code: p.product_code,
          name: p.product_name
        }))
      }
    }

    // 加载物料分组
    const groupsRes = await dbAPI.getSimMaterialGroups()
    if (groupsRes.success && groupsRes.data) {
      const groups = groupsRes.data.items || groupsRes.data || []
      if (Array.isArray(groups) && groups.length > 0) {
        materialGroups.value = groups.map(g => ({
          label: g.label,
          options: g.options ? g.options.split(',') : []
        }))
      }
    }

    // 加载工作中心（区域选项）
    const centersRes = await dbAPI.getSimWorkCenters()
    if (centersRes.success && centersRes.data) {
      const centers = centersRes.data.items || centersRes.data || []
      if (Array.isArray(centers) && centers.length > 0) {
        areaOptions.value = centers.map(c => c.name)
      }
    }

    // 加载已有的计划报告
    const plansRes = await dbAPI.getSimPlans()
    if (plansRes.success && plansRes.data) {
      const plans = plansRes.data.items || plansRes.data || []
      if (Array.isArray(plans) && plans.length > 0) {
        reportData.value = plans.map(p => ({
          planNo: p.plan_no,
          planName: p.plan_name,
          productName: p.product_name,
          manager: p.manager,
          createTime: p.create_time,
          status: p.status
        }))
      }
    }
  } catch (error) {
    console.error('加载生产计划数据失败:', error)
    // 失败时使用已初始化的默认数据
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})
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

.form-card {
  margin-bottom: 20px;
}

:deep(.el-card) {
  border-radius: 8px;
  border: none;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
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

.header-buttons {
  display: flex;
  gap: 8px;
}

.form-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 16px;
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

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #a8abb2;
}

.empty-state p {
  margin-top: 12px;
  font-size: 14px;
}

:deep(.el-card__header) {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

:deep(.el-card__body) {
  padding: 20px;
}
</style>
