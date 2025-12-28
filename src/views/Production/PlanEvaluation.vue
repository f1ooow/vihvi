<template>
  <div class="plan-evaluation">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>生产计划评估</h2>
      <p class="subtitle">查看不同时期的市场需求及生产线状态，为生产计划提供决策依据</p>
    </div>

    <!-- 需求与产能参数表 -->
    <el-card class="table-card">
      <div class="card-title">
        <span class="title-bar">需求与产能参数表 ({{ selectedTime }}日)</span>
      </div>

      <!-- 筛选区域 -->
      <el-form :inline="true" :model="searchForm" class="filter-form">
        <el-form-item label="评估时间">
          <el-select v-model="selectedTime" style="width: 120px" @change="handleTimeChange">
            <el-option v-for="t in timeOptions" :key="t" :label="`${t}日`" :value="t" />
          </el-select>
        </el-form-item>
        <el-form-item label="产品编号">
          <el-input v-model="searchForm.code" placeholder="请输入产品编号" clearable style="width: 150px" />
        </el-form-item>
        <el-form-item label="产品名称">
          <el-input v-model="searchForm.name" placeholder="请输入产品名称" clearable style="width: 150px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchData">
            <el-icon><Search /></el-icon> 查询
          </el-button>
          <el-button @click="resetSearch">
            <el-icon><RefreshLeft /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>

      <el-table :data="filteredData" stripe border style="width: 100%">
        <el-table-column prop="code" label="编号" min-width="100" />
        <el-table-column prop="name" label="产品名称" min-width="200" />
        <el-table-column prop="demand" label="市场总需求" min-width="100" align="right" />
        <el-table-column prop="unit" label="单位" min-width="60" align="center" />
        <el-table-column prop="capacity" label="正常产能(8小时工作制)" min-width="160" />
        <el-table-column prop="speed" label="产线生产速度" min-width="120" />
        <el-table-column label="成本决策" min-width="90" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="showCostModal(row)">
              <el-icon><View /></el-icon> 查看
            </el-button>
          </template>
        </el-table-column>
        <el-table-column label="物流发运" min-width="90" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="showLogisticsModal(row)">
              <el-icon><View /></el-icon> 查看
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 成本决策参数弹窗 -->
    <el-dialog
      v-model="costModalVisible"
      :title="`成本决策参数表 - ${currentProduct?.name || ''}`"
      width="700px"
    >
      <el-table :data="costData" stripe border>
        <el-table-column prop="option" label="方案选项" min-width="120" />
        <el-table-column prop="standard" label="成本计算标准" min-width="100" align="center" />
        <el-table-column prop="note" label="备注" min-width="200" />
      </el-table>
    </el-dialog>

    <!-- 物流发运参数弹窗 -->
    <el-dialog
      v-model="logisticsModalVisible"
      :title="`物流发运参数表 - ${currentProduct?.name || ''}`"
      width="700px"
    >
      <el-table :data="logisticsData" stripe border>
        <el-table-column prop="type" label="客户类型" min-width="120" />
        <el-table-column prop="quantity" label="订单量" min-width="100" align="center" />
        <el-table-column prop="requirement" label="运输要求" min-width="250" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Search, RefreshLeft, View } from '@element-plus/icons-vue'

// 时间选项
const timeOptions = ['T+1', 'T+2', 'T+3', 'T+4', 'T+5', 'T+6', 'T+7', 'T+8', 'T+9', 'T+10']
const selectedTime = ref('T+3')

// 查询表单
const searchForm = ref({ code: '', name: '' })

// 需求与产能数据（固定数据）
const demandCapacityData = {
  'T+1': [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', demand: 1850, unit: '盒', capacity: '2000套/天', speed: '250套/小时' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', demand: 1256, unit: '件', capacity: '3000件/天', speed: '375件/小时' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', demand: 510, unit: '箱', capacity: '1600箱/天', speed: '200箱/小时' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', demand: 1920, unit: '套', capacity: '3640套/天', speed: '455套/小时' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', demand: 2125, unit: '盒', capacity: '3504盒/天', speed: '438盒/小时' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', demand: 705, unit: '套', capacity: '1600套/天', speed: '200套/小时' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', demand: 850, unit: '盒', capacity: '960盒/天', speed: '120盒/小时' },
    { code: 'Ct95228', name: '半成品净菜组合', demand: 3262, unit: '箱', capacity: '2400箱/天', speed: '300箱/小时' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', demand: 1288, unit: '套', capacity: '1200套/天', speed: '150套/小时' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', demand: 82, unit: '盒', capacity: '800盒/天', speed: '100盒/小时' }
  ],
  'T+2': [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', demand: 2135, unit: '盒', capacity: '2000套/天', speed: '250套/小时' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', demand: 1525, unit: '件', capacity: '3000件/天', speed: '375件/小时' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', demand: 708, unit: '箱', capacity: '1600箱/天', speed: '200箱/小时' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', demand: 1850, unit: '套', capacity: '3640套/天', speed: '455套/小时' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', demand: 2434, unit: '盒', capacity: '3504盒/天', speed: '438盒/小时' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', demand: 1125, unit: '套', capacity: '1600套/天', speed: '200套/小时' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', demand: 1155, unit: '盒', capacity: '960盒/天', speed: '120盒/小时' },
    { code: 'Ct95228', name: '半成品净菜组合', demand: 3325, unit: '箱', capacity: '2400箱/天', speed: '300箱/小时' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', demand: 1344, unit: '套', capacity: '1200套/天', speed: '150套/小时' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', demand: 152, unit: '盒', capacity: '800盒/天', speed: '100盒/小时' }
  ],
  'T+3': [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', demand: 2500, unit: '盒', capacity: '2000套/天', speed: '250套/小时' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', demand: 1875, unit: '件', capacity: '3000件/天', speed: '375件/小时' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', demand: 912, unit: '箱', capacity: '1600箱/天', speed: '200箱/小时' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', demand: 1672, unit: '套', capacity: '3640套/天', speed: '455套/小时' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', demand: 2155, unit: '盒', capacity: '3504盒/天', speed: '438盒/小时' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', demand: 952, unit: '套', capacity: '1600套/天', speed: '200套/小时' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', demand: 1210, unit: '盒', capacity: '960盒/天', speed: '120盒/小时' },
    { code: 'Ct95228', name: '半成品净菜组合', demand: 2922, unit: '箱', capacity: '2400箱/天', speed: '300箱/小时' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', demand: 1524, unit: '套', capacity: '1200套/天', speed: '150套/小时' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', demand: 200, unit: '盒', capacity: '800盒/天', speed: '100盒/小时' }
  ],
  'T+4': [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', demand: 2625, unit: '盒', capacity: '2000套/天', speed: '250套/小时' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', demand: 2353, unit: '件', capacity: '3000件/天', speed: '375件/小时' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', demand: 905, unit: '箱', capacity: '1600箱/天', speed: '200箱/小时' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', demand: 1515, unit: '套', capacity: '3640套/天', speed: '455套/小时' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', demand: 2063, unit: '盒', capacity: '3504盒/天', speed: '438盒/小时' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', demand: 1050, unit: '套', capacity: '1600套/天', speed: '200套/小时' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', demand: 1250, unit: '盒', capacity: '960盒/天', speed: '120盒/小时' },
    { code: 'Ct95228', name: '半成品净菜组合', demand: 2500, unit: '箱', capacity: '2400箱/天', speed: '300箱/小时' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', demand: 1620, unit: '套', capacity: '1200套/天', speed: '150套/小时' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', demand: 150, unit: '盒', capacity: '800盒/天', speed: '100盒/小时' }
  ],
  'T+5': [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', demand: 1888, unit: '盒', capacity: '2000套/天', speed: '250套/小时' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', demand: 1920, unit: '件', capacity: '3000件/天', speed: '375件/小时' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', demand: 1140, unit: '箱', capacity: '1600箱/天', speed: '200箱/小时' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', demand: 1623, unit: '套', capacity: '3640套/天', speed: '455套/小时' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', demand: 2224, unit: '盒', capacity: '3504盒/天', speed: '438盒/小时' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', demand: 1125, unit: '套', capacity: '1600套/天', speed: '200套/小时' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', demand: 950, unit: '盒', capacity: '960盒/天', speed: '120盒/小时' },
    { code: 'Ct95228', name: '半成品净菜组合', demand: 1955, unit: '箱', capacity: '2400箱/天', speed: '300箱/小时' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', demand: 1700, unit: '套', capacity: '1200套/天', speed: '150套/小时' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', demand: 140, unit: '盒', capacity: '800盒/天', speed: '100盒/小时' }
  ],
  'T+6': [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', demand: 1650, unit: '盒', capacity: '2000套/天', speed: '250套/小时' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', demand: 1450, unit: '件', capacity: '3000件/天', speed: '375件/小时' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', demand: 850, unit: '箱', capacity: '1600箱/天', speed: '200箱/小时' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', demand: 1580, unit: '套', capacity: '3640套/天', speed: '455套/小时' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', demand: 1980, unit: '盒', capacity: '3504盒/天', speed: '438盒/小时' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', demand: 980, unit: '套', capacity: '1600套/天', speed: '200套/小时' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', demand: 920, unit: '盒', capacity: '960盒/天', speed: '120盒/小时' },
    { code: 'Ct95228', name: '半成品净菜组合', demand: 2100, unit: '箱', capacity: '2400箱/天', speed: '300箱/小时' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', demand: 1450, unit: '套', capacity: '1200套/天', speed: '150套/小时' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', demand: 125, unit: '盒', capacity: '800盒/天', speed: '100盒/小时' }
  ],
  'T+7': [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', demand: 1500, unit: '盒', capacity: '2000套/天', speed: '250套/小时' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', demand: 1350, unit: '件', capacity: '3000件/天', speed: '375件/小时' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', demand: 720, unit: '箱', capacity: '1600箱/天', speed: '200箱/小时' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', demand: 1420, unit: '套', capacity: '3640套/天', speed: '455套/小时' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', demand: 1850, unit: '盒', capacity: '3504盒/天', speed: '438盒/小时' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', demand: 880, unit: '套', capacity: '1600套/天', speed: '200套/小时' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', demand: 800, unit: '盒', capacity: '960盒/天', speed: '120盒/小时' },
    { code: 'Ct95228', name: '半成品净菜组合', demand: 1800, unit: '箱', capacity: '2400箱/天', speed: '300箱/小时' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', demand: 1300, unit: '套', capacity: '1200套/天', speed: '150套/小时' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', demand: 110, unit: '盒', capacity: '800盒/天', speed: '100盒/小时' }
  ],
  'T+8': [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', demand: 1380, unit: '盒', capacity: '2000套/天', speed: '250套/小时' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', demand: 1200, unit: '件', capacity: '3000件/天', speed: '375件/小时' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', demand: 650, unit: '箱', capacity: '1600箱/天', speed: '200箱/小时' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', demand: 1320, unit: '套', capacity: '3640套/天', speed: '455套/小时' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', demand: 1720, unit: '盒', capacity: '3504盒/天', speed: '438盒/小时' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', demand: 820, unit: '套', capacity: '1600套/天', speed: '200套/小时' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', demand: 750, unit: '盒', capacity: '960盒/天', speed: '120盒/小时' },
    { code: 'Ct95228', name: '半成品净菜组合', demand: 1650, unit: '箱', capacity: '2400箱/天', speed: '300箱/小时' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', demand: 1180, unit: '套', capacity: '1200套/天', speed: '150套/小时' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', demand: 95, unit: '盒', capacity: '800盒/天', speed: '100盒/小时' }
  ],
  'T+9': [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', demand: 1280, unit: '盒', capacity: '2000套/天', speed: '250套/小时' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', demand: 1100, unit: '件', capacity: '3000件/天', speed: '375件/小时' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', demand: 580, unit: '箱', capacity: '1600箱/天', speed: '200箱/小时' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', demand: 1250, unit: '套', capacity: '3640套/天', speed: '455套/小时' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', demand: 1620, unit: '盒', capacity: '3504盒/天', speed: '438盒/小时' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', demand: 760, unit: '套', capacity: '1600套/天', speed: '200套/小时' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', demand: 680, unit: '盒', capacity: '960盒/天', speed: '120盒/小时' },
    { code: 'Ct95228', name: '半成品净菜组合', demand: 1520, unit: '箱', capacity: '2400箱/天', speed: '300箱/小时' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', demand: 1080, unit: '套', capacity: '1200套/天', speed: '150套/小时' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', demand: 85, unit: '盒', capacity: '800盒/天', speed: '100盒/小时' }
  ],
  'T+10': [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', demand: 1200, unit: '盒', capacity: '2000套/天', speed: '250套/小时' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', demand: 1000, unit: '件', capacity: '3000件/天', speed: '375件/小时' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', demand: 520, unit: '箱', capacity: '1600箱/天', speed: '200箱/小时' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', demand: 1180, unit: '套', capacity: '3640套/天', speed: '455套/小时' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', demand: 1550, unit: '盒', capacity: '3504盒/天', speed: '438盒/小时' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', demand: 720, unit: '套', capacity: '1600套/天', speed: '200套/小时' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', demand: 620, unit: '盒', capacity: '960盒/天', speed: '120盒/小时' },
    { code: 'Ct95228', name: '半成品净菜组合', demand: 1420, unit: '箱', capacity: '2400箱/天', speed: '300箱/小时' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', demand: 1000, unit: '套', capacity: '1200套/天', speed: '150套/小时' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', demand: 75, unit: '盒', capacity: '800盒/天', speed: '100盒/小时' }
  ]
}

// 成本决策参数数据（固定数据）
const costData = [
  { option: '自制标准成本', standard: '1元/套', note: '正常工作时间的单位人工成本' },
  { option: '加班成本', standard: '2元/套', note: '仅计算加班费（计件制）' },
  { option: '外包生产', standard: '5元/套', note: '含加工费及往返运费' }
]

// 物流发运参数数据（固定数据）
const logisticsData = [
  { type: '连锁超市(B端)', quantity: '1500套', requirement: '需使用4.2米冷链专车，批量发货' },
  { type: '电商散单(C端)', quantity: '1000套', requirement: '需对接快递公司，小件发货' }
]

// 过滤后的数据
const filteredData = computed(() => {
  const data = demandCapacityData[selectedTime.value] || []
  return data.filter(item => {
    const codeMatch = !searchForm.value.code || item.code.toLowerCase().includes(searchForm.value.code.toLowerCase())
    const nameMatch = !searchForm.value.name || item.name.toLowerCase().includes(searchForm.value.name.toLowerCase())
    return codeMatch && nameMatch
  })
})

// 时间切换
const handleTimeChange = () => {
  searchForm.value = { code: '', name: '' }
}

// 查询
const searchData = () => {
  // 触发computed重新计算
}

// 重置
const resetSearch = () => {
  searchForm.value = { code: '', name: '' }
}

// 成本决策弹窗
const costModalVisible = ref(false)
const currentProduct = ref(null)

const showCostModal = (product) => {
  currentProduct.value = product
  costModalVisible.value = true
}

// 物流发运弹窗
const logisticsModalVisible = ref(false)

const showLogisticsModal = (product) => {
  currentProduct.value = product
  logisticsModalVisible.value = true
}
</script>

<style scoped>
.plan-evaluation {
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

.filter-form {
  margin-bottom: 12px;
}

.filter-form :deep(.el-form-item) {
  margin-bottom: 0;
}

.card-title {
  margin-bottom: 12px;
}

.table-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
}

.title-bar {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  padding-left: 10px;
  border-left: 3px solid #1890ff;
}
</style>
