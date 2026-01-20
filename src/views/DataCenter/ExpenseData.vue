<template>
  <div class="expense-data-page">
    <!-- 面包屑 -->
    <div class="breadcrumb">
      数据中心 / <span class="current">费用明细</span>
    </div>

    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card">
        <div class="stat-label">费用总额</div>
        <div class="stat-value">{{ formatCurrency(stats.total_amount) }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">费用记录数</div>
        <div class="stat-value">{{ formatNumber(stats.record_count) }}</div>
        <div class="stat-trend">笔</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">平均费用</div>
        <div class="stat-value">{{ formatCurrency(stats.avg_amount) }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">待审批</div>
        <div class="stat-value text-warning">{{ formatNumber(stats.pending_count) }}</div>
        <div class="stat-trend">笔</div>
      </div>
    </div>

    <!-- 数据卡片 -->
    <el-card class="data-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">费用明细</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>新增费用
          </el-button>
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
              <el-option label="近6个月" value="180" />
              <el-option label="自定义" value="custom" />
            </el-select>
          </el-form-item>
          <el-form-item label="开始日期">
            <el-date-picker v-model="filters.startDate" type="date" placeholder="选择日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 140px" />
          </el-form-item>
          <el-form-item label="结束日期">
            <el-date-picker v-model="filters.endDate" type="date" placeholder="选择日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 140px" />
          </el-form-item>
          <el-form-item label="费用类型">
            <el-select v-model="filters.expenseType" clearable placeholder="全部类型" style="width: 130px">
              <el-option label="运输费" value="运输费" />
              <el-option label="仓储费" value="仓储费" />
              <el-option label="人工费" value="人工费" />
              <el-option label="包装费" value="包装费" />
              <el-option label="水电费" value="水电费" />
              <el-option label="设备维护费" value="设备维护费" />
            </el-select>
          </el-form-item>
          <el-form-item label="审批状态">
            <el-select v-model="filters.approvalStatus" clearable placeholder="全部状态" style="width: 120px">
              <el-option label="已审批" value="已审批" />
              <el-option label="待审批" value="待审批" />
              <el-option label="审批中" value="审批中" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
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

      <!-- 费用明细表格 -->
      <el-table :data="tableData" v-loading="loading" stripe border show-overflow-tooltip style="width: 100%" max-height="500">
        <el-table-column v-if="displayFields.includes('费用编号')" prop="费用编号" label="费用编号" min-width="130" />
        <el-table-column v-if="displayFields.includes('费用日期')" prop="费用日期" label="费用日期" min-width="110">
          <template #default="{ row }">{{ systemStore.offsetDate(row.费用日期) }}</template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('费用类型')" prop="费用类型" label="费用类型" min-width="110">
          <template #default="{ row }">
            <el-tag size="small" :type="getTypeTagType(row.费用类型)">{{ row.费用类型 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('费用科目')" prop="费用科目" label="费用科目" min-width="120" />
        <el-table-column v-if="displayFields.includes('金额')" prop="金额" label="金额" min-width="120" align="right">
          <template #default="{ row }">
            <span class="amount-text">{{ formatCurrency(row.金额) }}</span>
          </template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('部门')" prop="部门" label="部门" min-width="100" />
        <el-table-column v-if="displayFields.includes('费用说明')" prop="费用说明" label="费用说明" min-width="200" />
        <el-table-column v-if="displayFields.includes('审批状态')" prop="审批状态" label="审批状态" min-width="100" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="getStatusType(row.审批状态)">{{ row.审批状态 }}</el-tag>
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

    <!-- 新增/编辑对话框 -->
    <el-dialog v-model="formDialogVisible" :title="isEditing ? '编辑费用' : '新增费用'" width="550px" @closed="resetForm">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="90px">
        <el-form-item label="费用日期" prop="expense_date">
          <el-date-picker v-model="formData.expense_date" type="date" placeholder="选择日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label="费用类型" prop="expense_type">
          <el-select v-model="formData.expense_type" placeholder="请选择费用类型" style="width: 100%">
            <el-option label="运输费" value="运输费" />
            <el-option label="仓储费" value="仓储费" />
            <el-option label="人工费" value="人工费" />
            <el-option label="包装费" value="包装费" />
            <el-option label="水电费" value="水电费" />
            <el-option label="设备维护费" value="设备维护费" />
          </el-select>
        </el-form-item>
        <el-form-item label="费用科目" prop="expense_category">
          <el-input v-model="formData.expense_category" placeholder="请输入费用科目" />
        </el-form-item>
        <el-form-item label="金额" prop="amount">
          <el-input-number v-model="formData.amount" :precision="2" :min="0" :controls="false" placeholder="请输入金额" style="width: 100%" />
        </el-form-item>
        <el-form-item label="部门" prop="department">
          <el-select v-model="formData.department" placeholder="请选择部门" style="width: 100%">
            <el-option label="物流部" value="物流部" />
            <el-option label="仓储部" value="仓储部" />
            <el-option label="采购部" value="采购部" />
            <el-option label="销售部" value="销售部" />
            <el-option label="财务部" value="财务部" />
            <el-option label="管理部" value="管理部" />
          </el-select>
        </el-form-item>
        <el-form-item label="费用说明">
          <el-input v-model="formData.description" type="textarea" :rows="3" placeholder="请输入费用说明" />
        </el-form-item>
        <el-form-item label="审批状态" prop="approval_status">
          <el-select v-model="formData.approval_status" placeholder="请选择状态" style="width: 100%">
            <el-option label="待审批" value="待审批" />
            <el-option label="审批中" value="审批中" />
            <el-option label="已审批" value="已审批" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">{{ isEditing ? '保存' : '创建' }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Download, ArrowRight, Plus, Edit, Delete } from '@element-plus/icons-vue'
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
const formDialogVisible = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const formRef = ref(null)

const formData = reactive({
  expense_date: '',
  expense_type: '',
  expense_category: '',
  amount: null,
  department: '',
  description: '',
  approval_status: '待审批'
})

const formRules = {
  expense_date: [{ required: true, message: '请选择费用日期', trigger: 'change' }],
  expense_type: [{ required: true, message: '请选择费用类型', trigger: 'change' }],
  expense_category: [{ required: true, message: '请输入费用科目', trigger: 'blur' }],
  amount: [{ required: true, message: '请输入金额', trigger: 'blur' }],
  department: [{ required: true, message: '请选择部门', trigger: 'change' }],
  approval_status: [{ required: true, message: '请选择审批状态', trigger: 'change' }]
}

const stats = reactive({ record_count: 0, total_amount: 0, avg_amount: 0, pending_count: 0 })

const filters = reactive({ dateRange: '90', startDate: '', endDate: '', expenseType: '', approvalStatus: '' })
const pagination = reactive({ page: 1, pageSize: 20, total: 0 })

const allFieldsConfig = [
  { key: '费用编号', label: '费用编号' },
  { key: '费用日期', label: '费用日期' },
  { key: '费用类型', label: '费用类型' },
  { key: '费用科目', label: '费用科目' },
  { key: '金额', label: '金额' },
  { key: '部门', label: '部门' },
  { key: '费用说明', label: '费用说明' },
  { key: '审批状态', label: '审批状态' }
]

const defaultFields = ['费用编号', '费用日期', '费用类型', '费用科目', '金额', '部门', '审批状态']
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

function getStatusType(status) { return { '已审批': 'success', '待审批': 'warning', '审批中': 'info' }[status] || 'info' }
function getTypeTagType(type) {
  // 费用类型：运输费、仓储费、人工费、包装费、水电费、设备维护费
  return {
    '运输费': 'primary',
    '仓储费': 'success',
    '人工费': 'warning',
    '包装费': 'info',
    '水电费': '',
    '设备维护费': 'danger'
  }[type] || 'info'
}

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
    const result = await dbAPI.getExpensesSummary(params)
    if (result.success) {
      Object.assign(stats, result.data)
    }
  } catch (error) { console.error('获取费用统计失败:', error) }
}

async function fetchData() {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      page_size: pagination.pageSize,
      start_date: systemStore.deoffsetDate(filters.startDate) || undefined,
      end_date: systemStore.deoffsetDate(filters.endDate) || undefined,
      expense_type: filters.expenseType || undefined,
      approval_status: filters.approvalStatus || undefined
    }
    const result = await dbAPI.getExpensesWithDetails(params)
    if (result.success) {
      tableData.value = result.data.items
      pagination.total = result.data.total
    } else {
      ElMessage.error(result.error || '获取数据失败')
    }
  } catch (error) { console.error('获取费用明细失败:', error); ElMessage.error('获取数据失败') }
  finally { loading.value = false }
}

function handleSearch() { pagination.page = 1; fetchData(); fetchStats() }
function handlePageChange() { fetchData() }
function handleSizeChange() { pagination.page = 1; fetchData() }
function handleReset() { filters.dateRange = '90'; filters.expenseType = ''; filters.approvalStatus = ''; handleDateRangeChange('90'); handleSearch() }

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
      expense_type: filters.expenseType || undefined,
      approval_status: filters.approvalStatus || undefined
    }
    const result = await dbAPI.getExpensesWithDetails(params)
    if (!result.success) {
      ElMessage.error(result.error || '获取数据失败')
      return
    }
    const exportData = result.data.items.map(item => {
      const row = {}
      exportFields.value.forEach(field => {
        // 日期字段需要转换为显示年份
        if (field === '费用日期') {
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
    XLSX.utils.book_append_sheet(wb, ws, '费用明细')
    XLSX.writeFile(wb, `费用明细_${systemStore.systemDateISO}.xlsx`)
    exportDialogVisible.value = false
    ElMessage.success('导出成功')
  } catch (error) { console.error('导出失败:', error); ElMessage.error('导出失败') }
  finally { exporting.value = false }
}

// ==================== 增删改操作 ====================
function resetForm() {
  formData.expense_date = ''
  formData.expense_type = ''
  formData.expense_category = ''
  formData.amount = null
  formData.department = ''
  formData.description = ''
  formData.approval_status = '待审批'
  isEditing.value = false
  editingId.value = null
  formRef.value?.resetFields()
}

function handleAdd() {
  resetForm()
  formDialogVisible.value = true
}

function handleEdit(row) {
  isEditing.value = true
  editingId.value = row.id
  formData.expense_date = row.费用日期
  formData.expense_type = row.费用类型
  formData.expense_category = row.费用科目
  formData.amount = row.金额
  formData.department = row.部门
  formData.description = row.费用说明 || ''
  formData.approval_status = row.审批状态
  formDialogVisible.value = true
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitting.value = true
    try {
      let result
      if (isEditing.value) {
        result = await dbAPI.updateExpense(editingId.value, formData)
      } else {
        result = await dbAPI.createExpense(formData)
      }
      if (result.success) {
        ElMessage.success(isEditing.value ? '更新成功' : '创建成功')
        formDialogVisible.value = false
        fetchData()
        fetchStats()
      } else {
        ElMessage.error(result.error || '操作失败')
      }
    } catch (error) {
      console.error('提交失败:', error)
      ElMessage.error('操作失败')
    } finally {
      submitting.value = false
    }
  })
}

function handleDelete(row) {
  ElMessageBox.confirm(`确定要删除费用记录 "${row.费用编号}" 吗？`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const result = await dbAPI.deleteExpense(row.id)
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

onMounted(() => { handleDateRangeChange('90'); handleSearch() })

// 监听系统年份变化
watch(() => systemStore.systemYear, () => {
  handleDateRangeChange(filters.dateRange)
  handleSearch()
})
</script>

<style scoped>
.expense-data-page { padding: 0; }
.breadcrumb { margin-bottom: 16px; font-size: 14px; color: #666; }
.breadcrumb .current { color: #1890ff; }
.stat-cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 20px; }
.stat-card { background: white; border-radius: 8px; padding: 20px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1); }
.stat-label { font-size: 14px; color: #666; margin-bottom: 8px; }
.stat-value { font-size: 28px; font-weight: 600; color: #333; }
.stat-trend { font-size: 13px; margin-top: 8px; color: #999; }
.text-warning { color: #faad14; }
.amount-text { font-weight: 500; color: #ff4d4f; }
.data-card { border-radius: 8px; }
.data-card :deep(.el-card__header) { padding: 16px 20px; border-bottom: 1px solid #f0f0f0; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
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
.data-card :deep(.el-table.el-table--border .el-table__inner-wrapper::after),
.data-card :deep(.el-table.el-table--border::before),
.data-card :deep(.el-table.el-table--border::after) { background-color: #ebeef5; }
.data-card :deep(.el-table--border .el-table__cell) { border-right: 1px solid #ebeef5; }
.data-card :deep(.el-table .cell) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 0 12px; line-height: 40px; }
.data-card :deep(.el-table .el-table__cell) { padding: 0; height: 40px; }
@media (max-width: 1200px) { .stat-cards { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 768px) { .stat-cards { grid-template-columns: 1fr; } }
</style>
