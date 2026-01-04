"""
库存API路由 - 库存台账查询
"""
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional
from database import execute_query, execute_insert, execute_update, execute_delete

router = APIRouter()

# ==================== 数据模型 ====================
class InventoryCreate(BaseModel):
    product_id: int
    warehouse_id: int = 1
    opening_stock: int = 0
    period_in: int = 0
    period_out: int = 0
    damage_qty: int = 0
    closing_stock: int = 0
    safety_stock: int = 100
    unit_price: Optional[float] = None
    period_start: Optional[str] = None
    period_end: Optional[str] = None

class InventoryUpdate(BaseModel):
    opening_stock: Optional[int] = None
    period_in: Optional[int] = None
    period_out: Optional[int] = None
    damage_qty: Optional[int] = None
    closing_stock: Optional[int] = None
    safety_stock: Optional[int] = None
    unit_price: Optional[float] = None

@router.get("/")
async def get_inventory_list(
    category: Optional[str] = None,
    warehouse_id: Optional[int] = None,
    stock_status: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=10000)
):
    """获取库存台账列表"""
    offset = (page - 1) * page_size

    conditions = []
    params = []

    if category:
        conditions.append("p.category_l1 = ?")
        params.append(category)

    if warehouse_id:
        conditions.append("i.warehouse_id = ?")
        params.append(warehouse_id)

    # 库存状态筛选：正常/预警/缺货
    if stock_status == '预警':
        conditions.append("i.closing_stock <= i.safety_stock AND i.closing_stock > 0")
    elif stock_status == '缺货':
        conditions.append("i.closing_stock <= 0")
    elif stock_status == '正常':
        conditions.append("i.closing_stock > i.safety_stock")

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"""
        SELECT COUNT(*) as total
        FROM inventory i
        JOIN products p ON i.product_id = p.id
        {where_clause}
    """
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"""
        SELECT
            i.id,
            p.code as 产品编码,
            p.name as 产品名称,
            p.category_l1 as 一级类目,
            p.category_l2 as 二级类目,
            p.unit as 单位,
            i.period_start as 期间开始,
            i.period_end as 期间结束,
            i.opening_stock as 期初库存,
            i.period_in as 本期入库,
            i.period_out as 本期出库,
            i.damage_qty as 损耗数量,
            i.closing_stock as 期末库存,
            i.safety_stock as 安全库存,
            i.unit_price as 单价,
            (i.closing_stock * COALESCE(i.unit_price, p.cost, p.price * 0.7)) as 库存金额,
            CASE
                WHEN i.closing_stock <= 0 THEN '缺货'
                WHEN i.closing_stock <= i.safety_stock THEN '预警'
                ELSE '正常'
            END as 库存状态,
            w.name as 仓库名称
        FROM inventory i
        JOIN products p ON i.product_id = p.id
        LEFT JOIN warehouses w ON i.warehouse_id = w.id
        {where_clause}
        ORDER BY p.category_l1, p.code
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

@router.get("/summary")
async def get_inventory_summary():
    """获取库存汇总统计"""
    # 总体统计（使用与列表一致的单价计算逻辑）
    stats = execute_query("""
        SELECT
            COUNT(*) as product_count,
            SUM(i.closing_stock) as total_stock,
            SUM(i.closing_stock * COALESCE(i.unit_price, p.cost, p.price * 0.7)) as total_value
        FROM inventory i
        JOIN products p ON i.product_id = p.id
    """, fetch_one=True)

    # 预警商品数
    warning_count = execute_query("""
        SELECT COUNT(*) as count
        FROM inventory
        WHERE closing_stock <= safety_stock AND closing_stock > 0
    """, fetch_one=True)

    # 缺货商品数
    stockout_count = execute_query("""
        SELECT COUNT(*) as count
        FROM inventory
        WHERE closing_stock <= 0
    """, fetch_one=True)

    # 正常商品数
    normal_count = execute_query("""
        SELECT COUNT(*) as count
        FROM inventory
        WHERE closing_stock > safety_stock
    """, fetch_one=True)

    return {
        "product_count": stats["product_count"] or 0,
        "total_stock": stats["total_stock"] or 0,
        "total_value": round(stats["total_value"] or 0, 2),
        "normal_count": normal_count["count"] or 0,
        "warning_count": warning_count["count"] or 0,
        "stockout_count": stockout_count["count"] or 0
    }

@router.get("/by-category")
async def get_inventory_by_category():
    """按品类统计库存"""
    query = """
        SELECT
            p.category_l1 as category,
            COUNT(*) as product_count,
            SUM(i.closing_stock) as total_stock,
            SUM(i.closing_stock * COALESCE(i.unit_price, p.cost, p.price * 0.7)) as total_value,
            SUM(CASE WHEN i.closing_stock <= i.safety_stock AND i.closing_stock > 0 THEN 1 ELSE 0 END) as warning_count,
            SUM(CASE WHEN i.closing_stock <= 0 THEN 1 ELSE 0 END) as stockout_count
        FROM inventory i
        JOIN products p ON i.product_id = p.id
        GROUP BY p.category_l1
        ORDER BY total_value DESC
    """
    data = execute_query(query)
    return [dict(d) for d in data]

@router.get("/by-warehouse")
async def get_inventory_by_warehouse():
    """按仓库统计库存"""
    query = """
        SELECT
            COALESCE(w.name, '默认仓库') as warehouse_name,
            COUNT(*) as product_count,
            SUM(i.closing_stock) as total_stock,
            SUM(i.closing_stock * COALESCE(i.unit_price, p.cost, p.price * 0.7)) as total_value
        FROM inventory i
        JOIN products p ON i.product_id = p.id
        LEFT JOIN warehouses w ON i.warehouse_id = w.id
        GROUP BY i.warehouse_id
        ORDER BY total_value DESC
    """
    data = execute_query(query)
    return [dict(d) for d in data]

@router.get("/movements")
async def get_inventory_movements(
    product_id: Optional[int] = None,
    movement_type: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=1000)
):
    """获取库存变动记录（入库/出库/损耗）"""
    offset = (page - 1) * page_size

    # 从采购订单获取入库记录
    in_records = """
        SELECT
            po.order_date as 日期,
            '入库' as 变动类型,
            p.code as 产品编码,
            p.name as 产品名称,
            poi.quantity as 数量,
            s.name as 关联单据,
            po.order_no as 单据号
        FROM purchase_order_items poi
        JOIN purchase_orders po ON poi.order_id = po.id
        JOIN products p ON poi.product_id = p.id
        LEFT JOIN suppliers s ON po.supplier_id = s.id
        WHERE po.status = '已完成'
    """

    # 从销售订单获取出库记录
    out_records = """
        SELECT
            so.order_date as 日期,
            '出库' as 变动类型,
            p.code as 产品编码,
            p.name as 产品名称,
            soi.quantity as 数量,
            c.name as 关联单据,
            so.order_no as 单据号
        FROM sales_order_items soi
        JOIN sales_orders so ON soi.order_id = so.id
        JOIN products p ON soi.product_id = p.id
        LEFT JOIN customers c ON so.customer_id = c.id
        WHERE so.status = '已完成'
    """

    # 合并查询
    query = f"""
        SELECT * FROM (
            {in_records}
            UNION ALL
            {out_records}
        ) movements
        ORDER BY 日期 DESC
        LIMIT ? OFFSET ?
    """

    items = execute_query(query, (page_size, offset))

    # 总数
    count_query = f"""
        SELECT COUNT(*) as total FROM (
            SELECT 1 FROM purchase_order_items poi
            JOIN purchase_orders po ON poi.order_id = po.id
            WHERE po.status = '已完成'
            UNION ALL
            SELECT 1 FROM sales_order_items soi
            JOIN sales_orders so ON soi.order_id = so.id
            WHERE so.status = '已完成'
        )
    """
    total = execute_query(count_query, fetch_one=True)["total"]

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "items": [dict(item) for item in items]
    }

@router.get("/turnover")
async def get_inventory_turnover():
    """计算库存周转率"""
    # 计算平均库存和出库量
    query = """
        SELECT
            p.category_l1 as category,
            AVG((i.opening_stock + i.closing_stock) / 2.0) as avg_stock,
            SUM(i.period_out) as total_out
        FROM inventory i
        JOIN products p ON i.product_id = p.id
        GROUP BY p.category_l1
    """
    data = execute_query(query)

    result = []
    for d in data:
        avg_stock = d["avg_stock"] or 1
        total_out = d["total_out"] or 0
        turnover = round(total_out / avg_stock, 2) if avg_stock > 0 else 0
        result.append({
            "category": d["category"],
            "avg_stock": round(avg_stock, 0),
            "total_out": total_out,
            "turnover_rate": turnover
        })

    return result

# ==================== 增删改操作 ====================

@router.post("/")
async def create_inventory(inv: InventoryCreate):
    """创建库存记录"""
    # 检查是否已存在相同产品+仓库的记录
    existing = execute_query(
        "SELECT id FROM inventory WHERE product_id = ? AND warehouse_id = ?",
        (inv.product_id, inv.warehouse_id), fetch_one=True
    )
    if existing:
        raise HTTPException(status_code=400, detail="该产品在此仓库已有库存记录")

    inv_id = execute_insert("""
        INSERT INTO inventory (product_id, warehouse_id, opening_stock, period_in, period_out, damage_qty, closing_stock, safety_stock, unit_price, period_start, period_end)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (inv.product_id, inv.warehouse_id, inv.opening_stock, inv.period_in, inv.period_out, inv.damage_qty, inv.closing_stock, inv.safety_stock, inv.unit_price, inv.period_start, inv.period_end))

    return {"id": inv_id, "message": "库存记录创建成功"}

@router.put("/{inv_id}")
async def update_inventory(inv_id: int, inv: InventoryUpdate):
    """更新库存记录"""
    existing = execute_query("SELECT id FROM inventory WHERE id = ?", (inv_id,), fetch_one=True)
    if not existing:
        raise HTTPException(status_code=404, detail="库存记录不存在")

    updates = []
    params = []

    if inv.opening_stock is not None:
        updates.append("opening_stock = ?")
        params.append(inv.opening_stock)
    if inv.period_in is not None:
        updates.append("period_in = ?")
        params.append(inv.period_in)
    if inv.period_out is not None:
        updates.append("period_out = ?")
        params.append(inv.period_out)
    if inv.damage_qty is not None:
        updates.append("damage_qty = ?")
        params.append(inv.damage_qty)
    if inv.closing_stock is not None:
        updates.append("closing_stock = ?")
        params.append(inv.closing_stock)
    if inv.safety_stock is not None:
        updates.append("safety_stock = ?")
        params.append(inv.safety_stock)
    if inv.unit_price is not None:
        updates.append("unit_price = ?")
        params.append(inv.unit_price)

    if not updates:
        return {"message": "无更新内容"}

    params.append(inv_id)
    affected = execute_update(f"UPDATE inventory SET {', '.join(updates)} WHERE id = ?", params)

    return {"affected": affected, "message": "库存记录更新成功"}

@router.delete("/{inv_id}")
async def delete_inventory(inv_id: int):
    """删除库存记录"""
    existing = execute_query("SELECT id FROM inventory WHERE id = ?", (inv_id,), fetch_one=True)
    if not existing:
        raise HTTPException(status_code=404, detail="库存记录不存在")

    affected = execute_delete("DELETE FROM inventory WHERE id = ?", (inv_id,))
    return {"affected": affected, "message": "库存记录删除成功"}
