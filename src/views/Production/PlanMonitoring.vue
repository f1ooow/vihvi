<template>
  <div class="plan-monitoring">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>生产计划监控</h2>
      <p class="subtitle">实时监控生产线状态，及时发现异常并制定应急方案</p>
    </div>

    <!-- 生产状态监控表 -->
    <el-card>
      <!-- 搜索区域 -->
      <div class="search-section">
        <span class="filter-label">监控时间：</span>
        <el-select v-model="selectedTime" @change="handleTimeChange" style="width: 120px">
          <el-option v-for="t in timeOptions" :key="t.value" :label="t.label" :value="t.value" />
        </el-select>
        <el-input v-model="searchCode" placeholder="产品编号" clearable style="width: 150px" />
        <el-input v-model="searchName" placeholder="产品名称" clearable style="width: 150px" />
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>

      <!-- 数据表格 -->
      <el-table :data="filteredData" border stripe>
        <el-table-column prop="code" label="产品编号" min-width="100">
          <template #default="{ row }">
            <strong>{{ row.code }}</strong>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="产品名称" min-width="200" />
        <el-table-column prop="plan" label="计划需求量" min-width="100" align="center" />
        <el-table-column prop="actual" label="实际需求量" min-width="100" align="center">
          <template #default="{ row }">
            <span :class="row.actual.startsWith('+') ? 'text-success' : 'text-danger'">
              {{ row.actual }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="unit" label="单位" min-width="60" align="center" />
        <el-table-column prop="increase" label="需求量是否增加" min-width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="row.increase === '是' ? 'success' : 'info'" size="small">
              {{ row.increase }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="生产线状态" min-width="100" align="center">
          <template #default="{ row }">
            <span v-if="row.production === '正常'" class="status-normal">正常</span>
            <el-link v-else type="danger" @click="showAbnormalDialog">异常</el-link>
          </template>
        </el-table-column>
        <el-table-column label="原材料余量" min-width="100" align="center">
          <template #default="{ row }">
            <span v-if="row.material === '正常'" class="status-normal">正常</span>
            <el-link v-else type="danger" @click="showAbnormalDialog">异常</el-link>
          </template>
        </el-table-column>
        <el-table-column label="应急方案" min-width="100" align="center">
          <template #default="{ row }">
            <el-link v-if="row.emergency === '查看'" type="primary" @click="showDecisionDialog">查看</el-link>
            <span v-else class="text-muted">无</span>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 指标异常项弹窗 -->
    <el-dialog v-model="abnormalDialogVisible" title="指标异常项" width="700px">
      <el-table :data="abnormalData" border>
        <el-table-column prop="item" label="指标项" min-width="120" />
        <el-table-column prop="planned" label="原计划数值" min-width="100" align="center" />
        <el-table-column prop="actual" label="现实突发数值" min-width="100" align="center">
          <template #default="{ row }">
            <span class="text-danger">{{ row.actual }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="200" />
      </el-table>
    </el-dialog>

    <!-- 动态调整决策表弹窗 -->
    <el-dialog v-model="decisionDialogVisible" title="动态调整决策表" width="800px">
      <el-table :data="decisionData" border>
        <el-table-column prop="strategy" label="策略选项" min-width="180" />
        <el-table-column prop="cost" label="成本" min-width="140" align="center" />
        <el-table-column prop="result" label="时效/后果" min-width="300" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

// 时间选项
const timeOptions = Array.from({ length: 10 }, (_, i) => ({
  value: i + 1,
  label: `T+${i + 1}日`
}))

const selectedTime = ref(7)
const searchCode = ref('')
const searchName = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

// 弹窗控制
const abnormalDialogVisible = ref(false)
const decisionDialogVisible = ref(false)

// 监控数据 - 按时间分类
const monitorDataByTime = {
  1: [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', plan: 1980, actual: '+12%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', plan: 1750, actual: '-2%', unit: '件', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', plan: 1800, actual: '-1.5%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', plan: 920, actual: '+4.8%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', plan: 1500, actual: '+6.5%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', plan: 1510, actual: '+3%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', plan: 910, actual: '-2.2%', unit: '盒', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95228', name: '半成品净菜组合', plan: 830, actual: '-7.5%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', plan: 1930, actual: '+8.5%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', plan: 135, actual: '+5.8%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' }
  ],
  2: [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', plan: 1990, actual: '+13%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', plan: 1770, actual: '-1.8%', unit: '件', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', plan: 1810, actual: '-1.8%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', plan: 930, actual: '+5%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', plan: 1510, actual: '+6.8%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', plan: 1515, actual: '+3.2%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', plan: 915, actual: '-2.4%', unit: '盒', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95228', name: '半成品净菜组合', plan: 840, actual: '-8%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', plan: 1940, actual: '+9%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', plan: 137, actual: '+6%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' }
  ],
  3: [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', plan: 1995, actual: '+13.5%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', plan: 1775, actual: '-1.6%', unit: '件', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', plan: 1815, actual: '-1.9%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', plan: 935, actual: '+5.1%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', plan: 1518, actual: '+6.9%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', plan: 1518, actual: '+3.3%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', plan: 920, actual: '-2.5%', unit: '盒', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95228', name: '半成品净菜组合', plan: 845, actual: '-8.2%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', plan: 1945, actual: '+9.2%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', plan: 138, actual: '+6.1%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' }
  ],
  4: [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', plan: 2005, actual: '+14%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', plan: 1780, actual: '-1.7%', unit: '件', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', plan: 1825, actual: '-1.7%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', plan: 938, actual: '+5.3%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', plan: 1520, actual: '+6.7%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', plan: 1520, actual: '+3.1%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', plan: 922, actual: '-2.3%', unit: '盒', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95228', name: '半成品净菜组合', plan: 848, actual: '-8.5%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', plan: 1950, actual: '+9.3%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', plan: 139, actual: '+6.2%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' }
  ],
  5: [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', plan: 2010, actual: '+14.5%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', plan: 1785, actual: '-1.6%', unit: '件', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', plan: 1818, actual: '-1.9%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', plan: 942, actual: '+5.4%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', plan: 1525, actual: '+7.1%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', plan: 1522, actual: '+3.5%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', plan: 923, actual: '-2.7%', unit: '盒', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95228', name: '半成品净菜组合', plan: 852, actual: '-8.6%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', plan: 1958, actual: '+9.6%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', plan: 141, actual: '+6.4%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' }
  ],
  6: [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', plan: 1998, actual: '+14.8%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', plan: 1790, actual: '-1.5%', unit: '件', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', plan: 1822, actual: '-2.1%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', plan: 945, actual: '+5.5%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', plan: 1528, actual: '+7.2%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', plan: 1526, actual: '+3.6%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', plan: 927, actual: '-2.8%', unit: '盒', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95228', name: '半成品净菜组合', plan: 855, actual: '-8.7%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', plan: 1960, actual: '+9.7%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', plan: 142, actual: '+6.5%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' }
  ],
  7: [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', plan: 2000, actual: '+15%', unit: '套', increase: '是', production: '异常', material: '异常', emergency: '查看' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', plan: 1788, actual: '-1.5%', unit: '件', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', plan: 1820, actual: '-2%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', plan: 940, actual: '+5.2%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', plan: 1523, actual: '+7%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', plan: 1524, actual: '+3.4%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', plan: 925, actual: '-2.6%', unit: '盒', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95228', name: '半成品净菜组合', plan: 850, actual: '-8.8%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', plan: 1955, actual: '+9.5%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', plan: 140, actual: '+6.3%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' }
  ],
  8: [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', plan: 2008, actual: '+13.8%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', plan: 1795, actual: '-1.4%', unit: '件', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', plan: 1828, actual: '-2.2%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', plan: 948, actual: '+5.6%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', plan: 1530, actual: '+7.3%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', plan: 1528, actual: '+3.7%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', plan: 930, actual: '-2.9%', unit: '盒', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95228', name: '半成品净菜组合', plan: 858, actual: '-9%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', plan: 1965, actual: '+9.8%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', plan: 143, actual: '+6.6%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' }
  ],
  9: [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', plan: 2015, actual: '+12.5%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', plan: 1800, actual: '-1.3%', unit: '件', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', plan: 1832, actual: '-2.3%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', plan: 952, actual: '+5.7%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', plan: 1535, actual: '+7.4%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', plan: 1532, actual: '+3.8%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', plan: 933, actual: '-3%', unit: '盒', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95228', name: '半成品净菜组合', plan: 862, actual: '-9.2%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', plan: 1970, actual: '+9.9%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', plan: 145, actual: '+6.7%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' }
  ],
  10: [
    { code: 'Ct95221', name: '漳州风味·农家优选礼盒', plan: 2020, actual: '+11.8%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', plan: 1805, actual: '-1.2%', unit: '件', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', plan: 1835, actual: '-2.4%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', plan: 955, actual: '+5.8%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', plan: 1540, actual: '+7.5%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', plan: 1535, actual: '+3.9%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', plan: 935, actual: '-3.1%', unit: '盒', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95228', name: '半成品净菜组合', plan: 865, actual: '-9.3%', unit: '箱', increase: '否', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95229', name: '农家粗粮杂粮大礼包', plan: 1975, actual: '+10%', unit: '套', increase: '是', production: '正常', material: '正常', emergency: '无' },
    { code: 'Ct95230', name: '野生干货菌菇礼包', plan: 147, actual: '+6.8%', unit: '盒', increase: '是', production: '正常', material: '正常', emergency: '无' }
  ]
}

// 当前监控数据
const currentData = ref([...monitorDataByTime[7]])

// 指标异常数据
const abnormalData = [
  { item: '包装产线日产能', planned: '2000套', actual: '1600套', remark: '真空机故障，效率降至80%' },
  { item: '东山紫菜到货量', planned: '5000kg', actual: '0kg', remark: '寒潮封路，预计延误3天' },
  { item: '现有紫菜库存', planned: '200kg', actual: '200kg', remark: '仅够维持极少量生产' }
]

// 动态调整决策数据
const decisionData = [
  { strategy: '策略A：等待原产地恢复', cost: '成本0元', result: '需等待3天，导致1300套礼盒延迟交付。平台罚款：50元/单。' },
  { strategy: '策略B：温州基地紧急调货', cost: '运费溢价：+2元/kg', result: '空运当天可达。需调货量：1300套×0.2kg=260kg。' },
  { strategy: '策略C：生产外包', cost: '加工费溢价：+5元/套', result: '外协厂产能充足，可当日完成700套缺口。' },
  { strategy: '策略D：推迟交付', cost: '赔偿金：10元/套', result: '需与客户协商，存在退单风险。' }
]

// 过滤后的数据
const filteredData = computed(() => {
  let data = currentData.value
  if (searchCode.value) {
    data = data.filter(item => item.code.toLowerCase().includes(searchCode.value.toLowerCase()))
  }
  if (searchName.value) {
    data = data.filter(item => item.name.toLowerCase().includes(searchName.value.toLowerCase()))
  }
  return data
})

const total = computed(() => filteredData.value.length)

// 切换时间
const handleTimeChange = () => {
  currentData.value = [...monitorDataByTime[selectedTime.value]]
  searchCode.value = ''
  searchName.value = ''
  currentPage.value = 1
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
}

// 重置
const handleReset = () => {
  searchCode.value = ''
  searchName.value = ''
  currentPage.value = 1
}

// 分页
const handleSizeChange = (val) => {
  pageSize.value = val
  currentPage.value = 1
}

const handleCurrentChange = (val) => {
  currentPage.value = val
}

// 显示异常弹窗
const showAbnormalDialog = () => {
  abnormalDialogVisible.value = true
}

// 显示决策弹窗
const showDecisionDialog = () => {
  decisionDialogVisible.value = true
}
</script>

<style scoped>
.plan-monitoring {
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

.card-header {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  font-weight: 600;
}

.card-header span {
  padding-left: 10px;
  border-left: 3px solid #1890ff;
}

.card-header::before {
  display: none;
}

.filter-section {
  margin-bottom: 16px;
  padding: 12px 16px;
  background: #f8f9fa;
  border-radius: 4px;
}

.filter-item {
  display: flex;
  align-items: center;
}

.filter-label {
  font-size: 13px;
  color: #666;
  margin-right: 8px;
}

.search-section {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;
}

.search-section :deep(.el-form-item) {
  margin-bottom: 0;
}

.status-normal {
  color: #52c41a;
  font-weight: 500;
}

.text-success {
  color: #52c41a;
}

.text-danger {
  color: #ff4d4f;
}

.text-muted {
  color: #999;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
