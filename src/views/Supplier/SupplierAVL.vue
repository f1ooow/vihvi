<template>
  <div class="supplier-avl">
    <!-- 顶部操作栏 -->
    <div class="page-header">
      <div class="header-left">
        <span class="header-title">合格供应商名录 (AVL)</span>
      </div>
    </div>

    <!-- 操作提示 -->
    <div class="hint-panel">
      <span class="hint-icon">!</span>
      <div>
        <strong>系统提示：</strong>
        最新一轮绩效评估已完成。请根据供应商的 <strong>最新评级</strong> 和 <strong>备注信息</strong>，将 10 家待处理供应商的状态更新为"已核准"、"冻结"或"淘汰"。
      </div>
    </div>

    <!-- 主卡片 -->
    <div class="main-card">
      <!-- 筛选工具栏 -->
      <div class="toolbar">
        <div class="filter-bar">
          <button
            v-for="f in filters"
            :key="f.value"
            :class="['filter-btn', { active: activeFilter === f.value }]"
            @click="setFilter(f.value)"
          >
            {{ f.label }} ({{ f.count }})
          </button>
        </div>
        <div class="search-box">
          <span class="search-icon">O</span>
          <input
            v-model="searchKey"
            type="text"
            class="search-input"
            placeholder="搜索供应商名称/编码..."
          />
        </div>
      </div>

      <!-- 数据表格 -->
      <div class="table-area">
        <el-table :data="filteredVendors" style="width: 100%" size="default">
          <el-table-column prop="id" label="编码" min-width="100">
            <template #default="{ row }">
              <span class="vendor-code">{{ row.id }}</span>
            </template>
          </el-table-column>
          <el-table-column label="供应商名称" min-width="200">
            <template #default="{ row }">
              <span class="vendor-name-link" @click="openProfile(row)">{{ row.name }}</span>
              <button class="btn-info" @click="openProfile(row)">i</button>
            </template>
          </el-table-column>
          <el-table-column prop="category" label="类别" min-width="100">
            <template #default="{ row }">
              <span class="cat-tag">{{ row.category }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="loc" label="注册地" min-width="100" />
          <el-table-column label="最新评级" min-width="80" align="center">
            <template #default="{ row }">
              <span :class="['rating-tag', `bg-${row.rating}`]">{{ row.rating }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="note" label="风险/备注" min-width="180">
            <template #default="{ row }">
              <span class="note-text">{{ row.note }}</span>
            </template>
          </el-table-column>
          <el-table-column label="AVL 状态" min-width="130" align="center">
            <template #default="{ row }">
              <select
                v-model="row.status"
                :class="['status-select', `st-${row.status}`]"
                @change="onStatusChange(row)"
              >
                <option value="pending">待审核</option>
                <option value="approved">已核准</option>
                <option value="frozen">冻结</option>
                <option value="rejected">淘汰</option>
              </select>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- 档案详情弹窗 -->
    <el-dialog v-model="profileVisible" title="" width="700px" class="profile-dialog">
      <div class="profile-header" v-if="currentVendor">
        <div class="profile-avatar">{{ currentVendor.name?.[0] }}</div>
        <div class="profile-title">
          <h3>{{ currentVendor.name }}</h3>
          <p>{{ currentVendor.id }}</p>
        </div>
        <span :class="['rating-tag', `bg-${currentVendor.rating}`]" style="margin-left: auto;">
          {{ currentVendor.rating }}
        </span>
      </div>
      <div class="profile-body" v-if="currentVendor">
        <div class="section-title">工商注册信息</div>
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">法定代表人：</span>
            <span class="info-val">{{ currentVendor.detail?.rep || '--' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">注册资本：</span>
            <span class="info-val">{{ currentVendor.detail?.cap || '--' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">成立日期：</span>
            <span class="info-val">{{ currentVendor.detail?.date || '--' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">企业地址：</span>
            <span class="info-val">{{ currentVendor.detail?.addr || '--' }}</span>
          </div>
        </div>

        <div class="section-title">业务与资质</div>
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">主营产品：</span>
            <span class="info-val">{{ currentVendor.detail?.prod || '--' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">联系电话：</span>
            <span class="info-val">{{ currentVendor.detail?.tel || '--' }}</span>
          </div>
          <div class="info-item" style="grid-column: span 2;">
            <span class="info-label">资质证书：</span>
            <span class="info-val">
              <span v-for="c in (currentVendor.detail?.certs || [])" :key="c" class="cert-tag">{{ c }}</span>
              <span v-if="!currentVendor.detail?.certs?.length">--</span>
            </span>
          </div>
        </div>

        <div class="section-title">绩效表现 ({{ systemStore.systemYear }} Q3)</div>
        <div class="score-panel">
          <div class="score-row" v-for="(s, idx) in scoreItems" :key="idx">
            <span class="score-label">{{ s.label }}</span>
            <div class="score-bar-bg">
              <div
                class="score-bar-fill"
                :style="{ width: s.value + '%', backgroundColor: getScoreColor(s.value) }"
              ></div>
            </div>
            <span class="score-num">{{ s.value }}</span>
          </div>
        </div>

        <div style="margin-top: 20px; text-align: right;">
          <el-button @click="profileVisible = false">关闭</el-button>
        </div>
      </div>
    </el-dialog>

    <!-- 上帝模式弹窗 -->
    <el-dialog v-model="godModeVisible" title="上帝模式 (标准答案)" width="650px" class="god-dialog">
      <div class="god-hint">以下是根据评级和风险备注生成的标准处理方案：</div>
      <el-table :data="pendingVendors" style="width: 100%" size="small">
        <el-table-column prop="name" label="供应商" min-width="150" />
        <el-table-column label="评级/风险" min-width="180">
          <template #default="{ row }">
            <span :class="['rating-tag', `bg-${row.rating}`]">{{ row.rating }}</span>
            <span style="margin-left: 8px;">{{ row.note }}</span>
          </template>
        </el-table-column>
        <el-table-column label="目标状态" min-width="100" align="center">
          <template #default="{ row }">
            <span :style="{ color: getTargetColor(row), fontWeight: 'bold' }">
              {{ getTargetStatus(row) }}
            </span>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button type="primary" @click="autoFixAll">一键修正所有状态</el-button>
      </template>
    </el-dialog>

    <!-- 彩蛋触发区 -->
    <div class="sidebar-footer" @click="handleGodModeClick">
      Sys Ver 2.6.0 (Build 20260915)<br/>
      SmartChain Tech
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useSystemStore } from '@/stores/system'
import dbAPI from '@/api/db'

const systemStore = useSystemStore()

// 供应商数据 - 从 API 加载
const vendors = ref([])
const loading = ref(false)

// 加载数据
async function loadData() {
  loading.value = true
  try {
    const res = await dbAPI.getSimAVLList({ page_size: 50 })
    if (res.success && res.data) {
      const items = res.data.items || res.data
      vendors.value = items.map(item => ({
        id: item.vendor_code,
        dbId: item.id,  // 保存数据库 ID 用于更新
        name: item.name,
        category: item.category,
        loc: item.location,
        rating: item.rating,
        status: item.status,
        note: item.note,
        detail: {
          rep: item.detail_rep,
          cap: item.detail_cap,
          date: item.detail_date,
          prod: item.detail_prod,
          tel: item.detail_tel,
          addr: item.detail_addr,
          scores: typeof item.detail_scores === 'string' ? JSON.parse(item.detail_scores) : (item.detail_scores || []),
          certs: typeof item.detail_certs === 'string' ? JSON.parse(item.detail_certs) : (item.detail_certs || [])
        }
      }))
    }
  } catch (e) {
    console.error('加载 AVL 数据失败:', e)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})

// 状态
const activeFilter = ref('all')
const searchKey = ref('')
const profileVisible = ref(false)
const godModeVisible = ref(false)
const currentVendor = ref(null)

// 上帝模式
let godModeClicks = 0
let godModeTimer = null

// 筛选器配置
const filters = computed(() => {
  const all = vendors.value.length
  const pending = vendors.value.filter(v => v.status === 'pending').length
  const approved = vendors.value.filter(v => v.status === 'approved').length
  const rejected = vendors.value.filter(v => v.status === 'rejected' || v.status === 'frozen').length
  return [
    { label: '全部', value: 'all', count: all },
    { label: '待审核', value: 'pending', count: pending },
    { label: '已核准', value: 'approved', count: approved },
    { label: '淘汰/冻结', value: 'rejected', count: rejected }
  ]
})

// 过滤后的供应商列表
const filteredVendors = computed(() => {
  let list = vendors.value

  // 状态筛选
  if (activeFilter.value === 'pending') {
    list = list.filter(v => v.status === 'pending')
  } else if (activeFilter.value === 'approved') {
    list = list.filter(v => v.status === 'approved')
  } else if (activeFilter.value === 'rejected') {
    list = list.filter(v => v.status === 'rejected' || v.status === 'frozen')
  }

  // 搜索过滤
  if (searchKey.value.trim()) {
    const key = searchKey.value.toLowerCase()
    list = list.filter(v =>
      v.name.toLowerCase().includes(key) ||
      v.id.toLowerCase().includes(key)
    )
  }

  return list
})

// 待处理供应商（上帝模式展示）
const pendingVendors = computed(() => {
  return vendors.value.filter(v => v.status === 'pending' || getTargetStatusValue(v) !== v.status)
})

// 当前供应商的绩效数据
const scoreItems = computed(() => {
  if (!currentVendor.value?.detail?.scores) return []
  const scores = currentVendor.value.detail.scores
  return [
    { label: 'Q 质量', value: scores[0] || 0 },
    { label: 'C 成本', value: scores[1] || 0 },
    { label: 'D 交付', value: scores[2] || 0 },
    { label: 'S 服务', value: scores[3] || 0 }
  ]
})

// 方法
const setFilter = (value) => {
  activeFilter.value = value
}

const onStatusChange = async (row) => {
  try {
    await dbAPI.updateSimAVL(row.dbId, { status: row.status })
    ElMessage.success(row.status === 'rejected' ? '已拉入黑名单' : '状态已更新')
  } catch (e) {
    console.error('更新状态失败:', e)
    ElMessage.error('更新失败')
  }
}

const openProfile = (vendor) => {
  currentVendor.value = vendor
  profileVisible.value = true
}

const getScoreColor = (val) => {
  if (val < 60) return '#ff4d4f'
  if (val < 80) return '#faad14'
  if (val < 90) return '#1890ff'
  return '#52c41a'
}

// 根据评级获取目标状态
const getTargetStatusValue = (vendor) => {
  if (['A', 'B'].includes(vendor.rating)) return 'approved'
  if (vendor.rating === 'C') return 'frozen'
  return 'rejected'
}

const getTargetStatus = (vendor) => {
  const status = getTargetStatusValue(vendor)
  const map = {
    'approved': '已核准',
    'frozen': '冻结',
    'rejected': '淘汰'
  }
  return map[status] || status
}

const getTargetColor = (vendor) => {
  const status = getTargetStatusValue(vendor)
  const map = {
    'approved': '#52c41a',
    'frozen': '#faad14',
    'rejected': '#ff4d4f'
  }
  return map[status] || '#666'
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

const autoFixAll = () => {
  vendors.value.forEach(v => {
    v.status = getTargetStatusValue(v)
  })
  godModeVisible.value = false
  ElMessage.success('已自动修正所有状态')
}
</script>

<style scoped>
.supplier-avl {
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

.btn-add {
  background: #1890ff;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 13px;
  cursor: not-allowed;
  opacity: 0.6;
}

.hint-panel {
  background: #e6f7ff;
  border: 1px solid #91d5ff;
  padding: 10px 15px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: #333;
}

.hint-icon {
  width: 20px;
  height: 20px;
  background: #1890ff;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 12px;
  flex-shrink: 0;
}

.main-card {
  flex: 1;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.05);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.toolbar {
  padding: 15px 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.filter-bar {
  display: flex;
  gap: 10px;
}

.filter-btn {
  padding: 6px 15px;
  border-radius: 15px;
  border: 1px solid #d9d9d9;
  background: white;
  color: #666;
  cursor: pointer;
  font-size: 13px;
  transition: 0.2s;
}

.filter-btn:hover {
  border-color: #1890ff;
  color: #1890ff;
}

.filter-btn.active {
  background: #e6f7ff;
  border-color: #1890ff;
  color: #1890ff;
  font-weight: bold;
}

.search-box {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: #999;
  font-size: 12px;
}

.search-input {
  padding: 6px 10px 6px 30px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 13px;
  width: 220px;
}

.search-input:focus {
  outline: none;
  border-color: #1890ff;
}

.table-area {
  flex: 1;
  overflow: hidden;
  padding: 0 20px 20px;
  display: flex;
  flex-direction: column;
}

.table-area :deep(.el-table) {
  flex: 1;
}

.table-area :deep(.el-table__inner-wrapper) {
  height: 100%;
}

.table-area :deep(.el-scrollbar__wrap) {
  height: 100%;
}

.vendor-code {
  color: #666;
  font-family: monospace;
}

.vendor-name-link {
  color: #1890ff;
  font-weight: 500;
  cursor: pointer;
}

.vendor-name-link:hover {
  text-decoration: underline;
}

.btn-info {
  background: none;
  border: 1px solid #ddd;
  color: #666;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 11px;
  margin-left: 8px;
  font-weight: bold;
  font-style: italic;
}

.btn-info:hover {
  color: #1890ff;
  border-color: #1890ff;
  background: #e6f7ff;
}

.cat-tag {
  font-size: 12px;
  padding: 2px 8px;
  background: #f0f0f0;
  color: #666;
  border-radius: 3px;
}

.rating-tag {
  display: inline-block;
  width: 24px;
  height: 24px;
  line-height: 24px;
  text-align: center;
  border-radius: 50%;
  font-size: 12px;
  font-weight: bold;
}

.bg-A { background: #f6ffed; color: #52c41a; border: 1px solid #b7eb8f; }
.bg-B { background: #e6f7ff; color: #1890ff; border: 1px solid #91d5ff; }
.bg-C { background: #fffbe6; color: #faad14; border: 1px solid #ffe58f; }
.bg-D { background: #fff1f0; color: #f5222d; border: 1px solid #ffa39e; }

.note-text {
  font-size: 12px;
  color: #666;
}

.status-select {
  width: 100px;
  padding: 5px 8px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  outline: none;
  text-align-last: center;
  font-weight: 500;
  border: 1px solid transparent;
}

.st-pending { background: #fff7e6; color: #d46b08; border-color: #ffd591; }
.st-approved { background: #f6ffed; color: #389e0d; border-color: #b7eb8f; }
.st-rejected { background: #fff1f0; color: #cf1322; border-color: #ffa39e; }
.st-frozen { background: #f5f5f5; color: #8c8c8c; border-color: #d9d9d9; }

/* 档案弹窗 */
:deep(.profile-dialog .el-dialog__header) {
  display: none;
}

:deep(.profile-dialog .el-dialog__body) {
  padding: 0;
}

.profile-header {
  background: #f5f7fa;
  padding: 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  align-items: center;
  gap: 15px;
}

.profile-avatar {
  width: 60px;
  height: 60px;
  background: #1890ff;
  color: white;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: bold;
}

.profile-title h3 {
  margin: 0 0 5px;
  font-size: 18px;
}

.profile-title p {
  margin: 0;
  color: #666;
  font-size: 13px;
}

.profile-body {
  padding: 25px;
}

.section-title {
  font-size: 14px;
  font-weight: bold;
  color: #333;
  border-left: 3px solid #1890ff;
  padding-left: 10px;
  margin: 20px 0 15px;
}

.section-title:first-child {
  margin-top: 0;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.info-item {
  display: flex;
  font-size: 13px;
}

.info-label {
  color: #888;
  min-width: 80px;
}

.info-val {
  color: #333;
  font-weight: 500;
}

.cert-tag {
  font-size: 12px;
  padding: 2px 8px;
  background: #f0f0f0;
  color: #666;
  border-radius: 3px;
  margin-right: 5px;
}

.score-panel {
  background: #f9f9f9;
  padding: 15px;
  border-radius: 4px;
}

.score-row {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.score-row:last-child {
  margin-bottom: 0;
}

.score-label {
  width: 60px;
  font-weight: bold;
  font-size: 12px;
}

.score-bar-bg {
  flex: 1;
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  margin: 0 10px;
  overflow: hidden;
}

.score-bar-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.5s;
}

.score-num {
  width: 30px;
  text-align: right;
  font-size: 12px;
  font-weight: bold;
}

/* 上帝模式弹窗 */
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
  background: #333 !important;
  color: #aaa;
  border-bottom: 1px solid #555;
}

:deep(.god-dialog .el-table td) {
  background: transparent;
  border-bottom: 1px solid #444;
}

:deep(.god-dialog .el-table tr:hover > td) {
  background: #333 !important;
}

:deep(.god-dialog .el-table--enable-row-hover .el-table__body tr:hover > td.el-table__cell) {
  background: #333 !important;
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
