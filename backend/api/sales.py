"""
销售API路由 - 适配主表+明细表结构
"""
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional, List
from database import execute_query, execute_insert, execute_update, execute_delete

router = APIRouter()

# ==================== 数据模型 ====================
class SalesOrderItem(BaseModel):
    product_id: int
    quantity: int
    unit_price: float

class SalesOrderCreate(BaseModel):
    customer_id: int
    order_date: str
    delivery_date: Optional[str] = None
    status: str = "待处理"
    customer_type: str
    freight_cost: float = 0
    items: List[SalesOrderItem]

class SalesOrderUpdate(BaseModel):
    customer_id: Optional[int] = None
    order_date: Optional[str] = None
    delivery_date: Optional[str] = None
    actual_delivery_date: Optional[str] = None
    status: Optional[str] = None
    customer_type: Optional[str] = None
    freight_cost: Optional[float] = None
    items: Optional[List[SalesOrderItem]] = None  # 订单明细，如果提供则更新明细

@router.get("/orders")
async def get_sales_orders(
    status: Optional[str] = None,
    customer_type: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=10000)
):
    """获取销售订单列表"""
    offset = (page - 1) * page_size

    conditions = []
    params = []

    if status:
        conditions.append("so.status = ?")
        params.append(status)

    if customer_type:
        conditions.append("so.customer_type = ?")
        params.append(customer_type)

    if start_date:
        conditions.append("so.order_date >= ?")
        params.append(start_date)

    if end_date:
        conditions.append("so.order_date <= ?")
        params.append(end_date)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM sales_orders so{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"""
        SELECT so.*, c.name as customer_name
        FROM sales_orders so
        LEFT JOIN customers c ON so.customer_id = c.id
        {where_clause}
        ORDER BY so.order_date DESC, so.id DESC
        LIMIT ? OFFSET ?
    """
    params.extend([page_size, offset])
    orders = execute_query(query, params)

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "items": [dict(o) for o in orders]
    }

@router.get("/with-customer")
async def get_sales_orders_with_customer(
    status: Optional[str] = None,
    customer_type: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=10000)
):
    """获取销售订单列表（含客户信息）- 兼容前端调用"""
    return await get_sales_orders(status, customer_type, start_date, end_date, page, page_size)

@router.get("/statistics")
async def get_sales_statistics(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
):
    """获取销售统计数据"""
    conditions = []
    params = []

    if start_date:
        conditions.append("order_date >= ?")
        params.append(start_date)
    if end_date:
        conditions.append("order_date <= ?")
        params.append(end_date)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    stats = execute_query(f"""
        SELECT
            COUNT(*) as order_count,
            SUM(total_amount) as total_amount,
            AVG(total_amount) as avg_order_amount
        FROM sales_orders{where_clause}
    """, params if params else None, fetch_one=True)

    # 获取商品数量统计（从明细表）
    item_stats = execute_query(f"""
        SELECT SUM(soi.quantity) as total_quantity
        FROM sales_order_items soi
        JOIN sales_orders so ON soi.order_id = so.id
        {where_clause}
    """, params if params else None, fetch_one=True)

    result = dict(stats)
    result["total_quantity"] = item_stats["total_quantity"] or 0
    return result

@router.get("/trends")
async def get_sales_trends(
    period: str = Query("daily", regex="^(daily|weekly|monthly)$"),
    limit: int = Query(30, ge=1, le=365)
):
    """获取销售趋势数据"""
    if period == "daily":
        group_format = "%Y-%m-%d"
    elif period == "weekly":
        group_format = "%Y-W%W"
    else:
        group_format = "%Y-%m"

    query = f"""
        SELECT
            strftime('{group_format}', order_date) as period,
            COUNT(*) as order_count,
            SUM(total_amount) as total_amount
        FROM sales_orders
        GROUP BY strftime('{group_format}', order_date)
        ORDER BY period DESC
        LIMIT ?
    """
    trends = execute_query(query, (limit,))
    return [dict(t) for t in reversed(trends)]

@router.get("/by-category")
async def get_sales_by_category():
    """按产品分类统计销售"""
    query = """
        SELECT
            p.category_l1 as category,
            COUNT(DISTINCT so.id) as order_count,
            SUM(soi.quantity) as total_quantity,
            SUM(soi.amount) as total_amount
        FROM sales_orders so
        JOIN sales_order_items soi ON so.id = soi.order_id
        JOIN products p ON soi.product_id = p.id
        GROUP BY p.category_l1
        ORDER BY total_amount DESC
    """
    data = execute_query(query)
    return [dict(d) for d in data]

@router.get("/by-customer-type")
async def get_sales_by_customer_type():
    """按客户类型统计销售"""
    query = """
        SELECT
            customer_type,
            COUNT(*) as order_count,
            SUM(total_amount) as total_amount
        FROM sales_orders
        GROUP BY customer_type
        ORDER BY total_amount DESC
    """
    data = execute_query(query)
    return [dict(d) for d in data]

@router.get("/orders/{order_id}")
async def get_order(order_id: int):
    """获取订单详情（含明细）"""
    # 获取订单主信息
    query = """
        SELECT so.*, c.name as customer_name
        FROM sales_orders so
        LEFT JOIN customers c ON so.customer_id = c.id
        WHERE so.id = ?
    """
    order = execute_query(query, (order_id,), fetch_one=True)
    if not order:
        raise HTTPException(status_code=404, detail="订单不存在")

    # 获取订单明细
    items_query = """
        SELECT soi.*, p.name as product_name, p.code as product_code, p.category_l1 as category
        FROM sales_order_items soi
        LEFT JOIN products p ON soi.product_id = p.id
        WHERE soi.order_id = ?
    """
    items = execute_query(items_query, (order_id,))

    result = dict(order)
    result["items"] = [dict(item) for item in items]
    return result

@router.get("/items")
async def get_sales_items(
    category: Optional[str] = None,
    category_l2: Optional[str] = None,
    customer_type: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=10000)
):
    """获取商品销售明细（教材格式：日期、品类、单品、数量、单价、销售额、客户类型）"""
    offset = (page - 1) * page_size

    conditions = []
    params = []

    if category:
        conditions.append("p.category_l1 = ?")
        params.append(category)

    if category_l2:
        conditions.append("p.category_l2 = ?")
        params.append(category_l2)

    if customer_type:
        conditions.append("so.customer_type = ?")
        params.append(customer_type)

    if start_date:
        conditions.append("so.order_date >= ?")
        params.append(start_date)

    if end_date:
        conditions.append("so.order_date <= ?")
        params.append(end_date)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    # 统计总数
    count_query = f"""
        SELECT COUNT(*) as total
        FROM sales_order_items soi
        JOIN sales_orders so ON soi.order_id = so.id
        JOIN products p ON soi.product_id = p.id
        {where_clause}
    """
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    # 获取明细数据（丰富字段供导出选择）
    query = f"""
        SELECT
            so.order_date as 销售日期,
            so.order_no as 订单编号,
            p.code as 产品编码,
            p.category_l1 as 一级类目,
            p.category_l2 as 二级类目,
            p.name as 单品名称,
            p.origin as 产地,
            p.unit as 单位,
            p.storage_temp as 存储条件,
            soi.quantity as "销售数量(件)",
            soi.unit_price as "单价(元)",
            soi.amount as "销售额(元)",
            c.name as 客户名称,
            so.customer_type as 客户类型
        FROM sales_order_items soi
        JOIN sales_orders so ON soi.order_id = so.id
        JOIN products p ON soi.product_id = p.id
        LEFT JOIN customers c ON so.customer_id = c.id
        {where_clause}
        ORDER BY so.order_date DESC, so.id DESC
        LIMIT ? OFFSET ?
    """
    params.extend([page_size, offset])
    items = execute_query(query, params)

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "items": [dict(item) for item in items]
    }

@router.get("/items/summary")
async def get_sales_items_summary(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
):
    """获取商品销售汇总统计"""
    conditions = []
    params = []

    if start_date:
        conditions.append("so.order_date >= ?")
        params.append(start_date)
    if end_date:
        conditions.append("so.order_date <= ?")
        params.append(end_date)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    # 总体统计
    stats = execute_query(f"""
        SELECT
            COUNT(*) as record_count,
            SUM(soi.quantity) as total_quantity,
            SUM(soi.amount) as total_amount,
            AVG(soi.unit_price) as avg_price
        FROM sales_order_items soi
        JOIN sales_orders so ON soi.order_id = so.id
        {where_clause}
    """, params if params else None, fetch_one=True)

    # 品类数量（一级类目）
    category_count = execute_query(f"""
        SELECT COUNT(DISTINCT p.category_l1) as count
        FROM sales_order_items soi
        JOIN sales_orders so ON soi.order_id = so.id
        JOIN products p ON soi.product_id = p.id
        {where_clause}
    """, params if params else None, fetch_one=True)

    # 单品数量
    product_count = execute_query(f"""
        SELECT COUNT(DISTINCT soi.product_id) as count
        FROM sales_order_items soi
        JOIN sales_orders so ON soi.order_id = so.id
        {where_clause}
    """, params if params else None, fetch_one=True)

    return {
        "record_count": stats["record_count"] or 0,
        "total_quantity": stats["total_quantity"] or 0,
        "total_amount": stats["total_amount"] or 0,
        "avg_price": round(stats["avg_price"] or 0, 2),
        "category_count": category_count["count"] or 0,
        "product_count": product_count["count"] or 0
    }

# ==================== 增删改操作 ====================

@router.post("/orders")
async def create_order(order: SalesOrderCreate):
    """创建销售订单（含明细）"""
    from datetime import datetime

    # 生成订单号
    count = execute_query("SELECT COUNT(*) as c FROM sales_orders", fetch_one=True)["c"]
    order_no = f"SO{str(count + 1).zfill(8)}"

    # 计算总金额
    total_amount = sum(item.quantity * item.unit_price for item in order.items)

    # 插入主表
    order_id = execute_insert("""
        INSERT INTO sales_orders (order_no, customer_id, order_date, delivery_date, status, customer_type, total_amount, freight_cost)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (order_no, order.customer_id, order.order_date, order.delivery_date, order.status, order.customer_type, total_amount, order.freight_cost))

    # 插入明细表
    for item in order.items:
        amount = item.quantity * item.unit_price
        execute_insert("""
            INSERT INTO sales_order_items (order_id, product_id, quantity, unit_price, amount)
            VALUES (?, ?, ?, ?, ?)
        """, (order_id, item.product_id, item.quantity, item.unit_price, amount))

    return {"id": order_id, "order_no": order_no, "message": "订单创建成功"}

@router.put("/orders/{order_id}")
async def update_order(order_id: int, order: SalesOrderUpdate):
    """更新销售订单（含明细）"""
    # 检查订单是否存在
    existing = execute_query("SELECT id FROM sales_orders WHERE id = ?", (order_id,), fetch_one=True)
    if not existing:
        raise HTTPException(status_code=404, detail="订单不存在")

    # 构建更新语句
    updates = []
    params = []

    if order.customer_id is not None:
        updates.append("customer_id = ?")
        params.append(order.customer_id)
    if order.order_date is not None:
        updates.append("order_date = ?")
        params.append(order.order_date)
    if order.delivery_date is not None:
        updates.append("delivery_date = ?")
        params.append(order.delivery_date)
    if order.actual_delivery_date is not None:
        updates.append("actual_delivery_date = ?")
        params.append(order.actual_delivery_date)
    if order.status is not None:
        updates.append("status = ?")
        params.append(order.status)
    if order.customer_type is not None:
        updates.append("customer_type = ?")
        params.append(order.customer_type)
    if order.freight_cost is not None:
        updates.append("freight_cost = ?")
        params.append(order.freight_cost)

    # 如果提供了订单明细，更新明细并重算总金额
    if order.items is not None:
        # 删除旧明细
        execute_delete("DELETE FROM sales_order_items WHERE order_id = ?", (order_id,))
        # 插入新明细
        total_amount = 0
        for item in order.items:
            amount = item.quantity * item.unit_price
            total_amount += amount
            execute_insert("""
                INSERT INTO sales_order_items (order_id, product_id, quantity, unit_price, amount)
                VALUES (?, ?, ?, ?, ?)
            """, (order_id, item.product_id, item.quantity, item.unit_price, amount))
        # 更新总金额
        updates.append("total_amount = ?")
        params.append(total_amount)

    if not updates:
        return {"message": "无更新内容"}

    params.append(order_id)
    affected = execute_update(f"UPDATE sales_orders SET {', '.join(updates)} WHERE id = ?", params)

    return {"affected": affected, "message": "订单更新成功"}

@router.delete("/orders/{order_id}")
async def delete_order(order_id: int):
    """删除销售订单（含明细）"""
    # 检查订单是否存在
    existing = execute_query("SELECT id FROM sales_orders WHERE id = ?", (order_id,), fetch_one=True)
    if not existing:
        raise HTTPException(status_code=404, detail="订单不存在")

    # 先删除明细
    execute_delete("DELETE FROM sales_order_items WHERE order_id = ?", (order_id,))
    # 再删除主表
    affected = execute_delete("DELETE FROM sales_orders WHERE id = ?", (order_id,))

    return {"affected": affected, "message": "订单删除成功"}
