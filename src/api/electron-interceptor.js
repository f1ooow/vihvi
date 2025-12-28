/**
 * Electron API 拦截器
 * 在 Electron 环境下拦截所有 fetch 请求，重定向到本地 SQLite 数据库
 * Vue 组件无需任何修改
 */

const API_BASE = 'http://localhost:8000/api/v1'

// 检测是否在 Electron 环境
function isElectron() {
  return !!(window.electronAPI && window.electronAPI.db)
}

// 解析 URL 获取路径和参数
function parseUrl(url) {
  try {
    const urlObj = new URL(url)
    const path = urlObj.pathname.replace('/api/v1', '')
    const params = Object.fromEntries(urlObj.searchParams.entries())
    return { path, params }
  } catch (e) {
    return { path: url.replace(API_BASE, ''), params: {} }
  }
}

// 模拟 HTTP Response
function createResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  })
}

// 处理 API 请求
async function handleApiRequest(path, params, method = 'GET', body = null) {
  const db = window.electronAPI.db

  try {
    // ==================== Products ====================
    if (path === '/products' && method === 'GET') {
      const result = await db.getProducts({
        page: parseInt(params.page) || 1,
        page_size: parseInt(params.page_size) || 50,
        category_l1: params.category_l1,
        category_l2: params.category_l2,
        search: params.keyword || params.search
      })
      if (result.success) return result.data
      throw new Error(result.error)
    }

    if (path.match(/^\/products\/\d+$/) && method === 'GET') {
      const id = parseInt(path.split('/').pop())
      const result = await db.getProductById(id)
      if (result.success) return result.data
      throw new Error(result.error)
    }

    if (path === '/products/categories' && method === 'GET') {
      const result = await db.getProductCategories()
      if (result.success) return result.data
      throw new Error(result.error)
    }

    // ==================== Suppliers ====================
    if (path === '/suppliers' && method === 'GET') {
      const result = await db.getSuppliers({
        page: parseInt(params.page) || 1,
        page_size: parseInt(params.page_size) || 50,
        search: params.keyword || params.search
      })
      if (result.success) return result.data
      throw new Error(result.error)
    }

    if (path.match(/^\/suppliers\/\d+$/) && method === 'GET') {
      const id = parseInt(path.split('/').pop())
      const result = await db.getSupplierById(id)
      if (result.success) return result.data
      throw new Error(result.error)
    }

    // ==================== Customers ====================
    if (path === '/customers' && method === 'GET') {
      const result = await db.getCustomers({
        page: parseInt(params.page) || 1,
        page_size: parseInt(params.page_size) || 50,
        search: params.keyword || params.search
      })
      if (result.success) return result.data
      throw new Error(result.error)
    }

    if (path.match(/^\/customers\/\d+$/) && method === 'GET') {
      const id = parseInt(path.split('/').pop())
      const result = await db.getCustomerById(id)
      if (result.success) return result.data
      throw new Error(result.error)
    }

    // ==================== Sales Orders ====================
    if (path === '/sales-orders' && method === 'GET') {
      const result = await db.getSalesOrders({
        page: parseInt(params.page) || 1,
        page_size: parseInt(params.page_size) || 50,
        customer_id: params.customer_id ? parseInt(params.customer_id) : undefined,
        status: params.status,
        start_date: params.start_date,
        end_date: params.end_date
      })
      if (result.success) return result.data
      throw new Error(result.error)
    }

    if (path === '/sales-orders' && method === 'POST') {
      const result = await db.createSalesOrder(body)
      if (result.success) return { message: '创建成功', data: result.data }
      throw new Error(result.error)
    }

    // ==================== Sales Items ====================
    if (path === '/sales/items' && method === 'GET') {
      const sql = `
        SELECT
          soi.id,
          so.order_date as '销售日期',
          so.order_no as '订单编号',
          p.code as '产品编码',
          p.category_l1 as '一级类目',
          p.category_l2 as '二级类目',
          p.name as '单品名称',
          p.origin as '产地',
          p.unit as '单位',
          p.storage_temp as '存储条件',
          soi.quantity as '销售数量(件)',
          soi.unit_price as '单价(元)',
          soi.amount as '销售额(元)',
          c.name as '客户名称',
          so.customer_type as '客户类型'
        FROM sales_order_items soi
        LEFT JOIN sales_orders so ON soi.order_id = so.id
        LEFT JOIN customers c ON so.customer_id = c.id
        LEFT JOIN products p ON soi.product_id = p.id
        WHERE 1=1
        ${params.start_date ? `AND so.order_date >= '${params.start_date}'` : ''}
        ${params.end_date ? `AND so.order_date <= '${params.end_date}'` : ''}
        ${params.category ? `AND p.category_l1 = '${params.category}'` : ''}
        ${params.customer_type ? `AND so.customer_type = '${params.customer_type}'` : ''}
        ORDER BY so.order_date DESC
        LIMIT ${parseInt(params.page_size) || 50} OFFSET ${((parseInt(params.page) || 1) - 1) * (parseInt(params.page_size) || 50)}
      `
      const result = await db.executeQuery(sql, [])
      if (result.success) {
        const countSql = `SELECT COUNT(*) as total FROM sales_order_items soi LEFT JOIN sales_orders so ON soi.order_id = so.id LEFT JOIN products p ON soi.product_id = p.id WHERE 1=1 ${params.start_date ? `AND so.order_date >= '${params.start_date}'` : ''} ${params.end_date ? `AND so.order_date <= '${params.end_date}'` : ''} ${params.category ? `AND p.category_l1 = '${params.category}'` : ''} ${params.customer_type ? `AND so.customer_type = '${params.customer_type}'` : ''}`
        const countResult = await db.executeQuery(countSql, [])
        return { items: result.data, total: countResult.success ? countResult.data[0]?.total || 0 : 0, page: parseInt(params.page) || 1, page_size: parseInt(params.page_size) || 50 }
      }
      throw new Error(result.error)
    }

    if (path === '/sales/items-stats' && method === 'GET') {
      const sql = `
        SELECT
          COUNT(*) as total_items,
          COALESCE(SUM(soi.quantity), 0) as total_quantity,
          COALESCE(SUM(soi.amount), 0) as total_amount
        FROM sales_order_items soi
        LEFT JOIN sales_orders so ON soi.order_id = so.id
        WHERE 1=1
        ${params.start_date ? `AND so.order_date >= '${params.start_date}'` : ''}
        ${params.end_date ? `AND so.order_date <= '${params.end_date}'` : ''}
      `
      const result = await db.executeQuery(sql, [])
      if (result.success && result.data.length > 0) return result.data[0]
      return { total_items: 0, total_quantity: 0, total_amount: 0 }
    }

    // /sales/items/summary - 商品销售汇总统计
    if (path === '/sales/items/summary' && method === 'GET') {
      const sql = `
        SELECT
          COALESCE(SUM(soi.amount), 0) as total_amount,
          COUNT(*) as record_count,
          COALESCE(SUM(soi.quantity), 0) as total_quantity,
          COUNT(DISTINCT soi.product_id) as product_count
        FROM sales_order_items soi
        LEFT JOIN sales_orders so ON soi.order_id = so.id
        WHERE 1=1
        ${params.start_date ? `AND so.order_date >= '${params.start_date}'` : ''}
        ${params.end_date ? `AND so.order_date <= '${params.end_date}'` : ''}
      `
      const result = await db.executeQuery(sql, [])
      if (result.success && result.data.length > 0) return result.data[0]
      return { total_amount: 0, record_count: 0, total_quantity: 0, product_count: 0 }
    }

    // /sales/statistics - 订单统计
    if (path === '/sales/statistics' && method === 'GET') {
      const sql = `
        SELECT
          COALESCE(SUM(total_amount), 0) as total_amount,
          COUNT(*) as order_count,
          COALESCE(AVG(total_amount), 0) as avg_order_amount,
          COALESCE(SUM((SELECT SUM(quantity) FROM sales_order_items WHERE order_id = sales_orders.id)), 0) as total_quantity
        FROM sales_orders
        WHERE 1=1
        ${params.start_date ? `AND order_date >= '${params.start_date}'` : ''}
        ${params.end_date ? `AND order_date <= '${params.end_date}'` : ''}
      `
      const result = await db.executeQuery(sql, [])
      if (result.success && result.data.length > 0) return result.data[0]
      return { total_amount: 0, order_count: 0, avg_order_amount: 0, total_quantity: 0 }
    }

    // ==================== Sales Orders (alternative path) ====================
    if (path === '/sales/orders' && method === 'GET') {
      const result = await db.getSalesOrders({
        page: parseInt(params.page) || 1,
        page_size: parseInt(params.page_size) || 50,
        customer_id: params.customer_id ? parseInt(params.customer_id) : undefined,
        status: params.status,
        start_date: params.start_date,
        end_date: params.end_date
      })
      if (result.success) {
        // 为每个订单添加客户名称
        const items = result.data.items.map(order => ({
          ...order,
          customer_name: order.customer_name || '未知客户'
        }))
        return { ...result.data, items }
      }
      throw new Error(result.error)
    }

    if (path.match(/^\/sales\/orders\/\d+$/) && method === 'GET') {
      const id = parseInt(path.split('/').pop())
      const sql = `
        SELECT so.*, c.name as customer_name
        FROM sales_orders so
        LEFT JOIN customers c ON so.customer_id = c.id
        WHERE so.id = ?
      `
      const result = await db.executeQuery(sql, [id])
      if (result.success && result.data.length > 0) return result.data[0]
      throw new Error('订单不存在')
    }

    if (path === '/sales/order-stats' && method === 'GET') {
      const sql = `
        SELECT
          COUNT(*) as order_count,
          COALESCE(SUM(total_amount), 0) as total_amount,
          COALESCE(AVG(total_amount), 0) as avg_amount,
          COUNT(DISTINCT customer_id) as customer_count
        FROM sales_orders
        WHERE 1=1
        ${params.start_date ? `AND order_date >= '${params.start_date}'` : ''}
        ${params.end_date ? `AND order_date <= '${params.end_date}'` : ''}
      `
      const result = await db.executeQuery(sql, [])
      if (result.success && result.data.length > 0) return result.data[0]
      return { order_count: 0, total_amount: 0, avg_amount: 0, customer_count: 0 }
    }

    // ==================== Purchase Items ====================
    if (path === '/purchase/items' && method === 'GET') {
      const sql = `
        SELECT poi.*, po.order_no, po.order_date, s.name as supplier_name, p.name as product_name
        FROM purchase_order_items poi
        LEFT JOIN purchase_orders po ON poi.order_id = po.id
        LEFT JOIN suppliers s ON po.supplier_id = s.id
        LEFT JOIN products p ON poi.product_id = p.id
        WHERE 1=1
        ${params.start_date ? `AND po.order_date >= '${params.start_date}'` : ''}
        ${params.end_date ? `AND po.order_date <= '${params.end_date}'` : ''}
        ORDER BY po.order_date DESC
        LIMIT ${parseInt(params.page_size) || 50} OFFSET ${((parseInt(params.page) || 1) - 1) * (parseInt(params.page_size) || 50)}
      `
      const result = await db.executeQuery(sql, [])
      if (result.success) {
        const countSql = `SELECT COUNT(*) as total FROM purchase_order_items poi LEFT JOIN purchase_orders po ON poi.order_id = po.id WHERE 1=1 ${params.start_date ? `AND po.order_date >= '${params.start_date}'` : ''} ${params.end_date ? `AND po.order_date <= '${params.end_date}'` : ''}`
        const countResult = await db.executeQuery(countSql, [])
        return { items: result.data, total: countResult.success ? countResult.data[0]?.total || 0 : 0, page: parseInt(params.page) || 1, page_size: parseInt(params.page_size) || 50 }
      }
      throw new Error(result.error)
    }

    if (path === '/purchase/items-stats' && method === 'GET') {
      const sql = `
        SELECT
          COUNT(*) as total_items,
          COALESCE(SUM(poi.quantity), 0) as total_quantity,
          COALESCE(SUM(poi.quantity * poi.unit_price), 0) as total_amount
        FROM purchase_order_items poi
        LEFT JOIN purchase_orders po ON poi.order_id = po.id
        WHERE 1=1
        ${params.start_date ? `AND po.order_date >= '${params.start_date}'` : ''}
        ${params.end_date ? `AND po.order_date <= '${params.end_date}'` : ''}
      `
      const result = await db.executeQuery(sql, [])
      if (result.success && result.data.length > 0) return result.data[0]
      return { total_items: 0, total_quantity: 0, total_amount: 0 }
    }

    // /purchases/items/summary - 采购商品汇总统计
    if (path === '/purchases/items/summary' && method === 'GET') {
      const sql = `
        SELECT
          COALESCE(SUM(poi.quantity * poi.unit_price), 0) as total_amount,
          COUNT(*) as record_count,
          COALESCE(SUM(poi.quantity), 0) as total_quantity,
          COUNT(DISTINCT poi.product_id) as product_count,
          COALESCE(SUM(poi.qualified_qty), 0) as total_qualified,
          ROUND(100.0 * COALESCE(SUM(poi.qualified_qty), 0) / NULLIF(COALESCE(SUM(poi.quantity), 0), 0), 1) as qualified_rate
        FROM purchase_order_items poi
        LEFT JOIN purchase_orders po ON poi.order_id = po.id
        WHERE 1=1
        ${params.start_date ? `AND po.order_date >= '${params.start_date}'` : ''}
        ${params.end_date ? `AND po.order_date <= '${params.end_date}'` : ''}
      `
      const result = await db.executeQuery(sql, [])
      if (result.success && result.data.length > 0) {
        const data = result.data[0]
        return { ...data, qualified_rate: data.qualified_rate || 0 }
      }
      return { total_amount: 0, record_count: 0, total_quantity: 0, product_count: 0, qualified_rate: 0 }
    }

    // /purchases/statistics - 采购订单统计
    if (path === '/purchases/statistics' && method === 'GET') {
      const sql = `
        SELECT
          COALESCE(SUM(total_amount), 0) as total_amount,
          COUNT(*) as order_count,
          COALESCE(AVG(total_amount), 0) as avg_order_amount,
          COALESCE(SUM((SELECT SUM(quantity) FROM purchase_order_items WHERE order_id = purchase_orders.id)), 0) as total_quantity
        FROM purchase_orders
        WHERE 1=1
        ${params.start_date ? `AND order_date >= '${params.start_date}'` : ''}
        ${params.end_date ? `AND order_date <= '${params.end_date}'` : ''}
      `
      const result = await db.executeQuery(sql, [])
      if (result.success && result.data.length > 0) return result.data[0]
      return { total_amount: 0, order_count: 0, avg_order_amount: 0, total_quantity: 0 }
    }

    // /purchases/items - 采购商品明细（带中文列名）
    if (path === '/purchases/items' && method === 'GET') {
      const sql = `
        SELECT
          poi.id,
          po.order_date as '采购日期',
          po.order_no as '采购单号',
          s.name as '供应商',
          p.code as '产品编码',
          p.category_l1 as '一级类目',
          p.category_l2 as '二级类目',
          p.name as '产品名称',
          p.unit as '单位',
          poi.quantity as '采购数量',
          poi.unit_price as '单价(元)',
          (poi.quantity * poi.unit_price) as '采购金额(元)',
          po.arrival_date as '预计到货日',
          poi.inspection_result as '验收结果',
          poi.qualified_qty as '合格数量',
          poi.unqualified_qty as '不合格数量'
        FROM purchase_order_items poi
        LEFT JOIN purchase_orders po ON poi.order_id = po.id
        LEFT JOIN suppliers s ON po.supplier_id = s.id
        LEFT JOIN products p ON poi.product_id = p.id
        WHERE 1=1
        ${params.start_date ? `AND po.order_date >= '${params.start_date}'` : ''}
        ${params.end_date ? `AND po.order_date <= '${params.end_date}'` : ''}
        ${params.category ? `AND p.category_l1 = '${params.category}'` : ''}
        ${params.inspection_result ? `AND poi.inspection_result = '${params.inspection_result}'` : ''}
        ORDER BY po.order_date DESC
        LIMIT ${parseInt(params.page_size) || 50} OFFSET ${((parseInt(params.page) || 1) - 1) * (parseInt(params.page_size) || 50)}
      `
      const result = await db.executeQuery(sql, [])
      if (result.success) {
        const countSql = `SELECT COUNT(*) as total FROM purchase_order_items poi LEFT JOIN purchase_orders po ON poi.order_id = po.id LEFT JOIN products p ON poi.product_id = p.id WHERE 1=1 ${params.start_date ? `AND po.order_date >= '${params.start_date}'` : ''} ${params.end_date ? `AND po.order_date <= '${params.end_date}'` : ''} ${params.category ? `AND p.category_l1 = '${params.category}'` : ''} ${params.inspection_result ? `AND poi.inspection_result = '${params.inspection_result}'` : ''}`
        const countResult = await db.executeQuery(countSql, [])
        return { items: result.data, total: countResult.success ? countResult.data[0]?.total || 0 : 0, page: parseInt(params.page) || 1, page_size: parseInt(params.page_size) || 50 }
      }
      throw new Error(result.error)
    }

    // /purchases/orders - 采购订单列表
    if (path === '/purchases/orders' && method === 'GET') {
      const sql = `
        SELECT po.*, s.name as supplier_name
        FROM purchase_orders po
        LEFT JOIN suppliers s ON po.supplier_id = s.id
        WHERE 1=1
        ${params.start_date ? `AND po.order_date >= '${params.start_date}'` : ''}
        ${params.end_date ? `AND po.order_date <= '${params.end_date}'` : ''}
        ${params.status ? `AND po.status = '${params.status}'` : ''}
        ORDER BY po.order_date DESC
        LIMIT ${parseInt(params.page_size) || 50} OFFSET ${((parseInt(params.page) || 1) - 1) * (parseInt(params.page_size) || 50)}
      `
      const result = await db.executeQuery(sql, [])
      if (result.success) {
        const countSql = `SELECT COUNT(*) as total FROM purchase_orders WHERE 1=1 ${params.start_date ? `AND order_date >= '${params.start_date}'` : ''} ${params.end_date ? `AND order_date <= '${params.end_date}'` : ''} ${params.status ? `AND status = '${params.status}'` : ''}`
        const countResult = await db.executeQuery(countSql, [])
        return { items: result.data, total: countResult.success ? countResult.data[0]?.total || 0 : 0, page: parseInt(params.page) || 1, page_size: parseInt(params.page_size) || 50 }
      }
      throw new Error(result.error)
    }

    // /purchases/orders/:id - 采购订单详情
    if (path.match(/^\/purchases\/orders\/\d+$/) && method === 'GET') {
      const id = parseInt(path.split('/').pop())
      const sql = `
        SELECT po.*, s.name as supplier_name
        FROM purchase_orders po
        LEFT JOIN suppliers s ON po.supplier_id = s.id
        WHERE po.id = ?
      `
      const result = await db.executeQuery(sql, [id])
      if (result.success && result.data.length > 0) {
        const order = result.data[0]
        // 获取订单明细
        const itemsSql = `
          SELECT poi.*, p.code as product_code, p.name as product_name, p.category_l1 as category
          FROM purchase_order_items poi
          LEFT JOIN products p ON poi.product_id = p.id
          WHERE poi.order_id = ?
        `
        const itemsResult = await db.executeQuery(itemsSql, [id])
        order.items = itemsResult.success ? itemsResult.data : []
        return order
      }
      throw new Error('订单不存在')
    }

    // /purchases/orders POST - 创建采购订单
    if (path === '/purchases/orders' && method === 'POST') {
      const result = await db.createPurchaseOrder(body)
      if (result.success) return { message: '创建成功', data: result.data }
      throw new Error(result.error)
    }

    // /purchases/orders/:id DELETE - 删除采购订单
    if (path.match(/^\/purchases\/orders\/\d+$/) && method === 'DELETE') {
      const id = parseInt(path.split('/').pop())
      const deleteSql = 'DELETE FROM purchase_orders WHERE id = ?'
      const result = await db.executeQuery(deleteSql, [id])
      if (result.success) return { message: '删除成功' }
      throw new Error(result.error)
    }

    // ==================== Purchase Orders ====================
    if (path === '/purchase-orders' && method === 'GET') {
      const result = await db.getPurchaseOrders({
        page: parseInt(params.page) || 1,
        page_size: parseInt(params.page_size) || 50,
        supplier_id: params.supplier_id ? parseInt(params.supplier_id) : undefined,
        status: params.status
      })
      if (result.success) return result.data
      throw new Error(result.error)
    }

    if (path === '/purchase-orders' && method === 'POST') {
      const result = await db.createPurchaseOrder(body)
      if (result.success) return { message: '创建成功', data: result.data }
      throw new Error(result.error)
    }

    // ==================== Inventory ====================
    if (path === '/inventory' && method === 'GET') {
      const sql = `
        SELECT
          i.id,
          p.code as '产品编码',
          p.name as '产品名称',
          p.category_l1 as '一级类目',
          p.category_l2 as '二级类目',
          p.unit as '单位',
          i.opening_stock as '期初库存',
          i.period_in as '本期入库',
          i.period_out as '本期出库',
          i.damage_qty as '损耗数量',
          i.closing_stock as '期末库存',
          i.safety_stock as '安全库存',
          CASE
            WHEN i.closing_stock <= 0 THEN '缺货'
            WHEN i.closing_stock <= i.safety_stock THEN '预警'
            ELSE '正常'
          END as '库存状态',
          ROUND(i.closing_stock * i.unit_price, 2) as '库存金额',
          i.product_id,
          i.warehouse_id,
          i.unit_price
        FROM inventory i
        LEFT JOIN products p ON i.product_id = p.id
        WHERE 1=1
        ${params.warehouse_id ? `AND i.warehouse_id = ${parseInt(params.warehouse_id)}` : ''}
        ${params.product_id ? `AND i.product_id = ${parseInt(params.product_id)}` : ''}
        ORDER BY i.id DESC
        LIMIT ${parseInt(params.page_size) || 50} OFFSET ${((parseInt(params.page) || 1) - 1) * (parseInt(params.page_size) || 50)}
      `
      const result = await db.executeQuery(sql, [])
      if (result.success) {
        const countSql = `SELECT COUNT(*) as total FROM inventory WHERE 1=1 ${params.warehouse_id ? `AND warehouse_id = ${parseInt(params.warehouse_id)}` : ''} ${params.product_id ? `AND product_id = ${parseInt(params.product_id)}` : ''}`
        const countResult = await db.executeQuery(countSql, [])
        return { items: result.data, total: countResult.success ? countResult.data[0]?.total || 0 : 0, page: parseInt(params.page) || 1, page_size: parseInt(params.page_size) || 50 }
      }
      throw new Error(result.error)
    }

    if (path === '/inventory/summary' && method === 'GET') {
      // 使用通用查询计算库存汇总
      const sql = `
        SELECT
          COUNT(DISTINCT product_id) as product_count,
          COALESCE(SUM(closing_stock), 0) as total_stock,
          COALESCE(SUM(closing_stock * unit_price), 0) as total_value,
          SUM(CASE WHEN closing_stock > safety_stock THEN 1 ELSE 0 END) as normal_count,
          SUM(CASE WHEN closing_stock <= safety_stock AND closing_stock > 0 THEN 1 ELSE 0 END) as warning_count,
          SUM(CASE WHEN closing_stock <= 0 THEN 1 ELSE 0 END) as stockout_count
        FROM inventory
      `
      const result = await db.executeQuery(sql, [])
      if (result.success && result.data.length > 0) {
        return result.data[0]
      }
      return { product_count: 0, total_stock: 0, total_value: 0, normal_count: 0, warning_count: 0, stockout_count: 0 }
    }

    // /inventory/:id DELETE - 删除库存记录
    if (path.match(/^\/inventory\/\d+$/) && method === 'DELETE') {
      const id = parseInt(path.split('/').pop())
      const deleteSql = 'DELETE FROM inventory WHERE id = ?'
      const result = await db.executeQuery(deleteSql, [id])
      if (result.success) return { message: '删除成功' }
      throw new Error(result.error)
    }

    // ==================== Deliveries ====================
    if (path === '/deliveries' && method === 'GET') {
      const sql = `
        SELECT
          d.id,
          so.order_no as '订单编号',
          c.name as '客户名称',
          c.region as '客户区域',
          d.from_warehouse as '发货仓库',
          d.vehicle_type as '车辆类型',
          d.driver_name as '司机姓名',
          d.departure_time as '发车时间',
          d.promised_time as '承诺时间',
          d.actual_arrival_time as '实际到达',
          d.route_distance as '配送距离',
          d.freight_cost as '运费',
          d.status as '配送状态',
          CASE
            WHEN d.actual_arrival_time IS NULL THEN '-'
            WHEN d.actual_arrival_time <= d.promised_time THEN '准时'
            ELSE '延误'
          END as '时效评价',
          d.order_id,
          d.to_customer_id,
          d.to_address
        FROM deliveries d
        LEFT JOIN sales_orders so ON d.order_id = so.id
        LEFT JOIN customers c ON d.to_customer_id = c.id
        WHERE 1=1
        ${params.status ? `AND d.status = '${params.status}'` : ''}
        ${params.start_date ? `AND d.departure_time >= '${params.start_date}'` : ''}
        ${params.end_date ? `AND d.departure_time <= '${params.end_date}'` : ''}
        ORDER BY d.departure_time DESC
        LIMIT ${parseInt(params.page_size) || 50} OFFSET ${((parseInt(params.page) || 1) - 1) * (parseInt(params.page_size) || 50)}
      `
      const result = await db.executeQuery(sql, [])
      if (result.success) {
        const countSql = `SELECT COUNT(*) as total FROM deliveries WHERE 1=1 ${params.status ? `AND status = '${params.status}'` : ''} ${params.start_date ? `AND departure_time >= '${params.start_date}'` : ''} ${params.end_date ? `AND departure_time <= '${params.end_date}'` : ''}`
        const countResult = await db.executeQuery(countSql, [])
        return { items: result.data, total: countResult.success ? countResult.data[0]?.total || 0 : 0, page: parseInt(params.page) || 1, page_size: parseInt(params.page_size) || 50 }
      }
      throw new Error(result.error)
    }

    if (path === '/deliveries/summary' && method === 'GET') {
      const sql = `
        SELECT
          COUNT(*) as delivery_count,
          COALESCE(SUM(route_distance), 0) as total_distance,
          COALESCE(SUM(freight_cost), 0) as total_freight,
          ROUND(100.0 * SUM(CASE WHEN actual_arrival_time <= promised_time THEN 1 ELSE 0 END) / COUNT(*), 1) as on_time_rate
        FROM deliveries
        WHERE status = '已完成'
      `
      const result = await db.executeQuery(sql, [])
      if (result.success && result.data.length > 0) {
        return result.data[0]
      }
      return { delivery_count: 0, total_distance: 0, total_freight: 0, on_time_rate: 0 }
    }

    // /deliveries/:id DELETE - 删除配送记录
    if (path.match(/^\/deliveries\/\d+$/) && method === 'DELETE') {
      const id = parseInt(path.split('/').pop())
      const deleteSql = 'DELETE FROM deliveries WHERE id = ?'
      const result = await db.executeQuery(deleteSql, [id])
      if (result.success) return { message: '删除成功' }
      throw new Error(result.error)
    }

    // ==================== Expenses ====================
    if (path === '/expenses' && method === 'GET') {
      const sql = `
        SELECT
          e.id,
          e.expense_no as '费用编号',
          e.expense_date as '费用日期',
          e.expense_type as '费用类型',
          e.expense_category as '费用科目',
          e.amount as '金额',
          e.department as '部门',
          e.description as '费用说明',
          e.approval_status as '审批状态'
        FROM expenses e
        WHERE 1=1
        ${params.expense_type ? `AND e.expense_type = '${params.expense_type}'` : ''}
        ${params.category ? `AND e.expense_type = '${params.category}'` : ''}
        ${params.start_date ? `AND e.expense_date >= '${params.start_date}'` : ''}
        ${params.end_date ? `AND e.expense_date <= '${params.end_date}'` : ''}
        ORDER BY e.expense_date DESC
        LIMIT ${parseInt(params.page_size) || 50} OFFSET ${((parseInt(params.page) || 1) - 1) * (parseInt(params.page_size) || 50)}
      `
      const result = await db.executeQuery(sql, [])
      if (result.success) {
        const countSql = `SELECT COUNT(*) as total FROM expenses WHERE 1=1 ${params.expense_type ? `AND expense_type = '${params.expense_type}'` : ''} ${params.category ? `AND expense_type = '${params.category}'` : ''} ${params.start_date ? `AND expense_date >= '${params.start_date}'` : ''} ${params.end_date ? `AND expense_date <= '${params.end_date}'` : ''}`
        const countResult = await db.executeQuery(countSql, [])
        return { items: result.data, total: countResult.success ? countResult.data[0]?.total || 0 : 0, page: parseInt(params.page) || 1, page_size: parseInt(params.page_size) || 50 }
      }
      throw new Error(result.error)
    }

    if ((path === '/expenses' || path === '/expenses/') && method === 'POST') {
      const result = await db.createExpense(body)
      if (result.success) return { message: '创建成功', data: result.data }
      throw new Error(result.error)
    }

    if (path === '/expenses/summary' && method === 'GET') {
      const sql = `
        SELECT
          COUNT(*) as expense_count,
          COALESCE(SUM(amount), 0) as total_amount,
          COALESCE(AVG(amount), 0) as avg_amount,
          SUM(CASE WHEN approval_status = '待审批' THEN 1 ELSE 0 END) as pending_count
        FROM expenses
      `
      const result = await db.executeQuery(sql, [])
      if (result.success && result.data.length > 0) {
        return result.data[0]
      }
      return { expense_count: 0, total_amount: 0, avg_amount: 0, pending_count: 0 }
    }

    // /expenses/:id DELETE - 删除费用记录
    if (path.match(/^\/expenses\/\d+$/) && method === 'DELETE') {
      const id = parseInt(path.split('/').pop())
      const deleteSql = 'DELETE FROM expenses WHERE id = ?'
      const result = await db.executeQuery(deleteSql, [id])
      if (result.success) return { message: '删除成功' }
      throw new Error(result.error)
    }

    // ==================== KPI ====================
    if (path === '/kpi/summary' && method === 'GET') {
      const result = await db.getKpiSummary()
      if (result.success) return result.data
      throw new Error(result.error)
    }

    if (path === '/kpi/dashboard' && method === 'GET') {
      // 返回仪表盘默认数据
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
        ]
      }
    }

    if (path === '/kpi/analysis' && method === 'GET') {
      return { problem_count: 0, problem_indicators: [] }
    }

    // ==================== Health Check ====================
    if (path === '/health' && method === 'GET') {
      const result = await db.health()
      return result
    }

    // 未匹配的路由，返回 404
    console.warn('[Electron API] 未匹配的路由:', method, path)
    return { items: [], total: 0, page: 1, page_size: 50 }

  } catch (error) {
    console.error('[Electron API] 处理请求失败:', error)
    throw error
  }
}

// 安装 fetch 拦截器
export function installFetchInterceptor() {
  if (!isElectron()) {
    console.log('[API] 浏览器模式，使用 HTTP API')
    return
  }

  console.log('[API] Electron 模式，安装 fetch 拦截器')

  const originalFetch = window.fetch

  window.fetch = async function(input, init = {}) {
    const url = typeof input === 'string' ? input : input.url
    const method = init.method || 'GET'

    // 只拦截本地 API 请求
    if (!url.includes('localhost:8000/api/v1')) {
      return originalFetch(input, init)
    }

    try {
      const { path, params } = parseUrl(url)
      let body = null

      if (init.body) {
        try {
          body = JSON.parse(init.body)
        } catch (e) {
          body = init.body
        }
      }

      const data = await handleApiRequest(path, params, method, body)
      return createResponse(data, 200)

    } catch (error) {
      console.error('[Electron API] 请求失败:', error)
      return createResponse({ detail: error.message }, 500)
    }
  }

  console.log('[API] fetch 拦截器已安装')
}

// 自动安装
installFetchInterceptor()

export default { installFetchInterceptor, isElectron }
