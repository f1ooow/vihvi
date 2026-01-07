<template>
  <div class="delivery-data-page">
    <!-- 面包屑 -->
    <div class="breadcrumb">
      数据中心 / <span class="current">物流配送</span>
    </div>

    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card">
        <div class="stat-label">配送总运费</div>
        <div class="stat-value">{{ formatCurrency(stats.total_freight) }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">配送单数</div>
        <div class="stat-value">{{ formatNumber(stats.delivery_count) }}</div>
        <div class="stat-trend">单</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">配送总里程</div>
        <div class="stat-value">{{ formatNumber(stats.total_distance) }}</div>
        <div class="stat-trend">公里</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">准时率</div>
        <div class="stat-value" :class="{ 'text-success': stats.on_time_rate >= 95, 'text-warning': stats.on_time_rate < 95 }">
          {{ stats.on_time_rate }}%
        </div>
      </div>
    </div>

    <!-- 数据卡片 -->
    <el-card class="data-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">配送记录</span>
        </div>
      </template>

      <!-- 筛选条件 -->
      <div class="filter-bar">
        <el-form :inline="true" :model="filters" class="filter-form">
          <el-form-item label="时间范围">
            <el-select v-model="filters.dateRange" @change="handleDateRangeChange" style="width: 120px">
              <el-option label="近7天" value="7" />
              <el-option label="近30天" value="30" />
              <el-option label="近3个月" value="90" />
              <el-option label="自定义" value="custom" />
            </el-select>
          </el-form-item>
          <el-form-item label="开始日期">
            <el-date-picker v-model="filters.startDate" type="date" placeholder="选择日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 140px" />
          </el-form-item>
          <el-form-item label="结束日期">
            <el-date-picker v-model="filters.endDate" type="date" placeholder="选择日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 140px" />
          </el-form-item>
          <el-form-item label="配送状态">
            <el-select v-model="filters.status" clearable placeholder="全部状态" style="width: 120px">
              <el-option label="已完成" value="已完成" />
              <el-option label="配送中" value="配送中" />
              <el-option label="待发货" value="待发货" />
            </el-select>
          </el-form-item>
          <el-form-item label="车辆类型">
            <el-select v-model="filters.vehicleType" clearable placeholder="全部类型" style="width: 120px">
              <el-option label="冷藏车" value="冷藏车" />
              <el-option label="普通货车" value="普通货车" />
              <el-option label="小型面包车" value="小型面包车" />
            </el-select>
          </el-form-item>
          <el-form-item label="配送区域">
            <el-select v-model="filters.region" clearable placeholder="全部区域" style="width: 120px">
              <el-option label="漳州" value="漳州市" />
              <el-option label="上海" value="上海市" />
              <el-option label="北京" value="北京市" />
              <el-option label="广州" value="广州市" />
              <el-option label="深圳" value="深圳市" />
              <el-option label="杭州" value="杭州市" />
              <el-option label="南京" value="南京市" />
              <el-option label="成都" value="成都市" />
              <el-option label="武汉" value="武汉市" />
              <el-option label="西安" value="西安市" />
              <el-option label="重庆" value="重庆市" />
              <el-option label="青岛" value="青岛市" />
              <el-option label="大连" value="大连市" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
            <el-button type="success" @click="handleCreateDelivery">
              <el-icon><Plus /></el-icon>新增配送
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 显示字段选择 -->
      <div class="field-selector" :class="{ expanded: fieldSelectorExpanded }">
        <div class="field-header" @click="fieldSelectorExpanded = !fieldSelectorExpanded">
          <div class="field-title-wrap">
            <el-icon class="expand-icon"><ArrowRight /></el-icon>
            <span class="field-title">显示字段</span>
            <span class="field-count">已选 {{ displayFields.length }} 项</span>
          </div>
          <div class="field-actions" @click.stop>
            <el-button size="small" link @click="selectAllDisplayFields">全选</el-button>
            <el-button size="small" link @click="selectDefaultFields">默认</el-button>
            <el-button type="success" size="small" @click="showExportDialog">
              <el-icon><Download /></el-icon>导出Excel
            </el-button>
          </div>
        </div>
        <div class="field-content">
          <el-checkbox-group v-model="displayFields">
            <el-checkbox v-for="field in allFieldsConfig" :key="field.key" :label="field.key">
              {{ field.label }}
            </el-checkbox>
          </el-checkbox-group>
        </div>
      </div>

      <!-- 配送记录表格 -->
      <el-table :data="tableData" v-loading="loading" stripe border show-overflow-tooltip style="width: 100%" max-height="500">
        <el-table-column v-if="displayFields.includes('订单编号')" prop="订单编号" label="订单编号" width="140" fixed />
        <el-table-column v-if="displayFields.includes('客户名称')" prop="客户名称" label="客户名称" min-width="140" />
        <el-table-column v-if="displayFields.includes('客户区域')" prop="客户区域" label="区域" min-width="150">
          <template #default="{ row }">
            <span>{{ row.客户区域 }}</span>
          </template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('发货仓库')" prop="发货仓库" label="发货仓库" width="120" />
        <el-table-column v-if="displayFields.includes('车辆类型')" prop="车辆类型" label="车辆类型" width="100" />
        <el-table-column v-if="displayFields.includes('司机姓名')" prop="司机姓名" label="司机" width="80" />
        <el-table-column v-if="displayFields.includes('发车时间')" prop="发车时间" label="发车时间" width="150">
          <template #default="{ row }">{{ systemStore.offsetDate(row.发车时间) }}</template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('承诺时间')" prop="承诺时间" label="承诺时间" width="150">
          <template #default="{ row }">{{ systemStore.offsetDate(row.承诺时间) }}</template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('实际到达')" prop="实际到达" label="实际到达" width="150">
          <template #default="{ row }">{{ systemStore.offsetDate(row.实际到达) }}</template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('配送距离')" prop="配送距离" label="距离(km)" width="90" align="right" />
        <el-table-column v-if="displayFields.includes('运费')" prop="运费" label="运费" width="100" align="right">
          <template #default="{ row }">{{ formatCurrency(row.运费) }}</template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('配送状态')" prop="配送状态" label="状态" width="90" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="getStatusType(row.配送状态)">{{ row.配送状态 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('时效评价')" prop="时效评价" label="时效" width="80" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.时效评价 !== '-'" size="small" :type="row.时效评价 === '准时' ? 'success' : 'danger'">{{ row.时效评价 }}</el-tag>
            <span v-else class="text-muted">-</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="140" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>编辑
            </el-button>
            <el-button type="danger" size="small" link @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-bar">
        <div class="pagination-info">共 {{ pagination.total }} 条记录</div>
        <el-pagination v-model:current-page="pagination.page" v-model:page-size="pagination.pageSize" :page-sizes="[10, 20, 50, 100]" :total="pagination.total" layout="sizes, prev, pager, next, jumper" @size-change="handleSizeChange" @current-change="handlePageChange" />
      </div>
    </el-card>

    <!-- 导出对话框 -->
    <el-dialog v-model="exportDialogVisible" title="导出Excel" width="520px">
      <div class="export-dialog-content">
        <div class="export-tip">请选择要导出的字段：</div>
        <el-checkbox-group v-model="exportFields">
          <el-checkbox v-for="field in allFieldsConfig" :key="field.key" :label="field.key">{{ field.label }}</el-checkbox>
        </el-checkbox-group>
        <div class="export-summary">已选择 {{ exportFields.length }} 个字段，共 {{ pagination.total }} 条数据</div>
      </div>
      <template #footer>
        <el-button @click="selectAllExportFields">全选</el-button>
        <el-button @click="exportFields = []">清空</el-button>
        <el-button type="primary" @click="handleExport" :loading="exporting">确认导出</el-button>
      </template>
    </el-dialog>

    <!-- 编辑/新增配送对话框 -->
    <el-dialog v-model="editDialogVisible" :title="isCreating ? '新增配送记录' : '编辑配送记录'" width="650px">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <!-- 新增时需要选择客户 -->
        <el-form-item v-if="isCreating" label="选择客户" prop="to_customer_id">
          <el-select v-model="formData.to_customer_id" filterable placeholder="请选择客户" style="width: 100%" @change="handleCustomerChange">
            <el-option v-for="c in customerList" :key="c.id" :label="`${c.name} (${c.region})`" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="发货仓库" prop="from_warehouse">
          <el-select v-model="formData.from_warehouse" placeholder="请选择仓库" style="width: 100%">
            <el-option v-for="w in warehouseList" :key="w.id" :label="w.name" :value="w.name" />
          </el-select>
        </el-form-item>
        <el-form-item label="收货地址" prop="to_address">
          <el-input v-model="formData.to_address" placeholder="请输入收货地址" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="车辆类型" prop="vehicle_type">
              <el-select v-model="formData.vehicle_type" placeholder="请选择" style="width: 100%">
                <el-option label="冷藏车" value="冷藏车" />
                <el-option label="普通货车" value="普通货车" />
                <el-option label="小型面包车" value="小型面包车" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="司机姓名" prop="driver_name">
              <el-input v-model="formData.driver_name" placeholder="请输入司机姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="发车时间">
              <el-date-picker v-model="formData.departure_time" type="datetime" format="YYYY-MM-DD HH:mm" value-format="YYYY-MM-DD HH:mm:ss" placeholder="选择发车时间" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="承诺时间" prop="promised_time">
              <el-date-picker v-model="formData.promised_time" type="datetime" format="YYYY-MM-DD HH:mm" value-format="YYYY-MM-DD HH:mm:ss" placeholder="选择承诺时间" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="实际到达">
              <el-date-picker v-model="formData.actual_arrival_time" type="datetime" format="YYYY-MM-DD HH:mm" value-format="YYYY-MM-DD HH:mm:ss" placeholder="选择到达时间" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="配送状态" prop="status">
              <el-select v-model="formData.status" placeholder="请选择" style="width: 100%">
                <el-option label="待发货" value="待发货" />
                <el-option label="配送中" value="配送中" />
                <el-option label="已完成" value="已完成" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="配送距离">
              <el-input-number v-model="formData.route_distance" :precision="1" :min="0" :controls="false" style="width: 100%" />
              <span style="margin-left: 8px; color: #999;">公里</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="运费">
              <el-input-number v-model="formData.freight_cost" :precision="2" :min="0" :controls="false" style="width: 100%" />
              <span style="margin-left: 8px; color: #999;">元</span>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">{{ isCreating ? '创建' : '保存' }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Download, ArrowRight, Edit, Delete, Plus } from '@element-plus/icons-vue'
import * as XLSX from 'xlsx'
import { dbAPI } from '@/api/db'
import { useSystemStore } from '@/stores/system'

const systemStore = useSystemStore()

const loading = ref(false)
const exporting = ref(false)
const submitting = ref(false)
const fieldSelectorExpanded = ref(false)
const tableData = ref([])
const exportDialogVisible = ref(false)
const editDialogVisible = ref(false)
const editingId = ref(null)
const isCreating = ref(false)
const formRef = ref(null)

// 客户和仓库列表
const customerList = ref([])
const warehouseList = ref([
  { id: 1, name: '漳州中心仓' },
  { id: 2, name: '龙文分仓' },
  { id: 3, name: '龙海分仓' },
  { id: 4, name: '上海浦东仓' },
  { id: 5, name: '北京朝阳仓' },
  { id: 6, name: '广州天河仓' },
  { id: 7, name: '深圳福田仓' },
  { id: 8, name: '杭州余杭仓' },
  { id: 9, name: '南京江宁仓' },
  { id: 10, name: '成都双流仓' },
  { id: 11, name: '武汉东西湖仓' },
  { id: 12, name: '西安未央仓' },
  { id: 13, name: '重庆渝北仓' },
  { id: 14, name: '青岛城阳仓' },
  { id: 15, name: '大连开发区仓' },
])

const formData = reactive({
  order_id: null,
  to_customer_id: null,
  from_warehouse: '漳州中心仓',
  to_address: '',
  vehicle_type: '',
  driver_name: '',
  departure_time: '',
  promised_time: '',
  actual_arrival_time: '',
  freight_cost: 0,
  route_distance: 0,
  status: '待发货'
})

const formRules = {
  to_customer_id: [{ required: true, message: '请选择客户', trigger: 'change' }],
  from_warehouse: [{ required: true, message: '请选择发货仓库', trigger: 'change' }],
  to_address: [{ required: true, message: '请输入收货地址', trigger: 'blur' }],
  vehicle_type: [{ required: true, message: '请选择车辆类型', trigger: 'change' }],
  driver_name: [{ required: true, message: '请输入司机姓名', trigger: 'blur' }],
  promised_time: [{ required: true, message: '请选择承诺时间', trigger: 'change' }],
  status: [{ required: true, message: '请选择配送状态', trigger: 'change' }]
}

const stats = reactive({ delivery_count: 0, total_distance: 0, total_freight: 0, on_time_rate: 0 })

const filters = reactive({ dateRange: '90', startDate: '', endDate: '', status: '', vehicleType: '', region: '' })
const pagination = reactive({ page: 1, pageSize: 20, total: 0 })

const allFieldsConfig = [
  { key: '订单编号', label: '订单编号' },
  { key: '客户名称', label: '客户名称' },
  { key: '商品名称', label: '商品名称' },
  { key: '订单数量', label: '订单数量' },
  { key: '签收数量', label: '签收数量' },
  { key: '客户区域', label: '客户区域' },
  { key: '发货仓库', label: '发货仓库' },
  { key: '车辆类型', label: '车辆类型' },
  { key: '司机姓名', label: '司机姓名' },
  { key: '下单时间', label: '下单时间' },
  { key: '发车时间', label: '发车时间' },
  { key: '承诺时间', label: '承诺时间' },
  { key: '实际到达', label: '实际到达' },
  { key: '配送距离', label: '配送距离' },
  { key: '运费', label: '运费' },
  { key: '配送状态', label: '配送状态' },
  { key: '签收状态', label: '签收状态' },
  { key: '时效评价', label: '时效评价' }
]

const defaultFields = ['订单编号', '客户名称', '客户区域', '车辆类型', '发车时间', '配送距离', '运费', '配送状态', '时效评价']
const displayFields = ref([...defaultFields])
const exportFields = ref([...defaultFields])

function selectAllDisplayFields() { displayFields.value = allFieldsConfig.map(f => f.key) }
function selectDefaultFields() { displayFields.value = [...defaultFields] }
function showExportDialog() { exportFields.value = [...displayFields.value]; exportDialogVisible.value = true }
function selectAllExportFields() { exportFields.value = allFieldsConfig.map(f => f.key) }

function formatCurrency(value) {
  if (!value && value !== 0) return '-'
  return '¥' + Number(value).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
function formatNumber(value) { return (!value && value !== 0) ? '0' : Number(value).toLocaleString('zh-CN') }
function getStatusType(status) { return { '已完成': 'success', '配送中': 'warning', '待发货': 'info' }[status] || 'info' }

function calculateDateRange(days) {
  const end = new Date(systemStore.systemDate), start = new Date(systemStore.systemDate)
  start.setDate(start.getDate() - days)
  return { startDate: start.toISOString().split('T')[0], endDate: end.toISOString().split('T')[0] }
}

function handleDateRangeChange(value) {
  if (value !== 'custom') {
    const { startDate, endDate } = calculateDateRange(parseInt(value))
    filters.startDate = startDate
    filters.endDate = endDate
  }
}

async function fetchStats() {
  try {
    const params = {
      start_date: systemStore.deoffsetDate(filters.startDate) || undefined,
      end_date: systemStore.deoffsetDate(filters.endDate) || undefined
    }
    const result = await dbAPI.getDeliveriesSummary(params)
    if (result.success) {
      Object.assign(stats, result.data)
    }
  } catch (error) { console.error('获取配送统计失败:', error) }
}

async function fetchData() {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      page_size: pagination.pageSize,
      start_date: systemStore.deoffsetDate(filters.startDate) || undefined,
      end_date: systemStore.deoffsetDate(filters.endDate) || undefined,
      status: filters.status || undefined,
      vehicle_type: filters.vehicleType || undefined,
      region: filters.region || undefined
    }
    const result = await dbAPI.getDeliveriesWithDetails(params)
    if (result.success) {
      tableData.value = result.data.items
      pagination.total = result.data.total
    } else {
      ElMessage.error(result.error || '获取数据失败')
    }
  } catch (error) { console.error('获取配送记录失败:', error); ElMessage.error('获取数据失败') }
  finally { loading.value = false }
}

function handleSearch() { pagination.page = 1; fetchData(); fetchStats() }
function handlePageChange() { fetchData() }
function handleSizeChange() { pagination.page = 1; fetchData() }
function handleReset() { filters.dateRange = '90'; filters.status = ''; filters.vehicleType = ''; filters.region = ''; handleDateRangeChange('90'); handleSearch() }

async function handleExport() {
  if (exportFields.value.length === 0) {
    ElMessage.warning('请至少选择一个导出字段')
    return
  }
  exporting.value = true
  try {
    const params = {
      page: 1,
      page_size: 9999,
      start_date: systemStore.deoffsetDate(filters.startDate) || undefined,
      end_date: systemStore.deoffsetDate(filters.endDate) || undefined,
      status: filters.status || undefined,
      vehicle_type: filters.vehicleType || undefined,
      region: filters.region || undefined
    }
    const result = await dbAPI.getDeliveriesWithDetails(params)
    if (!result.success) {
      ElMessage.error(result.error || '获取数据失败')
      return
    }
    const exportData = result.data.items.map(item => {
      const row = {}
      const dateFields = ['发车时间', '承诺时间', '实际到达']
      exportFields.value.forEach(field => {
        // 日期字段需要转换为显示年份
        if (dateFields.includes(field)) {
          row[field] = systemStore.offsetDate(item[field])
        } else {
          row[field] = item[field]
        }
      })
      return row
    })
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(exportData)
    ws['!cols'] = exportFields.value.map(() => ({ wch: 16 }))
    XLSX.utils.book_append_sheet(wb, ws, '物流配送')
    XLSX.writeFile(wb, `物流配送_${systemStore.systemDateISO}.xlsx`)
    exportDialogVisible.value = false
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  } finally {
    exporting.value = false
  }
}

// ==================== 配送编辑/删除 ====================
async function fetchCustomers() {
  try {
    const result = await dbAPI.getCustomers({ page_size: 1000 })
    if (result.success) {
      customerList.value = result.data.items || []
    }
  } catch (error) {
    console.error('获取客户列表失败:', error)
  }
}

function handleCustomerChange(customerId) {
  const customer = customerList.value.find(c => c.id === customerId)
  if (customer) {
    formData.to_address = customer.address || ''
  }
}

function handleCreateDelivery() {
  isCreating.value = true
  editingId.value = null
  // 重置表单
  formData.order_id = null
  formData.to_customer_id = null
  formData.from_warehouse = '漳州中心仓'
  formData.to_address = ''
  formData.vehicle_type = ''
  formData.driver_name = ''
  formData.departure_time = ''
  formData.promised_time = ''
  formData.actual_arrival_time = ''
  formData.freight_cost = 0
  formData.route_distance = 0
  formData.status = '待发货'
  editDialogVisible.value = true
}

function handleEdit(row) {
  isCreating.value = false
  editingId.value = row.id
  formData.order_id = null  // 编辑时不改变关联订单
  formData.to_customer_id = null  // 编辑时需要单独获取
  formData.from_warehouse = row.发货仓库 || '漳州中心仓'
  formData.to_address = row.收货地址 || ''
  formData.vehicle_type = row.车辆类型 || ''
  formData.driver_name = row.司机姓名 || ''
  formData.departure_time = row.发车时间 || ''
  formData.promised_time = row.承诺时间 || ''
  formData.actual_arrival_time = row.实际到达 || ''
  formData.freight_cost = row.运费 || 0
  formData.route_distance = row.配送距离 || 0
  formData.status = row.配送状态 || ''
  editDialogVisible.value = true
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitting.value = true
    try {
      let result
      if (isCreating.value) {
        result = await dbAPI.createDelivery(formData)
      } else {
        result = await dbAPI.updateDelivery(editingId.value, formData)
      }
      if (result.success) {
        ElMessage.success(isCreating.value ? '创建成功' : '更新成功')
        editDialogVisible.value = false
        fetchData()
        fetchStats()
      } else {
        ElMessage.error(result.error || (isCreating.value ? '创建失败' : '更新失败'))
      }
    } catch (error) {
      console.error('操作失败:', error)
      ElMessage.error('操作失败')
    } finally {
      submitting.value = false
    }
  })
}

function handleDelete(row) {
  ElMessageBox.confirm(`确定要删除该配送记录吗？`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const result = await dbAPI.deleteDelivery(row.id)
      if (result.success) {
        ElMessage.success('删除成功')
        fetchData()
        fetchStats()
      } else {
        ElMessage.error(result.error || '删除失败')
      }
    } catch (error) {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }).catch(() => {})
}

onMounted(() => {
  handleDateRangeChange('90')
  handleSearch()
  fetchCustomers()
})

// 监听系统年份变化
watch(() => systemStore.systemYear, () => {
  handleDateRangeChange(filters.dateRange)
  handleSearch()
})
</script>

<style scoped>
.delivery-data-page { padding: 0; }
.breadcrumb { margin-bottom: 16px; font-size: 14px; color: #666; }
.breadcrumb .current { color: #1890ff; }
.stat-cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 20px; }
.stat-card { background: white; border-radius: 8px; padding: 20px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1); }
.stat-label { font-size: 14px; color: #666; margin-bottom: 8px; }
.stat-value { font-size: 28px; font-weight: 600; color: #333; }
.stat-trend { font-size: 13px; margin-top: 8px; color: #999; }
.text-success { color: #52c41a; }
.text-warning { color: #faad14; }
.text-muted { color: #999; }
.data-card { border-radius: 8px; }
.data-card :deep(.el-card__header) { padding: 16px 20px; border-bottom: 1px solid #f0f0f0; }
.card-title { font-size: 16px; font-weight: 600; color: #333; }
.filter-bar { background: #fafafa; padding: 16px; border-radius: 6px; margin-bottom: 16px; }
.filter-form { display: flex; flex-wrap: wrap; gap: 8px; }
.field-selector { padding: 10px 16px; background: #fafafa; border: 1px solid #e8e8e8; border-radius: 6px; margin-bottom: 16px; }
.field-header { display: flex; justify-content: space-between; align-items: center; cursor: pointer; user-select: none; }
.field-title-wrap { display: flex; align-items: center; gap: 6px; }
.field-title { font-size: 14px; font-weight: 500; color: #333; }
.field-count { font-size: 12px; color: #999; }
.expand-icon { transition: transform 0.2s; color: #999; }
.field-selector.expanded .expand-icon { transform: rotate(90deg); }
.field-actions { display: flex; gap: 8px; }
.field-content { max-height: 0; overflow: hidden; transition: max-height 0.25s ease-out, padding 0.25s; }
.field-selector.expanded .field-content { max-height: 200px; padding-top: 12px; }
.field-content .el-checkbox-group { display: flex; flex-wrap: wrap; gap: 8px 16px; }
.export-dialog-content { padding: 0 10px; }
.export-tip { font-size: 14px; color: #666; margin-bottom: 16px; }
.export-summary { margin-top: 16px; padding: 10px; background: #e6f7ff; border-radius: 4px; font-size: 13px; color: #1890ff; }
.pagination-bar { display: flex; justify-content: space-between; align-items: center; margin-top: 16px; padding-top: 16px; border-top: 1px solid #f0f0f0; }
.pagination-info { font-size: 14px; color: #666; }
.data-card :deep(.el-table) { --el-table-border-color: #ebeef5; }
.data-card :deep(.el-table .cell) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 0 12px; line-height: 40px; }
.data-card :deep(.el-table .el-table__cell) { padding: 0; height: 40px; }
@media (max-width: 1200px) { .stat-cards { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 768px) { .stat-cards { grid-template-columns: 1fr; } }
</style>
