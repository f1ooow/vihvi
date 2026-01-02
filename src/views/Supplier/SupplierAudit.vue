<template>
  <div class="supplier-audit-page">
    <!-- 面包屑 -->
    <div class="breadcrumb">
      供应商管理 / <span class="current">供应商准入审核</span>
    </div>

    <!-- 列表视图 -->
    <div v-if="currentView === 'list'">
      <!-- 提示信息 -->
      <el-alert
        type="info"
        :closable="false"
        show-icon
        style="margin-bottom: 16px"
      >
        <template #title>
          请仔细核对企业资质文件。所有资质必须在有效期内，且经营范围需包含"蔬菜/生鲜"类目。
        </template>
      </el-alert>

      <el-card>
        <template #header>
          <div class="card-header">
            <span>供应商准入审核任务列表</span>
            <span class="pending-info">
              待审核：<b class="pending-count">{{ pendingCount }}</b> 家
            </span>
          </div>
        </template>

        <el-table :data="supplierList" stripe>
          <el-table-column prop="applyNo" label="申请编号" min-width="130" />
          <el-table-column prop="name" label="供应商名称" min-width="180">
            <template #default="{ row }">
              <span style="font-weight: 600">{{ row.name }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="location" label="注册地" min-width="120">
            <template #default="{ row }">
              福建省 {{ row.location }}
            </template>
          </el-table-column>
          <el-table-column prop="applyDate" label="申请日期" min-width="110" />
          <el-table-column label="状态" min-width="120">
            <template #default="{ row }">
              <el-tag v-if="row.status === 'pending'" type="primary">待审核</el-tag>
              <el-tag v-else-if="row.status === 'pass'" type="success">审核通过</el-tag>
              <el-tag v-else type="danger">审核驳回</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="120" fixed="right">
            <template #default="{ row }">
              <el-button
                v-if="row.status === 'pending'"
                type="primary"
                size="small"
                @click="openDetail(row)"
              >
                开始审核
              </el-button>
              <el-button v-else size="small" disabled>已归档</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 详情视图 -->
    <div v-else>
      <el-card>
        <template #header>
          <div class="card-header">
            <el-button text @click="backToList">
              <el-icon><ArrowLeft /></el-icon> 返回列表
            </el-button>
            <span class="detail-title">
              审核详情：<span class="supplier-name">{{ currentSupplier?.name }}</span>
            </span>
          </div>
        </template>

        <!-- 企业信息 -->
        <div class="info-section">
          <div class="info-card">
            <div class="info-row">
              <span class="label">企业法人：</span>
              <span class="value">{{ currentSupplier?.owner }}</span>
            </div>
            <div class="info-row">
              <span class="label">注册资本：</span>
              <span class="value">500 万元</span>
            </div>
            <div class="info-row">
              <span class="label">注册地址：</span>
              <span class="value">福建省 {{ currentSupplier?.location }} 现代农业示范园88号</span>
            </div>
            <div class="info-row">
              <span class="label">拟供品类：</span>
              <span class="value">有机蔬菜</span>
            </div>
          </div>
          <div class="warning-card">
            <div class="warning-title">审核员操作规范</div>
            <ul>
              <li>必须逐项查看附件原件。</li>
              <li>若任何一项不合规，必须驳回。</li>
              <li><strong>只有两项证件均确认有效，最终结果才为通过。</strong></li>
            </ul>
          </div>
        </div>

        <!-- 资质审核表格 -->
        <el-table :data="auditItems" style="margin-top: 20px">
          <el-table-column label="资质文件名称" min-width="200">
            <template #default="{ row }">
              {{ row.index }}. {{ row.name }}
            </template>
          </el-table-column>
          <el-table-column label="附件预览" min-width="200">
            <template #default="{ row }">
              <el-button type="primary" link @click="openDocPreview(row.type)">
                {{ row.fileName }}
              </el-button>
            </template>
          </el-table-column>
          <el-table-column label="审核操作" min-width="250">
            <template #default="{ row }">
              <div v-if="auditState[row.type] === null" class="action-btns">
                <el-button type="success" size="small" @click="passItem(row.type)">
                  确认有效
                </el-button>
                <el-button type="danger" size="small" @click="openRejectDialog(row.type)">
                  驳回
                </el-button>
              </div>
              <div v-else-if="auditState[row.type] === 'pass'" class="result-pass">
                已确认有效
              </div>
              <div v-else class="result-reject">
                <div>已驳回</div>
                <div class="reject-reason">理由：{{ rejectReasons[row.type] }}</div>
              </div>
            </template>
          </el-table-column>
        </el-table>

        <!-- 提交按钮 -->
        <div class="submit-section">
          <el-button type="primary" size="large" @click="finishAudit">
            完成本单审核
          </el-button>
        </div>
      </el-card>
    </div>

    <!-- 文档预览弹窗 -->
    <el-dialog
      v-model="docDialogVisible"
      title="档案数字化预览系统"
      width="900px"
      :close-on-click-modal="false"
    >
      <div class="doc-preview-container">
        <!-- 营业执照 -->
        <div v-if="previewDocType === 'license'" class="license-container">
          <div class="license-border">
            <div class="license-content">
              <div class="lic-qr">二维码</div>
              <div class="lic-code">编号：350200-{{ currentSupplier?.id }}</div>
              <div class="lic-title">营业执照</div>
              <div class="lic-subtitle">（副本）</div>
              <div class="lic-row">
                <span class="lic-label">名 称</span>
                <span class="lic-val">{{ currentSupplier?.name }}</span>
              </div>
              <div class="lic-row">
                <span class="lic-label">类 型</span>
                <span class="lic-val">有限责任公司</span>
              </div>
              <div class="lic-row">
                <span class="lic-label">法定代表人</span>
                <span class="lic-val">{{ currentSupplier?.owner }}</span>
              </div>
              <div class="lic-row">
                <span class="lic-label">注册资本</span>
                <span class="lic-val">伍佰万元整</span>
              </div>
              <div class="lic-row">
                <span class="lic-label">成立日期</span>
                <span class="lic-val">2020年06月18日</span>
              </div>
              <div class="lic-row">
                <span class="lic-label">住 所</span>
                <span class="lic-val">福建省 {{ currentSupplier?.location }} 现代农业示范园88号</span>
              </div>
              <div class="lic-row scope-row">
                <span class="lic-label">经营范围</span>
                <span class="lic-val">{{ licenseScope }}</span>
              </div>
              <div class="stamp-box">
                <div class="stamp-circle">
                  <div class="stamp-inner">市场监督<br>管理局</div>
                </div>
              </div>
              <div class="issue-date">{{ systemStore.systemYear }}年01月05日</div>
            </div>
          </div>
        </div>

        <!-- 有机认证证书 -->
        <div v-else class="cert-container">
          <div class="cert-border">
            <div class="cert-content">
              <div class="cert-header">
                <div class="cert-title">有机产品认证证书</div>
                <div class="cert-subtitle">ORGANIC PRODUCT CERTIFICATION</div>
              </div>
              <div class="cert-body">
                <div class="cert-row">
                  <span class="cert-label">证书编号：</span>
                  <span class="cert-val">ORG-{{ systemStore.systemYear }}-{{ 1000 + (currentSupplier?.id || 0) }}</span>
                </div>
                <div class="cert-row">
                  <span class="cert-label">委托人：</span>
                  <span class="cert-val">{{ currentSupplier?.name }}</span>
                </div>
                <div class="cert-row">
                  <span class="cert-label">注册地址：</span>
                  <span class="cert-val">福建省 {{ currentSupplier?.location }}</span>
                </div>
                <div class="cert-row">
                  <span class="cert-label">认证依据：</span>
                  <span class="cert-val">GB/T 19630-2019</span>
                </div>
                <div class="cert-row">
                  <span class="cert-label">认证范围：</span>
                  <table class="cert-table">
                    <thead>
                      <tr><th>类别</th><th>名称</th><th>规模</th></tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>植物生产</td>
                        <td>{{ certProduct }}</td>
                        <td>{{ certProduct === '苹果' ? '500亩' : '1000亩' }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div class="cert-row validity">
                  <span class="cert-label">有效期至：</span>
                  <span class="cert-val highlight">{{ certValidDate }}</span>
                </div>
              </div>
              <div class="stamp-box green">
                <div class="stamp-circle">
                  <div class="stamp-inner">绿源认证<br>专用章</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 驳回理由弹窗 -->
    <el-dialog
      v-model="rejectDialogVisible"
      title="填写驳回理由"
      width="500px"
    >
      <p>您正在驳回 <strong>{{ rejectTargetName }}</strong>。</p>
      <el-input
        v-model="rejectReason"
        type="textarea"
        :rows="4"
        placeholder="请输入具体的不合规原因..."
      />
      <template #footer>
        <el-button @click="rejectDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmReject">确认驳回</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import { useSystemStore } from '@/stores/system'

const systemStore = useSystemStore()

// 供应商数据（含陷阱）
const suppliers = ref([
  { id: 1, name: "阳光生态农场", location: "厦门同安", owner: "王大阳", type: "normal" },
  { id: 2, name: "优质农产品合作社", location: "泉州安溪", owner: "林建国", type: "normal" },
  { id: 3, name: "绿野家庭农场", location: "龙岩上杭", owner: "陈绿野", type: "normal" },
  { id: 4, name: "丰收农业发展有限公司", location: "南平建阳", owner: "张丰收", type: "trap_expired" },
  { id: 5, name: "鲜美农庄", location: "福州闽侯", owner: "刘鲜美", type: "normal" },
  { id: 6, name: "大地之子农业科技", location: "漳州芗城", owner: "赵大地", type: "normal" },
  { id: 7, name: "田园乐生态农业有限公司", location: "漳州龙海", owner: "李四", type: "trap_scope", reason: "经营范围无蔬菜种植" },
  { id: 8, name: "四季青农场", location: "三明永安", owner: "孙四季", type: "normal" },
  { id: 9, name: "绿谷有机合作社", location: "宁德福安", owner: "周绿谷", type: "normal" },
  { id: 10, name: "新希望种植基地", location: "莆田仙游", owner: "吴希望", type: "normal" }
])

// 状态管理
const listStatus = ref({})
const currentView = ref('list')
const currentSupplier = ref(null)
const auditState = ref({ license: null, cert: null })
const rejectReasons = ref({ license: '', cert: '' })

// 弹窗状态
const docDialogVisible = ref(false)
const previewDocType = ref('license')
const rejectDialogVisible = ref(false)
const rejectTarget = ref('')
const rejectReason = ref('')

// 计算属性
const supplierList = computed(() => {
  return suppliers.value.map(s => ({
    ...s,
    applyNo: `AP-${systemStore.systemYear}-${1000 + s.id}`,
    applyDate: systemStore.systemDateISO,
    status: listStatus.value[s.id] || 'pending'
  }))
})

const pendingCount = computed(() => {
  return supplierList.value.filter(s => s.status === 'pending').length
})

const auditItems = [
  { index: 1, name: '营业执照 (副本)', type: 'license', fileName: '营业执照_副本.jpg' },
  { index: 2, name: '有机产品认证证书', type: 'cert', fileName: '有机认证_正本.pdf' }
]

// 营业执照经营范围（陷阱判断）
const licenseScope = computed(() => {
  if (currentSupplier.value?.type === 'trap_scope') {
    return '一般项目：休闲观光活动；果树种植；园艺产品销售。（未含蔬菜）'
  }
  return '一般项目：蔬菜种植；新鲜蔬菜批发；食用农产品初加工。'
})

// 有机认证证书（陷阱判断）
const certValidDate = computed(() => {
  const nextYear = systemStore.systemYear + 1
  const prevYear = systemStore.systemYear - 1
  if (currentSupplier.value?.type === 'trap_expired') {
    return `${prevYear}年12月31日`
  }
  return `${nextYear}年12月31日`
})

const certProduct = computed(() => {
  if (currentSupplier.value?.type === 'trap_scope') {
    return '苹果'
  }
  return '有机生菜'
})

const rejectTargetName = computed(() => {
  return rejectTarget.value === 'license' ? '营业执照' : '认证证书'
})

// 方法
function openDetail(row) {
  currentSupplier.value = row
  auditState.value = { license: null, cert: null }
  rejectReasons.value = { license: '', cert: '' }
  currentView.value = 'detail'
}

function backToList() {
  currentView.value = 'list'
}

function openDocPreview(type) {
  previewDocType.value = type
  docDialogVisible.value = true
}

function passItem(type) {
  auditState.value[type] = 'pass'
}

function openRejectDialog(type) {
  rejectTarget.value = type
  rejectReason.value = ''
  rejectDialogVisible.value = true
}

function confirmReject() {
  if (!rejectReason.value.trim()) {
    ElMessage.warning('请填写驳回理由')
    return
  }
  auditState.value[rejectTarget.value] = 'reject'
  rejectReasons.value[rejectTarget.value] = rejectReason.value
  rejectDialogVisible.value = false
}

function finishAudit() {
  if (auditState.value.license === null || auditState.value.cert === null) {
    ElMessage.warning('请先对所有资质文件进行审核！')
    return
  }

  const isRejected = auditState.value.license === 'reject' || auditState.value.cert === 'reject'
  listStatus.value[currentSupplier.value.id] = isRejected ? 'reject' : 'pass'

  ElMessage.success('审核完成！')
  backToList()
}
</script>

<style scoped>
.supplier-audit-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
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

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pending-info {
  font-size: 13px;
  color: #666;
}

.pending-count {
  color: #1890ff;
  font-size: 18px;
}

.detail-title {
  font-size: 16px;
  margin-left: 16px;
}

.supplier-name {
  color: #1890ff;
}

/* 信息区域 */
.info-section {
  display: flex;
  gap: 20px;
}

.info-card {
  flex: 1;
  background: #f9f9f9;
  padding: 16px;
  border-radius: 4px;
}

.info-row {
  line-height: 2;
  font-size: 14px;
}

.info-row .label {
  font-weight: 600;
  color: #666;
}

.warning-card {
  flex: 1;
  background: #fffbe6;
  border: 1px solid #ffe58f;
  padding: 16px;
  border-radius: 4px;
}

.warning-title {
  font-weight: 600;
  color: #d46b08;
  margin-bottom: 8px;
}

.warning-card ul {
  margin: 0;
  padding-left: 20px;
  font-size: 13px;
  color: #666;
}

.warning-card li {
  margin-bottom: 4px;
}

/* 审核操作 */
.action-btns {
  display: flex;
  gap: 8px;
}

.result-pass {
  color: #52c41a;
  font-weight: 600;
}

.result-reject {
  color: #ff4d4f;
  font-weight: 600;
}

.reject-reason {
  font-weight: normal;
  font-size: 12px;
  color: #666;
  margin-top: 4px;
}

.submit-section {
  margin-top: 30px;
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

/* 文档预览 */
.doc-preview-container {
  background: #525659;
  padding: 30px;
  display: flex;
  justify-content: center;
  min-height: 500px;
}

/* 营业执照样式 */
.license-container {
  width: 750px;
  height: 520px;
  background: #fffdf5;
  font-family: "KaiTi", "STKaiti", serif;
  position: relative;
}

.license-border {
  position: absolute;
  top: 12px;
  left: 12px;
  right: 12px;
  bottom: 12px;
  border: 2px solid #d4af37;
  box-shadow: inset 0 0 0 6px #fff, inset 0 0 0 8px #d4af37;
}

.license-content {
  padding: 30px 40px;
  height: 100%;
  box-sizing: border-box;
  position: relative;
}

.lic-qr {
  position: absolute;
  top: 30px;
  left: 40px;
  width: 70px;
  height: 70px;
  border: 1px solid #333;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  color: #666;
  background: #fff;
}

.lic-code {
  position: absolute;
  top: 40px;
  right: 40px;
  font-weight: bold;
  font-family: Arial, sans-serif;
}

.lic-title {
  text-align: center;
  font-size: 36px;
  font-weight: 900;
  letter-spacing: 12px;
  color: #a67c00;
  margin-top: 10px;
}

.lic-subtitle {
  text-align: center;
  font-size: 18px;
  font-weight: bold;
  letter-spacing: 4px;
  margin-bottom: 30px;
}

.lic-row {
  display: flex;
  margin-bottom: 12px;
  font-size: 14px;
}

.lic-label {
  width: 90px;
  font-weight: bold;
  color: #555;
}

.lic-val {
  flex: 1;
  font-weight: bold;
  padding-left: 12px;
}

.scope-row {
  margin-top: 16px;
}

.scope-row .lic-val {
  font-weight: normal;
  line-height: 1.5;
}

.stamp-box {
  position: absolute;
  bottom: 50px;
  right: 60px;
  width: 120px;
  height: 120px;
}

.stamp-circle {
  width: 100%;
  height: 100%;
  border: 4px solid #d00;
  border-radius: 50%;
  color: #d00;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: rotate(-20deg);
  opacity: 0.8;
}

.stamp-inner {
  border: 2px solid #d00;
  width: 100px;
  height: 100px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-size: 14px;
  font-weight: bold;
}

.issue-date {
  position: absolute;
  bottom: 30px;
  right: 60px;
  font-weight: bold;
}

/* 有机认证证书样式 */
.cert-container {
  width: 600px;
  background: #fff;
  font-family: "SimSun", serif;
}

.cert-border {
  border: 16px solid #f0fff0;
  outline: 2px solid #2e7d32;
  outline-offset: -16px;
}

.cert-content {
  padding: 50px 40px;
  position: relative;
}

.cert-header {
  text-align: center;
  border-bottom: 2px solid #2e7d32;
  padding-bottom: 16px;
  margin-bottom: 24px;
}

.cert-title {
  font-size: 28px;
  color: #2e7d32;
  font-weight: bold;
}

.cert-subtitle {
  font-size: 14px;
  color: #666;
  margin-top: 4px;
}

.cert-row {
  margin-bottom: 16px;
  font-size: 14px;
}

.cert-label {
  font-weight: bold;
  color: #555;
}

.cert-val {
  color: #333;
}

.cert-val.highlight {
  font-weight: bold;
  font-size: 16px;
}

.cert-table {
  width: 100%;
  border: 1px solid #333;
  border-collapse: collapse;
  margin-top: 8px;
  font-size: 13px;
}

.cert-table th {
  background: #e8f5e9;
  border: 1px solid #333;
  padding: 8px;
}

.cert-table td {
  border: 1px solid #333;
  padding: 8px;
  text-align: center;
}

.validity {
  margin-top: 24px;
}

.stamp-box.green .stamp-circle {
  border-color: #2e7d32;
  color: #2e7d32;
}

.stamp-box.green .stamp-inner {
  border-color: #2e7d32;
}
</style>
