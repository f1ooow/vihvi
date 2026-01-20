<template>
  <div class="purchase-data-page">
    <!-- 面包屑 -->
    <div class="breadcrumb">
      数据中心 / <span class="current">采购数据</span>
    </div>

    <!-- 统计卡片 -->
    <div class="stat-cards">
      <template v-if="activeTab === 'items'">
        <div class="stat-card">
          <div class="stat-label">采购总额</div>
          <div class="stat-value">{{ formatCurrency(itemsStats.total_amount) }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">采购记录数</div>
          <div class="stat-value">{{ formatNumber(itemsStats.record_count) }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">采购数量</div>
          <div class="stat-value">{{ formatNumber(itemsStats.total_quantity) }}</div>
          <div class="stat-trend">件</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">合格率</div>
          <div class="stat-value" :class="{ 'text-success': itemsStats.qualified_rate >= 95, 'text-warning': itemsStats.qualified_rate < 95 }">
            {{ itemsStats.qualified_rate }}%
          </div>
        </div>
      </template>
      <template v-else>
        <div class="stat-card">
          <div class="stat-label">采购总额</div>
          <div class="stat-value">{{ formatCurrency(orderStats.total_amount) }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">订单总数</div>
          <div class="stat-value">{{ formatNumber(orderStats.order_count) }}</div>
          <div class="stat-trend">笔</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">平均订单金额</div>
          <div class="stat-value">{{ formatCurrency(orderStats.avg_order_amount) }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">供应商数</div>
          <div class="stat-value">{{ formatNumber(orderStats.supplier_count) }}</div>
          <div class="stat-trend">家</div>
        </div>
      </template>
    </div>

    <!-- 数据卡片 -->
    <el-card class="data-card">
      <template #header>
        <div class="card-header">
          <el-tabs v-model="activeTab" @tab-change="handleTabChange">
            <el-tab-pane label="采购商品明细" name="items" />
            <el-tab-pane label="采购订单" name="orders" />
          </el-tabs>
        </div>
      </template>

      <!-- 筛选条件 -->
      <div class="filter-bar">
        <el-form :inline="true" :model="filters" class="filter-form">
          <el-form-item label="时间范围">
            <el-select v-model="filters.dateRange" @change="handleDateRangeChange" style="width: 120px">
              <el-option label="近7天" value="7" />
              <el-option label="近30天" value="30" />
              <el-option label="近3个月" value="90" />
              <el-option label="近6个月" value="180" />
              <el-option label="自定义" value="custom" />
            </el-select>
          </el-form-item>
          <el-form-item label="开始日期">
            <el-date-picker
              v-model="filters.startDate"
              type="date"
              placeholder="选择日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              style="width: 140px"
            />
          </el-form-item>
          <el-form-item label="结束日期">
            <el-date-picker
              v-model="filters.endDate"
              type="date"
              placeholder="选择日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              style="width: 140px"
            />
          </el-form-item>
          <el-form-item label="一级类目" v-if="activeTab === 'items'">
            <el-select v-model="filters.category" clearable placeholder="全部类目" style="width: 120px">
              <el-option label="南北干货" value="南北干货" />
              <el-option label="新鲜水果" value="新鲜水果" />
              <el-option label="新鲜蔬菜" value="新鲜蔬菜" />
              <el-option label="水产海鲜" value="水产海鲜" />
              <el-option label="粮油米面" value="粮油米面" />
              <el-option label="肉禽蛋品" value="肉禽蛋品" />
            </el-select>
          </el-form-item>
          <el-form-item label="订单状态" v-if="activeTab === 'orders'">
            <el-select v-model="filters.status" clearable placeholder="全部状态" style="width: 120px">
              <el-option label="已完成" value="已完成" />
              <el-option label="待到货" value="待到货" />
              <el-option label="部分到货" value="部分到货" />
            </el-select>
          </el-form-item>
          <el-form-item label="验收结果" v-if="activeTab === 'items'">
            <el-select v-model="filters.inspectionResult" clearable placeholder="全部" style="width: 120px">
              <el-option label="合格" value="合格" />
              <el-option label="部分合格" value="部分合格" />
              <el-option label="不合格" value="不合格" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
            <el-button v-if="activeTab === 'orders'" type="success" @click="handleCreateOrder">
              <el-icon><Plus /></el-icon>新增采购单
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 显示字段选择 -->
      <div class="field-selector" :class="{ expanded: fieldSelectorExpanded }">
        <div class="field-header" @click="fieldSelectorExpanded = !fieldSelectorExpanded">
          <div class="field-title-wrap">
            <el-icon class="expand-icon"><ArrowRight /></el-icon>
            <span class="field-title">显示字段</span>
            <span class="field-count">已选 {{ displayFields.length }} 项</span>
          </div>
          <div class="field-actions" @click.stop>
            <el-button size="small" link @click="selectAllDisplayFields">全选</el-button>
            <el-button size="small" link @click="selectDefaultFields">默认</el-button>
            <el-button type="success" size="small" @click="showExportDialog">
              <el-icon><Download /></el-icon>导出Excel
            </el-button>
          </div>
        </div>
        <div class="field-content">
          <el-checkbox-group v-model="displayFields" @change="handleDisplayFieldsChange">
            <template v-if="activeTab === 'items'">
              <el-checkbox v-for="field in allItemFieldsConfig" :key="field.key" :label="field.key">
                {{ field.label }}
              </el-checkbox>
            </template>
            <template v-else>
              <el-checkbox v-for="field in allOrderFieldsConfig" :key="field.key" :label="field.key">
                {{ field.label }}
              </el-checkbox>
            </template>
          </el-checkbox-group>
        </div>
      </div>

      <!-- 采购商品明细表格 -->
      <el-table
        v-if="activeTab === 'items'"
        :data="itemsData"
        v-loading="loading"
        stripe
        border
        show-overflow-tooltip
        style="width: 100%"
        max-height="500"
      >
        <el-table-column v-if="displayFields.includes('采购日期')" prop="采购日期" label="采购日期" min-width="110">
          <template #default="{ row }">{{ systemStore.offsetDate(row['采购日期']) }}</template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('采购单号')" prop="采购单号" label="采购单号" min-width="140" />
        <el-table-column v-if="displayFields.includes('供应商')" prop="供应商" label="供应商" min-width="140" />
        <el-table-column v-if="displayFields.includes('产品编码')" prop="产品编码" label="产品编码" min-width="100" />
        <el-table-column v-if="displayFields.includes('一级类目')" prop="一级类目" label="一级类目" min-width="100">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ row.一级类目 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('二级类目')" prop="二级类目" label="二级类目" min-width="100">
          <template #default="{ row }">
            <el-tag size="small" type="warning">{{ row.二级类目 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('产品名称')" prop="产品名称" label="产品名称" min-width="160" />
        <el-table-column v-if="displayFields.includes('单位')" prop="单位" label="单位" min-width="60" align="center" />
        <el-table-column v-if="displayFields.includes('采购数量')" prop="采购数量" label="采购数量" min-width="90" align="right" />
        <el-table-column v-if="displayFields.includes('单价(元)')" prop="单价(元)" label="单价(元)" min-width="100" align="right">
          <template #default="{ row }">{{ formatCurrency(row['单价(元)']) }}</template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('采购金额(元)')" prop="采购金额(元)" label="采购金额(元)" min-width="120" align="right">
          <template #default="{ row }">{{ formatCurrency(row['采购金额(元)']) }}</template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('到货日期')" prop="到货日期" label="到货日期" min-width="110">
          <template #default="{ row }">{{ systemStore.offsetDate(row['到货日期']) }}</template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('验收结果')" prop="验收结果" label="验收结果" min-width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.验收结果" size="small" :type="getInspectionType(row.验收结果)">{{ row.验收结果 }}</el-tag>
            <span v-else class="text-muted">-</span>
          </template>
        </el-table-column>
        <el-table-column v-if="displayFields.includes('合格数量')" prop="合格数量" label="合格数" min-width="80" align="right" />
        <el-table-column v-if="displayFields.includes('不合格数量')" prop="不合格数量" label="不合格" min-width="80" align="right">
          <template #default="{ row }">
            <span :class="{ 'text-danger': row.不合格数量 > 0 }">{{ row.不合格数量 || 0 }}</span>
          </template>
        </el-table-column>
      </el-table>

      <!-- 采购订单表格 -->
      <el-table
        v-else
        :data="ordersData"
        v-loading="loading"
        stripe
        border
        style="width: 100%"
      >
        <el-table-column prop="order_no" label="采购单号" width="140" fixed />
        <el-table-column prop="supplier_name" label="供应商" min-width="160" />
        <el-table-column prop="supplier_category" label="供应商类别" width="120">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ row.supplier_category }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="order_date" label="采购日期" width="120">
          <template #default="{ row }">{{ systemStore.offsetDate(row.order_date) }}</template>
        </el-table-column>
        <el-table-column prop="total_amount" label="采购金额" width="120" align="right">
          <template #default="{ row }">
            {{ formatCurrency(row.total_amount) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="arrival_date" label="到货日期" width="120">
          <template #default="{ row }">{{ systemStore.offsetDate(row.arrival_date) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="showOrderDetail(row)">详情</el-button>
            <el-button type="primary" link size="small" @click="handleEditOrder(row)">
              <el-icon><Edit /></el-icon>编辑
            </el-button>
            <el-button type="danger" link size="small" @click="handleDeleteOrder(row)">
              <el-icon><Delete /></el-icon>删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-bar">
        <div class="pagination-info">共 {{ pagination.total }} 条记录</div>
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 订单详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="采购订单详情" width="900px">
      <div v-if="currentOrder" class="order-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="采购单号">{{ currentOrder.order_no }}</el-descriptions-item>
          <el-descriptions-item label="订单状态">
            <el-tag :type="getStatusType(currentOrder.status)">{{ currentOrder.status }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="供应商">{{ currentOrder.supplier_name }}</el-descriptions-item>
          <el-descriptions-item label="供应商类别">{{ currentOrder.supplier_category }}</el-descriptions-item>
          <el-descriptions-item label="采购日期">{{ currentOrder.order_date }}</el-descriptions-item>
          <el-descriptions-item label="到货日期">{{ currentOrder.arrival_date }}</el-descriptions-item>
          <el-descriptions-item label="采购金额" :span="2">
            <span class="amount-highlight">{{ formatCurrency(currentOrder.total_amount) }}</span>
          </el-descriptions-item>
        </el-descriptions>
        <div class="order-items-title">采购明细</div>
        <el-table :data="currentOrder.items || []" border size="small">
          <el-table-column prop="product_code" label="商品编码" width="100" />
          <el-table-column prop="product_name" label="商品名称" min-width="160" />
          <el-table-column prop="category" label="品类" width="100" />
          <el-table-column prop="quantity" label="数量" width="80" align="right" />
          <el-table-column prop="unit_price" label="单价" width="100" align="right">
            <template #default="{ row }">{{ formatCurrency(row.unit_price) }}</template>
          </el-table-column>
          <el-table-column label="金额" width="120" align="right">
            <template #default="{ row }">{{ formatCurrency(row.quantity * row.unit_price) }}</template>
          </el-table-column>
          <el-table-column prop="inspection_result" label="验收结果" width="100" align="center">
            <template #default="{ row }">
              <el-tag v-if="row.inspection_result" size="small" :type="getInspectionType(row.inspection_result)">{{ row.inspection_result }}</el-tag>
              <span v-else>-</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>

    <!-- 导出字段选择对话框 -->
    <el-dialog v-model="exportDialogVisible" title="导出Excel" width="520px">
      <div class="export-dialog-content">
        <div class="export-tip">请选择要导出的字段：</div>
        <el-checkbox-group v-model="exportFields">
            <template v-if="activeTab === 'items'">
              <div class="export-field-group">
                <div class="export-group-title">基础信息</div>
                <el-checkbox label="采购日期">采购日期</el-checkbox>
                <el-checkbox label="采购单号">采购单号</el-checkbox>
                <el-checkbox label="供应商">供应商</el-checkbox>
              </div>
              <div class="export-field-group">
                <div class="export-group-title">商品信息</div>
                <el-checkbox label="产品编码">产品编码</el-checkbox>
                <el-checkbox label="一级类目">一级类目</el-checkbox>
                <el-checkbox label="二级类目">二级类目</el-checkbox>
                <el-checkbox label="产品名称">产品名称</el-checkbox>
                <el-checkbox label="单位">单位</el-checkbox>
              </div>
              <div class="export-field-group">
                <div class="export-group-title">采购数据</div>
                <el-checkbox label="采购数量">采购数量</el-checkbox>
                <el-checkbox label="单价(元)">单价</el-checkbox>
                <el-checkbox label="采购金额(元)">采购金额</el-checkbox>
              </div>
              <div class="export-field-group">
                <div class="export-group-title">验收信息</div>
                <el-checkbox label="验收结果">验收结果</el-checkbox>
                <el-checkbox label="合格数量">合格数量</el-checkbox>
                <el-checkbox label="不合格数量">不合格数量</el-checkbox>
              </div>
            </template>
            <template v-else>
              <el-checkbox label="order_no">采购单号</el-checkbox>
              <el-checkbox label="supplier_name">供应商</el-checkbox>
              <el-checkbox label="supplier_category">供应商类别</el-checkbox>
              <el-checkbox label="order_date">采购日期</el-checkbox>
              <el-checkbox label="total_amount">采购金额</el-checkbox>
              <el-checkbox label="status">订单状态</el-checkbox>
              <el-checkbox label="arrival_date">到货日期</el-checkbox>
            </template>
          </el-checkbox-group>
          <div class="export-summary">已选择 {{ exportFields.length }} 个字段，共 {{ pagination.total }} 条数据</div>
      </div>
      <template #footer>
        <el-button @click="selectAllExportFields">全选</el-button>
        <el-button @click="exportFields = []">清空</el-button>
        <el-button type="primary" @click="handleExport" :loading="exporting">确认导出</el-button>
      </template>
    </el-dialog>

    <!-- 编辑/新增订单对话框 -->
    <el-dialog v-model="editOrderDialogVisible" :title="editingOrderId ? '编辑采购订单' : '新增采购订单'" width="900px" destroy-on-close>
      <el-form ref="orderFormRef" :model="orderFormData" :rules="orderFormRules" label-width="90px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="采购单号" v-if="editingOrderId">
              <el-input v-model="orderFormData.order_no" disabled />
            </el-form-item>
            <el-form-item label="供应商" prop="supplier_id" v-else>
              <el-select v-model="orderFormData.supplier_id" filterable placeholder="请选择供应商" style="width: 100%">
                <el-option v-for="s in supplierList" :key="s.id" :label="s.name" :value="s.id">
                  <span>{{ s.name }}</span>
                  <span style="float: right; color: #999; font-size: 12px">{{ s.category }}</span>
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="订单状态" prop="status">
              <el-select v-model="orderFormData.status" style="width: 100%">
                <el-option label="待到货" value="待到货" />
                <el-option label="部分到货" value="部分到货" />
                <el-option label="已完成" value="已完成" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="采购日期" prop="order_date">
              <el-date-picker v-model="orderFormData.order_date" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="到货日期">
              <el-date-picker v-model="orderFormData.arrival_date" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 采购商品明细 -->
        <div class="order-items-section">
          <div class="section-header">
            <span class="section-title">采购商品</span>
            <el-button type="primary" size="small" @click="addOrderItem">
              <el-icon><Plus /></el-icon>添加商品
            </el-button>
          </div>
          <el-table :data="orderFormData.items" border size="small" style="width: 100%">
            <el-table-column label="商品" min-width="200">
              <template #default="{ row, $index }">
                <el-select v-model="row.product_id" filterable remote :remote-method="(q) => searchProducts(q, $index)" placeholder="搜索商品" style="width: 100%" @change="(val) => handleProductSelect(val, $index)">
                  <el-option v-for="p in row.productOptions || productList" :key="p.id" :label="`${p.code} - ${p.name}`" :value="p.id">
                    <span>{{ p.code }}</span>
                    <span style="margin-left: 8px; color: #666">{{ p.name }}</span>
                    <span style="float: right; color: #999">{{ formatCurrency(p.cost || p.price * 0.7) }}</span>
                  </el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="数量" width="100">
              <template #default="{ row }">
                <el-input-number v-model="row.quantity" :min="1" :controls="false" style="width: 100%" @change="calcItemAmount(row)" />
              </template>
            </el-table-column>
            <el-table-column label="单价" width="100">
              <template #default="{ row }">
                <el-input-number v-model="row.unit_price" :precision="2" :min="0" :controls="false" style="width: 100%" @change="calcItemAmount(row)" />
              </template>
            </el-table-column>
            <el-table-column label="金额" width="90" align="right">
              <template #default="{ row }">
                <span class="amount-text">{{ formatCurrency(row.amount) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="验收" width="100">
              <template #default="{ row }">
                <el-select v-model="row.inspection_result" clearable placeholder="选择" size="small">
                  <el-option label="合格" value="合格" />
                  <el-option label="部分合格" value="部分合格" />
                  <el-option label="不合格" value="不合格" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="60" align="center">
              <template #default="{ $index }">
                <el-button type="danger" link size="small" @click="removeOrderItem($index)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          <div class="order-summary">
            <span>商品数量: {{ orderFormData.items.length }} 种</span>
            <span>总数量: {{ orderTotalQuantity }} 件</span>
            <span class="total-amount">采购金额: {{ formatCurrency(orderTotalAmount) }}</span>
          </div>
        </div>
      </el-form>
      <template #footer>
        <el-button @click="editOrderDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitOrder" :loading="submitting">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Download, ArrowRight, Edit, Delete, Plus } from '@element-plus/icons-vue'
import * as XLSX from 'xlsx'
import { dbAPI } from '@/api/db'
import { useSystemStore } from '@/stores/system'

const systemStore = useSystemStore()

const loading = ref(false)
const exporting = ref(false)
const submitting = ref(false)
const fieldSelectorExpanded = ref(false)
const activeTab = ref('items')
const itemsData = ref([])
const ordersData = ref([])
const detailDialogVisible = ref(false)
const exportDialogVisible = ref(false)
const editOrderDialogVisible = ref(false)
const currentOrder = ref(null)
const editingOrderId = ref(null)
const orderFormRef = ref(null)

const orderFormData = reactive({
  order_no: '',
  supplier_id: null,
  order_date: '',
  arrival_date: '',
  status: '',
  items: []
})

const orderFormRules = {
  order_date: [{ required: true, message: '请选择采购日期', trigger: 'change' }],
  status: [{ required: true, message: '请选择订单状态', trigger: 'change' }],
  supplier_id: [{ required: true, message: '请选择供应商', trigger: 'change' }]
}

// 供应商列表和商品列表
const supplierList = ref([])
const productList = ref([])

// 计算订单总量
const orderTotalQuantity = computed(() => {
  return orderFormData.items.reduce((sum, item) => sum + (item.quantity || 0), 0)
})
const orderTotalAmount = computed(() => {
  return orderFormData.items.reduce((sum, item) => sum + (item.amount || 0), 0)
})

const itemsStats = reactive({ record_count: 0, total_quantity: 0, total_amount: 0, qualified_rate: 0 })
const orderStats = reactive({ order_count: 0, total_amount: 0, avg_order_amount: 0, supplier_count: 0 })

const filters = reactive({
  dateRange: '90',
  startDate: '',
  endDate: '',
  category: '',
  status: '',
  inspectionResult: ''
})

const pagination = reactive({ page: 1, pageSize: 20, total: 0 })

// 字段配置
const allItemFieldsConfig = [
  { key: '采购日期', label: '采购日期' },
  { key: '采购单号', label: '采购单号' },
  { key: '供应商', label: '供应商' },
  { key: '产品编码', label: '产品编码' },
  { key: '一级类目', label: '一级类目' },
  { key: '二级类目', label: '二级类目' },
  { key: '产品名称', label: '产品名称' },
  { key: '单位', label: '单位' },
  { key: '采购数量', label: '采购数量' },
  { key: '单价(元)', label: '单价' },
  { key: '采购金额(元)', label: '采购金额' },
  { key: '到货日期', label: '到货日期' },
  { key: '验收结果', label: '验收结果' },
  { key: '合格数量', label: '合格数量' },
  { key: '不合格数量', label: '不合格数量' }
]

const allOrderFieldsConfig = [
  { key: 'order_no', label: '采购单号' },
  { key: 'supplier_name', label: '供应商' },
  { key: 'supplier_category', label: '供应商类别' },
  { key: 'order_date', label: '采购日期' },
  { key: 'total_amount', label: '采购金额' },
  { key: 'status', label: '订单状态' },
  { key: 'arrival_date', label: '到货日期' }
]

const defaultItemFields = ['采购日期', '供应商', '一级类目', '产品名称', '采购数量', '单价(元)', '采购金额(元)', '验收结果']
const defaultOrderFields = ['order_no', 'supplier_name', 'supplier_category', 'order_date', 'total_amount', 'status']

const displayFields = ref([...defaultItemFields])
const exportFields = ref([...defaultItemFields])

function selectAllDisplayFields() {
  displayFields.value = activeTab.value === 'items'
    ? allItemFieldsConfig.map(f => f.key)
    : allOrderFieldsConfig.map(f => f.key)
}

function selectDefaultFields() {
  displayFields.value = activeTab.value === 'items' ? [...defaultItemFields] : [...defaultOrderFields]
}

function handleDisplayFieldsChange() {}

function showExportDialog() {
  exportFields.value = [...displayFields.value]
  exportDialogVisible.value = true
}

function selectAllExportFields() {
  exportFields.value = activeTab.value === 'items'
    ? allItemFieldsConfig.map(f => f.key)
    : allOrderFieldsConfig.map(f => f.key)
}

function formatCurrency(value) {
  if (!value && value !== 0) return '-'
  return '¥' + Number(value).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function formatNumber(value) {
  if (!value && value !== 0) return '0'
  return Number(value).toLocaleString('zh-CN')
}

function getStatusType(status) {
  return { '已完成': 'success', '待到货': 'warning', '部分到货': 'info' }[status] || 'info'
}

function getInspectionType(result) {
  return { '合格': 'success', '部分合格': 'warning', '不合格': 'danger' }[result] || 'info'
}

function calculateDateRange(days) {
  const end = new Date(systemStore.systemDate)
  const start = new Date(systemStore.systemDate)
  start.setDate(start.getDate() - days)
  return { startDate: start.toISOString().split('T')[0], endDate: end.toISOString().split('T')[0] }
}

function handleDateRangeChange(value) {
  if (value !== 'custom') {
    const { startDate, endDate } = calculateDateRange(parseInt(value))
    filters.startDate = startDate
    filters.endDate = endDate
  }
}

function handleTabChange() {
  pagination.page = 1
  if (activeTab.value === 'items') {
    displayFields.value = [...defaultItemFields]
    exportFields.value = [...defaultItemFields]
  } else {
    displayFields.value = [...defaultOrderFields]
    exportFields.value = [...defaultOrderFields]
  }
  fetchData()
}

async function fetchItemsStats() {
  try {
    const params = {
      start_date: systemStore.deoffsetDate(filters.startDate),
      end_date: systemStore.deoffsetDate(filters.endDate)
    }
    const result = await dbAPI.getPurchaseItemsSummary(params)
    if (result.success) {
      Object.assign(itemsStats, result.data)
    }
  } catch (error) {
    console.error('获取采购统计失败:', error)
  }
}

async function fetchOrderStats() {
  try {
    const params = {
      start_date: systemStore.deoffsetDate(filters.startDate),
      end_date: systemStore.deoffsetDate(filters.endDate)
    }
    const result = await dbAPI.getPurchaseOrderStatistics(params)
    if (result.success) {
      Object.assign(orderStats, result.data)
    }
  } catch (error) {
    console.error('获取订单统计失败:', error)
  }
}

async function fetchItems() {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      page_size: pagination.pageSize,
      start_date: systemStore.deoffsetDate(filters.startDate),
      end_date: systemStore.deoffsetDate(filters.endDate),
      category: filters.category,
      inspection_result: filters.inspectionResult
    }
    const result = await dbAPI.getPurchaseItems(params)
    if (result.success) {
      itemsData.value = result.data.items
      pagination.total = result.data.total
    } else {
      ElMessage.error('获取数据失败')
    }
  } catch (error) {
    console.error('获取采购明细失败:', error)
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

async function fetchOrders() {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      page_size: pagination.pageSize,
      start_date: systemStore.deoffsetDate(filters.startDate),
      end_date: systemStore.deoffsetDate(filters.endDate),
      status: filters.status
    }
    const result = await dbAPI.getPurchaseOrdersWithSupplier(params)
    if (result.success) {
      ordersData.value = result.data.items
      pagination.total = result.data.total
    } else {
      ElMessage.error('获取数据失败')
    }
  } catch (error) {
    console.error('获取采购订单失败:', error)
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.page = 1
  fetchData()
}

function handlePageChange() {
  fetchData()
}

function handleSizeChange() {
  pagination.page = 1
  fetchData()
}

function fetchData() {
  if (activeTab.value === 'items') {
    fetchItems()
    fetchItemsStats()
  } else {
    fetchOrders()
    fetchOrderStats()
  }
}

function handleReset() {
  filters.dateRange = '90'
  filters.category = ''
  filters.status = ''
  filters.inspectionResult = ''
  handleDateRangeChange('90')
  handleSearch()
}

async function showOrderDetail(row) {
  try {
    const result = await dbAPI.getPurchaseOrderById(row.id)
    if (result.success) {
      currentOrder.value = result.data
      detailDialogVisible.value = true
    } else {
      ElMessage.error('获取订单详情失败')
    }
  } catch (error) {
    console.error('获取订单详情失败:', error)
    ElMessage.error('获取订单详情失败')
  }
}

async function handleExport() {
  if (exportFields.value.length === 0) {
    ElMessage.warning('请至少选择一个导出字段')
    return
  }
  exporting.value = true
  try {
    if (activeTab.value === 'items') {
      const params = {
        page: 1,
        page_size: 9999,
        start_date: systemStore.deoffsetDate(filters.startDate),
        end_date: systemStore.deoffsetDate(filters.endDate),
        category: filters.category,
        inspection_result: filters.inspectionResult
      }
      const result = await dbAPI.getPurchaseItems(params)
      if (!result.success) {
        ElMessage.error('获取数据失败')
        return
      }
      const exportData = result.data.items.map(item => {
        const row = {}
        exportFields.value.forEach(field => {
          // 日期字段需要转换为显示年份
          if (field === '采购日期' || field === '到货日期') {
            row[field] = systemStore.offsetDate(item[field])
          } else {
            row[field] = item[field]
          }
        })
        return row
      })
      const wb = XLSX.utils.book_new()
      const ws = XLSX.utils.json_to_sheet(exportData)
      ws['!cols'] = exportFields.value.map(() => ({ wch: 16 }))
      XLSX.utils.book_append_sheet(wb, ws, '采购商品明细')
      XLSX.writeFile(wb, `采购商品明细_${systemStore.systemDateISO}.xlsx`)
    } else {
      const params = {
        page: 1,
        page_size: 9999,
        start_date: systemStore.deoffsetDate(filters.startDate),
        end_date: systemStore.deoffsetDate(filters.endDate),
        status: filters.status
      }
      const result = await dbAPI.getPurchaseOrdersWithSupplier(params)
      if (!result.success) {
        ElMessage.error('获取数据失败')
        return
      }
      const fieldMap = { order_no: '采购单号', supplier_name: '供应商', supplier_category: '供应商类别', order_date: '采购日期', total_amount: '采购金额', status: '订单状态', arrival_date: '到货日期' }
      const exportData = result.data.items.map(item => {
        const row = {}
        exportFields.value.forEach(field => {
          // 日期字段需要转换为显示年份
          if (field === 'order_date' || field === 'arrival_date') {
            row[fieldMap[field]] = systemStore.offsetDate(item[field])
          } else {
            row[fieldMap[field]] = item[field]
          }
        })
        return row
      })
      const wb = XLSX.utils.book_new()
      const ws = XLSX.utils.json_to_sheet(exportData)
      ws['!cols'] = exportFields.value.map(() => ({ wch: 16 }))
      XLSX.utils.book_append_sheet(wb, ws, '采购订单')
      XLSX.writeFile(wb, `采购订单_${systemStore.systemDateISO}.xlsx`)
    }
    exportDialogVisible.value = false
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  } finally {
    exporting.value = false
  }
}

// ==================== 订单编辑/删除 ====================

// 获取供应商列表
async function fetchSuppliers() {
  try {
    const result = await dbAPI.getSuppliers({ page_size: 100 })
    if (result.success) {
      supplierList.value = result.data.items || []
    }
  } catch (error) {
    console.error('获取供应商列表失败:', error)
  }
}

// 获取商品列表
async function fetchProducts(keyword = '') {
  try {
    const params = { page_size: 50 }
    if (keyword) params.search = keyword
    const result = await dbAPI.getProducts(params)
    if (result.success) {
      productList.value = result.data.items || []
    }
  } catch (error) {
    console.error('获取商品列表失败:', error)
  }
}

// 搜索商品
async function searchProducts(query, index) {
  if (!query) return
  try {
    const result = await dbAPI.getProducts({ page_size: 20, search: query })
    if (result.success) {
      orderFormData.items[index].productOptions = result.data.items || []
    }
  } catch (error) {
    console.error('搜索商品失败:', error)
  }
}

// 选择商品后填充单价
function handleProductSelect(productId, index) {
  const item = orderFormData.items[index]
  const options = item.productOptions || productList.value
  const product = options.find(p => p.id === productId)
  if (product) {
    item.unit_price = product.cost || product.price * 0.7
    item.quantity = item.quantity || 1
    calcItemAmount(item)
  }
}

// 添加商品行
function addOrderItem() {
  orderFormData.items.push({
    product_id: null,
    quantity: 1,
    unit_price: 0,
    amount: 0,
    inspection_result: null,
    productOptions: [...productList.value]
  })
}

// 删除商品行
function removeOrderItem(index) {
  orderFormData.items.splice(index, 1)
}

// 计算单行金额
function calcItemAmount(item) {
  item.amount = (item.quantity || 0) * (item.unit_price || 0)
}

// 新增订单
function handleCreateOrder() {
  editingOrderId.value = null
  orderFormData.order_no = ''
  orderFormData.supplier_id = null
  orderFormData.order_date = systemStore.systemDateISO
  orderFormData.arrival_date = ''
  orderFormData.status = '待到货'
  orderFormData.items = []
  addOrderItem()
  editOrderDialogVisible.value = true
}

// 编辑订单
async function handleEditOrder(row) {
  editingOrderId.value = row.id
  try {
    const result = await dbAPI.getPurchaseOrderById(row.id)
    if (!result.success) {
      ElMessage.error('获取订单详情失败')
      return
    }
    const order = result.data

    orderFormData.order_no = order.order_no
    orderFormData.supplier_id = order.supplier_id
    orderFormData.order_date = order.order_date
    orderFormData.arrival_date = order.arrival_date
    orderFormData.status = order.status

    orderFormData.items = (order.items || []).map(item => ({
      product_id: item.product_id,
      quantity: item.quantity,
      unit_price: item.unit_price,
      amount: item.quantity * item.unit_price,
      inspection_result: item.inspection_result,
      productOptions: [{ id: item.product_id, code: item.product_code, name: item.product_name, cost: item.unit_price }]
    }))

    editOrderDialogVisible.value = true
  } catch (error) {
    console.error('获取订单详情失败:', error)
    ElMessage.error('获取订单详情失败')
  }
}

async function handleSubmitOrder() {
  if (!orderFormRef.value) return

  if (orderFormData.items.length === 0) {
    ElMessage.warning('请至少添加一个商品')
    return
  }
  const invalidItems = orderFormData.items.filter(item => !item.product_id || !item.quantity || item.quantity <= 0)
  if (invalidItems.length > 0) {
    ElMessage.warning('请完善商品信息')
    return
  }

  await orderFormRef.value.validate(async (valid) => {
    if (!valid) return
    submitting.value = true
    try {
      const items = orderFormData.items.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        inspection_result: item.inspection_result
      }))

      let result
      if (editingOrderId.value) {
        result = await dbAPI.updatePurchaseOrder(editingOrderId.value, {
          order_date: orderFormData.order_date,
          arrival_date: orderFormData.arrival_date,
          status: orderFormData.status,
          items: items
        })
      } else {
        result = await dbAPI.createPurchaseOrderWithItems({
          supplier_id: orderFormData.supplier_id,
          order_date: orderFormData.order_date,
          arrival_date: orderFormData.arrival_date,
          status: orderFormData.status,
          items: items
        })
      }

      if (result.success) {
        ElMessage.success(result.data.message || '保存成功')
        editOrderDialogVisible.value = false
        fetchOrders()
        fetchOrderStats()
      } else {
        ElMessage.error(result.error || '保存失败')
      }
    } catch (error) {
      console.error('保存失败:', error)
      ElMessage.error('保存失败')
    } finally {
      submitting.value = false
    }
  })
}

function handleDeleteOrder(row) {
  ElMessageBox.confirm(`确定要删除采购订单 "${row.order_no}" 吗？删除后订单明细也会一并删除。`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const result = await dbAPI.deletePurchaseOrder(row.id)
      if (result.success) {
        ElMessage.success(result.data.message || '删除成功')
        fetchOrders()
        fetchOrderStats()
      } else {
        ElMessage.error(result.error || '删除失败')
      }
    } catch (error) {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }).catch(() => {})
}

onMounted(() => {
  handleDateRangeChange('90')
  handleSearch()
  fetchSuppliers()
  fetchProducts()
})

// 监听系统年份变化，重新计算日期范围并刷新数据
watch(() => systemStore.systemYear, () => {
  handleDateRangeChange(filters.dateRange)
  handleSearch()
})
</script>

<style scoped>
.purchase-data-page { padding: 0; }
.breadcrumb { margin-bottom: 16px; font-size: 14px; color: #666; }
.breadcrumb .current { color: #1890ff; }

.stat-cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 20px; }
.stat-card { background: white; border-radius: 8px; padding: 20px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1); }
.stat-label { font-size: 14px; color: #666; margin-bottom: 8px; }
.stat-value { font-size: 28px; font-weight: 600; color: #333; }
.stat-trend { font-size: 13px; margin-top: 8px; color: #999; }

.text-success { color: #52c41a; }
.text-warning { color: #faad14; }
.text-danger { color: #ff4d4f; }
.text-muted { color: #999; }

.data-card { border-radius: 8px; }
.data-card :deep(.el-card__header) { padding: 0 20px; border-bottom: none; }
.data-card :deep(.el-tabs__header) { margin: 0; }

.filter-bar { background: #fafafa; padding: 16px; border-radius: 6px; margin-bottom: 16px; }
.filter-form { display: flex; flex-wrap: wrap; gap: 8px; }

.field-selector { padding: 10px 16px; background: #fafafa; border: 1px solid #e8e8e8; border-radius: 6px; margin-bottom: 16px; }
.field-header { display: flex; justify-content: space-between; align-items: center; cursor: pointer; user-select: none; }
.field-title-wrap { display: flex; align-items: center; gap: 6px; }
.field-title { font-size: 14px; font-weight: 500; color: #333; }
.field-count { font-size: 12px; color: #999; }
.expand-icon { transition: transform 0.2s; color: #999; }
.field-selector.expanded .expand-icon { transform: rotate(90deg); }
.field-actions { display: flex; gap: 8px; }
.field-content { max-height: 0; overflow: hidden; transition: max-height 0.25s ease-out, padding 0.25s; }
.field-selector.expanded .field-content { max-height: 200px; padding-top: 12px; }
.field-content .el-checkbox-group { display: flex; flex-wrap: wrap; gap: 8px 16px; }
.field-content .el-checkbox { margin-right: 0; }

.export-dialog-content { padding: 0 10px; }
.export-tip { font-size: 14px; color: #666; margin-bottom: 16px; }
.export-field-group { margin-bottom: 16px; padding: 12px; background: #f9f9f9; border-radius: 6px; }
.export-group-title { font-size: 13px; color: #999; margin-bottom: 8px; }
.export-field-group .el-checkbox { margin-right: 16px; margin-bottom: 4px; }
.export-summary { margin-top: 16px; padding: 10px; background: #e6f7ff; border-radius: 4px; font-size: 13px; color: #1890ff; }

.pagination-bar { display: flex; justify-content: space-between; align-items: center; margin-top: 16px; padding-top: 16px; border-top: 1px solid #f0f0f0; }
.pagination-info { font-size: 14px; color: #666; }

.order-items-title { font-size: 14px; font-weight: 600; color: #333; margin: 20px 0 12px; padding-bottom: 8px; border-bottom: 1px solid #f0f0f0; }
.amount-highlight { font-size: 18px; font-weight: 600; color: #ff4d4f; }

/* 订单编辑弹窗内的商品明细区域 */
.order-items-section { margin-top: 20px; padding: 16px; background: #fafafa; border-radius: 8px; }
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.section-title { font-size: 14px; font-weight: 600; color: #333; }
.order-summary { display: flex; gap: 24px; margin-top: 12px; padding: 10px 0; font-size: 13px; color: #666; }
.order-summary .total-amount { font-weight: 600; color: #ff4d4f; font-size: 15px; }
.amount-text { font-weight: 500; color: #333; }

.data-card :deep(.el-table) { --el-table-border-color: #ebeef5; }
.data-card :deep(.el-table .cell) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 0 12px; line-height: 40px; }
.data-card :deep(.el-table .el-table__cell) { padding: 0; height: 40px; }
.data-card :deep(.el-table .el-tag) { vertical-align: middle; }

@media (max-width: 1200px) { .stat-cards { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 768px) { .stat-cards { grid-template-columns: 1fr; } }
</style>
