<template>
  <div class="claim-container">
    <!-- 列表视图 -->
    <div v-if="currentView === 'list'" class="list-view">
      <el-card shadow="never">
        <template #header>
          <div class="card-header">
            <span class="title">采购订单档案 (Order Archive)</span>
            <div class="stats">
              共 {{ orders.length }} 条记录 | 待处理异常：<span class="error">{{ errorCount }}</span>
            </div>
          </div>
        </template>

        <el-table :data="orders" stripe style="width: 100%" @row-click="showOrderDetails">
          <el-table-column prop="id" label="订单号" min-width="130">
            <template #default="{ row }">
              <span style="font-weight: 600;">{{ row.id }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="supplier" label="供应商" min-width="130" />
          <el-table-column prop="item" label="物料名称" min-width="110" />
          <el-table-column prop="date" label="交付日期" min-width="110" />
          <el-table-column label="金额 (CNY)" min-width="120">
            <template #default="{ row }">
              {{ row.amt }}
            </template>
          </el-table-column>
          <el-table-column label="状态" min-width="100">
            <template #default="{ row }">
              <el-tag v-if="row.status === 'done'" type="success" size="small">{{ row.desc }}</el-tag>
              <el-tag v-else-if="row.status === 'err'" type="danger" size="small">{{ row.desc }}</el-tag>
              <el-tag v-else-if="row.status === 'warn'" type="warning" size="small">{{ row.desc }}</el-tag>
              <el-tag v-else type="primary" size="small">{{ row.desc }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 详情视图 -->
    <div v-else-if="currentView === 'detail'" class="detail-view">
      <div class="detail-header">
        <el-button text @click="backToList">
          <el-icon><ArrowLeft /></el-icon> 返回档案列表
        </el-button>
        <span class="archive-no">档案编号：ARC-{{ systemStore.systemYear }}0122</span>
      </div>

      <div class="detail-grid">
        <el-card class="info-box" shadow="never">
          <div class="box-title">订单基础信息 ({{ currentOrder?.id }})</div>
          <div class="kv-group">
            <div class="kv-item">
              <label>供应商名称</label>
              <span>{{ currentOrder?.supplier }}</span>
            </div>
            <div class="kv-item">
              <label>物料名称</label>
              <span>{{ currentOrder?.item }}</span>
            </div>
            <div class="kv-item">
              <label>订单金额</label>
              <span class="amount">{{ currentOrder?.amt }}</span>
            </div>
            <div class="kv-item">
              <label>当前状态</label>
              <span>{{ currentOrder?.desc }}</span>
            </div>
            <div class="kv-item">
              <label>合同编号</label>
              <span>CTR-{{ currentOrder?.id?.replace('PO-', '') }}</span>
            </div>
            <div class="kv-item">
              <label>发货日期</label>
              <span>{{ currentOrder?.date }}</span>
            </div>
          </div>

          <div v-if="isErrorOrder" class="error-box">
            <div class="box-title error-title"><el-icon><WarningFilled /></el-icon> 异常记录</div>
            <div class="error-content">
              <div><strong>事件描述：</strong>{{ currentOrder?.reason }}</div>
              <div><strong>质检结论：</strong>不合格/异常</div>
              <div><strong>责任认定：</strong>供应商违约 (非不可抗力)。</div>
            </div>
          </div>
        </el-card>

        <el-card class="contract-box" shadow="never">
          <div class="box-title">合同条款摘要</div>
          <div class="contract-ref">
            <p><strong>第 4.2 条 (付款)：</strong>验收合格后 30 日内付款。</p>
            <p><strong>第 8.3 条 (质量责任)：</strong>因乙方原因导致货物在途发生质量问题的，乙方应赔偿甲方该批货物的全部货值损失。</p>
            <p><strong>第 9.1 条 (不可抗力)：</strong>因地震、台风等不可抗力导致延误，双方互不承担责任。</p>
          </div>
          <el-button
            type="primary"
            size="large"
            class="communicate-btn"
            :disabled="!isErrorOrder"
            @click="openActionModal"
          >
            {{ isErrorOrder ? '联系供应商 / 协同处理' : '无需处理 (正常订单)' }}
          </el-button>
        </el-card>
      </div>
    </div>

    <!-- 编辑器视图 -->
    <div v-else-if="currentView === 'editor'" class="editor-view">
      <div class="detail-header">
        <el-button text @click="backToDetail">
          <el-icon><ArrowLeft /></el-icon> 取消并返回
        </el-button>
        <span class="title">商业索赔函撰写</span>
      </div>

      <div class="editor-layout">
        <div class="paper-container">
          <div class="paper">
            <div class="doc-title">关于订单 {{ currentOrder?.id }} 质量事故的索赔函</div>

            <p><strong>致：{{ currentOrder?.supplier }}</strong></p>
            <p>本函旨在就贵我双方签订的采购订单 {{ currentOrder?.id }} 之相关事宜，正式向贵司提起索赔。</p>

            <span class="doc-label">一、 索赔依据：</span>
            <p>
              根据双方签订的采购合同
              <el-select v-model="formData.clause" placeholder="[请下拉选择]" class="inline-select">
                <el-option value="4.2" label="第 4.2 条 (付款结算)" />
                <el-option value="8.3" label="第 8.3 条 (质量责任)" />
                <el-option value="9.1" label="第 9.1 条 (不可抗力免责)" />
              </el-select>
              之规定，贵司作为供应商，应对运输途中的货物质量负责。
            </p>

            <span class="doc-label">二、 事实陈述：</span>
            <p>
              我司于{{ systemStore.systemYear }}年1月22日接仓库通知，贵司承运的该批次{{ currentOrder?.item }}，
              <el-input
                v-model="formData.fact"
                placeholder="[请在此处简述违约原因及后果]"
                class="inline-input"
              />
              。经我司质检部门确认，货物已无法入库，依规全部拒收。
            </p>

            <span class="doc-label">三、 索赔要求：</span>
            <p>
              鉴于上述事实，依据合同约定，我司正式要求贵司赔偿全部货值损失，共计人民币
              <el-input
                v-model="formData.amount"
                placeholder="¥ 0.00"
                class="inline-input money"
              />
              元。请于收到本函后3个工作日内确认。
            </p>

            <div class="signature">
              <p>采购部</p>
              <p>{{ systemStore.systemYear }}年1月22日</p>
            </div>
          </div>
        </div>

        <div class="sidebar-tools">
          <el-card class="tool-card" shadow="never">
            <div class="tool-title"><el-icon><Plus /></el-icon> 证据附件 (Evidence)</div>
            <div class="attach-list">
              <div
                v-for="(att, index) in attachments"
                :key="index"
                class="attach-item"
                :class="{ selected: att.selected }"
                @click="toggleAttachment(att)"
              >
                <el-checkbox v-model="att.selected" />
                <el-icon v-if="att.icon === 'pdf'" class="att-icon"><Document /></el-icon>
                <el-icon v-else-if="att.icon === 'img'" class="att-icon"><Picture /></el-icon>
                <el-icon v-else class="att-icon"><Folder /></el-icon>
                <span>{{ att.name }}</span>
              </div>
            </div>
          </el-card>

          <el-card class="tool-card buttons" shadow="never">
            <el-button class="helper-btn" @click="openOrderInfoModal">
              <el-icon><InfoFilled /></el-icon> 查看订单基础信息
            </el-button>
            <el-button class="helper-btn hint" @click="openHintModal">
              <el-icon><QuestionFilled /></el-icon> 查看撰写提示
            </el-button>
          </el-card>

          <el-button type="danger" size="large" class="send-btn" @click="sendClaim">
            <el-icon><Promotion /></el-icon> 发送索赔函
          </el-button>
        </div>
      </div>
    </div>

    <!-- 沟通事项弹窗 -->
    <el-dialog v-model="actionModalVisible" title="选择沟通事项" width="500px">
      <div class="action-grid">
        <div class="action-btn" @click="showActionAlert('当前订单无需催货。')">
          <span class="icon"><el-icon :size="24"><Van /></el-icon></span>
          <span class="label">催促发货</span>
        </div>
        <div class="action-btn highlight" @click="startClaimProcess">
          <span class="icon"><el-icon :size="24"><WarningFilled /></el-icon></span>
          <span class="label">发起索赔</span>
        </div>
        <div class="action-btn" @click="showActionAlert('该订单暂未付款。')">
          <span class="icon">$</span>
          <span class="label">申请退款</span>
        </div>
        <div class="action-btn" @click="showActionAlert('未到货不可发起退货。')">
          <span class="icon"><el-icon :size="24"><Box /></el-icon></span>
          <span class="label">退货申请</span>
        </div>
      </div>
    </el-dialog>

    <!-- 订单信息弹窗 -->
    <el-dialog v-model="orderInfoModalVisible" title="订单档案摘要" width="400px">
      <div class="order-meta-grid">
        <div class="meta-item">
          <label>供应商</label>
          <span>{{ currentOrder?.supplier }}</span>
        </div>
        <div class="meta-item">
          <label>物料</label>
          <span>{{ currentOrder?.item }}</span>
        </div>
        <div class="meta-item">
          <label>违约原因</label>
          <span>{{ currentOrder?.reason }}</span>
        </div>
        <div class="meta-item amount-highlight">
          <label>订单总金额 (即索赔金额)</label>
          <span class="amount-value">{{ currentOrder?.amt }}</span>
        </div>
      </div>
    </el-dialog>

    <!-- 提示弹窗 -->
    <el-dialog v-model="hintModalVisible" title="专家提示" width="450px">
      <div class="hint-content">
        <p><strong>1. 依据：</strong>请选择【第8.3条 (质量责任)】条款。</p>
        <p><strong>2. 事实：</strong>请简述违约原因（如农残超标、包装破损等）及后果（拒收）。</p>
        <p><strong>3. 金额：</strong>点击"查看订单基础信息"获取准确货值。</p>
        <p><strong>4. 附件：</strong>仅选择质检报告和现场照片，勿选无关文件。</p>
      </div>
    </el-dialog>

    <!-- 结果弹窗 -->
    <el-dialog v-model="resultModalVisible" :show-close="false" :close-on-click-modal="false" width="600px">
      <div class="result-content">
        <div class="screenshot-hint">请截图保存作为实训成果</div>
        <div class="result-icon"><el-icon :size="48" color="#52c41a"><CircleCheckFilled /></el-icon></div>
        <div class="result-title">索赔函发送成功</div>
        <div class="result-info">您的索赔申请已提交至供应商及法务部。<br>系统已完成证据链归档。</div>

        <div class="result-ticket">
          <div class="stamp">业务办理<br>已完成</div>
          <div><strong>业务单号：</strong>CLM-{{ systemStore.systemYear }}0122-{{ currentOrder?.id?.split('-')[2] }}</div>
          <div><strong>关联订单：</strong>{{ currentOrder?.id }}</div>
          <div><strong>索赔金额：</strong>{{ currentOrder?.amt }}</div>
          <div><strong>处理时间：</strong>{{ systemStore.systemYear }}-01-22 14:45:22</div>
          <div><strong>操作人员：</strong>采购专员 (2023001)</div>
        </div>

        <el-button type="success" @click="finishAndReturn">完成并返回</el-button>
      </div>
    </el-dialog>

    <!-- 上帝模式弹窗 -->
    <el-dialog v-model="godModeVisible" title="上帝模式 - 索赔答案速查" width="900px">
      <el-table :data="errorOrders" stripe>
        <el-table-column prop="id" label="订单编号" width="130" />
        <el-table-column prop="supplier" label="供应商" width="120" />
        <el-table-column prop="item" label="物料" width="100" />
        <el-table-column prop="amt" label="索赔金额" width="110" />
        <el-table-column prop="reason" label="违约原因" width="140" />
        <el-table-column label="必填关键词" min-width="160">
          <template #default="{ row }">
            <el-tag v-for="kw in row.keywords" :key="kw" size="small" style="margin: 2px;">{{ kw }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="正确附件">
          <template #default>
            质检报告 + 现场照片
          </template>
        </el-table-column>
      </el-table>
      <div style="margin-top: 15px; padding: 10px; background: #fffbe6; border-radius: 4px; font-size: 13px;">
        <strong>通用规则：</strong>
        1. 依据必须选「第8.3条」
        2. 事实必须包含关键词
        3. 金额必须精确匹配
        4. 附件只选质检报告+照片（不选会议纪要和促销海报）
      </div>
      <template #footer>
        <el-button @click="godModeVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  ArrowLeft, WarningFilled, ChatDotRound, Plus, InfoFilled, QuestionFilled,
  Promotion, Van, Box, CircleCheckFilled, Document, Picture, Folder
} from '@element-plus/icons-vue'
import { useSystemStore } from '@/stores/system'

const systemStore = useSystemStore()
const year = computed(() => systemStore.systemYear)

// 订单数据
const orders = computed(() => [
  // 异常订单 (5条)
  { id: `PO-${year.value}-0125`, supplier: '阳光生态农场', item: '有机生菜', date: `${year.value}-01-21`, amt: '52,500.00', status: 'err', desc: '异常/拒收', reason: '冷链设备故障', keywords: ['冷链', '制冷', '故障', '坏'] },
  { id: `PO-${year.value}-0145`, supplier: '丰收果园', item: '红富士苹果', date: `${year.value}-01-17`, amt: '36,000.00', status: 'err', desc: '农残超标', reason: '检测出禁用农药', keywords: ['农残', '农药', '超标', '毒'] },
  { id: `PO-${year.value}-0135`, supplier: '快乐牧场', item: '鲜鸡蛋', date: `${year.value}-01-20`, amt: '12,000.00', status: 'warn', desc: '部分破损', reason: '运输颠簸导致破损', keywords: ['破损', '碎', '颠簸'] },
  { id: `PO-${year.value}-0138`, supplier: '肉联厂', item: '冷鲜猪肉', date: `${year.value}-01-19`, amt: '88,000.00', status: 'warn', desc: '温控缺失', reason: '温控记录仪丢失', keywords: ['温控', '温度', '记录'] },
  { id: `PO-${year.value}-0142`, supplier: '金谷粮油', item: '五常大米', date: `${year.value}-01-18`, amt: '45,000.00', status: 'warn', desc: '水湿', reason: '车厢漏雨导致水湿', keywords: ['水', '雨', '湿'] },
  // 正常订单 (13条)
  { id: `PO-${year.value}-0126`, supplier: '绿野农业', item: '有机西兰花', date: `${year.value}-01-21`, amt: '24,000.00', status: 'ing', desc: '运输中' },
  { id: `PO-${year.value}-0127`, supplier: '山野土特产', item: '干香菇', date: `${year.value}-01-20`, amt: '18,500.00', status: 'done', desc: '已完成' },
  { id: `PO-${year.value}-0128`, supplier: '优质农产品', item: '有机胡萝卜', date: `${year.value}-01-20`, amt: '9,800.00', status: 'done', desc: '已完成' },
  { id: `PO-${year.value}-0129`, supplier: '四季蔬菜', item: '紫甘蓝', date: `${year.value}-01-19`, amt: '15,200.00', status: 'done', desc: '已完成' },
  { id: `PO-${year.value}-0130`, supplier: '草原乳业', item: '鲜牛奶', date: `${year.value}-01-19`, amt: '65,000.00', status: 'ing', desc: '运输中' },
  { id: `PO-${year.value}-0131`, supplier: '深海渔场', item: '冷冻对虾', date: `${year.value}-01-18`, amt: '120,000.00', status: 'done', desc: '已完成' },
  { id: `PO-${year.value}-0132`, supplier: '调味品总厂', item: '酱油/醋', date: `${year.value}-01-18`, amt: '8,500.00', status: 'done', desc: '已完成' },
  { id: `PO-${year.value}-0133`, supplier: '面粉厂', item: '高筋面粉', date: `${year.value}-01-17`, amt: '22,000.00', status: 'done', desc: '已完成' },
  { id: `PO-${year.value}-0134`, supplier: '食用油公司', item: '花生油', date: `${year.value}-01-17`, amt: '56,000.00', status: 'done', desc: '已完成' },
  { id: `PO-${year.value}-0136`, supplier: '豆制品厂', item: '老豆腐', date: `${year.value}-01-16`, amt: '4,500.00', status: 'done', desc: '已完成' },
  { id: `PO-${year.value}-0137`, supplier: '冻品批发', item: '冷冻鸡翅', date: `${year.value}-01-16`, amt: '32,000.00', status: 'done', desc: '已完成' },
  { id: `PO-${year.value}-0139`, supplier: '干货行', item: '黑木耳', date: `${year.value}-01-15`, amt: '11,000.00', status: 'done', desc: '已完成' },
  { id: `PO-${year.value}-0140`, supplier: '水果基地', item: '巨峰葡萄', date: `${year.value}-01-15`, amt: '48,000.00', status: 'done', desc: '已完成' }
])

// 状态
const currentView = ref('list')
const currentOrder = ref(null)
const actionModalVisible = ref(false)
const orderInfoModalVisible = ref(false)
const hintModalVisible = ref(false)
const resultModalVisible = ref(false)
const godModeVisible = ref(false)

// 表单数据
const formData = ref({
  clause: '',
  fact: '',
  amount: ''
})

// 附件
const attachments = ref([])

// 计算属性
const errorCount = computed(() => orders.value.filter(o => o.status === 'err' || o.status === 'warn').length)
const errorOrders = computed(() => orders.value.filter(o => o.status === 'err' || o.status === 'warn'))
const isErrorOrder = computed(() => currentOrder.value && (currentOrder.value.status === 'err' || currentOrder.value.status === 'warn'))

// 方法
function showOrderDetails(row) {
  currentOrder.value = row
  currentView.value = 'detail'
}

function backToList() {
  currentView.value = 'list'
  currentOrder.value = null
}

function backToDetail() {
  currentView.value = 'detail'
}

function openActionModal() {
  actionModalVisible.value = true
}

function showActionAlert(msg) {
  ElMessage.info(msg)
  actionModalVisible.value = false
}

function startClaimProcess() {
  actionModalVisible.value = false
  // 初始化附件
  attachments.value = [
    { id: 'report', name: `${currentOrder.value.id}_质检报告.pdf`, icon: 'pdf', selected: false, isValid: true },
    { id: 'photo', name: `${currentOrder.value.item}_现场照片.zip`, icon: 'img', selected: false, isValid: true },
    { id: 'meeting', name: '上月采购会议纪要.docx', icon: 'doc', selected: false, isValid: false },
    { id: 'promo', name: '供应商五一促销海报.jpg', icon: 'img', selected: false, isValid: false }
  ]
  // 清空表单
  formData.value = { clause: '', fact: '', amount: '' }
  currentView.value = 'editor'
}

function toggleAttachment(att) {
  att.selected = !att.selected
}

function openOrderInfoModal() {
  orderInfoModalVisible.value = true
}

function openHintModal() {
  hintModalVisible.value = true
}

function cleanAmount(str) {
  if (!str) return 0
  return parseFloat(str.toString().replace(/[^\d.]/g, ''))
}

function sendClaim() {
  const { clause, fact, amount } = formData.value
  const order = currentOrder.value

  // 校验条款
  if (clause !== '8.3') {
    ElMessage.warning('[!] 索赔依据有误！请选择质量责任条款(8.3)。')
    return
  }

  // 校验事实（关键词匹配）
  const hasKeyword = order.keywords.some(k => fact.includes(k))
  if (fact.length < 2 || !hasKeyword) {
    ElMessage.warning(`[!] 事实陈述不完整！请包含关键词：${order.keywords.join('/')}`)
    return
  }

  // 校验金额
  const valInput = cleanAmount(amount)
  const valTarget = cleanAmount(order.amt)
  if (Math.abs(valInput - valTarget) > 0.1) {
    ElMessage.warning('[!] 索赔金额不匹配！请点击右侧"查看订单基础信息"获取。')
    return
  }

  // 校验附件
  const selectedIds = attachments.value.filter(a => a.selected).map(a => a.id)
  if (!selectedIds.includes('report') || !selectedIds.includes('photo')) {
    ElMessage.warning('[!] 证据缺失！必须勾选质检报告和照片。')
    return
  }
  if (selectedIds.includes('meeting') || selectedIds.includes('promo')) {
    ElMessage.warning('[!] 附件冗余！包含无关文件。')
    return
  }

  // 成功
  resultModalVisible.value = true
}

function finishAndReturn() {
  resultModalVisible.value = false
  backToList()
}

// 上帝模式快捷键
function handleKeydown(e) {
  if (e.ctrlKey && e.shiftKey && e.key === 'G') {
    e.preventDefault()
    godModeVisible.value = true
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.claim-container {
  padding: 20px;
  height: 100%;
  overflow-y: auto;
}

/* 列表视图 */
.list-view .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header .title {
  font-weight: 600;
  font-size: 16px;
}

.card-header .stats {
  font-size: 13px;
  color: #666;
}

.card-header .error {
  color: #f5222d;
  font-weight: 600;
}

.list-view :deep(.el-table__row) {
  cursor: pointer;
}

/* 详情视图 */
.detail-view {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.detail-header {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.detail-header .archive-no {
  color: #999;
  font-size: 12px;
  margin-left: auto;
}

.detail-header .title {
  font-weight: 600;
  font-size: 16px;
  margin-left: 15px;
}

.detail-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  flex: 1;
  overflow: hidden;
}

.info-box, .contract-box {
  overflow-y: auto;
}

.box-title {
  font-weight: 600;
  border-left: 4px solid #1890ff;
  padding-left: 10px;
  margin-bottom: 20px;
  font-size: 15px;
}

.kv-group {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  font-size: 13px;
  margin-bottom: 20px;
}

.kv-item label {
  color: #888;
  display: block;
  margin-bottom: 4px;
}

.kv-item span {
  color: #333;
  font-weight: 500;
}

.kv-item .amount {
  font-weight: 600;
}

.error-box {
  margin-top: 30px;
}

.error-title {
  border-left-color: #f5222d !important;
}

.error-content {
  background: #fff1f0;
  padding: 15px;
  border-radius: 4px;
  font-size: 13px;
  color: #cf1322;
  line-height: 1.8;
}

.contract-ref {
  background: #f9f9f9;
  padding: 15px;
  border-radius: 4px;
  border: 1px dashed #ccc;
  font-size: 12px;
  color: #555;
  line-height: 1.6;
}

.contract-ref p {
  margin: 8px 0;
}

.contract-box {
  display: flex;
  flex-direction: column;
}

.communicate-btn {
  width: 100%;
  margin-top: auto;
}

/* 编辑器视图 */
.editor-view {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.editor-layout {
  display: flex;
  gap: 20px;
  flex: 1;
  overflow: hidden;
}

.paper-container {
  flex: 1;
  background: #525659;
  padding: 30px;
  overflow-y: auto;
  display: flex;
  justify-content: center;
  border-radius: 4px;
}

.paper {
  background: white;
  width: 700px;
  min-height: 900px;
  padding: 60px;
  box-sizing: border-box;
  font-family: 'SimSun', serif;
  font-size: 16px;
  line-height: 1.8;
  color: #333;
  box-shadow: 0 5px 15px rgba(0,0,0,0.3);
}

.doc-title {
  text-align: center;
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 40px;
  text-decoration: underline;
  font-family: 'SimHei', sans-serif;
}

.doc-label {
  font-weight: 600;
  font-family: 'SimHei', sans-serif;
  margin-top: 20px;
  display: block;
}

.inline-select {
  width: 200px;
}

.inline-select :deep(.el-input__wrapper) {
  border: none;
  border-bottom: 1px solid #333;
  border-radius: 0;
  box-shadow: none;
  background: transparent;
}

.inline-input {
  width: 100%;
}

.inline-input.money {
  width: 150px;
  text-align: center;
}

.inline-input :deep(.el-input__wrapper) {
  border: none;
  border-bottom: 1px solid #333;
  border-radius: 0;
  box-shadow: none;
  background: transparent;
}

.inline-input :deep(.el-input__inner) {
  color: #1890ff;
  font-weight: 600;
}

.signature {
  margin-top: 60px;
  text-align: right;
}

/* 工具栏 */
.sidebar-tools {
  width: 280px;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.tool-card {
  padding: 15px;
}

.tool-title {
  font-weight: 600;
  margin-bottom: 10px;
  font-size: 14px;
}

.attach-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.attach-item {
  font-size: 12px;
  padding: 10px;
  border: 1px solid #eee;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: 0.2s;
}

.attach-item:hover {
  background: #f0f7ff;
  border-color: #1890ff;
}

.attach-item.selected {
  background: #e6f7ff;
  border-color: #1890ff;
  color: #1890ff;
  font-weight: 600;
}

.tool-card.buttons {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.helper-btn {
  width: 100%;
  justify-content: flex-start;
}

.helper-btn.hint {
  color: #fa8c16;
  border-color: #ffe58f;
}

.send-btn {
  width: 100%;
  margin-top: auto;
}

/* 弹窗 */
.action-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.action-btn {
  padding: 25px;
  border: 1px solid #eee;
  border-radius: 6px;
  text-align: center;
  cursor: pointer;
  transition: 0.2s;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.action-btn:hover {
  border-color: #1890ff;
  background: #f0f7ff;
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.action-btn.highlight {
  border-color: #f5222d;
  background: #fff1f0;
}

.action-btn .icon {
  font-size: 24px;
  font-weight: 600;
}

.action-btn .label {
  font-weight: 600;
}

.order-meta-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  font-size: 13px;
}

.meta-item label {
  color: #888;
  font-weight: 600;
  display: block;
  margin-bottom: 3px;
}

.meta-item.amount-highlight {
  grid-column: span 2;
  background: #fffbe6;
  padding: 15px;
  border-radius: 4px;
}

.amount-value {
  font-size: 18px;
  color: #f5222d;
  font-weight: 600;
}

.hint-content {
  line-height: 1.8;
  color: #555;
  font-size: 13px;
}

.hint-content p {
  margin: 10px 0;
}

/* 结果弹窗 */
.result-content {
  text-align: center;
  padding: 20px;
  position: relative;
}

.screenshot-hint {
  position: absolute;
  top: 0;
  right: 0;
  background: #fffbe6;
  color: #fa8c16;
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 4px;
  border: 1px solid #ffe58f;
}

.result-icon {
  font-size: 48px;
  color: #52c41a;
  font-weight: 600;
  margin-bottom: 15px;
}

.result-title {
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 10px;
}

.result-info {
  font-size: 14px;
  color: #666;
  margin-bottom: 25px;
  line-height: 1.6;
}

.result-ticket {
  background: #f9f9f9;
  border: 1px dashed #ccc;
  padding: 20px;
  text-align: left;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  margin-bottom: 25px;
  position: relative;
  line-height: 1.8;
}

.stamp {
  position: absolute;
  right: 20px;
  bottom: 20px;
  width: 80px;
  height: 80px;
  border: 3px solid #f5222d;
  border-radius: 50%;
  color: #f5222d;
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  transform: rotate(-15deg);
  opacity: 0.6;
}
</style>
