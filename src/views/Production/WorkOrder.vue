<template>
  <div class="work-order page-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>填写生产工单</h2>
      <p class="subtitle">根据生产计划创建生产工单，管理物料清单、工序流程和质量检验</p>
    </div>

    <!-- 生产工单基本信息 -->
    <el-card class="form-card">
      <template #header>
        <span class="card-title-bar">生产工单基本信息</span>
      </template>
      <el-form :model="workOrderForm" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="工单编号">
              <el-input :value="generatedOrderNo" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="选择生产计划">
              <el-select v-model="workOrderForm.planNo" placeholder="请选择生产计划" style="width: 100%" @change="onPlanChange">
                <el-option v-for="plan in planOptions" :key="plan.planNo" :label="`${plan.planNo} - ${plan.planName}`" :value="plan.planNo" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="计划名称">
              <el-input v-model="workOrderForm.planName" readonly placeholder="选择计划后自动填充" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="产品名称">
              <el-select v-model="workOrderForm.productCode" placeholder="请选择产品" style="width: 100%" @change="onProductChange">
                <el-option v-for="p in productOptions" :key="p.code" :label="p.name" :value="p.code" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="生产数量">
              <el-input-number v-model="workOrderForm.quantity" :min="0" controls-position="right" style="width: 100%" @change="updateMaterialRequirements" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="生产单位">
              <el-input v-model="workOrderForm.unit" readonly placeholder="自动填充" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="领料仓库">
              <el-input v-model="workOrderForm.warehouse" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="生产班组">
              <el-select v-model="workOrderForm.team" placeholder="请选择生产班组" style="width: 100%">
                <el-option label="A班组（白班 08:00-16:00）" value="A班组" />
                <el-option label="B班组（中班 16:00-24:00）" value="B班组" />
                <el-option label="C班组（夜班 00:00-08:00）" value="C班组" />
                <el-option label="临时班组（加班）" value="临时班组" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="班组人数">
              <el-input-number v-model="workOrderForm.teamSize" :min="1" controls-position="right" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="开始日期">
              <el-date-picker v-model="workOrderForm.startDate" type="datetime" placeholder="选择开始时间" style="width: 100%" :default-value="defaultDate" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="完工日期">
              <el-date-picker v-model="workOrderForm.endDate" type="datetime" placeholder="选择完工时间" style="width: 100%" :default-value="defaultDate" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="预计工时(h)">
              <el-input-number v-model="workOrderForm.estimatedHours" :min="0" :step="0.5" controls-position="right" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="工单状态">
              <el-select v-model="workOrderForm.status" style="width: 100%">
                <el-option label="待派工" value="待派工" />
                <el-option label="已派工" value="已派工" />
                <el-option label="生产中" value="生产中" />
                <el-option label="已完结" value="已完结" />
                <el-option label="已取消" value="已取消" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="优先级">
              <el-select v-model="workOrderForm.priority" style="width: 100%">
                <el-option label="普通" value="普通" />
                <el-option label="紧急" value="紧急" />
                <el-option label="特急" value="特急" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="填写人">
              <el-input v-model="workOrderForm.creator" placeholder="请输入填写人姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="备注说明">
              <el-input v-model="workOrderForm.remark" type="textarea" :rows="2" placeholder="请输入工单备注（选填）" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <!-- 生产物料清单(BOM) -->
    <el-card class="form-card">
      <template #header>
        <div class="card-header-flex">
          <span class="card-title-bar">生产物料清单（BOM）</span>
          <div class="header-buttons">
            <el-button size="small" @click="autoCalculateMaterials">自动计算用量</el-button>
            <el-button type="primary" size="small" @click="addMaterialRow"><el-icon><Plus /></el-icon> 添加物料</el-button>
          </div>
        </div>
      </template>
      <el-alert title="提示：根据生产数量和BOM配方自动计算物料需求。请确认物料库存充足，如有不足请及时采购。" type="info" :closable="false" show-icon style="margin-bottom: 12px" />
      <el-table :data="materialData" border style="width: 100%">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="物料名称" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">
            <el-select v-model="row.materialName" placeholder="请选择物料" filterable style="width: 100%" @change="onMaterialSelect(row)">
              <el-option v-for="m in materialOptions" :key="m.name" :label="m.name" :value="m.name" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="spec" label="规格" min-width="120" show-overflow-tooltip />
        <el-table-column prop="unitQty" label="单位用量" min-width="90" align="right" />
        <el-table-column prop="productionQty" label="生产数量" min-width="90" align="right" />
        <el-table-column prop="totalNeed" label="总需求量" min-width="100" align="right" />
        <el-table-column label="当前库存" min-width="110" align="right">
          <template #default="{ row }"><el-input-number v-model="row.stock" :min="0" size="small" controls-position="right" style="width: 100%" @change="calculateShortage(row)" /></template>
        </el-table-column>
        <el-table-column prop="shortage" label="缺料数量" min-width="90" align="right">
          <template #default="{ row }">
            <span :class="{ 'text-danger': row.shortage > 0 }">{{ row.shortage }}</span>
          </template>
        </el-table-column>
        <el-table-column label="物料状态" min-width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.shortage > 0 ? 'danger' : 'success'" size="small">{{ row.shortage > 0 ? '缺料' : '充足' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="70" align="center" fixed="right">
          <template #default="{ $index }">
            <el-button type="danger" link @click="removeMaterialRow($index)"><el-icon><Delete /></el-icon></el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 生产工序流程 -->
    <el-card class="form-card">
      <template #header>
        <div class="card-header-flex">
          <span class="card-title-bar">生产工序流程</span>
          <el-button type="primary" size="small" @click="addProcessRow"><el-icon><Plus /></el-icon> 添加工序</el-button>
        </div>
      </template>
      <el-table :data="processData" border style="width: 100%">
        <el-table-column prop="stepNo" label="工序号" width="80" align="center" />
        <el-table-column label="工序名称" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">
            <el-select v-model="row.processName" placeholder="请选择工序" style="width: 100%">
              <el-option v-for="p in processOptions" :key="p" :label="p" :value="p" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="工作中心" min-width="140" show-overflow-tooltip>
          <template #default="{ row }">
            <el-select v-model="row.workCenter" placeholder="请选择" style="width: 100%">
              <el-option v-for="c in workCenterOptions" :key="c" :label="c" :value="c" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="标准工时(分)" min-width="120" align="right">
          <template #default="{ row }"><el-input-number v-model="row.standardTime" :min="0" size="small" controls-position="right" style="width: 100%" /></template>
        </el-table-column>
        <el-table-column label="实际工时(分)" min-width="120" align="right">
          <template #default="{ row }"><el-input-number v-model="row.actualTime" :min="0" size="small" controls-position="right" style="width: 100%" /></template>
        </el-table-column>
        <el-table-column label="工序状态" min-width="120">
          <template #default="{ row }">
            <el-select v-model="row.status" style="width: 100%">
              <el-option label="未开始" value="未开始" />
              <el-option label="进行中" value="进行中" />
              <el-option label="已完成" value="已完成" />
              <el-option label="暂停" value="暂停" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="负责人" min-width="120">
          <template #default="{ row }"><el-input v-model="row.manager" placeholder="负责人" /></template>
        </el-table-column>
        <el-table-column label="备注" min-width="150" show-overflow-tooltip>
          <template #default="{ row }"><el-input v-model="row.remark" placeholder="备注" /></template>
        </el-table-column>
        <el-table-column label="操作" width="70" align="center" fixed="right">
          <template #default="{ $index }">
            <el-button type="danger" link @click="removeProcessRow($index)"><el-icon><Delete /></el-icon></el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 质量检验标准 -->
    <el-card class="form-card">
      <template #header>
        <div class="card-header-flex">
          <span class="card-title-bar">质量检验标准</span>
          <el-button type="primary" size="small" @click="addQualityRow"><el-icon><Plus /></el-icon> 添加检验项</el-button>
        </div>
      </template>
      <el-table :data="qualityData" border style="width: 100%">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="检验项目" min-width="160" show-overflow-tooltip>
          <template #default="{ row }"><el-input v-model="row.item" placeholder="如：重量检验" /></template>
        </el-table-column>
        <el-table-column label="检验标准" min-width="180" show-overflow-tooltip>
          <template #default="{ row }"><el-input v-model="row.standard" placeholder="如：误差±5g" /></template>
        </el-table-column>
        <el-table-column label="检验方法" min-width="120">
          <template #default="{ row }">
            <el-select v-model="row.method" placeholder="请选择" style="width: 100%">
              <el-option label="全检" value="全检" />
              <el-option label="抽检" value="抽检" />
              <el-option label="首件检" value="首件检" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="检验结果" min-width="120">
          <template #default="{ row }">
            <el-select v-model="row.result" placeholder="待检验" style="width: 100%">
              <el-option label="待检验" value="" />
              <el-option label="合格" value="合格" />
              <el-option label="不合格" value="不合格" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="检验人" min-width="120">
          <template #default="{ row }"><el-input v-model="row.inspector" placeholder="检验人姓名" /></template>
        </el-table-column>
        <el-table-column label="备注" min-width="150" show-overflow-tooltip>
          <template #default="{ row }"><el-input v-model="row.remark" placeholder="备注" /></template>
        </el-table-column>
        <el-table-column label="操作" width="70" align="center" fixed="right">
          <template #default="{ $index }">
            <el-button type="danger" link @click="removeQualityRow($index)"><el-icon><Delete /></el-icon></el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="form-footer">
        <el-button @click="saveDraft"><el-icon><Document /></el-icon> 保存草稿</el-button>
        <el-button type="warning" @click="printWorkOrder"><el-icon><Printer /></el-icon> 打印工单</el-button>
        <el-button type="success" @click="submitWorkOrder"><el-icon><Check /></el-icon> 提交工单</el-button>
      </div>
    </el-card>

    <!-- 生产工单明细表 -->
    <el-card class="form-card">
      <template #header>
        <div class="card-header-flex">
          <span class="card-title-bar">生产工单明细表</span>
          <div class="header-buttons">
            <el-select v-model="filterStatus" placeholder="全部状态" clearable style="width: 120px" @change="filterWorkOrders">
              <el-option label="待派工" value="待派工" />
              <el-option label="已派工" value="已派工" />
              <el-option label="生产中" value="生产中" />
              <el-option label="已完结" value="已完结" />
              <el-option label="已取消" value="已取消" />
            </el-select>
            <el-button size="small" @click="exportWorkOrders"><el-icon><Download /></el-icon> 导出报表</el-button>
          </div>
        </div>
      </template>
      <el-table :data="paginatedWorkOrders" stripe border style="width: 100%">
        <el-table-column prop="orderNo" label="工单编号" min-width="130" show-overflow-tooltip />
        <el-table-column prop="planNo" label="生产计划" min-width="140" show-overflow-tooltip />
        <el-table-column prop="productName" label="产品名称" min-width="160" show-overflow-tooltip />
        <el-table-column prop="quantity" label="生产数量" min-width="85" align="right" />
        <el-table-column prop="completed" label="完成数量" min-width="85" align="right" />
        <el-table-column prop="team" label="生产班组" min-width="100" show-overflow-tooltip />
        <el-table-column prop="createTime" label="创建时间" min-width="140" show-overflow-tooltip />
        <el-table-column label="状态" min-width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="完成进度" min-width="100">
          <template #default="{ row }">
            <el-progress :percentage="getProgress(row)" :stroke-width="12" />
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="140" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="viewWorkOrder(row)"><el-icon><View /></el-icon></el-button>
            <el-button type="warning" link @click="editWorkOrder(row)"><el-icon><Edit /></el-icon></el-button>
            <el-button type="danger" link @click="deleteWorkOrder(row)"><el-icon><Delete /></el-icon></el-button>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="filteredWorkOrders.length === 0" class="empty-state">
        <el-icon :size="48" color="#c0c4cc"><Document /></el-icon>
        <p>暂无生产工单数据，请先填写并提交工单</p>
      </div>
      <div v-else class="pagination-section">
        <span class="pagination-info">共 {{ filteredWorkOrders.length }} 条记录</span>
        <el-pagination v-model:current-page="workOrderPage" :page-size="10" :total="filteredWorkOrders.length" layout="prev, pager, next" />
      </div>
    </el-card>

    <!-- 工单打印模板(隐藏) -->
    <div ref="printAreaRef" class="workorder-print">
      <h2 class="print-title">生产工单</h2>
      <p class="print-meta">生成日期：{{ systemStore.systemDateISO }}</p>
      <table class="print-table print-basic">
        <tbody>
          <tr>
            <th>提交人</th><td>{{ workOrderForm.creator || '-' }}</td>
            <th>提交时间</th><td>{{ systemStore.systemDateISO }}</td>
          </tr>
          <tr>
            <th>生产计划编号</th><td>{{ workOrderForm.planNo || '-' }}</td>
            <th>生产计划名称</th><td>{{ workOrderForm.planName || '-' }}</td>
          </tr>
          <tr>
            <th>领料仓库</th><td>{{ workOrderForm.warehouse || '-' }}</td>
            <th>生产班组</th><td>{{ workOrderForm.team || '-' }}</td>
          </tr>
          <tr>
            <th>班组人数</th><td>{{ workOrderForm.teamSize }}人</td>
            <th>工单开始日期</th><td>{{ workOrderForm.startDate || '-' }}</td>
          </tr>
          <tr>
            <th>工单完工日期</th><td>{{ workOrderForm.endDate || '-' }}</td>
            <th>工单状态</th><td>{{ workOrderForm.status || '-' }}</td>
          </tr>
          <tr>
            <th>生产工单名称</th><td>{{ workOrderForm.productName || '-' }}</td>
            <th>生产工单编号</th><td>{{ generatedOrderNo }}</td>
          </tr>
          <tr>
            <th>产品编号</th><td>{{ workOrderForm.productCode || '-' }}</td>
            <th>生产数量</th><td>{{ workOrderForm.quantity }} {{ workOrderForm.unit }}</td>
          </tr>
        </tbody>
      </table>
      <h3 class="print-section-title">生产工序明细表</h3>
      <table class="print-table">
        <thead>
          <tr>
            <th>工序号</th>
            <th>工序名称</th>
            <th>工作中心</th>
            <th>标准工时(分)</th>
            <th>实际工时(分)</th>
            <th>状态</th>
            <th>负责人</th>
            <th>备注</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in processData" :key="row.stepNo">
            <td>{{ row.stepNo }}</td>
            <td>{{ row.processName || '-' }}</td>
            <td>{{ row.workCenter || '-' }}</td>
            <td>{{ row.standardTime }}</td>
            <td>{{ row.actualTime }}</td>
            <td>{{ row.status }}</td>
            <td>{{ row.manager || '-' }}</td>
            <td>{{ row.remark || '-' }}</td>
          </tr>
        </tbody>
      </table>
      <h3 class="print-section-title">物料产品明细表</h3>
      <table class="print-table">
        <thead>
          <tr>
            <th>物料名称</th>
            <th>规格</th>
            <th>单位用量</th>
            <th>生产数量</th>
            <th>需求总量</th>
            <th>库存</th>
            <th>缺口</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, idx) in materialData" :key="idx">
            <td>{{ row.materialName || '-' }}</td>
            <td>{{ row.spec || '-' }}</td>
            <td>{{ row.unitQty }}</td>
            <td>{{ row.productionQty }}</td>
            <td>{{ row.totalNeed }}</td>
            <td>{{ row.stock }}</td>
            <td>{{ row.shortage }}</td>
          </tr>
        </tbody>
      </table>
      <h3 class="print-section-title">质量检验项目</h3>
      <table class="print-table">
        <thead>
          <tr>
            <th>检验项目</th>
            <th>检验标准</th>
            <th>检验方法</th>
            <th>检验结果</th>
            <th>检验员</th>
            <th>备注</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, idx) in qualityData" :key="idx">
            <td>{{ row.item || '-' }}</td>
            <td>{{ row.standard || '-' }}</td>
            <td>{{ row.method || '-' }}</td>
            <td>{{ row.result || '-' }}</td>
            <td>{{ row.inspector || '-' }}</td>
            <td>{{ row.remark || '-' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted } from 'vue'
import { Plus, Delete, Document, Check, Download, View, Edit, Printer } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useSystemStore } from '@/stores/system'
import { dbAPI } from '@/api/db'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

const systemStore = useSystemStore()
const loading = ref(false)
const defaultDate = computed(() => systemStore.systemDate)

// 工单列表（提前声明，供工单编号计算使用）
const workOrderList = ref([])

// 打印区域引用
const printAreaRef = ref(null)

// 日期部分（用于工单编号）
const datePart = computed(() => {
  const y = systemStore.systemYear
  const m = String(systemStore.FIXED_MONTH).padStart(2, '0')
  const d = String(systemStore.FIXED_DAY).padStart(2, '0')
  return `${y}${m}${d}`
})

// 解析工单号尾号
function parseSuffix(orderNo) {
  const m = orderNo?.match(/^WO\d{8}(\d{4})$/)
  return m ? Number(m[1]) : 0
}

// 计算下一个序号
const nextSeq = computed(() => {
  const prefix = `WO${datePart.value}`
  const suffixes = workOrderList.value
    .map(o => o.orderNo)
    .filter(no => no?.startsWith(prefix))
    .map(parseSuffix)
    .filter(n => n > 0)
  const max = suffixes.length > 0 ? Math.max(...suffixes) : 0
  return max + 1
})

// 生成工单编号（动态年份 + 自增序号）
const generatedOrderNo = computed(() => {
  return `WO${datePart.value}${String(nextSeq.value).padStart(4, '0')}`
})

// 产品选项（从 API 加载）
const productOptions = ref([
  { code: 'Ct95221', name: '经典风味·农家优选礼盒', unit: '盒' },
  { code: 'Ct95222', name: '黄金砂糖橘·如意分享装', unit: '件' },
  { code: 'Ct95223', name: '智利进口车厘子 (双J双斤装)', unit: '箱' },
  { code: 'Ct95224', name: '农家土鸡蛋·五谷杂粮组合', unit: '套' },
  { code: 'Ct95225', name: '团圆福气全家欢蔬菜大礼包', unit: '盒' },
  { code: 'Ct95226', name: '精选有机时令蔬菜篮 (8味)', unit: '套' },
  { code: 'Ct95227', name: '蜜香红柚·红红火火礼盒', unit: '盒' },
  { code: 'Ct95228', name: '半成品净菜组合', unit: '箱' },
  { code: 'Ct95229', name: '农家粗粮杂粮大礼包', unit: '套' },
  { code: 'Ct95230', name: '野生干货菌菇礼包', unit: '盒' }
])

// 计划选项（动态响应年份变化）
const planOptions = computed(() => [
  { planNo: `SCP${systemStore.systemYear}01220001`, planName: '年货节礼盒计划', productCode: 'Ct95221' }
])

// 物料选项（从 API 加载）
const materialOptions = ref([
  { name: '定制礼盒(包材)', spec: '1个', unitQty: 1, stock: 500 },
  { name: '东山虾皮', spec: '250g/袋', unitQty: 2, stock: 3000 },
  { name: '头水紫菜', spec: '100g/包', unitQty: 2, stock: 2500 },
  { name: '诏安富硒蛋', spec: '30枚/盒', unitQty: 1, stock: 1200 },
  { name: '黄金砂糖橘', spec: '500g/袋', unitQty: 4, stock: 6000 },
  { name: '智利车厘子JJ级', spec: '500g/盒', unitQty: 4, stock: 2000 },
  { name: '农家土鸡蛋', spec: '30枚/盒', unitQty: 2, stock: 3000 },
  { name: '五谷杂粮包', spec: '500g/袋', unitQty: 3, stock: 4000 }
])

// 工序选项（从 API 加载）
const processOptions = ref(['原料验收入库', '原料清洗消毒', '原料切配加工', '产品分拣称重', '产品真空包装', '产品冷链包装', '礼盒组装打包', '成品质量检验', '成品入库上架', '成品出库发货'])

// 工作中心选项（从 API 加载）
const workCenterOptions = ref(['原料清洗区', '切配加工区', '包装生产线A', '包装生产线B', '冷链包装区', '质检区'])

// 工单表单
const workOrderForm = ref({
  planNo: '',
  planName: '',
  productCode: '',
  productName: '',
  quantity: 0,
  unit: '',
  warehouse: '主生产仓库',
  team: '',
  teamSize: 8,
  startDate: null,
  endDate: null,
  estimatedHours: 0,
  status: '待派工',
  priority: '普通',
  creator: '',
  remark: ''
})

const onPlanChange = () => {
  const plan = planOptions.value.find(p => p.planNo === workOrderForm.value.planNo)
  if (plan) {
    workOrderForm.value.planName = plan.planName
    workOrderForm.value.productCode = plan.productCode
    onProductChange()
  }
}

const onProductChange = () => {
  const product = productOptions.value.find(p => p.code === workOrderForm.value.productCode)
  if (product) {
    workOrderForm.value.productName = product.name
    workOrderForm.value.unit = product.unit
  }
}

// 物料数据
const materialData = ref([
  { materialName: '', spec: '', unitQty: 0, productionQty: 0, totalNeed: 0, stock: 0, shortage: 0 }
])

const addMaterialRow = () => {
  materialData.value.push({ materialName: '', spec: '', unitQty: 0, productionQty: 0, totalNeed: 0, stock: 0, shortage: 0 })
}

const removeMaterialRow = (index) => {
  if (materialData.value.length > 1) materialData.value.splice(index, 1)
}

const onMaterialSelect = (row) => {
  const material = materialOptions.value.find(m => m.name === row.materialName)
  if (material) {
    row.spec = material.spec
    row.unitQty = material.unitQty
    row.stock = material.stock
    row.productionQty = workOrderForm.value.quantity
    row.totalNeed = row.unitQty * row.productionQty
    calculateShortage(row)
  }
}

const calculateShortage = (row) => {
  row.shortage = Math.max(0, row.totalNeed - row.stock)
}

const updateMaterialRequirements = () => {
  materialData.value.forEach(row => {
    row.productionQty = workOrderForm.value.quantity
    row.totalNeed = row.unitQty * row.productionQty
    calculateShortage(row)
  })
}

const autoCalculateMaterials = () => {
  updateMaterialRequirements()
  ElMessage.success('物料用量已自动计算')
}

// 工序数据
const processData = ref([
  { stepNo: 10, processName: '', workCenter: '', standardTime: 0, actualTime: 0, status: '未开始', manager: '', remark: '' }
])

const addProcessRow = () => {
  const lastNo = processData.value.length > 0 ? processData.value[processData.value.length - 1].stepNo : 0
  processData.value.push({ stepNo: lastNo + 10, processName: '', workCenter: '', standardTime: 0, actualTime: 0, status: '未开始', manager: '', remark: '' })
}

const removeProcessRow = (index) => {
  if (processData.value.length > 1) processData.value.splice(index, 1)
}

// 质检数据
const qualityData = ref([
  { item: '', standard: '', method: '', result: '', inspector: '', remark: '' }
])

const addQualityRow = () => {
  qualityData.value.push({ item: '', standard: '', method: '', result: '', inspector: '', remark: '' })
}

const removeQualityRow = (index) => {
  if (qualityData.value.length > 1) qualityData.value.splice(index, 1)
}

// 格式化系统创建时间（年份使用仿真年份，时分使用真实时间）
function formatSystemCreateTime(now) {
  const y = systemStore.systemYear
  const m = String(systemStore.FIXED_MONTH).padStart(2, '0')
  const d = String(systemStore.FIXED_DAY).padStart(2, '0')
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${d} ${hh}:${mm}`
}

// 保存和提交
const saveDraft = () => { ElMessage.success('草稿已保存') }
const printWorkOrder = async () => {
  if (!printAreaRef.value) {
    ElMessage.warning('打印模板未准备好')
    return
  }
  await nextTick()
  const canvas = await html2canvas(printAreaRef.value, { scale: 2, useCORS: true, backgroundColor: '#ffffff' })
  const imgData = canvas.toDataURL('image/png')
  const pdf = new jsPDF('p', 'mm', 'a4')
  const pdfWidth = pdf.internal.pageSize.getWidth()
  const pdfHeight = (canvas.height * pdfWidth) / canvas.width
  const pageHeight = pdf.internal.pageSize.getHeight()
  let heightLeft = pdfHeight
  let position = 0
  pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight)
  heightLeft -= pageHeight
  while (heightLeft > 0) {
    position -= pageHeight
    pdf.addPage()
    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight)
    heightLeft -= pageHeight
  }
  const fileName = `生产工单_${generatedOrderNo.value}_${systemStore.systemDateISO}.pdf`
  pdf.save(fileName)
  ElMessage.success(`已导出: ${fileName}`)
}
const submitWorkOrder = () => {
  if (!workOrderForm.value.productCode || !workOrderForm.value.quantity) {
    ElMessage.warning('请填写完整的工单信息')
    return
  }
  const now = new Date()
  const newOrder = {
    orderNo: generatedOrderNo.value,
    planNo: workOrderForm.value.planNo || '-',
    productName: workOrderForm.value.productName,
    quantity: workOrderForm.value.quantity,
    completed: 0,
    team: workOrderForm.value.team,
    createTime: formatSystemCreateTime(now),
    status: workOrderForm.value.status
  }
  workOrderList.value.unshift(newOrder)
  filterWorkOrders()
  ElMessage.success('工单提交成功')
}

// 筛选后的工单列表
const filteredWorkOrders = ref([])
const filterStatus = ref('')
const workOrderPage = ref(1)

const filterWorkOrders = () => {
  if (filterStatus.value) {
    filteredWorkOrders.value = workOrderList.value.filter(o => o.status === filterStatus.value)
  } else {
    filteredWorkOrders.value = [...workOrderList.value]
  }
}
filterWorkOrders()

const paginatedWorkOrders = computed(() => {
  const start = (workOrderPage.value - 1) * 10
  return filteredWorkOrders.value.slice(start, start + 10)
})

const getStatusType = (status) => {
  const map = { '待派工': 'info', '已派工': 'primary', '生产中': 'warning', '已完结': 'success', '已取消': 'danger' }
  return map[status] || 'info'
}

const getProgress = (row) => {
  if (!row.quantity) return 0
  return Math.round((row.completed / row.quantity) * 100)
}

const viewWorkOrder = (row) => { ElMessage.info(`查看工单: ${row.orderNo}`) }
const editWorkOrder = (row) => { ElMessage.info(`编辑工单: ${row.orderNo}`) }
const deleteWorkOrder = (row) => {
  ElMessageBox.confirm('确定要删除此工单吗？', '提示', { type: 'warning' }).then(() => {
    const index = workOrderList.value.findIndex(o => o.orderNo === row.orderNo)
    if (index > -1) {
      workOrderList.value.splice(index, 1)
      filterWorkOrders()
      ElMessage.success('删除成功')
    }
  }).catch(() => {})
}
const exportWorkOrders = () => {
  if (!filteredWorkOrders.value.length) {
    ElMessage.warning('暂无工单可导出')
    return
  }
  const data = filteredWorkOrders.value.map(row => ({
    '工单编号': row.orderNo,
    '生产计划': row.planNo || '-',
    '产品名称': row.productName || '-',
    '生产数量': row.quantity ?? 0,
    '完成数量': row.completed ?? 0,
    '完成进度(%)': `${getProgress(row)}`,
    '生产班组': row.team || '-',
    '创建时间': row.createTime || '-',
    '状态': row.status || '-'
  }))
  const ws = XLSX.utils.json_to_sheet(data)
  ws['!cols'] = [
    { wch: 14 }, { wch: 16 }, { wch: 22 }, { wch: 12 }, { wch: 12 },
    { wch: 12 }, { wch: 14 }, { wch: 18 }, { wch: 10 }
  ]
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '生产工单')
  const fileName = `生产工单_${systemStore.systemDateISO}.xlsx`
  XLSX.writeFile(wb, fileName)
  ElMessage.success(`已导出: ${fileName}`)
}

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
          unit: p.unit || '套'
        }))
      }
    }

    // 加载工作中心选项
    const centersRes = await dbAPI.getSimWorkCenters()
    if (centersRes.success && centersRes.data) {
      const centers = centersRes.data.items || centersRes.data || []
      if (Array.isArray(centers) && centers.length > 0) {
        workCenterOptions.value = centers.map(c => c.name)
      }
    }

    // 加载已有的工单列表
    const ordersRes = await dbAPI.getSimWorkOrders()
    if (ordersRes.success && ordersRes.data) {
      const orders = ordersRes.data.items || ordersRes.data || []
      if (Array.isArray(orders) && orders.length > 0) {
        workOrderList.value = orders.map(o => ({
          orderNo: o.order_no,
          planNo: o.plan_no || '-',
          productName: o.product_name,
          quantity: o.quantity,
          completed: o.completed || 0,
          team: o.team,
          createTime: o.create_time,
          status: o.status
        }))
        filterWorkOrders()
      }
    }
  } catch (error) {
    console.error('加载工单数据失败:', error)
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

.header-buttons {
  display: flex;
  gap: 8px;
}

.form-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 16px;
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
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #a8abb2;
}

.empty-state p {
  margin-top: 12px;
  font-size: 14px;
}

.text-danger {
  color: #f56c6c;
  font-weight: 500;
}

/* 工单打印样式 */
.workorder-print {
  position: fixed;
  left: -9999px;
  top: -9999px;
  width: 900px;
  background: #fff;
  color: #303133;
  padding: 20px;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.print-title {
  margin: 0 0 6px;
  font-size: 22px;
  font-weight: 600;
  text-align: center;
}

.print-meta {
  margin: 0 0 12px;
  font-size: 12px;
  color: #606266;
  text-align: center;
}

.print-section-title {
  margin: 16px 0 8px;
  font-size: 14px;
  font-weight: 600;
  border-left: 3px solid #1890ff;
  padding-left: 8px;
}

.print-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.print-table th,
.print-table td {
  border: 1px solid #dcdfe6;
  padding: 8px 10px;
  text-align: left;
}

.print-table thead th {
  background: #f5f7fa;
  font-weight: 600;
}

.print-basic th {
  width: 120px;
  background: #f5f7fa;
  font-weight: 600;
}

:deep(.el-card__header) {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

:deep(.el-card__body) {
  padding: 20px;
}
</style>
