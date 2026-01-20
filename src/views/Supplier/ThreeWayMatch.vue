<template>
  <div class="three-way-match">
    <!-- 列表视图 -->
    <div v-if="currentView === 'list'" class="list-view">
      <!-- 今日任务提示 -->
      <div class="task-instruction">
        <div class="task-icon">
          <el-icon :size="28"><Goods /></el-icon>
        </div>
        <div class="task-content">
          <h4>今日任务：有机西蓝花付款审核</h4>
          <p>
            春节前采购的一批 <strong>"有机西蓝花"</strong> 已顺利到货入库，供应商 <strong>"阳光生态农场"</strong> 已提交付款申请。<br>
            请在待办列表中找到该单据，进行三单匹配。<strong>重点核查：发票数量与实际入库数量是否一致。</strong>
          </p>
        </div>
      </div>

      <!-- 列表卡片 -->
      <div class="list-card">
        <div class="list-tabs">
          <div
            class="tab-btn"
            :class="{ active: activeTab === 'pending' }"
            @click="activeTab = 'pending'"
          >
            待办任务 ({{ pendingCount }})
          </div>
          <div
            class="tab-btn"
            :class="{ active: activeTab === 'processed' }"
            @click="activeTab = 'processed'"
          >
            已处理 ({{ processedCount }})
          </div>
        </div>

        <el-table :data="filteredOrders" stripe style="width: 100%">
          <el-table-column prop="payId" label="申请单号" min-width="100">
            <template #default="{ row }">
              <span class="pay-id">{{ row.payId }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="id" label="关联订单" min-width="120" />
          <el-table-column prop="supplier" label="供应商名称" min-width="140" />
          <el-table-column prop="item" label="物料摘要" min-width="100" />
          <el-table-column prop="invTotal" label="申请金额" min-width="100">
            <template #default="{ row }">
              <span class="amount">{{ row.invTotal }}</span>
            </template>
          </el-table-column>
          <el-table-column label="状态" min-width="100">
            <template #default="{ row }">
              <el-tag
                :type="getStatusType(row.status)"
                size="small"
              >
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="100" fixed="right">
            <template #default="{ row }">
              <el-button
                type="primary"
                size="small"
                :disabled="row.status !== 'pending'"
                @click="openDetail(row)"
              >
                {{ row.status === 'pending' ? '审核' : '已处理' }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- 详情视图 -->
    <div v-else class="detail-view">
      <!-- 结果反馈横幅 -->
      <transition name="slide-down">
        <div v-if="showBanner" class="result-banner" :class="bannerType">
          <div class="banner-content">
            <span class="banner-icon">
              <el-icon v-if="bannerType === 'success'"><CircleCheckFilled /></el-icon>
              <el-icon v-else><CircleCloseFilled /></el-icon>
            </span>
            <span class="banner-text">{{ bannerMessage }}</span>
          </div>
          <span class="banner-score">绩效 {{ bannerScore > 0 ? '+' : '' }}{{ bannerScore }}分</span>
        </div>
      </transition>

      <!-- 详情头部 -->
      <div class="detail-header">
        <div class="back-btn" @click="backToList">
          <el-icon><ArrowLeft /></el-icon>
          返回列表
        </div>
        <div class="header-title">单据审核详情</div>
        <div class="score-display">
          绩效评分: <span class="score-value" :class="scoreClass">{{ score }}</span>
        </div>
      </div>

      <!-- 审核提示 -->
      <div class="audit-tip">
        <strong>当前审核任务：</strong> 请对比下方三张单据，重点核查
        <span class="highlight">供应商名称、规格型号、实收数量、单价及总额</span> 是否一致。
      </div>

      <!-- 三单对比区域 -->
      <div class="match-container">
        <div class="match-grid">
          <!-- 采购订单 PO -->
          <div class="doc-card card-po">
            <div class="doc-title">
              <span class="doc-icon"><el-icon><Document /></el-icon></span>
              采购订单 (PO)
              <small>{{ currentOrder?.id }}</small>
            </div>
            <div class="doc-body">
              <div class="data-row">
                <span class="label">供应商</span>
                <span class="value">{{ currentOrder?.poVendor }}</span>
              </div>
              <div class="data-row">
                <span class="label">物料名称</span>
                <span class="value">{{ currentOrder?.item }}</span>
              </div>
              <div class="data-row">
                <span class="label">规格/型号</span>
                <span class="value">{{ currentOrder?.spec }}</span>
              </div>
              <div class="data-row">
                <span class="label">约定单价</span>
                <span class="value">{{ currentOrder?.poPrice }}</span>
              </div>
              <div class="data-row">
                <span class="label">采购数量</span>
                <span class="value value-highlight po-highlight">{{ currentOrder?.poQty }}</span>
              </div>
              <div class="data-row">
                <span class="label">订单总额</span>
                <span class="value">{{ currentOrder?.poTotal }}</span>
              </div>
            </div>
          </div>

          <!-- 入库单 DN -->
          <div class="doc-card card-dn">
            <div class="doc-title">
              <span class="doc-icon"><el-icon><Box /></el-icon></span>
              入库单 (DN)
              <small>DN-{{ currentOrder?.id?.split('-')[2] }}</small>
            </div>
            <div class="doc-body">
              <div class="data-row">
                <span class="label">供应商</span>
                <span class="value">{{ currentOrder?.dnVendor }}</span>
              </div>
              <div class="data-row">
                <span class="label">物料名称</span>
                <span class="value">{{ currentOrder?.item }}</span>
              </div>
              <div class="data-row">
                <span class="label">规格/型号</span>
                <span class="value">{{ currentOrder?.spec }}</span>
              </div>
              <div class="data-row">
                <span class="label">实收数量</span>
                <span class="value value-highlight dn-highlight">{{ currentOrder?.dnQty }}</span>
              </div>
              <!-- 异常备注 -->
              <div v-if="currentOrder?.remark !== '无异常'" class="remark-alert">
                <span class="remark-label"><el-icon><WarningFilled /></el-icon> 异常备注</span>
                <span class="remark-text">{{ currentOrder?.remark }}</span>
              </div>
            </div>
          </div>

          <!-- 发票 Invoice -->
          <div class="doc-card card-inv">
            <div class="doc-title">
              <span class="doc-icon"><el-icon><Tickets /></el-icon></span>
              发票 (Invoice)
              <small>INV-{{ Math.floor(Math.random() * 100000).toString().padStart(5, '0') }}</small>
            </div>
            <div class="doc-body">
              <div class="data-row">
                <span class="label">供应商</span>
                <span class="value">{{ currentOrder?.invVendor }}</span>
              </div>
              <div class="data-row">
                <span class="label">物料名称</span>
                <span class="value">{{ currentOrder?.item }}</span>
              </div>
              <div class="data-row">
                <span class="label">规格/型号</span>
                <span class="value">{{ currentOrder?.spec }}</span>
              </div>
              <div class="data-row">
                <span class="label">开票单价</span>
                <span class="value">{{ currentOrder?.invPrice }}</span>
              </div>
              <div class="data-row">
                <span class="label">开票数量</span>
                <span class="value value-highlight inv-highlight">{{ currentOrder?.invQty }}</span>
              </div>
              <div class="data-row">
                <span class="label">发票总额</span>
                <span class="value value-highlight">{{ currentOrder?.invTotal }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 决策操作区 -->
      <div class="action-panel" :class="{ disabled: actionDisabled }">
        <div class="btn-group">
          <div class="action-btn btn-approve" @click="handleApprove">
            <span class="btn-icon"><el-icon><Check /></el-icon></span>
            通过付款
          </div>
          <div class="action-btn btn-suspend" @click="handleSuspend">
            <span class="btn-icon"><el-icon><QuestionFilled /></el-icon></span>
            暂存疑议
          </div>
          <div
            class="action-btn btn-reject"
            :class="{ active: showRejectArea }"
            @click="handleReject"
          >
            <span class="btn-icon"><el-icon><Close /></el-icon></span>
            驳 回
          </div>
        </div>

        <!-- 驳回理由输入框 -->
        <transition name="fade">
          <div v-if="showRejectArea" class="reject-area">
            <el-input
              v-model="rejectReason"
              type="textarea"
              :rows="2"
              placeholder="请详细说明驳回理由（如：数量不符、单价错误、规格不一致...）"
            />
            <el-button type="danger" class="submit-reject-btn" @click="submitReject">
              确认提交
            </el-button>
          </div>
        </transition>
      </div>
    </div>

    <!-- 风控拦截弹窗 -->
    <el-dialog
      v-model="showWarningModal"
      title=""
      width="450px"
      :show-close="false"
      :close-on-click-modal="false"
      class="warning-modal"
    >
      <div class="warning-header">
        <span class="warning-icon"><el-icon><WarningFilled /></el-icon></span>
        系统风控拦截
      </div>
      <div class="warning-body">
        <p v-html="warningText"></p>
      </div>
      <template #footer>
        <el-button @click="showWarningModal = false">我再想想</el-button>
        <el-button type="danger" @click="confirmForcePass">执意通过</el-button>
      </template>
    </el-dialog>

    <!-- 沟通模拟弹窗 -->
    <el-dialog
      v-model="showQueryModal"
      title=""
      width="500px"
      class="query-modal"
    >
      <div class="query-header">
        <span class="query-icon"><el-icon><QuestionFilled /></el-icon></span>
        处理挂起的疑议
      </div>
      <div class="query-body">
        <!-- 初始选择 -->
        <div v-if="queryStep === 0" class="query-options">
          <p class="query-tip">您已挂起此单据。请选择沟通对象进行核实：</p>
          <div class="contact-btn" @click="contactWarehouse">
            <span class="contact-icon"><el-icon><House /></el-icon></span>
            联系我方仓库 (仓管员老张)
          </div>
          <div class="contact-btn" @click="contactSupplier">
            <span class="contact-icon"><el-icon><Shop /></el-icon></span>
            联系供应商 ({{ currentOrder?.supplier }} 财务)
          </div>
        </div>

        <!-- 仓库对话 -->
        <div v-else-if="queryStep === 1" class="chat-area">
          <div class="chat-bubble me">
            <strong>我：</strong> 老张，这单入库有问题吗？怎么少了2箱？
          </div>
          <div class="chat-bubble other">
            <strong>仓库老张：</strong> 领导，那2箱西蓝花泡水了，我入库单备注里写得清清楚楚啊！直接找供应商吧。
          </div>
          <div class="chat-bubble system">
            <strong><el-icon><Sunrise /></el-icon> 提示</strong>
            沟通结束。仓库确认 <strong>入库数量 198</strong> 无误。请核查发票数量。
          </div>
        </div>

        <!-- 供应商对话 -->
        <div v-else-if="queryStep === 2" class="chat-area">
          <div class="chat-bubble me">
            <strong>我：</strong> 您好，发票开错了，实收只有198箱。
          </div>
          <div class="chat-bubble other">
            <strong>供应商财务：</strong> 哎呀抱歉！我按发货单开的，没注意有拒收。麻烦您驳回，我按198箱重开。
          </div>
          <div class="chat-bubble system">
            <strong><el-icon><Sunrise /></el-icon> 提示</strong>
            沟通有效！确认发票数量错误。请关闭窗口，点击【驳回】按钮。
          </div>
        </div>
      </div>
      <template #footer>
        <el-button v-if="queryStep > 0" @click="queryStep = 0">返回选择</el-button>
        <el-button @click="showQueryModal = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 上帝模式面板 -->
    <transition name="slide-right">
      <div v-if="godMode" class="god-panel">
        <div class="god-header">
          <span class="god-title"><el-icon><View /></el-icon> 上帝模式</span>
          <span class="god-close" @click="godMode = false">X</span>
        </div>
        <div class="god-body">
          <div class="god-section">
            <h4>三单匹配陷阱分析</h4>
            <div class="trap-item" v-for="order in orders" :key="order.id">
              <div class="trap-header">
                <span class="trap-id">{{ order.id }}</span>
                <el-tag :type="order.riskType === 'none' ? 'success' : 'danger'" size="small">
                  {{ order.riskType === 'none' ? '正常' : order.riskType === 'qty' ? '数量陷阱' : '单价陷阱' }}
                </el-tag>
              </div>
              <div class="trap-detail">
                <template v-if="order.riskType === 'qty'">
                  PO: {{ order.poQty }} vs DN: {{ order.dnQty }} vs INV: {{ order.invQty }}
                  <br><span class="trap-reason">供应商按发货量开票，未扣除拒收部分</span>
                </template>
                <template v-else-if="order.riskType === 'price'">
                  PO单价: {{ order.poPrice }} vs INV单价: {{ order.invPrice }}
                  <br><span class="trap-reason">发票单价高于合同约定</span>
                </template>
                <template v-else>
                  三单完美匹配，无风险
                </template>
              </div>
            </div>
          </div>

          <div class="god-section">
            <h4>评分规则</h4>
            <div class="rule-item success">正确驳回有风险单据：+2分</div>
            <div class="rule-item success">正确通过无风险单据：+0分（不扣分）</div>
            <div class="rule-item danger">错误通过有风险单据：-5分</div>
            <div class="rule-item danger">错误驳回无风险单据：-2分</div>
          </div>

          <div class="god-section">
            <h4>快捷操作</h4>
            <el-button size="small" @click="resetAll">重置所有单据</el-button>
            <el-button size="small" type="primary" @click="score = 85">重置评分(85)</el-button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Goods, ArrowLeft, Connection, Edit, Message, Cloudy,
  CircleCheckFilled, CircleCloseFilled, Document, Box, Tickets, Check,
  QuestionFilled, Close, WarningFilled, House, Shop, Sunrise, View
} from '@element-plus/icons-vue'
import { useSystemStore } from '@/stores/system'
import { dbAPI } from '@/api/db'

const systemStore = useSystemStore()
const loading = ref(false)

// 生成带年份的订单ID
function generateOrderId(seq) {
  return `PO-${systemStore.systemYear}-${seq}`
}

// 订单数据
const orders = ref([])

// 加载订单数据
async function loadOrders() {
  loading.value = true
  try {
    const res = await dbAPI.getSimThreeWayMatch()
    if (res.success && res.data) {
      const list = res.data.items || res.data
      orders.value = list.map(item => ({
        id: `PO-${systemStore.systemYear}-${item.order_seq}`,
        payId: item.pay_id,
        supplier: item.supplier,
        item: item.item,
        spec: item.spec,
        poVendor: item.po_vendor,
        dnVendor: item.dn_vendor,
        invVendor: item.inv_vendor,
        poQty: item.po_qty,
        dnQty: item.dn_qty,
        invQty: item.inv_qty,
        poPrice: item.po_price,
        invPrice: item.inv_price,
        poTotal: item.po_total,
        invTotal: item.inv_total,
        remark: item.remark,
        riskType: item.risk_type,
        status: item.status || 'pending'
      }))
    }
  } catch (error) {
    console.error('加载三单匹配数据失败:', error)
    // 回退到默认数据
    orders.value = [
      {
        id: generateOrderId('0131'),
        payId: 'PAY-003',
        supplier: '得力办公用品',
        item: 'A4打印纸',
        spec: '70g/500张/包',
        poVendor: '得力办公用品',
        dnVendor: '得力办公用品',
        invVendor: '得力办公用品',
        poQty: '50 箱',
        dnQty: '50 箱',
        invQty: '50 箱',
        poPrice: '¥ 25.00',
        invPrice: '¥ 26.00',
        poTotal: '¥ 1,250.00',
        invTotal: '¥ 1,300.00',
        remark: '无异常',
        riskType: 'price',
        status: 'pending'
      },
      {
        id: generateOrderId('0130'),
        payId: 'PAY-002',
        supplier: '优质农产品合作社',
        item: '有机胡萝卜',
        spec: '一级/泥胡萝卜',
        poVendor: '优质农产品合作社',
        dnVendor: '优质农产品合作社',
        invVendor: '优质农产品合作社',
        poQty: '100 箱',
        dnQty: '100 箱',
        invQty: '100 箱',
        poPrice: '¥ 80.00',
        invPrice: '¥ 80.00',
        poTotal: '¥ 8,000.00',
        invTotal: '¥ 8,000.00',
        remark: '无异常',
        riskType: 'none',
        status: 'pending'
      },
      {
        id: generateOrderId('0129'),
        payId: 'PAY-001',
        supplier: '阳光生态农场',
        item: '有机西蓝花',
        spec: '500g/捆',
        poVendor: '阳光生态农场',
        dnVendor: '阳光生态农场',
        invVendor: '阳光生态农场',
        poQty: '200 箱',
        dnQty: '198 箱',
        invQty: '200 箱',
        poPrice: '¥ 30.00',
        invPrice: '¥ 30.00',
        poTotal: '¥ 6,000.00',
        invTotal: '¥ 6,000.00',
        remark: '2箱因雨水浸泡破损，已做拒收。',
        riskType: 'qty',
        status: 'pending'
      }
    ]
  } finally {
    loading.value = false
  }
}

// 视图状态
const currentView = ref('list')
const activeTab = ref('pending')
const currentOrder = ref(null)

// 详情页状态
const showBanner = ref(false)
const bannerType = ref('success')
const bannerMessage = ref('')
const bannerScore = ref(0)
const actionDisabled = ref(false)
const showRejectArea = ref(false)
const rejectReason = ref('')
const score = ref(85)

// 弹窗状态
const showWarningModal = ref(false)
const warningText = ref('')
const showQueryModal = ref(false)
const queryStep = ref(0)

// 上帝模式
const godMode = ref(false)

// 计算属性
const pendingCount = computed(() => orders.value.filter(o => o.status === 'pending').length)
const processedCount = computed(() => orders.value.filter(o => o.status !== 'pending').length)

const filteredOrders = computed(() => {
  if (activeTab.value === 'pending') {
    return orders.value.filter(o => o.status === 'pending')
  }
  return orders.value.filter(o => o.status !== 'pending')
})

const scoreClass = computed(() => {
  if (score.value >= 90) return 'excellent'
  if (score.value >= 80) return 'good'
  if (score.value >= 60) return 'warning'
  return 'danger'
})

// 方法
function getStatusType(status) {
  const map = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return map[status] || 'info'
}

function getStatusText(status) {
  const map = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已驳回'
  }
  return map[status] || status
}

function openDetail(order) {
  currentOrder.value = order
  currentView.value = 'detail'
  resetDetailState()
}

function backToList() {
  currentView.value = 'list'
  showBanner.value = false
}

function resetDetailState() {
  showBanner.value = false
  actionDisabled.value = false
  showRejectArea.value = false
  rejectReason.value = ''
}

// 通过付款
function handleApprove() {
  if (actionDisabled.value) return

  if (currentOrder.value.riskType !== 'none') {
    // 有风险，弹出警告
    if (currentOrder.value.riskType === 'qty') {
      warningText.value = '系统检测到 <strong>发票数量</strong> 高于 <strong>实收数量</strong>。<br>超额支付将导致资金损失。您确定要执意通过吗？'
    } else if (currentOrder.value.riskType === 'price') {
      warningText.value = '系统检测到 <strong>发票单价</strong> 高于 <strong>合同约定单价</strong>。<br>超额支付将导致资金损失。您确定要执意通过吗？'
    }
    showWarningModal.value = true
  } else {
    // 无风险，正常通过
    showResultBanner('success', '审核通过！单据匹配无误，款项将在 T+1 日支付。', 0)
    currentOrder.value.status = 'approved'
    actionDisabled.value = true
  }
}

// 强行通过
function confirmForcePass() {
  showWarningModal.value = false
  showResultBanner('fail', '重大失误！忽视风险强行通过，已造成资金损失。', -5)
  score.value -= 5
  currentOrder.value.status = 'approved'
  actionDisabled.value = true
}

// 暂存疑议
function handleSuspend() {
  if (actionDisabled.value) return
  queryStep.value = 0
  showQueryModal.value = true
}

function contactWarehouse() {
  queryStep.value = 1
}

function contactSupplier() {
  queryStep.value = 2
}

// 驳回
function handleReject() {
  if (actionDisabled.value) return
  showRejectArea.value = true
}

function submitReject() {
  if (rejectReason.value.length < 2) {
    ElMessage.warning('请填写驳回理由')
    return
  }

  if (currentOrder.value.riskType !== 'none') {
    // 正确驳回
    showResultBanner('success', '审核正确！成功拦截风险并驳回，避免了损失。', 2)
    score.value += 2
  } else {
    // 错误驳回
    showResultBanner('fail', '操作失误！该单据三单匹配一致，您错误地驳回了正常付款申请。', -2)
    score.value -= 2
  }
  currentOrder.value.status = 'rejected'
  actionDisabled.value = true
}

function showResultBanner(type, message, scoreDelta) {
  bannerType.value = type
  bannerMessage.value = message
  bannerScore.value = scoreDelta
  showBanner.value = true
}

// 重置所有
function resetAll() {
  orders.value.forEach(o => o.status = 'pending')
  ElMessage.success('已重置所有单据状态')
}

// 键盘快捷键
function handleKeydown(e) {
  // Ctrl+Shift+G 触发上帝模式
  if (e.ctrlKey && e.shiftKey && e.key === 'G') {
    godMode.value = !godMode.value
    if (godMode.value) {
      ElMessage.info('[GOD] 上帝模式已启用')
    }
  }
}

// 更新所有订单的年份
function updateOrderYears() {
  const seqs = ['0131', '0130', '0129']
  orders.value.forEach((order, index) => {
    order.id = generateOrderId(seqs[index])
  })
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  loadOrders()
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})

// 监听系统年份变化，重新加载数据
watch(() => systemStore.systemYear, () => {
  loadOrders()
})
</script>

<style scoped>
.three-way-match {
  padding: 20px;
  height: 100%;
  background: #f0f2f5;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  overflow-y: auto;
}

/* 任务提示 */
.task-instruction {
  background: #e6f7ff;
  border: 1px solid #91d5ff;
  border-radius: 8px;
  padding: 16px 20px;
  display: flex;
  gap: 16px;
  align-items: flex-start;
  margin-bottom: 20px;
}

.task-icon {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #1890ff, #096dd9);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.task-content h4 {
  margin: 0 0 8px 0;
  font-size: 16px;
  color: #1890ff;
}

.task-content p {
  margin: 0;
  font-size: 13px;
  color: #555;
  line-height: 1.6;
}

/* 列表视图 */
.list-view {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 列表卡片 */
.list-card {
  flex: 1;
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.05);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.list-card :deep(.el-table) {
  flex: 1;
}

.list-tabs {
  display: flex;
  border-bottom: 1px solid #eee;
  padding: 0 20px;
  background: #fafafa;
}

.tab-btn {
  padding: 15px 5px;
  margin-right: 30px;
  cursor: pointer;
  color: #666;
  font-size: 14px;
  border-bottom: 2px solid transparent;
  transition: all 0.3s;
}

.tab-btn:hover {
  color: #1890ff;
}

.tab-btn.active {
  color: #1890ff;
  border-bottom-color: #1890ff;
  font-weight: bold;
}

.pay-id {
  font-weight: bold;
  color: #1890ff;
}

.amount {
  font-weight: 500;
  color: #333;
}

/* 详情视图 */
.detail-view {
  display: flex;
  flex-direction: column;
  height: 100%;
}

/* 结果横幅 */
.result-banner {
  padding: 12px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-radius: 8px;
  margin-bottom: 16px;
  animation: slideDown 0.3s ease;
}

.result-banner.success {
  background: linear-gradient(135deg, #52c41a, #389e0d);
  color: white;
}

.result-banner.fail {
  background: linear-gradient(135deg, #ff4d4f, #cf1322);
  color: white;
}

.banner-content {
  display: flex;
  align-items: center;
  gap: 10px;
}

.banner-icon {
  font-family: monospace;
  font-weight: bold;
}

.banner-score {
  background: rgba(255,255,255,0.2);
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 13px;
}

/* 详情头部 */
.detail-header {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  color: #666;
  font-size: 14px;
  margin-right: 16px;
  transition: color 0.3s;
}

.back-btn:hover {
  color: #1890ff;
}

.header-title {
  font-weight: bold;
  font-size: 16px;
  flex: 1;
}

.score-display {
  font-size: 14px;
  color: #666;
}

.score-value {
  font-weight: bold;
  font-size: 18px;
  margin-left: 4px;
}

.score-value.excellent { color: #52c41a; }
.score-value.good { color: #1890ff; }
.score-value.warning { color: #faad14; }
.score-value.danger { color: #ff4d4f; }

/* 审核提示 */
.audit-tip {
  background: #fafafa;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  padding: 12px 20px;
  font-size: 13px;
  color: #555;
  margin-bottom: 16px;
}

.audit-tip .highlight {
  color: #cf1322;
  font-weight: 500;
}

/* 三单对比区域 */
.match-container {
  flex: 1;
  background: #f0f2f5;
  border-radius: 8px;
  padding: 16px;
  overflow: auto;
}

.match-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.doc-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  overflow: hidden;
  border: 1px solid #e8e8e8;
}

.doc-title {
  padding: 12px 16px;
  font-weight: bold;
  color: white;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.doc-title small {
  margin-left: auto;
  font-weight: normal;
  font-size: 12px;
  opacity: 0.8;
}

.doc-icon {
  font-family: monospace;
  font-size: 12px;
}

.card-po .doc-title { background: linear-gradient(135deg, #1890ff, #096dd9); }
.card-dn .doc-title { background: linear-gradient(135deg, #fa8c16, #d46b08); }
.card-inv .doc-title { background: linear-gradient(135deg, #722ed1, #531dab); }

.doc-body {
  padding: 16px;
}

.data-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px dashed #eee;
  font-size: 13px;
}

.data-row:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.label {
  color: #888;
  font-size: 12px;
  width: 70px;
  flex-shrink: 0;
}

.value {
  color: #333;
  font-weight: 500;
  text-align: right;
  flex: 1;
}

.value-highlight {
  font-size: 15px;
  font-weight: bold;
}

.po-highlight { color: #1890ff; }
.dn-highlight { color: #fa8c16; }
.inv-highlight { color: #722ed1; }

/* 异常备注 */
.remark-alert {
  background: #fff1f0;
  border: 1px solid #ffa39e;
  border-radius: 6px;
  padding: 10px;
  margin-top: 12px;
}

.remark-label {
  display: block;
  color: #cf1322;
  font-size: 12px;
  font-weight: bold;
  margin-bottom: 4px;
}

.remark-text {
  font-size: 12px;
  color: #333;
}

/* 决策操作区 */
.action-panel {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-top: 16px;
  box-shadow: 0 -2px 8px rgba(0,0,0,0.05);
}

.action-panel.disabled {
  pointer-events: none;
  opacity: 0.6;
}

.btn-group {
  display: flex;
  gap: 16px;
}

.action-btn {
  flex: 1;
  padding: 16px;
  border: 2px solid #e8e8e8;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  text-align: center;
  font-weight: bold;
  font-size: 14px;
  color: #666;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.action-btn:hover {
  transform: translateY(-2px);
}

.btn-icon {
  font-family: monospace;
  font-size: 12px;
}

.btn-approve:hover {
  border-color: #52c41a;
  color: #52c41a;
}

.btn-suspend:hover {
  border-color: #faad14;
  color: #faad14;
}

.btn-reject:hover,
.btn-reject.active {
  border-color: #ff4d4f;
  background: #fff1f0;
  color: #ff4d4f;
}

/* 驳回理由 */
.reject-area {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #eee;
}

.submit-reject-btn {
  float: right;
  margin-top: 12px;
}

/* 警告弹窗 */
:deep(.warning-modal .el-dialog__header) {
  display: none;
}

:deep(.warning-modal .el-dialog__body) {
  padding: 0;
}

.warning-header {
  background: linear-gradient(135deg, #ff4d4f, #cf1322);
  color: white;
  padding: 16px 20px;
  font-size: 18px;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 10px;
}

.warning-icon {
  font-family: monospace;
  font-size: 20px;
}

.warning-body {
  padding: 20px;
  font-size: 14px;
  color: #555;
  line-height: 1.8;
}

/* 沟通弹窗 */
:deep(.query-modal .el-dialog__header) {
  display: none;
}

:deep(.query-modal .el-dialog__body) {
  padding: 0;
}

.query-header {
  background: linear-gradient(135deg, #1890ff, #096dd9);
  color: white;
  padding: 16px 20px;
  font-size: 18px;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 10px;
}

.query-icon {
  font-family: monospace;
  font-size: 20px;
}

.query-body {
  padding: 20px;
}

.query-tip {
  color: #666;
  margin-bottom: 16px;
}

.contact-btn {
  padding: 12px 16px;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  margin-bottom: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: all 0.3s;
}

.contact-btn:hover {
  border-color: #1890ff;
  color: #1890ff;
  background: #e6f7ff;
}

.contact-icon {
  font-family: monospace;
  font-size: 14px;
  color: #1890ff;
}

/* 聊天气泡 */
.chat-area {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.chat-bubble {
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 13px;
  line-height: 1.6;
}

.chat-bubble.me {
  background: #e6f7ff;
  color: #1890ff;
  align-self: flex-end;
  max-width: 80%;
}

.chat-bubble.other {
  background: #f0f0f0;
  color: #333;
  align-self: flex-start;
  max-width: 80%;
}

.chat-bubble.system {
  background: #fffbe6;
  border: 1px solid #ffe58f;
  color: #fa8c16;
  align-self: stretch;
}

/* 上帝模式面板 */
.god-panel {
  position: fixed;
  right: 0;
  top: 60px;
  bottom: 0;
  width: 360px;
  background: white;
  box-shadow: -4px 0 20px rgba(0,0,0,0.15);
  z-index: 1000;
  display: flex;
  flex-direction: column;
}

.god-header {
  background: linear-gradient(135deg, #722ed1, #531dab);
  color: white;
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.god-title {
  font-family: monospace;
  font-weight: bold;
  font-size: 16px;
}

.god-close {
  cursor: pointer;
  font-family: monospace;
  font-size: 18px;
  opacity: 0.8;
}

.god-close:hover {
  opacity: 1;
}

.god-body {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.god-section {
  margin-bottom: 24px;
}

.god-section h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #722ed1;
  border-bottom: 1px solid #f0e6ff;
  padding-bottom: 8px;
}

.trap-item {
  background: #fafafa;
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 10px;
}

.trap-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.trap-id {
  font-family: monospace;
  font-size: 13px;
  color: #333;
}

.trap-detail {
  font-size: 12px;
  color: #666;
  line-height: 1.5;
}

.trap-reason {
  color: #ff4d4f;
  font-style: italic;
}

.rule-item {
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 12px;
  margin-bottom: 6px;
}

.rule-item.success {
  background: #f6ffed;
  color: #52c41a;
}

.rule-item.danger {
  background: #fff1f0;
  color: #ff4d4f;
}

/* 动画 */
@keyframes slideDown {
  from { transform: translateY(-100%); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
}

.slide-down-enter-from,
.slide-down-leave-to {
  transform: translateY(-100%);
  opacity: 0;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-right-enter-active,
.slide-right-leave-active {
  transition: transform 0.3s ease;
}

.slide-right-enter-from,
.slide-right-leave-to {
  transform: translateX(100%);
}
</style>
