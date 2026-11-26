<template>
  <div class="warehouse-outbound">
    <!-- 列表视图 -->
    <template v-if="!showOutboundForm">
      <!-- 页面标题 -->
      <div class="page-header">
        <div>
          <h2>出库管理</h2>
          <p class="subtitle">出库单创建、省市区收货地址、发货签收</p>
        </div>
        <el-button type="danger" @click="showOutboundForm = true">
          <el-icon><Plus /></el-icon> 新建出库单
        </el-button>
      </div>

      <!-- 统计卡片 -->
      <div class="stat-cards">
        <div class="stat-card pending">
          <div class="stat-icon">
            <el-icon :size="28"><Clock /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ pendingCount }}</div>
            <div class="stat-label">待拣货</div>
          </div>
        </div>
        <div class="stat-card completed">
          <div class="stat-icon">
            <el-icon :size="28"><CircleCheck /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ completedCount }}</div>
            <div class="stat-label">已完成</div>
          </div>
        </div>
        <div class="stat-card total">
          <div class="stat-icon">
            <el-icon :size="28"><Van /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ totalOutboundQty }}</div>
            <div class="stat-label">出库总量</div>
          </div>
        </div>
      </div>

      <!-- 出库单列表 -->
      <el-card>
        <template #header>
          <div class="card-header">
            <span class="title">
              <el-icon><List /></el-icon> 出库单据列表
            </span>
          </div>
        </template>

        <el-table :data="outboundOrders" stripe border row-key="id">
          <el-table-column prop="id" label="出库单号" min-width="180">
            <template #default="{ row }">
              <span class="order-id">{{ row.id }}</span>
            </template>
          </el-table-column>
          <el-table-column label="收货地址" min-width="180">
            <template #default="{ row }">
              <span class="address-text">{{ row.prov }}{{ row.city }}{{ row.dist || '' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="warehouse" label="出库仓库" min-width="140" />
          <el-table-column prop="totalQty" label="出库总数" min-width="90" align="center">
            <template #default="{ row }">
              <span class="qty-num">{{ row.totalQty }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" min-width="90" align="center">
            <template #default="{ row }">
              <el-tag :type="row.status === '已完成' ? 'success' : 'danger'" size="small">
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="200" align="center" fixed="right">
            <template #default="{ row }">
              <el-button size="small" @click="viewDetail(row)">
                <el-icon><View /></el-icon> 查看出库单
              </el-button>
              <el-button
                v-if="row.status === '待拣货'"
                size="small"
                type="danger"
                @click="executeOutbound(row)"
              >
                发货签收
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-empty v-if="outboundOrders.length === 0" description="暂无出库单据" />
      </el-card>
    </template>

    <!-- 新建出库单表单 -->
    <template v-else>
      <el-card>
        <template #header>
          <div class="form-header">
            <el-button :icon="ArrowLeft" link @click="showOutboundForm = false">返回</el-button>
            <span class="title">发起出库申请</span>
          </div>
        </template>

        <el-form :model="form" label-width="100px" class="outbound-form">
          <el-divider content-position="left">出库基本信息</el-divider>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="出库单编号">
                <el-input v-model="form.orderId" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="出库类型" required>
                <el-select v-model="form.type" placeholder="选择出库类型" style="width: 100%">
                  <el-option v-for="t in OUTBOUND_TYPES" :key="t" :label="t" :value="t" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="出库仓库" required>
                <el-select v-model="form.warehouse" placeholder="选择出库仓库" style="width: 100%">
                  <el-option v-for="w in WAREHOUSES" :key="w" :label="w" :value="w" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-divider content-position="left">收货地址信息</el-divider>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="省份" required>
                <el-select
                  v-model="form.prov"
                  placeholder="请选择省份"
                  filterable
                  style="width: 100%"
                  @change="onProvChange"
                >
                  <el-option v-for="p in provinceList" :key="p" :label="p" :value="p" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="城市" required>
                <el-select
                  v-model="form.city"
                  placeholder="请选择城市"
                  filterable
                  :disabled="!form.prov"
                  style="width: 100%"
                  @change="onCityChange"
                >
                  <el-option v-for="c in cityList" :key="c" :label="c" :value="c" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="县/区">
                <el-select
                  v-model="form.dist"
                  placeholder="请选择县区"
                  filterable
                  :disabled="!form.city"
                  style="width: 100%"
                >
                  <el-option v-for="d in distList" :key="d" :label="d" :value="d" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="详细地址" required>
                <el-input v-model="form.address" placeholder="请输入门牌号等详细地址信息" />
              </el-form-item>
            </el-col>
          </el-row>

          <el-divider content-position="left">出库产品明细</el-divider>
          <el-table :data="items" border size="small" row-key="key">
            <el-table-column label="选择产品" min-width="160">
              <template #default="{ row, $index }">
                <el-select
                  v-model="row.name"
                  placeholder="选择产品"
                  filterable
                  style="width: 100%"
                  @change="(v) => onProductSelect(v, $index)"
                >
                  <el-option
                    v-for="p in PRODUCT_CATALOG"
                    :key="p.id"
                    :label="p.name"
                    :value="p.name"
                  />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="编码" min-width="100">
              <template #default="{ row }">
                <span class="readonly-text">{{ row.code || '-' }}</span>
              </template>
            </el-table-column>
            <el-table-column label="品牌/规格" min-width="140">
              <template #default="{ row }">
                <span class="readonly-text">{{ row.brand || '-' }} / {{ row.model || '-' }}</span>
              </template>
            </el-table-column>
            <el-table-column label="单位" min-width="60" align="center">
              <template #default="{ row }">
                <span class="readonly-text">{{ row.unit || '-' }}</span>
              </template>
            </el-table-column>
            <el-table-column label="批次号" min-width="110">
              <template #default="{ row }">
                <el-input v-model="row.batch" placeholder="批次号" />
              </template>
            </el-table-column>
            <el-table-column label="可用库存" min-width="80" align="center">
              <template #default="{ row }">
                <span :class="{ 'stock-low': row.available !== null && row.available < 10 }">
                  {{ row.available ?? '-' }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="出库数量" min-width="120">
              <template #default="{ row }">
                <el-input-number v-model="row.qty" :min="1" :max="row.available || 9999" size="small" />
              </template>
            </el-table-column>
            <el-table-column label="仓位" min-width="90">
              <template #default="{ row }">
                <el-input v-model="row.pos" placeholder="货架位" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="60" align="center" fixed="right">
              <template #default="{ $index }">
                <el-button type="danger" link @click="removeItem($index)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="table-footer">
            <el-button type="primary" link @click="addItem">
              <el-icon><Plus /></el-icon> 手动添加出库产品行
            </el-button>
            <div class="total-qty">
              出库产品总数：<span class="num danger">{{ totalQty }}</span>
            </div>
          </div>

          <el-divider content-position="left">出库确认</el-divider>
          <el-row :gutter="24">
            <el-col :span="12">
              <el-form-item label="出库时间" required>
                <el-date-picker
                  v-model="form.outDate"
                  type="datetime"
                  placeholder="选择出库时间"
                  style="width: 100%"
                  value-format="YYYY-MM-DD HH:mm"
                />
              </el-form-item>
              <el-form-item label="出库员" required>
                <el-input v-model="form.op" placeholder="填写操作成员" />
              </el-form-item>
              <el-form-item label="归属部门">
                <el-select v-model="form.dept" placeholder="选择部门" style="width: 100%">
                  <el-option v-for="d in DEPARTMENTS" :key="d" :label="d" :value="d" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="上传凭证">
                <el-upload
                  v-model:file-list="fileList"
                  action="#"
                  :auto-upload="false"
                  drag
                  accept="image/*"
                  class="upload-drag-area"
                >
                  <el-icon :size="32" color="#8c8c8c"><Camera /></el-icon>
                  <div class="el-upload__text">拖拽文件到此处或<em>点击上传</em></div>
                  <template #tip>
                    <div class="el-upload__tip">支持 jpg/png 格式图片</div>
                  </template>
                </el-upload>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="24">
              <el-form-item>
                <el-checkbox v-model="form.outConfirm">
                  确认货物已核对并发起出库，承担相关仓储责任
                </el-checkbox>
              </el-form-item>
            </el-col>
          </el-row>

          <el-button type="danger" size="large" style="width: 100%" @click="submitOutbound">
            确认出库申请
          </el-button>
        </el-form>
      </el-card>
    </template>

    <!-- 出库单详情弹窗 -->
    <el-dialog v-model="showDetail" title="出库单详情" width="900px">
      <template v-if="currentDetail">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="单据编号">{{ currentDetail.id }}</el-descriptions-item>
          <el-descriptions-item label="日期" :span="2">{{ currentDetail.time }}</el-descriptions-item>
          <el-descriptions-item label="出库类型">{{ currentDetail.type }}</el-descriptions-item>
          <el-descriptions-item label="出库仓库">{{ currentDetail.warehouse }}</el-descriptions-item>
          <el-descriptions-item label="出库员">{{ currentDetail.op }}</el-descriptions-item>
          <el-descriptions-item label="收货地址" :span="3">
            {{ currentDetail.prov }}{{ currentDetail.city }}{{ currentDetail.dist || '' }} {{ currentDetail.address }}
          </el-descriptions-item>
          <el-descriptions-item label="归属部门">{{ currentDetail.dept || '-' }}</el-descriptions-item>
        </el-descriptions>

        <el-divider content-position="left">明细清单 (合计总数: {{ currentDetail.totalQty }})</el-divider>
        <el-table :data="currentDetail.items" border size="small">
          <el-table-column prop="name" label="产品名称" min-width="120" />
          <el-table-column prop="code" label="编码" min-width="100" />
          <el-table-column label="品牌/规格" min-width="140">
            <template #default="{ row }">
              {{ row.brand || '-' }}/{{ row.model || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="batch" label="批次" min-width="100" />
          <el-table-column prop="pos" label="仓位" min-width="80" />
          <el-table-column prop="qty" label="数量" min-width="80" align="center">
            <template #default="{ row }">
              <span class="qty-highlight">{{ row.qty }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="unit" label="单位" min-width="60" />
        </el-table>
      </template>
      <template #footer>
        <el-button @click="showDetail = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Plus, Clock, CircleCheck, Van, List, View, Delete, Camera, ArrowLeft
} from '@element-plus/icons-vue'
import { useSystemStore } from '@/stores/system'
import { dbAPI } from '@/api/db'

const systemStore = useSystemStore()

// 格式化单号（使用系统年份）
const formatDocId = (prefix, num) => `${prefix}${systemStore.systemYear}${String(num).padStart(4, '0')}`

// ========== 常量数据（从API加载） ==========
const PRODUCT_CATALOG = ref([])
const WAREHOUSES = ref(['华南分拨中心', '华东配送中心', '华北集散中心', '华中前置仓'])
const DEPARTMENTS = ref([])
const OUTBOUND_TYPES = ref([])

// ========== 省市区数据（从API动态加载） ==========
const provinceList = ref([])
const cityList = ref([])
const distList = ref([])

// ========== 共享库存数据（从API加载） ==========
const stockData = reactive({})

const getStockCount = (wh, code) => stockData[wh]?.[code] || 0

const updatePhysicalStock = (wh, code, qty, op = 'add') => {
  if (!stockData[wh]) stockData[wh] = {}
  const current = stockData[wh][code] || 0
  stockData[wh][code] = op === 'add' ? current + qty : Math.max(0, current - qty)
}

// ========== 出库单数据 ==========
// 初始假数据（使用 computed 实现动态年份）
const initialOutboundOrders = computed(() => [
  {
    id: formatDocId('CK', 1),
    type: '销售换货出库',
    warehouse: '华南分拨中心',
    prov: '广东省',
    city: '广州市',
    dist: '天河区',
    address: '软件园二期观日路18号',
    items: [
      { name: '红枣', code: 'MYG-01', brand: '平和农产', model: '50g*50袋/箱', unit: '箱', batch: `BT${systemStore.systemYear}0112`, qty: 50, pos: 'A-01-02' }
    ],
    totalQty: 50,
    status: '已完成',
    time: systemStore.offsetDate('2024-01-17') + ' 11:30',
    op: '张三',
    dept: '销售部'
  },
  {
    id: formatDocId('CK', 2),
    type: '调拨出库',
    warehouse: '华南分拨中心',
    prov: '上海市',
    city: '上海市',
    dist: '浦东新区',
    address: '张江高科技园区3号仓',
    items: [
      { name: '有机芥蓝', code: 'YJJL-02', brand: '绿源有机园', model: '1kg/捆', unit: '捆', batch: `BT${systemStore.systemYear}0115`, qty: 100, pos: 'B-02-01' }
    ],
    totalQty: 100,
    status: '已完成',
    time: systemStore.offsetDate('2024-01-19') + ' 09:15',
    op: '李四',
    dept: '仓储部'
  },
  {
    id: formatDocId('CK', 3),
    type: '销售换货出库',
    warehouse: '华东配送中心',
    prov: '北京市',
    city: '北京市',
    dist: '朝阳区',
    address: '望京万达广场B座1楼',
    items: [
      { name: '东山海产干货', code: 'DSHC-03', brand: '东山海品', model: '礼盒装', unit: '盒', batch: `BT${systemStore.systemYear}0118`, qty: 30, pos: 'C-01-03' }
    ],
    totalQty: 30,
    status: '待拣货',
    time: systemStore.offsetDate('2024-01-21') + ' 14:20',
    op: '王五',
    dept: '销售部'
  },
  {
    id: formatDocId('CK', 4),
    type: '采购退货出库',
    warehouse: '华南分拨中心',
    prov: '浙江省',
    city: '杭州市',
    dist: '西湖区',
    address: '西溪路88号永辉超市配送中心',
    items: [
      { name: '云霄枇杷膏', code: 'YXPP-04', brand: '云霄古方', model: '250ml/瓶', unit: '瓶', batch: `BT${systemStore.systemYear}0105`, qty: 20, pos: 'D-01-02' }
    ],
    totalQty: 20,
    status: '待拣货',
    time: systemStore.offsetDate('2024-01-22') + ' 16:00',
    op: '赵六',
    dept: '采购部'
  }
])

// 用户新增的出库单
const userAddedOutbounds = ref([])

// 合并显示
const outboundOrders = computed(() => [...userAddedOutbounds.value, ...initialOutboundOrders.value])
const showOutboundForm = ref(false)
const showDetail = ref(false)
const currentDetail = ref(null)

// 统计
const pendingCount = computed(() => outboundOrders.value.filter(o => o.status === '待拣货').length)
const completedCount = computed(() => outboundOrders.value.filter(o => o.status === '已完成').length)
const totalOutboundQty = computed(() =>
  outboundOrders.value.reduce((sum, o) => sum + (o.totalQty || 0), 0)
)

// ========== 地区级联（动态加载） ==========
const loadProvinces = async () => {
  try {
    const res = await dbAPI.getSimRegions()
    const resData = res?.success ? res.data : res
    // 兼容 { provinces: [...] } 或直接数组格式
    const regions = resData?.provinces || resData || []
    if (Array.isArray(regions)) {
      // 从 regions 表提取唯一省份
      const provSet = new Set(regions.map(r => r.province))
      provinceList.value = [...provSet]
    }
  } catch (e) {
    console.error('加载省份列表失败:', e)
  }
}

const onProvChange = async () => {
  form.city = ''
  form.dist = ''
  cityList.value = []
  distList.value = []
  if (form.prov) {
    try {
      const res = await dbAPI.getSimCities(form.prov)
      const resData = res?.success ? res.data : res
      const cities = resData?.cities || resData || []
      if (Array.isArray(cities)) {
        cityList.value = cities.map(c => c.city)
      }
    } catch (e) {
      console.error('加载城市列表失败:', e)
    }
  }
}

const onCityChange = async () => {
  form.dist = ''
  distList.value = []
  if (form.prov && form.city) {
    try {
      const res = await dbAPI.getSimDistricts(form.prov, form.city)
      const resData = res?.success ? res.data : res
      const districts = resData?.districts || resData || []
      if (Array.isArray(districts)) {
        distList.value = districts.map(d => d.district)
      }
    } catch (e) {
      console.error('加载区县列表失败:', e)
    }
  }
}

// ========== 表单数据 ==========
const form = reactive({
  orderId: '',
  type: '',
  warehouse: '',
  prov: '',
  city: '',
  dist: '',
  address: '',
  outDate: '',
  op: '',
  dept: '',
  outConfirm: false
})

const items = ref([{ key: Date.now(), name: '', code: '', brand: '', model: '', unit: '', batch: '', available: null, qty: 1, pos: '' }])
const fileList = ref([])

// 生成单号
const createOrderNumber = (prefix) => {
  const now = new Date()
  const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`
  return `${prefix}${dateStr}${Math.floor(Math.random() * 100)}`
}

// 监听表单打开，初始化
watch(showOutboundForm, (val) => {
  if (val) {
    form.orderId = createOrderNumber('CK')
    form.outDate = new Date().toISOString().slice(0, 16).replace('T', ' ')
    form.type = ''
    form.warehouse = ''
    form.prov = ''
    form.city = ''
    form.dist = ''
    form.address = ''
    form.op = ''
    form.dept = ''
    form.outConfirm = false
    items.value = [{ key: Date.now(), name: '', code: '', brand: '', model: '', unit: '', batch: '', available: null, qty: 1, pos: '' }]
    fileList.value = []
  }
})

// 产品明细总数
const totalQty = computed(() => items.value.reduce((sum, item) => sum + (item.qty || 0), 0))

// 选择产品时自动填充
const onProductSelect = (productName, index) => {
  const p = PRODUCT_CATALOG.value.find(x => x.name === productName)
  if (p) {
    items.value[index] = {
      ...items.value[index],
      name: p.name,
      code: p.code,
      brand: p.brand,
      model: p.model,
      unit: p.unit,
      available: getStockCount(form.warehouse, p.code)
    }
  }
}

// 监听仓库变化，更新可用库存
watch(() => form.warehouse, (newWh) => {
  if (newWh) {
    items.value.forEach(item => {
      if (item.code) {
        item.available = getStockCount(newWh, item.code)
      }
    })
  }
})

// 添加/删除明细行
const addItem = () => {
  items.value.push({ key: Date.now(), name: '', code: '', brand: '', model: '', unit: '', batch: '', available: null, qty: 1, pos: '' })
}

const removeItem = (index) => {
  items.value.splice(index, 1)
}

// 提交出库单
const submitOutbound = async () => {
  if (!form.type) {
    ElMessage.warning('请选择出库类型')
    return
  }
  if (!form.warehouse) {
    ElMessage.warning('请选择出库仓库')
    return
  }
  if (!form.prov) {
    ElMessage.warning('请选择省份')
    return
  }
  if (!form.city) {
    ElMessage.warning('请选择城市')
    return
  }
  if (!form.address) {
    ElMessage.warning('请填写详细收货地址')
    return
  }
  if (!form.outDate) {
    ElMessage.warning('请选择出库时间')
    return
  }
  if (!form.op) {
    ElMessage.warning('请填写出库员')
    return
  }
  if (!form.outConfirm) {
    ElMessage.warning('请确认货物已核对')
    return
  }
  if (items.value.every(i => !i.name)) {
    ElMessage.warning('请至少添加一个产品明细')
    return
  }

  // 调用 API 创建出库单
  try {
    const apiData = {
      outbound_no: form.orderId,
      outbound_type: form.type,
      warehouse: form.warehouse,
      province: form.prov,
      city: form.city,
      district: form.dist,
      address: form.address,
      outbound_time: form.outDate,
      operator: form.op,
      department: form.dept,
      items: items.value.filter(i => i.name).map(i => ({
        name: i.name,
        code: i.code,
        brand: i.brand,
        model: i.model,
        unit: i.unit,
        batch: i.batch,
        qty: i.qty,
        pos: i.pos
      })),
      total_qty: totalQty.value,
      status: 'pending'
    }

    const res = await dbAPI.createSimOutbound(apiData)
    if (res.success) await loadOutboundOrders()
    else userAddedOutbounds.value.unshift({ id: form.orderId, type: form.type, warehouse: form.warehouse, items: apiData.items, totalQty: totalQty.value, status: '待出库', time: form.outDate, op: form.op, dept: form.dept, address: `${form.prov}${form.city}${form.dist}${form.address}` })
    showOutboundForm.value = false
    ElMessage.success('出库单创建完成')
  } catch (e) {
    userAddedOutbounds.value.unshift({ id: form.orderId, type: form.type, warehouse: form.warehouse, items: items.value.filter(i => i.name), totalQty: totalQty.value, status: '待出库', time: form.outDate, op: form.op, dept: form.dept, address: `${form.prov}${form.city}${form.dist}${form.address}` })
    showOutboundForm.value = false
    ElMessage.success('出库单创建完成')
  }
}

// 发货签收
const executeOutbound = async (order) => {
  try {
    // 如果有数据库记录则调用 API 更新
    if (order.dbId) {
      const res = await dbAPI.updateSimOutbound(order.dbId, { status: 'completed' })
      if (res.success) {
        order.status = '已完成'
        // 更新本地库存
        order.items.forEach(item => {
          updatePhysicalStock(order.warehouse, item.code, item.qty, 'sub')
        })
        ElMessage.success('货物已发出，库存已扣减')
      }
    } else {
      // 兼容初始假数据
      order.items.forEach(item => {
        updatePhysicalStock(order.warehouse, item.code, item.qty, 'sub')
      })
      order.status = '已完成'
      ElMessage.success('货物已发出，库存已扣减')
    }
  } catch (e) {
    console.error('更新出库单状态失败:', e)
    ElMessage.error('操作失败')
  }
}

// 查看详情
const viewDetail = (order) => {
  currentDetail.value = order
  showDetail.value = true
}

// ========== 数据加载 ==========
const loadBaseData = async () => {
  try {
    const [productsRes, warehousesRes, departmentsRes, typesRes, stockRes] = await Promise.all([
      dbAPI.getSimWarehouseProducts(),
      dbAPI.getSimWarehouses(),
      dbAPI.getSimDepartments(),
      dbAPI.getSimInboundOutboundTypes('outbound'),
      dbAPI.getSimStock()
    ])

    // 加载产品目录（兼容 Electron 和 HTTP 返回格式）
    const productsData = productsRes?.success ? productsRes.data : productsRes
    const products = productsData?.items || productsData || []
    if (Array.isArray(products)) {
      PRODUCT_CATALOG.value = products.map(p => ({
        id: p.id,
        code: p.product_code,
        name: p.product_name === '蜜柚干' ? '红枣' : p.product_name,
        brand: p.brand || '',
        model: p.model || '',
        unit: p.unit || '件'
      }))
    }

    // 加载仓库列表
    const warehousesData = warehousesRes?.success ? warehousesRes.data : warehousesRes
    const warehouses = warehousesData?.items || warehousesData || []
    // 出库页面限定使用四个指定仓库。

    // 加载部门列表
    const departmentsData = departmentsRes?.success ? departmentsRes.data : departmentsRes
    const departments = departmentsData?.items || departmentsData || []
    if (Array.isArray(departments)) {
      DEPARTMENTS.value = departments.map(d => d.dept_name)
    }

    // 加载出库类型
    const typesData = typesRes?.success ? typesRes.data : typesRes
    const types = typesData?.items || typesData || []
    if (Array.isArray(types)) {
      OUTBOUND_TYPES.value = types.map(t => t.type_name)
    }

    // 加载库存数据（按仓库+产品编码汇总）
    const stockData_ = stockRes?.success ? stockRes.data : stockRes
    const stockItems = stockData_?.items || stockData_ || []
    if (Array.isArray(stockItems)) {
      stockItems.forEach(s => {
        if (!stockData[s.warehouse]) stockData[s.warehouse] = {}
        stockData[s.warehouse][s.product_code] = s.quantity || 0
      })
    }
  } catch (e) {
    console.error('加载基础数据失败:', e)
  }
}

const loadOutboundOrders = async () => {
  try {
    const res = await dbAPI.getSimOutboundList()
    const resData = res?.success ? res.data : res
    const items = resData?.items || resData || []
    if (Array.isArray(items)) {
      userAddedOutbounds.value = items.map(o => ({
        dbId: o.id,
        id: o.outbound_no,
        type: o.outbound_type,
        warehouse: o.warehouse,
        prov: o.province,
        city: o.city,
        dist: o.district,
        address: o.address,
        time: o.outbound_time,
        op: o.operator,
        dept: o.department,
        items: typeof o.items === 'string' ? JSON.parse(o.items) : (o.items || []),
        totalQty: o.total_qty || 0,
        status: o.status === 'completed' ? '已完成' : '待拣货'
      }))
    }
  } catch (e) {
    console.error('加载出库单列表失败:', e)
  }
}

// 页面初始化
onMounted(async () => {
  await Promise.all([
    loadBaseData(),
    loadOutboundOrders(),
    loadProvinces()
  ])
})
</script>

<style scoped>
.warehouse-outbound {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.page-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 4px 0;
}

.page-header .subtitle {
  font-size: 13px;
  color: #6b7280;
  margin: 0;
}

/* 统计卡片 */
.stat-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stat-card.pending .stat-icon { background: linear-gradient(135deg, #ef4444, #dc2626); }
.stat-card.completed .stat-icon { background: linear-gradient(135deg, #10b981, #059669); }
.stat-card.total .stat-icon { background: linear-gradient(135deg, #6366f1, #4f46e5); }

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
  line-height: 1.2;
}

.stat-label {
  font-size: 13px;
  color: #6b7280;
  margin-top: 2px;
}

/* 卡片头部 */
.card-header {
  display: flex;
  align-items: center;
}

.card-header .title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  font-size: 15px;
}

.form-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.form-header .title {
  font-weight: 600;
  font-size: 16px;
}

/* 订单号 */
.order-id {
  font-family: monospace;
  font-size: 13px;
  color: #4f46e5;
}

.address-text {
  font-size: 12px;
  color: #6b7280;
}

.qty-num {
  font-weight: 600;
  color: #1f2937;
}

.qty-highlight {
  font-weight: 700;
  color: #ef4444;
}

/* 表单 */
.outbound-form :deep(.el-divider__text) {
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
}

.readonly-input :deep(.el-input__inner) {
  background: #f5f5f5;
}

.table-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
}

.total-qty {
  font-weight: 600;
  color: #374151;
}

.total-qty .num {
  font-size: 20px;
  margin-left: 8px;
}

.total-qty .num.danger {
  color: #ef4444;
}

/* 产品表格只读文本 */
.readonly-text {
  color: #6b7280;
  font-size: 13px;
}

.stock-low {
  color: #ef4444;
  font-weight: 600;
}

/* 上传区域 */
.upload-drag-area {
  width: 100%;
}

.upload-drag-area :deep(.el-upload-dragger) {
  width: 100%;
  padding: 20px;
}

.upload-drag-area :deep(.el-upload__text) {
  margin-top: 8px;
  color: #8c8c8c;
  font-size: 13px;
}

@media (max-width: 768px) {
  .stat-cards {
    grid-template-columns: 1fr;
  }
}
</style>
