<template>
  <div class="inventory-data-page">
    <!-- 面包屑 -->
    <div class="breadcrumb">
      数据中心 / <span class="current">库存台账</span>
    </div>

    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card">
        <div class="stat-label">库存总金额</div>
        <div class="stat-value">{{ formatCurrency(stats.total_value) }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">在库商品数</div>
        <div class="stat-value">{{ formatNumber(stats.product_count) }}</div>
        <div class="stat-trend">个SKU</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">库存预警</div>
        <div class="stat-value text-warning">{{ formatNumber(stats.warning_count) }}</div>
        <div class="stat-trend">个商品</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">缺货商品</div>
        <div class="stat-value text-danger">{{ formatNumber(stats.stockout_count) }}</div>
        <div class="stat-trend">个商品</div>
      </div>
    </div>

    <!-- 数据卡片 -->
    <el-card class="data-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">库存台账</span>
        </div>
      </template>

      <!-- 筛选条件 -->
      <div class="filter-bar">
        <el-form :inline="true" :model="filters" class="filter-form">
          <el-form-item label="一级类目">
            <el-select v-model="filters.category" clearable placeholder="全部类目" style="width: 120px">
              <el-option label="南北干货" value="南北干货" />
              <el-option label="新鲜水果" value="新鲜水果" />
              <el-option label="新鲜蔬菜" value="新鲜蔬菜" />
              <el-option label="水产海鲜" value="水产海鲜" />
              <el-option label="粮油米面" value="粮油米面" />
              <el-option label="肉禽蛋品" value="肉禽蛋品" />
            </el-select>
          </el-form-item>
          <el-form-item label="库存状态">
            <el-select v-model="filters.stockStatus" clearable placeholder="全部状态" style="width: 120px">
              <el-option label="正常" value="正常" />
              <el-option label="预警" value="预警" />
              <el-option label="缺货" value="缺货" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
            <el-button type="success" @click="handleCreateInventory">
              <el-icon><Plus /></el-icon>新增库存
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

      <!-- 库存台账表格 -->
      <el-table
        :data="tableData"
        v-loading="loading"
        stripe
        border
        show-overflow-tooltip
        style="width: 100%"
        max-height="500"
      >
        <el-table-column v-if="displayFields.includes('产品编码')" prop="产品编码" label="产品编码" width="100" fixed />
        <el-table-column v-if="displayFields.includes('产品名称')" prop="产品名称" label="产品名称" min-width="160" />
        <el-table-column v-if="displayFields.includes('一级类目')" prop="一级类目" label="一级类目" width="100">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ row.一级类目 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('二级类目')" prop="二级类目" label="二级类目" width="100">
          <template #default="{ row }">
            <el-tag size="small" type="warning">{{ row.二级类目 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('单位')" prop="单位" label="单位" width="60" align="center" />
        <el-table-column v-if="displayFields.includes('期初库存')" prop="期初库存" label="期初库存" width="90" align="right" />
        <el-table-column v-if="displayFields.includes('本期入库')" prop="本期入库" label="本期入库" width="90" align="right">
          <template #default="{ row }">
            <span class="text-success">+{{ row.本期入库 || 0 }}</span>
          </template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('本期出库')" prop="本期出库" label="本期出库" width="90" align="right">
          <template #default="{ row }">
            <span class="text-danger">-{{ row.本期出库 || 0 }}</span>
          </template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('损耗数量')" prop="损耗数量" label="损耗" width="80" align="right">
          <template #default="{ row }">
            <span :class="{ 'text-warning': row.损耗数量 > 0 }">{{ row.损耗数量 || 0 }}</span>
          </template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('期末库存')" prop="期末库存" label="期末库存" width="90" align="right">
          <template #default="{ row }">
            <span :class="getStockClass(row)">{{ row.期末库存 }}</span>
          </template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('安全库存')" prop="安全库存" label="安全库存" width="90" align="right" />
        <el-table-column v-if="displayFields.includes('库存状态')" prop="库存状态" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="getStatusType(row.库存状态)">{{ row.库存状态 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('库存金额')" prop="库存金额" label="库存金额" width="120" align="right">
          <template #default="{ row }">{{ formatCurrency(row.库存金额) }}</template>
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
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 导出对话框 -->
    <el-dialog v-model="exportDialogVisible" title="导出Excel" width="520px">
      <div class="export-dialog-content">
        <div class="export-tip">请选择要导出的字段：</div>
        <el-checkbox-group v-model="exportFields">
          <div class="export-field-group">
            <div class="export-group-title">基础信息</div>
            <el-checkbox label="产品编码">产品编码</el-checkbox>
            <el-checkbox label="产品名称">产品名称</el-checkbox>
            <el-checkbox label="一级类目">一级类目</el-checkbox>
            <el-checkbox label="二级类目">二级类目</el-checkbox>
            <el-checkbox label="单位">单位</el-checkbox>
          </div>
          <div class="export-field-group">
            <div class="export-group-title">库存数据</div>
            <el-checkbox label="期初库存">期初库存</el-checkbox>
            <el-checkbox label="本期入库">本期入库</el-checkbox>
            <el-checkbox label="本期出库">本期出库</el-checkbox>
            <el-checkbox label="损耗数量">损耗数量</el-checkbox>
            <el-checkbox label="期末库存">期末库存</el-checkbox>
            <el-checkbox label="安全库存">安全库存</el-checkbox>
          </div>
          <div class="export-field-group">
            <div class="export-group-title">统计信息</div>
            <el-checkbox label="库存状态">库存状态</el-checkbox>
            <el-checkbox label="库存金额">库存金额</el-checkbox>
          </div>
        </el-checkbox-group>
        <div class="export-summary">已选择 {{ exportFields.length }} 个字段，共 {{ pagination.total }} 条数据</div>
      </div>
      <template #footer>
        <el-button @click="selectAllExportFields">全选</el-button>
        <el-button @click="exportFields = []">清空</el-button>
        <el-button type="primary" @click="handleExport" :loading="exporting">确认导出</el-button>
      </template>
    </el-dialog>

    <!-- 编辑/新增库存对话框 -->
    <el-dialog v-model="editDialogVisible" :title="isCreating ? '新增库存记录' : '编辑库存记录'" width="550px">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="90px">
        <!-- 新增时需要选择产品 -->
        <el-form-item v-if="isCreating" label="选择产品" prop="product_id">
          <el-select
            v-model="formData.product_id"
            filterable
            remote
            reserve-keyword
            placeholder="搜索产品名称或编码"
            :remote-method="searchProducts"
            :loading="productLoading"
            style="width: 100%"
          >
            <el-option
              v-for="p in productList"
              :key="p.id"
              :label="`${p.code} - ${p.name}`"
              :value="p.id"
            />
          </el-select>
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="期初库存">
              <el-input-number v-model="formData.opening_stock" :min="0" :controls="false" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="本期入库">
              <el-input-number v-model="formData.period_in" :min="0" :controls="false" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="本期出库">
              <el-input-number v-model="formData.period_out" :min="0" :controls="false" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="损耗数量">
              <el-input-number v-model="formData.damage_qty" :min="0" :controls="false" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="期末库存" prop="closing_stock">
              <el-input-number v-model="formData.closing_stock" :min="0" :controls="false" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="安全库存" prop="safety_stock">
              <el-input-number v-model="formData.safety_stock" :min="0" :controls="false" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="单价">
          <el-input-number v-model="formData.unit_price" :precision="2" :min="0" :controls="false" style="width: 100%" />
          <span style="margin-left: 8px; color: #999;">元</span>
        </el-form-item>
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

// 产品列表(用于新增时选择)
const productList = ref([])
const productLoading = ref(false)

const formData = reactive({
  product_id: null,
  warehouse_id: 1,
  opening_stock: 0,
  period_in: 0,
  period_out: 0,
  damage_qty: 0,
  closing_stock: 0,
  safety_stock: 100,
  unit_price: 0
})

const formRules = {
  product_id: [{ required: true, message: '请选择产品', trigger: 'change' }],
  closing_stock: [{ required: true, message: '请输入期末库存', trigger: 'blur' }],
  safety_stock: [{ required: true, message: '请输入安全库存', trigger: 'blur' }]
}

const stats = reactive({
  product_count: 0,
  total_stock: 0,
  total_value: 0,
  normal_count: 0,
  warning_count: 0,
  stockout_count: 0
})

const filters = reactive({
  category: '',
  stockStatus: ''
})

const pagination = reactive({ page: 1, pageSize: 20, total: 0 })

const allFieldsConfig = [
  { key: '产品编码', label: '产品编码' },
  { key: '产品名称', label: '产品名称' },
  { key: '一级类目', label: '一级类目' },
  { key: '二级类目', label: '二级类目' },
  { key: '单位', label: '单位' },
  { key: '单价', label: '单价' },
  { key: '期初库存', label: '期初库存' },
  { key: '本期入库', label: '本期入库' },
  { key: '本期出库', label: '本期出库' },
  { key: '损耗数量', label: '损耗数量' },
  { key: '期末库存', label: '期末库存' },
  { key: '安全库存', label: '安全库存' },
  { key: '库存状态', label: '库存状态' },
  { key: '库存金额', label: '库存金额' },
  { key: '损耗金额', label: '损耗金额' }
]

const defaultFields = ['产品编码', '产品名称', '一级类目', '期初库存', '本期入库', '本期出库', '期末库存', '安全库存', '库存状态']
const displayFields = ref([...defaultFields])
const exportFields = ref([...defaultFields])

function selectAllDisplayFields() {
  displayFields.value = allFieldsConfig.map(f => f.key)
}

function selectDefaultFields() {
  displayFields.value = [...defaultFields]
}

function showExportDialog() {
  exportFields.value = [...displayFields.value]
  exportDialogVisible.value = true
}

function selectAllExportFields() {
  exportFields.value = allFieldsConfig.map(f => f.key)
}

function formatCurrency(value) {
  if (!value && value !== 0) return '-'
  return '¥' + Number(value).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function formatNumber(value) {
  if (!value && value !== 0) return '0'
  return Number(value).toLocaleString('zh-CN')
}

function getStatusType(status) {
  return { '正常': 'success', '预警': 'warning', '缺货': 'danger' }[status] || 'info'
}

function getStockClass(row) {
  if (row.库存状态 === '缺货') return 'text-danger'
  if (row.库存状态 === '预警') return 'text-warning'
  return ''
}

async function fetchStats() {
  try {
    const result = await dbAPI.getInventorySummary()
    if (result.success) {
      Object.assign(stats, result.data)
    }
  } catch (error) {
    console.error('获取库存统计失败:', error)
  }
}

async function fetchData() {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      page_size: pagination.pageSize,
      category: filters.category || undefined,
      stock_status: filters.stockStatus || undefined
    }
    const result = await dbAPI.getInventoryWithProduct(params)
    if (result.success) {
      tableData.value = result.data.items
      pagination.total = result.data.total
    } else {
      ElMessage.error(result.error || '获取数据失败')
    }
  } catch (error) {
    console.error('获取库存台账失败:', error)
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.page = 1
  fetchData()
}

function handlePageChange() {
  fetchData()
}

function handleSizeChange() {
  pagination.page = 1
  fetchData()
}

function handleReset() {
  filters.category = ''
  filters.stockStatus = ''
  handleSearch()
}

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
      category: filters.category || undefined,
      stock_status: filters.stockStatus || undefined
    }
    const result = await dbAPI.getInventoryWithProduct(params)
    if (!result.success) {
      ElMessage.error(result.error || '获取数据失败')
      return
    }
    const exportData = result.data.items.map(item => {
      const row = {}
      exportFields.value.forEach(field => { row[field] = item[field] })
      return row
    })
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(exportData)
    ws['!cols'] = exportFields.value.map(() => ({ wch: 16 }))
    XLSX.utils.book_append_sheet(wb, ws, '库存台账')
    XLSX.writeFile(wb, `库存台账_${systemStore.systemDateISO}.xlsx`)
    exportDialogVisible.value = false
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  } finally {
    exporting.value = false
  }
}

// ==================== 库存编辑/删除 ====================
async function searchProducts(query) {
  if (!query || query.length < 1) {
    productList.value = []
    return
  }
  productLoading.value = true
  try {
    const result = await dbAPI.getProducts({ search: query, page_size: 20 })
    if (result.success) {
      productList.value = result.data.items || []
    }
  } catch (error) {
    console.error('搜索产品失败:', error)
  } finally {
    productLoading.value = false
  }
}

function handleCreateInventory() {
  isCreating.value = true
  editingId.value = null
  formData.product_id = null
  formData.warehouse_id = 1
  formData.opening_stock = 0
  formData.period_in = 0
  formData.period_out = 0
  formData.damage_qty = 0
  formData.closing_stock = 0
  formData.safety_stock = 100
  formData.unit_price = 0
  productList.value = []
  editDialogVisible.value = true
}

function handleEdit(row) {
  isCreating.value = false
  editingId.value = row.id
  formData.product_id = null
  formData.warehouse_id = 1
  formData.opening_stock = row.期初库存 || 0
  formData.period_in = row.本期入库 || 0
  formData.period_out = row.本期出库 || 0
  formData.damage_qty = row.损耗数量 || 0
  formData.closing_stock = row.期末库存 || 0
  formData.safety_stock = row.安全库存 || 100
  formData.unit_price = row.单价 || 0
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
        result = await dbAPI.createInventory(formData)
      } else {
        result = await dbAPI.updateInventory(editingId.value, formData)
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
  ElMessageBox.confirm(`确定要删除商品 "${row.产品名称}" 的库存记录吗？`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const result = await dbAPI.deleteInventory(row.id)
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
  fetchStats()
  fetchData()
})

// 监听系统年份变化，刷新数据
watch(() => systemStore.systemYear, () => {
  pagination.page = 1
  fetchStats()
  fetchData()
})
</script>

<style scoped>
.inventory-data-page { padding: 0; }
.breadcrumb { margin-bottom: 16px; font-size: 14px; color: #666; }
.breadcrumb .current { color: #1890ff; }

.stat-cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 20px; }
.stat-card { background: white; border-radius: 8px; padding: 20px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1); }
.stat-label { font-size: 14px; color: #666; margin-bottom: 8px; }
.stat-value { font-size: 28px; font-weight: 600; color: #333; }
.stat-trend { font-size: 13px; margin-top: 8px; color: #999; }

.text-success { color: #52c41a; }
.text-warning { color: #faad14; }
.text-danger { color: #ff4d4f; }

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
.export-field-group { margin-bottom: 16px; padding: 12px; background: #f9f9f9; border-radius: 6px; }
.export-group-title { font-size: 13px; color: #999; margin-bottom: 8px; }
.export-field-group .el-checkbox { margin-right: 16px; margin-bottom: 4px; }
.export-summary { margin-top: 16px; padding: 10px; background: #e6f7ff; border-radius: 4px; font-size: 13px; color: #1890ff; }

.pagination-bar { display: flex; justify-content: space-between; align-items: center; margin-top: 16px; padding-top: 16px; border-top: 1px solid #f0f0f0; }
.pagination-info { font-size: 14px; color: #666; }

.data-card :deep(.el-table) { --el-table-border-color: #ebeef5; }
.data-card :deep(.el-table .cell) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 0 12px; line-height: 40px; }
.data-card :deep(.el-table .el-table__cell) { padding: 0; height: 40px; }

@media (max-width: 1200px) { .stat-cards { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 768px) { .stat-cards { grid-template-columns: 1fr; } }
</style>
