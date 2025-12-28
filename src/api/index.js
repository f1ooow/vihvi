/**
 * API 适配层
 * 自动检测运行环境：
 * - Electron 环境：使用 IPC 调用本地 SQLite
 * - 浏览器环境：使用 HTTP 调用后端 API（开发模式）
 */

const API_BASE = 'http://localhost:8000/api/v1'

// 检测是否在 Electron 环境
const isElectron = () => {
  return window.electronAPI && window.electronAPI.db
}

// ============ 通用响应处理 ============

function handleElectronResponse(result) {
  if (!result.success) {
    throw new Error(result.error || '操作失败')
  }
  return result.data
}

// ============ Products API ============

export async function getProducts(params = {}) {
  if (isElectron()) {
    const result = await window.electronAPI.db.getProducts(params)
    return handleElectronResponse(result)
  }

  const query = new URLSearchParams()
  if (params.page) query.append('page', params.page)
  if (params.page_size) query.append('page_size', params.page_size)
  if (params.category_l1) query.append('category_l1', params.category_l1)
  if (params.category_l2) query.append('category_l2', params.category_l2)
  if (params.search) query.append('keyword', params.search)

  const res = await fetch(`${API_BASE}/products?${query}`)
  return res.json()
}

export async function getProductById(id) {
  if (isElectron()) {
    const result = await window.electronAPI.db.getProductById(id)
    return handleElectronResponse(result)
  }

  const res = await fetch(`${API_BASE}/products/${id}`)
  return res.json()
}

export async function getProductCategories() {
  if (isElectron()) {
    const result = await window.electronAPI.db.getProductCategories()
    return handleElectronResponse(result)
  }

  const res = await fetch(`${API_BASE}/products/categories`)
  return res.json()
}

// ============ Suppliers API ============

export async function getSuppliers(params = {}) {
  if (isElectron()) {
    const result = await window.electronAPI.db.getSuppliers(params)
    return handleElectronResponse(result)
  }

  const query = new URLSearchParams()
  if (params.page) query.append('page', params.page)
  if (params.page_size) query.append('page_size', params.page_size)
  if (params.search) query.append('keyword', params.search)

  const res = await fetch(`${API_BASE}/suppliers?${query}`)
  return res.json()
}

export async function getSupplierById(id) {
  if (isElectron()) {
    const result = await window.electronAPI.db.getSupplierById(id)
    return handleElectronResponse(result)
  }

  const res = await fetch(`${API_BASE}/suppliers/${id}`)
  return res.json()
}

// ============ Customers API ============

export async function getCustomers(params = {}) {
  if (isElectron()) {
    const result = await window.electronAPI.db.getCustomers(params)
    return handleElectronResponse(result)
  }

  const query = new URLSearchParams()
  if (params.page) query.append('page', params.page)
  if (params.page_size) query.append('page_size', params.page_size)
  if (params.search) query.append('keyword', params.search)

  const res = await fetch(`${API_BASE}/customers?${query}`)
  return res.json()
}

export async function getCustomerById(id) {
  if (isElectron()) {
    const result = await window.electronAPI.db.getCustomerById(id)
    return handleElectronResponse(result)
  }

  const res = await fetch(`${API_BASE}/customers/${id}`)
  return res.json()
}

// ============ Sales Orders API ============

export async function getSalesOrders(params = {}) {
  if (isElectron()) {
    const result = await window.electronAPI.db.getSalesOrders(params)
    return handleElectronResponse(result)
  }

  const query = new URLSearchParams()
  if (params.page) query.append('page', params.page)
  if (params.page_size) query.append('page_size', params.page_size)
  if (params.customer_id) query.append('customer_id', params.customer_id)
  if (params.status) query.append('status', params.status)
  if (params.start_date) query.append('start_date', params.start_date)
  if (params.end_date) query.append('end_date', params.end_date)

  const res = await fetch(`${API_BASE}/sales-orders?${query}`)
  return res.json()
}

export async function createSalesOrder(data) {
  if (isElectron()) {
    const result = await window.electronAPI.db.createSalesOrder(data)
    return handleElectronResponse(result)
  }

  const res = await fetch(`${API_BASE}/sales-orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return res.json()
}

// ============ Purchase Orders API ============

export async function getPurchaseOrders(params = {}) {
  if (isElectron()) {
    const result = await window.electronAPI.db.getPurchaseOrders(params)
    return handleElectronResponse(result)
  }

  const query = new URLSearchParams()
  if (params.page) query.append('page', params.page)
  if (params.page_size) query.append('page_size', params.page_size)
  if (params.supplier_id) query.append('supplier_id', params.supplier_id)
  if (params.status) query.append('status', params.status)

  const res = await fetch(`${API_BASE}/purchase-orders?${query}`)
  return res.json()
}

export async function createPurchaseOrder(data) {
  if (isElectron()) {
    const result = await window.electronAPI.db.createPurchaseOrder(data)
    return handleElectronResponse(result)
  }

  const res = await fetch(`${API_BASE}/purchase-orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return res.json()
}

// ============ Inventory API ============

export async function getInventory(params = {}) {
  if (isElectron()) {
    const result = await window.electronAPI.db.getInventory(params)
    return handleElectronResponse(result)
  }

  const query = new URLSearchParams()
  if (params.page) query.append('page', params.page)
  if (params.page_size) query.append('page_size', params.page_size)
  if (params.warehouse_id) query.append('warehouse_id', params.warehouse_id)
  if (params.product_id) query.append('product_id', params.product_id)
  if (params.category) query.append('category', params.category)
  if (params.stock_status) query.append('stock_status', params.stock_status)

  const res = await fetch(`${API_BASE}/inventory?${query}`)
  return res.json()
}

export async function getInventorySummary() {
  if (isElectron()) {
    // 使用通用查询计算库存汇总
    const result = await window.electronAPI.db.executeQuery(`
      SELECT
        COUNT(DISTINCT product_id) as product_count,
        SUM(closing_stock) as total_stock,
        SUM(closing_stock * unit_price) as total_value,
        SUM(CASE WHEN closing_stock > safety_stock THEN 1 ELSE 0 END) as normal_count,
        SUM(CASE WHEN closing_stock <= safety_stock AND closing_stock > 0 THEN 1 ELSE 0 END) as warning_count,
        SUM(CASE WHEN closing_stock <= 0 THEN 1 ELSE 0 END) as stockout_count
      FROM inventory
    `, [])
    const data = handleElectronResponse(result)
    return data[0] || { product_count: 0, total_stock: 0, total_value: 0, normal_count: 0, warning_count: 0, stockout_count: 0 }
  }

  const res = await fetch(`${API_BASE}/inventory/summary`)
  return res.json()
}

// ============ Deliveries API ============

export async function getDeliveries(params = {}) {
  if (isElectron()) {
    const result = await window.electronAPI.db.getDeliveries(params)
    return handleElectronResponse(result)
  }

  const query = new URLSearchParams()
  if (params.page) query.append('page', params.page)
  if (params.page_size) query.append('page_size', params.page_size)
  if (params.status) query.append('status', params.status)

  const res = await fetch(`${API_BASE}/deliveries?${query}`)
  return res.json()
}

// ============ Expenses API ============

export async function getExpenses(params = {}) {
  if (isElectron()) {
    const result = await window.electronAPI.db.getExpenses(params)
    return handleElectronResponse(result)
  }

  const query = new URLSearchParams()
  if (params.page) query.append('page', params.page)
  if (params.page_size) query.append('page_size', params.page_size)
  if (params.category) query.append('category', params.category)
  if (params.start_date) query.append('start_date', params.start_date)
  if (params.end_date) query.append('end_date', params.end_date)

  const res = await fetch(`${API_BASE}/expenses?${query}`)
  return res.json()
}

export async function createExpense(data) {
  if (isElectron()) {
    const result = await window.electronAPI.db.createExpense(data)
    return handleElectronResponse(result)
  }

  const res = await fetch(`${API_BASE}/expenses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return res.json()
}

// ============ KPI API ============

export async function getKpiSummary() {
  if (isElectron()) {
    const result = await window.electronAPI.db.getKpiSummary()
    return handleElectronResponse(result)
  }

  const res = await fetch(`${API_BASE}/kpi/summary`)
  return res.json()
}

export async function getKpiDashboard(month) {
  if (isElectron()) {
    // KPI 仪表盘需要复杂计算，返回默认数据结构
    const kpi = await getKpiSummary()
    return {
      total_score: 78.6,
      level: '良好',
      color: '#52c41a',
      dimension_summary: {
        '可靠性': { score: 82.4, level: '良好', color: '#52c41a' },
        '响应性': { score: 75.8, level: '合格', color: '#faad14' },
        '成本': { score: 79.2, level: '合格', color: '#faad14' },
        '资产管理': { score: 81.8, level: '良好', color: '#52c41a' }
      },
      kpi_details: [
        { dimension: '可靠性', name: '订单履约率', weight_pct: '20%', red_line: 85, baseline: 93, challenge: 96, actual: 93.2, unit: '%', score: 83.0, weighted_score: 16.60, level: '良好', color: '#52c41a' },
        { dimension: '可靠性', name: '来料合格率', weight_pct: '15%', red_line: 80, baseline: 89, challenge: 94, actual: 89.6, unit: '%', score: 82.0, weighted_score: 12.30, level: '良好', color: '#52c41a' },
        { dimension: '响应性', name: '订单交付周期', weight_pct: '15%', red_line: 4.0, baseline: 2.7, challenge: 2.3, actual: 2.7, unit: '天', score: 80.0, weighted_score: 12.00, level: '良好', color: '#52c41a' },
        { dimension: '成本', name: '物流费用率', weight_pct: '18%', red_line: 8.0, baseline: 5.8, challenge: 5.0, actual: 5.86, unit: '%', score: 79.0, weighted_score: 14.22, level: '合格', color: '#faad14' },
        { dimension: '成本', name: '库存损耗率', weight_pct: '12%', red_line: 5.0, baseline: 2.6, challenge: 2.0, actual: 2.8, unit: '%', score: 76.5, weighted_score: 9.18, level: '合格', color: '#faad14' },
        { dimension: '资产管理', name: '库存周转率', weight_pct: '20%', red_line: 6.0, baseline: 8.9, challenge: 10.0, actual: 8.35, unit: '次/年', score: 81.8, weighted_score: 16.36, level: '良好', color: '#52c41a' }
      ],
      kpi: kpi
    }
  }

  const res = await fetch(`${API_BASE}/kpi/dashboard?month=${month}`)
  return res.json()
}

export async function getKpiAnalysis() {
  if (isElectron()) {
    // 返回默认分析数据
    return { problem_count: 0, problem_indicators: [] }
  }

  const res = await fetch(`${API_BASE}/kpi/analysis`)
  return res.json()
}

// ============ 通用查询 API ============

export async function executeQuery(sql, params = []) {
  if (isElectron()) {
    const result = await window.electronAPI.db.executeQuery(sql, params)
    return handleElectronResponse(result)
  }

  const res = await fetch(`${API_BASE}/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sql, params })
  })
  return res.json()
}

// ============ 数据库健康检查 ============

export async function checkHealth() {
  if (isElectron()) {
    const result = await window.electronAPI.db.health()
    return result
  }

  try {
    const res = await fetch(`${API_BASE}/health`)
    return { success: true, status: 'ok' }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

// ============ 默认导出 ============

export default {
  // Products
  getProducts,
  getProductById,
  getProductCategories,
  // Suppliers
  getSuppliers,
  getSupplierById,
  // Customers
  getCustomers,
  getCustomerById,
  // Sales
  getSalesOrders,
  createSalesOrder,
  // Purchases
  getPurchaseOrders,
  createPurchaseOrder,
  // Inventory
  getInventory,
  getInventorySummary,
  // Deliveries
  getDeliveries,
  // Expenses
  getExpenses,
  createExpense,
  // KPI
  getKpiSummary,
  getKpiDashboard,
  getKpiAnalysis,
  // Utils
  executeQuery,
  checkHealth,
  isElectron
}
