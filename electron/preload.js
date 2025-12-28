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

    // Sales Orders
    getSalesOrders: (params) => ipcRenderer.invoke('db:getSalesOrders', params),
    createSalesOrder: (data) => ipcRenderer.invoke('db:createSalesOrder', data),

    // Purchase Orders
    getPurchaseOrders: (params) => ipcRenderer.invoke('db:getPurchaseOrders', params),
    createPurchaseOrder: (data) => ipcRenderer.invoke('db:createPurchaseOrder', data),

    // Inventory
    getInventory: (params) => ipcRenderer.invoke('db:getInventory', params),

    // Deliveries
    getDeliveries: (params) => ipcRenderer.invoke('db:getDeliveries', params),

    // Expenses
    getExpenses: (params) => ipcRenderer.invoke('db:getExpenses', params),
    createExpense: (data) => ipcRenderer.invoke('db:createExpense', data),

    // KPI
    getKpiSummary: () => ipcRenderer.invoke('db:getKpiSummary'),

    // Generic Query (for complex/custom queries)
    executeQuery: (sql, params) => ipcRenderer.invoke('db:executeQuery', { sql, params })
  }
})
