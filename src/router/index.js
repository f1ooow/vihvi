import { createRouter, createWebHashHistory } from 'vue-router'

// 占位组件 - 后续各模块开发时替换
const PlaceholderView = {
  template: `
    <div class="placeholder-view">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>{{ $route.meta.title || '模块开发中' }}</span>
          </div>
        </template>
        <el-empty description="该模块正在开发中，敬请期待..." />
      </el-card>
    </div>
  `
}

// 首页
import HomeView from '../views/Home/HomeView.vue'

// 已开发的组件
import SalesData from '../views/DataCenter/SalesData.vue'
import PurchaseData from '../views/DataCenter/PurchaseData.vue'
import InventoryData from '../views/DataCenter/InventoryData.vue'
import DeliveryData from '../views/DataCenter/DeliveryData.vue'
import ExpenseData from '../views/DataCenter/ExpenseData.vue'
import KPIDashboard from '../views/Performance/KPIDashboard.vue'
import KPIReport from '../views/Performance/KPIReport.vue'
import SupplierAudit from '../views/Supplier/SupplierAudit.vue'
import SupplierRFI from '../views/Supplier/SupplierRFI.vue'
import SupplierRating from '../views/Supplier/SupplierRating.vue'
import SupplierAVL from '../views/Supplier/SupplierAVL.vue'
import PurchaseOrder from '../views/Supplier/PurchaseOrder.vue'
import ElectronicContract from '../views/Supplier/ElectronicContract.vue'
import OrderTracking from '../views/Supplier/OrderTracking.vue'
import ThreeWayMatch from '../views/Supplier/ThreeWayMatch.vue'
import SupplierPerformance from '../views/Supplier/SupplierPerformance.vue'
import SupplierQuota from '../views/Supplier/SupplierQuota.vue'
import SupplierLiability from '../views/Supplier/SupplierLiability.vue'
import SupplierClaim from '../views/Supplier/SupplierClaim.vue'

// 生产计划模块 - 路由懒加载
const PlanRequirement = () => import('../views/Production/PlanRequirement.vue')
const PlanFormulation = () => import('../views/Production/PlanFormulation.vue')
const WorkOrder = () => import('../views/Production/WorkOrder.vue')
const PlanDashboard = () => import('../views/Production/PlanDashboard.vue')

import WarehouseLayout from '../views/Warehouse/WarehouseLayout.vue'
import WarehouseEquipment from '../views/Warehouse/WarehouseEquipment.vue'
import WarehouseInbound from '../views/Warehouse/WarehouseInbound.vue'
import WarehouseStock from '../views/Warehouse/WarehouseStock.vue'
import WarehouseOutbound from '../views/Warehouse/WarehouseOutbound.vue'
import ColdChainMultimodal from '../views/Logistics/ColdChainMultimodal.vue'
import RoutePlanning from '../views/Logistics/RoutePlanning.vue'
import OrderManagement from '../views/Delivery/OrderManagement.vue'
import PickingManagement from '../views/Delivery/PickingManagement.vue'
import DeliveryDispatch from '../views/Delivery/DeliveryDispatch.vue'
import MarketSandbox from '../views/Sandbox/MarketSandbox.vue'
import DataManagement from '../views/System/DataManagement.vue'

const routes = [
  // 首页 - 项目/任务/活动导航
  {
    path: '/',
    name: 'Home',
    component: HomeView,
    meta: { title: '首页', layout: 'home' }
  },
  // 直达仿真平台入口
  {
    path: '/platform',
    redirect: '/data-center/sales'
  },

  // 数据中心
  {
    path: '/data-center/sales',
    name: 'SalesData',
    component: SalesData,
    meta: { title: '销售数据' }
  },
  {
    path: '/data-center/purchase',
    name: 'PurchaseData',
    component: PurchaseData,
    meta: { title: '采购数据' }
  },
  {
    path: '/data-center/inventory',
    name: 'InventoryData',
    component: InventoryData,
    meta: { title: '库存台账' }
  },
  {
    path: '/data-center/logistics',
    name: 'LogisticsData',
    component: DeliveryData,
    meta: { title: '物流配送' }
  },
  {
    path: '/data-center/expenses',
    name: 'ExpensesData',
    component: ExpenseData,
    meta: { title: '费用明细' }
  },
  {
    path: '/data-center/sandbox',
    name: 'MarketSandbox',
    component: MarketSandbox,
    meta: { title: '需求波动决策沙盘' }
  },

  // 绩效管理
  {
    path: '/performance/dashboard',
    name: 'KPIDashboard',
    component: KPIDashboard,
    meta: { title: '绩效仪表盘' }
  },
  {
    path: '/performance/report',
    name: 'KPIReport',
    component: KPIReport,
    meta: { title: '绩效报表' }
  },

  // 供应商管理
  {
    path: '/supplier/audit',
    name: 'SupplierAudit',
    component: SupplierAudit,
    meta: { title: '供应商准入审核' }
  },
  {
    path: '/supplier/rfi',
    name: 'SupplierRFI',
    component: SupplierRFI,
    meta: { title: 'RFI信息邀请' }
  },
  {
    path: '/supplier/rating',
    name: 'SupplierRating',
    component: SupplierRating,
    meta: { title: '供应商打分与评级' }
  },
  {
    path: '/supplier/avl',
    name: 'SupplierAVL',
    component: SupplierAVL,
    meta: { title: 'AVL名录管理' }
  },

  // 采购执行（项目三任务二，归入供应商管理）
  {
    path: '/supplier/demand',
    name: 'SupplierDemand',
    component: PurchaseOrder,
    meta: { title: '采购订单创建' }
  },
  {
    path: '/supplier/contract',
    name: 'SupplierContract',
    component: ElectronicContract,
    meta: { title: '电子合同签约' }
  },
  {
    path: '/supplier/tracking',
    name: 'SupplierTracking',
    component: OrderTracking,
    meta: { title: '跟踪订单履约进度' }
  },
  {
    path: '/supplier/matching',
    name: 'SupplierMatching',
    component: ThreeWayMatch,
    meta: { title: '三单匹配校验' }
  },

  // 供应商绩效管理
  {
    path: '/supplier/dashboard',
    name: 'SupplierDashboard',
    component: SupplierPerformance,
    meta: { title: '绩效看板构建' }
  },
  {
    path: '/supplier/quota',
    name: 'SupplierQuota',
    component: SupplierQuota,
    meta: { title: '供应商配额调整' }
  },

  // 风险与合规
  {
    path: '/supplier/liability',
    name: 'SupplierLiability',
    component: SupplierLiability,
    meta: { title: '履约异常处理' }
  },
  {
    path: '/supplier/claim',
    name: 'SupplierClaim',
    component: SupplierClaim,
    meta: { title: '商业索赔处理' }
  },

  // 生产计划
  {
    path: '/production/requirement',
    name: 'ProductionRequirement',
    component: PlanRequirement,
    meta: { title: '生产计划需求' }
  },
  {
    path: '/production/formulation',
    name: 'ProductionFormulation',
    component: PlanFormulation,
    meta: { title: '生产计划制定' }
  },
  {
    path: '/production/work-order',
    name: 'ProductionWorkOrder',
    component: WorkOrder,
    meta: { title: '填写生产工单' }
  },
  {
    path: '/production/dashboard',
    name: 'ProductionDashboard',
    component: PlanDashboard,
    meta: { title: '生产计划看板' }
  },

  // 仓储管理
  {
    path: '/warehouse/layout',
    name: 'WarehouseLayout',
    component: WarehouseLayout,
    meta: { title: '布局规划' }
  },
  {
    path: '/warehouse/equipment',
    name: 'WarehouseEquipment',
    component: WarehouseEquipment,
    meta: { title: '设备配置' }
  },
  {
    path: '/warehouse/inbound',
    name: 'WarehouseInbound',
    component: WarehouseInbound,
    meta: { title: '入库管理' }
  },
  {
    path: '/warehouse/stock',
    name: 'WarehouseStock',
    component: WarehouseStock,
    meta: { title: '在库管理' }
  },
  {
    path: '/warehouse/outbound',
    name: 'WarehouseOutbound',
    component: WarehouseOutbound,
    meta: { title: '出库管理' }
  },

  // 物流运输
  {
    path: '/logistics/multimodal',
    name: 'LogisticsMultimodal',
    component: ColdChainMultimodal,
    meta: { title: '冷链多式联运' }
  },
  {
    path: '/logistics/routing',
    name: 'LogisticsRouting',
    component: RoutePlanning,
    meta: { title: '路线规划' }
  },

  // 配送管理
  {
    path: '/delivery/order',
    name: 'DeliveryOrder',
    component: OrderManagement,
    meta: { title: '订单管理' }
  },
  {
    path: '/delivery/picking',
    name: 'DeliveryPicking',
    component: PickingManagement,
    meta: { title: '拣货管理' }
  },
  {
    path: '/delivery/dispatch',
    name: 'DeliveryDispatch',
    component: DeliveryDispatch,
    meta: { title: '配送管理' }
  },

  // 系统设置
  {
    path: '/system/data-management',
    name: 'DataManagement',
    component: DataManagement,
    meta: { title: '数据管理' }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
