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
    executeQuery: (sql, params) => ipcRenderer.invoke('db:executeQuery', { sql, params })
  }
})
