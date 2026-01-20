<template>
  <div class="data-management-page">
    <!-- 面包屑 -->
    <div class="breadcrumb">
      系统设置 / <span class="current">数据管理</span>
    </div>

    <!-- 数据统计摘要 -->
    <div class="stats-summary">
      当前数据：产品 <b>{{ formatNumber(stats.products) }}</b> 条，
      客户 <b>{{ formatNumber(stats.customers) }}</b> 条，
      供应商 <b>{{ formatNumber(stats.suppliers) }}</b> 条，
      订单 <b>{{ formatNumber(stats.sales_orders) }}</b> 条
    </div>

    <!-- 操作列表 -->
    <div class="action-list">
      <div class="action-item">
        <div class="action-info">
          <div class="action-name">导出数据</div>
          <div class="action-desc">导出全部业务数据为 Excel 文件</div>
        </div>
        <el-button type="primary" @click="handleExport" :loading="exporting">导出</el-button>
      </div>

      <div class="action-item">
        <div class="action-info">
          <div class="action-name">导入数据</div>
          <div class="action-desc">
            <span v-if="!selectedFile">上传 Excel 文件覆盖现有数据</span>
            <span v-else class="file-selected">已选择: {{ selectedFile.name }}</span>
          </div>
        </div>
        <div class="action-buttons">
          <!-- Electron 环境：直接点击按钮触发原生对话框 -->
          <template v-if="isElectron">
            <el-button @click="handleElectronImport" :loading="importing">选择文件并导入</el-button>
          </template>
          <!-- 浏览器环境：使用 el-upload -->
          <template v-else>
            <el-upload
              ref="uploadRef"
              accept=".xlsx"
              :auto-upload="false"
              :on-change="handleFileChange"
              :show-file-list="false"
            >
              <el-button>选择文件</el-button>
            </el-upload>
            <el-button v-if="selectedFile" type="warning" @click="handleValidate" :loading="validating">校验并导入</el-button>
            <el-button v-if="selectedFile" link @click="clearFile">取消</el-button>
          </template>
        </div>
      </div>

      <div class="action-item">
        <div class="action-info">
          <div class="action-name">创建备份</div>
          <div class="action-desc">备份当前数据库，已有 {{ backups.length }} 个备份</div>
        </div>
        <el-button @click="handleCreateBackup" :loading="creatingBackup">创建</el-button>
      </div>

      <div class="action-item danger">
        <div class="action-info">
          <div class="action-name">重置数据库</div>
          <div class="action-desc">清空所有数据恢复初始状态，不可恢复</div>
        </div>
        <el-button type="danger" @click="handleResetConfirm" :loading="resetting">重置</el-button>
      </div>
    </div>

    <!-- 备份列表 -->
    <div class="backup-section" v-if="backups.length > 0">
      <div class="section-title">备份历史</div>
      <el-table :data="backups" stripe size="small" v-loading="loadingBackups">
        <el-table-column prop="id" label="备份ID" min-width="180">
          <template #default="{ row }">
            <span class="backup-id">{{ row.id }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" min-width="160">
          <template #default="{ row }">{{ formatDateTime(row.createdAt || row.created_at) }}</template>
        </el-table-column>
        <el-table-column prop="size" label="大小" min-width="100">
          <template #default="{ row }">{{ row.sizeText || formatFileSize(row.size) }}</template>
        </el-table-column>
        <el-table-column label="操作" min-width="180">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleRestoreBackup(row)">恢复</el-button>
            <el-button type="primary" link size="small" @click="handleDownloadBackup(row)">下载</el-button>
            <el-button type="danger" link size="small" @click="handleDeleteBackup(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 校验结果弹窗（仅浏览器环境使用）-->
    <el-dialog v-model="showValidationDialog" title="导入校验结果" width="600px" :close-on-click-modal="false">
      <div class="validation-result" v-if="validationResult">
        <div class="validation-stats">
          <el-tag :type="validationResult.ok ? 'success' : 'danger'">
            {{ validationResult.ok ? '校验通过' : '校验失败' }}
          </el-tag>
          <span>共 {{ Object.keys(validationResult.stats?.tables || {}).length }} 张表，{{ totalRecords }} 条记录</span>
        </div>

        <el-table :data="tableStatsList" size="small" max-height="200">
          <el-table-column prop="table" label="数据表" />
          <el-table-column prop="count" label="记录数" align="right" />
        </el-table>

        <div v-if="validationResult.errors?.length" class="validation-errors">
          <div class="error-title">错误 ({{ validationResult.errors.length }})</div>
          <el-table :data="validationResult.errors" size="small" max-height="150">
            <el-table-column prop="sheet" label="Sheet" width="100" />
            <el-table-column prop="row" label="行" width="60" />
            <el-table-column prop="message" label="错误" />
          </el-table>
        </div>
      </div>

      <template #footer>
        <el-button @click="showValidationDialog = false">取消</el-button>
        <el-button type="primary" @click="handleImport" :loading="importing" :disabled="!validationResult?.ok">
          确认导入
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { dbAPI } from '@/api/db'

// 检测是否为 Electron 环境
const isElectron = !!window.electronAPI?.system

const TABLE_LABELS = {
  products: '产品',
  suppliers: '供应商',
  customers: '客户',
  warehouses: '仓库',
  sales_orders: '销售订单',
  inventory: '库存'
}

const stats = ref({})
const backups = ref([])

const exporting = ref(false)
const validating = ref(false)
const importing = ref(false)
const resetting = ref(false)
const creatingBackup = ref(false)
const loadingBackups = ref(false)

const uploadRef = ref(null)
const selectedFile = ref(null)
const showValidationDialog = ref(false)
const validationResult = ref(null)

const totalRecords = computed(() => {
  if (!validationResult.value?.stats?.tables) return 0
  return Object.values(validationResult.value.stats.tables).reduce((a, b) => a + b, 0)
})

const tableStatsList = computed(() => {
  if (!validationResult.value?.stats?.tables) return []
  return Object.entries(validationResult.value.stats.tables).map(([table, count]) => ({
    table: TABLE_LABELS[table] || table,
    count
  }))
})

function formatNumber(num) {
  return num ? num.toLocaleString() : '0'
}

function formatDateTime(isoString) {
  if (!isoString) return '-'
  return new Date(isoString).toLocaleString('zh-CN', {
    month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
  })
}

function formatFileSize(bytes) {
  if (!bytes) return '-'
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1024 / 1024).toFixed(2) + ' MB'
}

// ============ 加载数据 ============

async function loadStats() {
  console.log('[DataManagement] isElectron:', isElectron)
  if (isElectron) {
    try {
      const res = await window.electronAPI.system.getStats()
      console.log('[DataManagement] getStats result:', res)
      if (res.success) {
        // 转换格式：{ products: { count, label }, ... } -> { products: count, ... }
        const data = res.data
        stats.value = {
          products: data.products?.count || 0,
          suppliers: data.suppliers?.count || 0,
          customers: data.customers?.count || 0,
          sales_orders: data.sales_orders?.count || 0
        }
      } else {
        console.error('[DataManagement] getStats failed:', res.error)
      }
    } catch (e) {
      console.error('[DataManagement] getStats exception:', e)
    }
  } else {
    const res = await dbAPI.getSystemStats()
    if (res.success) stats.value = res.data
  }
}

async function loadBackups() {
  loadingBackups.value = true
  try {
    if (isElectron) {
      const res = await window.electronAPI.system.getBackups()
      if (res.success) backups.value = res.data || []
    } else {
      const res = await dbAPI.getBackupList()
      if (res.success) backups.value = res.data.backups || []
    }
  } finally {
    loadingBackups.value = false
  }
}

// ============ 导出 ============

async function handleExport() {
  exporting.value = true
  try {
    if (isElectron) {
      const res = await window.electronAPI.system.export()
      if (res.canceled) {
        // 用户取消，不提示
      } else if (res.success) {
        ElMessage.success(`导出成功：${res.path}`)
      } else {
        ElMessage.error(res.error || '导出失败')
      }
    } else {
      const res = await dbAPI.exportSystemData()
      if (res.success) {
        window.open(res.data.url, '_blank')
        ElMessage.success('导出成功')
      }
    }
  } finally {
    exporting.value = false
  }
}

// ============ 导入（Electron）============

async function handleElectronImport() {
  importing.value = true
  console.log('[DataManagement] 开始导入流程...')
  console.log('[DataManagement] system.import:', typeof window.electronAPI?.system?.import)
  try {
    console.log('[DataManagement] 调用 system.import...')
    const res = await window.electronAPI.system.import()
    console.log('[DataManagement] 导入结果:', res)
    if (res.canceled) {
      console.log('[DataManagement] 用户取消')
    } else if (res.success) {
      ElMessage.success(`导入成功，共 ${res.total} 条记录`)
      await loadStats()
      await loadBackups()
    } else {
      console.error('[DataManagement] 导入失败:', res.error)
      ElMessage.error(res.error || '导入失败')
    }
  } catch (e) {
    console.error('[DataManagement] 导入异常:', e)
    ElMessage.error('导入异常: ' + e.message)
  } finally {
    importing.value = false
  }
}

// ============ 导入（浏览器）============

function handleFileChange(file) {
  selectedFile.value = file.raw
}

function clearFile() {
  selectedFile.value = null
  validationResult.value = null
  uploadRef.value?.clearFiles()
}

async function handleValidate() {
  if (!selectedFile.value) return
  validating.value = true
  try {
    const formData = new FormData()
    formData.append('file', selectedFile.value)
    const res = await dbAPI.validateImportFile(formData)
    if (res.success) {
      validationResult.value = res.data
      showValidationDialog.value = true
    } else {
      ElMessage.error(res.error || '校验失败')
    }
  } finally {
    validating.value = false
  }
}

async function handleImport() {
  if (!selectedFile.value || !validationResult.value?.ok) return
  importing.value = true
  try {
    const formData = new FormData()
    formData.append('file', selectedFile.value)
    const res = await dbAPI.importSystemData(formData)
    if (res.success && res.data.success) {
      ElMessage.success(`导入成功，共 ${res.data.total} 条记录`)
      showValidationDialog.value = false
      clearFile()
      await loadStats()
    } else {
      ElMessage.error(res.data?.message || res.error || '导入失败')
    }
  } finally {
    importing.value = false
  }
}

// ============ 重置数据库 ============

async function handleResetConfirm() {
  try {
    await ElMessageBox.confirm('此操作将清空所有业务数据并恢复初始测试数据，是否继续？', '警告', {
      confirmButtonText: '确定重置',
      cancelButtonText: '取消',
      type: 'warning'
    })
    resetting.value = true

    let res
    if (isElectron) {
      res = await window.electronAPI.system.reset()
    } else {
      res = await dbAPI.resetDatabase()
    }

    if (res.success) {
      ElMessage.success(res.message || '数据库已重置')
      await loadStats()
    } else {
      ElMessage.error(res.error || '重置失败')
    }
  } catch {} finally {
    resetting.value = false
  }
}

// ============ 备份管理 ============

async function handleCreateBackup() {
  creatingBackup.value = true
  try {
    let res
    if (isElectron) {
      res = await window.electronAPI.system.createBackup()
    } else {
      res = await dbAPI.createBackup()
    }

    if (res.success) {
      ElMessage.success('备份创建成功')
      await loadBackups()
    } else {
      ElMessage.error(res.error || '备份失败')
    }
  } finally {
    creatingBackup.value = false
  }
}

async function handleRestoreBackup(backup) {
  try {
    await ElMessageBox.confirm(`确定要恢复到备份 ${backup.id} 吗？当前数据将被覆盖。`, '恢复确认', {
      confirmButtonText: '确定恢复',
      cancelButtonText: '取消',
      type: 'warning'
    })

    let res
    if (isElectron) {
      res = await window.electronAPI.system.restoreBackup(backup.id)
    } else {
      res = await dbAPI.restoreFromBackup(backup.id)
      res = res.data || res
    }

    if (res.success) {
      ElMessage.success(res.message || '恢复成功')
      await loadStats()
    } else {
      ElMessage.error(res.error || '恢复失败')
    }
  } catch {}
}

async function handleDownloadBackup(backup) {
  if (isElectron) {
    const res = await window.electronAPI.system.downloadBackup(backup.id)
    if (res.canceled) {
      // 用户取消
    } else if (res.success) {
      ElMessage.success(`备份已保存到：${res.path}`)
    } else {
      ElMessage.error(res.error || '下载失败')
    }
  } else {
    const res = await dbAPI.downloadBackup(backup.id)
    if (res.success) window.open(res.data.url, '_blank')
  }
}

async function handleDeleteBackup(backup) {
  try {
    await ElMessageBox.confirm(`确定要删除备份 ${backup.id} 吗？`, '删除确认', {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning'
    })

    let res
    if (isElectron) {
      res = await window.electronAPI.system.deleteBackup(backup.id)
    } else {
      res = await dbAPI.deleteBackup(backup.id)
    }

    if (res.success) {
      ElMessage.success(res.message || '备份已删除')
      await loadBackups()
    } else {
      ElMessage.error(res.error || '删除失败')
    }
  } catch {}
}

onMounted(() => {
  loadStats()
  loadBackups()
})
</script>

<style scoped>
.data-management-page {
  max-width: 800px;
}

.breadcrumb {
  margin-bottom: 24px;
  font-size: 14px;
  color: #666;
}

.breadcrumb .current {
  color: #1890ff;
}

.stats-summary {
  margin-bottom: 24px;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 6px;
  font-size: 14px;
  color: #606266;
}

.stats-summary b {
  color: #303133;
  font-weight: 600;
}

.action-list {
  background: white;
  border-radius: 8px;
  border: 1px solid #ebeef5;
}

.action-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #ebeef5;
}

.action-item:last-child {
  border-bottom: none;
}

.action-item.danger {
  background: #fef0f0;
}

.action-info {
  flex: 1;
}

.action-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.action-desc {
  font-size: 13px;
  color: #909399;
}

.file-selected {
  color: #1890ff;
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
}

.backup-section {
  margin-top: 24px;
}

.section-title {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 12px;
}

.backup-id {
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 12px;
}

/* 弹窗 */
.validation-stats {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  font-size: 14px;
  color: #606266;
}

.validation-errors {
  margin-top: 16px;
}

.error-title {
  font-size: 13px;
  color: #f56c6c;
  margin-bottom: 8px;
}
</style>
