<template>
  <div class="plan-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>生产计划管理</h2>
      <p class="subtitle">查看年货节市场预测及区域市场分布数据</p>
    </div>

    <!-- Tab切换 -->
    <div class="tab-buttons">
      <el-button
        :type="activeTab === 'forecast' ? 'primary' : 'default'"
        @click="activeTab = 'forecast'"
      >
        年货节市场预测表
      </el-button>
      <el-button
        :type="activeTab === 'distribution' ? 'primary' : 'default'"
        @click="activeTab = 'distribution'"
      >
        区域市场分布与运力表
      </el-button>
    </div>

    <!-- 年货节市场预测表 -->
    <el-card v-show="activeTab === 'forecast'" class="table-card">
      <div class="card-title">
        <span class="title-bar">"绿鲜源"年货节市场预测表</span>
      </div>

      <!-- 查询区域 -->
      <div class="search-section">
        <el-form :inline="true" :model="forecastSearch">
          <el-form-item label="产品编号">
            <el-input v-model="forecastSearch.code" placeholder="请输入产品编号" clearable style="width: 160px" />
          </el-form-item>
          <el-form-item label="产品名称">
            <el-input v-model="forecastSearch.name" placeholder="请输入产品名称" clearable style="width: 180px" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchForecast">
              <el-icon><Search /></el-icon> 查询
            </el-button>
            <el-button @click="resetForecastSearch">
              <el-icon><RefreshLeft /></el-icon> 重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 数据表格 -->
      <el-table :data="filteredForecastData" stripe border style="width: 100%">
        <el-table-column prop="code" label="产品编号" min-width="100" />
        <el-table-column prop="name" label="产品名称" min-width="200" />
        <el-table-column prop="unit" label="单位" min-width="60" align="center" />
        <el-table-column prop="t1" label="T+1" min-width="80" align="right" />
        <el-table-column prop="t2" label="T+2" min-width="80" align="right" />
        <el-table-column prop="t3" label="T+3" min-width="80" align="right" />
        <el-table-column prop="t4" label="T+4" min-width="80" align="right" />
        <el-table-column prop="t5" label="T+5" min-width="80" align="right" />
        <el-table-column label="BOM结构表" min-width="100" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="showBOMModal(row)">
              <el-icon><View /></el-icon> 查看
            </el-button>
          </template>
        </el-table-column>
        <el-table-column label="库存与物流参数" min-width="120" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="showInventoryModal(row)">
              <el-icon><View /></el-icon> 查看
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-section">
        <span class="pagination-info">共 {{ filteredForecastData.length }} 条记录</span>
      </div>
    </el-card>

    <!-- 区域市场分布与运力表 -->
    <el-card v-show="activeTab === 'distribution'" class="table-card">
      <div class="card-title">
        <span class="title-bar">区域市场分布与运力表</span>
      </div>

      <!-- 查询区域 -->
      <div class="search-section">
        <el-form :inline="true" :model="distributionSearch">
          <el-form-item label="产品编号">
            <el-input v-model="distributionSearch.code" placeholder="请输入产品编号" clearable style="width: 160px" />
          </el-form-item>
          <el-form-item label="配送目的地">
            <el-input v-model="distributionSearch.destination" placeholder="请输入配送目的地" clearable style="width: 160px" />
          </el-form-item>
          <el-form-item label="是否需要冷链">
            <el-select v-model="distributionSearch.coldChain" placeholder="全部" clearable style="width: 100px">
              <el-option label="是" value="是" />
              <el-option label="否" value="否" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchDistribution">
              <el-icon><Search /></el-icon> 查询
            </el-button>
            <el-button @click="resetDistributionSearch">
              <el-icon><RefreshLeft /></el-icon> 重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 数据表格 -->
      <el-table
        :data="paginatedDistributionData"
        stripe
        border
        style="width: 100%"
      >
        <el-table-column prop="code" label="产品编号" min-width="100" />
        <el-table-column prop="name" label="产品名称" min-width="200" />
        <el-table-column prop="destination" label="配送目的地" min-width="120" />
        <el-table-column prop="weight" label="销售权重预测" min-width="100" align="center" />
        <el-table-column prop="stock" label="分仓现有成品库存" min-width="130" align="right" />
        <el-table-column prop="time" label="运输时间" min-width="90" align="center" />
        <el-table-column prop="cold" label="是否需要冷链" min-width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.cold === '是' ? 'primary' : 'info'" size="small">
              {{ row.cold }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-section">
        <span class="pagination-info">共 {{ filteredDistributionData.length }} 条记录</span>
        <el-pagination
          v-model:current-page="distributionPage"
          :page-size="10"
          :total="filteredDistributionData.length"
          layout="prev, pager, next"
          @current-change="handleDistributionPageChange"
        />
      </div>
    </el-card>

    <!-- BOM结构表弹窗 -->
    <el-dialog
      v-model="bomModalVisible"
      :title="`产品BOM结构表 - ${currentProduct?.name || ''} (${currentProduct?.code || ''})`"
      width="900px"
    >
      <el-table :data="currentBOMData" stripe border>
        <el-table-column prop="no" label="序号" width="60" align="center" />
        <el-table-column prop="name" label="物料名称" min-width="150" />
        <el-table-column prop="spec" label="规格" min-width="100" />
        <el-table-column prop="usage" label="单套用量" min-width="80" align="center" />
        <el-table-column prop="price" label="采购单价" min-width="100" align="right" />
        <el-table-column prop="capacity" label="产线日最大产能" min-width="120" align="right" />
      </el-table>
    </el-dialog>

    <!-- 库存与物流参数弹窗 -->
    <el-dialog
      v-model="inventoryModalVisible"
      :title="`库存与物流参数表 - ${currentProduct?.name || ''} (${currentProduct?.code || ''})`"
      width="950px"
    >
      <el-table :data="currentInventoryData" stripe border>
        <el-table-column prop="no" label="序号" width="60" align="center" />
        <el-table-column prop="name" label="物料名称" min-width="150" />
        <el-table-column prop="current" label="现有库存量" min-width="100" align="right" />
        <el-table-column prop="inTransit" label="在途库存(T+3日前可到货)" min-width="160" align="right" />
        <el-table-column prop="safety" label="安全库存" min-width="100" align="right" />
        <el-table-column prop="leadTime" label="采购/生产提前期" min-width="130" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Search, RefreshLeft, View } from '@element-plus/icons-vue'

// 当前Tab
const activeTab = ref('forecast')

// ==================== 年货节市场预测表 ====================
const forecastSearch = ref({ code: '', name: '' })

// 预测数据（固定数据）
const forecastData = [
  { code: 'Ct95221', name: '漳州风味·农家优选礼盒', unit: '盒', t1: 1850, t2: 2135, t3: 2500, t4: 2625, t5: 1888 },
  { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', unit: '件', t1: 1256, t2: 1525, t3: 1875, t4: 2353, t5: 1920 },
  { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', unit: '箱', t1: 510, t2: 708, t3: 912, t4: 905, t5: 1140 },
  { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', unit: '套', t1: 1920, t2: 1850, t3: 1672, t4: 1515, t5: 1623 },
  { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', unit: '盒', t1: 2125, t2: 2434, t3: 2155, t4: 2063, t5: 2224 },
  { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', unit: '套', t1: 705, t2: 1125, t3: 952, t4: 1050, t5: 1125 },
  { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', unit: '盒', t1: 850, t2: 1155, t3: 1210, t4: 1250, t5: 950 },
  { code: 'Ct95228', name: '半成品净菜组合', unit: '箱', t1: 3262, t2: 3325, t3: 2922, t4: 2500, t5: 1955 },
  { code: 'Ct95229', name: '农家粗粮杂粮大礼包', unit: '套', t1: 1288, t2: 1344, t3: 1524, t4: 1620, t5: 1700 },
  { code: 'Ct95230', name: '野生干货菌菇礼包', unit: '盒', t1: 82, t2: 152, t3: 200, t4: 150, t5: 140 }
]

const filteredForecastData = computed(() => {
  return forecastData.filter(item => {
    const codeMatch = !forecastSearch.value.code || item.code.toLowerCase().includes(forecastSearch.value.code.toLowerCase())
    const nameMatch = !forecastSearch.value.name || item.name.toLowerCase().includes(forecastSearch.value.name.toLowerCase())
    return codeMatch && nameMatch
  })
})

const searchForecast = () => {
  // 触发computed重新计算
}

const resetForecastSearch = () => {
  forecastSearch.value = { code: '', name: '' }
}

// ==================== 区域市场分布与运力表 ====================
const distributionSearch = ref({ code: '', destination: '', coldChain: '' })
const distributionPage = ref(1)

// 区域分布数据（固定数据）
const distributionData = [
  { code: 'Ct95221', name: '漳州风味·农家优选礼盒', destination: '福州中心仓', weight: '50%', stock: '200 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95221', name: '漳州风味·农家优选礼盒', destination: '厦门分仓', weight: '30%', stock: '100 盒', time: '1.0 天', cold: '否' },
  { code: 'Ct95221', name: '漳州风味·农家优选礼盒', destination: '泉州分仓', weight: '20%', stock: '50 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', destination: '福州中心仓', weight: '35%', stock: '400 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', destination: '厦门分仓', weight: '25%', stock: '280 盒', time: '1.0 天', cold: '否' },
  { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', destination: '泉州分仓', weight: '20%', stock: '200 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', destination: '漳州分仓', weight: '20%', stock: '180 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', destination: '福州中心仓', weight: '45%', stock: '120 盒', time: '0.5 天', cold: '是' },
  { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', destination: '厦门分仓', weight: '35%', stock: '80 盒', time: '1.0 天', cold: '是' },
  { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', destination: '泉州分仓', weight: '20%', stock: '50 盒', time: '0.5 天', cold: '是' },
  { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', destination: '福州中心仓', weight: '30%', stock: '150 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', destination: '龙岩分仓', weight: '30%', stock: '120 盒', time: '1.5 天', cold: '否' },
  { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', destination: '厦门分仓', weight: '20%', stock: '80 盒', time: '1.0 天', cold: '否' },
  { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', destination: '三明分仓', weight: '20%', stock: '60 盒', time: '1.5 天', cold: '否' },
  { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', destination: '福州中心仓', weight: '40%', stock: '100 盒', time: '0.5 天', cold: '是' },
  { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', destination: '厦门分仓', weight: '30%', stock: '80 盒', time: '1.0 天', cold: '是' },
  { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', destination: '泉州分仓', weight: '30%', stock: '60 盒', time: '0.5 天', cold: '是' },
  { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', destination: '厦门分仓', weight: '40%', stock: '80 盒', time: '1.0 天', cold: '是' },
  { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', destination: '福州中心仓', weight: '30%', stock: '60 盒', time: '0.5 天', cold: '是' },
  { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', destination: '泉州分仓', weight: '15%', stock: '30 盒', time: '0.5 天', cold: '是' },
  { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', destination: '莆田分仓', weight: '15%', stock: '30 盒', time: '0.8 天', cold: '是' },
  { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', destination: '漳州分仓', weight: '40%', stock: '300 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', destination: '厦门分仓', weight: '30%', stock: '200 盒', time: '0.8 天', cold: '否' },
  { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', destination: '福州中心仓', weight: '30%', stock: '150 盒', time: '1.0 天', cold: '否' },
  { code: 'Ct95228', name: '半成品净菜组合', destination: '福州中心仓', weight: '50%', stock: '50 盒', time: '0.5 天', cold: '是' },
  { code: 'Ct95228', name: '半成品净菜组合', destination: '厦门分仓', weight: '25%', stock: '30 盒', time: '1.0 天', cold: '是' },
  { code: 'Ct95228', name: '半成品净菜组合', destination: '泉州分仓', weight: '25%', stock: '20 盒', time: '0.5 天', cold: '是' },
  { code: 'Ct95229', name: '农家粗粮杂粮大礼包', destination: '龙岩分仓', weight: '30%', stock: '200 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95229', name: '农家粗粮杂粮大礼包', destination: '福州中心仓', weight: '30%', stock: '150 盒', time: '1.5 天', cold: '否' },
  { code: 'Ct95229', name: '农家粗粮杂粮大礼包', destination: '厦门分仓', weight: '20%', stock: '100 盒', time: '1.0 天', cold: '否' },
  { code: 'Ct95229', name: '农家粗粮杂粮大礼包', destination: '南平分仓', weight: '20%', stock: '80 盒', time: '2.0 天', cold: '否' },
  { code: 'Ct95230', name: '野生干货菌菇礼包', destination: '福州中心仓', weight: '40%', stock: '180 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95230', name: '野生干货菌菇礼包', destination: '厦门分仓', weight: '20%', stock: '100 盒', time: '1.0 天', cold: '否' },
  { code: 'Ct95230', name: '野生干货菌菇礼包', destination: '泉州分仓', weight: '20%', stock: '80 盒', time: '0.5 天', cold: '否' },
  { code: 'Ct95230', name: '野生干货菌菇礼包', destination: '宁德分仓', weight: '20%', stock: '60 盒', time: '1.0 天', cold: '否' }
]

const filteredDistributionData = computed(() => {
  return distributionData.filter(item => {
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

const searchDistribution = () => {
  distributionPage.value = 1
}

const resetDistributionSearch = () => {
  distributionSearch.value = { code: '', destination: '', coldChain: '' }
  distributionPage.value = 1
}

const handleDistributionPageChange = (page) => {
  distributionPage.value = page
}

// ==================== BOM结构表弹窗 ====================
const bomModalVisible = ref(false)
const currentProduct = ref(null)
const currentBOMData = ref([])

// BOM数据（固定数据）
const bomDataMap = {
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
    { no: 2, name: '闽南红柚', spec: '1.5kg/个', usage: '4个', price: '15元/个', capacity: '8000个' },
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
}

const showBOMModal = (product) => {
  currentProduct.value = product
  currentBOMData.value = bomDataMap[product.code] || []
  bomModalVisible.value = true
}

// ==================== 库存与物流参数弹窗 ====================
const inventoryModalVisible = ref(false)
const currentInventoryData = ref([])

// 库存数据（固定数据）
const inventoryDataMap = {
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
    { no: 2, name: '闽南红柚', current: '1500个', inTransit: '1200个', safety: '600个', leadTime: '2天' },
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
}

const showInventoryModal = (product) => {
  currentProduct.value = product
  currentInventoryData.value = inventoryDataMap[product.code] || []
  inventoryModalVisible.value = true
}
</script>

<style scoped>
.plan-management {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  font-size: 22px;
  font-weight: 500;
  color: #303133;
  margin: 0 0 8px 0;
}

.page-header .subtitle {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.tab-buttons {
  margin-bottom: 16px;
  display: flex;
  gap: 12px;
}

.table-card {
  margin-bottom: 20px;
}

.card-title {
  margin-bottom: 12px;
}

.title-bar {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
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
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.pagination-info {
  font-size: 13px;
  color: #909399;
}
</style>
