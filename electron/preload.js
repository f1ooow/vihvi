const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  // 保存文件对话框
  saveFileDialog: (options) => ipcRenderer.invoke('save-file-dialog', options),

  // 打开文件对话框
  openFileDialog: (options) => ipcRenderer.invoke('open-file-dialog', options),

  // 平台信息
  platform: process.platform,

  // 版本信息
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron
  },

  // ============ 数据库 API ============
  db: {
    // Health check
    health: () => ipcRenderer.invoke('db:health'),

    // Products
    getProducts: (params) => ipcRenderer.invoke('db:getProducts', params),
    getProductById: (id) => ipcRenderer.invoke('db:getProductById', id),
    getProductCategories: () => ipcRenderer.invoke('db:getProductCategories'),

    // Suppliers
    getSuppliers: (params) => ipcRenderer.invoke('db:getSuppliers', params),
    getSupplierById: (id) => ipcRenderer.invoke('db:getSupplierById', id),

    // Customers
    getCustomers: (params) => ipcRenderer.invoke('db:getCustomers', params),
    getCustomerById: (id) => ipcRenderer.invoke('db:getCustomerById', id),

    // Sales Orders (基础)
    getSalesOrders: (params) => ipcRenderer.invoke('db:getSalesOrders', params),
    createSalesOrder: (data) => ipcRenderer.invoke('db:createSalesOrder', data),

    // Sales (数据中心)
    getSalesItems: (params) => ipcRenderer.invoke('db:getSalesItems', params),
    getSalesItemsSummary: (params) => ipcRenderer.invoke('db:getSalesItemsSummary', params),
    getSalesOrderStatistics: (params) => ipcRenderer.invoke('db:getSalesOrderStatistics', params),
    getSalesOrdersWithCustomer: (params) => ipcRenderer.invoke('db:getSalesOrdersWithCustomer', params),
    getSalesOrderById: (id) => ipcRenderer.invoke('db:getSalesOrderById', id),
    createSalesOrderWithItems: (data) => ipcRenderer.invoke('db:createSalesOrderWithItems', data),
    updateSalesOrder: (id, data) => ipcRenderer.invoke('db:updateSalesOrder', { id, data }),
    deleteSalesOrder: (id) => ipcRenderer.invoke('db:deleteSalesOrder', id),

    // Purchase Orders (基础)
    getPurchaseOrders: (params) => ipcRenderer.invoke('db:getPurchaseOrders', params),
    createPurchaseOrder: (data) => ipcRenderer.invoke('db:createPurchaseOrder', data),

    // Purchase (数据中心)
    getPurchaseItems: (params) => ipcRenderer.invoke('db:getPurchaseItems', params),
    getPurchaseItemsSummary: (params) => ipcRenderer.invoke('db:getPurchaseItemsSummary', params),
    getPurchaseOrderById: (id) => ipcRenderer.invoke('db:getPurchaseOrderById', id),
    getPurchaseOrderStatistics: (params) => ipcRenderer.invoke('db:getPurchaseOrderStatistics', params),
    getPurchaseOrdersWithSupplier: (params) => ipcRenderer.invoke('db:getPurchaseOrdersWithSupplier', params),
    createPurchaseOrderWithItems: (data) => ipcRenderer.invoke('db:createPurchaseOrderWithItems', data),
    updatePurchaseOrder: (id, data) => ipcRenderer.invoke('db:updatePurchaseOrder', { id, data }),
    deletePurchaseOrder: (id) => ipcRenderer.invoke('db:deletePurchaseOrder', id),

    // Inventory
    getInventory: (params) => ipcRenderer.invoke('db:getInventory', params),
    getInventorySummary: () => ipcRenderer.invoke('db:getInventorySummary'),
    getInventoryWithProduct: (params) => ipcRenderer.invoke('db:getInventoryWithProduct', params),
    createInventory: (data) => ipcRenderer.invoke('db:createInventory', data),
    updateInventory: (id, data) => ipcRenderer.invoke('db:updateInventory', { id, data }),
    deleteInventory: (id) => ipcRenderer.invoke('db:deleteInventory', id),

    // Deliveries
    getDeliveries: (params) => ipcRenderer.invoke('db:getDeliveries', params),
    getDeliveriesSummary: (params) => ipcRenderer.invoke('db:getDeliveriesSummary', params),
    getDeliveriesWithDetails: (params) => ipcRenderer.invoke('db:getDeliveriesWithDetails', params),
    createDelivery: (data) => ipcRenderer.invoke('db:createDelivery', data),
    updateDelivery: (id, data) => ipcRenderer.invoke('db:updateDelivery', { id, data }),
    deleteDelivery: (id) => ipcRenderer.invoke('db:deleteDelivery', id),

    // Expenses
    getExpenses: (params) => ipcRenderer.invoke('db:getExpenses', params),
    createExpense: (data) => ipcRenderer.invoke('db:createExpense', data),
    getExpensesSummary: (params) => ipcRenderer.invoke('db:getExpensesSummary', params),
    getExpensesWithDetails: (params) => ipcRenderer.invoke('db:getExpensesWithDetails', params),
    updateExpense: (id, data) => ipcRenderer.invoke('db:updateExpense', { id, data }),
    deleteExpense: (id) => ipcRenderer.invoke('db:deleteExpense', id),

    // KPI
    getKpiSummary: () => ipcRenderer.invoke('db:getKpiSummary'),
    getKpiDashboard: (month) => ipcRenderer.invoke('db:getKpiDashboard', month),
    getKpiReport: (startMonth, endMonth) => ipcRenderer.invoke('db:getKpiReport', { startMonth, endMonth }),

    // 绩效分析导出 (项目七专用)
    getDeliveryExportData: (params) => ipcRenderer.invoke('db:getDeliveryExportData', params),
    getPurchaseExportData: (params) => ipcRenderer.invoke('db:getPurchaseExportData', params),
    getInventoryExportData: (params) => ipcRenderer.invoke('db:getInventoryExportData', params),
    getExpenseExportData: (params) => ipcRenderer.invoke('db:getExpenseExportData', params),
    getPurchaseTotalAmount: (params) => ipcRenderer.invoke('db:getPurchaseTotalAmount', params),

    // Generic Query (for complex/custom queries)
    executeQuery: (sql, params) => ipcRenderer.invoke('db:executeQuery', { sql, params }),

    // ============ 配送管理模块 Sim API ============
    // 配送订单
    getSimDeliveryOrders: (params) => ipcRenderer.invoke('db:getSimDeliveryOrders', params),
    updateSimDeliveryOrder: (id, data) => ipcRenderer.invoke('db:updateSimDeliveryOrder', { id, data }),

    // 仓库
    getSimWarehouses: () => ipcRenderer.invoke('db:getSimWarehouses'),
    getSimWarehousesList: () => ipcRenderer.invoke('db:getSimWarehousesList'),

    // 拣货任务
    getSimPickingTasks: (params) => ipcRenderer.invoke('db:getSimPickingTasks', params),
    getSimPickingOrders: (params) => ipcRenderer.invoke('db:getSimPickingOrders', params),
    createSimPickingTask: (data) => ipcRenderer.invoke('db:createSimPickingTask', data),
    createSimPickingOrder: (data) => ipcRenderer.invoke('db:createSimPickingOrder', data),
    updateSimPickingTask: (id, data) => ipcRenderer.invoke('db:updateSimPickingTask', { id, data }),
    updateSimPickingOrder: (id, data) => ipcRenderer.invoke('db:updateSimPickingOrder', { id, data }),

    // 配送调度订单
    getSimDispatchOrders: (params) => ipcRenderer.invoke('db:getSimDispatchOrders', params),
    createSimDispatchOrder: (data) => ipcRenderer.invoke('db:createSimDispatchOrder', data),
    updateSimDispatchOrder: (id, data) => ipcRenderer.invoke('db:updateSimDispatchOrder', { id, data }),
    // 配送环节更新
    updateSimDispatchLoading: (id, data) => ipcRenderer.invoke('db:updateSimDispatchLoading', { id, data }),
    updateSimDispatchDelivering: (id) => ipcRenderer.invoke('db:updateSimDispatchDelivering', id),
    updateSimDispatchSigned: (id, data) => ipcRenderer.invoke('db:updateSimDispatchSigned', { id, data }),
    updateSimDispatchException: (id, data) => ipcRenderer.invoke('db:updateSimDispatchException', { id, data }),

    // ============ 供应商管理模块 Sim API ============
    // 供应商准入审核
    getSimAuditList: (params) => ipcRenderer.invoke('db:getSimAuditList', params),
    getSimAuditDetail: (id) => ipcRenderer.invoke('db:getSimAuditDetail', id),
    createSimAudit: (data) => ipcRenderer.invoke('db:createSimAudit', data),
    updateSimAudit: (id, data) => ipcRenderer.invoke('db:updateSimAudit', { id, data }),
    deleteSimAudit: (id) => ipcRenderer.invoke('db:deleteSimAudit', id),
    batchCreateSimAudits: (records) => ipcRenderer.invoke('db:batchCreateSimAudits', records),

    // AVL 名录（使用小写 IPC 名称匹配 main.js handlers）
    getSimAvlList: (params) => ipcRenderer.invoke('db:getSimAvlList', params),
    getSimAvlDetail: (id) => ipcRenderer.invoke('db:getSimAvlDetail', id),
    createSimAvl: (data) => ipcRenderer.invoke('db:createSimAvl', data),
    updateSimAvl: (id, data) => ipcRenderer.invoke('db:updateSimAvl', { id, data }),
    deleteSimAvl: (id) => ipcRenderer.invoke('db:deleteSimAvl', id),
    batchCreateSimAvls: (records) => ipcRenderer.invoke('db:batchCreateSimAvls', records),
    // AVL 别名（大写版本供前端兼容）
    getSimAVLList: (params) => ipcRenderer.invoke('db:getSimAvlList', params),
    getSimAVLDetail: (id) => ipcRenderer.invoke('db:getSimAvlDetail', id),
    createSimAVL: (data) => ipcRenderer.invoke('db:createSimAvl', data),
    updateSimAVL: (id, data) => ipcRenderer.invoke('db:updateSimAvl', { id, data }),
    deleteSimAVL: (id) => ipcRenderer.invoke('db:deleteSimAvl', id),

    // RFI 信息邀请（使用小写 IPC 名称匹配 main.js handlers）
    getSimRfiList: (params) => ipcRenderer.invoke('db:getSimRfiList', params),
    getSimRfiDetail: (id) => ipcRenderer.invoke('db:getSimRfiDetail', id),
    createSimRfi: (data) => ipcRenderer.invoke('db:createSimRfi', data),
    updateSimRfi: (id, data) => ipcRenderer.invoke('db:updateSimRfi', { id, data }),
    deleteSimRfi: (id) => ipcRenderer.invoke('db:deleteSimRfi', id),
    batchCreateSimRfis: (records) => ipcRenderer.invoke('db:batchCreateSimRfis', records),
    // RFI 别名（大写版本供前端兼容）
    getSimRFIList: (params) => ipcRenderer.invoke('db:getSimRfiList', params),
    getSimRFIDetail: (id) => ipcRenderer.invoke('db:getSimRfiDetail', id),
    createSimRFI: (data) => ipcRenderer.invoke('db:createSimRfi', data),
    updateSimRFI: (id, data) => ipcRenderer.invoke('db:updateSimRfi', { id, data }),
    deleteSimRFI: (id) => ipcRenderer.invoke('db:deleteSimRfi', id),

    // 供应商评分
    getSimRatingList: (params) => ipcRenderer.invoke('db:getSimRatingList', params),
    getSimRatingDetail: (id) => ipcRenderer.invoke('db:getSimRatingDetail', id),
    createSimRating: (data) => ipcRenderer.invoke('db:createSimRating', data),
    updateSimRating: (id, data) => ipcRenderer.invoke('db:updateSimRating', { id, data }),
    deleteSimRating: (id) => ipcRenderer.invoke('db:deleteSimRating', id),
    batchCreateSimRatings: (records) => ipcRenderer.invoke('db:batchCreateSimRatings', records),

    // 采购订单
    getSimPurchaseOrders: (params) => ipcRenderer.invoke('db:getSimPurchaseOrders', params),
    getSimPurchaseOrderDetail: (id) => ipcRenderer.invoke('db:getSimPurchaseOrderDetail', id),
    createSimPurchaseOrder: (data) => ipcRenderer.invoke('db:createSimPurchaseOrder', data),
    updateSimPurchaseOrder: (id, data) => ipcRenderer.invoke('db:updateSimPurchaseOrder', { id, data }),
    deleteSimPurchaseOrder: (id) => ipcRenderer.invoke('db:deleteSimPurchaseOrder', id),
    batchCreateSimPurchaseOrders: (records) => ipcRenderer.invoke('db:batchCreateSimPurchaseOrders', records),

    // 电子合同
    getSimContracts: (params) => ipcRenderer.invoke('db:getSimContracts', params),
    getSimContractDetail: (id) => ipcRenderer.invoke('db:getSimContractDetail', id),
    createSimContract: (data) => ipcRenderer.invoke('db:createSimContract', data),
    updateSimContract: (id, data) => ipcRenderer.invoke('db:updateSimContract', { id, data }),
    deleteSimContract: (id) => ipcRenderer.invoke('db:deleteSimContract', id),
    batchCreateSimContracts: (records) => ipcRenderer.invoke('db:batchCreateSimContracts', records),

    // 订单履约跟踪
    getSimOrderTracking: (params) => ipcRenderer.invoke('db:getSimOrderTracking', params),
    getSimOrderTrackingDetail: (id) => ipcRenderer.invoke('db:getSimOrderTrackingDetail', id),
    createSimOrderTracking: (data) => ipcRenderer.invoke('db:createSimOrderTracking', data),
    updateSimOrderTracking: (id, data) => ipcRenderer.invoke('db:updateSimOrderTracking', { id, data }),
    deleteSimOrderTracking: (id) => ipcRenderer.invoke('db:deleteSimOrderTracking', id),
    batchCreateSimOrderTrackings: (records) => ipcRenderer.invoke('db:batchCreateSimOrderTrackings', records),

    // 三单匹配
    getSimThreeWayMatch: (params) => ipcRenderer.invoke('db:getSimThreeWayMatch', params),
    getSimThreeWayMatchDetail: (id) => ipcRenderer.invoke('db:getSimThreeWayMatchDetail', id),
    createSimThreeWayMatch: (data) => ipcRenderer.invoke('db:createSimThreeWayMatch', data),
    updateSimThreeWayMatch: (id, data) => ipcRenderer.invoke('db:updateSimThreeWayMatch', { id, data }),
    deleteSimThreeWayMatch: (id) => ipcRenderer.invoke('db:deleteSimThreeWayMatch', id),
    batchCreateSimThreeWayMatches: (records) => ipcRenderer.invoke('db:batchCreateSimThreeWayMatches', records),

    // 供应商绩效（main.js handler 是 db:getSimPerformance，没有 List 后缀）
    getSimPerformance: (params) => ipcRenderer.invoke('db:getSimPerformance', params),
    getSimPerformanceDetail: (id) => ipcRenderer.invoke('db:getSimPerformanceDetail', id),
    createSimPerformance: (data) => ipcRenderer.invoke('db:createSimPerformance', data),
    updateSimPerformance: (id, data) => ipcRenderer.invoke('db:updateSimPerformance', { id, data }),
    deleteSimPerformance: (id) => ipcRenderer.invoke('db:deleteSimPerformance', id),
    batchCreateSimPerformances: (records) => ipcRenderer.invoke('db:batchCreateSimPerformances', records),
    // Performance 别名（前端常用名称）
    getSimPerformanceList: (params) => ipcRenderer.invoke('db:getSimPerformance', params),
    getSimPerformanceData: (params) => ipcRenderer.invoke('db:getSimPerformance', params),

    // 供应商配额任务
    getSimQuotaTasks: (params) => ipcRenderer.invoke('db:getSimQuotaTasks', params),
    getSimQuotaTaskDetail: (id) => ipcRenderer.invoke('db:getSimQuotaTaskDetail', id),
    createSimQuotaTask: (data) => ipcRenderer.invoke('db:createSimQuotaTask', data),
    updateSimQuotaTask: (id, data) => ipcRenderer.invoke('db:updateSimQuotaTask', { id, data }),
    deleteSimQuotaTask: (id) => ipcRenderer.invoke('db:deleteSimQuotaTask', id),
    batchCreateSimQuotaTasks: (records) => ipcRenderer.invoke('db:batchCreateSimQuotaTasks', records),

    // 履约异常
    getSimLiabilityOrders: (params) => ipcRenderer.invoke('db:getSimLiabilityOrders', params),
    getSimLiabilityOrderDetail: (id) => ipcRenderer.invoke('db:getSimLiabilityOrderDetail', id),
    createSimLiabilityOrder: (data) => ipcRenderer.invoke('db:createSimLiabilityOrder', data),
    updateSimLiabilityOrder: (id, data) => ipcRenderer.invoke('db:updateSimLiabilityOrder', { id, data }),
    deleteSimLiabilityOrder: (id) => ipcRenderer.invoke('db:deleteSimLiabilityOrder', id),
    batchCreateSimLiabilityOrders: (records) => ipcRenderer.invoke('db:batchCreateSimLiabilityOrders', records),

    // 商业索赔
    getSimClaims: (params) => ipcRenderer.invoke('db:getSimClaims', params),
    getSimClaimDetail: (id) => ipcRenderer.invoke('db:getSimClaimDetail', id),
    createSimClaim: (data) => ipcRenderer.invoke('db:createSimClaim', data),
    updateSimClaim: (id, data) => ipcRenderer.invoke('db:updateSimClaim', { id, data }),
    deleteSimClaim: (id) => ipcRenderer.invoke('db:deleteSimClaim', id),
    batchCreateSimClaims: (records) => ipcRenderer.invoke('db:batchCreateSimClaims', records),

    // ============ 生产计划模块 Sim API ============
    // 生产计划
    getSimPlans: (params) => ipcRenderer.invoke('db:getSimPlans', params),
    getSimPlanDetail: (id) => ipcRenderer.invoke('db:getSimPlanDetail', id),
    createSimPlan: (data) => ipcRenderer.invoke('db:createSimPlan', data),
    updateSimPlan: (id, data) => ipcRenderer.invoke('db:updateSimPlan', { id, data }),
    deleteSimPlan: (id) => ipcRenderer.invoke('db:deleteSimPlan', id),
    batchCreateSimPlans: (records) => ipcRenderer.invoke('db:batchCreateSimPlans', records),

    // 生产工单
    getSimWorkOrders: (params) => ipcRenderer.invoke('db:getSimWorkOrders', params),
    getSimWorkOrderDetail: (id) => ipcRenderer.invoke('db:getSimWorkOrderDetail', id),
    createSimWorkOrder: (data) => ipcRenderer.invoke('db:createSimWorkOrder', data),
    updateSimWorkOrder: (id, data) => ipcRenderer.invoke('db:updateSimWorkOrder', { id, data }),
    deleteSimWorkOrder: (id) => ipcRenderer.invoke('db:deleteSimWorkOrder', id),
    batchCreateSimWorkOrders: (records) => ipcRenderer.invoke('db:batchCreateSimWorkOrders', records),

    // 物料 (BOM)
    getSimMaterials: (params) => ipcRenderer.invoke('db:getSimMaterials', params),
    getSimMaterialDetail: (id) => ipcRenderer.invoke('db:getSimMaterialDetail', id),
    createSimMaterial: (data) => ipcRenderer.invoke('db:createSimMaterial', data),
    updateSimMaterial: (id, data) => ipcRenderer.invoke('db:updateSimMaterial', { id, data }),
    deleteSimMaterial: (id) => ipcRenderer.invoke('db:deleteSimMaterial', id),
    batchCreateSimMaterials: (records) => ipcRenderer.invoke('db:batchCreateSimMaterials', records),

    // 产品预测
    getSimForecasts: (params) => ipcRenderer.invoke('db:getSimForecasts', params),
    getSimForecastDetail: (id) => ipcRenderer.invoke('db:getSimForecastDetail', id),
    createSimForecast: (data) => ipcRenderer.invoke('db:createSimForecast', data),
    updateSimForecast: (id, data) => ipcRenderer.invoke('db:updateSimForecast', { id, data }),
    deleteSimForecast: (id) => ipcRenderer.invoke('db:deleteSimForecast', id),
    batchCreateSimForecasts: (records) => ipcRenderer.invoke('db:batchCreateSimForecasts', records),

    // 看板数据
    getSimDashboardData: (params) => ipcRenderer.invoke('db:getSimDashboardData', params),
    getSimDashboardDataDetail: (id) => ipcRenderer.invoke('db:getSimDashboardDataDetail', id),
    createSimDashboardData: (data) => ipcRenderer.invoke('db:createSimDashboardData', data),
    updateSimDashboardData: (id, data) => ipcRenderer.invoke('db:updateSimDashboardData', { id, data }),
    deleteSimDashboardData: (id) => ipcRenderer.invoke('db:deleteSimDashboardData', id),
    batchCreateSimDashboardDatas: (records) => ipcRenderer.invoke('db:batchCreateSimDashboardDatas', records),
    // 看板数据别名（前端常用名称）
    getSimDashboardStats: () => ipcRenderer.invoke('db:getSimDashboardStats'),
    getSimDashboardTrend: () => ipcRenderer.invoke('db:getSimDashboardTrend'),
    getSimDashboardDetail: () => ipcRenderer.invoke('db:getSimDashboardDetail'),
    getSimDashboardMonitor: () => ipcRenderer.invoke('db:getSimDashboardMonitor'),
    getSimDashboardLineStatus: () => ipcRenderer.invoke('db:getSimDashboardLineStatus'),
    getSimDashboardMaterialStatus: () => ipcRenderer.invoke('db:getSimDashboardMaterialStatus'),
    getSimDashboardDecision: () => ipcRenderer.invoke('db:getSimDashboardDecision'),
    getSimDashboardMaterial: () => ipcRenderer.invoke('db:getSimDashboardMaterial'),

    // 生产计划模块额外方法
    getSimPlanProducts: () => ipcRenderer.invoke('db:getSimPlanProducts'),
    getSimPlanForecast: () => ipcRenderer.invoke('db:getSimPlanForecast'),
    getSimPlanDistribution: () => ipcRenderer.invoke('db:getSimPlanDistribution'),
    getSimPlanDemand: () => ipcRenderer.invoke('db:getSimPlanDemand'),
    getSimPlanBom: () => ipcRenderer.invoke('db:getSimPlanBom'),
    getSimInventoryParams: () => ipcRenderer.invoke('db:getSimInventoryParams'),
    getSimMaterialGroups: () => ipcRenderer.invoke('db:getSimMaterialGroups'),
    getSimWorkCenters: () => ipcRenderer.invoke('db:getSimWorkCenters'),
    getSimProcesses: () => ipcRenderer.invoke('db:getSimProcesses'),
    getSimForecast: () => ipcRenderer.invoke('db:getSimForecast'),

    // ============ 仓储管理模块 Sim API ============
    // 仓库产品
    getSimWarehouseProducts: (params) => ipcRenderer.invoke('db:getSimWarehouseProducts', params),
    getSimWarehouseProductDetail: (id) => ipcRenderer.invoke('db:getSimWarehouseProductDetail', id),
    createSimWarehouseProduct: (data) => ipcRenderer.invoke('db:createSimWarehouseProduct', data),
    updateSimWarehouseProduct: (id, data) => ipcRenderer.invoke('db:updateSimWarehouseProduct', { id, data }),
    deleteSimWarehouseProduct: (id) => ipcRenderer.invoke('db:deleteSimWarehouseProduct', id),
    batchCreateSimWarehouseProducts: (records) => ipcRenderer.invoke('db:batchCreateSimWarehouseProducts', records),

    // 入库单
    getSimInboundList: (params) => ipcRenderer.invoke('db:getSimInboundList', params),
    getSimInboundDetail: (id) => ipcRenderer.invoke('db:getSimInboundDetail', id),
    createSimInbound: (data) => ipcRenderer.invoke('db:createSimInbound', data),
    updateSimInbound: (id, data) => ipcRenderer.invoke('db:updateSimInbound', { id, data }),
    deleteSimInbound: (id) => ipcRenderer.invoke('db:deleteSimInbound', id),
    batchCreateSimInbounds: (records) => ipcRenderer.invoke('db:batchCreateSimInbounds', records),

    // 库存调拨
    getSimTransferList: (params) => ipcRenderer.invoke('db:getSimTransferList', params),
    getSimTransferDetail: (id) => ipcRenderer.invoke('db:getSimTransferDetail', id),
    createSimTransfer: (data) => ipcRenderer.invoke('db:createSimTransfer', data),
    updateSimTransfer: (id, data) => ipcRenderer.invoke('db:updateSimTransfer', { id, data }),
    deleteSimTransfer: (id) => ipcRenderer.invoke('db:deleteSimTransfer', id),
    batchCreateSimTransfers: (records) => ipcRenderer.invoke('db:batchCreateSimTransfers', records),

    // 出库单
    getSimOutboundList: (params) => ipcRenderer.invoke('db:getSimOutboundList', params),
    getSimOutboundDetail: (id) => ipcRenderer.invoke('db:getSimOutboundDetail', id),
    createSimOutbound: (data) => ipcRenderer.invoke('db:createSimOutbound', data),
    updateSimOutbound: (id, data) => ipcRenderer.invoke('db:updateSimOutbound', { id, data }),
    deleteSimOutbound: (id) => ipcRenderer.invoke('db:deleteSimOutbound', id),
    batchCreateSimOutbounds: (records) => ipcRenderer.invoke('db:batchCreateSimOutbounds', records),

    // 省份/区域
    getSimRegions: (params) => ipcRenderer.invoke('db:getSimRegions', params),
    getSimRegionDetail: (id) => ipcRenderer.invoke('db:getSimRegionDetail', id),
    createSimRegion: (data) => ipcRenderer.invoke('db:createSimRegion', data),
    updateSimRegion: (id, data) => ipcRenderer.invoke('db:updateSimRegion', { id, data }),
    deleteSimRegion: (id) => ipcRenderer.invoke('db:deleteSimRegion', id),
    batchCreateSimRegions: (records) => ipcRenderer.invoke('db:batchCreateSimRegions', records),
    // 区域别名（前端常用名称）
    getSimCities: (province) => ipcRenderer.invoke('db:getSimCities', province),
    getSimDistricts: (province, city) => ipcRenderer.invoke('db:getSimDistricts', { province, city }),

    // 类型
    getSimTypes: (params) => ipcRenderer.invoke('db:getSimTypes', params),
    getSimTypeDetail: (id) => ipcRenderer.invoke('db:getSimTypeDetail', id),
    createSimType: (data) => ipcRenderer.invoke('db:createSimType', data),
    updateSimType: (id, data) => ipcRenderer.invoke('db:updateSimType', { id, data }),
    deleteSimType: (id) => ipcRenderer.invoke('db:deleteSimType', id),
    batchCreateSimTypes: (records) => ipcRenderer.invoke('db:batchCreateSimTypes', records),
    // 类型别名（前端常用名称）
    getSimInboundOutboundTypes: (direction) => ipcRenderer.invoke('db:getSimInboundOutboundTypes', direction),

    // 库存
    getSimStock: (params) => ipcRenderer.invoke('db:getSimStock', params),
    createSimStock: (data) => ipcRenderer.invoke('db:createSimStock', data),
    updateSimStock: (id, data) => ipcRenderer.invoke('db:updateSimStock', { id, data }),
    deleteSimStock: (id) => ipcRenderer.invoke('db:deleteSimStock', id),
    batchCreateSimStock: (records) => ipcRenderer.invoke('db:batchCreateSimStock', records),

    // 部门
    getSimDepartments: (params) => ipcRenderer.invoke('db:getSimDepartments', params),
    getSimDepartmentDetail: (id) => ipcRenderer.invoke('db:getSimDepartmentDetail', id),
    createSimDepartment: (data) => ipcRenderer.invoke('db:createSimDepartment', data),
    updateSimDepartment: (id, data) => ipcRenderer.invoke('db:updateSimDepartment', { id, data }),
    deleteSimDepartment: (id) => ipcRenderer.invoke('db:deleteSimDepartment', id),
    batchCreateSimDepartments: (records) => ipcRenderer.invoke('db:batchCreateSimDepartments', records)
  },

  // ============ 数据管理 API（导出/导入/备份）============
  system: {
    // 获取系统统计信息
    getStats: () => ipcRenderer.invoke('system:getStats'),

    // 导出数据（带原生文件对话框）
    export: () => ipcRenderer.invoke('system:export'),

    // 导入数据（带原生文件对话框）
    import: () => ipcRenderer.invoke('system:import'),

    // 校验导入文件（预览）
    validate: (filePath) => ipcRenderer.invoke('system:validate', filePath),

    // 获取备份列表
    getBackups: () => ipcRenderer.invoke('system:getBackups'),

    // 创建备份
    createBackup: (customName) => ipcRenderer.invoke('system:createBackup', customName),

    // 恢复备份
    restoreBackup: (backupId) => ipcRenderer.invoke('system:restoreBackup', backupId),

    // 删除备份
    deleteBackup: (backupId) => ipcRenderer.invoke('system:deleteBackup', backupId),

    // 下载备份（复制到用户选择的位置）
    downloadBackup: (backupId) => ipcRenderer.invoke('system:downloadBackup', backupId),

    // 重置数据库
    reset: () => ipcRenderer.invoke('system:reset')
  }
})
