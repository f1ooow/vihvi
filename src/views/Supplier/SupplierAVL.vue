<template>
  <div class="supplier-avl">
    <!-- 顶部操作栏 -->
    <div class="page-header">
      <div class="header-left">
        <span class="header-title">合格供应商名录 (AVL)</span>
      </div>
      <button class="btn-add" disabled>
        + 新增供应商
      </button>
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
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useSystemStore } from '@/stores/system'

const systemStore = useSystemStore()

// 供应商数据（15条：10任务组 + 5背景组）
const vendors = ref([
  // 核心任务组 (10家) - 初始状态 pending
  { id: 'VEN-001', name: '阳光生态农场', category: '蔬菜种植', loc: '广东广州', rating: 'A', status: 'pending', note: '品质稳定，价格高', detail: { rep:'王大阳', cap:'200万', date:'2018-03-12', prod:'有机生菜、西兰花', tel:'1390596****', addr:'广州市天河区现代农业园区18号', scores:[95,80,90,85], certs:['营业执照','有机认证'] } },
  { id: 'VEN-002', name: '优质农产品合作社', category: '蔬菜种植', loc: '广东深圳', rating: 'B', status: 'pending', note: '表现均衡', detail: { rep:'林建国', cap:'50万', date:'2021-06-01', prod:'普通蔬菜、根茎类', tel:'1380000****', addr:'深圳市宝安区农业产业园', scores:[85,88,85,80], certs:['营业执照','农产品产地证'] } },
  { id: 'VEN-003', name: '绿野家庭农场', category: '蔬菜种植', loc: '上海浦东', rating: 'C', status: 'pending', note: '价格低，品质差', detail: { rep:'陈绿野', cap:'10万', date:'2022-01-01', prod:'低价蔬菜', tel:'1360000****', addr:'上海市浦东新区惠南镇', scores:[70,95,65,70], certs:['营业执照'] } },
  { id: 'VEN-004', name: '丰收农业发展有限公司', category: '蔬菜种植', loc: '北京顺义', rating: 'D', status: 'pending', note: '诚信问题(伪造认证)', detail: { rep:'张丰收', cap:'500万', date:'2015-11-11', prod:'大宗蔬菜批发', tel:'1360000****', addr:'北京市顺义区杨镇农业园', scores:[50,70,60,60], certs:['营业执照'] } },
  { id: 'VEN-005', name: '鲜美农庄', category: '禽肉养殖', loc: '浙江杭州', rating: 'B', status: 'pending', note: '表现良好', detail: { rep:'刘鲜美', cap:'300万', date:'2019-08-20', prod:'土鸡、鸡蛋', tel:'0571-555****', addr:'杭州市余杭区良渚镇', scores:[88,82,80,85], certs:['养殖许可证'] } },
  { id: 'VEN-006', name: '大地之子农业科技', category: '科技农产', loc: '江苏南京', rating: 'A', status: 'pending', note: '技术好，服务差', detail: { rep:'赵大地', cap:'8000万', date:'2010-04-15', prod:'水培蔬菜', tel:'400-888-****', addr:'南京市江宁区科技园', scores:[92,75,88,80], certs:['高新企业','ISO9001'] } },
  { id: 'VEN-007', name: '田园乐生态农业', category: '农业旅游', loc: '四川成都', rating: 'D', status: 'pending', note: '资质未通过', detail: { rep:'李四', cap:'10万', date:'2025-11-15', prod:'观光采摘', tel:'1390000****', addr:'成都市郫都区犀浦镇', scores:[45,80,50,55], certs:['营业执照(范围不符)'] } },
  { id: 'VEN-008', name: '四季青农场', category: '蔬菜种植', loc: '湖北武汉', rating: 'B', status: 'pending', note: '服务好，无成本优势', detail: { rep:'孙四季', cap:'300万', date:'2016-09-09', prod:'反季节蔬菜', tel:'1370000****', addr:'武汉市东西湖区走马岭', scores:[78,75,82,88], certs:['绿色食品'] } },
  { id: 'VEN-009', name: '绿谷有机合作社', category: '蔬菜种植', loc: '陕西西安', rating: 'C', status: 'pending', note: '产能不足', detail: { rep:'周绿谷', cap:'50万', date:'2020-01-01', prod:'叶菜类', tel:'029-888****', addr:'西安市长安区引镇', scores:[65,85,70,60], certs:['有机认证'] } },
  { id: 'VEN-010', name: '新希望种植基地', category: '粮食种植', loc: '山东青岛', rating: 'B', status: 'pending', note: '交付延迟', detail: { rep:'吴希望', cap:'200万', date:'2022-05-20', prod:'水稻、玉米', tel:'1350000****', addr:'青岛市即墨区蓝村镇', scores:[80,80,78,75], certs:['营业执照'] } },

  // 背景组 (5家) - 已有正确状态
  { id: 'VEN-901', name: '厦门宏发包装厂', category: '包装材料', loc: '辽宁大连', rating: 'A', status: 'approved', note: '战略合作', detail: { rep:'林志宏', cap:'1200万', date:'2015-08-20', prod:'纸箱、胶带', tel:'0411-555****', addr:'大连市金州区工业园', scores:[95,90,95,90], certs:['ISO9001'] } },
  { id: 'VEN-902', name: '顺风冷链物流', category: '物流运输', loc: '河南郑州', rating: 'A', status: 'approved', note: '核心物流商', detail: { rep:'王速达', cap:'8000万', date:'2010-04-15', prod:'干线冷链', tel:'400-888****', addr:'郑州市经开区物流园', scores:[98,80,98,95], certs:['道路运输'] } },
  { id: 'VEN-903', name: '东山水产养殖', category: '水产海鲜', loc: '湖南长沙', rating: 'C', status: 'frozen', note: '整改中', detail: { rep:'张海', cap:'100万', date:'2020-07-20', prod:'对虾', tel:'1300000****', addr:'长沙市望城区乔口镇', scores:[70,80,60,65], certs:['养殖证'] } },
  { id: 'VEN-904', name: '老王化肥厂', category: '农业物资', loc: '安徽合肥', rating: 'D', status: 'rejected', note: '环保违规', detail: { rep:'王大', cap:'10万', date:'2010-01-01', prod:'复合肥', tel:'1310000****', addr:'合肥市肥东县撮镇', scores:[40,95,50,40], certs:['营业执照'] } },
  { id: 'VEN-905', name: '永辉超市供应链', category: '零售渠道', loc: '江西南昌', rating: 'B', status: 'approved', note: '正常合作', detail: { rep:'张永', cap:'10亿', date:'2000-01-01', prod:'零售', tel:'0791-888****', addr:'南昌市红谷滩区', scores:[90,85,85,90], certs:['ISO14001'] } }
])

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

const onStatusChange = (row) => {
  ElMessage.success(row.status === 'rejected' ? '已拉入黑名单' : '状态已更新')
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
