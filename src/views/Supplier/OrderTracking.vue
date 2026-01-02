<template>
  <div class="order-tracking">
    <!-- 顶部风险预警 -->
    <div class="scenario-alert">
      <div class="scenario-icon">
        <el-icon :size="32"><Cloudy /></el-icon>
      </div>
      <div class="scenario-content">
        <h4>当前情景：风险预警 ({{ systemStore.systemYear }}-01-22)</h4>
        <p>
          距离 <strong>A级供应商"{{ scenario.supplierName }}"</strong> 的订单（{{ scenario.orderNo }}）最终交货日仅剩
          <strong>{{ scenario.daysLeft }}天</strong>。据了解，因当地<strong>连日特大暴雨</strong>，导致蔬菜采摘困难且部分道路积水，进度慢了半天，存在延期风险。请根据供应商等级和客观不可抗力因素，选择合适的策略进行沟通。
        </p>
      </div>
    </div>

    <div class="workspace">
      <!-- 左侧：事件监控流 -->
      <div class="left-panel">
        <div class="panel-header">
          <span class="header-title">
            <el-icon><Connection /></el-icon>
            实时事件监控流
          </span>
          <span class="live-indicator" :class="{ active: isLive }">Live</span>
        </div>
        <div class="event-stream" ref="eventStreamRef">
          <div
            v-for="(event, index) in eventList"
            :key="index"
            class="event-card"
            :class="'type-' + event.type"
          >
            <time class="event-time">{{ event.time }}{{ event.isNew ? ' (Now)' : '' }}</time>
            <div class="event-source">
              <span class="source-icon">
                <el-icon v-if="event.icon === 'alert'"><WarningFilled /></el-icon>
                <el-icon v-else-if="event.icon === 'warehouse'"><House /></el-icon>
                <el-icon v-else-if="event.icon === 'system'"><Monitor /></el-icon>
                <el-icon v-else-if="event.icon === 'manager'"><Avatar /></el-icon>
                <el-icon v-else-if="event.icon === 'sent'"><Promotion /></el-icon>
                <el-icon v-else><Bell /></el-icon>
              </span>
              {{ event.source }}
            </div>
            <div class="event-body" v-html="event.content"></div>
          </div>
        </div>
      </div>

      <!-- 右侧：操作区 -->
      <div class="right-panel">
        <!-- 策略决策卡片 -->
        <div class="decision-card">
          <div class="card-title">
            <el-icon><Edit /></el-icon>
            策略分析与决策
          </div>

          <div class="supplier-info">
            <div class="info-item">
              <span class="label">供应商档案：</span>
              <span class="value">{{ scenario.supplierName }}</span>
            </div>
            <div class="info-item">
              <span class="label">评级：</span>
              <el-tag type="success" size="small">A级 (核心伙伴)</el-tag>
            </div>
            <div class="info-item">
              <span class="label">历史表现：</span>
              <span class="value">准时率 95%，配合度高</span>
            </div>
          </div>

          <div class="question-text">
            Q: 面对当前的延期风险（客观暴雨+主观缺人），应采取何种沟通策略？
          </div>

          <div class="radio-group">
            <div
              class="radio-item"
              :class="{
                selected: selectedStrategy === 'A',
                disabled: strategyLocked,
                wrong: strategyLocked && selectedStrategy === 'A'
              }"
              @click="selectStrategy('A')"
            >
              <el-radio v-model="selectedStrategy" label="A" :disabled="strategyLocked">
                <strong>A. 按压式（施压型）：</strong>拿出合同条款，严厉警告，要求必须克服困难准时发货，否则索赔。
              </el-radio>
            </div>
            <div
              class="radio-item"
              :class="{
                selected: selectedStrategy === 'B',
                disabled: strategyLocked,
                correct: strategyLocked && selectedStrategy === 'B'
              }"
              @click="selectStrategy('B')"
            >
              <el-radio v-model="selectedStrategy" label="B" :disabled="strategyLocked">
                <strong>B. 助推式（协助型）：</strong>表达对困难的理解，主动询问是否需要协助（如运力/人手），共同确保交付。
              </el-radio>
            </div>
          </div>

          <!-- 决策反馈 -->
          <transition name="fade">
            <div v-if="showFeedback" class="feedback-box" :class="feedbackType">
              <div class="feedback-icon">
                <el-icon v-if="feedbackType === 'success'"><CircleCheckFilled /></el-icon>
                <el-icon v-else><CircleCloseFilled /></el-icon>
              </div>
              <div class="feedback-text">{{ feedbackMessage }}</div>
            </div>
          </transition>
        </div>

        <!-- 邮件编辑器卡片 -->
        <div class="editor-card">
          <div class="card-title">
            <el-icon><Message /></el-icon>
            沟通函件撰写
          </div>

          <div class="meta-info">
            <div class="meta-row">
              <div class="meta-item">
                <span class="label">订单编号：</span>
                <span class="value">{{ scenario.orderNo }}</span>
              </div>
              <div class="meta-item">
                <span class="label">接收方：</span>
                <span class="value">{{ scenario.supplierName }} - 李场长</span>
              </div>
            </div>
            <div class="meta-row full">
              <div class="meta-item">
                <span class="label">邮件主题：</span>
                <span class="value">关于订单 {{ scenario.orderNo }} 交付进度的紧急沟通</span>
              </div>
            </div>
          </div>

          <div class="write-area">
            <label class="write-label">沟通内容：</label>
            <el-input
              v-model="emailContent"
              type="textarea"
              :rows="6"
              placeholder="请根据您的策略决策，在此处撰写正式沟通函。请参考下方的关键要素提示..."
              resize="none"
            />

            <div class="hint-bar">
              <span class="hint-label">撰写要素提示：</span>
              <el-tag v-for="hint in hints" :key="hint" size="small" type="info">{{ hint }}</el-tag>
            </div>
          </div>

          <div class="action-bar">
            <el-button type="primary" @click="submitEmail" :loading="submitting">
              <el-icon><Promotion /></el-icon>
              发送并留痕
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 上帝模式彩蛋 -->
    <div
      class="god-mode-trigger"
      @click="godModeClicks++"
      title="连续点击5次进入上帝模式"
    >
      <el-icon><View /></el-icon>
    </div>

    <!-- 上帝模式弹窗 -->
    <el-dialog
      v-model="showGodMode"
      title="上帝模式 - 教学答案与评分逻辑"
      width="700px"
      class="god-mode-dialog"
    >
      <div class="god-content">
        <el-alert type="warning" :closable="false" style="margin-bottom: 20px;">
          此面板仅供教师查看，展示本模块的标准答案和评分规则。
        </el-alert>

        <el-descriptions title="情景设定" :column="2" border>
          <el-descriptions-item label="供应商">阳光生态农场 (A级)</el-descriptions-item>
          <el-descriptions-item label="订单号">PO-{{ systemStore.systemYear }}-0125</el-descriptions-item>
          <el-descriptions-item label="风险事件">暴雨延期</el-descriptions-item>
          <el-descriptions-item label="距离交货">3天</el-descriptions-item>
        </el-descriptions>

        <el-divider>策略选择标准答案</el-divider>
        <el-table :data="answerData" border size="small">
          <el-table-column prop="option" label="选项" width="80" />
          <el-table-column prop="type" label="类型" width="100" />
          <el-table-column prop="result" label="判定" width="80">
            <template #default="{ row }">
              <el-tag :type="row.correct ? 'success' : 'danger'" size="small">
                {{ row.correct ? '正确' : '错误' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="reason" label="解析" />
        </el-table>

        <el-divider>邮件关键词评分逻辑</el-divider>
        <el-table :data="keywordData" border size="small">
          <el-table-column prop="category" label="类别" width="120" />
          <el-table-column prop="keywords" label="关键词列表" />
        </el-table>
        <p class="god-tip">学生邮件包含以上任意一个关键词即判定为"得体"，否则提示"措辞偏硬"。</p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, watch, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Cloudy, Connection, Edit, Message, Promotion, View,
  CircleCheckFilled, CircleCloseFilled, WarningFilled, House, Monitor, Avatar, Bell
} from '@element-plus/icons-vue'
import { useSystemStore } from '@/stores/system'

const systemStore = useSystemStore()
const year = computed(() => systemStore.systemYear)

// 情景数据
const scenario = computed(() => ({
  supplierName: '阳光生态农场',
  orderNo: `PO-${year.value}-0125`,
  daysLeft: 3,
  riskType: '暴雨延期'
}))

// 初始事件流数据
const initialEvents = computed(() => [
  {
    time: '15:10',
    type: 'alert',
    icon: 'alert',
    source: '气象预警中心',
    content: '<strong>暴雨红色预警：</strong>未来24小时供应地（漳州及周边地区）将持续强降雨，局部特大暴雨，道路积水风险高，预计影响物流运输时效 12-24 小时。'
  },
  {
    time: '15:05',
    type: 'colleague',
    icon: 'warehouse',
    source: '仓库主管-老王',
    content: '小林，刚才阳光农场的李场长私下打电话来，说雨太大了工人没法下地，采摘人手不够，今天下午的装车可能要延误。你赶紧盯一下，别耽误了入库！'
  },
  {
    time: '14:30',
    type: 'system',
    icon: 'system',
    source: '供应商管理系统',
    content: `订单 <strong>PO-${year.value}-0125</strong> 状态更新：<span style="color:#1890ff">生产包装中</span> (进度 60%)。`
  },
  {
    time: '10:00',
    type: 'boss',
    icon: 'manager',
    source: '采购部经理',
    content: '<strong>@小林</strong> 这批有机西蓝花是明天门店"春节生鲜专场"的主打引流品，海报都发出去了，<strong>绝对不能断货！</strong>务必确保明天早上8点前入库上架！'
  }
])

const eventList = ref([...initialEvents.value])
const eventStreamRef = ref(null)
const isLive = ref(true)

// 策略选择
const selectedStrategy = ref('')
const strategyLocked = ref(false)
const showFeedback = ref(false)
const feedbackType = ref('')
const feedbackMessage = ref('')

// 邮件编辑
const emailContent = ref('')
const submitting = ref(false)
const hints = ['1.表达对天气困难的理解', '2.点明我方断货压力', '3.提出协助方案(如调车)', '4.确认下一步动作']

// 关键词库
const keywords = ['协助', '帮忙', '帮您', '一起', '共同', '配合', '理解', '雨', '人手', '运力', '支持', '困难']

// 选择策略
function selectStrategy(option) {
  if (strategyLocked.value) return

  selectedStrategy.value = option
  strategyLocked.value = true
  showFeedback.value = true

  if (option === 'B') {
    feedbackType.value = 'success'
    feedbackMessage.value = '对于 A 级核心伙伴，且面临"特大暴雨"等客观不可抗力时，直接施压会破坏长期关系。采用"助推式"主动提供协助，既能解决问题，又能加深信任。'
  } else {
    feedbackType.value = 'error'
    feedbackMessage.value = '虽然对方有违约风险，但考虑到其为 A 级伙伴且面临天气灾害，强硬施压可能导致对方"破罐破摔"甚至放弃供货。应优先考虑如何帮对方解决问题。'
  }
}

// 发送邮件
function submitEmail() {
  const text = emailContent.value.trim()

  if (text.length < 10) {
    ElMessage.warning('请撰写完整的沟通内容，不能少于10个字')
    return
  }

  submitting.value = true

  // 模拟发送延迟
  setTimeout(() => {
    // 语义分析
    let score = 0
    keywords.forEach(kw => {
      if (text.includes(kw)) score++
    })

    // 获取当前时间
    const now = new Date()
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

    // 添加到事件流
    const newEvent = {
      time: timeStr,
      type: 'me',
      icon: 'sent',
      source: '我方发送沟通函',
      content: `<strong>主题：</strong>关于订单 ${scenario.value.orderNo} 交付进度的紧急沟通<br><strong>内容：</strong>${text}`,
      isNew: true
    }

    eventList.value.unshift(newEvent)

    // 滚动到顶部
    if (eventStreamRef.value) {
      eventStreamRef.value.scrollTop = 0
    }

    // 显示反馈
    if (score >= 1) {
      ElMessage.success('沟通函已成功发送并同步至事件流！内容得体，体现了供应链协作精神。')
    } else {
      ElMessage.warning('沟通函已发送。系统提示：您的措辞似乎缺少"协作/帮助"的意愿，建议在未来沟通中更主动提出解决方案。')
    }

    // 清空输入
    emailContent.value = ''
    submitting.value = false
  }, 500)
}

// 上帝模式
const godModeClicks = ref(0)
const showGodMode = ref(false)

watch(godModeClicks, (val) => {
  if (val >= 5) {
    showGodMode.value = true
    godModeClicks.value = 0
  }
})

// 上帝模式数据
const answerData = [
  { option: 'A', type: '按压式', correct: false, reason: '虽有违约风险，但在不可抗力下对核心伙伴强硬施压，可能导致对方放弃供货，破坏关系。' },
  { option: 'B', type: '助推式', correct: true, reason: '对于A级伙伴且面临客观灾害，应主动提供协助（如解决运力/人手），共同解决问题，加深信任。' }
]

const keywordData = [
  { category: '协作/共赢', keywords: '协助、帮忙、帮您、一起、共同、配合、支持' },
  { category: '同理心', keywords: '理解、困难、雨' },
  { category: '具体方案', keywords: '人手、运力、车' }
]
</script>

<style scoped>
.order-tracking {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 风险预警区 */
.scenario-alert {
  background: linear-gradient(135deg, #fffbe6 0%, #fff7e6 100%);
  border-bottom: 1px solid #ffe58f;
  padding: 16px 24px;
  display: flex;
  align-items: flex-start;
  gap: 16px;
  flex-shrink: 0;
}

.scenario-icon {
  color: #fa8c16;
  flex-shrink: 0;
}

.scenario-content h4 {
  margin: 0 0 8px 0;
  color: #fa8c16;
  font-size: 15px;
}

.scenario-content p {
  margin: 0;
  font-size: 13px;
  color: #666;
  line-height: 1.6;
}

/* 工作区布局 */
.workspace {
  display: flex;
  gap: 20px;
  flex: 1;
  padding: 20px;
  overflow: hidden;
}

/* 左侧事件流 */
.left-panel {
  flex: 0 0 40%;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.panel-header {
  padding: 14px 20px;
  background: #fafafa;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.header-title {
  font-weight: 600;
  font-size: 14px;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
}

.live-indicator {
  font-size: 12px;
  color: #52c41a;
  padding: 2px 8px;
  background: #f6ffed;
  border-radius: 10px;
  font-weight: 500;
}

.live-indicator.active::before {
  content: '';
  display: inline-block;
  width: 6px;
  height: 6px;
  background: #52c41a;
  border-radius: 50%;
  margin-right: 4px;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

.event-stream {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background: #f4f6f8;
}

.event-card {
  background: white;
  padding: 14px 16px;
  border-radius: 6px;
  margin-bottom: 12px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  border-left: 4px solid transparent;
  animation: slideIn 0.4s ease-out;
}

@keyframes slideIn {
  from { transform: translateX(-15px); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}

.event-time {
  font-size: 12px;
  color: #999;
  display: block;
  margin-bottom: 6px;
}

.event-source {
  font-weight: 600;
  font-size: 13px;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.source-icon {
  font-family: monospace;
  font-size: 11px;
}

.event-body {
  font-size: 13px;
  color: #444;
  line-height: 1.6;
}

/* 事件类型样式 */
.type-alert {
  border-left-color: #f5222d;
}
.type-alert .event-source { color: #f5222d; }

.type-boss {
  border-left-color: #fa8c16;
  background: linear-gradient(135deg, #fffbf0 0%, #fff 100%);
}
.type-boss .event-source { color: #fa8c16; }

.type-colleague {
  border-left-color: #1890ff;
}
.type-colleague .event-source { color: #1890ff; }

.type-system {
  border-left-color: #52c41a;
}
.type-system .event-source { color: #52c41a; }

.type-me {
  border-left-color: #722ed1;
  background: linear-gradient(135deg, #f9f0ff 0%, #fff 100%);
  border: 1px solid #d3adf7;
  border-left-width: 4px;
}
.type-me .event-source { color: #722ed1; }

/* 右侧操作区 */
.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
}

.decision-card,
.editor-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.card-title {
  font-weight: 600;
  font-size: 15px;
  color: #333;
  padding-left: 12px;
  border-left: 4px solid #1890ff;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.supplier-info {
  background: #f9f9f9;
  padding: 12px 16px;
  border-radius: 6px;
  margin-bottom: 16px;
  border: 1px dashed #e8e8e8;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.supplier-info .info-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
}

.supplier-info .label {
  color: #666;
}

.supplier-info .value {
  color: #333;
  font-weight: 500;
}

.question-text {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.radio-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.radio-item {
  padding: 12px 14px;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.radio-item:hover:not(.disabled) {
  background: #f0f5ff;
  border-color: #1890ff;
}

.radio-item.selected {
  border-color: #1890ff;
  background: #f0f5ff;
}

.radio-item.disabled {
  cursor: not-allowed;
  opacity: 0.7;
}

.radio-item.correct {
  border-color: #52c41a;
  background: #f6ffed;
}

.radio-item.wrong {
  border-color: #ff4d4f;
  background: #fff1f0;
}

.radio-item :deep(.el-radio__label) {
  font-size: 13px;
  color: #333;
  white-space: normal;
  line-height: 1.5;
}

/* 反馈框 */
.feedback-box {
  margin-top: 14px;
  padding: 14px 16px;
  border-radius: 6px;
  font-size: 13px;
  line-height: 1.6;
}

.feedback-box.success {
  background: #f6ffed;
  border: 1px solid #b7eb8f;
  color: #52c41a;
}

.feedback-box.error {
  background: #fff1f0;
  border: 1px solid #ffa39e;
  color: #f5222d;
}

.feedback-icon {
  font-weight: 600;
  margin-bottom: 6px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 编辑器卡片 */
.editor-card {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.meta-info {
  background: #fafafa;
  padding: 12px 14px;
  border-radius: 6px;
  margin-bottom: 16px;
}

.meta-row {
  display: flex;
  gap: 24px;
  margin-bottom: 8px;
}

.meta-row.full {
  margin-bottom: 0;
}

.meta-item {
  font-size: 13px;
}

.meta-item .label {
  color: #666;
}

.meta-item .value {
  color: #333;
}

.write-area {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.write-label {
  font-size: 13px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.write-area :deep(.el-textarea__inner) {
  font-size: 14px;
  line-height: 1.6;
}

.hint-bar {
  margin-top: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.hint-label {
  font-size: 12px;
  color: #999;
}

.hint-bar :deep(.el-tag) {
  font-size: 12px;
}

.action-bar {
  margin-top: 16px;
  text-align: right;
}

/* 上帝模式触发器 */
.god-mode-trigger {
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 36px;
  height: 36px;
  background: rgba(0, 0, 0, 0.04);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #ccc;
  transition: all 0.2s;
}

.god-mode-trigger:hover {
  background: rgba(0, 0, 0, 0.08);
  color: #999;
}

/* 上帝模式弹窗 */
.god-mode-dialog :deep(.el-dialog__header) {
  background: #f0f0f0;
  margin: 0;
  padding: 16px 20px;
}

.god-content {
  padding: 10px 0;
}

.god-tip {
  font-size: 12px;
  color: #999;
  margin-top: 10px;
}
</style>
