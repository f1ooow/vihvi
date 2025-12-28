<template>
  <div class="plan-warning">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>生产计划预警</h2>
      <p class="subtitle">设置供应链阈值参数，实现库存和生产的智能预警管理</p>
    </div>

    <!-- 功能选项卡 -->
    <div class="function-tabs">
      <el-button :type="activeTab === 'material' ? 'primary' : ''" @click="activeTab = 'material'">
        物资消耗与物流参数
      </el-button>
      <el-button :type="activeTab === 'inventory' ? 'primary' : ''" @click="activeTab = 'inventory'">
        库存预警分析
      </el-button>
      <el-button :type="activeTab === 'progress' ? 'primary' : ''" @click="activeTab = 'progress'">
        生产进度调整
      </el-button>
    </div>

    <!-- Tab 1: 物资消耗与物流参数表 -->
    <el-card v-if="activeTab === 'material'">
      <div class="search-section">
        <el-input v-model="searchCode" placeholder="物料编号" clearable style="width: 180px" />
        <el-input v-model="searchName" placeholder="物料名称" clearable style="width: 180px" />
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>

      <el-table :data="paginatedData" border stripe>
        <el-table-column prop="code" label="编号" min-width="80">
          <template #default="{ row }">
            <strong>{{ row.code }}</strong>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="物料名称" min-width="130" />
        <el-table-column prop="unit" label="单位" min-width="60" align="center" />
        <el-table-column prop="dailyConsumption" label="日均消耗量" min-width="100" align="center" />
        <el-table-column prop="safetyStock" label="安全库存" min-width="90" align="center" />
        <el-table-column prop="warehouseCapacity" label="仓库最大容量" min-width="110" align="center" />
        <el-table-column prop="productionCapacity" label="生产线容量" min-width="100" align="center" />
        <el-table-column prop="leadTime" label="采购提前期" min-width="100" align="center" />
        <el-table-column label="设置阈值" min-width="90" align="center">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="openThresholdModal(row)">
              {{ row.code === 'WL001' ? '设置' : '已设置' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="filteredData.length"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </el-card>

    <!-- Tab 2: 库存预警分析 -->
    <template v-if="activeTab === 'inventory'">
      <!-- 预警统计卡片 -->
      <div class="stats-row">
        <div class="stat-item danger">
          <div class="stat-num">3</div>
          <div class="stat-text">严重缺货</div>
        </div>
        <div class="stat-item warning">
          <div class="stat-num">5</div>
          <div class="stat-text">库存预警</div>
        </div>
        <div class="stat-item success">
          <div class="stat-num">10</div>
          <div class="stat-text">库存正常</div>
        </div>
        <div class="stat-item info">
          <div class="stat-num">2</div>
          <div class="stat-text">库存过剩</div>
        </div>
      </div>

      <!-- 预警列表 -->
      <el-card>
        <el-table :data="inventoryWarningData" border stripe>
          <el-table-column prop="code" label="物料编号" min-width="90" />
          <el-table-column prop="name" label="物料名称" min-width="130" />
          <el-table-column prop="currentStock" label="当前库存" min-width="90" align="right" />
          <el-table-column prop="safetyStock" label="安全库存" min-width="90" align="right" />
          <el-table-column prop="ratio" label="库存比率" min-width="100" align="center">
            <template #default="{ row }">
              <el-progress :percentage="row.ratio" :color="getProgressColor(row.status)" :stroke-width="10" />
            </template>
          </el-table-column>
          <el-table-column prop="status" label="预警状态" min-width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="row.statusType" size="small">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="suggestion" label="建议措施" min-width="200" />
          <el-table-column label="操作" min-width="100" align="center">
            <template #default="{ row }">
              <el-button type="primary" size="small" link @click="createPurchaseOrder(row)">创建采购单</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </template>

    <!-- Tab 3: 生产进度调整 -->
    <template v-if="activeTab === 'progress'">
      <!-- 进度概览 -->
      <div class="stats-row">
        <div class="stat-item success">
          <div class="stat-num">6</div>
          <div class="stat-text">进度正常</div>
        </div>
        <div class="stat-item warning">
          <div class="stat-num">3</div>
          <div class="stat-text">进度滞后</div>
        </div>
        <div class="stat-item danger">
          <div class="stat-num">1</div>
          <div class="stat-text">严重延误</div>
        </div>
      </div>

      <!-- 进度调整表 -->
      <el-card>
        <el-table :data="progressData" border stripe>
          <el-table-column prop="code" label="产品编号" min-width="100" />
          <el-table-column prop="name" label="产品名称" min-width="200" />
          <el-table-column prop="planQty" label="计划产量" min-width="90" align="right" />
          <el-table-column prop="actualQty" label="实际产量" min-width="90" align="right" />
          <el-table-column prop="deviation" label="偏差率" min-width="90" align="center">
            <template #default="{ row }">
              <span :style="{ color: getDeviationColor(row.deviation) }">{{ row.deviation }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" min-width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="row.statusType" size="small">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="adjustment" label="调整建议" min-width="220" />
          <el-table-column label="操作" min-width="120" align="center">
            <template #default="{ row }">
              <el-button type="primary" size="small" link @click="executeAdjustment(row)">执行调整</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </template>

    <!-- 阈值设置弹窗（空白） -->
    <el-dialog v-model="thresholdDialogVisible" title="供应链计划预警与调整模型" width="900px">
      <h4 class="modal-section-title">库存管理 - 库存量</h4>
      <el-table :data="inventoryThresholdData" border>
        <el-table-column prop="module" label="管理模块" min-width="100" />
        <el-table-column prop="indicator" label="监控指标" min-width="100" />
        <el-table-column label="阈值设定(标准线)" min-width="200">
          <template #default="{ row }">
            <div v-if="row.type === 'lower'">
              下限(再订货点)：<el-input-number v-model="thresholdForm.inventoryLower" :min="0" size="small" style="width: 100px" /> 个
            </div>
            <div v-else>
              上限(最大库存)：<el-input-number v-model="thresholdForm.inventoryUpper" :min="0" size="small" style="width: 100px" /> 个
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态判定" min-width="100" />
        <el-table-column label="调整动作(Then)" min-width="200">
          <template #default="{ row }">
            <el-input v-if="row.type === 'lower'" v-model="thresholdForm.inventoryLowerAction" placeholder="请输入调整动作" />
            <el-input v-else v-model="thresholdForm.inventoryUpperAction" placeholder="请输入调整动作" />
          </template>
        </el-table-column>
      </el-table>

      <h4 class="modal-section-title" style="margin-top: 20px">生产管理 - 进度偏差率</h4>
      <el-table :data="productionThresholdData" border>
        <el-table-column prop="module" label="管理模块" min-width="100" />
        <el-table-column prop="indicator" label="监控指标" min-width="100" />
        <el-table-column label="阈值设定(标准线)" min-width="180">
          <template #default="{ row }">
            偏差率：<el-input v-model="thresholdForm[row.key]" placeholder="请输入阈值" style="width: 100px" />
          </template>
        </el-table-column>
        <el-table-column label="状态判定" min-width="140">
          <template #default="{ row }">
            <el-select v-model="thresholdForm[row.statusKey]" placeholder="请选择">
              <el-option label="绿色(正常)" value="green" />
              <el-option label="黄色(预警)" value="yellow" />
              <el-option label="红色(异常)" value="red" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="调整动作(Then)" min-width="200">
          <template #default="{ row }">
            <el-input v-model="thresholdForm[row.actionKey]" placeholder="请输入调整动作" />
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="thresholdDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveThreshold">保存设置</el-button>
      </template>
    </el-dialog>

    <!-- 已设置阈值查看弹窗 -->
    <el-dialog v-model="configuredDialogVisible" title="供应链计划预警与调整模型（已设置）" width="900px">
      <h4 class="modal-section-title">库存管理 - 库存量</h4>
      <el-table :data="configuredInventoryData" border>
        <el-table-column prop="module" label="管理模块" min-width="100" />
        <el-table-column prop="indicator" label="监控指标" min-width="100" />
        <el-table-column label="阈值设定(标准线)" min-width="200">
          <template #default="{ row }">
            <div v-if="row.type === 'lower'">
              下限(再订货点)：<el-input-number v-model="configuredForm.inventoryLower" :min="0" size="small" style="width: 100px" /> 个
            </div>
            <div v-else>
              上限(最大库存)：<el-input-number v-model="configuredForm.inventoryUpper" :min="0" size="small" style="width: 100px" /> 个
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态判定" min-width="100" />
        <el-table-column label="调整动作(Then)" min-width="200">
          <template #default="{ row }">
            <el-input v-if="row.type === 'lower'" v-model="configuredForm.inventoryLowerAction" />
            <el-input v-else v-model="configuredForm.inventoryUpperAction" />
          </template>
        </el-table-column>
      </el-table>

      <h4 class="modal-section-title" style="margin-top: 20px">生产管理 - 进度偏差率</h4>
      <el-table :data="configuredProductionData" border>
        <el-table-column prop="module" label="管理模块" min-width="100" />
        <el-table-column prop="indicator" label="监控指标" min-width="100" />
        <el-table-column prop="threshold" label="阈值设定(标准线)" min-width="180" />
        <el-table-column label="状态判定" min-width="140">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.statusValue)" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="调整动作(Then)" min-width="200">
          <template #default="{ row }">
            <el-input v-model="configuredForm[row.actionKey]" />
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="configuredDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="saveConfiguredThreshold">保存设置</el-button>
      </template>
    </el-dialog>

    <!-- 创建采购单弹窗 -->
    <el-dialog v-model="purchaseDialogVisible" title="创建采购单" width="600px">
      <el-form :model="purchaseForm" label-width="100px">
        <el-form-item label="物料编号">
          <el-input v-model="purchaseForm.code" disabled />
        </el-form-item>
        <el-form-item label="物料名称">
          <el-input v-model="purchaseForm.name" disabled />
        </el-form-item>
        <el-form-item label="当前库存">
          <el-input v-model="purchaseForm.currentStock" disabled />
        </el-form-item>
        <el-form-item label="安全库存">
          <el-input v-model="purchaseForm.safetyStock" disabled />
        </el-form-item>
        <el-form-item label="建议采购量">
          <el-input-number v-model="purchaseForm.suggestQty" :min="1" style="width: 200px" />
          <span style="margin-left: 8px; color: #909399">（系统建议：{{ purchaseForm.suggestQty }}）</span>
        </el-form-item>
        <el-form-item label="期望到货日">
          <el-date-picker v-model="purchaseForm.expectDate" type="date" placeholder="选择日期" style="width: 200px" />
        </el-form-item>
        <el-form-item label="供应商">
          <el-select v-model="purchaseForm.supplier" placeholder="选择供应商" style="width: 100%">
            <el-option label="漳州市包装材料有限公司" value="S001" />
            <el-option label="东山县海产品加工厂" value="S002" />
            <el-option label="诏安县农副产品合作社" value="S003" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="purchaseForm.remark" type="textarea" :rows="2" placeholder="请输入备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="purchaseDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitPurchaseOrder">提交采购单</el-button>
      </template>
    </el-dialog>

    <!-- 执行调整弹窗 -->
    <el-dialog v-model="adjustmentDialogVisible" title="执行生产调整" width="600px">
      <el-form :model="adjustmentForm" label-width="100px">
        <el-form-item label="产品编号">
          <el-input v-model="adjustmentForm.code" disabled />
        </el-form-item>
        <el-form-item label="产品名称">
          <el-input v-model="adjustmentForm.name" disabled />
        </el-form-item>
        <el-form-item label="当前状态">
          <el-tag :type="adjustmentForm.statusType">{{ adjustmentForm.status }}</el-tag>
        </el-form-item>
        <el-form-item label="偏差率">
          <span :style="{ color: getDeviationColor(adjustmentForm.deviation), fontWeight: 600 }">{{ adjustmentForm.deviation }}</span>
        </el-form-item>
        <el-form-item label="调整方案">
          <el-radio-group v-model="adjustmentForm.plan">
            <el-radio label="overtime">延长工作时间</el-radio>
            <el-radio label="addLine">增加生产线</el-radio>
            <el-radio label="addWorker">调配人员支援</el-radio>
            <el-radio label="optimize">优化工序流程</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="预计完成时间">
          <el-date-picker v-model="adjustmentForm.expectComplete" type="datetime" placeholder="选择时间" style="width: 100%" />
        </el-form-item>
        <el-form-item label="执行说明">
          <el-input v-model="adjustmentForm.remark" type="textarea" :rows="2" placeholder="请输入执行说明" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="adjustmentDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAdjustment">确认执行</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

const activeTab = ref('material')
const searchCode = ref('')
const searchName = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

// 弹窗控制
const thresholdDialogVisible = ref(false)
const configuredDialogVisible = ref(false)
const purchaseDialogVisible = ref(false)
const adjustmentDialogVisible = ref(false)

// 采购单表单
const purchaseForm = ref({
  code: '', name: '', currentStock: '', safetyStock: '',
  suggestQty: 100, expectDate: null, supplier: '', remark: ''
})

// 调整表单
const adjustmentForm = ref({
  code: '', name: '', status: '', statusType: '', deviation: '',
  plan: 'overtime', expectComplete: null, remark: ''
})

// 物资数据
const materialData = [
  { code: 'WL001', name: '纸箱', unit: '个', dailyConsumption: 500, safetyStock: 200, warehouseCapacity: 3000, productionCapacity: 1000, leadTime: '3天' },
  { code: 'WL002', name: '诏安富硒蛋', unit: '箱', dailyConsumption: 380, safetyStock: 610, warehouseCapacity: 2400, productionCapacity: 870, leadTime: '2天' },
  { code: 'WL003', name: '东山虾皮', unit: '千克', dailyConsumption: 50, safetyStock: 30, warehouseCapacity: 1350, productionCapacity: 980, leadTime: '5天' },
  { code: 'WL004', name: '头水紫菜', unit: '包', dailyConsumption: 560, safetyStock: 270, warehouseCapacity: 6250, productionCapacity: 880, leadTime: '7天' },
  { code: 'WL005', name: '平和琯溪蜜柚', unit: '箱', dailyConsumption: 325, safetyStock: 530, warehouseCapacity: 3150, productionCapacity: 790, leadTime: '2天' },
  { code: 'WL006', name: '诏安红星青梅', unit: '千克', dailyConsumption: 1000, safetyStock: 3600, warehouseCapacity: 10800, productionCapacity: 2490, leadTime: '6天' },
  { code: 'WL007', name: '云霄枇杷', unit: '箱', dailyConsumption: 220, safetyStock: 80, warehouseCapacity: 6650, productionCapacity: 1050, leadTime: '6天' },
  { code: 'WL008', name: '漳浦六鳌地瓜', unit: '箱', dailyConsumption: 635, safetyStock: 260, warehouseCapacity: 3550, productionCapacity: 970, leadTime: '6天' },
  { code: 'WL009', name: '龙海浮宫杨梅', unit: '篮', dailyConsumption: 375, safetyStock: 780, warehouseCapacity: 4650, productionCapacity: 800, leadTime: '3天' },
  { code: 'WL010', name: '华安铁观音', unit: '盒', dailyConsumption: 120, safetyStock: 340, warehouseCapacity: 1700, productionCapacity: 170, leadTime: '4天' },
  { code: 'WL011', name: '南靖金线莲', unit: '千克', dailyConsumption: 655, safetyStock: 2010, warehouseCapacity: 6000, productionCapacity: 1370, leadTime: '5天' },
  { code: 'WL012', name: '长泰芦柑', unit: '箱', dailyConsumption: 745, safetyStock: 2730, warehouseCapacity: 13650, productionCapacity: 1170, leadTime: '5天' },
  { code: 'WL013', name: '东山鲍鱼', unit: '千克', dailyConsumption: 55, safetyStock: 320, warehouseCapacity: 1100, productionCapacity: 1530, leadTime: '6天' },
  { code: 'WL014', name: '诏安八仙茶', unit: '包', dailyConsumption: 235, safetyStock: 1030, warehouseCapacity: 5150, productionCapacity: 400, leadTime: '6天' },
  { code: 'WL015', name: '漳浦乌石荔枝', unit: '篮', dailyConsumption: 405, safetyStock: 1100, warehouseCapacity: 5500, productionCapacity: 990, leadTime: '3天' },
  { code: 'WL016', name: '龙文豆皮', unit: '包', dailyConsumption: 880, safetyStock: 2420, warehouseCapacity: 9650, productionCapacity: 1960, leadTime: '3天' },
  { code: 'WL017', name: '手工面线', unit: '箱', dailyConsumption: 710, safetyStock: 850, warehouseCapacity: 8900, productionCapacity: 960, leadTime: '7天' },
  { code: 'WL018', name: '东山巴浪鱼干', unit: '箱', dailyConsumption: 285, safetyStock: 140, warehouseCapacity: 1100, productionCapacity: 400, leadTime: '2天' },
  { code: 'WL019', name: '杜浔酥糖', unit: '包', dailyConsumption: 270, safetyStock: 1160, warehouseCapacity: 6950, productionCapacity: 360, leadTime: '7天' },
  { code: 'WL020', name: '真空包装袋', unit: '捆', dailyConsumption: 90, safetyStock: 300, warehouseCapacity: 1500, productionCapacity: 130, leadTime: '4天' }
]

// 库存预警数据
const inventoryWarningData = [
  { code: 'WL001', name: '纸箱', currentStock: 80, safetyStock: 200, ratio: 40, status: '严重缺货', statusType: 'danger', suggestion: '立即采购补货，预计需3天到货' },
  { code: 'WL003', name: '东山虾皮', currentStock: 15, safetyStock: 30, ratio: 50, status: '严重缺货', statusType: 'danger', suggestion: '紧急联系供应商，启动应急采购' },
  { code: 'WL018', name: '东山巴浪鱼干', currentStock: 50, safetyStock: 140, ratio: 36, status: '严重缺货', statusType: 'danger', suggestion: '加急采购，联系备选供应商' },
  { code: 'WL004', name: '头水紫菜', currentStock: 320, safetyStock: 270, ratio: 70, status: '库存预警', statusType: 'warning', suggestion: '计划补货，关注到货时间' },
  { code: 'WL009', name: '龙海浮宫杨梅', currentStock: 850, safetyStock: 780, ratio: 75, status: '库存预警', statusType: 'warning', suggestion: '下周安排采购' },
  { code: 'WL010', name: '华安铁观音', currentStock: 380, safetyStock: 340, ratio: 72, status: '库存预警', statusType: 'warning', suggestion: '正常采购流程' },
  { code: 'WL013', name: '东山鲍鱼', currentStock: 350, safetyStock: 320, ratio: 78, status: '库存预警', statusType: 'warning', suggestion: '监控库存变化' },
  { code: 'WL020', name: '真空包装袋', currentStock: 320, safetyStock: 300, ratio: 73, status: '库存预警', statusType: 'warning', suggestion: '常规补货' },
  { code: 'WL002', name: '诏安富硒蛋', currentStock: 1850, safetyStock: 610, ratio: 100, status: '库存正常', statusType: 'success', suggestion: '维持现状' },
  { code: 'WL005', name: '平和琯溪蜜柚', currentStock: 1680, safetyStock: 530, ratio: 100, status: '库存正常', statusType: 'success', suggestion: '维持现状' },
  { code: 'WL006', name: '诏安红星青梅', currentStock: 9500, safetyStock: 3600, ratio: 88, status: '库存正常', statusType: 'success', suggestion: '维持现状' },
  { code: 'WL007', name: '云霄枇杷', currentStock: 5200, safetyStock: 80, ratio: 100, status: '库存过剩', statusType: 'info', suggestion: '暂停采购，加快消耗' },
  { code: 'WL012', name: '长泰芦柑', currentStock: 12800, safetyStock: 2730, ratio: 100, status: '库存过剩', statusType: 'info', suggestion: '暂停采购，考虑促销' }
]

// 生产进度数据
const progressData = [
  { code: 'Ct95221', name: '漳州风味·农家优选礼盒', planQty: 2000, actualQty: 1750, deviation: '-12.5%', status: '严重延误', statusType: 'danger', adjustment: '启动加班方案，增加2条产线' },
  { code: 'Ct95227', name: '闽南红柚·红红火火礼盒', planQty: 960, actualQty: 880, deviation: '-8.3%', status: '进度滞后', statusType: 'warning', adjustment: '延长工作时间2小时' },
  { code: 'Ct95228', name: '半成品净菜组合', planQty: 2400, actualQty: 2200, deviation: '-8.3%', status: '进度滞后', statusType: 'warning', adjustment: '调配临时人员支援' },
  { code: 'Ct95229', name: '农家粗粮杂粮大礼包', planQty: 1200, actualQty: 1120, deviation: '-6.7%', status: '进度滞后', statusType: 'warning', adjustment: '优化工序流程' },
  { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', planQty: 3000, actualQty: 2950, deviation: '-1.7%', status: '进度正常', statusType: 'success', adjustment: '维持现有节奏' },
  { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', planQty: 1600, actualQty: 1580, deviation: '-1.3%', status: '进度正常', statusType: 'success', adjustment: '维持现有节奏' },
  { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', planQty: 3640, actualQty: 3700, deviation: '+1.6%', status: '进度正常', statusType: 'success', adjustment: '维持现有节奏' },
  { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', planQty: 3504, actualQty: 3450, deviation: '-1.5%', status: '进度正常', statusType: 'success', adjustment: '维持现有节奏' },
  { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', planQty: 1600, actualQty: 1620, deviation: '+1.3%', status: '进度正常', statusType: 'success', adjustment: '维持现有节奏' },
  { code: 'Ct95230', name: '野生干货菌菇礼包', planQty: 800, actualQty: 810, deviation: '+1.3%', status: '进度正常', statusType: 'success', adjustment: '维持现有节奏' }
]

// 过滤后的数据
const filteredData = computed(() => {
  let data = materialData
  if (searchCode.value) {
    data = data.filter(item => item.code.toLowerCase().includes(searchCode.value.toLowerCase()))
  }
  if (searchName.value) {
    data = data.filter(item => item.name.toLowerCase().includes(searchName.value.toLowerCase()))
  }
  return data
})

// 分页数据
const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredData.value.slice(start, start + pageSize.value)
})

// 阈值设置表格数据
const inventoryThresholdData = [
  { module: '库存管理', indicator: '库存量', type: 'lower', status: '低于下限' },
  { module: '', indicator: '', type: 'upper', status: '高于上限' }
]

const productionThresholdData = [
  { module: '生产管理', indicator: '进度偏差率', key: 'progressNormal', statusKey: 'progressNormalStatus', actionKey: 'progressNormalAction' },
  { module: '', indicator: '', key: 'progressWarning', statusKey: 'progressWarningStatus', actionKey: 'progressWarningAction' },
  { module: '', indicator: '', key: 'progressCritical', statusKey: 'progressCriticalStatus', actionKey: 'progressCriticalAction' }
]

const thresholdForm = ref({
  inventoryLower: null, inventoryUpper: null, inventoryLowerAction: '', inventoryUpperAction: '',
  progressNormal: '', progressNormalStatus: '', progressNormalAction: '',
  progressWarning: '', progressWarningStatus: '', progressWarningAction: '',
  progressCritical: '', progressCriticalStatus: '', progressCriticalAction: ''
})

const configuredInventoryData = [
  { module: '库存管理', indicator: '库存量', type: 'lower', status: '低于下限' },
  { module: '', indicator: '', type: 'upper', status: '高于上限' }
]

const configuredProductionData = [
  { module: '生产管理', indicator: '进度偏差率', threshold: '偏差率：<5%', status: '绿色(正常)', statusValue: 'green', actionKey: 'progressNormalAction' },
  { module: '', indicator: '', threshold: '偏差率：5%-10%', status: '黄色(预警)', statusValue: 'yellow', actionKey: 'progressWarningAction' },
  { module: '', indicator: '', threshold: '偏差率：>10%', status: '红色(异常)', statusValue: 'red', actionKey: 'progressCriticalAction' }
]

const configuredForm = ref({
  inventoryLower: 150, inventoryUpper: 2500,
  inventoryLowerAction: '紧急联系供应商加急配送',
  inventoryUpperAction: '暂停新订单，优化仓储布局',
  progressNormalAction: '维持现有生产节奏',
  progressWarningAction: '适当延长工作时间，调配人员支援',
  progressCriticalAction: '暂停生产，排查设备和流程问题'
})

const handleSearch = () => { currentPage.value = 1 }
const handleReset = () => { searchCode.value = ''; searchName.value = ''; currentPage.value = 1 }

const openThresholdModal = (row) => {
  if (row.code === 'WL001') thresholdDialogVisible.value = true
  else configuredDialogVisible.value = true
}

const getStatusType = (status) => ({ green: 'success', yellow: 'warning', red: 'danger' }[status] || 'info')
const getProgressColor = (status) => ({ '严重缺货': '#f56c6c', '库存预警': '#e6a23c', '库存正常': '#67c23a', '库存过剩': '#409eff' }[status] || '#909399')
const getDeviationColor = (deviation) => {
  const val = parseFloat(deviation)
  if (Math.abs(val) > 10) return '#f56c6c'
  if (Math.abs(val) > 5) return '#e6a23c'
  return '#67c23a'
}

const saveThreshold = () => { ElMessage.success('阈值设置已保存'); thresholdDialogVisible.value = false }
const saveConfiguredThreshold = () => { ElMessage.success('阈值设置已更新'); configuredDialogVisible.value = false }

// 创建采购单
const createPurchaseOrder = (row) => {
  const suggestQty = Math.max(row.safetyStock * 2 - row.currentStock, row.safetyStock)
  purchaseForm.value = {
    code: row.code,
    name: row.name,
    currentStock: row.currentStock,
    safetyStock: row.safetyStock,
    suggestQty: suggestQty,
    expectDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    supplier: '',
    remark: row.suggestion
  }
  purchaseDialogVisible.value = true
}

const submitPurchaseOrder = () => {
  if (!purchaseForm.value.supplier) {
    ElMessage.warning('请选择供应商')
    return
  }
  ElMessage.success(`采购单已创建：${purchaseForm.value.name} x ${purchaseForm.value.suggestQty}`)
  purchaseDialogVisible.value = false
}

// 执行生产调整
const executeAdjustment = (row) => {
  adjustmentForm.value = {
    code: row.code,
    name: row.name,
    status: row.status,
    statusType: row.statusType,
    deviation: row.deviation,
    plan: 'overtime',
    expectComplete: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    remark: row.adjustment
  }
  adjustmentDialogVisible.value = true
}

const submitAdjustment = () => {
  const planNames = { overtime: '延长工作时间', addLine: '增加生产线', addWorker: '调配人员支援', optimize: '优化工序流程' }
  ElMessage.success(`已执行调整方案：${planNames[adjustmentForm.value.plan]}`)
  adjustmentDialogVisible.value = false
}
</script>

<style scoped>
.plan-warning { padding: 20px; }
.page-header { margin-bottom: 20px; }
.page-header h2 { font-size: 22px; font-weight: 500; color: #303133; margin: 0 0 8px 0; }
.page-header .subtitle { font-size: 14px; color: #909399; margin: 0; }
.function-tabs { display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }

.stats-row {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}
.stat-item {
  flex: 1;
  background: #fff;
  border-radius: 8px;
  padding: 24px 20px;
  text-align: center;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}
.stat-item .stat-num {
  font-size: 40px;
  font-weight: 600;
  line-height: 1;
}
.stat-item .stat-text {
  font-size: 14px;
  color: #666;
  margin-top: 12px;
}
.stat-item.danger .stat-num { color: #f56c6c; }
.stat-item.warning .stat-num { color: #e6a23c; }
.stat-item.success .stat-num { color: #67c23a; }
.stat-item.info .stat-num { color: #409eff; }

.search-section { display: flex; gap: 12px; margin-bottom: 12px; }
.search-section :deep(.el-form-item) { margin-bottom: 0; }
.filter-label { font-size: 13px; color: #666; margin-right: 8px; }
.pagination-wrapper { display: flex; justify-content: flex-end; margin-top: 16px; }
.modal-section-title { font-size: 15px; font-weight: 500; color: #333; margin-bottom: 12px; }
</style>
