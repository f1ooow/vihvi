"""
客户API路由
"""
from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from database import execute_query

router = APIRouter()

@router.get("/")
async def get_customers(
    customer_type: Optional[str] = None,
    region: Optional[str] = None,
    keyword: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=1000)
):
    """获取客户列表"""
    offset = (page - 1) * page_size

    conditions = []
    params = []

    if customer_type:
        conditions.append("type = ?")
        params.append(customer_type)

    if region:
        conditions.append("region = ?")
        params.append(region)

    if keyword:
        conditions.append("(name LIKE ? OR code LIKE ? OR address LIKE ?)")
        params.extend([f"%{keyword}%"] * 3)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM customers{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"""
        SELECT * FROM customers{where_clause}
        ORDER BY code
        LIMIT ? OFFSET ?
    """
    params.extend([page_size, offset])
    customers = execute_query(query, params)

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "items": [dict(c) for c in customers]
    }

@router.get("/map-data")
async def get_customers_for_map():
    """获取客户地图数据（含坐标）"""
    query = """
        SELECT id, code, name, type, address, region,
               longitude, latitude, time_window, daily_orders
        FROM customers
        WHERE longitude IS NOT NULL AND latitude IS NOT NULL
        ORDER BY code
    """
    customers = execute_query(query)
    return [dict(c) for c in customers]

@router.get("/types")
async def get_customer_types():
    """获取客户类型分布"""
    query = """
        SELECT type, COUNT(*) as count
        FROM customers
        GROUP BY type
        ORDER BY count DESC
    """
    types = execute_query(query)
    return [dict(t) for t in types]

@router.get("/regions")
async def get_customer_regions():
    """获取客户区域分布"""
    query = """
        SELECT region, COUNT(*) as count
        FROM customers
        GROUP BY region
        ORDER BY count DESC
    """
    regions = execute_query(query)
    return [dict(r) for r in regions]

@router.get("/{customer_id}")
async def get_customer(customer_id: int):
    """获取单个客户详情"""
    query = "SELECT * FROM customers WHERE id = ?"
    customer = execute_query(query, (customer_id,), fetch_one=True)
    if not customer:
        raise HTTPException(status_code=404, detail="客户不存在")
    return dict(customer)

@router.get("/code/{code}")
async def get_customer_by_code(code: str):
    """通过编码获取客户"""
    query = "SELECT * FROM customers WHERE code = ?"
    customer = execute_query(query, (code,), fetch_one=True)
    if not customer:
        raise HTTPException(status_code=404, detail="客户不存在")
    return dict(customer)
