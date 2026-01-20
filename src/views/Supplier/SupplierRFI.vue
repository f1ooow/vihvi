<template>
  <div class="rfi-page">
    <!-- 面包屑 -->
    <div class="breadcrumb">
      供应商管理 / <span class="current">RFI信息邀请</span>
    </div>

    <!-- 列表视图 -->
    <div v-if="currentView === 'list'">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>RFI 信息邀请书管理</span>
            <el-button type="primary" @click="currentView = 'create'">+ 新建 RFI</el-button>
          </div>
        </template>

        <!-- 搜索区 -->
        <div class="search-bar">
          <el-input
            v-model="searchKeyword"
            placeholder="RFI编号 / 供应商名称"
            style="width: 250px"
            clearable
          />
          <el-button>查询</el-button>
        </div>

        <!-- 列表 -->
        <el-table :data="filteredRFIList" stripe>
          <el-table-column prop="rfiNo" label="RFI 编号" min-width="140">
            <template #default="{ row }">
              <span style="font-weight: 600">{{ row.rfiNo }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="title" label="标题" min-width="200" />
          <el-table-column prop="receiver" label="接收方" min-width="180" />
          <el-table-column prop="createDate" label="创建日期" min-width="120" />
          <el-table-column label="状态" min-width="110">
            <template #default="{ row }">
              <el-tag v-if="row.status === 'waiting'" type="primary">等待回复</el-tag>
              <el-tag v-else type="info">已关闭</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="100" fixed="right">
            <template #default="{ row }">
              <el-button
                type="primary"
                link
                @click="viewDetail(row)"
              >查看详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 新建RFI视图 -->
    <div v-else-if="currentView === 'create'">
      <el-card>
        <template #header>
          <div class="card-header">
            <el-button text @click="currentView = 'list'">
              <el-icon><ArrowLeft /></el-icon> 取消并返回
            </el-button>
            <span class="detail-title">新建 RFI (Request for Information)</span>
          </div>
        </template>

        <div class="form-section">
          <el-form label-width="140px" label-position="right">
            <el-form-item label="RFI 编号">
              <el-input v-model="newRFI.rfiNo" disabled style="max-width: 300px" />
            </el-form-item>

            <el-form-item label="标题">
              <el-input v-model="newRFI.title" disabled style="max-width: 500px" />
            </el-form-item>

            <el-form-item label="接收方" required>
              <el-select v-model="newRFI.receiver" placeholder="[请选择供应商...]" style="width: 350px">
                <el-option
                  v-for="s in supplierOptions"
                  :key="s.value"
                  :label="s.label"
                  :value="s.value"
                />
              </el-select>
            </el-form-item>

            <el-form-item label="RFI 模板" required>
              <el-select v-model="newRFI.template" placeholder="[请选择模板...]" style="width: 350px">
                <el-option value="std_veg" label="农产品供应商标准RFI模板" />
                <el-option value="std_pack" label="包装材料供应商RFI模板" />
              </el-select>
            </el-form-item>
          </el-form>

          <!-- 动态模板区域 -->
          <div v-if="newRFI.template === 'std_veg'" class="template-wrapper">
            <div class="template-header">农产品供应商标准调研表配置</div>
            <div class="template-body">
              <div class="module-box">
                <div class="module-title">1. 基本概况</div>
                <div class="check-group">
                  <el-checkbox disabled checked>营业执照</el-checkbox>
                  <el-checkbox disabled checked>股权结构</el-checkbox>
                  <el-checkbox disabled checked>基地面积</el-checkbox>
                </div>
              </div>

              <div class="module-box">
                <div class="module-title">2. 财务状况</div>
                <div class="input-row">
                  <span class="input-label">报表要求：</span>
                  <el-select size="small" model-value="近三年审计报告" disabled style="flex:1">
                    <el-option value="近三年审计报告" label="近三年审计报告" />
                  </el-select>
                </div>
              </div>

              <div class="module-box">
                <div class="module-title">3. 生产能力 (核心)</div>
                <div class="input-row">
                  <span class="input-label required">预计日供量：</span>
                  <el-input
                    v-model="templateData.capacity"
                    placeholder="例：500 公斤"
                    size="small"
                    style="flex:1"
                  />
                </div>
                <div class="check-group" style="margin-top: 10px">
                  <el-checkbox v-model="templateData.fac1">冷库</el-checkbox>
                  <el-checkbox v-model="templateData.fac2">分拣线</el-checkbox>
                  <el-checkbox v-model="templateData.fac3">自动灌溉</el-checkbox>
                </div>
              </div>

              <div class="module-box">
                <div class="module-title">4. 认证资质</div>
                <div class="check-group">
                  <el-checkbox v-model="templateData.cert1">有机认证</el-checkbox>
                  <el-checkbox v-model="templateData.cert2">ISO9001</el-checkbox>
                </div>
                <div class="input-row" style="margin-top: 10px">
                  <span class="input-label">标杆客户：</span>
                  <el-input
                    v-model="templateData.client"
                    placeholder="例：大型商超"
                    size="small"
                    style="flex:1"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- 提交按钮 -->
          <div class="submit-section">
            <el-button type="primary" size="large" @click="submitRFI">发送 RFI</el-button>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 详情视图 -->
    <div v-else-if="currentView === 'detail'">
      <el-card>
        <template #header>
          <div class="card-header">
            <el-button text @click="currentView = 'list'">
              <el-icon><ArrowLeft /></el-icon> 返回列表
            </el-button>
            <span class="detail-title">RFI 详情预览：{{ currentRFI?.rfiNo }}</span>
            <div style="margin-left: auto">
              <el-button @click="exportPDF" :loading="exportLoading">导出 PDF</el-button>
              <el-button v-if="currentRFI?.status === 'waiting'" type="danger">撤回邀请</el-button>
            </div>
          </div>
        </template>

        <!-- 状态提示 -->
        <el-alert
          :type="currentRFI?.status === 'waiting' ? 'success' : 'info'"
          :closable="false"
          style="margin-bottom: 20px"
        >
          <template #title>
            <span style="font-weight: bold">{{ currentRFI?.status === 'waiting' ? '发送成功' : '已关闭' }}</span>
            <span style="margin-left: 20px">接收方：<b>{{ currentRFI?.receiver }}</b></span>
            <span style="margin-left: 20px">状态：{{ currentRFI?.status === 'waiting' ? '等待回复' : '已归档' }}</span>
          </template>
        </el-alert>

        <!-- 文档预览 -->
        <div class="doc-preview" ref="docPreviewRef">
          <div class="doc-title">{{ currentRFI?.title || '关于有机蔬菜供应能力的信息邀请书' }} (RFI)</div>
          <div class="doc-content">
            <p>尊敬的供应商伙伴：</p>
            <p>我司（绿鲜源）现就相关供应项目进行信息收集，请贵司根据以下要求，如实填报相关信息并提供佐证材料。</p>
          </div>
          <div class="doc-h3">一、核心能力指标</div>
          <div class="doc-content">
            <p>1. <b>产能需求：</b>贵司需承诺的日均最大供应量不低于 <span class="highlight">{{ currentRFI?.capacity }}</span>。</p>
            <p>2. <b>设施要求：</b>必须具备 <span class="highlight">{{ currentRFI?.facilities }}</span> 等关键设施。</p>
            <p>3. <b>强制认证：</b>提供有效期内的 <span class="highlight">{{ currentRFI?.certs }}</span> 证书扫描件。</p>
            <p>4. <b>标杆客户：</b>提供 <span class="highlight">{{ currentRFI?.client || '无' }}</span> 等同类客户合作证明。</p>
          </div>
          <div class="doc-footer">
            绿鲜源供应链管理部<br>{{ currentRFI?.createDate || systemStore.formattedDate }}
          </div>
        </div>
      </el-card>
    </div>

    <!-- 上帝模式弹窗 -->
    <el-dialog v-model="godModeVisible" title="标准答案解析 (God Mode)" width="500px">
      <p><strong>本次 RFI 任务标准填写方案：</strong></p>
      <ul class="god-list">
        <li><b>接收方：</b> <span class="god-answer">阳光生态农场</span></li>
        <li><b>RFI 模板：</b> <span class="god-answer">农产品供应商标准RFI模板</span></li>
        <li><b>预计日供量：</b> <span class="god-answer">500 公斤</span> (或以上)</li>
        <li><b>关键设施：</b> 冷库、分拣线、自动灌溉 <span class="god-check">(全选)</span></li>
        <li><b>强制认证：</b> 有机认证、ISO9001 <span class="god-check">(全选)</span></li>
        <li><b>标杆客户：</b> 永辉超市 (或其他合理商超名)</li>
      </ul>
      <template #footer>
        <el-button type="warning" style="width: 100%" @click="autoFillGod">
          一键自动填写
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
import { ref, computed, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'
import { useSystemStore } from '@/stores/system'
import { dbAPI } from '@/api/db'

const systemStore = useSystemStore()
const loading = ref(false)

// 视图状态
const currentView = ref('list')
const searchKeyword = ref('')
const exportLoading = ref(false)
const docPreviewRef = ref(null)

// 供应商选项（从AVL名录加载）
const supplierOptions = ref([])

// 加载供应商选项
async function loadSupplierOptions() {
  try {
    const res = await dbAPI.getSimAvlList()
    if (res.success && res.data) {
      const list = res.data.items || res.data
      supplierOptions.value = list.map(s => ({
        value: s.name,
        label: `${s.name} (${s.location || '未知地区'})`
      }))
    }
  } catch (error) {
    console.error('加载供应商选项失败:', error)
    // 回退到默认选项
    supplierOptions.value = [
      { value: '阳光生态农场', label: '阳光生态农场 (广州天河)' },
      { value: '优质农产品合作社', label: '优质农产品合作社 (深圳宝安)' }
    ]
  }
}

// 生成 RFI 编号
function generateRFINo(seq = 12) {
  return `RFI-${systemStore.systemYear}-${String(seq).padStart(4, '0')}`
}

// RFI列表
const rfiList = ref([])

// 加载RFI列表
async function loadRfiList() {
  loading.value = true
  try {
    const res = await dbAPI.getSimRfiList()
    if (res.success && res.data) {
      const items = res.data.items || res.data
      rfiList.value = items.map(item => ({
        id: item.id,
        rfiNo: item.rfi_no,
        title: item.title,
        receiver: item.receiver,
        createDate: item.create_date,
        status: item.status,
        templateType: item.template_type,
        capacity: item.capacity,
        facilities: item.facilities,
        certs: item.certs,
        client: item.client
      }))
    } else {
      rfiList.value = []
    }
    // 更新新建RFI的编号
    newRFI.value.rfiNo = generateRFINo(12 + rfiList.value.length)
  } catch (error) {
    console.error('加载RFI列表失败:', error)
    rfiList.value = []
  } finally {
    loading.value = false
  }
}

const filteredRFIList = computed(() => {
  if (!searchKeyword.value) return rfiList.value
  const kw = searchKeyword.value.toLowerCase()
  return rfiList.value.filter(r =>
    (r.rfiNo || '').toLowerCase().includes(kw) ||
    (r.receiver || '').toLowerCase().includes(kw)
  )
})

// 新建RFI表单
const newRFI = ref({
  rfiNo: generateRFINo(12),
  title: '关于有机蔬菜供应能力的信息邀请',
  receiver: '',
  template: ''
})

const templateData = ref({
  capacity: '',
  fac1: true,
  fac2: true,
  fac3: false,
  cert1: true,
  cert2: false,
  client: ''
})

// 当前查看的RFI
const currentRFI = ref(null)

function viewDetail(row) {
  currentRFI.value = row
  currentView.value = 'detail'
}

async function submitRFI() {
  if (!newRFI.value.receiver) {
    ElMessage.warning('请选择接收方！')
    return
  }
  if (!newRFI.value.template) {
    ElMessage.warning('请选择RFI模板！')
    return
  }
  if (newRFI.value.template === 'std_veg' && !templateData.value.capacity) {
    ElMessage.warning('请填写日供量！')
    return
  }

  // 构建设施和认证文本
  const facilities = []
  if (templateData.value.fac1) facilities.push('冷库')
  if (templateData.value.fac2) facilities.push('分拣线')
  if (templateData.value.fac3) facilities.push('自动灌溉')

  const certs = []
  if (templateData.value.cert1) certs.push('有机认证')
  if (templateData.value.cert2) certs.push('ISO9001')

  // 创建新记录
  const newRecord = {
    rfi_no: newRFI.value.rfiNo,
    title: '有机蔬菜供应邀请',
    receiver: newRFI.value.receiver,
    create_date: systemStore.systemDateISO,
    status: 'waiting',
    capacity: templateData.value.capacity,
    facilities: facilities.join('、') || '无',
    certs: certs.join('、') || '无',
    client: templateData.value.client || '无'
  }

  try {
    await dbAPI.createSimRfi(newRecord)
    ElMessage.success('RFI 发送成功！')

    // 重新加载列表
    await loadRfiList()

    // 重置表单
    newRFI.value = {
      rfiNo: generateRFINo(13 + rfiList.value.length),
      title: '关于有机蔬菜供应能力的信息邀请',
      receiver: '',
      template: ''
    }
    templateData.value = {
      capacity: '',
      fac1: true,
      fac2: true,
      fac3: false,
      cert1: true,
      cert2: false,
      client: ''
    }

    currentView.value = 'list'
  } catch (error) {
    console.error('创建RFI失败:', error)
    ElMessage.error('创建RFI失败，请重试')
  }
}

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
  if (currentView.value !== 'create') {
    ElMessage.info('请先进入【新建 RFI】页面再使用此功能！')
    godModeVisible.value = false
    return
  }

  newRFI.value.receiver = '阳光生态农场'
  newRFI.value.template = 'std_veg'
  templateData.value = {
    capacity: '500 公斤',
    fac1: true,
    fac2: true,
    fac3: true,
    cert1: true,
    cert2: true,
    client: '永辉超市'
  }

  godModeVisible.value = false
  ElMessage.success('标准答案已自动填充完毕！')
}

// 导出PDF
async function exportPDF() {
  if (!docPreviewRef.value) {
    ElMessage.warning('文档预览区域不存在')
    return
  }

  exportLoading.value = true
  try {
    // 使用html2canvas截取文档预览区域
    const canvas = await html2canvas(docPreviewRef.value, {
      scale: 2, // 提高清晰度
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false
    })

    const imgData = canvas.toDataURL('image/png')
    const imgWidth = canvas.width
    const imgHeight = canvas.height

    // 创建PDF（A4尺寸）
    const pdf = new jsPDF({
      orientation: imgWidth > imgHeight ? 'landscape' : 'portrait',
      unit: 'mm',
      format: 'a4'
    })

    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = pdf.internal.pageSize.getHeight()
    const margin = 10 // 边距

    // 计算图片在PDF中的尺寸（保持比例）
    const availableWidth = pdfWidth - margin * 2
    const availableHeight = pdfHeight - margin * 2
    const ratio = Math.min(availableWidth / imgWidth, availableHeight / imgHeight)
    const finalWidth = imgWidth * ratio
    const finalHeight = imgHeight * ratio

    // 居中放置
    const x = (pdfWidth - finalWidth) / 2
    const y = margin

    pdf.addImage(imgData, 'PNG', x, y, finalWidth, finalHeight)

    // 保存PDF
    const fileName = `${currentRFI.value?.rfiNo || 'RFI'}_信息邀请书.pdf`
    pdf.save(fileName)

    ElMessage.success(`已导出: ${fileName}`)
  } catch (error) {
    console.error('PDF导出失败:', error)
    ElMessage.error('PDF导出失败，请重试')
  } finally {
    exportLoading.value = false
  }
}

// 监听系统年份变化
watch(() => systemStore.systemYear, () => {
  loadRfiList()
  newRFI.value.rfiNo = generateRFINo(12 + rfiList.value.length)
})

// 初始化
onMounted(() => {
  loadSupplierOptions()
  loadRfiList()
})
</script>

<style scoped>
.rfi-page {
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

.card-header {
  display: flex;
  align-items: center;
  gap: 16px;
}

.detail-title {
  font-size: 16px;
  font-weight: 500;
}

.search-bar {
  background: #f9f9f9;
  padding: 15px;
  margin-bottom: 20px;
  border-radius: 4px;
  display: flex;
  gap: 10px;
}

/* 表单区域 */
.form-section {
  max-width: 900px;
  margin: 0 auto;
}

/* 模板区域 */
.template-wrapper {
  margin-left: 140px;
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 4px;
  margin-bottom: 30px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.template-header {
  background: #f0f5ff;
  padding: 10px 20px;
  border-bottom: 1px solid #d6e4ff;
  color: #1d39c4;
  font-weight: bold;
  font-size: 14px;
}

.template-body {
  padding: 20px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.module-box {
  border: 1px dashed #ccc;
  padding: 15px;
  border-radius: 4px;
  background: #fafafa;
}

.module-title {
  font-weight: bold;
  font-size: 13px;
  color: #333;
  border-bottom: 2px solid #ddd;
  padding-bottom: 5px;
  margin-bottom: 10px;
}

.input-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.input-label {
  min-width: 80px;
  font-size: 13px;
  color: #666;
}

.input-label.required {
  color: #ff4d4f;
}

.check-group {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.submit-section {
  margin-top: 30px;
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

/* 文档预览 */
.doc-preview {
  background: #fff;
  border: 1px solid #ddd;
  padding: 40px;
  max-width: 800px;
  margin: 0 auto;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.doc-title {
  text-align: center;
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 30px;
  border-bottom: 2px solid #333;
  padding-bottom: 10px;
}

.doc-h3 {
  font-size: 15px;
  font-weight: bold;
  background: #eee;
  padding: 5px 10px;
  margin-bottom: 10px;
  border-left: 4px solid #1890ff;
}

.doc-content {
  font-size: 14px;
  line-height: 1.8;
  padding-left: 10px;
  color: #444;
  margin-bottom: 20px;
}

.doc-content .highlight {
  color: #1890ff;
  font-weight: bold;
  border-bottom: 1px dashed #1890ff;
}

.doc-footer {
  margin-top: 40px;
  text-align: right;
  font-size: 13px;
  color: #666;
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

.god-check {
  color: #52c41a;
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
  transition: color 0.3s;
}

.footer-trigger:hover {
  color: #999;
}
</style>
