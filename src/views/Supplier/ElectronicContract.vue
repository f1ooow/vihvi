<template>
  <div class="contract-page">
    <!-- 面包屑 -->
    <div v-if="currentView === 'list'" class="breadcrumb">
      供应商管理 / 采购执行 / <span class="current">电子签约</span>
    </div>

    <!-- 列表视图 -->
    <div v-if="currentView === 'list'">
      <el-card class="list-card">
        <!-- Tab切换 -->
        <div class="tabs-header">
          <div
            :class="['tab-item', activeTab === 'pending' ? 'active' : '']"
            @click="activeTab = 'pending'"
          >待办合同 ({{ pendingContracts.length }})</div>
          <div
            :class="['tab-item', activeTab === 'history' ? 'active' : '']"
            @click="activeTab = 'history'"
          >历史归档 ({{ historyContracts.length }})</div>
        </div>

        <!-- 提示栏 -->
        <div class="toolbar">
          <span>请尽快处理标有"待签署"状态的合同文件。</span>
        </div>

        <!-- 待办合同 -->
        <div v-if="activeTab === 'pending'" class="table-wrap">
          <el-table :data="pendingContracts" stripe>
            <el-table-column prop="contractNo" label="合同编号" min-width="140">
              <template #default="{ row }">
                <span style="font-weight: 600; color: #1890ff">{{ row.contractNo }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="合同名称" min-width="180" />
            <el-table-column prop="poNo" label="关联订单" min-width="140" />
            <el-table-column prop="supplier" label="供应商" min-width="150" />
            <el-table-column prop="createTime" label="发起时间" min-width="160" />
            <el-table-column label="状态" min-width="120">
              <template #default>
                <el-tag type="warning">待我签署</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" min-width="100" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" size="small" @click="openSigningRoom(row)">立即签署</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 历史归档 -->
        <div v-if="activeTab === 'history'" class="table-wrap">
          <el-table :data="historyContracts" stripe>
            <el-table-column prop="contractNo" label="合同编号" min-width="140" />
            <el-table-column prop="name" label="合同名称" min-width="180" />
            <el-table-column prop="poNo" label="关联订单" min-width="140">
              <template #default="{ row }">
                {{ row.poNo || '--' }}
              </template>
            </el-table-column>
            <el-table-column prop="supplier" label="供应商" min-width="150" />
            <el-table-column prop="archiveDate" label="归档时间" min-width="120" />
            <el-table-column label="状态" min-width="100">
              <template #default="{ row }">
                <el-tag v-if="row.status === 'done'" type="success">已完成</el-tag>
                <el-tag v-else type="info">已终止</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" min-width="80" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link @click="viewHistoryContract(row)">查看</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-card>
    </div>

    <!-- 签署室视图 -->
    <div v-else-if="currentView === 'signing'" class="signing-view">
      <!-- 顶部导航 -->
      <div class="signing-header">
        <div class="header-title">电子合同签署室</div>
        <div class="process-bar">
          <div :class="['step', stepStatus(1)]">1. 我方签署</div>
          <div :class="['step', stepStatus(2)]">2. 发送对方</div>
          <div :class="['step', stepStatus(3)]">3. 对方签署</div>
          <div :class="['step', stepStatus(4)]">4. 归档确认</div>
        </div>
        <el-button text @click="exitSigning">退出</el-button>
      </div>

      <!-- 合同文档区 -->
      <div class="paper-container">
        <div class="paper-contract">
          <div class="c-title">有机蔬菜采购合同</div>
          <div class="c-meta">
            <span>合同编号：{{ currentContract?.contractNo }}</span>
            <span>签署地：福建·厦门 (电子签)</span>
          </div>

          <div class="c-parties">
            甲方（采购方）：绿鲜源农产品供应链有限公司<br>
            乙方（供应方）：{{ currentContract?.supplier }}
          </div>

          <div class="c-section">一、标的物</div>
          <p class="c-p">依据订单 {{ currentContract?.poNo }}，甲方向乙方采购以下产品：</p>
          <table class="c-table">
            <thead>
              <tr><th>名称</th><th>数量</th><th>单价</th><th>总金额</th></tr>
            </thead>
            <tbody>
              <tr v-for="(item, idx) in contractItems" :key="idx">
                <td>{{ item.name }}</td>
                <td>{{ item.qty }}</td>
                <td>{{ item.price.toFixed(2) }}</td>
                <td>{{ item.total.toFixed(2) }}</td>
              </tr>
              <tr>
                <td colspan="3" style="text-align: right; font-weight: bold">合计 (含税)：</td>
                <td style="font-weight: bold">{{ contractTotal.toFixed(2) }}</td>
              </tr>
            </tbody>
          </table>

          <div class="c-section">二、质量与交付</div>
          <p class="c-p">1. 产品须符合 GB/T 19630 有机标准，随货附带检测报告。</p>
          <p class="c-p">2. 交付时间：{{ systemStore.systemYear }}年09月18日前。交付方式：DDP 甲方指定仓库。</p>
          <p class="c-p">3. 运输要求：全程冷链 (2°C-6°C)。</p>

          <div class="c-section">三、结算与违约</div>
          <p class="c-p">1. 结算方式：月结 60 天。</p>
          <p class="c-p">2. 若逾期交货或质量不符，乙方需承担合同总额 10% 的违约金。</p>

          <div class="c-section">四、附则</div>
          <p class="c-p">本合同经双方电子签名盖章后生效，具有法律效力。</p>

          <!-- 签章区 -->
          <div class="sign-area">
            <div class="sign-col">
              <div class="sign-text">
                甲方：绿鲜源供应链<br>
                代表：李明<br>
                日期：{{ systemStore.systemDateISO }}
              </div>
              <!-- 待盖章触发区 -->
              <div v-if="!buyerSigned" class="stamp-target" @click="openAuthDialog">
                点击验证盖章
              </div>
              <!-- 甲方印章 -->
              <div v-else class="seal seal-buyer">
                <div class="seal-inner">绿鲜源<br>采购专用章</div>
              </div>
            </div>

            <div class="sign-col">
              <div class="sign-text">
                乙方：{{ currentContract?.supplier }}<br>
                代表：李场长<br>
                日期：{{ systemStore.systemDateISO }}
              </div>
              <!-- 等待对方 -->
              <div v-if="buyerSigned && !sellerSigned" class="wait-tip">等待对方签署...</div>
              <!-- 乙方印章 -->
              <div v-if="sellerSigned" class="seal seal-seller">
                <div class="seal-inner">阳光生态<br>合同专用章</div>
              </div>
            </div>
          </div>

          <div class="c-end">- End of Document -</div>
        </div>
      </div>

      <!-- 底部操作栏 -->
      <div class="signing-footer">
        <div class="status-msg">{{ statusMessage }}</div>
        <el-button
          v-if="currentStep >= 4"
          type="success"
          @click="archiveContract"
        >确认归档</el-button>
      </div>
    </div>

    <!-- 历史合同详情视图 -->
    <div v-else-if="currentView === 'history-detail'" class="signing-view">
      <!-- 顶部导航 -->
      <div class="signing-header">
        <div class="header-title">
          <el-icon style="cursor: pointer" @click="backToList"><ArrowLeft /></el-icon>
          合同详情查看
        </div>
        <el-tag :type="historyContract?.status === 'done' ? 'success' : 'info'" size="large">
          {{ historyContract?.status === 'done' ? '已完成' : '已终止' }}
        </el-tag>
        <el-button @click="backToList">返回列表</el-button>
      </div>

      <!-- 合同文档区 -->
      <div class="paper-container">
        <div class="paper-contract">
          <div class="c-title">{{ historyContract?.name }}</div>
          <div class="c-meta">
            <span>合同编号：{{ historyContract?.contractNo }}</span>
            <span>归档日期：{{ historyContract?.archiveDate }}</span>
          </div>

          <div class="c-parties">
            甲方（采购方）：绿鲜源农产品供应链有限公司<br>
            乙方（供应方）：{{ historyContract?.supplier }}
          </div>

          <div class="c-section">一、标的物</div>
          <p class="c-p">依据订单 {{ historyContract?.poNo }}，甲方向乙方采购以下产品：</p>
          <table class="c-table">
            <thead>
              <tr><th>名称</th><th>数量</th><th>单价</th><th>总金额</th></tr>
            </thead>
            <tbody>
              <tr v-for="(item, idx) in historyContract?.items" :key="idx">
                <td>{{ item.name }}</td>
                <td>{{ item.qty }}</td>
                <td>{{ item.price.toFixed(2) }}</td>
                <td>{{ item.total.toFixed(2) }}</td>
              </tr>
              <tr>
                <td colspan="3" style="text-align: right; font-weight: bold">合计 (含税)：</td>
                <td style="font-weight: bold">{{ historyTotal.toFixed(2) }}</td>
              </tr>
            </tbody>
          </table>

          <div class="c-section">二、质量与交付</div>
          <p class="c-p">1. 产品须符合国家相关标准，随货附带检测报告。</p>
          <p class="c-p">2. 交付方式：DDP 甲方指定仓库。</p>

          <div class="c-section">三、结算与违约</div>
          <p class="c-p">1. 结算方式：月结 60 天。</p>
          <p class="c-p">2. 若逾期交货或质量不符，乙方需承担合同总额 10% 的违约金。</p>

          <div class="c-section">四、附则</div>
          <p class="c-p">本合同经双方电子签名盖章后生效，具有法律效力。</p>

          <!-- 签章区 - 已完成 -->
          <div class="sign-area">
            <div class="sign-col">
              <div class="sign-text">
                甲方：绿鲜源供应链<br>
                代表：李明<br>
                日期：{{ historyContract?.archiveDate }}
              </div>
              <div class="seal seal-buyer">
                <div class="seal-inner">绿鲜源<br>采购专用章</div>
              </div>
            </div>

            <div class="sign-col">
              <div class="sign-text">
                乙方：{{ historyContract?.supplier }}<br>
                代表：负责人<br>
                日期：{{ historyContract?.archiveDate }}
              </div>
              <div v-if="historyContract?.status === 'done'" class="seal seal-seller">
                <div class="seal-inner">{{ historyContract?.supplier?.slice(0, 4) }}<br>合同专用章</div>
              </div>
              <div v-else class="terminated-mark">已终止</div>
            </div>
          </div>

          <div class="c-end">- End of Document -</div>
        </div>
      </div>
    </div>

    <!-- 身份验证弹窗 -->
    <el-dialog v-model="authDialogVisible" title="签署意愿认证" width="400px" :close-on-click-modal="false">
      <div class="auth-tip">根据《电子签名法》要求，请验证管理员身份。</div>
      <el-form label-width="80px">
        <el-form-item label="姓名">
          <el-input v-model="authForm.name" placeholder="请输入: 李明" />
        </el-form-item>
        <el-form-item label="工号">
          <el-input v-model="authForm.workId" placeholder="请输入: CG007" />
        </el-form-item>
        <el-form-item label="验证码">
          <div style="display: flex; gap: 10px">
            <el-input v-model="authForm.code" placeholder="输入验证码" style="flex: 1" />
            <el-button :disabled="codeSent" @click="sendCode">
              {{ codeSent ? '已发送' : '获取验证码' }}
            </el-button>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="primary" style="width: 100%" @click="confirmSign">确认验证并签署</el-button>
      </template>
    </el-dialog>

    <!-- 上帝模式弹窗 -->
    <el-dialog v-model="godModeVisible" title="标准答案解析 (God Mode)" width="450px">
      <p><strong>电子签约任务标准操作方案：</strong></p>
      <ul class="god-list">
        <li><b>步骤1：</b> 点击待办合同列表中的 <span class="god-answer">[立即签署]</span></li>
        <li><b>步骤2：</b> 点击红色虚线框 <span class="god-answer">[点击验证盖章]</span></li>
        <li><b>身份验证：</b>
          <ul>
            <li>姓名：<span class="god-answer">李明</span></li>
            <li>工号：<span class="god-answer">CG007</span></li>
            <li>验证码：<span class="god-answer">123456</span> (点击获取后输入)</li>
          </ul>
        </li>
        <li><b>步骤3：</b> 等待4秒供应商自动回签</li>
        <li><b>步骤4：</b> 点击 <span class="god-answer">[确认归档]</span> 完成</li>
      </ul>
      <template #footer>
        <el-button type="warning" style="width: 100%" @click="autoFillGod">
          一键自动填写验证信息
        </el-button>
      </template>
    </el-dialog>

    <!-- 页脚彩蛋触发区 -->
    <div class="footer-trigger" @click="handleFooterClick" title="点击5次开启上帝模式">
      Sys Ver 2.6.0 (Build {{ systemStore.systemYear }}0601) | SmartChain Tech
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import { useSystemStore } from '@/stores/system'

const systemStore = useSystemStore()

// 视图状态
const currentView = ref('list')
const activeTab = ref('pending')

// 生成待办合同数据
function buildPendingContracts() {
  const year = systemStore.systemYear
  return [
    {
      contractNo: `CON-${year}-0098`,
      name: '有机蔬菜采购协议',
      poNo: `PO-${year}-0125`,
      supplier: '阳光生态农场',
      createTime: `${year}-01-22 10:00`,
      items: [
        { name: '有机西兰花', qty: '200 箱', price: 120, total: 24000 },
        { name: '有机小番茄', qty: '500 盒', price: 15, total: 7500 }
      ]
    }
  ]
}

// 待办合同
const pendingContracts = ref(buildPendingContracts())

// 生成历史归档数据
function buildHistoryContracts() {
  const year = systemStore.systemYear
  const prevYear = year - 1
  return [
    {
      contractNo: `CON-${year}-0085`,
      name: '瓦楞纸箱采购框架协议',
      poNo: `PO-${year}-0098`,
      supplier: '厦门宏发包装厂',
      archiveDate: `${year}-01-10`,
      status: 'done',
      items: [
        { name: '瓦楞纸箱(大)', qty: '200 个', price: 18, total: 3600 },
        { name: '瓦楞纸箱(中)', qty: '150 个', price: 12, total: 1800 }
      ]
    },
    {
      contractNo: `CON-${prevYear}-1120`,
      name: '冷链物流服务合同',
      poNo: `SV-${prevYear}-0055`,
      supplier: '顺风冷链物流',
      archiveDate: `${prevYear}-12-01`,
      status: 'done',
      items: [
        { name: '冷链运输服务(市内)', qty: '50 次', price: 800, total: 40000 },
        { name: '冷链运输服务(省内)', qty: '20 次', price: 2000, total: 40000 }
      ]
    },
    {
      contractNo: `CON-${prevYear}-1005`,
      name: '办公用品集采合同',
      poNo: `PO-${prevYear}-0800`,
      supplier: '得力办公用品',
      archiveDate: `${prevYear}-10-10`,
      status: 'done',
      items: [
        { name: 'A4打印纸', qty: '100 箱', price: 120, total: 12000 },
        { name: '签字笔(黑)', qty: '500 支', price: 3, total: 1500 },
        { name: '文件夹', qty: '200 个', price: 8, total: 1600 }
      ]
    },
    {
      contractNo: `CON-${prevYear}-0922`,
      name: '优质果苗购销合同',
      poNo: `PO-${prevYear}-0750`,
      supplier: '绿源种苗培育',
      archiveDate: `${prevYear}-09-25`,
      status: 'done',
      items: [
        { name: '脐橙苗(3年)', qty: '500 株', price: 45, total: 22500 },
        { name: '蜜柚苗(2年)', qty: '300 株', price: 35, total: 10500 }
      ]
    },
    {
      contractNo: `CON-${prevYear}-0810`,
      name: '水产养殖合作协议',
      poNo: `PO-${prevYear}-0680`,
      supplier: '东山水产养殖',
      archiveDate: `${prevYear}-08-15`,
      status: 'terminated',
      items: [
        { name: '鲈鱼(活)', qty: '1000 斤', price: 25, total: 25000 }
      ]
    }
  ]
}

// 历史归档
const historyContracts = ref(buildHistoryContracts())

// 当前签署的合同
const currentContract = ref(null)
const contractItems = computed(() => currentContract.value?.items || [])
const contractTotal = computed(() => contractItems.value.reduce((sum, i) => sum + i.total, 0))

// 历史合同详情
const historyContract = ref(null)
const historyTotal = computed(() => {
  if (!historyContract.value?.items) return 0
  return historyContract.value.items.reduce((sum, i) => sum + i.total, 0)
})

// 查看历史合同
function viewHistoryContract(contract) {
  historyContract.value = contract
  currentView.value = 'history-detail'
}

// 返回列表
function backToList() {
  currentView.value = 'list'
  activeTab.value = 'history'
}

// 签署状态
const currentStep = ref(1)
const buyerSigned = ref(false)
const sellerSigned = ref(false)
const statusMessage = ref('请核对合同内容，点击红色区域进行身份验证并盖章。')

// 步骤状态
function stepStatus(step) {
  if (step < currentStep.value) return 'done'
  if (step === currentStep.value) return 'active'
  return ''
}

// 进入签署室
function openSigningRoom(contract) {
  currentContract.value = contract
  currentStep.value = 1
  buyerSigned.value = false
  sellerSigned.value = false
  statusMessage.value = '请核对合同内容，点击红色区域进行身份验证并盖章。'
  currentView.value = 'signing'
}

// 退出签署室
function exitSigning() {
  currentView.value = 'list'
}

// 身份验证弹窗
const authDialogVisible = ref(false)
const codeSent = ref(false)
const authForm = ref({
  name: '',
  workId: '',
  code: ''
})

function openAuthDialog() {
  authForm.value = { name: '', workId: '', code: '' }
  codeSent.value = false
  authDialogVisible.value = true
}

function sendCode() {
  ElMessageBox.alert('您的签署验证码是：123456', '系统短信', { type: 'info' })
  codeSent.value = true
}

function confirmSign() {
  const { name, workId, code } = authForm.value
  if (name !== '李明' || workId !== 'CG007' || code !== '123456') {
    ElMessage.error('验证失败！请检查：姓名(李明)、工号(CG007)、验证码(123456)')
    return
  }

  // 验证成功
  authDialogVisible.value = false
  buyerSigned.value = true
  currentStep.value = 2
  statusMessage.value = '我方已签署，正在发送给供应商...'

  // 模拟供应商签署 (4秒)
  setTimeout(() => {
    currentStep.value = 3
    sellerSigned.value = true
    currentStep.value = 4
    statusMessage.value = '合同生效！双方已完成签署。'
    ElMessage.success('供应商 [阳光生态农场] 已回传签署文件！')
  }, 4000)
}

// 归档
function archiveContract() {
  // 从待办移到历史
  const idx = pendingContracts.value.findIndex(c => c.contractNo === currentContract.value.contractNo)
  if (idx > -1) {
    pendingContracts.value.splice(idx, 1)
    historyContracts.value.unshift({
      ...currentContract.value,
      archiveDate: systemStore.systemDateISO,
      status: 'done'
    })
  }
  ElMessage.success('合同归档成功！')
  currentView.value = 'list'
  activeTab.value = 'history'
}

// 监听系统年份变化，更新合同数据
watch(() => systemStore.systemYear, () => {
  pendingContracts.value = buildPendingContracts()
  historyContracts.value = buildHistoryContracts()
})

// 上帝模式
const godModeVisible = ref(false)
let clickCount = 0
let clickTimer = null

function handleFooterClick() {
  clickCount++
  clearTimeout(clickTimer)
  clickTimer = setTimeout(() => { clickCount = 0 }, 2000)
  if (clickCount >= 5) {
    godModeVisible.value = true
    clickCount = 0
  }
}

function autoFillGod() {
  if (currentView.value === 'signing' && authDialogVisible.value) {
    authForm.value = { name: '李明', workId: 'CG007', code: '123456' }
    codeSent.value = true
    ElMessage.success('验证信息已自动填充！')
  } else {
    ElMessage.info('请先进入签署室并打开验证弹窗！')
  }
  godModeVisible.value = false
}
</script>

<style scoped>
.contract-page {
  height: 100%;
  position: relative;
  padding-bottom: 60px;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  overflow-y: auto;
}

.breadcrumb {
  font-size: 14px;
  color: #666;
  margin-bottom: 16px;
}

.breadcrumb .current {
  color: #1890ff;
}

/* 列表卡片 */
.list-card {
  height: calc(100vh - 180px);
  display: flex;
  flex-direction: column;
}

.list-card :deep(.el-card__body) {
  padding: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.tabs-header {
  padding: 0 20px;
  border-bottom: 1px solid #eee;
  background: #fafafa;
  display: flex;
  gap: 30px;
}

.tab-item {
  padding: 15px 0;
  cursor: pointer;
  font-size: 14px;
  color: #666;
  border-bottom: 2px solid transparent;
}

.tab-item.active {
  color: #1890ff;
  border-bottom-color: #1890ff;
  font-weight: bold;
}

.toolbar {
  padding: 12px 20px;
  border-bottom: 1px solid #eee;
  font-size: 13px;
  color: #666;
}

.table-wrap {
  padding: 20px;
  flex: 1;
  overflow: auto;
}

/* 签署室视图 */
.signing-view {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 140px);
  margin: -16px -20px;
}

.signing-header {
  background: white;
  border-bottom: 1px solid #ddd;
  padding: 10px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-title {
  font-weight: bold;
  font-size: 14px;
}

.process-bar {
  display: flex;
  gap: 5px;
}

.step {
  font-size: 12px;
  color: #999;
  padding: 4px 10px;
  background: #f5f5f5;
  border-radius: 4px;
}

.step.active {
  background: #1890ff;
  color: white;
  font-weight: bold;
}

.step.done {
  background: #e6f7ff;
  color: #1890ff;
}

/* 合同文档区 */
.paper-container {
  background: #f5f5f5;
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.paper-contract {
  background: white;
  max-width: 900px;
  margin: 0 auto;
  padding: 40px 50px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.1);
  font-family: "SimSun", serif;
  line-height: 1.8;
  position: relative;
}

.c-title {
  text-align: center;
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 20px;
  border-bottom: 2px solid #333;
  padding-bottom: 15px;
}

.c-meta {
  display: flex;
  justify-content: space-between;
  border-bottom: 1px solid #ccc;
  padding-bottom: 10px;
  margin-bottom: 20px;
  font-size: 12px;
}

.c-parties {
  margin-bottom: 20px;
  font-weight: bold;
  font-size: 14px;
}

.c-section {
  font-weight: bold;
  font-size: 14px;
  margin-top: 20px;
  margin-bottom: 5px;
  padding: 2px 0;
}

.c-p {
  font-size: 13px;
  margin-bottom: 5px;
  text-align: justify;
}

.c-table {
  width: 100%;
  border-collapse: collapse;
  margin: 10px 0;
  font-size: 12px;
  font-family: sans-serif;
}

.c-table th,
.c-table td {
  border: 1px solid #333;
  padding: 6px;
  text-align: center;
}

.c-table th {
  background: #eee;
}

/* 签章区 */
.sign-area {
  margin-top: 50px;
  padding: 30px 0;
  display: flex;
  justify-content: space-between;
}

.sign-col {
  width: 45%;
  position: relative;
  min-height: 140px;
}

.sign-text {
  font-size: 14px;
  line-height: 1.8;
}

.stamp-target {
  width: 130px;
  height: 130px;
  border: 2px dashed #ff4d4f;
  background: rgba(255, 77, 79, 0.05);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ff4d4f;
  cursor: pointer;
  font-size: 12px;
  text-align: center;
  position: absolute;
  top: 10px;
  left: 20px;
  animation: pulse 1.5s infinite;
}

.seal {
  width: 140px;
  height: 140px;
  border: 3px solid;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  top: 5px;
  left: 15px;
  background: rgba(255,255,255,0.6);
  animation: stampIn 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.seal-buyer {
  border-color: #d00;
  color: #d00;
  transform: rotate(-15deg);
}

.seal-seller {
  border-color: #0033cc;
  color: #0033cc;
  transform: rotate(10deg);
}

.seal-inner {
  border: 1px solid;
  border-color: inherit;
  width: 115px;
  height: 115px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: bold;
  text-align: center;
  line-height: 1.3;
}

.wait-tip {
  position: absolute;
  top: 50px;
  left: 30px;
  font-size: 12px;
  color: #999;
}

.c-end {
  text-align: center;
  font-size: 12px;
  color: #ccc;
  margin-top: 50px;
}

/* 底部栏 */
.signing-footer {
  background: white;
  padding: 15px 20px;
  border-top: 1px solid #ddd;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status-msg {
  font-size: 13px;
  color: #666;
}

/* 验证弹窗 */
.auth-tip {
  font-size: 13px;
  color: #666;
  margin-bottom: 15px;
}

/* 上帝模式 */
.god-list {
  padding-left: 20px;
  line-height: 2;
}

.god-answer {
  color: #1890ff;
  font-weight: bold;
}

/* 页脚彩蛋 */
.footer-trigger {
  position: fixed;
  bottom: 0;
  left: 220px;
  right: 0;
  padding: 10px;
  text-align: center;
  font-size: 12px;
  color: #ccc;
  background: #f5f5f5;
  border-top: 1px solid #eee;
  cursor: pointer;
  user-select: none;
}

.footer-trigger:hover {
  color: #999;
}

/* 已终止标记 */
.terminated-mark {
  position: absolute;
  top: 30px;
  left: 20px;
  padding: 10px 20px;
  border: 3px solid #999;
  color: #999;
  font-weight: bold;
  font-size: 18px;
  transform: rotate(-15deg);
}

@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(255, 77, 79, 0.4); }
  70% { box-shadow: 0 0 0 10px rgba(255, 77, 79, 0); }
  100% { box-shadow: 0 0 0 0 rgba(255, 77, 79, 0); }
}

@keyframes stampIn {
  from { transform: scale(2) rotate(-15deg); opacity: 0; }
  to { transform: scale(1) rotate(-15deg); opacity: 1; }
}
</style>
