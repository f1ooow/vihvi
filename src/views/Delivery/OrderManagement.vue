<template>
  <div class="order-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>订单管理</h2>
      <p class="subtitle">订单解析、合规审核、拆分合并、库存分配、拣货同步</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card pending">
        <div class="stat-icon">
          <el-icon :size="28"><Clock /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ pendingCount }}</div>
          <div class="stat-label">待处理订单</div>
        </div>
      </div>
      <div class="stat-card success">
        <div class="stat-icon">
          <el-icon :size="28"><CircleCheck /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ successCount }}</div>
          <div class="stat-label">处理成功</div>
        </div>
      </div>
      <div class="stat-card merged">
        <div class="stat-icon">
          <el-icon :size="28"><Connection /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ mergedCount }}</div>
          <div class="stat-label">已合并</div>
        </div>
      </div>
    </div>

    <!-- 订单列表 -->
    <el-card class="order-card">
      <template #header>
        <div class="card-header">
          <span class="title">
            <el-icon><List /></el-icon> 订单列表
          </span>
          <el-button type="primary" size="small" @click="refreshData">
            <el-icon><Refresh /></el-icon> 刷新数据
          </el-button>
        </div>
      </template>

      <el-table :data="displayOrders" stripe border>
        <el-table-column prop="id" label="订单编号" min-width="120">
          <template #default="{ row }">
            <span class="order-id">{{ row.id }}</span>
          </template>
        </el-table-column>
        <el-table-column label="客户信息" min-width="160">
          <template #default="{ row }">
            <div class="customer-info">
              <span class="name">{{ row.name }}</span>
              <span class="phone">{{ row.phone }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="addr" label="收货地址" min-width="200" show-overflow-tooltip />
        <el-table-column prop="channel" label="渠道" min-width="80" align="center">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ row.channel }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" min-width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="130" align="center" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === '待处理'"
              type="primary"
              size="small"
              @click="openProcess(row)"
            >
              订单处理
            </el-button>
            <el-button
              v-else-if="row.status === '异常'"
              type="danger"
              size="small"
              plain
              @click="viewException(row)"
            >
              查看异常
            </el-button>
            <el-button
              v-else-if="row.status === '处理成功'"
              type="success"
              size="small"
              plain
              @click="viewPickingList(row)"
            >
              <el-icon><Document /></el-icon> 查看拣货单
            </el-button>
            <el-button
              v-else
              type="info"
              size="small"
              disabled
            >
              不可操作
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 处理抽屉 -->
    <el-drawer
      v-model="showProcessDrawer"
      title="订单处理作业控制台"
      direction="rtl"
      size="900px"
      :close-on-click-modal="false"
    >
      <template #header>
        <div class="drawer-header">
          <div>
            <h3>订单处理作业控制台</h3>
            <span class="order-tag">{{ currentOrder?.id }}</span>
          </div>
        </div>
      </template>

      <!-- 步骤条 -->
      <div class="step-nav">
        <div
          v-for="(step, index) in steps"
          :key="index"
          class="step-item"
          :class="{
            'is-active': currentStep === index + 1,
            'is-done': currentStep > index + 1
          }"
        >
          <div class="step-circle">
            <el-icon v-if="currentStep > index + 1"><Check /></el-icon>
            <span v-else>{{ index + 1 }}</span>
          </div>
          <span class="step-title">{{ step }}</span>
        </div>
      </div>

      <!-- 步骤内容 -->
      <div class="step-content">
        <!-- 步骤1: 订单解析 -->
        <div v-show="currentStep === 1" class="step-panel">
          <div class="section-title">
            <span class="title-bar"></span>
            <span>基本信息解析</span>
          </div>
          <div class="info-grid">
            <div class="info-item">
              <label>收货人姓名</label>
              <el-input v-model="currentOrder.name" readonly />
            </div>
            <div class="info-item">
              <label>联系电话</label>
              <el-input v-model="currentOrder.phone" readonly />
            </div>
            <div class="info-item full">
              <label>详细收货地址</label>
              <el-input v-model="currentOrder.addr" type="textarea" :rows="2" readonly />
            </div>
          </div>

          <div class="section-title">
            <span class="title-bar"></span>
            <span>当前订单明细</span>
          </div>
          <el-table :data="orderItems" border size="small">
            <el-table-column prop="name" label="商品名称" min-width="120" />
            <el-table-column prop="spec" label="规格" min-width="100" />
            <el-table-column prop="price" label="单价" min-width="80" align="right">
              <template #default="{ row }">
                ¥{{ row.price.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="quantity" label="数量" min-width="80" align="center">
              <template #default="{ row }">
                {{ row.quantity }} 箱
              </template>
            </el-table-column>
            <el-table-column label="金额" min-width="100" align="right">
              <template #default="{ row }">
                <span class="amount">¥{{ (row.price * row.quantity).toFixed(2) }}</span>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 步骤2: 合规审核 -->
        <div v-show="currentStep === 2" class="step-panel">
          <div class="section-title">
            <span class="title-bar"></span>
            <span>合规性审核清单</span>
            <el-tag
              :type="allAuditCompleted ? (allAuditPassed ? 'success' : 'danger') : 'warning'"
              size="small"
              style="margin-left: 12px;"
            >
              {{ auditItems.filter(i => i.result !== null).length }}/{{ auditItems.length }} 已审核
            </el-tag>
          </div>
          <div class="audit-list">
            <div v-for="(item, index) in auditItems" :key="index" class="audit-item">
              <div class="audit-info">
                <h4>{{ item.title }}</h4>
                <p>{{ item.desc }}</p>
              </div>
              <div class="audit-actions">
                <el-button
                  :type="item.result === true ? 'success' : 'default'"
                  size="small"
                  @click="setAuditResult(index, true)"
                >
                  符合
                </el-button>
                <el-button
                  :type="item.result === false ? 'danger' : 'default'"
                  size="small"
                  @click="setAuditResult(index, false)"
                >
                  不符合
                </el-button>
              </div>
            </div>
          </div>
        </div>

        <!-- 步骤3: 拆分合并 -->
        <div v-show="currentStep === 3" class="step-panel">
          <div class="operation-tabs">
            <el-radio-group v-model="operationMode" size="default">
              <el-radio-button value="none">按原单</el-radio-button>
              <el-radio-button value="split">拆分订单</el-radio-button>
              <el-radio-button value="merge">合并订单</el-radio-button>
            </el-radio-group>
          </div>

          <!-- 按原单 -->
          <div v-if="operationMode === 'none'" class="operation-content">
            <el-empty description="按原始订单单据进入后续分配流程" :image-size="100" />
          </div>

          <!-- 拆分订单 -->
          <div v-if="operationMode === 'split'" class="operation-content">
            <el-alert
              :title="`主单剩余待分配量：${splitRemainQty} 箱`"
              type="info"
              :closable="false"
              show-icon
            />
            <div class="child-orders">
              <div v-for="(child, index) in childOrders" :key="index" class="child-order">
                <div class="child-header">
                  <el-tag size="small" type="primary">子订单分包处理</el-tag>
                  <el-button type="danger" link @click="removeChildOrder(index)">
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </div>
                <div class="child-form">
                  <div class="form-item">
                    <label>分配数量</label>
                    <el-input-number
                      v-model="child.quantity"
                      :min="0"
                      :max="10"
                      size="small"
                    />
                  </div>
                  <div class="form-item">
                    <label>分配仓库</label>
                    <el-select v-model="child.warehouse" size="small" placeholder="选择仓库">
                      <el-option
                        v-for="wh in warehouses"
                        :key="wh.name"
                        :label="wh.name"
                        :value="wh.name"
                      />
                    </el-select>
                  </div>
                </div>
                <div class="stock-info">
                  <el-icon><Box /></el-icon>
                  仓库库存：
                  <span v-if="child.warehouse" class="stock-value">
                    {{ getWarehouseStock(child.warehouse) }} 箱
                  </span>
                  <span v-else>--</span>
                </div>
              </div>
            </div>
            <el-button class="add-btn" type="primary" plain @click="addChildOrder">
              <el-icon><Plus /></el-icon> 新增子单
            </el-button>
          </div>

          <!-- 合并订单 -->
          <div v-if="operationMode === 'merge'" class="operation-content">
            <el-alert
              title="系统已检索相同姓名、相同收货地址的待处理订单"
              type="warning"
              :closable="false"
              show-icon
            />
            <div v-if="mergeCandidates.length > 0" class="merge-list">
              <div
                v-for="item in mergeCandidates"
                :key="item.id"
                class="merge-item"
              >
                <el-checkbox
                  v-model="item.selected"
                  @change="onMergeSelect(item)"
                />
                <div class="merge-info">
                  <span class="merge-id">{{ item.id }}</span>
                  <span class="merge-desc">{{ item.channel }} | 商品明细：红枣 x 10</span>
                </div>
                <el-button size="small" @click="showMergeDetail(item)">
                  预览详情
                </el-button>
              </div>
            </div>
            <el-empty v-else description="无符合条件的订单可合并" :image-size="80" />
          </div>
        </div>

        <!-- 步骤4: 库存分配 -->
        <div v-show="currentStep === 4" class="step-panel">
          <div class="lock-banner">
            <div class="lock-info">
              <span class="lock-label">待锁定库存量</span>
              <span class="lock-value">{{ lockQuantity }} 箱</span>
            </div>
            <div class="product-info">
              <span class="product-label">作业商品</span>
              <span class="product-value">红枣 (2.5kg/箱)</span>
            </div>
          </div>
          <el-alert
            v-if="operationMode === 'split'"
            title="拆分订单库存分配结果"
            type="success"
            :closable="false"
            show-icon
            style="margin-bottom: 16px"
          >
            <template #default>
              <div v-for="(child, index) in childOrders" :key="index" class="allocation-result">
                子订单 {{ index + 1 }}：{{ child.warehouse }}，分配 {{ child.quantity }} 箱，剩余库存 {{ getRemainingStock(child.warehouse) }} 箱
              </div>
            </template>
          </el-alert>
          <div class="warehouse-list">
            <div
              v-for="wh in (operationMode === 'split' ? selectedSplitWarehouses : warehouses)"
              :key="wh.name"
              class="warehouse-item"
              :class="{ selected: operationMode !== 'split' && selectedWarehouse === wh.name }"
              @click="operationMode !== 'split' && (selectedWarehouse = wh.name)"
            >
              <div class="wh-icon">
                <el-icon :size="24"><OfficeBuilding /></el-icon>
              </div>
              <div class="wh-info">
                <h4>{{ wh.name }}</h4>
                <p>当前可用库存：{{ wh.stock }} 箱<span v-if="operationMode === 'split'">，分配后剩余：{{ getRemainingStock(wh.name) }} 箱</span></p>
              </div>
              <el-radio v-if="operationMode !== 'split'" v-model="selectedWarehouse" :value="wh.name" />
            </div>
          </div>
        </div>

        <!-- 步骤5: 完成同步 -->
        <div v-show="currentStep === 5" class="step-panel">
          <div class="complete-panel">
            <div class="complete-icon">
              <el-icon :size="48"><CircleCheckFilled /></el-icon>
            </div>
            <h3>所有作业步骤已完成</h3>
            <p>系统已根据分配结果同步生成电子拣货单</p>
          </div>
          <el-card v-if="pickingOrder" shadow="never" class="picking-sheet">
            <template #header>
              <div class="picking-sheet-header">
                <span>自动生成拣货单：{{ pickingOrder.pickingNo }}</span>
                <el-tag type="success">订单状态：{{ pickingOrder.status }}</el-tag>
              </div>
            </template>
            <el-descriptions :column="2" border size="small">
              <el-descriptions-item label="订单号">{{ pickingOrder.id }}</el-descriptions-item>
              <el-descriptions-item label="商品名称">红枣</el-descriptions-item>
            </el-descriptions>
            <el-table :data="pickingItems" border size="small" style="margin-top: 12px">
              <el-table-column prop="name" label="商品名称" min-width="110" />
              <el-table-column prop="spec" label="规格" min-width="110" />
              <el-table-column prop="quantity" label="数量" min-width="80" align="center" />
              <el-table-column prop="location" label="货位编号" min-width="120" />
              <el-table-column prop="sequence" label="拣货顺序" min-width="90" align="center" />
            </el-table>
          </el-card>
        </div>
      </div>

      <!-- 底部操作栏 -->
      <template #footer>
        <div class="drawer-footer">
          <el-button
            v-if="hasAuditFail"
            type="danger"
            plain
            @click="showExceptionDialog = true"
          >
            <el-icon><Warning /></el-icon> 异常介入
          </el-button>
          <div class="footer-actions">
            <el-button v-if="currentStep > 1" @click="prevStep">上一步</el-button>
            <el-button type="primary" @click="nextStep">
              {{ currentStep === 5 ? '完成并下达指令' : '确认并下一步' }}
            </el-button>
          </div>
        </div>
      </template>
    </el-drawer>

    <!-- 合并详情弹窗 -->
    <el-dialog v-model="showMergeDetailDialog" title="合并订单详情" width="550px">
      <div v-if="mergeDetailOrder" class="merge-detail">
        <el-alert type="info" :closable="false">
          <template #title>
            <div class="link-info">
              <el-icon><Link /></el-icon>
              关联主订单：<strong>{{ currentOrder?.id }}</strong> (当前操作中)
            </div>
          </template>
        </el-alert>
        <div class="detail-grid">
          <div class="detail-item">
            <label>客户姓名</label>
            <span>{{ mergeDetailOrder.name }}</span>
          </div>
          <div class="detail-item">
            <label>联系电话</label>
            <span>{{ mergeDetailOrder.phone }}</span>
          </div>
          <div class="detail-item full">
            <label>收货地址</label>
            <span>{{ mergeDetailOrder.addr }}</span>
          </div>
        </div>
        <el-table :data="orderItems" border size="small">
          <el-table-column prop="name" label="商品" min-width="120" />
          <el-table-column label="数量" min-width="80" align="center">
            <template #default="{ row }">{{ row.quantity }} 箱</template>
          </el-table-column>
          <el-table-column label="金额" min-width="100" align="right">
            <template #default="{ row }">¥{{ (row.price * row.quantity).toFixed(2) }}</template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <el-button type="primary" @click="showMergeDetailDialog = false">关闭预览</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showExceptionDetailDialog" title="异常单详情" width="560px">
      <el-descriptions v-if="exceptionDetail" :column="1" border>
        <el-descriptions-item label="订单号">{{ exceptionDetail.orderId }}</el-descriptions-item>
        <el-descriptions-item label="异常分类">{{ exceptionDetail.reason }}</el-descriptions-item>
        <el-descriptions-item label="处理状态">{{ exceptionDetail.status }}</el-descriptions-item>
        <el-descriptions-item label="异常说明">{{ exceptionDetail.desc || '未填写异常说明' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button type="primary" @click="showExceptionDetailDialog = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 异常处理弹窗 -->
    <el-dialog v-model="showExceptionDialog" title="异常情况记录" width="600px">
      <div class="exception-form">
        <div class="form-grid">
          <div class="form-item">
            <label>异常原因分类</label>
            <el-select v-model="exceptionForm.reason" placeholder="请选择">
              <el-option label="地址异常" value="地址异常" />
              <el-option label="缺货异常" value="缺货异常" />
              <el-option label="重复订单" value="重复订单" />
              <el-option label="支付异常" value="支付异常" />
              <el-option label="其他" value="其他" />
            </el-select>
          </div>
          <div class="form-item">
            <label>处理状态</label>
            <el-select v-model="exceptionForm.status" placeholder="请选择">
              <el-option label="跟进中" value="跟进中" />
              <el-option label="已解决" value="已解决" />
            </el-select>
          </div>
        </div>
        <div class="form-item full">
          <label>异常详细描述及客户沟通记录</label>
          <el-input
            v-model="exceptionForm.desc"
            type="textarea"
            :rows="4"
            placeholder="请输入具体异常描述及与客户联系确认的结果..."
          />
        </div>
        <div class="upload-area">
          <el-upload
            drag
            action="#"
            :auto-upload="false"
            :on-change="handleFileChange"
          >
            <el-icon :size="32"><UploadFilled /></el-icon>
            <div class="el-upload__text">点击上传相关凭证 (支持多格式)</div>
          </el-upload>
        </div>
      </div>
      <template #footer>
        <el-button @click="showExceptionDialog = false">取消</el-button>
        <el-button type="danger" @click="submitException">提交异常单</el-button>
      </template>
    </el-dialog>

    <!-- 拣货单弹窗 -->
    <el-dialog v-model="showPickingDialog" title="电子拣货任务详情单" width="650px">
      <div v-if="pickingOrder" class="picking-detail">
        <div class="picking-info">
          <div class="info-row">
            <span class="label">订单编号：</span>
            <span class="value mono">{{ pickingOrder.id }}</span>
          </div>
          <div class="info-row">
            <span class="label">拣货总量：</span>
            <span class="value">{{ pickingOrder.pickQty }} 箱</span>
          </div>
          <div class="info-row">
            <span class="label">拣货员：</span>
            <span class="value">ADMIN_SYS</span>
          </div>
          <div class="info-row">
            <span class="label">生成时间：</span>
            <span class="value">{{ systemStore.offsetDate('2024-01-22') }} 10:20</span>
          </div>
        </div>
        <el-table :data="pickingItems" border size="small">
          <el-table-column label="拣货顺序" min-width="80" align="center">
            <template #default="{ $index }">
              <span class="pick-seq">#{{ String($index + 1).padStart(2, '0') }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="name" label="商品" min-width="100" />
          <el-table-column prop="zone" label="拣货库区" min-width="100" />
          <el-table-column prop="location" label="精确货位" min-width="110">
            <template #default="{ row }">
              <code class="location-code">{{ row.location }}</code>
            </template>
          </el-table-column>
          <el-table-column label="数量" min-width="80" align="right">
            <template #default>{{ pickingOrder?.pickQty }} 箱</template>
          </el-table-column>
        </el-table>
        <el-alert
          type="info"
          :closable="false"
          class="picking-tip"
        >
          <template #title>
            提示：请根据建议的库位路径（由近及远）执行拣选动作，完成后确认提交系统。
          </template>
        </el-alert>
      </div>
      <template #footer>
        <el-button @click="printPicking">
          <el-icon><Printer /></el-icon> 打印拣货单
        </el-button>
        <el-button type="primary" @click="showPickingDialog = false">确认关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, reactive, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useSystemStore } from '@/stores/system'
import { dbAPI } from '@/api/db'
import {
  Clock, CircleCheck, Connection, List, Refresh, Document, Check, Delete, Plus,
  Box, OfficeBuilding, CircleCheckFilled, Warning, UploadFilled, Link, Printer
} from '@element-plus/icons-vue'

// 系统状态
const systemStore = useSystemStore()

// 格式化订单ID（使用系统年份后两位）
const formatOrderId = (num) => `ORD${String(systemStore.systemYear).slice(-2)}${String(num).padStart(3, '0')}`

// 订单数据（从API加载）
const orders = ref([])

// 初始假数据（用于初始展示和兼容）
const initialOrders = computed(() => [
  { num: 1, name: '张大龙', phone: '13800001234', addr: '广东省广州市天河区软件园二期', channel: 'APP' },
  { num: 2, name: '张大龙', phone: '13800001234', addr: '广东省广州市天河区软件园二期', channel: '小程序' },
  { num: 3, name: '李美玲', phone: '13911223344', addr: '上海市浦东新区张江镇', channel: '网页' },
  { num: 4, name: '王志伟', phone: '13766778899', addr: '北京市朝阳区望京万达', channel: 'APP' },
  { num: 5, name: '赵晓敏', phone: '15044556677', addr: '浙江省杭州市西湖区五一广场', channel: '小程序' },
  { num: 6, name: '孙建国', phone: '18899887766', addr: '江苏省南京市江宁区高新区', channel: '网页' },
  { num: 7, name: '陈文华', phone: '13344556677', addr: '四川省成都市武侯区万达广场', channel: 'APP' },
  { num: 8, name: '周雪梅', phone: '13111222333', addr: '湖北省武汉市洪山区商业街', channel: '小程序' }
].map(o => ({
  id: formatOrderId(o.num),
  name: o.name,
  phone: o.phone,
  addr: o.addr,
  channel: o.channel,
  status: '待处理'
})))

// 合并显示（API数据 + 初始假数据）
const displayOrders = computed(() => [...orders.value, ...initialOrders.value])

// 仓库数据（从API加载）
const deliveryWarehouses = [
  { name: '华南分拨中心', stock: 1240 },
  { name: '华东配送中心', stock: 450 },
  { name: '华北配送中心', stock: 320 }
]
const warehouses = ref(deliveryWarehouses.map(warehouse => ({ ...warehouse })))

// 订单商品明细（当前订单的items）
const orderItems = ref([
  { name: '红枣', spec: '2.5kg/箱', price: 29.90, quantity: 10 }
])

// 步骤
const steps = ['订单解析', '合规审核', '拆分合并', '库存分配', '拣货同步']

// 状态统计
const pendingCount = computed(() => displayOrders.value.filter(o => o.status === '待处理').length)
const successCount = computed(() => displayOrders.value.filter(o => o.status === '处理成功').length)
const mergedCount = computed(() => displayOrders.value.filter(o => o.status === '已合并').length)

// 当前处理
const showProcessDrawer = ref(false)
const currentOrder = ref({})
const currentStep = ref(1)

// 审核项
const auditItems = ref([
  { title: '地址完整性审核', desc: '', result: null },
  { title: '联系方式有效性审核', desc: '验证手机号格式及有效性', result: null },
  { title: '商品可售性审核', desc: '红枣 销售周期及上架状态核查', result: null },
  { title: '金额一致性审核', desc: '实付金额(¥299) vs 应收金额(¥299)', result: null }
])

// 拆分合并
const operationMode = ref('none')
const childOrders = ref([])
const selectedMergeId = ref(null)

// 库存分配
const selectedWarehouse = ref('')

// 异常处理
const showExceptionDialog = ref(false)
const exceptionForm = reactive({
  reason: '地址异常',
  status: '跟进中',
  desc: ''
})

// 合并详情
const showMergeDetailDialog = ref(false)
const mergeDetailOrder = ref(null)

// 拣货单
const showPickingDialog = ref(false)
const pickingOrder = ref(null)
const pickingItems = ref([])

// 计算属性
const hasAuditFail = computed(() => auditItems.value.some(item => item.result === false))

// 是否所有审核项都已完成
const allAuditCompleted = computed(() => auditItems.value.every(item => item.result !== null))

// 是否所有审核项都通过
const allAuditPassed = computed(() => auditItems.value.every(item => item.result === true))

const mergeCandidates = computed(() => {
  if (!currentOrder.value.id) return []
  return displayOrders.value
    .filter(o =>
      o.id !== currentOrder.value.id &&
      o.name === currentOrder.value.name &&
      o.addr === currentOrder.value.addr &&
      o.status === '待处理'
    )
    .map(o => ({ ...o, selected: false }))
})

const splitRemainQty = computed(() => {
  const used = childOrders.value.reduce((sum, c) => sum + (c.quantity || 0), 0)
  return 10 - used
})

const lockQuantity = computed(() => {
  const hasMerge = mergeCandidates.value.some(m => m.selected)
  return hasMerge ? 20 : 10
})
const exceptionRecords = reactive({})
const showExceptionDetailDialog = ref(false)
const exceptionDetail = ref(null)

const selectedSplitWarehouses = computed(() => {
  const names = [...new Set(childOrders.value.map(child => child.warehouse).filter(Boolean))]
  return names.map(name => warehouses.value.find(wh => wh.name === name)).filter(Boolean)
})

const getAllocatedQuantity = (warehouse) => childOrders.value
  .filter(child => child.warehouse === warehouse)
  .reduce((sum, child) => sum + (Number(child.quantity) || 0), 0)

const getRemainingStock = (warehouse) => Math.max(0, getWarehouseStock(warehouse) - getAllocatedQuantity(warehouse))

// 方法
const getStatusType = (status) => {
  const map = {
    '待处理': 'primary',
    '处理成功': 'success',
    '已合并': 'info',
    '异常': 'danger',
    '已接收': 'success'
  }
  return map[status] || 'info'
}

const refreshData = async () => {
  // 刷新操作用于开始新的订单处理练习：所有订单回到待处理状态。
  orders.value.forEach(order => {
    order.status = '待处理'
    if (order.dbId) dbAPI.updateSimDeliveryOrder(order.dbId, { status: 'pending' }).catch(console.error)
  })
  ElMessage.success('订单已重置为待处理')
}

const openProcess = (order) => {
  currentOrder.value = { ...order }
  currentStep.value = 1
  operationMode.value = 'none'
  childOrders.value = []
  selectedWarehouse.value = ''
  pickingOrder.value = null
  pickingItems.value = []
  auditItems.value.forEach(item => item.result = null)
  auditItems.value[0].desc = order.addr
  showProcessDrawer.value = true
}

const setAuditResult = (index, result) => {
  auditItems.value[index].result = result
}

const addChildOrder = () => {
  childOrders.value.push({ quantity: 0, warehouse: '' })
}

const removeChildOrder = (index) => {
  childOrders.value.splice(index, 1)
}

const getWarehouseStock = (name) => {
  const wh = warehouses.value.find(w => w.name === name)
  return wh ? wh.stock : 0
}

const onMergeSelect = (item) => {
  // 单选逻辑
  mergeCandidates.value.forEach(m => {
    if (m.id !== item.id) m.selected = false
  })
  selectedMergeId.value = item.selected ? item.id : null
}

const showMergeDetail = (item) => {
  mergeDetailOrder.value = item
  showMergeDetailDialog.value = true
}

const prevStep = () => {
  if (currentStep.value > 1) currentStep.value--
}

const nextStep = () => {
  // 步骤1 -> 步骤2：订单解析完成，无需额外验证
  if (currentStep.value === 1) {
    currentStep.value++
    return
  }

  // 步骤2 -> 步骤3：合规审核验证
  if (currentStep.value === 2) {
    if (!allAuditCompleted.value) {
      ElMessage.warning('请完成所有审核项的审核操作')
      return
    }
    if (hasAuditFail.value) {
      ElMessage.warning('存在不符合项，请点击"异常介入"处理或返回修改')
      return
    }
    currentStep.value++
    return
  }

  // 步骤3 -> 步骤4：拆分/合并验证
  if (currentStep.value === 3) {
    if (operationMode.value === 'split') {
      if (childOrders.value.length === 0) {
        ElMessage.warning('请至少添加一个子订单')
        return
      }
      const totalQty = childOrders.value.reduce((sum, c) => sum + (c.quantity || 0), 0)
      if (totalQty === 0) {
        ElMessage.warning('请为子订单分配数量')
        return
      }
      if (splitRemainQty.value < 0) {
        ElMessage.warning('子订单分配数量超出订单总量')
        return
      }
      const hasEmptyWarehouse = childOrders.value.some(c => !c.warehouse)
      if (hasEmptyWarehouse) {
        ElMessage.warning('请为所有子订单选择分配仓库')
        return
      }
      const hasInsufficientStock = childOrders.value.some(child => getAllocatedQuantity(child.warehouse) > getWarehouseStock(child.warehouse))
      if (hasInsufficientStock) {
        ElMessage.warning('拆分订单中存在仓库库存不足，请调整分配数量')
        return
      }
    }
    currentStep.value++
    return
  }

  // 步骤4 -> 步骤5：库存分配验证
  if (currentStep.value === 4) {
    if (operationMode.value !== 'split' && !selectedWarehouse.value) {
      ElMessage.warning('请选择发货仓库')
      return
    }
    const wh = warehouses.value.find(w => w.name === selectedWarehouse.value)
    if (operationMode.value !== 'split' && wh && wh.stock < lockQuantity.value) {
      ElMessage.warning(`所选仓库库存不足，当前库存 ${wh.stock} 箱，需要 ${lockQuantity.value} 箱`)
      return
    }
    const allocation = operationMode.value === 'split'
      ? childOrders.value.map(child => ({ warehouse: child.warehouse, quantity: Number(child.quantity) }))
      : [{ warehouse: selectedWarehouse.value, quantity: lockQuantity.value }]
    const order = displayOrders.value.find(o => o.id === currentOrder.value.id)
    const quantity = allocation.reduce((sum, item) => sum + item.quantity, 0)
    pickingOrder.value = {
      id: currentOrder.value.id,
      pickingNo: `PK${Date.now().toString().slice(-10)}`,
      pickQty: quantity,
      status: '已接收'
    }
    pickingItems.value = allocation.map((item, index) => ({
      name: '红枣', spec: '2.5kg/箱', quantity: item.quantity,
      location: `B-${String(index + 2).padStart(2, '0')}-15-01`, sequence: index + 1,
      zone: item.warehouse
    }))
    if (order) {
      order.status = '已接收'
      order.pickQty = quantity
      if (order.dbId) dbAPI.updateSimDeliveryOrder(order.dbId, { status: 'received' }).catch(console.error)
    }
    currentStep.value++
    return
  }

  // 步骤5：完成处理
  if (currentStep.value === 5) {
    // 处理合并订单
    if (selectedMergeId.value) {
      const mergeOrder = displayOrders.value.find(o => o.id === selectedMergeId.value)
      if (mergeOrder) {
        mergeOrder.status = '已合并'
        if (mergeOrder.dbId) {
          dbAPI.updateSimDeliveryOrder(mergeOrder.dbId, { status: 'merged' }).catch(console.error)
        }
      }
    }

    ElMessage.success('全流程订单处理指令已同步')
    showProcessDrawer.value = false
  }
}

const handleFileChange = (file) => {
  ElMessage.info(`已选择文件：${file.name}`)
}

const submitException = () => {
  const order = displayOrders.value.find(o => o.id === currentOrder.value.id)
  if (order) {
    order.status = '异常'
    exceptionRecords[order.id] = {
      orderId: order.id,
      reason: exceptionForm.reason,
      status: exceptionForm.status,
      desc: exceptionForm.desc
    }
    if (order.dbId) dbAPI.updateSimDeliveryOrder(order.dbId, { status: 'exception' }).catch(console.error)
  }
  ElMessage.warning('异常单已提交，等待人工介入...')
  showExceptionDialog.value = false
  showProcessDrawer.value = false
}

const viewException = (order) => {
  exceptionDetail.value = exceptionRecords[order.id] || {
    orderId: order.id,
    reason: '异常待核实',
    status: '跟进中',
    desc: '该异常单由系统记录，暂无补充说明。'
  }
  showExceptionDetailDialog.value = true
}

const viewPickingList = (order) => {
  pickingOrder.value = order
  showPickingDialog.value = true
}

const printPicking = () => {
  ElMessage.info('正在准备打印拣货单...')
}

// ========== 数据加载 ==========
const loadOrders = async () => {
  try {
    const res = await dbAPI.getSimDeliveryOrders()
    // 兼容 Electron ({ success, data }) 和直接返回 ({ items }) 格式
    const resData = res?.success ? res.data : res
    const items = resData?.items || resData || []
    if (Array.isArray(items)) {
      orders.value = items.map(o => {
        // 解析 items 和 audit_items JSON 字段
        const orderItems = typeof o.items === 'string' ? JSON.parse(o.items) : (o.items || [])
        const auditItems = typeof o.audit_items === 'string' ? JSON.parse(o.audit_items) : (o.audit_items || [])
        return {
          dbId: o.id,
          id: o.order_no,
          name: o.customer,
          phone: '', // API中没有phone字段
          addr: o.address,
          channel: o.channel,
          status: o.status === 'success' ? '处理成功' : (o.status === 'merged' ? '已合并' : (o.status === 'exception' ? '异常' : (o.status === 'received' ? '已接收' : '待处理'))),
          pickQty: orderItems.reduce((sum, i) => sum + (i.quantity || 0), 0) || 0,
          items: orderItems,
          auditItems: auditItems
        }
      })
    }
  } catch (e) {
    console.error('加载订单列表失败:', e)
  }
}

const loadWarehouses = async () => {
  try {
    const res = await dbAPI.getSimWarehouses()
    // 兼容 Electron ({ success, data }) 和直接返回数组格式
    const resData = res?.success ? res.data : res
    const items = resData?.items || resData || []
    const stockByName = new Map((Array.isArray(items) ? items : []).map(w => [w.warehouse_name, w.stock ?? w.quantity]))
    warehouses.value = deliveryWarehouses.map(warehouse => ({
      ...warehouse,
      stock: Number(stockByName.get(warehouse.name)) || warehouse.stock
    }))
  } catch (e) {
    console.error('加载仓库列表失败:', e)
    warehouses.value = deliveryWarehouses.map(warehouse => ({ ...warehouse }))
  }
}

// 页面初始化
onMounted(async () => {
  await Promise.all([
    loadOrders(),
    loadWarehouses()
  ])
})
</script>

<style scoped>
.order-management {
  padding: 0;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  font-size: 22px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 6px 0;
}

.page-header .subtitle {
  font-size: 14px;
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
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-card.pending .stat-icon {
  background: #eff6ff;
  color: #3b82f6;
}

.stat-card.success .stat-icon {
  background: #ecfdf5;
  color: #10b981;
}

.stat-card.merged .stat-icon {
  background: #f3f4f6;
  color: #6b7280;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
}

.stat-label {
  font-size: 13px;
  color: #6b7280;
  margin-top: 2px;
}

/* 订单卡片 */
.order-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header .title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 16px;
}

.order-id {
  font-weight: 600;
  color: #2563eb;
  font-family: 'SF Mono', Monaco, monospace;
}

.customer-info {
  display: flex;
  flex-direction: column;
}

.customer-info .name {
  font-weight: 600;
  color: #1f2937;
}

.customer-info .phone {
  font-size: 12px;
  color: #9ca3af;
}

/* 抽屉 */
.drawer-header h3 {
  margin: 0;
  font-size: 18px;
}

.order-tag {
  font-size: 12px;
  color: #6b7280;
  font-family: monospace;
}

/* 步骤条 */
.step-nav {
  display: flex;
  justify-content: space-between;
  padding: 24px 40px;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.step-circle {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid #cbd5e1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 13px;
  color: #94a3b8;
  background: white;
}

.step-title {
  font-size: 12px;
  font-weight: 600;
  color: #94a3b8;
}

.step-item.is-active .step-circle {
  border-color: #2563eb;
  background: #eff6ff;
  color: #2563eb;
}

.step-item.is-active .step-title {
  color: #2563eb;
}

.step-item.is-done .step-circle {
  border-color: #10b981;
  background: #ecfdf5;
  color: #10b981;
}

.step-item.is-done .step-title {
  color: #10b981;
}

/* 步骤内容 */
.step-content {
  padding: 24px;
  min-height: 400px;
}

.step-panel {
  animation: fadeIn 0.3s;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  font-weight: 600;
  color: #1f2937;
}

.title-bar {
  width: 4px;
  height: 18px;
  background: #2563eb;
  border-radius: 2px;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  background: #f8fafc;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 24px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.info-item.full {
  grid-column: span 2;
}

.info-item label {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
}

.amount {
  font-weight: 600;
  color: #2563eb;
}

/* 审核列表 */
.audit-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.audit-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

.audit-info h4 {
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
}

.audit-info p {
  margin: 0;
  font-size: 12px;
  color: #6b7280;
}

.audit-actions {
  display: flex;
  gap: 8px;
}

/* 操作模式 */
.operation-tabs {
  margin-bottom: 20px;
}

.operation-content {
  min-height: 200px;
}

/* 子订单 */
.child-orders {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 16px 0;
}

.child-order {
  background: white;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  padding: 16px;
}

.child-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}

.child-form {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 12px;
}

.child-form .form-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.child-form label {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
}

.stock-info {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #6b7280;
}

.stock-value {
  color: #2563eb;
  font-weight: 600;
}

.add-btn {
  width: 100%;
  border-style: dashed;
}

/* 合并列表 */
.merge-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 16px;
}

.merge-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
}

.merge-info {
  flex: 1;
}

.merge-id {
  font-weight: 600;
  color: #1f2937;
}

.merge-desc {
  font-size: 12px;
  color: #6b7280;
  margin-left: 8px;
}

/* 库存分配 */
.lock-banner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(135deg, #2563eb, #3b82f6);
  color: white;
  padding: 24px;
  border-radius: 16px;
  margin-bottom: 20px;
}

.lock-label, .product-label {
  font-size: 12px;
  opacity: 0.8;
}

.lock-value {
  font-size: 32px;
  font-weight: 700;
}

.product-value {
  font-weight: 600;
}

.warehouse-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.warehouse-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: white;
  border: 2px solid #e2e8f0;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.2s;
}

.warehouse-item:hover {
  border-color: #93c5fd;
}

.warehouse-item.selected {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.wh-icon {
  width: 48px;
  height: 48px;
  background: #eff6ff;
  color: #2563eb;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.wh-info {
  flex: 1;
}

.wh-info h4 {
  margin: 0 0 4px 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.wh-info p {
  margin: 0;
  font-size: 13px;
  color: #6b7280;
}

/* 完成面板 */
.complete-panel {
  text-align: center;
  padding: 60px 0;
}

.complete-icon {
  width: 96px;
  height: 96px;
  background: #ecfdf5;
  color: #10b981;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
  box-shadow: 0 8px 24px rgba(16, 185, 129, 0.15);
}

.complete-panel h3 {
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 8px 0;
}

.complete-panel p {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

/* 底部操作 */
.drawer-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  border-top: 1px solid #e2e8f0;
}

.footer-actions {
  display: flex;
  gap: 12px;
}

/* 弹窗样式 */
.merge-detail {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.link-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-item.full {
  grid-column: span 2;
}

.detail-item label {
  font-size: 12px;
  color: #6b7280;
}

.detail-item span {
  font-weight: 600;
  color: #1f2937;
}

/* 异常表单 */
.exception-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.exception-form .form-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.exception-form .form-item.full {
  grid-column: span 2;
}

.exception-form label {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
}

.upload-area {
  margin-top: 8px;
}

/* 拣货单 */
.picking-detail {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.picking-info {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e2e8f0;
}

.picking-info .info-row {
  display: flex;
  gap: 8px;
}

.picking-info .label {
  color: #6b7280;
}

.picking-info .value {
  font-weight: 600;
  color: #1f2937;
}

.picking-info .value.mono {
  font-family: 'SF Mono', Monaco, monospace;
}

.pick-seq {
  font-weight: 600;
  color: #2563eb;
}

.location-code {
  background: #f1f5f9;
  padding: 4px 8px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 12px;
}

.picking-tip {
  margin-top: 16px;
}
</style>
