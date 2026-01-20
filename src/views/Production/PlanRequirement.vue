<template>
  <div class="plan-requirement page-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>生产计划需求</h2>
      <p class="subtitle">查看并录入生产计划需求信息，分析市场预测数据</p>
    </div>

    <!-- 生产计划信息 -->
    <el-card class="form-card">
      <template #header>
        <span class="card-title-bar">生产计划信息</span>
      </template>
      <el-form :model="planForm" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="生产计划名称">
              <el-input v-model="planForm.name" placeholder="请输入生产计划名称" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="计划开始日期">
              <el-date-picker
                v-model="planForm.startDate"
                type="date"
                placeholder="选择开始日期"
                style="width: 100%"
                :default-value="defaultDate"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="计划完工日期">
              <el-date-picker
                v-model="planForm.endDate"
                type="date"
                placeholder="选择完工日期"
                style="width: 100%"
                :default-value="defaultDate"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="计划标签">
              <el-select v-model="planForm.tag" placeholder="请选择计划标签" style="width: 100%">
                <el-option label="主计划" value="主计划" />
                <el-option label="辅计划" value="辅计划" />
                <el-option label="班组计划" value="班组计划" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="生产计划负责人">
              <el-input v-model="planForm.manager" placeholder="请输入负责人姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="生产计划编号">
              <el-input :value="generatedPlanNo" readonly />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="成品编号">
              <el-input :value="generatedProductNo" readonly />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <!-- 生产计划明细 -->
    <el-card class="form-card">
      <template #header>
        <div class="card-header-flex">
          <span class="card-title-bar">生产计划明细</span>
          <el-button type="primary" size="small" @click="addProductRow">
            <el-icon><Plus /></el-icon> 添加产品
          </el-button>
        </div>
      </template>
      <el-table :data="planDetails" border style="width: 100%">
        <el-table-column label="选择产品" min-width="160">
          <template #default="{ row, $index }">
            <el-select v-model="row.productId" placeholder="请选择" @change="handleProductSelect(row, $index)" filterable style="width: 100%">
              <el-option v-for="p in productOptions" :key="p.code" :label="p.name" :value="p.code" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="产品名称" min-width="140" show-overflow-tooltip />
        <el-table-column prop="code" label="产品编码" min-width="100" show-overflow-tooltip />
        <el-table-column prop="attr" label="属性" min-width="80" show-overflow-tooltip />
        <el-table-column prop="spec" label="规格" min-width="100" show-overflow-tooltip />
        <el-table-column label="计划数量" min-width="110">
          <template #default="{ row }">
            <el-input-number v-model="row.quantity" :min="0" controls-position="right" style="width: 100%" />
          </template>
        </el-table-column>
        <el-table-column prop="unit" label="单位" min-width="60" align="center" />
        <el-table-column label="获取方式" min-width="100">
          <template #default="{ row }">
            <el-select v-model="row.source" style="width: 100%">
              <el-option label="自制" value="自制" />
              <el-option label="外购" value="外购" />
              <el-option label="委外" value="委外" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="60" align="center" fixed="right">
          <template #default="{ $index }">
            <el-button type="danger" link @click="removeProductRow($index)">
              <el-icon><Delete /></el-icon>
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 市场预测表 -->
    <el-card class="form-card">
      <template #header>
        <span class="card-title-bar">市场预测表</span>
      </template>

      <!-- Tab按钮 -->
      <div class="tab-buttons">
        <el-button :type="activeTab === 'forecast' ? 'primary' : 'default'" @click="activeTab = 'forecast'">
          绿鲜源年货节市场预测表
        </el-button>
        <el-button :type="activeTab === 'distribution' ? 'primary' : 'default'" @click="activeTab = 'distribution'">
          区域市场分布与运力表
        </el-button>
        <el-button :type="activeTab === 'demand' ? 'primary' : 'default'" @click="activeTab = 'demand'">
          需求与产能参数表
        </el-button>
      </div>

      <!-- 年货节市场预测表 -->
      <div v-show="activeTab === 'forecast'" class="table-section">
        <div class="search-section">
          <el-form :inline="true" :model="forecastSearch">
            <el-form-item label="产品编号">
              <el-input v-model="forecastSearch.code" placeholder="请输入产品编号" clearable style="width: 140px" />
            </el-form-item>
            <el-form-item label="产品名称">
              <el-input v-model="forecastSearch.name" placeholder="请输入产品名称" clearable style="width: 160px" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="searchForecast"><el-icon><Search /></el-icon> 查询</el-button>
              <el-button @click="resetForecastSearch"><el-icon><RefreshLeft /></el-icon> 重置</el-button>
            </el-form-item>
          </el-form>
        </div>
        <el-table :data="filteredForecastData" stripe border>
          <el-table-column prop="code" label="产品编号" min-width="100" show-overflow-tooltip />
          <el-table-column prop="name" label="产品名称" min-width="160" show-overflow-tooltip />
          <el-table-column prop="unit" label="单位" min-width="60" align="center" />
          <el-table-column prop="t1" label="T+1" min-width="80" align="right" />
          <el-table-column prop="t2" label="T+2" min-width="80" align="right" />
          <el-table-column prop="t3" label="T+3" min-width="80" align="right" />
          <el-table-column prop="t4" label="T+4" min-width="80" align="right" />
          <el-table-column prop="t5" label="T+5" min-width="80" align="right" />
          <el-table-column label="BOM结构表" min-width="110" align="center" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link @click="showBOMModal(row)"><el-icon><View /></el-icon> 查看</el-button>
            </template>
          </el-table-column>
          <el-table-column label="库存与物流参数" min-width="135" align="center" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link @click="showInventoryModal(row)"><el-icon><View /></el-icon> 查看</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-info">共 {{ filteredForecastData.length }} 条记录</div>
      </div>

      <!-- 区域市场分布与运力表 -->
      <div v-show="activeTab === 'distribution'" class="table-section">
        <div class="search-section">
          <el-form :inline="true" :model="distributionSearch">
            <el-form-item label="产品编号">
              <el-input v-model="distributionSearch.code" placeholder="请输入产品编号" clearable style="width: 140px" />
            </el-form-item>
            <el-form-item label="配送目的地">
              <el-input v-model="distributionSearch.destination" placeholder="请输入配送目的地" clearable style="width: 140px" />
            </el-form-item>
            <el-form-item label="是否需要冷链">
              <el-select v-model="distributionSearch.coldChain" placeholder="全部" clearable style="width: 100px">
                <el-option label="是" value="是" />
                <el-option label="否" value="否" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="searchDistribution"><el-icon><Search /></el-icon> 查询</el-button>
              <el-button @click="resetDistributionSearch"><el-icon><RefreshLeft /></el-icon> 重置</el-button>
            </el-form-item>
          </el-form>
        </div>
        <el-table :data="paginatedDistributionData" stripe border>
          <el-table-column prop="code" label="产品编号" min-width="120" show-overflow-tooltip />
          <el-table-column prop="name" label="产品名称" min-width="220" show-overflow-tooltip />
          <el-table-column prop="destination" label="配送目的地" min-width="150" show-overflow-tooltip />
          <el-table-column prop="weight" label="销售权重预测" min-width="120" show-overflow-tooltip />
          <el-table-column prop="stock" label="分仓现有成品库存" min-width="150" show-overflow-tooltip />
          <el-table-column prop="time" label="运输时间" min-width="100" show-overflow-tooltip />
          <el-table-column prop="cold" label="是否需要冷链" min-width="120" align="center">
            <template #default="{ row }">
              <el-tag :type="row.cold === '是' ? 'primary' : 'info'" size="small">{{ row.cold }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-section">
          <span class="pagination-info">共 {{ filteredDistributionData.length }} 条记录</span>
          <el-pagination
            v-model:current-page="distributionPage"
            :page-size="10"
            :total="filteredDistributionData.length"
            layout="prev, pager, next"
          />
        </div>
      </div>

      <!-- 需求与产能参数表 -->
      <div v-show="activeTab === 'demand'" class="table-section">
        <div class="search-section">
          <el-form :inline="true">
            <el-form-item label="选择时间">
              <el-select v-model="selectedTime" placeholder="选择时间" style="width: 100px" @change="updateDemandData">
                <el-option v-for="i in 15" :key="i" :label="`T${i}`" :value="`T${i}`" />
              </el-select>
            </el-form-item>
          </el-form>
        </div>
        <el-table :data="currentDemandData" stripe border>
          <el-table-column prop="code" label="编号" min-width="120" show-overflow-tooltip />
          <el-table-column prop="name" label="产品名称" min-width="220" show-overflow-tooltip />
          <el-table-column prop="demand" label="市场总需求" min-width="120" align="right" show-overflow-tooltip />
          <el-table-column prop="unit" label="单位" min-width="80" align="center" />
          <el-table-column prop="capacity" label="正常产能(8小时工作制)" min-width="180" show-overflow-tooltip />
          <el-table-column prop="speed" label="产线生产速度" min-width="150" show-overflow-tooltip />
          <el-table-column label="成本决策" min-width="100" align="center" fixed="right">
            <template #default>
              <el-button type="primary" link @click="costModalVisible = true"><el-icon><View /></el-icon> 查看</el-button>
            </template>
          </el-table-column>
          <el-table-column label="物流发运" min-width="100" align="center" fixed="right">
            <template #default>
              <el-button type="primary" link @click="logisticsModalVisible = true"><el-icon><View /></el-icon> 查看</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-info">共 {{ currentDemandData.length }} 条记录</div>
      </div>
    </el-card>

    <!-- BOM结构表弹窗 -->
    <el-dialog v-model="bomModalVisible" :title="`产品BOM结构表 - ${currentProduct?.name || ''} (${currentProduct?.code || ''})`" width="900px">
      <el-table :data="currentBOMData" stripe border>
        <el-table-column prop="no" label="序号" width="80" align="center" />
        <el-table-column prop="name" label="物料名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="spec" label="规格" min-width="120" show-overflow-tooltip />
        <el-table-column prop="usage" label="单套用量" min-width="100" />
        <el-table-column prop="price" label="采购单价" min-width="120" align="right" />
        <el-table-column prop="capacity" label="产线日最大产能" min-width="150" show-overflow-tooltip />
      </el-table>
    </el-dialog>

    <!-- 库存与物流参数弹窗 -->
    <el-dialog v-model="inventoryModalVisible" :title="`库存与物流参数表 - ${currentProduct?.name || ''} (${currentProduct?.code || ''})`" width="950px">
      <el-table :data="currentInventoryData" stripe border>
        <el-table-column prop="no" label="序号" width="80" align="center" />
        <el-table-column prop="name" label="物料名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="current" label="现有库存量" min-width="120" align="right" />
        <el-table-column prop="inTransit" label="在途库存(T+3日前可到货)" min-width="200" align="right" show-overflow-tooltip />
        <el-table-column prop="safety" label="安全库存" min-width="120" align="right" />
        <el-table-column prop="leadTime" label="采购/生产提前期" min-width="150" show-overflow-tooltip />
      </el-table>
    </el-dialog>

    <!-- 成本决策参数弹窗 -->
    <el-dialog v-model="costModalVisible" title="成本决策参数表" width="700px">
      <el-table :data="costDecisionData" stripe border>
        <el-table-column prop="option" label="方案选项" min-width="150" show-overflow-tooltip />
        <el-table-column prop="standard" label="成本计算标准" min-width="150" show-overflow-tooltip />
        <el-table-column prop="note" label="备注" min-width="250" show-overflow-tooltip />
      </el-table>
    </el-dialog>

    <!-- 物流发运参数弹窗 -->
    <el-dialog v-model="logisticsModalVisible" title="物流发运参数表" width="700px">
      <el-table :data="logisticsShippingData" stripe border>
        <el-table-column prop="type" label="客户类型" min-width="150" show-overflow-tooltip />
        <el-table-column prop="quantity" label="订单量" min-width="120" align="right" />
        <el-table-column prop="requirement" label="运输要求" min-width="300" show-overflow-tooltip />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Search, RefreshLeft, View, Plus, Delete, Document } from '@element-plus/icons-vue'
import { useSystemStore } from '@/stores/system'
import { dbAPI } from '@/api/db'

const systemStore = useSystemStore()
const loading = ref(false)

// 默认日期（动态年份）
const defaultDate = computed(() => systemStore.systemDate)

// 生产计划表单
const planForm = ref({
  name: '',
  startDate: null,
  endDate: null,
  tag: '',
  manager: ''
})

// 自动生成的编号（使用动态年份）
const generatedPlanNo = computed(() => {
  const year = systemStore.systemYear
  const month = String(systemStore.FIXED_MONTH).padStart(2, '0')
  const day = String(systemStore.FIXED_DAY).padStart(2, '0')
  return `PC${year}${month}${day}0001`
})

const generatedProductNo = computed(() => {
  const year = systemStore.systemYear
  const month = String(systemStore.FIXED_MONTH).padStart(2, '0')
  const day = String(systemStore.FIXED_DAY).padStart(2, '0')
  return `FG${year}${month}${day}0001`
})

// 产品选项（从 API 加载）
const productOptions = ref([
  { code: 'Ct95221', name: '经典风味·农家优选礼盒', attr: '礼盒装', spec: '标准装', unit: '盒' },
  { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', attr: '分享装', spec: '2kg/件', unit: '件' },
  { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', attr: '进口', spec: 'JJ级/2斤', unit: '箱' },
  { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', attr: '组合装', spec: '标准套装', unit: '套' },
  { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', attr: '礼盒装', spec: '大礼包', unit: '盒' },
  { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', attr: '有机', spec: '8种蔬菜', unit: '套' },
  { code: 'Ct95227', name: '蜜香红柚·红红火火礼盒', attr: '礼盒装', spec: '4个/盒', unit: '盒' },
  { code: 'Ct95228', name: '半成品净菜组合', attr: '净菜', spec: '组合装', unit: '箱' },
  { code: 'Ct95229', name: '农家粗粮杂粮大礼包', attr: '礼盒装', spec: '大礼包', unit: '套' },
  { code: 'Ct95230', name: '野生干货菌菇礼包', attr: '干货', spec: '礼盒装', unit: '盒' }
])

// 生产计划明细
const planDetails = ref([
  { productId: '', name: '-', code: '-', attr: '-', spec: '-', quantity: 0, unit: '-', source: '自制' }
])

const addProductRow = () => {
  planDetails.value.push({ productId: '', name: '-', code: '-', attr: '-', spec: '-', quantity: 0, unit: '-', source: '自制' })
}

const removeProductRow = (index) => {
  if (planDetails.value.length > 1) {
    planDetails.value.splice(index, 1)
  }
}

const handleProductSelect = (row) => {
  const product = productOptions.value.find(p => p.code === row.productId)
  if (product) {
    row.name = product.name
    row.code = product.code
    row.attr = product.attr
    row.spec = product.spec
    row.unit = product.unit
  }
}

// Tab切换
const activeTab = ref('forecast')

// ==================== 年货节市场预测表 ====================
const forecastSearch = ref({ code: '', name: '' })

const forecastData = ref([
  { code: 'Ct95221', name: '经典风味·农家优选礼盒', unit: '盒', t1: 1850, t2: 2135, t3: 2500, t4: 2625, t5: 1888 },
  { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', unit: '件', t1: 1256, t2: 1525, t3: 1875, t4: 2353, t5: 1920 },
  { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', unit: '箱', t1: 510, t2: 708, t3: 912, t4: 905, t5: 1140 },
  { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', unit: '套', t1: 1920, t2: 1850, t3: 1672, t4: 1515, t5: 1623 },
  { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', unit: '盒', t1: 2125, t2: 2434, t3: 2155, t4: 2063, t5: 2224 },
  { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', unit: '套', t1: 705, t2: 1125, t3: 952, t4: 1050, t5: 1125 },
  { code: 'Ct95227', name: '蜜香红柚·红红火火礼盒', unit: '盒', t1: 850, t2: 1155, t3: 1210, t4: 1250, t5: 950 },
  { code: 'Ct95228', name: '半成品净菜组合', unit: '箱', t1: 3262, t2: 3325, t3: 2922, t4: 2500, t5: 1955 },
  { code: 'Ct95229', name: '农家粗粮杂粮大礼包', unit: '套', t1: 1288, t2: 1344, t3: 1524, t4: 1620, t5: 1700 },
  { code: 'Ct95230', name: '野生干货菌菇礼包', unit: '盒', t1: 82, t2: 152, t3: 200, t4: 150, t5: 140 }
])

const filteredForecastData = computed(() => {
  return forecastData.value.filter(item => {
    const codeMatch = !forecastSearch.value.code || item.code.toLowerCase().includes(forecastSearch.value.code.toLowerCase())
    const nameMatch = !forecastSearch.value.name || item.name.toLowerCase().includes(forecastSearch.value.name.toLowerCase())
    return codeMatch && nameMatch
  })
})

const searchForecast = () => {}
const resetForecastSearch = () => { forecastSearch.value = { code: '', name: '' } }

// ==================== 区域市场分布与运力表 ====================
const distributionSearch = ref({ code: '', destination: '', coldChain: '' })
const distributionPage = ref(1)

const distributionData = ref([
  { code: 'Ct95221', name: '经典风味·农家优选礼盒', destination: '广州中心仓', weight: '50%', stock: '200 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95221', name: '经典风味·农家优选礼盒', destination: '深圳分仓', weight: '30%', stock: '100 盒', time: '1.0 天', cold: '否' },
  { code: 'Ct95221', name: '经典风味·农家优选礼盒', destination: '上海分仓', weight: '20%', stock: '50 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', destination: '广州中心仓', weight: '35%', stock: '400 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', destination: '深圳分仓', weight: '25%', stock: '280 盒', time: '1.0 天', cold: '否' },
  { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', destination: '上海分仓', weight: '20%', stock: '200 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', destination: '北京分仓', weight: '20%', stock: '180 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', destination: '广州中心仓', weight: '45%', stock: '120 盒', time: '0.5 天', cold: '是' },
  { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', destination: '深圳分仓', weight: '35%', stock: '80 盒', time: '1.0 天', cold: '是' },
  { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', destination: '上海分仓', weight: '20%', stock: '50 盒', time: '0.5 天', cold: '是' },
  { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', destination: '广州中心仓', weight: '30%', stock: '150 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', destination: '杭州分仓', weight: '30%', stock: '120 盒', time: '1.5 天', cold: '否' },
  { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', destination: '深圳分仓', weight: '20%', stock: '80 盒', time: '1.0 天', cold: '否' },
  { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', destination: '成都分仓', weight: '20%', stock: '60 盒', time: '1.5 天', cold: '否' },
  { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', destination: '广州中心仓', weight: '40%', stock: '100 盒', time: '0.5 天', cold: '是' },
  { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', destination: '深圳分仓', weight: '30%', stock: '80 盒', time: '1.0 天', cold: '是' },
  { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', destination: '上海分仓', weight: '30%', stock: '60 盒', time: '0.5 天', cold: '是' },
  { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', destination: '深圳分仓', weight: '40%', stock: '80 盒', time: '1.0 天', cold: '是' },
  { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', destination: '广州中心仓', weight: '30%', stock: '60 盒', time: '0.5 天', cold: '是' },
  { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', destination: '上海分仓', weight: '15%', stock: '30 盒', time: '0.5 天', cold: '是' },
  { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', destination: '武汉分仓', weight: '15%', stock: '30 盒', time: '0.8 天', cold: '是' },
  { code: 'Ct95227', name: '蜜香红柚·红红火火礼盒', destination: '北京分仓', weight: '40%', stock: '300 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95227', name: '蜜香红柚·红红火火礼盒', destination: '深圳分仓', weight: '30%', stock: '200 盒', time: '0.8 天', cold: '否' },
  { code: 'Ct95227', name: '蜜香红柚·红红火火礼盒', destination: '广州中心仓', weight: '30%', stock: '150 盒', time: '1.0 天', cold: '否' },
  { code: 'Ct95228', name: '半成品净菜组合', destination: '广州中心仓', weight: '50%', stock: '50 盒', time: '0.5 天', cold: '是' },
  { code: 'Ct95228', name: '半成品净菜组合', destination: '深圳分仓', weight: '25%', stock: '30 盒', time: '1.0 天', cold: '是' },
  { code: 'Ct95228', name: '半成品净菜组合', destination: '上海分仓', weight: '25%', stock: '20 盒', time: '0.5 天', cold: '是' },
  { code: 'Ct95229', name: '农家粗粮杂粮大礼包', destination: '杭州分仓', weight: '30%', stock: '200 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95229', name: '农家粗粮杂粮大礼包', destination: '广州中心仓', weight: '30%', stock: '150 盒', time: '1.5 天', cold: '否' },
  { code: 'Ct95229', name: '农家粗粮杂粮大礼包', destination: '深圳分仓', weight: '20%', stock: '100 盒', time: '1.0 天', cold: '否' },
  { code: 'Ct95229', name: '农家粗粮杂粮大礼包', destination: '西安分仓', weight: '20%', stock: '80 盒', time: '2.0 天', cold: '否' },
  { code: 'Ct95230', name: '野生干货菌菇礼包', destination: '广州中心仓', weight: '40%', stock: '180 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95230', name: '野生干货菌菇礼包', destination: '深圳分仓', weight: '20%', stock: '100 盒', time: '1.0 天', cold: '否' },
  { code: 'Ct95230', name: '野生干货菌菇礼包', destination: '上海分仓', weight: '20%', stock: '80 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95230', name: '野生干货菌菇礼包', destination: '南京分仓', weight: '20%', stock: '60 盒', time: '1.0 天', cold: '否' }
])

const filteredDistributionData = computed(() => {
  return distributionData.value.filter(item => {
    const codeMatch = !distributionSearch.value.code || item.code.toLowerCase().includes(distributionSearch.value.code.toLowerCase())
    const destMatch = !distributionSearch.value.destination || item.destination.includes(distributionSearch.value.destination)
    const coldMatch = !distributionSearch.value.coldChain || item.cold === distributionSearch.value.coldChain
    return codeMatch && destMatch && coldMatch
  })
})

const paginatedDistributionData = computed(() => {
  const start = (distributionPage.value - 1) * 10
  return filteredDistributionData.value.slice(start, start + 10)
})

const searchDistribution = () => { distributionPage.value = 1 }
const resetDistributionSearch = () => {
  distributionSearch.value = { code: '', destination: '', coldChain: '' }
  distributionPage.value = 1
}

// ==================== 需求与产能参数表 ====================
const selectedTime = ref('T7')

// 需求数据（从 API 加载，包含 T1-T15）
const demandDataByTime = ref({
  'T1': [
    { code: 'Ct95221', name: '经典风味·农家优选礼盒', demand: 1850, unit: '盒', capacity: '2000套/天', speed: '250套/小时' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', demand: 1256, unit: '件', capacity: '3000件/天', speed: '375件/小时' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', demand: 510, unit: '箱', capacity: '1600箱/天', speed: '200箱/小时' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', demand: 1920, unit: '套', capacity: '3640套/天', speed: '455套/小时' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', demand: 2125, unit: '盒', capacity: '3504盒/天', speed: '438盒/小时' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', demand: 705, unit: '套', capacity: '1600套/天', speed: '200套/小时' },
    { code: 'Ct95227', name: '蜜香红柚·红红火火礼盒', demand: 850, unit: '盒', capacity: '960盒/天', speed: '120盒/小时' },
    { code: 'Ct95228', name: '半成品净菜组合', demand: 3262, unit: '箱', capacity: '2400箱/天', speed: '300箱/小时' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', demand: 1288, unit: '套', capacity: '1200套/天', speed: '150套/小时' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', demand: 82, unit: '盒', capacity: '800盒/天', speed: '100盒/小时' }
  ],
  'T7': [
    { code: 'Ct95221', name: '经典风味·农家优选礼盒', demand: 2500, unit: '盒', capacity: '2000套/天', speed: '250套/小时' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', demand: 1875, unit: '件', capacity: '3000件/天', speed: '375件/小时' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', demand: 912, unit: '箱', capacity: '1600箱/天', speed: '200箱/小时' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', demand: 1672, unit: '套', capacity: '3640套/天', speed: '455套/小时' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', demand: 2155, unit: '盒', capacity: '3504盒/天', speed: '438盒/小时' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', demand: 952, unit: '套', capacity: '1600套/天', speed: '200套/小时' },
    { code: 'Ct95227', name: '蜜香红柚·红红火火礼盒', demand: 1210, unit: '盒', capacity: '960盒/天', speed: '120盒/小时' },
    { code: 'Ct95228', name: '半成品净菜组合', demand: 2922, unit: '箱', capacity: '2400箱/天', speed: '300箱/小时' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', demand: 1524, unit: '套', capacity: '1200套/天', speed: '150套/小时' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', demand: 200, unit: '盒', capacity: '800盒/天', speed: '100盒/小时' }
  ]
})

// Seeded PRNG (mulberry32) - 确保相同种子产生相同随机序列
function mulberry32(seed) {
  let t = seed >>> 0
  return () => {
    t += 0x6D2B79F5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

// 生成 T2-T15 额外时段数据
function generateExtraTimeSlots() {
  for (let i = 2; i <= 15; i++) {
    if (!demandDataByTime.value[`T${i}`]) {
      const seed = systemStore.systemYear * 100 + i
      const rnd = mulberry32(seed)
      demandDataByTime.value[`T${i}`] = demandDataByTime.value['T1'].map(item => ({
        ...item,
        demand: Math.round(item.demand * (0.8 + rnd() * 0.4))
      }))
    }
  }
}

// 初始化时生成额外时段
generateExtraTimeSlots()

const currentDemandData = ref([...demandDataByTime.value['T7']])

const updateDemandData = () => {
  currentDemandData.value = demandDataByTime.value[selectedTime.value] || demandDataByTime.value['T1']
}

// ==================== BOM弹窗 ====================
const bomModalVisible = ref(false)
const currentProduct = ref(null)
const currentBOMData = ref([])

// BOM 数据（从 API 加载）
const bomDataMap = ref({
  'Ct95221': [
    { no: 1, name: '定制礼盒(包材)', spec: '1个', usage: '1个', price: '2元/个', capacity: '2200个' },
    { no: 2, name: '东山虾皮', spec: '250g/袋', usage: '2袋', price: '55元/袋', capacity: '10000袋' },
    { no: 3, name: '头水紫菜', spec: '100g/包', usage: '2包', price: '20元/包', capacity: '8000包' },
    { no: 4, name: '诏安富硒蛋', spec: '30枚/盒', usage: '1盒', price: '60元/盒', capacity: '5000盒' }
  ],
  'Ct95222': [
    { no: 1, name: '定制包装盒(包材)', spec: '1个', usage: '1个', price: '1.5元/个', capacity: '2500个' },
    { no: 2, name: '黄金砂糖橘', spec: '500g/袋', usage: '4袋', price: '25元/袋', capacity: '15000袋' },
    { no: 3, name: '保鲜袋', spec: '30*40cm', usage: '2个', price: '0.5元/个', capacity: '20000个' }
  ],
  'Ct95223': [
    { no: 1, name: '泡沫保温箱', spec: '1个', usage: '1个', price: '8元/个', capacity: '1500个' },
    { no: 2, name: '智利车厘子JJ级', spec: '500g/盒', usage: '4盒', price: '120元/盒', capacity: '3000盒' },
    { no: 3, name: '冰袋', spec: '500g/袋', usage: '2袋', price: '2元/袋', capacity: '10000袋' },
    { no: 4, name: '防震垫', spec: '1个', usage: '1个', price: '1元/个', capacity: '5000个' }
  ],
  'Ct95224': [
    { no: 1, name: '定制礼盒(包材)', spec: '1个', usage: '1个', price: '2元/个', capacity: '2200个' },
    { no: 2, name: '农家土鸡蛋', spec: '30枚/盒', usage: '2盒', price: '45元/盒', capacity: '6000盒' },
    { no: 3, name: '五谷杂粮包', spec: '500g/袋', usage: '3袋', price: '18元/袋', capacity: '8000袋' },
    { no: 4, name: '蛋托', spec: '30格/个', usage: '2个', price: '1.5元/个', capacity: '10000个' }
  ],
  'Ct95225': [
    { no: 1, name: '环保纸箱(包材)', spec: '1个', usage: '1个', price: '3元/个', capacity: '3000个' },
    { no: 2, name: '有机白菜', spec: '500g/份', usage: '2份', price: '8元/份', capacity: '5000份' },
    { no: 3, name: '有机萝卜', spec: '500g/份', usage: '2份', price: '6元/份', capacity: '5000份' },
    { no: 4, name: '有机青菜', spec: '300g/份', usage: '3份', price: '5元/份', capacity: '6000份' },
    { no: 5, name: '有机西红柿', spec: '500g/份', usage: '2份', price: '12元/份', capacity: '4000份' },
    { no: 6, name: '冷链保鲜袋', spec: '1个', usage: '1个', price: '2元/个', capacity: '8000个' }
  ],
  'Ct95226': [
    { no: 1, name: '竹编菜篮(包材)', spec: '1个', usage: '1个', price: '15元/个', capacity: '1200个' },
    { no: 2, name: '有机生菜', spec: '200g/份', usage: '2份', price: '8元/份', capacity: '3000份' },
    { no: 3, name: '有机菠菜', spec: '200g/份', usage: '2份', price: '7元/份', capacity: '3000份' },
    { no: 4, name: '有机芹菜', spec: '300g/份', usage: '1份', price: '6元/份', capacity: '3500份' },
    { no: 5, name: '有机小白菜', spec: '200g/份', usage: '2份', price: '5元/份', capacity: '4000份' },
    { no: 6, name: '有机油菜', spec: '200g/份', usage: '1份', price: '6元/份', capacity: '3500份' }
  ],
  'Ct95227': [
    { no: 1, name: '定制礼盒(包材)', spec: '1个', usage: '1个', price: '2.5元/个', capacity: '2000个' },
    { no: 2, name: '蜜香红柚', spec: '1.5kg/个', usage: '4个', price: '15元/个', capacity: '8000个' },
    { no: 3, name: '防震网套', spec: '1个', usage: '4个', price: '0.5元/个', capacity: '15000个' }
  ],
  'Ct95228': [
    { no: 1, name: '气调保鲜盒(包材)', spec: '1个', usage: '1个', price: '4元/个', capacity: '4000个' },
    { no: 2, name: '净菜土豆丝', spec: '300g/盒', usage: '2盒', price: '8元/盒', capacity: '10000盒' },
    { no: 3, name: '净菜芹菜段', spec: '200g/盒', usage: '2盒', price: '7元/盒', capacity: '10000盒' },
    { no: 4, name: '净菜胡萝卜片', spec: '300g/盒', usage: '2盒', price: '6元/盒', capacity: '12000盒' },
    { no: 5, name: '净菜青椒丝', spec: '200g/盒', usage: '1盒', price: '5元/盒', capacity: '12000盒' },
    { no: 6, name: '冷链保温袋', spec: '1个', usage: '1个', price: '3元/个', capacity: '8000个' }
  ],
  'Ct95229': [
    { no: 1, name: '定制礼盒(包材)', spec: '1个', usage: '1个', price: '2元/个', capacity: '2200个' },
    { no: 2, name: '黑米', spec: '500g/袋', usage: '2袋', price: '12元/袋', capacity: '8000袋' },
    { no: 3, name: '红豆', spec: '500g/袋', usage: '2袋', price: '10元/袋', capacity: '8000袋' },
    { no: 4, name: '绿豆', spec: '500g/袋', usage: '1袋', price: '9元/袋', capacity: '10000袋' },
    { no: 5, name: '燕麦', spec: '500g/袋', usage: '2袋', price: '15元/袋', capacity: '7000袋' },
    { no: 6, name: '藜麦', spec: '300g/袋', usage: '1袋', price: '20元/袋', capacity: '5000袋' }
  ],
  'Ct95230': [
    { no: 1, name: '定制礼盒(包材)', spec: '1个', usage: '1个', price: '2元/个', capacity: '2200个' },
    { no: 2, name: '野生黑木耳', spec: '100g/袋', usage: '3袋', price: '35元/袋', capacity: '3000袋' },
    { no: 3, name: '野生香菇', spec: '150g/袋', usage: '2袋', price: '40元/袋', capacity: '2500袋' },
    { no: 4, name: '松茸干', spec: '50g/袋', usage: '1袋', price: '80元/袋', capacity: '1000袋' },
    { no: 5, name: '羊肚菌', spec: '50g/袋', usage: '1袋', price: '120元/袋', capacity: '800袋' }
  ]
})

const showBOMModal = (product) => {
  currentProduct.value = product
  currentBOMData.value = bomDataMap.value[product.code] || []
  bomModalVisible.value = true
}

// ==================== 库存弹窗 ====================
const inventoryModalVisible = ref(false)
const currentInventoryData = ref([])

// 库存参数数据（从 API 加载）
const inventoryDataMap = ref({
  'Ct95221': [
    { no: 1, name: '定制礼盒', current: '300个', inTransit: '200个', safety: '100个', leadTime: '3天' },
    { no: 2, name: '东山虾皮', current: '1000袋', inTransit: '1000袋', safety: '500袋', leadTime: '2天' },
    { no: 3, name: '富硒蛋', current: '0盒', inTransit: '0盒', safety: '0盒', leadTime: '3天' },
    { no: 4, name: '紫菜', current: '0盒', inTransit: '0盒', safety: '0盒', leadTime: '3天' },
    { no: 5, name: '农家优选礼盒(成品)', current: '0套', inTransit: '0盒', safety: '0盒', leadTime: '1天(组装周期)' }
  ],
  'Ct95222': [
    { no: 1, name: '定制包装盒', current: '500个', inTransit: '300个', safety: '150个', leadTime: '3天' },
    { no: 2, name: '黄金砂糖橘', current: '2000袋', inTransit: '1500袋', safety: '800袋', leadTime: '1天' },
    { no: 3, name: '保鲜袋', current: '3000个', inTransit: '2000个', safety: '1000个', leadTime: '2天' },
    { no: 4, name: '如意分享装(成品)', current: '0件', inTransit: '0件', safety: '0件', leadTime: '1天(组装周期)' }
  ],
  'Ct95223': [
    { no: 1, name: '泡沫保温箱', current: '200个', inTransit: '150个', safety: '100个', leadTime: '3天' },
    { no: 2, name: '智利车厘子JJ级', current: '500盒', inTransit: '400盒', safety: '200盒', leadTime: '7天' },
    { no: 3, name: '冰袋', current: '1500袋', inTransit: '1000袋', safety: '500袋', leadTime: '2天' },
    { no: 4, name: '防震垫', current: '800个', inTransit: '500个', safety: '300个', leadTime: '2天' },
    { no: 5, name: '车厘子礼盒(成品)', current: '0箱', inTransit: '0箱', safety: '0箱', leadTime: '1天(组装周期)' }
  ],
  'Ct95224': [
    { no: 1, name: '定制礼盒', current: '350个', inTransit: '250个', safety: '120个', leadTime: '3天' },
    { no: 2, name: '农家土鸡蛋', current: '800盒', inTransit: '600盒', safety: '400盒', leadTime: '2天' },
    { no: 3, name: '五谷杂粮包', current: '1200袋', inTransit: '900袋', safety: '600袋', leadTime: '2天' },
    { no: 4, name: '蛋托', current: '1500个', inTransit: '1000个', safety: '500个', leadTime: '2天' },
    { no: 5, name: '五谷杂粮组合(成品)', current: '0套', inTransit: '0套', safety: '0套', leadTime: '1天(组装周期)' }
  ],
  'Ct95225': [
    { no: 1, name: '环保纸箱', current: '400个', inTransit: '300个', safety: '150个', leadTime: '3天' },
    { no: 2, name: '有机白菜', current: '600份', inTransit: '500份', safety: '300份', leadTime: '1天' },
    { no: 3, name: '有机萝卜', current: '600份', inTransit: '500份', safety: '300份', leadTime: '1天' },
    { no: 4, name: '有机青菜', current: '800份', inTransit: '700份', safety: '400份', leadTime: '1天' },
    { no: 5, name: '有机西红柿', current: '500份', inTransit: '400份', safety: '250份', leadTime: '1天' },
    { no: 6, name: '冷链保鲜袋', current: '1000个', inTransit: '800个', safety: '400个', leadTime: '2天' },
    { no: 7, name: '蔬菜大礼包(成品)', current: '0盒', inTransit: '0盒', safety: '0盒', leadTime: '1天(组装周期)' }
  ],
  'Ct95226': [
    { no: 1, name: '竹编菜篮', current: '150个', inTransit: '100个', safety: '80个', leadTime: '5天' },
    { no: 2, name: '有机生菜', current: '400份', inTransit: '300份', safety: '200份', leadTime: '1天' },
    { no: 3, name: '有机菠菜', current: '400份', inTransit: '300份', safety: '200份', leadTime: '1天' },
    { no: 4, name: '有机芹菜', current: '350份', inTransit: '280份', safety: '180份', leadTime: '1天' },
    { no: 5, name: '有机小白菜', current: '500份', inTransit: '400份', safety: '250份', leadTime: '1天' },
    { no: 6, name: '有机油菜', current: '350份', inTransit: '280份', safety: '180份', leadTime: '1天' },
    { no: 7, name: '时令蔬菜篮(成品)', current: '0套', inTransit: '0套', safety: '0套', leadTime: '1天(组装周期)' }
  ],
  'Ct95227': [
    { no: 1, name: '定制礼盒', current: '350个', inTransit: '250个', safety: '120个', leadTime: '3天' },
    { no: 2, name: '蜜香红柚', current: '1500个', inTransit: '1200个', safety: '600个', leadTime: '2天' },
    { no: 3, name: '防震网套', current: '2500个', inTransit: '2000个', safety: '1000个', leadTime: '2天' },
    { no: 4, name: '红红火火礼盒(成品)', current: '0盒', inTransit: '0盒', safety: '0盒', leadTime: '1天(组装周期)' }
  ],
  'Ct95228': [
    { no: 1, name: '气调保鲜盒', current: '600个', inTransit: '500个', safety: '300个', leadTime: '3天' },
    { no: 2, name: '净菜土豆丝', current: '1500盒', inTransit: '1200盒', safety: '700盒', leadTime: '1天' },
    { no: 3, name: '净菜芹菜段', current: '1500盒', inTransit: '1200盒', safety: '700盒', leadTime: '1天' },
    { no: 4, name: '净菜胡萝卜片', current: '1800盒', inTransit: '1500盒', safety: '800盒', leadTime: '1天' },
    { no: 5, name: '净菜青椒丝', current: '1800盒', inTransit: '1500盒', safety: '800盒', leadTime: '1天' },
    { no: 6, name: '冷链保温袋', current: '1200个', inTransit: '1000个', safety: '500个', leadTime: '2天' },
    { no: 7, name: '净菜组合(成品)', current: '0箱', inTransit: '0箱', safety: '0箱', leadTime: '1天(组装周期)' }
  ],
  'Ct95229': [
    { no: 1, name: '定制礼盒', current: '300个', inTransit: '200个', safety: '100个', leadTime: '3天' },
    { no: 2, name: '黑米', current: '1000袋', inTransit: '800袋', safety: '500袋', leadTime: '3天' },
    { no: 3, name: '红豆', current: '1000袋', inTransit: '800袋', safety: '500袋', leadTime: '3天' },
    { no: 4, name: '绿豆', current: '1200袋', inTransit: '1000袋', safety: '600袋', leadTime: '3天' },
    { no: 5, name: '燕麦', current: '900袋', inTransit: '700袋', safety: '450袋', leadTime: '3天' },
    { no: 6, name: '藜麦', current: '600袋', inTransit: '500袋', safety: '300袋', leadTime: '4天' },
    { no: 7, name: '粗粮杂粮大礼包(成品)', current: '0套', inTransit: '0套', safety: '0套', leadTime: '1天(组装周期)' }
  ],
  'Ct95230': [
    { no: 1, name: '定制礼盒', current: '300个', inTransit: '200个', safety: '100个', leadTime: '3天' },
    { no: 2, name: '野生黑木耳', current: '400袋', inTransit: '300袋', safety: '200袋', leadTime: '5天' },
    { no: 3, name: '野生香菇', current: '350袋', inTransit: '250袋', safety: '150袋', leadTime: '5天' },
    { no: 4, name: '松茸干', current: '120袋', inTransit: '100袋', safety: '60袋', leadTime: '7天' },
    { no: 5, name: '羊肚菌', current: '80袋', inTransit: '60袋', safety: '40袋', leadTime: '7天' },
    { no: 6, name: '干货菌菇礼包(成品)', current: '0盒', inTransit: '0盒', safety: '0盒', leadTime: '1天(组装周期)' }
  ]
})

const showInventoryModal = (product) => {
  currentProduct.value = product
  currentInventoryData.value = inventoryDataMap.value[product.code] || []
  inventoryModalVisible.value = true
}

// ==================== 成本决策弹窗 ====================
const costModalVisible = ref(false)
const costDecisionData = [
  { option: '自制标准成本', standard: '1元/套', note: '正常工作时间的单位人工成本' },
  { option: '加班成本', standard: '2元/套', note: '仅计算加班费（计件制）' },
  { option: '外包生产', standard: '5元/套', note: '含加工费及往返运费' }
]

// ==================== 物流发运弹窗 ====================
const logisticsModalVisible = ref(false)
const logisticsShippingData = [
  { type: '连锁超市(B端)', quantity: '1500套', requirement: '需使用4.2米冷链专车，批量发货' },
  { type: '电商散单(C端)', quantity: '1000套', requirement: '需对接快递公司，小件发货' }
]

// ==================== 数据加载 ====================
async function loadData() {
  loading.value = true
  try {
    // 加载产品选项
    const productsRes = await dbAPI.getSimPlanProducts()
    if (productsRes.success && productsRes.data) {
      const products = productsRes.data.items || productsRes.data || []
      if (Array.isArray(products) && products.length > 0) {
        productOptions.value = products.map(p => ({
          code: p.product_code,
          name: p.product_name,
          spec: p.unit || '盒'
        }))
      }
    }

    // 加载市场预测数据
    const forecastsRes = await dbAPI.getSimPlanForecast()
    if (forecastsRes.success && forecastsRes.data) {
      const forecasts = forecastsRes.data.items || forecastsRes.data || []
      if (Array.isArray(forecasts) && forecasts.length > 0) {
        forecastData.value = forecasts.map(f => ({
          code: f.product_code,
          name: f.product_name,
          unit: f.unit,
          t1: f.t1,
          t2: f.t2,
          t3: f.t3,
          t4: f.t4,
          t5: f.t5
        }))
      }
    }

    // 加载区域分布数据
    const distributionsRes = await dbAPI.getSimPlanDistribution()
    if (distributionsRes.success && distributionsRes.data) {
      const distributions = distributionsRes.data.items || distributionsRes.data || []
      if (Array.isArray(distributions) && distributions.length > 0) {
        distributionData.value = distributions.map(d => ({
          code: d.product_code,
          name: d.product_name,
          destination: d.destination,
          weight: d.weight,
          stock: d.stock,
          time: d.transport_time,
          cold: d.cold_chain
        }))
      }
    }

    // 加载需求与产能数据
    const demandsRes = await dbAPI.getSimPlanDemand()
    if (demandsRes.success && demandsRes.data) {
      const demands = demandsRes.data.items || demandsRes.data || []
      if (Array.isArray(demands) && demands.length > 0) {
        // 按时间段分组
        const grouped = {}
        demands.forEach(d => {
          const time = d.time_period
          if (!grouped[time]) grouped[time] = []
          grouped[time].push({
            code: d.product_code,
            name: d.product_name,
            demand: d.demand,
            unit: d.unit,
            capacity: d.capacity,
            speed: d.speed
          })
        })
        // 更新 demandDataByTime
        Object.keys(grouped).forEach(time => {
          demandDataByTime.value[time] = grouped[time]
        })
      }
    }

    // 生成额外时段数据
    generateExtraTimeSlots()
    updateDemandData()
  } catch (error) {
    console.error('加载计划需求数据失败:', error)
    // 失败时使用已初始化的默认数据
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.page-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  font-size: 22px;
  font-weight: 500;
  color: #303133;
  margin: 0;
}

.page-header .subtitle {
  font-size: 14px;
  color: #606266;
  margin-top: 8px;
}

.form-card {
  margin-bottom: 20px;
}

:deep(.el-card) {
  border-radius: 8px;
  border: none;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.card-title-bar {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  padding-left: 10px;
  border-left: 3px solid #1890ff;
}

.card-header-flex {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tab-buttons {
  margin-bottom: 16px;
  display: flex;
  gap: 12px;
}

.table-section {
  margin-top: 16px;
}

.section-title {
  font-size: 15px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 12px;
  padding-left: 10px;
  border-left: 3px solid #1890ff;
}

.search-section {
  margin-bottom: 12px;
}

.search-section :deep(.el-form-item) {
  margin-bottom: 0;
}

.pagination-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16px;
}

.pagination-info {
  font-size: 13px;
  color: #606266;
  margin-top: 12px;
}

:deep(.el-card__header) {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

:deep(.el-card__body) {
  padding: 20px;
}
</style>
