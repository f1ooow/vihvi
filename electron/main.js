const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const path = require('path')
const fs = require('fs')

// 数据库模块
const db = require('./db')

let mainWindow

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: app.isPackaged ? false : true
    },
    title: '智慧物流与供应链仿真系统',
    icon: path.join(__dirname, '../public/icon.png')
  })

  if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    const indexPath = path.join(__dirname, '..', 'dist', 'index.html')
    console.log('Loading index.html from:', indexPath)
    mainWindow.loadFile(indexPath)
  }

  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error('Page load failed:', errorCode, errorDescription)
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

app.whenReady().then(async () => {
  // 初始化数据库
  try {
    db.initDb()
    console.log('[Main] Database initialized')
  } catch (err) {
    console.error('[Main] Failed to initialize database:', err)
    dialog.showErrorBox('数据库初始化失败', err.message)
  }

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  db.closeDb()
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('before-quit', () => {
  db.closeDb()
})

// ============ 数据库 API IPC Handlers ============

// Products
ipcMain.handle('db:getProducts', (event, params) => {
  try {
    return { success: true, data: db.getProducts(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getProductById', (event, id) => {
  try {
    return { success: true, data: db.getProductById(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getProductCategories', () => {
  try {
    return { success: true, data: db.getProductCategories() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// Suppliers
ipcMain.handle('db:getSuppliers', (event, params) => {
  try {
    return { success: true, data: db.getSuppliers(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSupplierById', (event, id) => {
  try {
    return { success: true, data: db.getSupplierById(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// Customers
ipcMain.handle('db:getCustomers', (event, params) => {
  try {
    return { success: true, data: db.getCustomers(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getCustomerById', (event, id) => {
  try {
    return { success: true, data: db.getCustomerById(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// Sales Orders
ipcMain.handle('db:getSalesOrders', (event, params) => {
  try {
    return { success: true, data: db.getSalesOrders(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSalesOrder', (event, data) => {
  try {
    return { success: true, data: db.createSalesOrder(data) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// Sales (数据中心)
ipcMain.handle('db:getSalesItems', (event, params) => {
  try {
    return { success: true, data: db.getSalesItems(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSalesItemsSummary', (event, params) => {
  try {
    return { success: true, data: db.getSalesItemsSummary(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSalesOrderStatistics', (event, params) => {
  try {
    return { success: true, data: db.getSalesOrderStatistics(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSalesOrdersWithCustomer', (event, params) => {
  try {
    return { success: true, data: db.getSalesOrdersWithCustomer(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSalesOrderById', (event, id) => {
  try {
    return { success: true, data: db.getSalesOrderById(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSalesOrderWithItems', (event, data) => {
  try {
    return { success: true, data: db.createSalesOrderWithItems(data) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSalesOrder', (event, { id, data }) => {
  try {
    return { success: true, data: db.updateSalesOrder(id, data) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:deleteSalesOrder', (event, id) => {
  try {
    return { success: true, data: db.deleteSalesOrder(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// Purchase Orders
ipcMain.handle('db:getPurchaseOrders', (event, params) => {
  try {
    return { success: true, data: db.getPurchaseOrders(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createPurchaseOrder', (event, data) => {
  try {
    return { success: true, data: db.createPurchaseOrder(data) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// Purchase (数据中心)
ipcMain.handle('db:getPurchaseItems', (event, params) => {
  try {
    return { success: true, data: db.getPurchaseItems(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getPurchaseItemsSummary', (event, params) => {
  try {
    return { success: true, data: db.getPurchaseItemsSummary(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getPurchaseOrderById', (event, id) => {
  try {
    return { success: true, data: db.getPurchaseOrderById(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getPurchaseOrderStatistics', (event, params) => {
  try {
    return { success: true, data: db.getPurchaseOrderStatistics(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getPurchaseOrdersWithSupplier', (event, params) => {
  try {
    return { success: true, data: db.getPurchaseOrdersWithSupplier(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createPurchaseOrderWithItems', (event, data) => {
  try {
    return { success: true, data: db.createPurchaseOrderWithItems(data) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updatePurchaseOrder', (event, { id, data }) => {
  try {
    return { success: true, data: db.updatePurchaseOrder(id, data) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:deletePurchaseOrder', (event, id) => {
  try {
    return { success: true, data: db.deletePurchaseOrder(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// Inventory
ipcMain.handle('db:getInventory', (event, params) => {
  try {
    return { success: true, data: db.getInventory(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getInventorySummary', (event) => {
  try {
    return { success: true, data: db.getInventorySummary() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getInventoryWithProduct', (event, params) => {
  try {
    return { success: true, data: db.getInventoryWithProduct(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createInventory', (event, data) => {
  try {
    return { success: true, data: db.createInventory(data) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateInventory', (event, { id, data }) => {
  try {
    return { success: true, data: db.updateInventory(id, data) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:deleteInventory', (event, id) => {
  try {
    return { success: true, data: db.deleteInventory(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// Deliveries
ipcMain.handle('db:getDeliveries', (event, params) => {
  try {
    return { success: true, data: db.getDeliveries(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getDeliveriesSummary', (event, params) => {
  try {
    return { success: true, data: db.getDeliveriesSummary(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getDeliveriesWithDetails', (event, params) => {
  try {
    return { success: true, data: db.getDeliveriesWithDetails(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createDelivery', (event, data) => {
  try {
    return { success: true, data: db.createDelivery(data) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateDelivery', (event, { id, data }) => {
  try {
    return { success: true, data: db.updateDelivery(id, data) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:deleteDelivery', (event, id) => {
  try {
    return { success: true, data: db.deleteDelivery(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// Expenses
ipcMain.handle('db:getExpenses', (event, params) => {
  try {
    return { success: true, data: db.getExpenses(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createExpense', (event, data) => {
  try {
    return { success: true, data: db.createExpense(data) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getExpensesSummary', (event, params) => {
  try {
    return { success: true, data: db.getExpensesSummary(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getExpensesWithDetails', (event, params) => {
  try {
    return { success: true, data: db.getExpensesWithDetails(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateExpense', (event, { id, data }) => {
  try {
    return { success: true, data: db.updateExpense(id, data) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:deleteExpense', (event, id) => {
  try {
    return { success: true, data: db.deleteExpense(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// KPI
ipcMain.handle('db:getKpiSummary', () => {
  try {
    return { success: true, data: db.getKpiSummary() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getKpiDashboard', (event, month) => {
  try {
    return { success: true, data: db.getKpiDashboard(month) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getKpiReport', (event, { startMonth, endMonth }) => {
  try {
    return { success: true, data: db.getKpiReport(startMonth, endMonth) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 绩效分析导出 (项目七专用)
ipcMain.handle('db:getDeliveryExportData', (event, params) => {
  try {
    return { success: true, data: db.getDeliveryExportData(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getPurchaseExportData', (event, params) => {
  try {
    return { success: true, data: db.getPurchaseExportData(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getInventoryExportData', (event, params) => {
  try {
    return { success: true, data: db.getInventoryExportData(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getExpenseExportData', (event, params) => {
  try {
    return { success: true, data: db.getExpenseExportData(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getPurchaseTotalAmount', (event, params) => {
  try {
    return { success: true, data: db.getPurchaseTotalAmount(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// Generic Query (for complex queries)
ipcMain.handle('db:executeQuery', (event, { sql, params }) => {
  try {
    return { success: true, data: db.executeQuery(sql, params || []) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// Health Check
ipcMain.handle('db:health', () => {
  try {
    db.getDb() // 尝试获取数据库连接
    return { success: true, status: 'ok' }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// ============ 文件对话框 IPC Handlers ============

ipcMain.handle('save-file-dialog', async (event, options) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    title: options.title || '保存文件',
    defaultPath: options.defaultPath || 'export.xlsx',
    filters: options.filters || [
      { name: 'Excel文件', extensions: ['xlsx'] },
      { name: '所有文件', extensions: ['*'] }
    ]
  })
  return result
})

ipcMain.handle('open-file-dialog', async (event, options) => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: options.title || '选择文件',
    filters: options.filters || [
      { name: 'Excel文件', extensions: ['xlsx'] },
      { name: '所有文件', extensions: ['*'] }
    ],
    properties: ['openFile']
  })
  return result
})
