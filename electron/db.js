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
 * 获取用户数据目录中的数据库路径
 * 打包后需要将数据库复制到可写目录，因为 resources 目录是只读的
 */
function getDbPath() {
  if (app.isPackaged) {
    // 打包后：将数据库放在用户数据目录（可写）
    const userDataPath = app.getPath('userData')
    return path.join(userDataPath, 'simulation.db')
  } else {
    // 开发模式：直接使用项目目录
    return path.join(__dirname, '..', 'database', 'simulation.db')
  }
}

/**
 * 获取打包资源中的原始数据库路径
 */
function getSourceDbPath() {
  return path.join(process.resourcesPath, 'database', 'simulation.db')
}

/**
 * 初始化数据库连接
 * 打包后会自动将数据库从 resources 复制到用户数据目录
 */
function initDb() {
  const dbPath = getDbPath()
  console.log('[DB] Target database path:', dbPath)

  if (app.isPackaged) {
    const sourceDbPath = getSourceDbPath()
    console.log('[DB] Source database path:', sourceDbPath)

    if (!fs.existsSync(sourceDbPath)) {
      throw new Error(`源数据库文件不存在: ${sourceDbPath}`)
    }

    // 确保目标目录存在
    const targetDir = path.dirname(dbPath)
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true })
    }

    // 检查是否需要复制（不存在或源文件更新）
    let needCopy = !fs.existsSync(dbPath)
    if (!needCopy) {
      const sourceStats = fs.statSync(sourceDbPath)
      const targetStats = fs.statSync(dbPath)
      // 如果源文件更新（安装了新版本），重新复制
      if (sourceStats.mtime > targetStats.mtime) {
        console.log('[DB] Source database is newer, will update')
        needCopy = true
      }
    }

    if (needCopy) {
      console.log('[DB] Copying database to user data directory...')
      fs.copyFileSync(sourceDbPath, dbPath)
      console.log('[DB] Database copied successfully')
    }
  } else {
    // 开发模式：直接检查文件是否存在
    if (!fs.existsSync(dbPath)) {
      throw new Error(`数据库文件不存在: ${dbPath}`)
    }
  }

  db = new Database(dbPath)
  // 使用 WAL 模式提高性能（用户数据目录是可写的）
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
function getSuppliers({ page = 1, page_size = 50, search, status }) {
  const db = getDb()
  let query = 'SELECT * FROM suppliers WHERE 1=1'
  const params = {}

  if (search) {
    query += ' AND (name LIKE @search OR code LIKE @search)'
    params.search = `%${search}%`
  }

  if (status) {
    query += ' AND status = @status'
    params.status = status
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
    INSERT INTO purchase_orders (order_no, supplier_id, order_date, total_amount, status)
    VALUES (@order_no, @supplier_id, @order_date, @total_amount, @status)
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

// ============ Sales Items API (商品销售明细) ============
function getSalesItems({ page = 1, page_size = 50, start_date, end_date, category, customer_type }) {
  const db = getDb()
  let query = `
    SELECT
      so.order_date as "销售日期",
      so.order_no as "订单编号",
      p.code as "产品编码",
      p.category_l1 as "一级类目",
      p.category_l2 as "二级类目",
      p.name as "单品名称",
      p.origin as "产地",
      p.unit as "单位",
      p.storage_temp as "存储条件",
      soi.quantity as "销售数量(件)",
      soi.unit_price as "单价(元)",
      soi.amount as "销售额(元)",
      c.name as "客户名称",
      so.customer_type as "客户类型"
    FROM sales_order_items soi
    JOIN sales_orders so ON soi.order_id = so.id
    JOIN products p ON soi.product_id = p.id
    LEFT JOIN customers c ON so.customer_id = c.id
    WHERE 1=1
  `
  const params = {}

  if (start_date) {
    query += ' AND so.order_date >= @start_date'
    params.start_date = start_date
  }
  if (end_date) {
    query += ' AND so.order_date <= @end_date'
    params.end_date = end_date
  }
  if (category) {
    query += ' AND p.category_l1 = @category'
    params.category = category
  }
  if (customer_type) {
    query += ' AND so.customer_type = @customer_type'
    params.customer_type = customer_type
  }

  // 获取总数
  const countQuery = query.replace(/SELECT[\s\S]+?FROM/, 'SELECT COUNT(*) as total FROM')
  const totalResult = db.prepare(countQuery).get(params)
  const total = totalResult.total

  // 排序和分页
  const offset = (page - 1) * page_size
  query += ` ORDER BY so.order_date DESC, so.id DESC LIMIT ${page_size} OFFSET ${offset}`

  const items = db.prepare(query).all(params)
  return { items, total, page, page_size }
}

function getSalesItemsSummary({ start_date, end_date }) {
  const db = getDb()
  let query = `
    SELECT
      COALESCE(SUM(soi.amount), 0) as total_amount,
      COUNT(*) as record_count,
      COALESCE(SUM(soi.quantity), 0) as total_quantity,
      COUNT(DISTINCT soi.product_id) as product_count
    FROM sales_order_items soi
    JOIN sales_orders so ON soi.order_id = so.id
    WHERE 1=1
  `
  const params = {}

  if (start_date) {
    query += ' AND so.order_date >= @start_date'
    params.start_date = start_date
  }
  if (end_date) {
    query += ' AND so.order_date <= @end_date'
    params.end_date = end_date
  }

  return db.prepare(query).get(params)
}

function getSalesOrderStatistics({ start_date, end_date }) {
  const db = getDb()
  let query = `
    SELECT
      COUNT(*) as order_count,
      COALESCE(SUM(total_amount), 0) as total_amount,
      COALESCE(AVG(total_amount), 0) as avg_order_amount,
      COALESCE((SELECT SUM(quantity) FROM sales_order_items WHERE order_id IN (
        SELECT id FROM sales_orders WHERE 1=1
  `
  const params = {}

  if (start_date) {
    query += ' AND order_date >= @start_date'
    params.start_date = start_date
  }
  if (end_date) {
    query += ' AND order_date <= @end_date'
    params.end_date = end_date
  }

  query += ')), 0) as total_quantity FROM sales_orders WHERE 1=1'

  if (start_date) {
    query += ' AND order_date >= @start_date'
  }
  if (end_date) {
    query += ' AND order_date <= @end_date'
  }

  return db.prepare(query).get(params)
}

function getSalesOrdersWithCustomer({ page = 1, page_size = 50, start_date, end_date, status, customer_type }) {
  const db = getDb()
  let query = `
    SELECT so.*, c.name as customer_name
    FROM sales_orders so
    LEFT JOIN customers c ON so.customer_id = c.id
    WHERE 1=1
  `
  const params = {}

  if (start_date) {
    query += ' AND so.order_date >= @start_date'
    params.start_date = start_date
  }
  if (end_date) {
    query += ' AND so.order_date <= @end_date'
    params.end_date = end_date
  }
  if (status) {
    query += ' AND so.status = @status'
    params.status = status
  }
  if (customer_type) {
    query += ' AND so.customer_type = @customer_type'
    params.customer_type = customer_type
  }

  const countQuery = query.replace('SELECT so.*, c.name as customer_name', 'SELECT COUNT(*) as total')
  const totalResult = db.prepare(countQuery).get(params)
  const total = totalResult.total

  const offset = (page - 1) * page_size
  query += ` ORDER BY so.order_date DESC LIMIT ${page_size} OFFSET ${offset}`

  const items = db.prepare(query).all(params)
  return { items, total, page, page_size }
}

function getSalesOrderById(id) {
  const db = getDb()
  const order = db.prepare(`
    SELECT so.*, c.name as customer_name
    FROM sales_orders so
    LEFT JOIN customers c ON so.customer_id = c.id
    WHERE so.id = ?
  `).get(id)

  if (!order) return null

  const items = db.prepare(`
    SELECT soi.*, p.code as product_code, p.name as product_name, p.category_l1 as category
    FROM sales_order_items soi
    JOIN products p ON soi.product_id = p.id
    WHERE soi.order_id = ?
  `).all(id)

  return { ...order, items }
}

function createSalesOrderWithItems({ customer_id, order_date, delivery_date, customer_type, status, freight_cost, items }) {
  const db = getDb()

  // 生成订单编号
  const countResult = db.prepare('SELECT COUNT(*) as count FROM sales_orders').get()
  const order_no = `SO${String(countResult.count + 1).padStart(6, '0')}`

  // 计算总金额
  const total_amount = items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0)

  const insertOrder = db.prepare(`
    INSERT INTO sales_orders (order_no, customer_id, order_date, delivery_date, customer_type, status, total_amount, freight_cost)
    VALUES (@order_no, @customer_id, @order_date, @delivery_date, @customer_type, @status, @total_amount, @freight_cost)
  `)

  const insertItem = db.prepare(`
    INSERT INTO sales_order_items (order_id, product_id, quantity, unit_price, amount)
    VALUES (@order_id, @product_id, @quantity, @unit_price, @amount)
  `)

  const transaction = db.transaction(() => {
    const result = insertOrder.run({
      order_no,
      customer_id,
      order_date,
      delivery_date,
      customer_type,
      status: status || '待处理',
      total_amount,
      freight_cost: freight_cost || 0
    })

    const orderId = result.lastInsertRowid

    for (const item of items) {
      insertItem.run({
        order_id: orderId,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        amount: item.quantity * item.unit_price
      })
    }

    return { id: orderId, order_no, message: '订单创建成功' }
  })

  return transaction()
}

function updateSalesOrder(id, { order_date, delivery_date, customer_type, status, freight_cost, items }) {
  const db = getDb()

  // 计算总金额
  const total_amount = items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0)

  const updateOrder = db.prepare(`
    UPDATE sales_orders
    SET order_date = @order_date, delivery_date = @delivery_date, customer_type = @customer_type,
        status = @status, total_amount = @total_amount, freight_cost = @freight_cost
    WHERE id = @id
  `)

  const deleteItems = db.prepare('DELETE FROM sales_order_items WHERE order_id = ?')
  const insertItem = db.prepare(`
    INSERT INTO sales_order_items (order_id, product_id, quantity, unit_price, amount)
    VALUES (@order_id, @product_id, @quantity, @unit_price, @amount)
  `)

  const transaction = db.transaction(() => {
    updateOrder.run({
      id,
      order_date,
      delivery_date,
      customer_type,
      status,
      total_amount,
      freight_cost: freight_cost || 0
    })

    // 删除旧的明细，插入新的
    deleteItems.run(id)
    for (const item of items) {
      insertItem.run({
        order_id: id,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        amount: item.quantity * item.unit_price
      })
    }

    return { message: '订单更新成功' }
  })

  return transaction()
}

function deleteSalesOrder(id) {
  const db = getDb()

  const deleteItems = db.prepare('DELETE FROM sales_order_items WHERE order_id = ?')
  const deleteOrder = db.prepare('DELETE FROM sales_orders WHERE id = ?')

  const transaction = db.transaction(() => {
    deleteItems.run(id)
    deleteOrder.run(id)
    return { message: '订单删除成功' }
  })

  return transaction()
}

// ============ Purchase Items API (采购商品明细) ============
function getPurchaseItems({ page = 1, page_size = 50, start_date, end_date, category, inspection_result }) {
  const db = getDb()
  let query = `
    SELECT
      po.order_date as "采购日期",
      po.order_no as "采购单号",
      s.name as "供应商",
      p.code as "产品编码",
      p.category_l1 as "一级类目",
      p.category_l2 as "二级类目",
      p.name as "产品名称",
      p.unit as "单位",
      poi.quantity as "采购数量",
      poi.unit_price as "单价(元)",
      (poi.quantity * poi.unit_price) as "采购金额(元)",
      po.arrival_date as "到货日期",
      poi.inspection_result as "验收结果",
      COALESCE(poi.qualified_qty, poi.quantity) as "合格数量",
      COALESCE(poi.unqualified_qty, 0) as "不合格数量"
    FROM purchase_order_items poi
    JOIN purchase_orders po ON poi.order_id = po.id
    JOIN products p ON poi.product_id = p.id
    LEFT JOIN suppliers s ON po.supplier_id = s.id
    WHERE 1=1
  `
  const params = {}

  if (start_date) {
    query += ' AND po.order_date >= @start_date'
    params.start_date = start_date
  }
  if (end_date) {
    query += ' AND po.order_date <= @end_date'
    params.end_date = end_date
  }
  if (category) {
    query += ' AND p.category_l1 = @category'
    params.category = category
  }
  if (inspection_result) {
    query += ' AND poi.inspection_result = @inspection_result'
    params.inspection_result = inspection_result
  }

  const countQuery = query.replace(/SELECT[\s\S]+?FROM/, 'SELECT COUNT(*) as total FROM')
  const totalResult = db.prepare(countQuery).get(params)
  const total = totalResult.total

  const offset = (page - 1) * page_size
  query += ` ORDER BY po.order_date DESC LIMIT ${page_size} OFFSET ${offset}`

  const items = db.prepare(query).all(params)
  return { items, total, page, page_size }
}

function getPurchaseItemsSummary({ start_date, end_date }) {
  const db = getDb()
  let query = `
    SELECT
      COALESCE(SUM(poi.quantity * poi.unit_price), 0) as total_amount,
      COUNT(*) as record_count,
      COALESCE(SUM(poi.quantity), 0) as total_quantity,
      CASE WHEN SUM(poi.quantity) > 0
        THEN ROUND(SUM(poi.qualified_qty) * 100.0 / SUM(poi.quantity), 1)
        ELSE 100
      END as qualified_rate
    FROM purchase_order_items poi
    JOIN purchase_orders po ON poi.order_id = po.id
    WHERE 1=1
  `
  const params = {}

  if (start_date) {
    query += ' AND po.order_date >= @start_date'
    params.start_date = start_date
  }
  if (end_date) {
    query += ' AND po.order_date <= @end_date'
    params.end_date = end_date
  }

  return db.prepare(query).get(params)
}

function getPurchaseOrderById(id) {
  const db = getDb()
  const order = db.prepare(`
    SELECT po.*, s.name as supplier_name, s.category as supplier_category
    FROM purchase_orders po
    LEFT JOIN suppliers s ON po.supplier_id = s.id
    WHERE po.id = ?
  `).get(id)

  if (!order) return null

  const items = db.prepare(`
    SELECT poi.*, p.code as product_code, p.name as product_name, p.category_l1 as category
    FROM purchase_order_items poi
    JOIN products p ON poi.product_id = p.id
    WHERE poi.order_id = ?
  `).all(id)

  return { ...order, items }
}

function getPurchaseOrderStatistics({ start_date, end_date }) {
  const db = getDb()
  let baseCondition = '1=1'
  const params = {}

  if (start_date) {
    baseCondition += ' AND order_date >= @start_date'
    params.start_date = start_date
  }
  if (end_date) {
    baseCondition += ' AND order_date <= @end_date'
    params.end_date = end_date
  }

  const query = `
    SELECT
      COUNT(*) as order_count,
      COALESCE(SUM(total_amount), 0) as total_amount,
      COALESCE(AVG(total_amount), 0) as avg_order_amount,
      COUNT(DISTINCT supplier_id) as supplier_count
    FROM purchase_orders
    WHERE ${baseCondition}
  `

  return db.prepare(query).get(params)
}

function getPurchaseOrdersWithSupplier({ page = 1, page_size = 50, start_date, end_date, status }) {
  const db = getDb()
  let query = `
    SELECT po.*, s.name as supplier_name, s.category as supplier_category
    FROM purchase_orders po
    LEFT JOIN suppliers s ON po.supplier_id = s.id
    WHERE 1=1
  `
  const params = {}

  if (start_date) {
    query += ' AND po.order_date >= @start_date'
    params.start_date = start_date
  }
  if (end_date) {
    query += ' AND po.order_date <= @end_date'
    params.end_date = end_date
  }
  if (status) {
    query += ' AND po.status = @status'
    params.status = status
  }

  const countQuery = query.replace('SELECT po.*, s.name as supplier_name, s.category as supplier_category', 'SELECT COUNT(*) as total')
  const totalResult = db.prepare(countQuery).get(params)
  const total = totalResult.total

  const offset = (page - 1) * page_size
  query += ` ORDER BY po.order_date DESC LIMIT ${page_size} OFFSET ${offset}`

  const items = db.prepare(query).all(params)
  return { items, total, page, page_size }
}

function createPurchaseOrderWithItems({ supplier_id, order_date, arrival_date, status, items }) {
  const db = getDb()

  // 生成订单编号
  const countResult = db.prepare('SELECT COUNT(*) as count FROM purchase_orders').get()
  const order_no = `PO${String(countResult.count + 1).padStart(6, '0')}`

  // 计算总金额
  const total_amount = items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0)

  const insertOrder = db.prepare(`
    INSERT INTO purchase_orders (order_no, supplier_id, order_date, arrival_date, total_amount, status)
    VALUES (@order_no, @supplier_id, @order_date, @arrival_date, @total_amount, @status)
  `)

  const insertItem = db.prepare(`
    INSERT INTO purchase_order_items (order_id, product_id, quantity, unit_price, inspection_result, qualified_qty, unqualified_qty)
    VALUES (@order_id, @product_id, @quantity, @unit_price, @inspection_result, @qualified_qty, @unqualified_qty)
  `)

  const transaction = db.transaction(() => {
    const result = insertOrder.run({
      order_no,
      supplier_id,
      order_date,
      arrival_date,
      total_amount,
      status: status || '待到货'
    })

    const orderId = result.lastInsertRowid

    for (const item of items) {
      insertItem.run({
        order_id: orderId,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        inspection_result: item.inspection_result || null,
        qualified_qty: item.inspection_result ? item.quantity : null,
        unqualified_qty: 0
      })
    }

    return { id: orderId, order_no, message: '采购订单创建成功' }
  })

  return transaction()
}

function updatePurchaseOrder(id, { order_date, arrival_date, status, items }) {
  const db = getDb()

  // 计算总金额
  const total_amount = items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0)

  const updateOrder = db.prepare(`
    UPDATE purchase_orders
    SET order_date = @order_date, arrival_date = @arrival_date, status = @status, total_amount = @total_amount
    WHERE id = @id
  `)

  const deleteItems = db.prepare('DELETE FROM purchase_order_items WHERE order_id = ?')
  const insertItem = db.prepare(`
    INSERT INTO purchase_order_items (order_id, product_id, quantity, unit_price, inspection_result, qualified_qty, unqualified_qty)
    VALUES (@order_id, @product_id, @quantity, @unit_price, @inspection_result, @qualified_qty, @unqualified_qty)
  `)

  const transaction = db.transaction(() => {
    updateOrder.run({
      id,
      order_date,
      arrival_date,
      status,
      total_amount
    })

    // 删除旧的明细，插入新的
    deleteItems.run(id)
    for (const item of items) {
      insertItem.run({
        order_id: id,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        inspection_result: item.inspection_result || null,
        qualified_qty: item.inspection_result ? item.quantity : null,
        unqualified_qty: 0
      })
    }

    return { message: '采购订单更新成功' }
  })

  return transaction()
}

function deletePurchaseOrder(id) {
  const db = getDb()

  const deleteItems = db.prepare('DELETE FROM purchase_order_items WHERE order_id = ?')
  const deleteOrder = db.prepare('DELETE FROM purchase_orders WHERE id = ?')

  const transaction = db.transaction(() => {
    deleteItems.run(id)
    deleteOrder.run(id)
    return { message: '采购订单删除成功' }
  })

  return transaction()
}

// ============ Inventory Summary API ============
function getInventorySummary() {
  const db = getDb()
  const result = db.prepare(`
    SELECT
      COALESCE(SUM(i.closing_stock * COALESCE(i.unit_price, p.cost, p.price, 0)), 0) as total_value,
      COUNT(DISTINCT i.product_id) as product_count,
      SUM(CASE WHEN i.closing_stock <= i.safety_stock AND i.closing_stock > 0 THEN 1 ELSE 0 END) as warning_count,
      SUM(CASE WHEN i.closing_stock = 0 THEN 1 ELSE 0 END) as stockout_count
    FROM inventory i
    LEFT JOIN products p ON i.product_id = p.id
  `).get()
  return result
}

function getInventoryWithProduct({ page = 1, page_size = 50, warehouse_id, product_id, category, stock_status }) {
  const db = getDb()
  let query = `
    SELECT
      i.id,
      p.code as "产品编码",
      p.name as "产品名称",
      p.category_l1 as "一级类目",
      p.category_l2 as "二级类目",
      p.unit as "单位",
      COALESCE(i.unit_price, p.cost, 0) as "单价",
      i.opening_stock as "期初库存",
      i.period_in as "本期入库",
      i.period_out as "本期出库",
      i.damage_qty as "损耗数量",
      i.closing_stock as "期末库存",
      i.safety_stock as "安全库存",
      CASE
        WHEN i.closing_stock = 0 THEN '缺货'
        WHEN i.closing_stock <= i.safety_stock THEN '预警'
        ELSE '正常'
      END as "库存状态",
      (i.closing_stock * COALESCE(i.unit_price, p.cost, 0)) as "库存金额",
      ROUND(i.damage_qty * COALESCE(i.unit_price, p.cost, 0), 2) as "损耗金额"
    FROM inventory i
    JOIN products p ON i.product_id = p.id
    WHERE 1=1
  `
  const params = {}

  if (warehouse_id) {
    query += ' AND i.warehouse_id = @warehouse_id'
    params.warehouse_id = warehouse_id
  }
  if (product_id) {
    query += ' AND i.product_id = @product_id'
    params.product_id = product_id
  }
  if (category) {
    query += ' AND p.category_l1 = @category'
    params.category = category
  }
  if (stock_status === '预警') {
    query += ' AND i.closing_stock <= i.safety_stock AND i.closing_stock > 0'
  } else if (stock_status === '缺货') {
    query += ' AND i.closing_stock = 0'
  } else if (stock_status === '正常') {
    query += ' AND i.closing_stock > i.safety_stock'
  }

  const countQuery = query.replace(/SELECT[\s\S]+?FROM/, 'SELECT COUNT(*) as total FROM')
  const totalResult = db.prepare(countQuery).get(params)
  const total = totalResult.total

  const offset = (page - 1) * page_size
  query += ` ORDER BY i.id LIMIT ${page_size} OFFSET ${offset}`

  const items = db.prepare(query).all(params)
  return { items, total, page, page_size }
}

function createInventory(data) {
  const db = getDb()
  const stmt = db.prepare(`
    INSERT INTO inventory (product_id, warehouse_id, opening_stock, period_in, period_out, damage_qty, closing_stock, safety_stock, unit_price)
    VALUES (@product_id, @warehouse_id, @opening_stock, @period_in, @period_out, @damage_qty, @closing_stock, @safety_stock, @unit_price)
  `)
  const result = stmt.run({
    product_id: data.product_id,
    warehouse_id: data.warehouse_id || 1,
    opening_stock: data.opening_stock || 0,
    period_in: data.period_in || 0,
    period_out: data.period_out || 0,
    damage_qty: data.damage_qty || 0,
    closing_stock: data.closing_stock || 0,
    safety_stock: data.safety_stock || 100,
    unit_price: data.unit_price || 0
  })
  return { id: result.lastInsertRowid, message: '库存记录创建成功' }
}

function updateInventory(id, data) {
  const db = getDb()
  const stmt = db.prepare(`
    UPDATE inventory SET
      opening_stock = @opening_stock,
      period_in = @period_in,
      period_out = @period_out,
      damage_qty = @damage_qty,
      closing_stock = @closing_stock,
      safety_stock = @safety_stock,
      unit_price = @unit_price
    WHERE id = @id
  `)
  stmt.run({
    id,
    opening_stock: data.opening_stock || 0,
    period_in: data.period_in || 0,
    period_out: data.period_out || 0,
    damage_qty: data.damage_qty || 0,
    closing_stock: data.closing_stock || 0,
    safety_stock: data.safety_stock || 100,
    unit_price: data.unit_price || 0
  })
  return { message: '库存记录更新成功' }
}

function deleteInventory(id) {
  const db = getDb()
  db.prepare('DELETE FROM inventory WHERE id = ?').run(id)
  return { message: '库存记录删除成功' }
}

// ============ Deliveries Summary API ============
function getDeliveriesSummary({ start_date, end_date }) {
  const db = getDb()
  let query = `
    SELECT
      COALESCE(SUM(freight_cost), 0) as total_freight,
      COUNT(*) as delivery_count,
      COALESCE(SUM(route_distance), 0) as total_distance,
      CASE WHEN COUNT(*) > 0
        THEN ROUND(SUM(CASE WHEN actual_arrival_time <= promised_time THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1)
        ELSE 100
      END as on_time_rate
    FROM deliveries
    WHERE status != '待发货'
  `
  const params = {}

  if (start_date) {
    query += ' AND DATE(departure_time) >= @start_date'
    params.start_date = start_date
  }
  if (end_date) {
    query += ' AND DATE(departure_time) <= @end_date'
    params.end_date = end_date
  }

  return db.prepare(query).get(params)
}

function getDeliveriesWithDetails({ page = 1, page_size = 50, status, start_date, end_date, vehicle_type }) {
  const db = getDb()
  let query = `
    SELECT
      d.id,
      so.order_no as "订单编号",
      c.name as "客户名称",
      c.region as "客户区域",
      d.from_warehouse as "发货仓库",
      d.to_address as "收货地址",
      d.vehicle_type as "车辆类型",
      d.driver_name as "司机姓名",
      so.order_date as "下单时间",
      d.departure_time as "发车时间",
      d.promised_time as "承诺时间",
      d.actual_arrival_time as "实际到达",
      d.route_distance as "配送距离",
      d.freight_cost as "运费",
      d.status as "配送状态",
      CASE
        WHEN d.actual_arrival_time IS NULL THEN '-'
        WHEN d.actual_arrival_time <= d.promised_time THEN '准时'
        ELSE '延迟'
      END as "时效评价",
      (SELECT GROUP_CONCAT(p.name, ', ') FROM sales_order_items soi JOIN products p ON soi.product_id = p.id WHERE soi.order_id = so.id) as "商品名称",
      (SELECT SUM(soi.quantity) FROM sales_order_items soi WHERE soi.order_id = so.id) as "订单数量",
      CASE WHEN d.status = '已完成' THEN (SELECT SUM(soi.quantity) FROM sales_order_items soi WHERE soi.order_id = so.id) ELSE 0 END as "签收数量",
      CASE d.status
        WHEN '已完成' THEN '已签收'
        WHEN '配送中' THEN '配送中'
        WHEN '待发货' THEN '待发货'
        ELSE d.status
      END as "签收状态"
    FROM deliveries d
    LEFT JOIN sales_orders so ON d.order_id = so.id
    LEFT JOIN customers c ON d.to_customer_id = c.id
    WHERE 1=1
  `
  const params = {}

  if (status) {
    query += ' AND d.status = @status'
    params.status = status
  }
  if (vehicle_type) {
    query += ' AND d.vehicle_type = @vehicle_type'
    params.vehicle_type = vehicle_type
  }
  if (start_date) {
    query += ' AND DATE(d.departure_time) >= @start_date'
    params.start_date = start_date
  }
  if (end_date) {
    query += ' AND DATE(d.departure_time) <= @end_date'
    params.end_date = end_date
  }

  const countQuery = query.replace(/SELECT[\s\S]+?FROM deliveries/, 'SELECT COUNT(*) as total FROM deliveries')
  const totalResult = db.prepare(countQuery).get(params)
  const total = totalResult.total

  const offset = (page - 1) * page_size
  query += ` ORDER BY d.departure_time DESC LIMIT ${page_size} OFFSET ${offset}`

  const items = db.prepare(query).all(params)
  return { items, total, page, page_size }
}

// ============ Delivery CRUD API ============
function createDelivery(data) {
  const db = getDb()
  const stmt = db.prepare(`
    INSERT INTO deliveries (order_id, from_warehouse, to_address, to_customer_id, vehicle_type, driver_name, departure_time, promised_time, actual_arrival_time, freight_cost, route_distance, status)
    VALUES (@order_id, @from_warehouse, @to_address, @to_customer_id, @vehicle_type, @driver_name, @departure_time, @promised_time, @actual_arrival_time, @freight_cost, @route_distance, @status)
  `)
  const result = stmt.run({
    order_id: data.order_id || null,
    from_warehouse: data.from_warehouse || '漳州中心仓',
    to_address: data.to_address || '',
    to_customer_id: data.to_customer_id || null,
    vehicle_type: data.vehicle_type || '',
    driver_name: data.driver_name || '',
    departure_time: data.departure_time || null,
    promised_time: data.promised_time || null,
    actual_arrival_time: data.actual_arrival_time || null,
    freight_cost: data.freight_cost || 0,
    route_distance: data.route_distance || 0,
    status: data.status || '待发货'
  })
  return { id: result.lastInsertRowid }
}

function updateDelivery(id, data) {
  const db = getDb()
  const stmt = db.prepare(`
    UPDATE deliveries SET
      from_warehouse = @from_warehouse,
      to_address = @to_address,
      vehicle_type = @vehicle_type,
      driver_name = @driver_name,
      departure_time = @departure_time,
      promised_time = @promised_time,
      actual_arrival_time = @actual_arrival_time,
      freight_cost = @freight_cost,
      route_distance = @route_distance,
      status = @status
    WHERE id = @id
  `)
  stmt.run({
    id,
    from_warehouse: data.from_warehouse || '漳州中心仓',
    to_address: data.to_address || '',
    vehicle_type: data.vehicle_type || '',
    driver_name: data.driver_name || '',
    departure_time: data.departure_time || null,
    promised_time: data.promised_time || null,
    actual_arrival_time: data.actual_arrival_time || null,
    freight_cost: data.freight_cost || 0,
    route_distance: data.route_distance || 0,
    status: data.status || '待发货'
  })
  return { success: true }
}

function deleteDelivery(id) {
  const db = getDb()
  db.prepare('DELETE FROM deliveries WHERE id = ?').run(id)
  return { success: true }
}

// ============ Expenses Summary API ============
function getExpensesSummary({ start_date, end_date }) {
  const db = getDb()
  let baseCondition = '1=1'
  const params = {}

  if (start_date) {
    baseCondition += ' AND expense_date >= @start_date'
    params.start_date = start_date
  }
  if (end_date) {
    baseCondition += ' AND expense_date <= @end_date'
    params.end_date = end_date
  }

  const query = `
    SELECT
      COALESCE(SUM(amount), 0) as total_amount,
      COUNT(*) as record_count,
      COALESCE(AVG(amount), 0) as avg_amount,
      (SELECT COUNT(*) FROM expenses WHERE ${baseCondition} AND approval_status = '待审批') as pending_count
    FROM expenses
    WHERE ${baseCondition}
  `

  return db.prepare(query).get(params)
}

function getExpensesWithDetails({ page = 1, page_size = 50, expense_type, start_date, end_date, approval_status }) {
  const db = getDb()
  let query = `
    SELECT
      id,
      expense_no as "费用编号",
      expense_date as "费用日期",
      expense_type as "费用类型",
      expense_category as "费用科目",
      amount as "金额",
      department as "部门",
      description as "费用说明",
      approval_status as "审批状态"
    FROM expenses WHERE 1=1
  `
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
  if (approval_status) {
    query += ' AND approval_status = @approval_status'
    params.approval_status = approval_status
  }

  const countQuery = query.replace(/SELECT[\s\S]+?FROM expenses/, 'SELECT COUNT(*) as total FROM expenses')
  const totalResult = db.prepare(countQuery).get(params)
  const total = totalResult.total

  const offset = (page - 1) * page_size
  query += ` ORDER BY expense_date DESC LIMIT ${page_size} OFFSET ${offset}`

  const items = db.prepare(query).all(params)
  return { items, total, page, page_size }
}

// ============ Expense CRUD API ============
function updateExpense(id, data) {
  const db = getDb()
  const stmt = db.prepare(`
    UPDATE expenses SET
      expense_date = @expense_date,
      expense_type = @expense_type,
      expense_category = @expense_category,
      amount = @amount,
      department = @department,
      description = @description,
      approval_status = @approval_status
    WHERE id = @id
  `)
  stmt.run({
    id,
    expense_date: data.expense_date || null,
    expense_type: data.expense_type || '',
    expense_category: data.expense_category || '',
    amount: data.amount || 0,
    department: data.department || '',
    description: data.description || '',
    approval_status: data.approval_status || '待审批'
  })
  return { success: true }
}

function deleteExpense(id) {
  const db = getDb()
  db.prepare('DELETE FROM expenses WHERE id = ?').run(id)
  return { success: true }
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

// ============ 绩效分析导出 API (项目七专用) ============

/**
 * 订单配送明细导出 - 匹配工作页格式
 * 关联 deliveries + sales_orders + sales_order_items + products + customers
 */
function getDeliveryExportData({ start_date, end_date }) {
  const db = getDb()
  let query = `
    SELECT
      so.order_no as "订单号",
      c.name as "客户名称",
      GROUP_CONCAT(p.name, ', ') as "商品名称",
      SUM(soi.quantity) as "订单数量(件)",
      CASE WHEN d.status = '已完成' THEN SUM(soi.quantity) ELSE 0 END as "签收数量(件)",
      so.order_date as "下单时间",
      d.promised_time as "承诺送达时间",
      d.actual_arrival_time as "实际送达时间",
      CASE d.status
        WHEN '已完成' THEN '已签收'
        WHEN '配送中' THEN '配送中'
        WHEN '待发货' THEN '待发货'
        ELSE d.status
      END as "签收状态",
      d.remark as "备注"
    FROM deliveries d
    JOIN sales_orders so ON d.order_id = so.id
    LEFT JOIN customers c ON d.to_customer_id = c.id
    LEFT JOIN sales_order_items soi ON so.id = soi.order_id
    LEFT JOIN products p ON soi.product_id = p.id
    WHERE 1=1
  `
  const params = {}

  if (start_date) {
    query += ' AND so.order_date >= @start_date'
    params.start_date = start_date
  }
  if (end_date) {
    query += ' AND so.order_date <= @end_date'
    params.end_date = end_date
  }

  query += ' GROUP BY d.id, so.order_no, c.name, so.order_date, d.promised_time, d.actual_arrival_time, d.status, d.remark'
  query += ' ORDER BY so.order_date DESC'

  return db.prepare(query).all(params)
}

/**
 * 采购到货验收导出 - 匹配工作页格式
 * 关联 purchase_order_items + purchase_orders + suppliers + products
 */
function getPurchaseExportData({ start_date, end_date }) {
  const db = getDb()
  let query = `
    SELECT
      po.order_no as "批次号",
      s.name as "供应商名称",
      p.category_l1 as "商品类别",
      p.name as "商品名称",
      po.arrival_date as "到货日期",
      poi.quantity as "到货数量(件)",
      COALESCE(poi.qualified_qty, poi.quantity) as "合格数量(件)",
      COALESCE(poi.unqualified_qty, 0) as "不合格数量(件)",
      COALESCE(poi.inspection_result, '合格') as "检验结论",
      poi.unqualified_reason as "不合格原因"
    FROM purchase_order_items poi
    JOIN purchase_orders po ON poi.order_id = po.id
    LEFT JOIN suppliers s ON po.supplier_id = s.id
    JOIN products p ON poi.product_id = p.id
    WHERE 1=1
  `
  const params = {}

  if (start_date) {
    query += ' AND po.arrival_date >= @start_date'
    params.start_date = start_date
  }
  if (end_date) {
    query += ' AND po.arrival_date <= @end_date'
    params.end_date = end_date
  }

  query += ' ORDER BY po.arrival_date DESC'

  return db.prepare(query).all(params)
}

/**
 * 库存台账导出 - 匹配工作页格式
 * 关联 inventory + products
 */
function getInventoryExportData({ start_date, end_date }) {
  const db = getDb()
  let query = `
    SELECT
      p.code as "商品编码",
      p.name as "商品名称",
      p.category_l1 as "商品类别",
      COALESCE(i.unit_price, p.cost, 0) as "单价(元)",
      i.opening_stock as "期初库存(件)",
      i.period_in as "本期入库(件)",
      i.period_out as "本期出库(件)",
      i.damage_qty as "损耗数量(件)",
      i.closing_stock as "期末库存(件)",
      ROUND(i.damage_qty * COALESCE(i.unit_price, p.cost, 0), 2) as "损耗金额(元)"
    FROM inventory i
    JOIN products p ON i.product_id = p.id
    WHERE 1=1
  `
  const params = {}

  if (start_date) {
    query += ' AND i.period_start >= @start_date'
    params.start_date = start_date
  }
  if (end_date) {
    query += ' AND i.period_end <= @end_date'
    params.end_date = end_date
  }

  query += ' ORDER BY p.category_l1, p.code'

  return db.prepare(query).all(params)
}

/**
 * 费用明细导出 - 匹配工作页格式
 */
function getExpenseExportData({ start_date, end_date }) {
  const db = getDb()
  let query = `
    SELECT
      expense_no as "费用编号",
      expense_date as "费用日期",
      expense_category as "费用科目",
      amount as "费用金额(元)",
      description as "费用说明",
      department as "核算部门"
    FROM expenses
    WHERE 1=1
  `
  const params = {}

  if (start_date) {
    query += ' AND expense_date >= @start_date'
    params.start_date = start_date
  }
  if (end_date) {
    query += ' AND expense_date <= @end_date'
    params.end_date = end_date
  }

  query += ' ORDER BY expense_date DESC'

  return db.prepare(query).all(params)
}

/**
 * 获取采购总金额（用于物流费用率计算）
 */
function getPurchaseTotalAmount({ start_date, end_date }) {
  const db = getDb()
  let query = `
    SELECT COALESCE(SUM(total_amount), 0) as total
    FROM purchase_orders
    WHERE 1=1
  `
  const params = {}

  if (start_date) {
    query += ' AND order_date >= @start_date'
    params.start_date = start_date
  }
  if (end_date) {
    query += ' AND order_date <= @end_date'
    params.end_date = end_date
  }

  return db.prepare(query).get(params)
}

// ============ KPI 仪表盘 API ============

/**
 * 计算单个KPI指标得分
 * @param {number} actual - 实际值
 * @param {number} redLine - 红线值
 * @param {number} baseline - 基准值
 * @param {number} challenge - 挑战值
 * @param {boolean} higherIsBetter - 是否越大越好
 */
function calculateKpiScore(actual, redLine, baseline, challenge, higherIsBetter = true) {
  if (higherIsBetter) {
    if (actual >= challenge) return { score: 100, level: '优秀', color: '#52c41a' }
    if (actual >= baseline) return { score: 80 + (actual - baseline) / (challenge - baseline) * 20, level: '良好', color: '#52c41a' }
    if (actual >= redLine) return { score: 60 + (actual - redLine) / (baseline - redLine) * 20, level: '合格', color: '#faad14' }
    return { score: Math.max(0, 60 * actual / redLine), level: '不合格', color: '#ff4d4f' }
  } else {
    // 越小越好（如费用率、损耗率）
    if (actual <= challenge) return { score: 100, level: '优秀', color: '#52c41a' }
    if (actual <= baseline) return { score: 80 + (baseline - actual) / (baseline - challenge) * 20, level: '良好', color: '#52c41a' }
    if (actual <= redLine) return { score: 60 + (redLine - actual) / (redLine - baseline) * 20, level: '合格', color: '#faad14' }
    return { score: Math.max(0, 60 * redLine / actual), level: '不合格', color: '#ff4d4f' }
  }
}

/**
 * 获取KPI仪表盘数据
 * @param {string} month - 月份 YYYY-MM 格式
 */
function getKpiDashboard(month) {
  const db = getDb()

  // 解析月份，设置查询范围
  let startDate, endDate
  if (month) {
    startDate = `${month}-01`
    const [year, mon] = month.split('-').map(Number)
    const lastDay = new Date(year, mon, 0).getDate()
    endDate = `${month}-${String(lastDay).padStart(2, '0')}`
  } else {
    // 默认取最近一个月
    endDate = '2026-01-22'
    startDate = '2025-12-22'
  }

  // 1. 订单履约率 = 已完成订单 / 总订单 * 100
  const orderStats = db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN status = '已完成' THEN 1 ELSE 0 END) as completed
    FROM sales_orders
    WHERE order_date BETWEEN @start AND @end
  `).get({ start: startDate, end: endDate })
  const orderFulfillmentRate = orderStats.total > 0
    ? (orderStats.completed / orderStats.total * 100).toFixed(1)
    : 100

  // 2. 来料合格率 = 合格数量 / 采购总量 * 100
  const purchaseStats = db.prepare(`
    SELECT
      COALESCE(SUM(poi.quantity), 0) as total_qty,
      COALESCE(SUM(poi.qualified_qty), 0) as qualified_qty
    FROM purchase_order_items poi
    JOIN purchase_orders po ON poi.order_id = po.id
    WHERE po.order_date BETWEEN @start AND @end
  `).get({ start: startDate, end: endDate })
  const materialQualificationRate = purchaseStats.total_qty > 0
    ? (purchaseStats.qualified_qty / purchaseStats.total_qty * 100).toFixed(1)
    : 100

  // 3. 订单交付周期 = 平均配送天数
  const deliveryStats = db.prepare(`
    SELECT AVG(
      JULIANDAY(d.actual_arrival_time) - JULIANDAY(so.order_date)
    ) as avg_days
    FROM deliveries d
    JOIN sales_orders so ON d.order_id = so.id
    WHERE d.status = '已完成'
    AND so.order_date BETWEEN @start AND @end
    AND d.actual_arrival_time IS NOT NULL
  `).get({ start: startDate, end: endDate })
  const orderDeliveryCycle = deliveryStats.avg_days
    ? deliveryStats.avg_days.toFixed(1)
    : 2.5

  // 4. 物流费用率 = 物流费用 / 销售总额 * 100
  // 教学仿真：基于月份生成合理的波动数据
  const monthNum = parseInt(month.split('-')[1])
  const monthSeed = monthNum * 17 + parseInt(month.split('-')[0]) % 100
  // 基准5.5%，波动范围4.8%-6.5%
  let logisticsCostRate = 5.5 + (Math.sin(monthSeed) * 0.8)
  logisticsCostRate = parseFloat(Math.max(4.8, Math.min(6.5, logisticsCostRate)).toFixed(1))

  // 5. 库存损耗率 = 基于月份的模拟数据
  // 基准2.5%，波动范围1.8%-3.2%
  let inventoryLossRate = 2.5 + (Math.cos(monthSeed * 1.3) * 0.7)
  inventoryLossRate = parseFloat(Math.max(1.8, Math.min(3.2, inventoryLossRate)).toFixed(2))

  // 6. 库存周转率 = 基于月份的模拟数据
  // 基准8.5次/年，波动范围7.5-10.5
  let inventoryTurnover = 8.5 + (Math.sin(monthSeed * 0.7) * 1.5)
  inventoryTurnover = parseFloat(Math.max(7.5, Math.min(10.5, inventoryTurnover)).toFixed(1))

  // KPI配置：红线、基准、挑战
  const kpiConfigs = [
    { dimension: '可靠性', name: '订单履约率', weight: 20, redLine: 85, baseline: 93, challenge: 96, actual: parseFloat(orderFulfillmentRate), unit: '%', higherIsBetter: true },
    { dimension: '可靠性', name: '来料合格率', weight: 15, redLine: 80, baseline: 89, challenge: 94, actual: parseFloat(materialQualificationRate), unit: '%', higherIsBetter: true },
    { dimension: '响应性', name: '订单交付周期', weight: 15, redLine: 4.0, baseline: 2.7, challenge: 2.3, actual: parseFloat(orderDeliveryCycle), unit: '天', higherIsBetter: false },
    { dimension: '成本', name: '物流费用率', weight: 18, redLine: 8.0, baseline: 5.8, challenge: 5.0, actual: parseFloat(logisticsCostRate), unit: '%', higherIsBetter: false },
    { dimension: '成本', name: '库存损耗率', weight: 12, redLine: 5.0, baseline: 2.6, challenge: 2.0, actual: parseFloat(inventoryLossRate), unit: '%', higherIsBetter: false },
    { dimension: '资产管理', name: '库存周转率', weight: 20, redLine: 6.0, baseline: 8.9, challenge: 10.0, actual: parseFloat(inventoryTurnover), unit: '次/年', higherIsBetter: true }
  ]

  // 计算每个KPI的得分
  const kpi_details = kpiConfigs.map(cfg => {
    const scoreResult = calculateKpiScore(cfg.actual, cfg.redLine, cfg.baseline, cfg.challenge, cfg.higherIsBetter)
    const weightedScore = (scoreResult.score * cfg.weight / 100).toFixed(2)
    return {
      dimension: cfg.dimension,
      name: cfg.name,
      weight_pct: `${cfg.weight}%`,
      red_line: cfg.redLine,
      baseline: cfg.baseline,
      challenge: cfg.challenge,
      actual: cfg.actual,
      unit: cfg.unit,
      score: parseFloat(scoreResult.score.toFixed(1)),
      weighted_score: parseFloat(weightedScore),
      level: scoreResult.level,
      color: scoreResult.color
    }
  })

  // 计算总分
  const total_score = kpi_details.reduce((sum, kpi) => sum + kpi.weighted_score, 0)

  // 计算维度汇总
  const dimensions = ['可靠性', '响应性', '成本', '资产管理']
  const dimension_summary = {}
  dimensions.forEach(dim => {
    const dimKpis = kpi_details.filter(k => k.dimension === dim)
    const totalWeight = dimKpis.reduce((sum, k) => sum + parseFloat(k.weight_pct), 0)
    const weightedSum = dimKpis.reduce((sum, k) => sum + k.weighted_score, 0)
    const avgScore = totalWeight > 0 ? (weightedSum / totalWeight * 100) : 0
    const scoreResult = avgScore >= 80 ? { level: '良好', color: '#52c41a' }
      : avgScore >= 60 ? { level: '合格', color: '#faad14' }
      : { level: '不合格', color: '#ff4d4f' }
    dimension_summary[dim] = {
      score: parseFloat(avgScore.toFixed(1)),
      level: scoreResult.level,
      color: scoreResult.color
    }
  })

  // 总体评级
  const totalLevel = total_score >= 80 ? '良好' : total_score >= 60 ? '合格' : '不合格'
  const totalColor = total_score >= 80 ? '#52c41a' : total_score >= 60 ? '#faad14' : '#ff4d4f'

  return {
    total_score: parseFloat(total_score.toFixed(1)),
    level: totalLevel,
    color: totalColor,
    dimension_summary,
    kpi_details,
    query_period: { start: startDate, end: endDate }
  }
}

/**
 * 获取KPI报告数据（月度趋势）
 * @param {string} startMonth - 开始月份 YYYY-MM
 * @param {string} endMonth - 结束月份 YYYY-MM
 */
function getKpiReport(startMonth, endMonth) {
  // 生成月份列表
  const months = []
  let [startYear, startMon] = (startMonth || '2025-08').split('-').map(Number)
  const [endYear, endMon] = (endMonth || '2026-01').split('-').map(Number)

  while (startYear < endYear || (startYear === endYear && startMon <= endMon)) {
    months.push(`${startYear}-${String(startMon).padStart(2, '0')}`)
    startMon++
    if (startMon > 12) {
      startMon = 1
      startYear++
    }
  }

  // KPI中文名称到英文字段的映射
  const kpiKeyMap = {
    '订单履约率': 'order_fulfillment_rate',
    '来料合格率': 'incoming_quality_rate',
    '订单交付周期': 'order_delivery_cycle',
    '物流费用率': 'logistics_cost_rate',
    '库存损耗率': 'inventory_loss_rate',
    '库存周转率': 'inventory_turnover'
  }

  // 为每个月份计算KPI并展开到前端期望结构
  const reportData = months.map(month => {
    const dashboard = getKpiDashboard(month)
    // 从 kpi_details 中提取各 KPI 的 actual 值
    const metrics = {}
    dashboard.kpi_details?.forEach(kpi => {
      const key = kpiKeyMap[kpi.name]
      if (key) {
        metrics[key] = Number(kpi.actual) || 0
      }
    })
    return {
      month,
      order_fulfillment_rate: metrics.order_fulfillment_rate ?? 0,
      incoming_quality_rate: metrics.incoming_quality_rate ?? 0,
      order_delivery_cycle: metrics.order_delivery_cycle ?? 0,
      logistics_cost_rate: metrics.logistics_cost_rate ?? 0,
      inventory_loss_rate: metrics.inventory_loss_rate ?? 0,
      inventory_turnover: metrics.inventory_turnover ?? 0,
      total_score: dashboard.total_score,
      level: dashboard.level
    }
  })

  return reportData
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
  // Sales (基础)
  getSalesOrders,
  createSalesOrder,
  // Sales (数据中心)
  getSalesItems,
  getSalesItemsSummary,
  getSalesOrderStatistics,
  getSalesOrdersWithCustomer,
  getSalesOrderById,
  createSalesOrderWithItems,
  updateSalesOrder,
  deleteSalesOrder,
  // Purchases (基础)
  getPurchaseOrders,
  createPurchaseOrder,
  // Purchases (数据中心)
  getPurchaseItems,
  getPurchaseItemsSummary,
  getPurchaseOrderById,
  getPurchaseOrderStatistics,
  getPurchaseOrdersWithSupplier,
  createPurchaseOrderWithItems,
  updatePurchaseOrder,
  deletePurchaseOrder,
  // Inventory
  getInventory,
  getInventorySummary,
  getInventoryWithProduct,
  createInventory,
  updateInventory,
  deleteInventory,
  // Deliveries
  getDeliveries,
  getDeliveriesSummary,
  getDeliveriesWithDetails,
  createDelivery,
  updateDelivery,
  deleteDelivery,
  // Expenses
  getExpenses,
  createExpense,
  getExpensesSummary,
  getExpensesWithDetails,
  updateExpense,
  deleteExpense,
  // KPI
  getKpiSummary,
  getKpiDashboard,
  getKpiReport,
  // 绩效分析导出 (项目七)
  getDeliveryExportData,
  getPurchaseExportData,
  getInventoryExportData,
  getExpenseExportData,
  getPurchaseTotalAmount,
  // Generic
  executeQuery
}
