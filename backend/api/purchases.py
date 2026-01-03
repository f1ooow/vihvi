"""
采购API路由 - 适配采购订单主表+明细表结构
"""
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional, List
from database import execute_query, execute_insert, execute_update, execute_delete

router = APIRouter()

# ==================== 数据模型 ====================
class PurchaseOrderItem(BaseModel):
    product_id: int
    quantity: int
    unit_price: float
    qualified_qty: Optional[int] = None
    unqualified_qty: Optional[int] = None
    inspection_result: Optional[str] = None
    unqualified_reason: Optional[str] = None

class PurchaseOrderCreate(BaseModel):
    supplier_id: int
    order_date: str
    arrival_date: Optional[str] = None
    status: str = "待到货"
    items: List[PurchaseOrderItem]

class PurchaseOrderUpdate(BaseModel):
    supplier_id: Optional[int] = None
    order_date: Optional[str] = None
    arrival_date: Optional[str] = None
    status: Optional[str] = None
    items: Optional[List[PurchaseOrderItem]] = None  # 订单明细

@router.get("/orders")
async def get_purchase_orders(
    status: Optional[str] = None,
    supplier_id: Optional[int] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=10000)
):
    """获取采购订单列表"""
    offset = (page - 1) * page_size

    conditions = []
    params = []

    if status:
        conditions.append("po.status = ?")
        params.append(status)

    if supplier_id:
        conditions.append("po.supplier_id = ?")
        params.append(supplier_id)

    if start_date:
        conditions.append("po.order_date >= ?")
        params.append(start_date)

    if end_date:
        conditions.append("po.order_date <= ?")
        params.append(end_date)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM purchase_orders po{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"""
        SELECT po.*, s.name as supplier_name, s.category as supplier_category
        FROM purchase_orders po
        LEFT JOIN suppliers s ON po.supplier_id = s.id
        {where_clause}
        ORDER BY po.order_date DESC, po.id DESC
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

@router.get("/with-supplier")
async def get_purchase_orders_with_supplier(
    status: Optional[str] = None,
    supplier_id: Optional[int] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=10000)
):
    """获取采购订单列表（含供应商信息）- 兼容前端调用"""
    return await get_purchase_orders(status, supplier_id, start_date, end_date, page, page_size)

@router.get("/statistics")
async def get_purchase_statistics(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
):
    """获取采购统计数据"""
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
        FROM purchase_orders{where_clause}
    """, params if params else None, fetch_one=True)

    # 获取商品数量统计（从明细表）
    item_stats = execute_query(f"""
        SELECT SUM(poi.quantity) as total_quantity
        FROM purchase_order_items poi
        JOIN purchase_orders po ON poi.order_id = po.id
        {where_clause}
    """, params if params else None, fetch_one=True)

    # 供应商数量
    supplier_count = execute_query(f"""
        SELECT COUNT(DISTINCT supplier_id) as count
        FROM purchase_orders{where_clause}
    """, params if params else None, fetch_one=True)

    result = dict(stats)
    result["total_quantity"] = item_stats["total_quantity"] or 0
    result["supplier_count"] = supplier_count["count"] or 0
    return result

@router.get("/orders/{order_id}")
async def get_order(order_id: int):
    """获取采购订单详情（含明细）"""
    query = """
        SELECT po.*, s.name as supplier_name, s.category as supplier_category
        FROM purchase_orders po
        LEFT JOIN suppliers s ON po.supplier_id = s.id
        WHERE po.id = ?
    """
    order = execute_query(query, (order_id,), fetch_one=True)
    if not order:
        raise HTTPException(status_code=404, detail="订单不存在")

    # 获取订单明细
    items_query = """
        SELECT poi.*, p.name as product_name, p.code as product_code,
               p.category_l1 as category, p.category_l2 as subcategory
        FROM purchase_order_items poi
        LEFT JOIN products p ON poi.product_id = p.id
        WHERE poi.order_id = ?
    """
    items = execute_query(items_query, (order_id,))

    result = dict(order)
    result["items"] = [dict(item) for item in items]
    return result

@router.get("/items")
async def get_purchase_items(
    category: Optional[str] = None,
    supplier_id: Optional[int] = None,
    inspection_result: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=10000)
):
    """获取采购商品明细"""
    offset = (page - 1) * page_size

    conditions = []
    params = []

    if category:
        conditions.append("p.category_l1 = ?")
        params.append(category)

    if supplier_id:
        conditions.append("po.supplier_id = ?")
        params.append(supplier_id)

    if inspection_result:
        conditions.append("poi.inspection_result = ?")
        params.append(inspection_result)

    if start_date:
        conditions.append("po.order_date >= ?")
        params.append(start_date)

    if end_date:
        conditions.append("po.order_date <= ?")
        params.append(end_date)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    # 统计总数
    count_query = f"""
        SELECT COUNT(*) as total
        FROM purchase_order_items poi
        JOIN purchase_orders po ON poi.order_id = po.id
        JOIN products p ON poi.product_id = p.id
        {where_clause}
    """
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    # 获取明细数据
    query = f"""
        SELECT
            po.order_date as 采购日期,
            po.order_no as 采购单号,
            s.name as 供应商,
            s.category as 供应商类别,
            p.code as 产品编码,
            p.category_l1 as 一级类目,
            p.category_l2 as 二级类目,
            p.name as 产品名称,
            p.origin as 产地,
            p.unit as 单位,
            poi.quantity as "采购数量",
            poi.unit_price as "单价(元)",
            (poi.quantity * poi.unit_price) as "采购金额(元)",
            po.arrival_date as 到货日期,
            po.status as 订单状态,
            poi.qualified_qty as 合格数量,
            poi.unqualified_qty as 不合格数量,
            poi.inspection_result as 验收结果,
            poi.unqualified_reason as 不合格原因
        FROM purchase_order_items poi
        JOIN purchase_orders po ON poi.order_id = po.id
        JOIN products p ON poi.product_id = p.id
        LEFT JOIN suppliers s ON po.supplier_id = s.id
        {where_clause}
        ORDER BY po.order_date DESC, po.id DESC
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
async def get_purchase_items_summary(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
):
    """获取采购商品汇总统计"""
    conditions = []
    params = []

    if start_date:
        conditions.append("po.order_date >= ?")
        params.append(start_date)
    if end_date:
        conditions.append("po.order_date <= ?")
        params.append(end_date)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    # 总体统计
    stats = execute_query(f"""
        SELECT
            COUNT(*) as record_count,
            SUM(poi.quantity) as total_quantity,
            SUM(poi.quantity * poi.unit_price) as total_amount,
            SUM(poi.qualified_qty) as qualified_qty,
            SUM(poi.unqualified_qty) as unqualified_qty
        FROM purchase_order_items poi
        JOIN purchase_orders po ON poi.order_id = po.id
        {where_clause}
    """, params if params else None, fetch_one=True)

    # 供应商数量
    supplier_count = execute_query(f"""
        SELECT COUNT(DISTINCT po.supplier_id) as count
        FROM purchase_order_items poi
        JOIN purchase_orders po ON poi.order_id = po.id
        {where_clause}
    """, params if params else None, fetch_one=True)

    # 单品数量
    product_count = execute_query(f"""
        SELECT COUNT(DISTINCT poi.product_id) as count
        FROM purchase_order_items poi
        JOIN purchase_orders po ON poi.order_id = po.id
        {where_clause}
    """, params if params else None, fetch_one=True)

    total_qty = stats["total_quantity"] or 0
    qualified = stats["qualified_qty"] or 0

    return {
        "record_count": stats["record_count"] or 0,
        "total_quantity": total_qty,
        "total_amount": stats["total_amount"] or 0,
        "qualified_qty": qualified,
        "unqualified_qty": stats["unqualified_qty"] or 0,
        "qualified_rate": round(qualified / total_qty * 100, 1) if total_qty > 0 else 0,
        "supplier_count": supplier_count["count"] or 0,
        "product_count": product_count["count"] or 0
    }

@router.get("/by-supplier")
async def get_purchases_by_supplier(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
):
    """按供应商统计采购"""
    conditions = []
    params = []

    if start_date:
        conditions.append("po.order_date >= ?")
        params.append(start_date)
    if end_date:
        conditions.append("po.order_date <= ?")
        params.append(end_date)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    query = f"""
        SELECT
            s.name as supplier_name,
            s.category as supplier_category,
            COUNT(DISTINCT po.id) as order_count,
            SUM(poi.quantity) as total_quantity,
            SUM(poi.quantity * poi.unit_price) as total_amount
        FROM purchase_orders po
        JOIN purchase_order_items poi ON po.id = poi.order_id
        LEFT JOIN suppliers s ON po.supplier_id = s.id
        {where_clause}
        GROUP BY po.supplier_id
        ORDER BY total_amount DESC
    """
    data = execute_query(query, params if params else None)
    return [dict(d) for d in data]

@router.get("/by-category")
async def get_purchases_by_category(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
):
    """按产品分类统计采购"""
    conditions = []
    params = []

    if start_date:
        conditions.append("po.order_date >= ?")
        params.append(start_date)
    if end_date:
        conditions.append("po.order_date <= ?")
        params.append(end_date)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    query = f"""
        SELECT
            p.category_l1 as category,
            COUNT(DISTINCT po.id) as order_count,
            SUM(poi.quantity) as total_quantity,
            SUM(poi.quantity * poi.unit_price) as total_amount
        FROM purchase_orders po
        JOIN purchase_order_items poi ON po.id = poi.order_id
        JOIN products p ON poi.product_id = p.id
        {where_clause}
        GROUP BY p.category_l1
        ORDER BY total_amount DESC
    """
    data = execute_query(query, params if params else None)
    return [dict(d) for d in data]

# ==================== 增删改操作 ====================

@router.post("/orders")
async def create_order(order: PurchaseOrderCreate):
    """创建采购订单（含明细）"""
    # 生成订单号
    count = execute_query("SELECT COUNT(*) as c FROM purchase_orders", fetch_one=True)["c"]
    order_no = f"PO{str(count + 1).zfill(8)}"

    # 计算总金额
    total_amount = sum(item.quantity * item.unit_price for item in order.items)

    # 插入主表
    order_id = execute_insert("""
        INSERT INTO purchase_orders (order_no, supplier_id, order_date, arrival_date, total_amount, status)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (order_no, order.supplier_id, order.order_date, order.arrival_date, total_amount, order.status))

    # 插入明细表
    for item in order.items:
        execute_insert("""
            INSERT INTO purchase_order_items (order_id, product_id, quantity, unit_price, qualified_qty, unqualified_qty, inspection_result, unqualified_reason)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (order_id, item.product_id, item.quantity, item.unit_price, item.qualified_qty or 0, item.unqualified_qty or 0, item.inspection_result, item.unqualified_reason))

    return {"id": order_id, "order_no": order_no, "message": "采购订单创建成功"}

@router.put("/orders/{order_id}")
async def update_order(order_id: int, order: PurchaseOrderUpdate):
    """更新采购订单（含明细）"""
    existing = execute_query("SELECT id FROM purchase_orders WHERE id = ?", (order_id,), fetch_one=True)
    if not existing:
        raise HTTPException(status_code=404, detail="订单不存在")

    updates = []
    params = []

    if order.supplier_id is not None:
        updates.append("supplier_id = ?")
        params.append(order.supplier_id)
    if order.order_date is not None:
        updates.append("order_date = ?")
        params.append(order.order_date)
    if order.arrival_date is not None:
        updates.append("arrival_date = ?")
        params.append(order.arrival_date)
    if order.status is not None:
        updates.append("status = ?")
        params.append(order.status)

    # 如果提供了订单明细，更新明细并重算总金额
    if order.items is not None:
        execute_delete("DELETE FROM purchase_order_items WHERE order_id = ?", (order_id,))
        total_amount = 0
        for item in order.items:
            amount = item.quantity * item.unit_price
            total_amount += amount
            execute_insert("""
                INSERT INTO purchase_order_items (order_id, product_id, quantity, unit_price, qualified_qty, unqualified_qty, inspection_result, unqualified_reason)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (order_id, item.product_id, item.quantity, item.unit_price, item.qualified_qty or 0, item.unqualified_qty or 0, item.inspection_result, item.unqualified_reason))
        updates.append("total_amount = ?")
        params.append(total_amount)

    if not updates:
        return {"message": "无更新内容"}

    params.append(order_id)
    affected = execute_update(f"UPDATE purchase_orders SET {', '.join(updates)} WHERE id = ?", params)

    return {"affected": affected, "message": "订单更新成功"}

@router.delete("/orders/{order_id}")
async def delete_order(order_id: int):
    """删除采购订单（含明细）"""
    existing = execute_query("SELECT id FROM purchase_orders WHERE id = ?", (order_id,), fetch_one=True)
    if not existing:
        raise HTTPException(status_code=404, detail="订单不存在")

    execute_delete("DELETE FROM purchase_order_items WHERE order_id = ?", (order_id,))
    affected = execute_delete("DELETE FROM purchase_orders WHERE id = ?", (order_id,))

    return {"affected": affected, "message": "订单删除成功"}
