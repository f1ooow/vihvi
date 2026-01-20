/**
 * 数据库API适配层
 * - Electron环境：使用IPC调用better-sqlite3
 * - 浏览器环境：通过HTTP调用FastAPI后端
 */

const isElectron = !!(window.electronAPI?.db)
const API_BASE = 'http://localhost:8000/api/v1'

// HTTP请求封装
async function httpGet(path, params = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.append(key, value)
    }
  })
  const url = `${API_BASE}${path}${query.toString() ? '?' + query.toString() : ''}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

async function httpPost(path, data) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

async function httpPut(path, data) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

async function httpDelete(path) {
  const res = await fetch(`${API_BASE}${path}`, { method: 'DELETE' })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

// 包装结果为统一格式
function wrapResult(data) {
  return { success: true, data }
}

function wrapError(err) {
  console.error('[DB API HTTP]', err)
  return { success: false, error: err.message }
}

// 浏览器模式：HTTP API适配器
function createBrowserHttpAdapter() {
  return {
    // Health check
    health: async () => {
      try {
        const data = await httpGet('/health')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // ============ Products ============
    getProducts: async (params = {}) => {
      try {
        const data = await httpGet('/products', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getProductById: async (id) => {
      try {
        const data = await httpGet(`/products/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getProductCategories: async () => {
      try {
        const data = await httpGet('/products/categories')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // ============ Suppliers ============
    getSuppliers: async (params = {}) => {
      try {
        const data = await httpGet('/suppliers', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSupplierById: async (id) => {
      try {
        const data = await httpGet(`/suppliers/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // ============ Customers ============
    getCustomers: async (params = {}) => {
      try {
        const data = await httpGet('/customers', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getCustomerById: async (id) => {
      try {
        const data = await httpGet(`/customers/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // ============ Sales ============
    getSalesOrders: async (params = {}) => {
      try {
        const data = await httpGet('/sales', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSalesItems: async (params = {}) => {
      try {
        const data = await httpGet('/sales/items', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSalesItemsSummary: async (params = {}) => {
      try {
        const data = await httpGet('/sales/items/summary', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSalesOrderStatistics: async (params = {}) => {
      try {
        const data = await httpGet('/sales/statistics', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSalesOrdersWithCustomer: async (params = {}) => {
      try {
        const data = await httpGet('/sales/with-customer', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSalesOrderById: async (id) => {
      try {
        const data = await httpGet(`/sales/orders/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSalesOrder: async (data) => {
      try {
        const result = await httpPost('/sales', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    createSalesOrderWithItems: async (data) => {
      try {
        const result = await httpPost('/sales/with-items', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSalesOrder: async ({ id, data }) => {
      try {
        const result = await httpPut(`/sales/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    deleteSalesOrder: async (id) => {
      try {
        const result = await httpDelete(`/sales/${id}`)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // ============ Purchases ============
    getPurchaseOrders: async (params = {}) => {
      try {
        const data = await httpGet('/purchases', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getPurchaseItems: async (params = {}) => {
      try {
        const data = await httpGet('/purchases/items', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getPurchaseItemsSummary: async (params = {}) => {
      try {
        const data = await httpGet('/purchases/items/summary', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getPurchaseOrderById: async (id) => {
      try {
        const data = await httpGet(`/purchases/orders/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getPurchaseOrderStatistics: async (params = {}) => {
      try {
        const data = await httpGet('/purchases/statistics', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getPurchaseOrdersWithSupplier: async (params = {}) => {
      try {
        const data = await httpGet('/purchases/with-supplier', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createPurchaseOrder: async (data) => {
      try {
        const result = await httpPost('/purchases', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    createPurchaseOrderWithItems: async (data) => {
      try {
        const result = await httpPost('/purchases/with-items', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updatePurchaseOrder: async ({ id, data }) => {
      try {
        const result = await httpPut(`/purchases/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    deletePurchaseOrder: async (id) => {
      try {
        const result = await httpDelete(`/purchases/${id}`)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    getPurchaseTotalAmount: async (params = {}) => {
      try {
        const data = await httpGet('/purchases/total-amount', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // ============ Inventory ============
    getInventory: async (params = {}) => {
      try {
        const data = await httpGet('/inventory/', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getInventorySummary: async () => {
      try {
        const data = await httpGet('/inventory/summary')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getInventoryWithProduct: async (params = {}) => {
      try {
        const data = await httpGet('/inventory/', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createInventory: async (data) => {
      try {
        const result = await httpPost('/inventory/', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateInventory: async ({ id, data }) => {
      try {
        const result = await httpPut(`/inventory/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    deleteInventory: async (id) => {
      try {
        const result = await httpDelete(`/inventory/${id}`)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // ============ Deliveries ============
    getDeliveries: async (params = {}) => {
      try {
        const data = await httpGet('/deliveries/', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getDeliveriesSummary: async (params = {}) => {
      try {
        const data = await httpGet('/deliveries/summary', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getDeliveriesWithDetails: async (params = {}) => {
      try {
        const data = await httpGet('/deliveries/', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createDelivery: async (data) => {
      try {
        const result = await httpPost('/deliveries/', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateDelivery: async ({ id, data }) => {
      try {
        const result = await httpPut(`/deliveries/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    deleteDelivery: async (id) => {
      try {
        const result = await httpDelete(`/deliveries/${id}`)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    getDeliveryExportData: async (params = {}) => {
      try {
        const data = await httpGet('/deliveries/export', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // ============ Expenses ============
    getExpenses: async (params = {}) => {
      try {
        const data = await httpGet('/expenses/', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getExpensesSummary: async (params = {}) => {
      try {
        const data = await httpGet('/expenses/summary', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getExpensesWithDetails: async (params = {}) => {
      try {
        const data = await httpGet('/expenses/', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createExpense: async (data) => {
      try {
        const result = await httpPost('/expenses/', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateExpense: async ({ id, data }) => {
      try {
        const result = await httpPut(`/expenses/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    deleteExpense: async (id) => {
      try {
        const result = await httpDelete(`/expenses/${id}`)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    getExpenseExportData: async (params = {}) => {
      try {
        const data = await httpGet('/expenses/export', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // ============ KPI ============
    getKpiSummary: async () => {
      try {
        const data = await httpGet('/kpi/summary')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getKpiDashboard: async (month) => {
      try {
        const data = await httpGet('/kpi/dashboard', { month })
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getKpiReport: async ({ startMonth, endMonth }) => {
      try {
        const data = await httpGet('/kpi/report', { start_month: startMonth, end_month: endMonth })
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // ============ Export Data ============
    getPurchaseExportData: async (params = {}) => {
      try {
        const data = await httpGet('/purchases/export', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getInventoryExportData: async (params = {}) => {
      try {
        const data = await httpGet('/inventory/export', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // ============ Generic Query ============
    executeQuery: async (sql, params) => {
      try {
        const data = await httpPost('/system/query', { sql, params })
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // ============ System Data Management ============
    getSystemStats: async () => {
      try {
        const data = await httpGet('/system/stats')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    exportSystemData: async () => {
      // 直接返回下载 URL，前端用 window.open 或 a.click 下载
      return { success: true, data: { url: `${API_BASE}/system/export` } }
    },

    downloadSystemTemplate: async () => {
      return { success: true, data: { url: `${API_BASE}/system/template` } }
    },

    validateImportFile: async (formData) => {
      try {
        const res = await fetch(`${API_BASE}/system/validate`, {
          method: 'POST',
          body: formData
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    importSystemData: async (formData) => {
      try {
        const res = await fetch(`${API_BASE}/system/import`, {
          method: 'POST',
          body: formData
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    resetDatabase: async () => {
      try {
        const data = await httpPost('/system/reset', {})
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // ============ Backup Management ============
    getBackupList: async () => {
      try {
        const data = await httpGet('/system/backups')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    createBackup: async () => {
      try {
        const data = await httpGet('/system/backup')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    restoreFromBackup: async (backupId) => {
      try {
        const data = await httpPost(`/system/restore/${backupId}`, {})
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    deleteBackup: async (backupId) => {
      try {
        const data = await httpDelete(`/system/backups/${backupId}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    downloadBackup: async (backupId) => {
      return { success: true, data: { url: `${API_BASE}/system/backups/${backupId}/download` } }
    },

    // ============================================================
    // 模拟数据 API - 供应商管理
    // ============================================================

    // 准入审核
    getSimAuditList: async (params = {}) => {
      try {
        const data = await httpGet('/sim/supplier/audit', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimAuditDetail: async (id) => {
      try {
        const data = await httpGet(`/sim/supplier/audit/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimAudit: async (data) => {
      try {
        const result = await httpPost('/sim/supplier/audit', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimAudit: async (id, data) => {
      try {
        const result = await httpPut(`/sim/supplier/audit/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    addSimAuditItem: async (auditId, data) => {
      try {
        const result = await httpPost(`/sim/supplier/audit/${auditId}/items`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimAuditItem: async (itemId, data) => {
      try {
        const result = await httpPut(`/sim/supplier/audit/items/${itemId}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // AVL名录
    getSimAvlList: async (params = {}) => {
      try {
        const data = await httpGet('/sim/supplier/avl', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimAvlDetail: async (id) => {
      try {
        const data = await httpGet(`/sim/supplier/avl/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimAvl: async (data) => {
      try {
        const result = await httpPost('/sim/supplier/avl', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimAvl: async (id, data) => {
      try {
        const result = await httpPut(`/sim/supplier/avl/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    deleteSimAvl: async (id) => {
      try {
        const result = await httpDelete(`/sim/supplier/avl/${id}`)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // RFI信息邀请
    getSimRfiList: async (params = {}) => {
      try {
        const data = await httpGet('/sim/supplier/rfi', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimRfiDetail: async (id) => {
      try {
        const data = await httpGet(`/sim/supplier/rfi/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimRfi: async (data) => {
      try {
        const result = await httpPost('/sim/supplier/rfi', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimRfi: async (id, data) => {
      try {
        const result = await httpPut(`/sim/supplier/rfi/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 评分评级
    getSimRatingList: async () => {
      try {
        const data = await httpGet('/sim/supplier/rating')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimRating: async (data) => {
      try {
        const result = await httpPost('/sim/supplier/rating', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimRating: async (id, data) => {
      try {
        const result = await httpPut(`/sim/supplier/rating/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 采购订单
    getSimPurchaseOrders: async (params = {}) => {
      try {
        const data = await httpGet('/sim/supplier/purchase-orders', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimPurchaseOrderDetail: async (id) => {
      try {
        const data = await httpGet(`/sim/supplier/purchase-orders/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimPurchaseOrder: async (data) => {
      try {
        const result = await httpPost('/sim/supplier/purchase-orders', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimPurchaseOrder: async (id, data) => {
      try {
        const result = await httpPut(`/sim/supplier/purchase-orders/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 电子合同
    getSimContracts: async (params = {}) => {
      try {
        const data = await httpGet('/sim/supplier/contracts', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimContractDetail: async (id) => {
      try {
        const data = await httpGet(`/sim/supplier/contracts/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimContract: async (data) => {
      try {
        const result = await httpPost('/sim/supplier/contracts', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimContract: async (id, data) => {
      try {
        const result = await httpPut(`/sim/supplier/contracts/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 订单跟踪
    getSimOrderTracking: async () => {
      try {
        const data = await httpGet('/sim/supplier/order-tracking')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimOrderTrackingDetail: async (id) => {
      try {
        const data = await httpGet(`/sim/supplier/order-tracking/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimOrderTracking: async (data) => {
      try {
        const result = await httpPost('/sim/supplier/order-tracking', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 三单匹配
    getSimThreeWayMatch: async (params = {}) => {
      try {
        const data = await httpGet('/sim/supplier/three-way-match', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimThreeWayMatchDetail: async (id) => {
      try {
        const data = await httpGet(`/sim/supplier/three-way-match/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimThreeWayMatch: async (data) => {
      try {
        const result = await httpPost('/sim/supplier/three-way-match', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimThreeWayMatch: async (id, data) => {
      try {
        const result = await httpPut(`/sim/supplier/three-way-match/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 绩效看板
    getSimPerformance: async () => {
      try {
        const data = await httpGet('/sim/supplier/performance')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimPerformanceDetail: async (id) => {
      try {
        const data = await httpGet(`/sim/supplier/performance/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimPerformance: async (data) => {
      try {
        const result = await httpPost('/sim/supplier/performance', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 配额调整
    getSimQuotaTasks: async () => {
      try {
        const data = await httpGet('/sim/supplier/quota-tasks')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimQuotaTaskDetail: async (id) => {
      try {
        const data = await httpGet(`/sim/supplier/quota-tasks/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimQuotaTask: async (data) => {
      try {
        const result = await httpPost('/sim/supplier/quota-tasks', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimQuotaProfile: async (taskId, profileId, data) => {
      try {
        const result = await httpPut(`/sim/supplier/quota-tasks/${taskId}/profiles/${profileId}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 履约异常
    getSimLiabilityOrders: async () => {
      try {
        const data = await httpGet('/sim/supplier/liability-orders')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimLiabilityOrderDetail: async (id) => {
      try {
        const data = await httpGet(`/sim/supplier/liability-orders/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimLiabilityOrder: async (data) => {
      try {
        const result = await httpPost('/sim/supplier/liability-orders', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimLiabilityOrder: async (id, data) => {
      try {
        const result = await httpPut(`/sim/supplier/liability-orders/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 商业索赔
    getSimClaims: async () => {
      try {
        const data = await httpGet('/sim/supplier/claims')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimClaimDetail: async (id) => {
      try {
        const data = await httpGet(`/sim/supplier/claims/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimClaim: async (data) => {
      try {
        const result = await httpPost('/sim/supplier/claims', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimClaim: async (id, data) => {
      try {
        const result = await httpPut(`/sim/supplier/claims/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // ============================================================
    // 模拟数据 API - 生产计划
    // ============================================================

    // 需求计划
    getSimPlans: async (params = {}) => {
      try {
        const data = await httpGet('/sim/production/plans', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimPlanDetail: async (id) => {
      try {
        const data = await httpGet(`/sim/production/plans/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimPlan: async (data) => {
      try {
        const result = await httpPost('/sim/production/plans', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimPlan: async (id, data) => {
      try {
        const result = await httpPut(`/sim/production/plans/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    deleteSimPlan: async (id) => {
      try {
        const result = await httpDelete(`/sim/production/plans/${id}`)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 工单
    getSimWorkOrders: async (params = {}) => {
      try {
        const data = await httpGet('/sim/production/work-orders', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimWorkOrderDetail: async (id) => {
      try {
        const data = await httpGet(`/sim/production/work-orders/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimWorkOrder: async (data) => {
      try {
        const result = await httpPost('/sim/production/work-orders', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimWorkOrder: async (id, data) => {
      try {
        const result = await httpPut(`/sim/production/work-orders/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    deleteSimWorkOrder: async (id) => {
      try {
        const result = await httpDelete(`/sim/production/work-orders/${id}`)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimWorkOrderProcess: async (processId, data) => {
      try {
        const result = await httpPut(`/sim/production/work-orders/processes/${processId}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 物料BOM
    getSimMaterials: async () => {
      try {
        const data = await httpGet('/sim/production/materials')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // 产品预测
    getSimForecast: async () => {
      try {
        const data = await httpGet('/sim/production/forecast')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // 产品选项
    getSimPlanProducts: async () => {
      try {
        const data = await httpGet('/sim/production/products')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // 市场预测数据
    getSimPlanForecast: async () => {
      try {
        const data = await httpGet('/sim/production/forecast')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // 区域分布
    getSimPlanDistribution: async () => {
      try {
        const data = await httpGet('/sim/production/distribution')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // 时段需求
    getSimPlanDemand: async () => {
      try {
        const data = await httpGet('/sim/production/demand')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // 物料BOM（带产品关联）
    getSimPlanBom: async () => {
      try {
        const data = await httpGet('/sim/production/bom')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // 库存参数
    getSimInventoryParams: async () => {
      try {
        const data = await httpGet('/sim/production/inventory-params')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // 物料组
    getSimMaterialGroups: async () => {
      try {
        const data = await httpGet('/sim/production/material-groups')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // 工作中心
    getSimWorkCenters: async () => {
      try {
        const data = await httpGet('/sim/production/work-centers')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // 工序定义
    getSimProcesses: async () => {
      try {
        const data = await httpGet('/sim/production/processes')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // 看板统计
    getSimDashboardStats: async () => {
      try {
        const data = await httpGet('/sim/production/dashboard/stats')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // 看板明细
    getSimDashboardDetail: async () => {
      try {
        const data = await httpGet('/sim/production/dashboard/detail')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // 看板监控
    getSimDashboardMonitor: async () => {
      try {
        const data = await httpGet('/sim/production/dashboard/monitor')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // 生产线状态
    getSimDashboardLineStatus: async () => {
      try {
        const data = await httpGet('/sim/production/dashboard/line-status')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // 原材料余量
    getSimDashboardMaterialStatus: async () => {
      try {
        const data = await httpGet('/sim/production/dashboard/material-status')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // 决策数据
    getSimDashboardDecision: async () => {
      try {
        const data = await httpGet('/sim/production/dashboard/decision')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // 物资参数
    getSimDashboardMaterial: async () => {
      try {
        const data = await httpGet('/sim/production/dashboard/material')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // 趋势数据
    getSimDashboardTrend: async () => {
      try {
        const data = await httpGet('/sim/production/dashboard/trend')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },

    // ============================================================
    // 模拟数据 API - 仓储管理
    // ============================================================

    // 产品目录
    getSimWarehouseProducts: async (params = {}) => {
      try {
        const data = await httpGet('/sim/warehouse/products', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimWarehouseProduct: async (data) => {
      try {
        const result = await httpPost('/sim/warehouse/products', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    batchCreateSimWarehouseProducts: async (data) => {
      try {
        const result = await httpPost('/sim/warehouse/products/batch', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 仓库列表
    getSimWarehouses: async () => {
      try {
        const data = await httpGet('/sim/warehouse/warehouses')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimWarehouse: async (data) => {
      try {
        const result = await httpPost('/sim/warehouse/warehouses', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    batchCreateSimWarehouses: async (data) => {
      try {
        const result = await httpPost('/sim/warehouse/warehouses/batch', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 入库单
    getSimInboundList: async (params = {}) => {
      try {
        const data = await httpGet('/sim/warehouse/inbound', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimInboundDetail: async (id) => {
      try {
        const data = await httpGet(`/sim/warehouse/inbound/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimInbound: async (data) => {
      try {
        const result = await httpPost('/sim/warehouse/inbound', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimInbound: async (id, data) => {
      try {
        const result = await httpPut(`/sim/warehouse/inbound/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    deleteSimInbound: async (id) => {
      try {
        const result = await httpDelete(`/sim/warehouse/inbound/${id}`)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 库存
    getSimStock: async (params = {}) => {
      try {
        const data = await httpGet('/sim/warehouse/stock', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimStock: async (data) => {
      try {
        const result = await httpPost('/sim/warehouse/stock', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimStock: async (id, data) => {
      try {
        const result = await httpPut(`/sim/warehouse/stock/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    deleteSimStock: async (id) => {
      try {
        const result = await httpDelete(`/sim/warehouse/stock/${id}`)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    batchCreateSimStock: async (data) => {
      try {
        const result = await httpPost('/sim/warehouse/stock/batch', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 调拨单
    getSimTransferList: async (params = {}) => {
      try {
        const data = await httpGet('/sim/warehouse/transfer', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimTransferDetail: async (id) => {
      try {
        const data = await httpGet(`/sim/warehouse/transfer/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimTransfer: async (data) => {
      try {
        const result = await httpPost('/sim/warehouse/transfer', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimTransfer: async (id, data) => {
      try {
        const result = await httpPut(`/sim/warehouse/transfer/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    deleteSimTransfer: async (id) => {
      try {
        const result = await httpDelete(`/sim/warehouse/transfer/${id}`)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 出库单
    getSimOutboundList: async (params = {}) => {
      try {
        const data = await httpGet('/sim/warehouse/outbound', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimOutboundDetail: async (id) => {
      try {
        const data = await httpGet(`/sim/warehouse/outbound/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimOutbound: async (data) => {
      try {
        const result = await httpPost('/sim/warehouse/outbound', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimOutbound: async (id, data) => {
      try {
        const result = await httpPut(`/sim/warehouse/outbound/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    deleteSimOutbound: async (id) => {
      try {
        const result = await httpDelete(`/sim/warehouse/outbound/${id}`)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 省市区
    getSimRegions: async () => {
      try {
        const data = await httpGet('/sim/warehouse/regions')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimCities: async (province) => {
      try {
        const data = await httpGet(`/sim/warehouse/regions/${province}/cities`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimDistricts: async (province, city) => {
      try {
        const data = await httpGet(`/sim/warehouse/regions/${province}/${city}/districts`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    batchCreateSimRegions: async (data) => {
      try {
        const result = await httpPost('/sim/warehouse/regions/batch', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 出入库类型
    getSimInboundOutboundTypes: async (direction) => {
      try {
        const params = direction ? { direction } : {}
        const data = await httpGet('/sim/warehouse/inbound-outbound-types', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    batchCreateSimInboundOutboundTypes: async (data) => {
      try {
        const result = await httpPost('/sim/warehouse/inbound-outbound-types/batch', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 部门
    getSimDepartments: async () => {
      try {
        const data = await httpGet('/sim/warehouse/departments')
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    batchCreateSimDepartments: async (data) => {
      try {
        const result = await httpPost('/sim/warehouse/departments/batch', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // ============================================================
    // 模拟数据 API - 配送管理
    // ============================================================

    // 配送订单
    getSimDeliveryOrders: async (params = {}) => {
      try {
        const data = await httpGet('/sim/delivery/orders', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimDeliveryOrderDetail: async (id) => {
      try {
        const data = await httpGet(`/sim/delivery/orders/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimDeliveryOrder: async (data) => {
      try {
        const result = await httpPost('/sim/delivery/orders', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimDeliveryOrder: async (id, data) => {
      try {
        const result = await httpPut(`/sim/delivery/orders/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    deleteSimDeliveryOrder: async (id) => {
      try {
        const result = await httpDelete(`/sim/delivery/orders/${id}`)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    batchCreateSimDeliveryOrders: async (data) => {
      try {
        const result = await httpPost('/sim/delivery/orders/batch', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 拣货任务
    getSimPickingTasks: async (params = {}) => {
      try {
        const data = await httpGet('/sim/delivery/picking', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimPickingTaskDetail: async (id) => {
      try {
        const data = await httpGet(`/sim/delivery/picking/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimPickingTask: async (data) => {
      try {
        const result = await httpPost('/sim/delivery/picking', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimPickingTask: async (id, data) => {
      try {
        const result = await httpPut(`/sim/delivery/picking/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    deleteSimPickingTask: async (id) => {
      try {
        const result = await httpDelete(`/sim/delivery/picking/${id}`)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    batchCreateSimPickingTasks: async (data) => {
      try {
        const result = await httpPost('/sim/delivery/picking/batch', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },

    // 配送调度
    getSimDispatchOrders: async (params = {}) => {
      try {
        const data = await httpGet('/sim/delivery/dispatch', params)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    getSimDispatchOrderDetail: async (id) => {
      try {
        const data = await httpGet(`/sim/delivery/dispatch/${id}`)
        return wrapResult(data)
      } catch (e) { return wrapError(e) }
    },
    createSimDispatchOrder: async (data) => {
      try {
        const result = await httpPost('/sim/delivery/dispatch', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimDispatchOrder: async (id, data) => {
      try {
        const result = await httpPut(`/sim/delivery/dispatch/${id}`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    deleteSimDispatchOrder: async (id) => {
      try {
        const result = await httpDelete(`/sim/delivery/dispatch/${id}`)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    batchCreateSimDispatchOrders: async (data) => {
      try {
        const result = await httpPost('/sim/delivery/dispatch/batch', data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    // 配送环节更新
    updateSimDispatchLoading: async (id, data) => {
      try {
        const result = await httpPut(`/sim/delivery/dispatch/${id}/loading`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimDispatchDelivering: async (id) => {
      try {
        const result = await httpPut(`/sim/delivery/dispatch/${id}/delivering`, {})
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimDispatchSigned: async (id, data) => {
      try {
        const result = await httpPut(`/sim/delivery/dispatch/${id}/signed`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    },
    updateSimDispatchException: async (id, data) => {
      try {
        const result = await httpPut(`/sim/delivery/dispatch/${id}/exception`, data)
        return wrapResult(result)
      } catch (e) { return wrapError(e) }
    }
  }
}

// 导出数据库API
// Electron 环境下 contextBridge 暴露的对象是冻结的且方法不可枚举
// 需要使用 Proxy 来包装，保持方法访问性同时允许添加别名
const baseApi = isElectron ? window.electronAPI.db : createBrowserHttpAdapter()

// 创建可扩展的 API 对象
// 使用 Proxy 代理原始对象，支持动态添加属性
const aliases = {}
const api = isElectron
  ? new Proxy(baseApi, {
      get(target, prop) {
        // 先检查别名
        if (prop in aliases) return aliases[prop]
        // 再从原始对象获取
        return target[prop]
      },
      set(target, prop, value) {
        aliases[prop] = value
        return true
      },
      has(target, prop) {
        return prop in aliases || prop in target
      }
    })
  : baseApi

// 添加方法别名，解决命名规范不一致问题
// 前端调用使用大写 AVL，后端定义使用 Avl
// 注意：Electron 环境下 preload.js 已经定义了这些别名，无需重复添加
if (baseApi.getSimAvlList && !baseApi.getSimAVLList) {
  api.getSimAVLList = baseApi.getSimAvlList
  api.getSimAVLDetail = baseApi.getSimAvlDetail
  api.createSimAVL = baseApi.createSimAvl
  api.updateSimAVL = baseApi.updateSimAvl
  api.deleteSimAVL = baseApi.deleteSimAvl
}

// 其他可能的别名
if (baseApi.getSimPerformance && !baseApi.getSimPerformanceData) {
  api.getSimPerformanceData = baseApi.getSimPerformance
}

// Electron 环境下，添加系统管理方法的适配
// 这些方法在 Electron 中位于 system 命名空间，需要桥接到 dbAPI
if (isElectron && window.electronAPI?.system) {
  const sys = window.electronAPI.system
  // 统计信息
  api.getSystemStats = async () => {
    const res = await sys.getStats()
    if (res.success) {
      // 转换格式：{ products: { count, label }, ... } -> { products: count, ... }
      // 以兼容浏览器 API 的返回结构
      const data = res.data
      const converted = {}
      for (const [key, val] of Object.entries(data)) {
        if (typeof val === 'object' && val !== null && 'count' in val) {
          converted[key] = val.count
        } else {
          converted[key] = val
        }
      }
      return { success: true, data: converted }
    }
    return res
  }
  // 备份管理
  api.getBackupList = async () => {
    const res = await sys.getBackups()
    if (res.success) {
      return { success: true, data: { backups: res.data || [] } }
    }
    return res
  }
  api.createBackup = async () => sys.createBackup()
  api.restoreFromBackup = async (id) => sys.restoreBackup(id)
  api.deleteBackup = async (id) => sys.deleteBackup(id)
  api.downloadBackup = async (id) => sys.downloadBackup(id)
  // 导出导入
  api.exportSystemData = async () => sys.export()
  api.importSystemData = async () => sys.import()
  api.validateImportFile = async () => sys.validate()
  // 重置
  api.resetDatabase = async () => sys.reset()
}

export const dbAPI = api

// 导出环境检测
export const isElectronEnv = isElectron

// 默认导出（兼容旧的导入方式）
export default dbAPI
