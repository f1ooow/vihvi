<template>
  <div class="po-page">
    <!-- 面包屑 -->
    <div class="breadcrumb">
      供应商管理 / 采购执行 / <span class="current">发布采购需求</span>
    </div>

    <!-- 列表视图 -->
    <div v-if="currentView === 'list'">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>采购订单管理</span>
            <el-button type="primary" @click="openCreateView">+ 新建订单</el-button>
          </div>
        </template>

        <!-- 筛选栏 -->
        <div class="filter-bar">
          <el-button-group>
            <el-button
              v-for="f in statusFilters"
              :key="f.value"
              :type="statusFilter === f.value ? 'primary' : ''"
              @click="statusFilter = f.value"
            >{{ f.label }}</el-button>
          </el-button-group>
          <el-input
            v-model="searchKeyword"
            placeholder="订单编号 / 供应商名称"
            style="width: 250px; margin-left: auto"
            clearable
          />
        </div>

        <!-- 订单列表 -->
        <el-table :data="filteredOrders" stripe style="margin-top: 15px">
          <el-table-column prop="orderNo" label="订单编号" min-width="140">
            <template #default="{ row }">
              <span :style="{ fontWeight: 600, color: row.isNew ? '#1890ff' : '' }">{{ row.orderNo }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="supplierName" label="供应商名称" min-width="180" />
          <el-table-column prop="orderDate" label="订单日期" min-width="120" />
          <el-table-column label="总金额" min-width="120">
            <template #default="{ row }">
              <span style="font-weight: bold">¥ {{ row.totalAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="状态" min-width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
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

    <!-- 新建订单视图 -->
    <div v-else-if="currentView === 'create'">
      <el-card>
        <template #header>
          <div class="card-header">
            <el-button text @click="currentView = 'list'">
              <el-icon><ArrowLeft /></el-icon> 取消并返回
            </el-button>
            <span class="detail-title">新建采购订单 (Create PO)</span>
            <el-button style="margin-left: auto" @click="currentView = 'list'">切换至列表模式</el-button>
          </div>
        </template>

        <div class="form-container">
          <!-- 订单抬头 -->
          <div class="form-section">
            <div class="section-title">1. 订单抬头信息</div>
            <div class="header-grid">
              <div class="form-group">
                <label class="form-label">订单编号</label>
                <el-input v-model="newOrder.orderNo" disabled />
              </div>
              <div class="form-group">
                <label class="form-label">供应商 <span class="required">*</span></label>
                <el-select v-model="newOrder.supplierId" placeholder="-- 请选择 --" style="width: 100%">
                  <el-option
                    v-for="s in approvedSuppliers"
                    :key="s.id"
                    :label="`${s.name} (已核准)`"
                    :value="s.id"
                  />
                </el-select>
              </div>
              <div class="form-group">
                <label class="form-label">要求交货日期</label>
                <el-date-picker
                  v-model="newOrder.deliveryDate"
                  type="date"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </div>
            </div>
          </div>

          <!-- 订单明细 -->
          <div class="form-section">
            <div class="section-title">2. 订单明细</div>
            <table class="po-table">
              <thead>
                <tr>
                  <th style="width: 50px">#</th>
                  <th>物料名称</th>
                  <th>规格描述</th>
                  <th style="width: 100px">数量</th>
                  <th style="width: 80px">单位</th>
                  <th style="width: 120px">单价(元)</th>
                  <th style="width: 130px">总金额(元)</th>
                  <th style="width: 60px">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, idx) in newOrder.items" :key="idx">
                  <td class="line-no">{{ (idx + 1) * 10 }}</td>
                  <td><el-input v-model="item.name" placeholder="名称..." size="small" /></td>
                  <td><el-input v-model="item.spec" placeholder="规格..." size="small" /></td>
                  <td><el-input-number v-model="item.qty" :min="0" :controls="false" size="small" style="width: 100%" @change="calcRow(item)" /></td>
                  <td><el-input v-model="item.unit" placeholder="单位" size="small" /></td>
                  <td><el-input-number v-model="item.price" :min="0" :precision="2" :controls="false" size="small" style="width: 100%" @change="calcRow(item)" /></td>
                  <td class="line-total">{{ item.total.toFixed(2) }}</td>
                  <td class="line-action">
                    <el-button v-if="newOrder.items.length > 1" type="danger" link size="small" @click="removeRow(idx)">删除</el-button>
                  </td>
                </tr>
              </tbody>
            </table>
            <el-button class="btn-add-row" @click="addRow">+ 添加行</el-button>
          </div>

          <!-- 商务条款 -->
          <div class="form-section">
            <div class="section-title">3. 商务条款</div>
            <div class="header-grid" style="grid-template-columns: 1fr 1fr">
              <div class="form-group">
                <label class="form-label">付款条款</label>
                <el-select v-model="newOrder.paymentTerm" style="width: 100%">
                  <el-option value="月结60天" label="月结60天" />
                  <el-option value="月结30天" label="月结30天" />
                </el-select>
              </div>
              <div class="form-group">
                <label class="form-label">交货条款</label>
                <el-select v-model="newOrder.deliveryTerm" style="width: 100%">
                  <el-option value="DDP 我方仓库" label="DDP 我方仓库" />
                  <el-option value="EXW 对方工厂" label="EXW 对方工厂" />
                </el-select>
              </div>
            </div>
          </div>

          <!-- 底部提交 -->
          <div class="footer-bar">
            <div class="total-amount">
              总金额: <span class="amount-num">¥ {{ orderTotal.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</span>
            </div>
            <el-button type="primary" size="large" @click="submitOrder">生成并发送</el-button>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 订单详情视图 -->
    <div v-else-if="currentView === 'detail'">
      <div class="detail-nav">
        <el-button text @click="currentView = 'list'">
          <el-icon><ArrowLeft /></el-icon> 返回列表
        </el-button>
        <div style="margin-left: auto">
          <el-button @click="printOrder">打印</el-button>
        </div>
      </div>

      <div class="paper-container">
        <div class="paper-doc">
          <!-- 文档头部 -->
          <div class="doc-header">
            <div>
              <h1 class="company-name">绿鲜源农产品供应链有限公司</h1>
              <p class="company-en">Green Fresh Source Supply Chain Co., Ltd.</p>
            </div>
            <div class="doc-title">
              <h2>PURCHASE ORDER</h2>
              <div class="doc-meta">
                <div><strong>NO:</strong> {{ currentOrder?.orderNo }}</div>
                <div><strong>DATE:</strong> {{ currentOrder?.orderDate }}</div>
              </div>
            </div>
          </div>

          <!-- 供应商与送货信息 -->
          <div class="doc-grid">
            <div class="doc-block">
              <h4>Vendor (供应商)</h4>
              <div class="doc-info">
                <strong>名称：</strong> {{ currentOrder?.supplierName }}<br>
                <strong>联系人：</strong> {{ currentOrder?.contact || '李经理' }} ({{ currentOrder?.phone || '13905961234' }})<br>
                <strong>地址：</strong> {{ currentOrder?.address || '福建省漳州市漳浦县长桥镇' }}
              </div>
            </div>
            <div class="doc-block">
              <h4>Ship To (送货地址)</h4>
              <div class="doc-info">
                仓库：绿鲜源厦门1号冷链仓<br>
                收货人：仓储部-王强<br>
                电话：0592-7654321
              </div>
            </div>
          </div>

          <!-- 订单明细表 -->
          <table class="doc-items">
            <thead>
              <tr>
                <th>物料名称</th>
                <th style="text-align: center">数量</th>
                <th style="text-align: center">单位</th>
                <th style="text-align: right">单价</th>
                <th style="text-align: right">金额</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, idx) in currentOrder?.items" :key="idx">
                <td>{{ item.name }}</td>
                <td style="text-align: center">{{ item.qty }}</td>
                <td style="text-align: center">{{ item.unit }}</td>
                <td style="text-align: right">{{ item.price.toFixed(2) }}</td>
                <td style="text-align: right">{{ item.total.toFixed(2) }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td colspan="4" style="text-align: right; font-weight: bold; padding-top: 20px">总计 (Total):</td>
                <td style="text-align: right; font-weight: bold; padding-top: 20px; color: #1890ff; font-size: 16px">
                  ¥ {{ currentOrder?.totalAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
                </td>
              </tr>
            </tfoot>
          </table>

          <!-- 条款备注 -->
          <div class="doc-terms">
            <p><strong>付款条款：</strong> {{ currentOrder?.paymentTerm }} | <strong>交货条款：</strong> {{ currentOrder?.deliveryTerm }}</p>
            <p><strong>备注：</strong> 请务必使用冷链运输，收货温度需控制在 2-6°C。</p>
          </div>

          <!-- 印章 -->
          <div class="doc-stamp">绿鲜源<br>采购专用章</div>
        </div>
      </div>
    </div>

    <!-- 上帝模式弹窗 -->
    <el-dialog v-model="godModeVisible" title="标准答案解析 (God Mode)" width="550px">
      <p><strong>本次采购订单任务标准填写方案：</strong></p>
      <ul class="god-list">
        <li><b>供应商：</b> <span class="god-answer">阳光生态农场</span> (已核准供应商)</li>
        <li><b>交货日期：</b> <span class="god-answer">系统日期+3天</span></li>
        <li><b>订单明细示例：</b>
          <ul style="margin-top: 5px">
            <li>有机番茄 / 5kg/箱 / 50箱 / 箱 / 120元 = <span class="god-answer">6,000元</span></li>
            <li>有机生菜 / 2kg/袋 / 100袋 / 袋 / 35元 = <span class="god-answer">3,500元</span></li>
          </ul>
        </li>
        <li><b>付款条款：</b> <span class="god-answer">月结60天</span></li>
        <li><b>交货条款：</b> <span class="god-answer">DDP 我方仓库</span></li>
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
import { ref, computed, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import { useSystemStore } from '@/stores/system'
import { dbAPI } from '@/api/db'

const systemStore = useSystemStore()

// 视图状态
const currentView = ref('list')
const searchKeyword = ref('')
const statusFilter = ref('all')

const statusFilters = [
  { value: 'all', label: '全部' },
  { value: '已发送', label: '执行中' },
  { value: '已入库', label: '已完成' }
]

// 已核准供应商列表（从数据库获取）
const approvedSuppliers = ref([])

// 生成订单列表数据
function buildOrderList() {
  const year = systemStore.systemYear
  return [
    {
      orderNo: `PO-${year}-0098`,
      supplierName: '厦门宏发包装厂',
      orderDate: `${year}-01-10`,
      totalAmount: 5400.00,
      status: '已入库',
      items: [
        { name: '瓦楞纸箱(大)', spec: '60x40x30cm', qty: 200, unit: '个', price: 18, total: 3600 },
        { name: '瓦楞纸箱(中)', spec: '40x30x25cm', qty: 150, unit: '个', price: 12, total: 1800 }
      ],
      paymentTerm: '月结30天',
      deliveryTerm: 'DDP 我方仓库',
      contact: '陈经理',
      phone: '13905968888',
      address: '福建省厦门市集美区杏林工业园'
    }
  ]
}

// 订单列表
const orderList = ref(buildOrderList())

const filteredOrders = computed(() => {
  let list = orderList.value
  if (statusFilter.value !== 'all') {
    list = list.filter(o => o.status === statusFilter.value)
  }
  if (searchKeyword.value) {
    const kw = searchKeyword.value.toLowerCase()
    list = list.filter(o =>
      o.orderNo.toLowerCase().includes(kw) ||
      o.supplierName.toLowerCase().includes(kw)
    )
  }
  return list
})

// 新建订单表单
const newOrder = ref({
  orderNo: '',
  supplierId: null,
  deliveryDate: '',
  paymentTerm: '月结60天',
  deliveryTerm: 'DDP 我方仓库',
  items: [
    { name: '', spec: '', qty: 0, unit: '', price: 0, total: 0 }
  ]
})

// 当前查看的订单
const currentOrder = ref(null)

// 计算订单总金额
const orderTotal = computed(() => {
  return newOrder.value.items.reduce((sum, item) => sum + (item.total || 0), 0)
})

// 生成订单编号
function generateOrderNo() {
  const seq = String(orderList.value.length + 125).padStart(4, '0')
  return systemStore.generateOrderNo('PO-', seq)
}

// 计算交货日期（系统日期+3天）
function getDeliveryDate() {
  const date = new Date(systemStore.systemDate)
  date.setDate(date.getDate() + 3)
  return formatDate(date)
}

// 打开新建视图
function openCreateView() {
  newOrder.value = {
    orderNo: generateOrderNo(),
    supplierId: null,
    deliveryDate: getDeliveryDate(),
    paymentTerm: '月结60天',
    deliveryTerm: 'DDP 我方仓库',
    items: [{ name: '', spec: '', qty: 0, unit: '', price: 0, total: 0 }]
  }
  currentView.value = 'create'
}

// 格式化日期
function formatDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

// 计算行金额
function calcRow(item) {
  item.total = (item.qty || 0) * (item.price || 0)
}

// 添加行
function addRow() {
  newOrder.value.items.push({ name: '', spec: '', qty: 0, unit: '', price: 0, total: 0 })
}

// 删除行
function removeRow(idx) {
  newOrder.value.items.splice(idx, 1)
}

// 获取状态样式
function getStatusType(status) {
  switch (status) {
    case '已发送': return 'primary'
    case '已入库': return 'success'
    case '执行中': return 'warning'
    default: return 'info'
  }
}

// 提交订单
function submitOrder() {
  if (!newOrder.value.supplierId) {
    ElMessage.warning('请选择供应商！')
    return
  }

  const validItems = newOrder.value.items.filter(i => i.name && i.qty > 0)
  if (validItems.length === 0) {
    ElMessage.warning('请至少填写一行有效的订单明细！')
    return
  }

  // 获取供应商名称
  const supplier = approvedSuppliers.value.find(s => s.id === newOrder.value.supplierId)
  const supplierName = supplier ? supplier.name : '未知供应商'

  // 创建订单记录
  const order = {
    orderNo: newOrder.value.orderNo,
    supplierId: newOrder.value.supplierId,
    supplierName: supplierName,
    orderDate: systemStore.systemDateISO,
    deliveryDate: newOrder.value.deliveryDate,
    totalAmount: orderTotal.value,
    status: '已发送',
    paymentTerm: newOrder.value.paymentTerm,
    deliveryTerm: newOrder.value.deliveryTerm,
    items: validItems.map(i => ({ ...i })),
    contact: supplier?.contact || '李经理',
    phone: supplier?.phone || '13905961234',
    address: supplier?.address || '福建省漳州市',
    isNew: true
  }

  orderList.value.unshift(order)
  ElMessage.success('采购订单发送成功！')
  currentView.value = 'list'
}

// 查看详情
function viewDetail(row) {
  currentOrder.value = row
  currentView.value = 'detail'
}

// 打印订单
function printOrder() {
  const printContent = document.querySelector('.paper-doc')
  if (!printContent) {
    ElMessage.warning('无法获取打印内容')
    return
  }

  const printWindow = window.open('', '_blank')
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>采购订单 - ${currentOrder.value?.orderNo}</title>
      <style>
        body { font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif; padding: 40px; }
        .paper-doc { max-width: 750px; margin: 0 auto; }
        .doc-header { display: flex; justify-content: space-between; border-bottom: 3px solid #1890ff; padding-bottom: 20px; margin-bottom: 30px; }
        .company-name { color: #1890ff; margin: 0; font-size: 22px; }
        .company-en { font-size: 12px; color: #666; margin: 5px 0 0; }
        .doc-title h2 { margin: 0; font-size: 28px; color: #333; text-align: right; }
        .doc-meta { text-align: right; font-size: 13px; margin-top: 5px; }
        .doc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 30px; }
        .doc-block h4 { background: #f0f5ff; padding: 5px 10px; margin: 0 0 10px 0; font-size: 13px; border-left: 3px solid #1890ff; }
        .doc-info { font-size: 13px; line-height: 1.8; }
        .doc-items { width: 100%; border-collapse: collapse; margin-bottom: 30px; font-size: 13px; }
        .doc-items th { background: #1890ff; color: white; padding: 8px; text-align: left; }
        .doc-items td { border-bottom: 1px solid #eee; padding: 8px; }
        .doc-terms { border-top: 1px solid #eee; padding-top: 20px; font-size: 12px; color: #666; }
        .doc-stamp { position: absolute; bottom: 100px; right: 80px; width: 120px; height: 120px; border: 3px solid #d00; border-radius: 50%; color: #d00; display: flex; align-items: center; justify-content: center; transform: rotate(-15deg); font-weight: bold; opacity: 0.8; font-size: 16px; text-align: center; line-height: 1.3; }
        @media print { body { padding: 0; } .doc-stamp { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
      </style>
    </head>
    <body>
      ${printContent.outerHTML}
    </body>
    </html>
  `)
  printWindow.document.close()
  printWindow.onload = () => {
    printWindow.print()
    printWindow.onafterprint = () => printWindow.close()
  }
}

// 默认供应商数据
const defaultSuppliers = [
  { id: 1, name: '阳光生态农场', contact: '李场长', phone: '13905961234', address: '福建省漳州市漳浦县长桥镇' },
  { id: 2, name: '优质农产品合作社', contact: '张经理', phone: '13905962345', address: '福建省泉州市安溪县' },
  { id: 3, name: '绿野家庭农场', contact: '王经理', phone: '13905963456', address: '福建省龙岩市上杭县' },
  { id: 4, name: '丰收农业发展有限公司', contact: '刘经理', phone: '13905964567', address: '福建省南平市建阳区' },
  { id: 5, name: '厦门宏发包装厂', contact: '陈经理', phone: '13905968888', address: '福建省厦门市集美区杏林工业园' }
]

// 加载已核准供应商
async function loadApprovedSuppliers() {
  try {
    const result = await dbAPI.getSuppliers({ status: '合格', page_size: 100 })
    if (!result?.success) throw new Error(result?.error || '获取供应商失败')
    const items = result?.data?.items || []
    if (items.length > 0) {
      approvedSuppliers.value = items.map(s => ({
        id: s.id,
        name: s.name,
        contact: s.legal_rep || '负责人',
        phone: s.contact_phone || '13900000000',
        address: s.address || s.region || '福建省漳州市'
      }))
    } else {
      // API返回空数据，使用默认数据
      approvedSuppliers.value = defaultSuppliers
    }
  } catch (e) {
    console.warn('加载供应商列表失败，使用默认数据')
    approvedSuppliers.value = defaultSuppliers
  }
}

onMounted(() => {
  loadApprovedSuppliers()
})

// 监听系统年份变化，更新订单列表
watch(() => systemStore.systemYear, () => {
  orderList.value = buildOrderList()
  // 如果在新建订单页面，同步更新订单号和交货日期
  if (currentView.value === 'create') {
    newOrder.value.orderNo = generateOrderNo()
    newOrder.value.deliveryDate = getDeliveryDate()
  }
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
  if (currentView.value !== 'create') {
    ElMessage.info('请先进入【新建订单】页面再使用此功能！')
    godModeVisible.value = false
    return
  }

  // 选择第一个供应商（阳光生态农场）
  if (approvedSuppliers.value.length > 0) {
    newOrder.value.supplierId = approvedSuppliers.value[0].id
  }

  newOrder.value.deliveryDate = getDeliveryDate()
  newOrder.value.paymentTerm = '月结60天'
  newOrder.value.deliveryTerm = 'DDP 我方仓库'
  newOrder.value.items = [
    { name: '有机番茄', spec: '5kg/箱', qty: 50, unit: '箱', price: 120, total: 6000 },
    { name: '有机生菜', spec: '2kg/袋', qty: 100, unit: '袋', price: 35, total: 3500 }
  ]

  godModeVisible.value = false
  ElMessage.success('标准答案已自动填充完毕！')
}
</script>

<style scoped>
.po-page {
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

.filter-bar {
  display: flex;
  align-items: center;
  gap: 15px;
}

/* 表单区域 */
.form-container {
  max-width: 1000px;
  margin: 0 auto;
}

.form-section {
  margin-bottom: 30px;
}

.section-title {
  font-size: 14px;
  font-weight: bold;
  color: #1890ff;
  border-left: 3px solid #1890ff;
  padding-left: 10px;
  margin-bottom: 15px;
  background: #f0f5ff;
  padding: 8px 10px;
  border-radius: 0 4px 4px 0;
}

.header-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 30px;
}

.form-group {
  margin-bottom: 15px;
}

.form-label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: #666;
  margin-bottom: 8px;
}

.form-label .required {
  color: #ff4d4f;
}

/* 订单明细表格 */
.po-table {
  width: 100%;
  border-collapse: collapse;
  border: 1px solid #e8e8e8;
}

.po-table th {
  background: #fafafa;
  padding: 10px;
  text-align: left;
  font-size: 13px;
  color: #555;
  border-bottom: 1px solid #e8e8e8;
  font-weight: 600;
}

.po-table td {
  padding: 8px;
  border-bottom: 1px solid #e8e8e8;
  border-right: 1px solid #f0f0f0;
}

.po-table .line-no {
  text-align: center;
  color: #999;
  font-size: 12px;
}

.po-table .line-total {
  text-align: right;
  font-weight: bold;
  background: #f9f9f9;
  padding-right: 10px;
}

.po-table .line-action {
  text-align: center;
}

.btn-add-row {
  color: #1890ff;
  background: white;
  border: 1px dashed #1890ff;
  width: 100%;
  padding: 8px;
  margin-top: 10px;
  cursor: pointer;
  border-radius: 4px;
}

.btn-add-row:hover {
  background: #e6f7ff;
}

/* 底部栏 */
.footer-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.total-amount {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.amount-num {
  color: #1890ff;
  font-size: 22px;
}

/* 详情导航 */
.detail-nav {
  background: white;
  padding: 10px 20px;
  border-bottom: 1px solid #ddd;
  display: flex;
  align-items: center;
  margin-bottom: 0;
}

/* 纸张容器 */
.paper-container {
  background: #525659;
  padding: 30px;
  min-height: calc(100vh - 200px);
  display: flex;
  justify-content: center;
}

.paper-doc {
  background: white;
  width: 750px;
  padding: 40px;
  box-shadow: 0 0 15px rgba(0,0,0,0.3);
  position: relative;
  min-height: 900px;
}

/* 文档头部 */
.doc-header {
  display: flex;
  justify-content: space-between;
  border-bottom: 3px solid #1890ff;
  padding-bottom: 20px;
  margin-bottom: 30px;
}

.company-name {
  color: #1890ff;
  margin: 0;
  font-size: 22px;
}

.company-en {
  font-size: 12px;
  color: #666;
  margin: 5px 0 0;
}

.doc-title h2 {
  margin: 0;
  font-size: 28px;
  color: #333;
  text-align: right;
}

.doc-meta {
  text-align: right;
  font-size: 13px;
  margin-top: 5px;
}

/* 供应商信息网格 */
.doc-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  margin-bottom: 30px;
}

.doc-block h4 {
  background: #f0f5ff;
  padding: 5px 10px;
  margin: 0 0 10px 0;
  font-size: 13px;
  border-left: 3px solid #1890ff;
}

.doc-info {
  font-size: 13px;
  line-height: 1.8;
}

/* 订单明细表 */
.doc-items {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 30px;
  font-size: 13px;
}

.doc-items th {
  background: #1890ff;
  color: white;
  padding: 8px;
  text-align: left;
}

.doc-items td {
  border-bottom: 1px solid #eee;
  padding: 8px;
}

/* 条款 */
.doc-terms {
  border-top: 1px solid #eee;
  padding-top: 20px;
  font-size: 12px;
  color: #666;
}

/* 印章 */
.doc-stamp {
  position: absolute;
  bottom: 100px;
  right: 80px;
  width: 120px;
  height: 120px;
  border: 3px solid #d00;
  border-radius: 50%;
  color: #d00;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: rotate(-15deg);
  font-weight: bold;
  opacity: 0.8;
  font-size: 16px;
  text-align: center;
  line-height: 1.3;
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
</style>
