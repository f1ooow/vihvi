"""
配送API路由 - 物流配送记录查询
"""
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional
from database import execute_query, execute_insert, execute_update, execute_delete

router = APIRouter()

# ==================== 数据模型 ====================
class DeliveryCreate(BaseModel):
    order_id: Optional[int] = None
    from_warehouse: str = "漳州中心仓"
    to_address: str
    to_customer_id: Optional[int] = None
    vehicle_type: str
    driver_name: str
    departure_time: Optional[str] = None
    promised_time: str
    actual_arrival_time: Optional[str] = None
    freight_cost: float = 0
    route_distance: Optional[float] = None
    status: str = "待发货"

class DeliveryUpdate(BaseModel):
    from_warehouse: Optional[str] = None
    to_address: Optional[str] = None
    vehicle_type: Optional[str] = None
    driver_name: Optional[str] = None
    departure_time: Optional[str] = None
    promised_time: Optional[str] = None
    actual_arrival_time: Optional[str] = None
    freight_cost: Optional[float] = None
    route_distance: Optional[float] = None
    status: Optional[str] = None

@router.get("/")
async def get_deliveries(
    status: Optional[str] = None,
    vehicle_type: Optional[str] = None,
    region: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=10000)
):
    """获取配送记录列表"""
    offset = (page - 1) * page_size

    conditions = []
    params = []

    if status:
        conditions.append("d.status = ?")
        params.append(status)

    if vehicle_type:
        conditions.append("d.vehicle_type = ?")
        params.append(vehicle_type)

    if region:
        conditions.append("c.region LIKE ?")
        params.append(f"%{region}%")

    if start_date:
        conditions.append("date(d.departure_time) >= ?")
        params.append(start_date)

    if end_date:
        conditions.append("date(d.departure_time) <= ?")
        params.append(end_date)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    # region 筛选需要 JOIN customers 表
    join_clause = " LEFT JOIN customers c ON d.to_customer_id = c.id" if region else ""
    count_query = f"SELECT COUNT(*) as total FROM deliveries d{join_clause}{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"""
        SELECT
            d.id,
            so.order_no as 订单编号,
            c.name as 客户名称,
            c.type as 客户类型,
            c.region as 客户区域,
            d.from_warehouse as 发货仓库,
            d.to_address as 收货地址,
            d.vehicle_type as 车辆类型,
            d.driver_name as 司机姓名,
            d.departure_time as 发车时间,
            d.promised_time as 承诺时间,
            d.actual_arrival_time as 实际到达,
            d.route_distance as 配送距离,
            d.freight_cost as 运费,
            d.status as 配送状态,
            CASE
                WHEN d.actual_arrival_time IS NOT NULL AND d.actual_arrival_time > d.promised_time THEN '延迟'
                WHEN d.actual_arrival_time IS NOT NULL AND d.actual_arrival_time <= d.promised_time THEN '准时'
                ELSE '-'
            END as 时效评价
        FROM deliveries d
        LEFT JOIN sales_orders so ON d.order_id = so.id
        LEFT JOIN customers c ON d.to_customer_id = c.id
        {where_clause}
        ORDER BY d.departure_time DESC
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
async def get_delivery_summary(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
):
    """获取配送汇总统计"""
    conditions = []
    params = []

    if start_date:
        conditions.append("date(departure_time) >= ?")
        params.append(start_date)
    if end_date:
        conditions.append("date(departure_time) <= ?")
        params.append(end_date)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    # 总体统计
    stats = execute_query(f"""
        SELECT
            COUNT(*) as delivery_count,
            SUM(route_distance) as total_distance,
            SUM(freight_cost) as total_freight,
            AVG(freight_cost) as avg_freight
        FROM deliveries{where_clause}
    """, params if params else None, fetch_one=True)

    # 准时率统计
    on_time = execute_query(f"""
        SELECT COUNT(*) as count
        FROM deliveries
        {where_clause + (' AND ' if where_clause else ' WHERE ')}
        actual_arrival_time IS NOT NULL AND actual_arrival_time <= promised_time
    """, params if params else None, fetch_one=True)

    completed = execute_query(f"""
        SELECT COUNT(*) as count
        FROM deliveries
        {where_clause + (' AND ' if where_clause else ' WHERE ')}
        actual_arrival_time IS NOT NULL
    """, params if params else None, fetch_one=True)

    on_time_rate = round(on_time["count"] / completed["count"] * 100, 1) if completed["count"] > 0 else 0

    return {
        "delivery_count": stats["delivery_count"] or 0,
        "total_distance": round(stats["total_distance"] or 0, 1),
        "total_freight": round(stats["total_freight"] or 0, 2),
        "avg_freight": round(stats["avg_freight"] or 0, 2),
        "on_time_rate": on_time_rate,
        "completed_count": completed["count"] or 0
    }

@router.get("/by-status")
async def get_deliveries_by_status():
    """按状态统计配送"""
    query = """
        SELECT
            status,
            COUNT(*) as count
        FROM deliveries
        GROUP BY status
        ORDER BY count DESC
    """
    data = execute_query(query)
    return [dict(d) for d in data]

@router.get("/by-vehicle")
async def get_deliveries_by_vehicle():
    """按车辆类型统计配送"""
    query = """
        SELECT
            vehicle_type,
            COUNT(*) as delivery_count,
            SUM(route_distance) as total_distance,
            SUM(freight_cost) as total_freight,
            AVG(freight_cost) as avg_freight
        FROM deliveries
        WHERE vehicle_type IS NOT NULL
        GROUP BY vehicle_type
        ORDER BY delivery_count DESC
    """
    data = execute_query(query)
    return [dict(d) for d in data]

@router.get("/by-region")
async def get_deliveries_by_region():
    """按配送区域统计"""
    query = """
        SELECT
            c.region,
            COUNT(*) as delivery_count,
            SUM(d.route_distance) as total_distance,
            SUM(d.freight_cost) as total_freight,
            AVG(d.freight_cost) as avg_freight
        FROM deliveries d
        LEFT JOIN customers c ON d.to_customer_id = c.id
        WHERE c.region IS NOT NULL
        GROUP BY c.region
        ORDER BY delivery_count DESC
    """
    data = execute_query(query)
    return [dict(d) for d in data]

@router.get("/regions")
async def get_delivery_regions():
    """获取所有配送区域列表（用于筛选器）"""
    query = """
        SELECT DISTINCT c.region
        FROM deliveries d
        LEFT JOIN customers c ON d.to_customer_id = c.id
        WHERE c.region IS NOT NULL
        ORDER BY c.region
    """
    data = execute_query(query)
    # 提取省市信息用于分组筛选
    regions = []
    for d in data:
        region = d["region"]
        if region:
            # 解析省市区格式
            parts = region.replace("省", "省|").replace("市", "市|").split("|")
            province = parts[0] if len(parts) > 0 else ""
            city = parts[1] if len(parts) > 1 else ""
            regions.append({
                "region": region,
                "province": province,
                "city": city.replace("市", "") + "市" if city else ""
            })
    return regions

@router.get("/{delivery_id}")
async def get_delivery_detail(delivery_id: int):
    """获取配送详情"""
    query = """
        SELECT d.*, so.order_no, so.total_amount as order_amount,
               c.name as customer_name, c.type as customer_type,
               c.address as customer_address, c.region as customer_region
        FROM deliveries d
        LEFT JOIN sales_orders so ON d.order_id = so.id
        LEFT JOIN customers c ON d.to_customer_id = c.id
        WHERE d.id = ?
    """
    delivery = execute_query(query, (delivery_id,), fetch_one=True)
    if not delivery:
        raise HTTPException(status_code=404, detail="配送记录不存在")
    return dict(delivery)

# ==================== 增删改操作 ====================

@router.post("/")
async def create_delivery(delivery: DeliveryCreate):
    """创建配送记录"""
    delivery_id = execute_insert("""
        INSERT INTO deliveries (order_id, from_warehouse, to_address, to_customer_id, vehicle_type, driver_name, departure_time, promised_time, actual_arrival_time, freight_cost, route_distance, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (delivery.order_id, delivery.from_warehouse, delivery.to_address, delivery.to_customer_id, delivery.vehicle_type, delivery.driver_name, delivery.departure_time, delivery.promised_time, delivery.actual_arrival_time, delivery.freight_cost, delivery.route_distance, delivery.status))

    return {"id": delivery_id, "message": "配送记录创建成功"}

@router.put("/{delivery_id}")
async def update_delivery(delivery_id: int, delivery: DeliveryUpdate):
    """更新配送记录"""
    existing = execute_query("SELECT id FROM deliveries WHERE id = ?", (delivery_id,), fetch_one=True)
    if not existing:
        raise HTTPException(status_code=404, detail="配送记录不存在")

    updates = []
    params = []

    if delivery.from_warehouse is not None:
        updates.append("from_warehouse = ?")
        params.append(delivery.from_warehouse)
    if delivery.to_address is not None:
        updates.append("to_address = ?")
        params.append(delivery.to_address)
    if delivery.vehicle_type is not None:
        updates.append("vehicle_type = ?")
        params.append(delivery.vehicle_type)
    if delivery.driver_name is not None:
        updates.append("driver_name = ?")
        params.append(delivery.driver_name)
    if delivery.departure_time is not None:
        updates.append("departure_time = ?")
        params.append(delivery.departure_time)
    if delivery.promised_time is not None:
        updates.append("promised_time = ?")
        params.append(delivery.promised_time)
    if delivery.actual_arrival_time is not None:
        updates.append("actual_arrival_time = ?")
        params.append(delivery.actual_arrival_time)
    if delivery.freight_cost is not None:
        updates.append("freight_cost = ?")
        params.append(delivery.freight_cost)
    if delivery.route_distance is not None:
        updates.append("route_distance = ?")
        params.append(delivery.route_distance)
    if delivery.status is not None:
        updates.append("status = ?")
        params.append(delivery.status)

    if not updates:
        return {"message": "无更新内容"}

    params.append(delivery_id)
    affected = execute_update(f"UPDATE deliveries SET {', '.join(updates)} WHERE id = ?", params)

    return {"affected": affected, "message": "配送记录更新成功"}

@router.delete("/{delivery_id}")
async def delete_delivery(delivery_id: int):
    """删除配送记录"""
    existing = execute_query("SELECT id FROM deliveries WHERE id = ?", (delivery_id,), fetch_one=True)
    if not existing:
        raise HTTPException(status_code=404, detail="配送记录不存在")

    affected = execute_delete("DELETE FROM deliveries WHERE id = ?", (delivery_id,))
    return {"affected": affected, "message": "配送记录删除成功"}
