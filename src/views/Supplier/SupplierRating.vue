<template>
  <div class="supplier-rating">
    <!-- 顶部操作栏 -->
    <div class="page-header">
      <div class="header-left">
        <span class="header-title">批量评估工作台</span>
      </div>
      <button class="btn-import" @click="showImportDialog">
        <span>+</span> 导入参评供应商
      </button>
    </div>

    <!-- 操作提示 -->
    <div class="hint-panel">
      <span class="hint-icon">!</span>
      <div>
        <strong>操作指引：</strong>
        <span class="hint-step">1.</span>点击右上角"导入"按钮添加供应商。
        <span class="hint-step">2.</span>点击表格中"查看单据"，依据单据内容录入分数。
        <span class="hint-step">3.</span>录入完成后点击"一键评级"。
      </div>
    </div>

    <!-- 评分录入区 -->
    <div class="workbench-card">
      <div class="card-header">
        <span>评分录入区</span>
        <div class="weight-rules">
          权重模型：Q(50%) + C(15%) + D(25%) + S(10%)
        </div>
      </div>

      <div class="table-scroll-area">
        <el-table :data="ratingSuppliers" style="width: 100%" v-if="ratingSuppliers.length > 0">
          <el-table-column prop="name" label="供应商名称" min-width="180">
            <template #default="{ row }">
              <span class="supplier-name">{{ row.name }}</span>
            </template>
          </el-table-column>
          <el-table-column label="评分单据" min-width="100" align="center">
            <template #default="{ row }">
              <el-button class="btn-view-ticket" size="small" @click="openTicket(row)">
                查看单据
              </el-button>
            </template>
          </el-table-column>
          <el-table-column label="Q-质量 50%" min-width="110" align="center">
            <template #default="{ row }">
              <el-input-number
                v-model="row.q_score"
                :min="0"
                :max="100"
                :precision="0"
                :controls="false"
                class="score-input"
                placeholder="-"
              />
            </template>
          </el-table-column>
          <el-table-column label="C-成本 15%" min-width="110" align="center">
            <template #default="{ row }">
              <el-input-number
                v-model="row.c_score"
                :min="0"
                :max="100"
                :precision="0"
                :controls="false"
                class="score-input"
                placeholder="-"
              />
            </template>
          </el-table-column>
          <el-table-column label="D-交付 25%" min-width="110" align="center">
            <template #default="{ row }">
              <el-input-number
                v-model="row.d_score"
                :min="0"
                :max="100"
                :precision="0"
                :controls="false"
                class="score-input"
                placeholder="-"
              />
            </template>
          </el-table-column>
          <el-table-column label="S-服务 10%" min-width="110" align="center">
            <template #default="{ row }">
              <el-input-number
                v-model="row.s_score"
                :min="0"
                :max="100"
                :precision="0"
                :controls="false"
                class="score-input"
                placeholder="-"
              />
            </template>
          </el-table-column>
          <el-table-column label="总分" min-width="80" align="center">
            <template #default="{ row }">
              <span v-if="row.total !== null" class="total-val">{{ row.total }}</span>
              <span v-else class="empty-val">--</span>
            </template>
          </el-table-column>
          <el-table-column label="预评级" min-width="80" align="center">
            <template #default="{ row }">
              <span v-if="row.grade" :class="['grade-badge', `grade-${row.grade}`]">{{ row.grade }}</span>
              <span v-else class="empty-val">--</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="60" align="center">
            <template #default="{ $index }">
              <el-button type="danger" link size="small" @click="removeSupplier($index)">x</el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 空状态 -->
        <div v-else class="empty-state">
          暂无数据，请点击右上角导入
        </div>
      </div>

      <!-- 底部操作栏 -->
      <div class="action-bar">
        <el-button type="primary" size="large" class="btn-calc" @click="calculateAndRate" :disabled="ratingSuppliers.length === 0">
          一键计算并评级
        </el-button>
      </div>
    </div>

    <!-- 导入供应商对话框 -->
    <el-dialog v-model="importDialogVisible" title="从 AVL 库导入供应商" width="600px">
      <div class="select-list">
        <label
          v-for="s in allSuppliers"
          :key="s.id"
          class="select-item"
          :class="{ disabled: isImported(s.id) }"
        >
          <input
            type="checkbox"
            :value="s.id"
            v-model="selectedIds"
            :disabled="isImported(s.id)"
          />
          <div class="select-info">
            <strong>{{ s.name }}</strong>
            <span class="select-type">({{ s.category }})</span>
          </div>
        </label>
      </div>
      <template #footer>
        <el-button @click="importDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmImport">确认导入</el-button>
      </template>
    </el-dialog>

    <!-- 单据预览对话框 -->
    <el-dialog v-model="ticketDialogVisible" title="原始评分单据预览" width="600px" class="ticket-dialog">
      <div class="ticket-paper" v-if="currentSupplier">
        <div class="ticket-title">供应商绩效评分汇总单</div>
        <div class="ticket-meta">
          <div>供应商：<strong>{{ currentSupplier.name }}</strong></div>
          <div>周期：{{ systemStore.systemYear }}年Q3</div>
        </div>
        <div class="ticket-divider"></div>
        <div class="ticket-row">
          <span>【质检部】质量得分 (Quality)</span>
          <span class="ticket-val">{{ currentSupplier.stdScores?.q }}</span>
        </div>
        <div class="ticket-row">
          <span>【财务部】成本得分 (Cost)</span>
          <span class="ticket-val">{{ currentSupplier.stdScores?.c }}</span>
        </div>
        <div class="ticket-row">
          <span>【物流部】交付得分 (Delivery)</span>
          <span class="ticket-val">{{ currentSupplier.stdScores?.d }}</span>
        </div>
        <div class="ticket-row">
          <span>【采购部】服务得分 (Service)</span>
          <span class="ticket-val">{{ currentSupplier.stdScores?.s }}</span>
        </div>
        <div class="ticket-note">
          <strong>备注信息：</strong><span>{{ currentSupplier.note || '无' }}</span>
        </div>
        <div class="ticket-stamp">审核通过<br/>绩效办</div>
      </div>
    </el-dialog>

    <!-- 评级结果对话框 -->
    <el-dialog v-model="resultDialogVisible" title="评估结果已生成" width="800px" class="result-dialog">
      <el-table :data="ratingResults" style="width: 100%">
        <el-table-column prop="name" label="供应商名称" min-width="180">
          <template #default="{ row }">
            <span class="supplier-name">{{ row.name }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="total" label="加权总分" width="100" align="center">
          <template #default="{ row }">
            <span class="total-val">{{ row.total }}</span>
          </template>
        </el-table-column>
        <el-table-column label="最终评级" width="100" align="center">
          <template #default="{ row }">
            <span :class="['grade-badge', `grade-${row.grade}`]">{{ row.grade }}级</span>
          </template>
        </el-table-column>
        <el-table-column prop="comment" label="评级说明 / 风险备注" min-width="250">
          <template #default="{ row }">
            <span :class="{ 'risk-text': row.isRisk }">{{ row.comment }}</span>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button type="success" @click="confirmArchive">确认归档</el-button>
      </template>
    </el-dialog>

    <!-- 彩蛋触发区 -->
    <div class="sidebar-footer" @click="handleGodModeClick">
      Sys Ver 2.6.0 (Build 20260915)<br/>
      SmartChain Tech
    </div>

    <!-- 上帝模式对话框 -->
    <el-dialog v-model="godModeVisible" title="上帝模式 (标准答案)" width="600px" class="god-dialog">
      <div class="god-hint">以下为所有供应商的标准评分数据。</div>
      <el-table :data="allSuppliers" style="width: 100%" size="small">
        <el-table-column prop="name" label="供应商" min-width="150" />
        <el-table-column label="Q / C / D / S" min-width="150">
          <template #default="{ row }">
            {{ row.stdScores?.q }} / {{ row.stdScores?.c }} / {{ row.stdScores?.d }} / {{ row.stdScores?.s }}
          </template>
        </el-table-column>
        <el-table-column prop="note" label="备注" min-width="150" />
      </el-table>
      <template #footer>
        <el-button type="primary" @click="autoFillGod">一键填充所有分数</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useSystemStore } from '@/stores/system'

const systemStore = useSystemStore()

// 供应商数据（与 SupplierAudit.vue 共用，含教学陷阱）
const SUPPLIERS = [
  { id: 1, name: "阳光生态农场", category: "蔬菜" },
  { id: 2, name: "优质农产品合作社", category: "综合" },
  { id: 3, name: "绿野家庭农场", category: "蔬菜" },
  { id: 4, name: "丰收农业发展有限公司", category: "水果" },
  { id: 5, name: "鲜美农庄", category: "禽肉" },
  { id: 6, name: "大地之子农业科技", category: "科技农产" },
  { id: 7, name: "田园乐生态农业有限公司", category: "蔬菜" },
  { id: 8, name: "四季青农场", category: "蔬菜" },
  { id: 9, name: "绿谷有机合作社", category: "有机蔬菜" },
  { id: 10, name: "新希望种植基地", category: "粮食" }
]

// 预设的标准答案数据（含教学陷阱）
const PRESET_DATA = {
  1: { q: 95, c: 80, d: 90, s: 85, note: '品质稳定，价格偏高，表现优秀' },
  2: { q: 85, c: 88, d: 85, s: 80, note: '表现均衡，正常续约' },
  3: { q: 70, c: 95, d: 65, s: 70, note: '价格低但品质差，需限期整改' },
  4: { q: 50, c: 70, d: 60, s: 60, note: '诚信问题(伪造认证)' },  // 陷阱 - 一票否决
  5: { q: 88, c: 82, d: 80, s: 85, note: '表现良好' },
  6: { q: 92, c: 75, d: 88, s: 80, note: '技术好，但服务态度一般' },
  7: { q: 45, c: 80, d: 50, s: 55, note: '资质未通过' },  // 陷阱 - 一票否决
  8: { q: 78, c: 75, d: 82, s: 88, note: '服务好，但无成本优势' },
  9: { q: 65, c: 85, d: 70, s: 60, note: '产能不足，勉强合格' },
  10: { q: 80, c: 80, d: 78, s: 75, note: '交付偶尔延迟' }
}

// 状态
const allSuppliers = ref([])
const ratingSuppliers = ref([])
const selectedIds = ref([])
const importDialogVisible = ref(false)
const ticketDialogVisible = ref(false)
const resultDialogVisible = ref(false)
const godModeVisible = ref(false)
const currentSupplier = ref(null)
const ratingResults = ref([])

// 上帝模式
let godModeClicks = 0
let godModeTimer = null

// 方法
const initSuppliers = () => {
  // 为每个供应商附加标准答案和备注
  allSuppliers.value = SUPPLIERS.map(s => {
    const preset = PRESET_DATA[s.id]
    return {
      ...s,
      stdScores: preset || { q: 75, c: 75, d: 75, s: 75 },
      note: preset?.note || '表现正常'
    }
  })
}

const isImported = (id) => {
  return ratingSuppliers.value.some(s => s.id === id)
}

const showImportDialog = () => {
  selectedIds.value = ratingSuppliers.value.map(s => s.id)
  importDialogVisible.value = true
}

const confirmImport = () => {
  const existingIds = new Set(ratingSuppliers.value.map(s => s.id))
  const newSuppliers = allSuppliers.value
    .filter(s => selectedIds.value.includes(s.id) && !existingIds.has(s.id))
    .map(s => ({
      ...s,
      q_score: null,
      c_score: null,
      d_score: null,
      s_score: null,
      total: null,
      grade: null
    }))

  if (newSuppliers.length > 0) {
    ratingSuppliers.value.push(...newSuppliers)
    ElMessage.success(`成功导入 ${newSuppliers.length} 家供应商`)
  }
  importDialogVisible.value = false
}

const removeSupplier = (index) => {
  ratingSuppliers.value.splice(index, 1)
}

const openTicket = (supplier) => {
  currentSupplier.value = supplier
  ticketDialogVisible.value = true
}

const calculateAndRate = () => {
  if (ratingSuppliers.value.length === 0) {
    ElMessage.warning('请先导入供应商')
    return
  }

  const results = []
  let hasEmpty = false

  ratingSuppliers.value.forEach(s => {
    const q = s.q_score || 0
    const c = s.c_score || 0
    const d = s.d_score || 0
    const sv = s.s_score || 0

    if (s.q_score === null) hasEmpty = true

    const total = (q * 0.5 + c * 0.15 + d * 0.25 + sv * 0.1).toFixed(2)
    s.total = total

    // 检查风控陷阱（备注中包含"诚信"或"资质"）
    const note = s.note || ''
    const isRisk = note.includes('诚信') || note.includes('资质')

    let grade, comment
    if (isRisk) {
      grade = 'D'
      comment = `触发风控一票否决 (${note})`
    } else {
      if (total >= 90) {
        grade = 'A'
        comment = '表现优秀，建议长期合作'
      } else if (total >= 75) {
        grade = 'B'
        comment = '表现良好，正常续约'
      } else if (total >= 60) {
        grade = 'C'
        comment = '需限期整改'
      } else {
        grade = 'D'
        comment = '不合格，建议淘汰'
      }
    }

    s.grade = grade
    results.push({
      id: s.id,
      name: s.name,
      total,
      grade,
      comment,
      isRisk
    })
  })

  if (hasEmpty) {
    ElMessage.warning('提示：部分未录入数据已按 0 分处理')
  }

  ratingResults.value = results
  resultDialogVisible.value = true
}

// 纯前端模块，评分仅在本次会话内有效

const confirmArchive = () => {
  ElMessage.success('已归档')
  resultDialogVisible.value = false
}

// 上帝模式
const handleGodModeClick = () => {
  godModeClicks++
  if (godModeTimer) clearTimeout(godModeTimer)
  godModeTimer = setTimeout(() => { godModeClicks = 0 }, 2000)

  if (godModeClicks >= 5) {
    godModeClicks = 0
    godModeVisible.value = true
  }
}

const autoFillGod = () => {
  // 如果列表为空，先导入全部
  if (ratingSuppliers.value.length === 0) {
    ratingSuppliers.value = allSuppliers.value.map(s => ({
      ...s,
      q_score: null,
      c_score: null,
      d_score: null,
      s_score: null,
      total: null,
      grade: null
    }))
  }

  // 填充标准答案
  ratingSuppliers.value.forEach(s => {
    s.q_score = s.stdScores?.q || 75
    s.c_score = s.stdScores?.c || 75
    s.d_score = s.stdScores?.d || 75
    s.s_score = s.stdScores?.s || 75
  })

  godModeVisible.value = false
  ElMessage.success('已自动填充所有正确分数')
}

onMounted(() => {
  initSuppliers()
})
</script>

<style scoped>
.supplier-rating {
  padding: 20px;
  padding-bottom: 60px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
  box-sizing: border-box;
  min-height: calc(100vh - 120px);
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  padding: 15px 20px;
  border-radius: 4px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.05);
}

.header-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.btn-import {
  background: #fff;
  border: 1px dashed #1890ff;
  color: #1890ff;
  padding: 8px 20px;
  border-radius: 4px;
  font-weight: bold;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
}

.btn-import:hover {
  background: #e6f7ff;
  border-color: #40a9ff;
}

.hint-panel {
  background: #fffbe6;
  border: 1px solid #ffe58f;
  padding: 10px 15px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: #666;
}

.hint-icon {
  width: 20px;
  height: 20px;
  background: #faad14;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 12px;
}

.hint-step {
  font-weight: bold;
  color: #d46b08;
  margin: 0 5px 0 10px;
}

.workbench-card {
  flex: 1;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.05);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-top: 3px solid #1890ff;
}

.card-header {
  padding: 15px 20px;
  border-bottom: 1px solid #eee;
  font-weight: bold;
  background: #fafafa;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.weight-rules {
  font-size: 12px;
  font-weight: normal;
  background: #e6f7ff;
  padding: 5px 10px;
  border-radius: 4px;
  color: #1890ff;
}

.table-scroll-area {
  flex: 1;
  overflow-y: auto;
  padding: 0;
}

.empty-state {
  text-align: center;
  padding: 60px;
  color: #999;
  font-size: 14px;
}

.supplier-name {
  font-weight: bold;
}

.btn-view-ticket {
  font-size: 12px;
  padding: 4px 10px;
  border: 1px solid #ddd;
  background: #fff;
  border-radius: 4px;
  color: #666;
}

.btn-view-ticket:hover {
  color: #1890ff;
  border-color: #1890ff;
}

:deep(.score-input) {
  width: 70px;
}

:deep(.score-input .el-input__inner) {
  text-align: center;
  font-weight: bold;
  color: #1890ff;
}

.total-val {
  font-weight: bold;
  color: #333;
}

.empty-val {
  color: #999;
}

.grade-badge {
  padding: 4px 12px;
  border-radius: 4px;
  font-weight: bold;
  font-size: 12px;
  display: inline-block;
}

.grade-A { background: #f6ffed; color: #52c41a; border: 1px solid #b7eb8f; }
.grade-B { background: #e6f7ff; color: #1890ff; border: 1px solid #91d5ff; }
.grade-C { background: #fffbe6; color: #fa8c16; border: 1px solid #ffe58f; }
.grade-D { background: #fff1f0; color: #f5222d; border: 1px solid #ffa39e; }

.action-bar {
  padding: 15px 20px;
  text-align: center;
  background: #fff;
  border-top: 1px solid #eee;
}

.btn-calc {
  padding: 12px 60px;
  font-size: 16px;
  font-weight: bold;
}

/* 导入对话框 */
.select-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 400px;
  overflow-y: auto;
}

.select-item {
  display: flex;
  align-items: center;
  padding: 10px;
  border: 1px solid #eee;
  border-radius: 4px;
  cursor: pointer;
  transition: 0.2s;
}

.select-item:hover {
  background: #f5f7fa;
  border-color: #1890ff;
}

.select-item.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.select-item input {
  margin-right: 15px;
  transform: scale(1.2);
}

.select-type {
  font-size: 12px;
  color: #666;
  margin-left: 10px;
}

/* 单据样式 */
:deep(.ticket-dialog .el-dialog__body) {
  background: #f5f5f5;
  padding: 30px;
}

.ticket-paper {
  padding: 30px;
  background: #fff;
  font-family: 'SimSun', 'Songti SC', serif;
  border: 1px solid #ccc;
  position: relative;
}

.ticket-title {
  text-align: center;
  font-size: 20px;
  font-weight: bold;
  border-bottom: 2px solid #333;
  padding-bottom: 10px;
  margin-bottom: 20px;
}

.ticket-meta {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  font-size: 13px;
}

.ticket-divider {
  border-top: 2px solid #333;
  margin-bottom: 10px;
}

.ticket-row {
  display: flex;
  justify-content: space-between;
  border-bottom: 1px dashed #ddd;
  padding: 8px 0;
  font-size: 14px;
}

.ticket-val {
  font-weight: bold;
  font-family: 'Courier New', monospace;
  font-size: 16px;
}

.ticket-note {
  margin-top: 20px;
  font-size: 12px;
  color: #666;
}

.ticket-stamp {
  position: absolute;
  right: 20px;
  bottom: 20px;
  width: 80px;
  height: 80px;
  border: 3px solid #f5222d;
  border-radius: 50%;
  color: #f5222d;
  font-size: 12px;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  transform: rotate(-20deg);
  opacity: 0.7;
}

/* 结果对话框 */
:deep(.result-dialog .el-dialog__header) {
  background: #f6ffed;
  border-bottom: none;
}

:deep(.result-dialog .el-dialog__title) {
  color: #52c41a;
}

:deep(.result-dialog .el-dialog__title::before) {
  content: '';
  margin-right: 8px;
}

.risk-text {
  color: #f5222d;
}

/* 上帝模式 */
:deep(.god-dialog .el-dialog) {
  background: #222;
}

:deep(.god-dialog .el-dialog__header) {
  background: #333;
  border-bottom: 1px solid #444;
}

:deep(.god-dialog .el-dialog__title) {
  color: #fff;
}

:deep(.god-dialog .el-dialog__body) {
  background: #222;
  color: #aaa;
}

:deep(.god-dialog .el-table) {
  background: transparent;
  color: #aaa;
}

:deep(.god-dialog .el-table th) {
  background: #333;
  color: #aaa;
  border-bottom: 1px solid #555;
}

:deep(.god-dialog .el-table td) {
  background: transparent;
  border-bottom: 1px solid #444;
}

:deep(.god-dialog .el-table tr:hover > td) {
  background: #333;
}

.god-hint {
  margin-bottom: 15px;
  font-size: 12px;
  color: #aaa;
}

/* 底部触发区 */
.sidebar-footer {
  position: fixed;
  bottom: 0;
  left: 220px;
  right: 0;
  text-align: center;
  padding: 10px;
  font-size: 12px;
  color: #ccc;
  cursor: pointer;
  user-select: none;
  border-top: 1px solid #eee;
  background: #f5f5f5;
  line-height: 1.5;
  transition: color 0.3s;
}

.sidebar-footer:hover {
  color: #999;
}
</style>
