<template>
  <el-dialog v-model="visible" title="数据管理" width="560px" :close-on-click-modal="false">
    <div class="stats-summary">
      当前数据：产品 <b>{{ formatNumber(stats.products) }}</b>，
      客户 <b>{{ formatNumber(stats.customers) }}</b>，
      供应商 <b>{{ formatNumber(stats.suppliers) }}</b>，
      订单 <b>{{ formatNumber(stats.sales_orders) }}</b>
    </div>

    <div class="action-list">
      <div class="action-item">
        <div class="action-info">
          <div class="action-name">导出数据</div>
          <div class="action-desc">导出全部业务数据为 Excel</div>
        </div>
        <el-button type="primary" size="small" @click="handleExport" :loading="exporting">导出</el-button>
      </div>

      <div class="action-item">
        <div class="action-info">
          <div class="action-name">导入数据</div>
          <div class="action-desc">
            <span v-if="!selectedFile">上传 Excel 覆盖现有数据</span>
            <span v-else class="file-selected">{{ selectedFile.name }}</span>
          </div>
        </div>
        <div class="action-buttons">
          <template v-if="isElectron">
            <el-button size="small" @click="handleElectronImport" :loading="importing">选择文件并导入</el-button>
          </template>
          <template v-else>
            <el-upload ref="uploadRef" accept=".xlsx" :auto-upload="false" :on-change="handleFileChange" :show-file-list="false">
              <el-button size="small">选择文件</el-button>
            </el-upload>
            <el-button v-if="selectedFile" type="warning" size="small" @click="handleValidate" :loading="validating">导入</el-button>
            <el-button v-if="selectedFile" link size="small" @click="clearFile">取消</el-button>
          </template>
        </div>
      </div>

      <div class="action-item">
        <div class="action-info">
          <div class="action-name">备份管理</div>
          <div class="action-desc">已有 {{ backups.length }} 个备份</div>
        </div>
        <div class="action-buttons">
          <el-button size="small" @click="handleCreateBackup" :loading="creatingBackup">创建备份</el-button>
          <el-button v-if="backups.length" link size="small" @click="showBackupList = !showBackupList">
            {{ showBackupList ? '收起' : '查看' }}
          </el-button>
        </div>
      </div>

      <div class="action-item danger">
        <div class="action-info">
          <div class="action-name">重置数据库</div>
          <div class="action-desc">恢复初始状态，不可撤销</div>
        </div>
        <el-button type="danger" size="small" @click="handleResetConfirm" :loading="resetting">重置</el-button>
      </div>
    </div>

    <!-- 备份列表 -->
    <div class="backup-list" v-if="showBackupList && backups.length">
      <el-table :data="backups" size="small" max-height="200">
        <el-table-column prop="id" label="备份ID" min-width="150">
          <template #default="{ row }"><span class="backup-id">{{ row.id }}</span></template>
        </el-table-column>
        <el-table-column prop="created_at" label="时间" min-width="120">
          <template #default="{ row }">{{ formatDateTime(row.created_at) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="140">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleRestoreBackup(row)">恢复</el-button>
            <el-button type="primary" link size="small" @click="handleDownloadBackup(row)">下载</el-button>
            <el-button type="danger" link size="small" @click="handleDeleteBackup(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 校验结果弹窗 -->
    <el-dialog v-model="showValidationDialog" title="导入校验" width="500px" append-to-body>
      <div class="validation-result" v-if="validationResult">
        <div class="validation-stats">
          <el-tag :type="validationResult.ok ? 'success' : 'danger'" size="small">
            {{ validationResult.ok ? '校验通过' : '校验失败' }}
          </el-tag>
          <span>{{ totalRecords }} 条记录</span>
        </div>
        <div v-if="validationResult.errors?.length" class="validation-errors">
          <div class="error-title">错误 ({{ validationResult.errors.length }})</div>
          <div v-for="(err, i) in validationResult.errors.slice(0, 5)" :key="i" class="error-item">
            {{ err.sheet }} 第{{ err.row }}行: {{ err.message }}
          </div>
        </div>
      </div>
      <template #footer>
        <el-button size="small" @click="showValidationDialog = false">取消</el-button>
        <el-button type="primary" size="small" @click="handleImport" :loading="importing" :disabled="!validationResult?.ok">确认导入</el-button>
      </template>
    </el-dialog>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { dbAPI } from '@/api/db'

// 检测是否为 Electron 环境
const isElectron = !!window.electronAPI?.system

const props = defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue'])

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v)
})

const stats = ref({})
const backups = ref([])
const showBackupList = ref(false)

const exporting = ref(false)
const validating = ref(false)
const importing = ref(false)
const resetting = ref(false)
const creatingBackup = ref(false)

const uploadRef = ref(null)
const selectedFile = ref(null)
const showValidationDialog = ref(false)
const validationResult = ref(null)

const totalRecords = computed(() => {
  if (!validationResult.value?.stats?.tables) return 0
  return Object.values(validationResult.value.stats.tables).reduce((a, b) => a + b, 0)
})

function formatNumber(num) { return num ? num.toLocaleString() : '0' }
function formatDateTime(s) {
  if (!s) return '-'
  return new Date(s).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}

async function loadData() {
  if (isElectron) {
    const [statsRes, backupsRes] = await Promise.all([
      window.electronAPI.system.getStats(),
      window.electronAPI.system.getBackups()
    ])
    if (statsRes.success) {
      const d = statsRes.data
      stats.value = {
        products: d.products?.count || 0,
        suppliers: d.suppliers?.count || 0,
        customers: d.customers?.count || 0,
        sales_orders: d.sales_orders?.count || 0
      }
    }
    if (backupsRes.success) backups.value = backupsRes.data || []
  } else {
    const [statsRes, backupsRes] = await Promise.all([dbAPI.getSystemStats(), dbAPI.getBackupList()])
    if (statsRes.success) stats.value = statsRes.data
    if (backupsRes.success) backups.value = backupsRes.data.backups || []
  }
}

watch(visible, (v) => { if (v) loadData() })

async function handleExport() {
  exporting.value = true
  try {
    if (isElectron) {
      const res = await window.electronAPI.system.export()
      if (res.canceled) return
      if (res.success) ElMessage.success(`导出成功：${res.path}`)
      else ElMessage.error(res.error || '导出失败')
    } else {
      const res = await dbAPI.exportSystemData()
      if (res.success) { window.open(res.data.url, '_blank'); ElMessage.success('导出成功') }
    }
  } finally { exporting.value = false }
}

function handleFileChange(file) { selectedFile.value = file.raw }
function clearFile() { selectedFile.value = null; validationResult.value = null; uploadRef.value?.clearFiles() }

async function handleElectronImport() {
  importing.value = true
  try {
    const res = await window.electronAPI.system.import()
    if (res.canceled) return
    if (res.success) {
      ElMessage.success(`导入成功，${res.total} 条`)
      await loadData()
    } else ElMessage.error(res.error || '导入失败')
  } finally { importing.value = false }
}

async function handleValidate() {
  if (!selectedFile.value) return
  validating.value = true
  try {
    const formData = new FormData()
    formData.append('file', selectedFile.value)
    const res = await dbAPI.validateImportFile(formData)
    if (res.success) { validationResult.value = res.data; showValidationDialog.value = true }
    else ElMessage.error(res.error || '校验失败')
  } finally { validating.value = false }
}

async function handleImport() {
  if (!selectedFile.value || !validationResult.value?.ok) return
  importing.value = true
  try {
    const formData = new FormData()
    formData.append('file', selectedFile.value)
    const res = await dbAPI.importSystemData(formData)
    if (res.success && res.data.success) {
      ElMessage.success(`导入成功，${res.data.total} 条`)
      showValidationDialog.value = false
      clearFile()
      await loadData()
    } else ElMessage.error(res.error || '导入失败')
  } finally { importing.value = false }
}

async function handleResetConfirm() {
  try {
    await ElMessageBox.confirm('清空所有数据恢复初始状态？', '警告', { confirmButtonText: '确定', type: 'warning' })
    resetting.value = true
    const res = isElectron ? await window.electronAPI.system.reset() : await dbAPI.resetDatabase()
    if (res.success) { ElMessage.success('已重置'); await loadData() }
    else ElMessage.error(res.error || '重置失败')
  } catch {} finally { resetting.value = false }
}

async function handleCreateBackup() {
  creatingBackup.value = true
  try {
    const res = isElectron ? await window.electronAPI.system.createBackup() : await dbAPI.createBackup()
    if (res.success) { ElMessage.success('备份成功'); await loadData(); showBackupList.value = true }
    else ElMessage.error(res.error || '备份失败')
  } finally { creatingBackup.value = false }
}

async function handleRestoreBackup(backup) {
  try {
    await ElMessageBox.confirm(`恢复到 ${backup.id}？`, '确认', { type: 'warning' })
    const res = isElectron ? await window.electronAPI.system.restoreBackup(backup.id) : await dbAPI.restoreFromBackup(backup.id)
    if (res.success) { ElMessage.success('恢复成功'); await loadData() }
    else ElMessage.error(res.error || '恢复失败')
  } catch {}
}

async function handleDownloadBackup(backup) {
  if (isElectron) {
    const res = await window.electronAPI.system.downloadBackup(backup.id)
    if (res.canceled) return
    if (res.success) ElMessage.success(`已保存到：${res.path}`)
    else ElMessage.error(res.error || '下载失败')
  } else {
    const res = await dbAPI.downloadBackup(backup.id)
    if (res.success) window.open(res.data.url, '_blank')
  }
}

async function handleDeleteBackup(backup) {
  try {
    await ElMessageBox.confirm(`删除备份 ${backup.id}？`, '确认', { type: 'warning' })
    const res = isElectron ? await window.electronAPI.system.deleteBackup(backup.id) : await dbAPI.deleteBackup(backup.id)
    if (res.success) { ElMessage.success('已删除'); await loadData() }
    else ElMessage.error(res.error || '删除失败')
  } catch {}
}
</script>

<style scoped>
.stats-summary {
  margin-bottom: 16px;
  padding: 10px 12px;
  background: #f5f7fa;
  border-radius: 4px;
  font-size: 13px;
  color: #606266;
}
.stats-summary b { color: #303133; }

.action-list { border: 1px solid #ebeef5; border-radius: 4px; }
.action-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid #ebeef5;
}
.action-item:last-child { border-bottom: none; }
.action-item.danger { background: #fef0f0; }

.action-info { flex: 1; }
.action-name { font-size: 14px; font-weight: 500; color: #303133; }
.action-desc { font-size: 12px; color: #909399; margin-top: 2px; }
.file-selected { color: #1890ff; }
.action-buttons { display: flex; align-items: center; gap: 8px; }

.backup-list { margin-top: 16px; }
.backup-id { font-family: monospace; font-size: 12px; }

.validation-stats { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; font-size: 13px; }
.validation-errors { margin-top: 12px; }
.error-title { font-size: 12px; color: #f56c6c; margin-bottom: 6px; }
.error-item { font-size: 12px; color: #606266; padding: 4px 0; }
</style>
