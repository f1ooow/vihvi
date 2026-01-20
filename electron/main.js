const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const path = require('path')
const fs = require('fs')
const xlsx = require('xlsx')

// 数据库模块
const db = require('./db')
const { TABLE_DEFS, getSheetToTableMap, getVisibleColumns, getLabelToKeyMap } = require('./excel-meta')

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

// ============ 数据管理 IPC Handlers ============

// 获取系统统计信息
ipcMain.handle('system:getStats', () => {
  try {
    return { success: true, data: db.getSystemStats() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 导出数据（带原生文件对话框）
ipcMain.handle('system:export', async () => {
  try {
    // 弹出保存对话框
    const timestamp = new Date().toISOString().slice(0, 10)
    const { filePath, canceled } = await dialog.showSaveDialog(mainWindow, {
      title: '导出数据',
      defaultPath: `数据导出_${timestamp}.xlsx`,
      filters: [
        { name: 'Excel文件', extensions: ['xlsx'] }
      ]
    })

    if (canceled || !filePath) {
      return { success: false, canceled: true }
    }

    // 从数据库导出所有表
    const data = db.exportAllTables()

    // 创建工作簿
    const workbook = xlsx.utils.book_new()

    // 遍历每个表，创建工作表
    for (const [tableName, rows] of Object.entries(data)) {
      if (!rows || rows.length === 0) continue

      const tableDef = TABLE_DEFS[tableName]
      if (!tableDef) {
        // 无元数据定义，直接导出
        const sheet = xlsx.utils.json_to_sheet(rows)
        xlsx.utils.book_append_sheet(workbook, sheet, tableName.slice(0, 31))
        continue
      }

      // 获取可见列定义
      const visibleCols = getVisibleColumns(tableName)
      if (visibleCols.length === 0) {
        const sheet = xlsx.utils.json_to_sheet(rows)
        xlsx.utils.book_append_sheet(workbook, sheet, tableDef.sheet.slice(0, 31))
        continue
      }

      // 构建带中文表头的数据
      const headers = visibleCols.map(c => c.label)
      const dataRows = rows.map(row =>
        visibleCols.map(c => row[c.key] !== undefined ? row[c.key] : '')
      )

      // 创建工作表
      const sheet = xlsx.utils.aoa_to_sheet([headers, ...dataRows])

      // 设置列宽（可选）
      sheet['!cols'] = visibleCols.map(() => ({ wch: 15 }))

      // 工作表名最多31字符
      const sheetName = tableDef.sheet.slice(0, 31)
      xlsx.utils.book_append_sheet(workbook, sheet, sheetName)
    }

    // 写入文件
    xlsx.writeFile(workbook, filePath)

    return { success: true, path: filePath }
  } catch (err) {
    console.error('[System Export] 导出失败:', err)
    return { success: false, error: err.message }
  }
})

// 导入数据（带原生文件对话框）
ipcMain.handle('system:import', async () => {
  console.log('[System Import] 开始导入流程...')
  try {
    // 弹出打开对话框
    console.log('[System Import] 准备打开文件选择对话框...')
    const { filePaths, canceled } = await dialog.showOpenDialog(mainWindow, {
      title: '导入数据',
      filters: [
        { name: 'Excel文件', extensions: ['xlsx'] }
      ],
      properties: ['openFile']
    })

    if (canceled || filePaths.length === 0) {
      return { success: false, canceled: true }
    }

    const filePath = filePaths[0]
    console.log('[System Import] 选择的文件路径:', filePath)
    console.log('[System Import] 文件是否存在:', fs.existsSync(filePath))

    // 读取 Excel 文件
    const workbook = xlsx.readFile(filePath)
    const sheetToTable = getSheetToTableMap()

    // 解析每个工作表
    const importData = {}
    const validation = { errors: [], warnings: [] }

    for (const sheetName of workbook.SheetNames) {
      const tableName = sheetToTable[sheetName]
      if (!tableName) {
        validation.warnings.push(`工作表 "${sheetName}" 未匹配到数据表，跳过`)
        continue
      }

      const sheet = workbook.Sheets[sheetName]
      const rows = xlsx.utils.sheet_to_json(sheet, { defval: '' })

      if (rows.length === 0) {
        validation.warnings.push(`工作表 "${sheetName}" 无数据，跳过`)
        continue
      }

      // 将中文列名转换为英文字段名
      const labelToKey = getLabelToKeyMap(tableName)
      const convertedRows = rows.map((row, idx) => {
        const newRow = {}
        for (const [label, value] of Object.entries(row)) {
          const key = labelToKey[label]
          if (key) {
            newRow[key] = value
          } else if (label && !label.startsWith('__')) {
            // 未知列，尝试直接使用
            newRow[label] = value
          }
        }
        return newRow
      })

      importData[tableName] = convertedRows
    }

    // 执行导入
    const result = db.importAllTables(importData)

    return {
      success: result.success,
      total: result.total,
      details: result.details,
      validation,
      error: result.error
    }
  } catch (err) {
    console.error('[System Import] 导入失败:', err)
    return { success: false, error: err.message }
  }
})

// 校验导入文件（预览，不实际导入）
ipcMain.handle('system:validate', async (event, filePath) => {
  try {
    if (!filePath || !fs.existsSync(filePath)) {
      return { success: false, error: '文件不存在' }
    }

    const workbook = xlsx.readFile(filePath)
    const sheetToTable = getSheetToTableMap()
    const preview = {}
    const validation = { errors: [], warnings: [] }

    for (const sheetName of workbook.SheetNames) {
      const tableName = sheetToTable[sheetName]
      if (!tableName) {
        validation.warnings.push(`工作表 "${sheetName}" 未匹配到数据表`)
        continue
      }

      const sheet = workbook.Sheets[sheetName]
      const rows = xlsx.utils.sheet_to_json(sheet, { defval: '' })

      preview[sheetName] = {
        tableName,
        rowCount: rows.length,
        columns: rows.length > 0 ? Object.keys(rows[0]) : []
      }
    }

    return { success: true, preview, validation }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 获取备份列表
ipcMain.handle('system:getBackups', () => {
  try {
    return { success: true, data: db.getBackupList() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 创建备份
ipcMain.handle('system:createBackup', (event, customName) => {
  try {
    return db.createBackup(customName)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 恢复备份
ipcMain.handle('system:restoreBackup', (event, backupId) => {
  try {
    return db.restoreBackup(backupId)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 删除备份
ipcMain.handle('system:deleteBackup', (event, backupId) => {
  try {
    return db.deleteBackup(backupId)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 下载备份（复制到用户选择的位置）
ipcMain.handle('system:downloadBackup', async (event, backupId) => {
  try {
    const backupDir = db.getBackupDir()
    const backupPath = path.join(backupDir, `${backupId}.db`)

    if (!fs.existsSync(backupPath)) {
      return { success: false, error: '备份文件不存在' }
    }

    // 弹出保存对话框
    const { filePath, canceled } = await dialog.showSaveDialog(mainWindow, {
      title: '下载备份',
      defaultPath: `${backupId}.db`,
      filters: [
        { name: 'SQLite数据库', extensions: ['db'] }
      ]
    })

    if (canceled || !filePath) {
      return { success: false, canceled: true }
    }

    // 复制文件
    fs.copyFileSync(backupPath, filePath)
    return { success: true, path: filePath }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 重置数据库
ipcMain.handle('system:reset', () => {
  try {
    return db.resetDatabase()
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// ============ 配送管理模块 Sim API IPC Handlers ============

// 配送订单
ipcMain.handle('db:getSimDeliveryOrders', (event, params) => {
  try {
    return { success: true, data: db.getSimDeliveryOrders(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimDeliveryOrderDetail', (event, id) => {
  try {
    return { success: true, data: db.getSimDeliveryOrderDetail(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimDeliveryOrder', (event, data) => {
  try {
    return db.createSimDeliveryOrder(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimDeliveryOrder', (event, { id, data }) => {
  try {
    return db.updateSimDeliveryOrder(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:deleteSimDeliveryOrder', (event, id) => {
  try {
    return db.deleteSimDeliveryOrder(id)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:batchCreateSimDeliveryOrders', (event, data) => {
  try {
    return db.batchCreateSimDeliveryOrders(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 仓库
ipcMain.handle('db:getSimWarehouses', () => {
  try {
    return { success: true, data: db.getSimWarehouses() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 拣货任务
ipcMain.handle('db:getSimPickingTasks', (event, params) => {
  try {
    return { success: true, data: db.getSimPickingTasks(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimPickingTaskDetail', (event, id) => {
  try {
    return { success: true, data: db.getSimPickingTaskDetail(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimPickingTask', (event, data) => {
  try {
    return db.createSimPickingTask(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimPickingTask', (event, { id, data }) => {
  try {
    return db.updateSimPickingTask(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:deleteSimPickingTask', (event, id) => {
  try {
    return db.deleteSimPickingTask(id)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:batchCreateSimPickingTasks', (event, data) => {
  try {
    return db.batchCreateSimPickingTasks(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 配送调度订单
ipcMain.handle('db:getSimDispatchOrders', (event, params) => {
  try {
    return { success: true, data: db.getSimDispatchOrders(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimDispatchOrderDetail', (event, id) => {
  try {
    return { success: true, data: db.getSimDispatchOrderDetail(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimDispatchOrder', (event, data) => {
  try {
    return db.createSimDispatchOrder(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimDispatchOrder', (event, { id, data }) => {
  try {
    return db.updateSimDispatchOrder(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:deleteSimDispatchOrder', (event, id) => {
  try {
    return db.deleteSimDispatchOrder(id)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:batchCreateSimDispatchOrders', (event, data) => {
  try {
    return db.batchCreateSimDispatchOrders(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimDispatchLoading', (event, { id, data }) => {
  try {
    return db.updateSimDispatchLoading(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimDispatchDelivering', (event, id) => {
  try {
    return db.updateSimDispatchDelivering(id)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimDispatchSigned', (event, { id, data }) => {
  try {
    return db.updateSimDispatchSigned(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimDispatchException', (event, { id, data }) => {
  try {
    return db.updateSimDispatchException(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// ============ 供应商管理模块 Sim API IPC Handlers ============

// 供应商准入审核
ipcMain.handle('db:getSimAuditList', (event, params) => {
  try {
    return { success: true, data: db.getSimAuditList(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimAuditDetail', (event, id) => {
  try {
    return { success: true, data: db.getSimAuditDetail(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimAudit', (event, data) => {
  try {
    return db.createSimAudit(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimAudit', (event, { id, data }) => {
  try {
    return db.updateSimAudit(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimAuditItem', (event, { itemId, data }) => {
  try {
    return db.updateSimAuditItem(itemId, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// AVL名录
ipcMain.handle('db:getSimAvlList', (event, params) => {
  try {
    return { success: true, data: db.getSimAvlList(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimAvlDetail', (event, id) => {
  try {
    return { success: true, data: db.getSimAvlDetail(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimAvl', (event, data) => {
  try {
    return db.createSimAvl(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimAvl', (event, { id, data }) => {
  try {
    return db.updateSimAvl(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:deleteSimAvl', (event, id) => {
  try {
    return db.deleteSimAvl(id)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// RFI信息邀请
ipcMain.handle('db:getSimRfiList', (event, params) => {
  try {
    return { success: true, data: db.getSimRfiList(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimRfiDetail', (event, id) => {
  try {
    return { success: true, data: db.getSimRfiDetail(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimRfi', (event, data) => {
  try {
    return db.createSimRfi(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimRfi', (event, { id, data }) => {
  try {
    return db.updateSimRfi(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 供应商评分
ipcMain.handle('db:getSimRatingList', () => {
  try {
    return { success: true, data: db.getSimRatingList() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimRating', (event, data) => {
  try {
    return db.createSimRating(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimRating', (event, { id, data }) => {
  try {
    return db.updateSimRating(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 采购订单
ipcMain.handle('db:getSimPurchaseOrders', (event, params) => {
  try {
    return { success: true, data: db.getSimPurchaseOrders(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimPurchaseOrderDetail', (event, id) => {
  try {
    return { success: true, data: db.getSimPurchaseOrderDetail(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimPurchaseOrder', (event, data) => {
  try {
    return db.createSimPurchaseOrder(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimPurchaseOrder', (event, { id, data }) => {
  try {
    return db.updateSimPurchaseOrder(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 电子合同
ipcMain.handle('db:getSimContracts', (event, params) => {
  try {
    return { success: true, data: db.getSimContracts(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimContractDetail', (event, id) => {
  try {
    return { success: true, data: db.getSimContractDetail(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimContract', (event, data) => {
  try {
    return db.createSimContract(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimContract', (event, { id, data }) => {
  try {
    return db.updateSimContract(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 订单跟踪
ipcMain.handle('db:getSimOrderTracking', () => {
  try {
    return { success: true, data: db.getSimOrderTracking() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimOrderTrackingDetail', (event, id) => {
  try {
    return { success: true, data: db.getSimOrderTrackingDetail(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimOrderTracking', (event, data) => {
  try {
    return db.createSimOrderTracking(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 三单匹配
ipcMain.handle('db:getSimThreeWayMatch', (event, params) => {
  try {
    return { success: true, data: db.getSimThreeWayMatch(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimThreeWayMatchDetail', (event, id) => {
  try {
    return { success: true, data: db.getSimThreeWayMatchDetail(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimThreeWayMatch', (event, data) => {
  try {
    return db.createSimThreeWayMatch(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimThreeWayMatch', (event, { id, data }) => {
  try {
    return db.updateSimThreeWayMatch(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 供应商绩效
ipcMain.handle('db:getSimPerformance', () => {
  try {
    return { success: true, data: db.getSimPerformance() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimPerformanceDetail', (event, id) => {
  try {
    return { success: true, data: db.getSimPerformanceDetail(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimPerformance', (event, data) => {
  try {
    return db.createSimPerformance(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 配额任务
ipcMain.handle('db:getSimQuotaTasks', () => {
  try {
    return { success: true, data: db.getSimQuotaTasks() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimQuotaTaskDetail', (event, id) => {
  try {
    return { success: true, data: db.getSimQuotaTaskDetail(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimQuotaTask', (event, data) => {
  try {
    return db.createSimQuotaTask(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimQuotaProfile', (event, { taskId, profileId, data }) => {
  try {
    return db.updateSimQuotaProfile(taskId, profileId, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 履约异常
ipcMain.handle('db:getSimLiabilityOrders', () => {
  try {
    return { success: true, data: db.getSimLiabilityOrders() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimLiabilityOrderDetail', (event, id) => {
  try {
    return { success: true, data: db.getSimLiabilityOrderDetail(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimLiabilityOrder', (event, data) => {
  try {
    return db.createSimLiabilityOrder(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimLiabilityOrder', (event, { id, data }) => {
  try {
    return db.updateSimLiabilityOrder(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 商业索赔
ipcMain.handle('db:getSimClaims', () => {
  try {
    return { success: true, data: db.getSimClaims() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimClaimDetail', (event, id) => {
  try {
    return { success: true, data: db.getSimClaimDetail(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimClaim', (event, data) => {
  try {
    return db.createSimClaim(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimClaim', (event, { id, data }) => {
  try {
    return db.updateSimClaim(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// ============ 生产计划模块 Sim API IPC Handlers ============

// 生产计划
ipcMain.handle('db:getSimPlans', (event, params) => {
  try {
    return { success: true, data: db.getSimPlans(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimPlanDetail', (event, id) => {
  try {
    return { success: true, data: db.getSimPlanDetail(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimPlan', (event, data) => {
  try {
    return db.createSimPlan(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimPlan', (event, { id, data }) => {
  try {
    return db.updateSimPlan(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:deleteSimPlan', (event, id) => {
  try {
    return db.deleteSimPlan(id)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 工单
ipcMain.handle('db:getSimWorkOrders', (event, params) => {
  try {
    return { success: true, data: db.getSimWorkOrders(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimWorkOrderDetail', (event, id) => {
  try {
    return { success: true, data: db.getSimWorkOrderDetail(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimWorkOrder', (event, data) => {
  try {
    return db.createSimWorkOrder(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimWorkOrder', (event, { id, data }) => {
  try {
    return db.updateSimWorkOrder(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:deleteSimWorkOrder', (event, id) => {
  try {
    return db.deleteSimWorkOrder(id)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimWorkOrderProcess', (event, { processId, data }) => {
  try {
    return db.updateSimWorkOrderProcess(processId, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 基础数据
ipcMain.handle('db:getSimMaterials', () => {
  try {
    return { success: true, data: db.getSimMaterials() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimForecast', () => {
  try {
    return { success: true, data: db.getSimForecast() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimPlanProducts', () => {
  try {
    return { success: true, data: db.getSimPlanProducts() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimPlanForecast', () => {
  try {
    return { success: true, data: db.getSimPlanForecast() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimPlanDistribution', () => {
  try {
    return { success: true, data: db.getSimPlanDistribution() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimPlanDemand', () => {
  try {
    return { success: true, data: db.getSimPlanDemand() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimPlanBom', () => {
  try {
    return { success: true, data: db.getSimPlanBom() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimInventoryParams', () => {
  try {
    return { success: true, data: db.getSimInventoryParams() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimMaterialGroups', () => {
  try {
    return { success: true, data: db.getSimMaterialGroups() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimWorkCenters', () => {
  try {
    return { success: true, data: db.getSimWorkCenters() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimProcesses', () => {
  try {
    return { success: true, data: db.getSimProcesses() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 看板数据
ipcMain.handle('db:getSimDashboardStats', () => {
  try {
    return { success: true, data: db.getSimDashboardStats() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimDashboardDetail', () => {
  try {
    return { success: true, data: db.getSimDashboardDetail() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimDashboardMonitor', () => {
  try {
    return { success: true, data: db.getSimDashboardMonitor() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimDashboardLineStatus', () => {
  try {
    return { success: true, data: db.getSimDashboardLineStatus() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimDashboardMaterialStatus', () => {
  try {
    return { success: true, data: db.getSimDashboardMaterialStatus() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimDashboardDecision', () => {
  try {
    return { success: true, data: db.getSimDashboardDecision() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimDashboardMaterial', () => {
  try {
    return { success: true, data: db.getSimDashboardMaterial() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimDashboardTrend', () => {
  try {
    return { success: true, data: db.getSimDashboardTrend() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// ============ 仓储管理模块 Sim API IPC Handlers ============

// 产品目录
ipcMain.handle('db:getSimWarehouseProducts', (event, params) => {
  try {
    return { success: true, data: db.getSimWarehouseProducts(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimWarehouseProduct', (event, data) => {
  try {
    return db.createSimWarehouseProduct(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:batchCreateSimWarehouseProducts', (event, data) => {
  try {
    return db.batchCreateSimWarehouseProducts(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 仓库列表
ipcMain.handle('db:getSimWarehousesList', () => {
  try {
    return { success: true, data: db.getSimWarehousesList() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimWarehouse', (event, data) => {
  try {
    return db.createSimWarehouse(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:batchCreateSimWarehouses', (event, data) => {
  try {
    return db.batchCreateSimWarehouses(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 入库单
ipcMain.handle('db:getSimInboundList', (event, params) => {
  try {
    return { success: true, data: db.getSimInboundList(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimInboundDetail', (event, id) => {
  try {
    return { success: true, data: db.getSimInboundDetail(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimInbound', (event, data) => {
  try {
    return db.createSimInbound(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimInbound', (event, { id, data }) => {
  try {
    return db.updateSimInbound(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:deleteSimInbound', (event, id) => {
  try {
    return db.deleteSimInbound(id)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 库存
ipcMain.handle('db:getSimStock', (event, params) => {
  try {
    return { success: true, data: db.getSimStock(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimStock', (event, data) => {
  try {
    return db.createSimStock(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimStock', (event, { id, data }) => {
  try {
    return db.updateSimStock(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:deleteSimStock', (event, id) => {
  try {
    return db.deleteSimStock(id)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:batchCreateSimStock', (event, data) => {
  try {
    return db.batchCreateSimStock(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 调拨单
ipcMain.handle('db:getSimTransferList', (event, params) => {
  try {
    return { success: true, data: db.getSimTransferList(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimTransferDetail', (event, id) => {
  try {
    return { success: true, data: db.getSimTransferDetail(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimTransfer', (event, data) => {
  try {
    return db.createSimTransfer(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimTransfer', (event, { id, data }) => {
  try {
    return db.updateSimTransfer(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:deleteSimTransfer', (event, id) => {
  try {
    return db.deleteSimTransfer(id)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 出库单
ipcMain.handle('db:getSimOutboundList', (event, params) => {
  try {
    return { success: true, data: db.getSimOutboundList(params || {}) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimOutboundDetail', (event, id) => {
  try {
    return { success: true, data: db.getSimOutboundDetail(id) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:createSimOutbound', (event, data) => {
  try {
    return db.createSimOutbound(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:updateSimOutbound', (event, { id, data }) => {
  try {
    return db.updateSimOutbound(id, data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:deleteSimOutbound', (event, id) => {
  try {
    return db.deleteSimOutbound(id)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 省市区
ipcMain.handle('db:getSimRegions', () => {
  try {
    return { success: true, data: db.getSimRegions() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimCities', (event, province) => {
  try {
    return { success: true, data: db.getSimCities(province) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:getSimDistricts', (event, { province, city }) => {
  try {
    return { success: true, data: db.getSimDistricts(province, city) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:batchCreateSimRegions', (event, data) => {
  try {
    return db.batchCreateSimRegions(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 出入库类型
ipcMain.handle('db:getSimInboundOutboundTypes', (event, direction) => {
  try {
    return { success: true, data: db.getSimInboundOutboundTypes(direction) }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:batchCreateSimInboundOutboundTypes', (event, data) => {
  try {
    return db.batchCreateSimInboundOutboundTypes(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})

// 部门
ipcMain.handle('db:getSimDepartments', () => {
  try {
    return { success: true, data: db.getSimDepartments() }
  } catch (err) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('db:batchCreateSimDepartments', (event, data) => {
  try {
    return db.batchCreateSimDepartments(data)
  } catch (err) {
    return { success: false, error: err.message }
  }
})
