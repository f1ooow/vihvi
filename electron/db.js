/**
 * Electron 数据库模块 - 使用 better-sqlite3 直接操作 SQLite
 * 替代 Python FastAPI 后端
 */
const Database = require('better-sqlite3')
const path = require('path')
const fs = require('fs')
const { app } = require('electron')

let db = null

/**
 * 获取数据库路径
 */
function getDbPath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'database', 'simulation.db')
  } else {
    return path.join(__dirname, '..', 'database', 'simulation.db')
  }
}

/**
 * 初始化数据库连接
 */
function initDb() {
  const dbPath = getDbPath()
  console.log('[DB] Database path:', dbPath)

  if (!fs.existsSync(dbPath)) {
    console.error('[DB] Database file not found:', dbPath)
    throw new Error(`Database not found: ${dbPath}`)
  }

  db = new Database(dbPath)
  db.pragma('journal_mode = WAL')
  console.log('[DB] Database connected successfully')
  return db
}

/**
 * 获取数据库实例
 */
function getDb() {
  if (!db) {
    initDb()
  }
  return db
}

/**
 * 关闭数据库连接
 */
function closeDb() {
  if (db) {
    db.close()
    db = null
    console.log('[DB] Database closed')
  }
}

// ============ Products API ============
function getProducts({ page = 1, page_size = 50, category_l1, category_l2, search }) {
  const db = getDb()
  let query = 'SELECT * FROM products WHERE 1=1'
  const params = {}

  if (category_l1) {
    query += ' AND category_l1 = @category_l1'
    params.category_l1 = category_l1
  }
  if (category_l2) {
    query += ' AND category_l2 = @category_l2'
    params.category_l2 = category_l2
  }
  if (search) {
    query += ' AND (name LIKE @search OR code LIKE @search)'
    params.search = `%${search}%`
  }

  // 获取总数
  const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total')
  const totalResult = db.prepare(countQuery).get(params)
  const total = totalResult.total

  // 分页
  const offset = (page - 1) * page_size
  query += ` LIMIT ${page_size} OFFSET ${offset}`

  const items = db.prepare(query).all(params)

  return { items, total, page, page_size }
}

function getProductById(id) {
  const db = getDb()
  return db.prepare('SELECT * FROM products WHERE id = ?').get(id)
}

function getProductCategories() {
  const db = getDb()
  const categories = db.prepare(`
    SELECT DISTINCT category_l1, category_l2
    FROM products
    WHERE category_l1 IS NOT NULL
    ORDER BY category_l1, category_l2
  `).all()

  // 组织成树形结构
  const tree = {}
  categories.forEach(({ category_l1, category_l2 }) => {
    if (!tree[category_l1]) {
      tree[category_l1] = []
    }
    if (category_l2 && !tree[category_l1].includes(category_l2)) {
      tree[category_l1].push(category_l2)
    }
  })

  return tree
}

// ============ Suppliers API ============
function getSuppliers({ page = 1, page_size = 50, search }) {
  const db = getDb()
  let query = 'SELECT * FROM suppliers WHERE 1=1'
  const params = {}

  if (search) {
    query += ' AND (name LIKE @search OR code LIKE @search)'
    params.search = `%${search}%`
  }

  const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total')
  const totalResult = db.prepare(countQuery).get(params)
  const total = totalResult.total

  const offset = (page - 1) * page_size
  query += ` ORDER BY id LIMIT ${page_size} OFFSET ${offset}`

  const items = db.prepare(query).all(params)
  return { items, total, page, page_size }
}

function getSupplierById(id) {
  const db = getDb()
  return db.prepare('SELECT * FROM suppliers WHERE id = ?').get(id)
}

// ============ Customers API ============
function getCustomers({ page = 1, page_size = 50, search }) {
  const db = getDb()
  let query = 'SELECT * FROM customers WHERE 1=1'
  const params = {}

  if (search) {
    query += ' AND (name LIKE @search OR code LIKE @search)'
    params.search = `%${search}%`
  }

  const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total')
  const totalResult = db.prepare(countQuery).get(params)
  const total = totalResult.total

  const offset = (page - 1) * page_size
  query += ` ORDER BY id LIMIT ${page_size} OFFSET ${offset}`

  const items = db.prepare(query).all(params)
  return { items, total, page, page_size }
}

function getCustomerById(id) {
  const db = getDb()
  return db.prepare('SELECT * FROM customers WHERE id = ?').get(id)
}

// ============ Sales Orders API ============
function getSalesOrders({ page = 1, page_size = 50, customer_id, status, start_date, end_date }) {
  const db = getDb()
  let query = 'SELECT so.*, c.name as customer_name FROM sales_orders so LEFT JOIN customers c ON so.customer_id = c.id WHERE 1=1'
  const params = {}

  if (customer_id) {
    query += ' AND so.customer_id = @customer_id'
    params.customer_id = customer_id
  }
  if (status) {
    query += ' AND so.status = @status'
    params.status = status
  }
  if (start_date) {
    query += ' AND so.order_date >= @start_date'
    params.start_date = start_date
  }
  if (end_date) {
    query += ' AND so.order_date <= @end_date'
    params.end_date = end_date
  }

  const countQuery = query.replace('SELECT so.*, c.name as customer_name', 'SELECT COUNT(*) as total')
  const totalResult = db.prepare(countQuery).get(params)
  const total = totalResult.total

  const offset = (page - 1) * page_size
  query += ` ORDER BY so.order_date DESC LIMIT ${page_size} OFFSET ${offset}`

  const items = db.prepare(query).all(params)
  return { items, total, page, page_size }
}

function createSalesOrder(data) {
  const db = getDb()
  const stmt = db.prepare(`
    INSERT INTO sales_orders (order_no, customer_id, order_date, total_amount, status, customer_type)
    VALUES (@order_no, @customer_id, @order_date, @total_amount, @status, @customer_type)
  `)
  const result = stmt.run(data)
  return { id: result.lastInsertRowid, ...data }
}

// ============ Purchase Orders API ============
function getPurchaseOrders({ page = 1, page_size = 50, supplier_id, status }) {
  const db = getDb()
  let query = 'SELECT * FROM purchase_orders WHERE 1=1'
  const params = {}

  if (supplier_id) {
    query += ' AND supplier_id = @supplier_id'
    params.supplier_id = supplier_id
  }
  if (status) {
    query += ' AND status = @status'
    params.status = status
  }

  const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total')
  const totalResult = db.prepare(countQuery).get(params)
  const total = totalResult.total

  const offset = (page - 1) * page_size
  query += ` ORDER BY order_date DESC LIMIT ${page_size} OFFSET ${offset}`

  const items = db.prepare(query).all(params)
  return { items, total, page, page_size }
}

function createPurchaseOrder(data) {
  const db = getDb()
  const stmt = db.prepare(`
    INSERT INTO purchase_orders (order_no, supplier_id, supplier_name, order_date, total_amount, status, remark)
    VALUES (@order_no, @supplier_id, @supplier_name, @order_date, @total_amount, @status, @remark)
  `)
  const result = stmt.run(data)
  return { id: result.lastInsertRowid, ...data }
}

// ============ Inventory API ============
function getInventory({ page = 1, page_size = 50, warehouse_id, product_id }) {
  const db = getDb()
  let query = 'SELECT * FROM inventory WHERE 1=1'
  const params = {}

  if (warehouse_id) {
    query += ' AND warehouse_id = @warehouse_id'
    params.warehouse_id = warehouse_id
  }
  if (product_id) {
    query += ' AND product_id = @product_id'
    params.product_id = product_id
  }

  const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total')
  const totalResult = db.prepare(countQuery).get(params)
  const total = totalResult.total

  const offset = (page - 1) * page_size
  query += ` LIMIT ${page_size} OFFSET ${offset}`

  const items = db.prepare(query).all(params)
  return { items, total, page, page_size }
}

// ============ Deliveries API ============
function getDeliveries({ page = 1, page_size = 50, status }) {
  const db = getDb()
  let query = 'SELECT * FROM deliveries WHERE 1=1'
  const params = {}

  if (status) {
    query += ' AND status = @status'
    params.status = status
  }

  const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total')
  const totalResult = db.prepare(countQuery).get(params)
  const total = totalResult.total

  const offset = (page - 1) * page_size
  query += ` ORDER BY delivery_date DESC LIMIT ${page_size} OFFSET ${offset}`

  const items = db.prepare(query).all(params)
  return { items, total, page, page_size }
}

// ============ Expenses API ============
function getExpenses({ page = 1, page_size = 50, expense_type, start_date, end_date }) {
  const db = getDb()
  let query = 'SELECT * FROM expenses WHERE 1=1'
  const params = {}

  if (expense_type) {
    query += ' AND expense_type = @expense_type'
    params.expense_type = expense_type
  }
  if (start_date) {
    query += ' AND expense_date >= @start_date'
    params.start_date = start_date
  }
  if (end_date) {
    query += ' AND expense_date <= @end_date'
    params.end_date = end_date
  }

  const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total')
  const totalResult = db.prepare(countQuery).get(params)
  const total = totalResult.total

  const offset = (page - 1) * page_size
  query += ` ORDER BY expense_date DESC LIMIT ${page_size} OFFSET ${offset}`

  const items = db.prepare(query).all(params)
  return { items, total, page, page_size }
}

function createExpense(data) {
  const db = getDb()
  // 生成费用编号
  const countResult = db.prepare('SELECT COUNT(*) as count FROM expenses').get()
  const expense_no = `EXP${String(countResult.count + 1).padStart(6, '0')}`

  const stmt = db.prepare(`
    INSERT INTO expenses (expense_no, expense_type, expense_category, amount, expense_date, description, department, approval_status)
    VALUES (@expense_no, @expense_type, @expense_category, @amount, @expense_date, @description, @department, @approval_status)
  `)
  const insertData = {
    expense_no,
    expense_type: data.expense_type || '其他',
    expense_category: data.expense_category || '其他',
    amount: data.amount || 0,
    expense_date: data.expense_date || new Date().toISOString().split('T')[0],
    description: data.description || '',
    department: data.department || '',
    approval_status: data.approval_status || '待审批'
  }
  const result = stmt.run(insertData)
  return { id: result.lastInsertRowid, ...insertData }
}

// ============ KPI API ============
function getKpiSummary() {
  const db = getDb()

  // 销售总额
  const salesTotal = db.prepare('SELECT COALESCE(SUM(total_amount), 0) as total FROM sales_orders').get()

  // 采购总额
  const purchaseTotal = db.prepare('SELECT COALESCE(SUM(total_amount), 0) as total FROM purchase_orders').get()

  // 库存总值
  const inventoryTotal = db.prepare('SELECT COALESCE(SUM(closing_stock * unit_price), 0) as total FROM inventory').get()

  // 客户数量
  const customerCount = db.prepare('SELECT COUNT(*) as count FROM customers').get()

  // 供应商数量
  const supplierCount = db.prepare('SELECT COUNT(*) as count FROM suppliers').get()

  // 产品数量
  const productCount = db.prepare('SELECT COUNT(*) as count FROM products').get()

  return {
    sales_total: salesTotal.total,
    purchase_total: purchaseTotal.total,
    inventory_total: inventoryTotal.total,
    customer_count: customerCount.count,
    supplier_count: supplierCount.count,
    product_count: productCount.count
  }
}

// ============ 通用查询 API ============
function executeQuery(sql, params = []) {
  const db = getDb()
  try {
    if (sql.trim().toUpperCase().startsWith('SELECT')) {
      return db.prepare(sql).all(...params)
    } else {
      return db.prepare(sql).run(...params)
    }
  } catch (error) {
    console.error('[DB] Query error:', error)
    throw error
  }
}

// ============ 导出 ============
module.exports = {
  initDb,
  getDb,
  closeDb,
  getDbPath,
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
  // Deliveries
  getDeliveries,
  // Expenses
  getExpenses,
  createExpense,
  // KPI
  getKpiSummary,
  // Generic
  executeQuery
}
