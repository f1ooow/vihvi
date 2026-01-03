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
    }
  }
}

// 导出数据库API
export const dbAPI = isElectron ? window.electronAPI.db : createBrowserHttpAdapter()

// 导出环境检测
export const isElectronEnv = isElectron
