"""
仓储管理模块 - 模拟数据 API
包含：产品目录、仓库、入库单、库存、调拨单、出库单、省市区
"""
from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from database import execute_query, execute_insert, execute_update, execute_delete
from .sim_common import (
    serialize_json_field, row_to_dict,
    check_record_exists, build_update_query
)

router = APIRouter()


# ============================================================
# 3.1 产品目录 (共用)
# ============================================================

@router.get("/products")
async def get_warehouse_products(
    keyword: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100)
):
    """获取仓储产品目录"""
    offset = (page - 1) * page_size
    conditions = []
    params = []

    if keyword:
        conditions.append("(product_code LIKE ? OR product_name LIKE ? OR brand LIKE ?)")
        params.extend([f"%{keyword}%"] * 3)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM sim_warehouse_products{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"SELECT * FROM sim_warehouse_products{where_clause} ORDER BY product_code LIMIT ? OFFSET ?"
    params.extend([page_size, offset])
    rows = execute_query(query, params)

    return {"total": total, "page": page, "page_size": page_size, "items": [dict(r) for r in rows]}


@router.post("/products")
async def create_warehouse_product(data: dict):
    """创建产品"""
    product_id = execute_insert(
        "INSERT INTO sim_warehouse_products (product_code, product_name, brand, model, unit) VALUES (?, ?, ?, ?, ?)",
        (data.get("product_code"), data.get("product_name"), data.get("brand"), data.get("model"), data.get("unit"))
    )
    return {"success": True, "id": product_id}


@router.post("/products/batch")
async def batch_create_products(data: dict):
    """批量创建产品"""
    products = data.get("products", [])
    count = 0
    for p in products:
        execute_insert(
            "INSERT INTO sim_warehouse_products (product_code, product_name, brand, model, unit) VALUES (?, ?, ?, ?, ?)",
            (p.get("product_code"), p.get("product_name"), p.get("brand"), p.get("model"), p.get("unit"))
        )
        count += 1
    return {"success": True, "count": count}


# ============================================================
# 3.2 仓库列表 (共用)
# ============================================================

@router.get("/warehouses")
async def get_sim_warehouses():
    """获取仓库列表"""
    rows = execute_query("SELECT * FROM sim_warehouses ORDER BY id")
    return [dict(r) for r in rows]


@router.post("/warehouses")
async def create_sim_warehouse(data: dict):
    """创建仓库"""
    warehouse_id = execute_insert(
        "INSERT INTO sim_warehouses (warehouse_name, warehouse_type, region) VALUES (?, ?, ?)",
        (data.get("warehouse_name"), data.get("warehouse_type"), data.get("region"))
    )
    return {"success": True, "id": warehouse_id}


@router.post("/warehouses/batch")
async def batch_create_warehouses(data: dict):
    """批量创建仓库"""
    warehouses = data.get("warehouses", [])
    count = 0
    for w in warehouses:
        execute_insert(
            "INSERT INTO sim_warehouses (warehouse_name, warehouse_type, region) VALUES (?, ?, ?)",
            (w.get("warehouse_name"), w.get("warehouse_type"), w.get("region"))
        )
        count += 1
    return {"success": True, "count": count}


# ============================================================
# 3.3 入库单 (WarehouseInbound.vue)
# ============================================================

@router.get("/inbound")
async def get_inbound_list(
    status: Optional[str] = None,
    inbound_type: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    """获取入库单列表"""
    offset = (page - 1) * page_size
    conditions = []
    params = []

    if status:
        conditions.append("status = ?")
        params.append(status)
    if inbound_type:
        conditions.append("inbound_type = ?")
        params.append(inbound_type)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM sim_warehouse_inbound{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"SELECT * FROM sim_warehouse_inbound{where_clause} ORDER BY id DESC LIMIT ? OFFSET ?"
    params.extend([page_size, offset])
    rows = execute_query(query, params)

    items = [row_to_dict(r, json_fields=["items"]) for r in rows]
    return {"total": total, "page": page, "page_size": page_size, "items": items}


@router.get("/inbound/{inbound_id}")
async def get_inbound_detail(inbound_id: int):
    """获取入库单详情"""
    row = execute_query("SELECT * FROM sim_warehouse_inbound WHERE id = ?", (inbound_id,), fetch_one=True)
    if not row:
        raise HTTPException(status_code=404, detail="入库单不存在")
    return row_to_dict(row, json_fields=["items"])


@router.post("/inbound")
async def create_inbound(data: dict):
    """创建入库单"""
    inbound_id = execute_insert(
        """INSERT INTO sim_warehouse_inbound
           (inbound_no, inbound_type, warehouse, supplier, po_no, inbound_date, operator, department, status, items, total_qty)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (data.get("inbound_no"), data.get("inbound_type"), data.get("warehouse"), data.get("supplier"),
         data.get("po_no"), data.get("inbound_date"), data.get("operator"), data.get("department"),
         data.get("status", "pending"), serialize_json_field(data.get("items")), data.get("total_qty", 0))
    )
    return {"success": True, "id": inbound_id}


@router.put("/inbound/{inbound_id}")
async def update_inbound(inbound_id: int, data: dict):
    """更新入库单"""
    check_record_exists("sim_warehouse_inbound", inbound_id, error_msg="入库单不存在")

    allowed = ["inbound_no", "inbound_type", "warehouse", "supplier", "po_no", "inbound_date",
               "operator", "department", "status", "items", "total_qty"]
    query, params, has_fields = build_update_query(
        "sim_warehouse_inbound", allowed, data, json_fields=["items"]
    )

    if not has_fields:
        raise HTTPException(status_code=400, detail="未提供有效的更新字段")

    params.append(inbound_id)
    execute_update(query, params)
    return {"success": True}


@router.delete("/inbound/{inbound_id}")
async def delete_inbound(inbound_id: int):
    """删除入库单"""
    check_record_exists("sim_warehouse_inbound", inbound_id, error_msg="入库单不存在")
    execute_delete("DELETE FROM sim_warehouse_inbound WHERE id = ?", (inbound_id,))
    return {"success": True}


# ============================================================
# 3.4 库存数据 (WarehouseStock.vue)
# ============================================================

@router.get("/stock")
async def get_stock_list(
    warehouse: Optional[str] = None,
    keyword: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100)
):
    """获取库存列表"""
    offset = (page - 1) * page_size
    conditions = []
    params = []

    if warehouse:
        conditions.append("warehouse = ?")
        params.append(warehouse)
    if keyword:
        conditions.append("(product_code LIKE ? OR product_name LIKE ?)")
        params.extend([f"%{keyword}%"] * 2)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM sim_warehouse_stock{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"SELECT * FROM sim_warehouse_stock{where_clause} ORDER BY warehouse, product_code LIMIT ? OFFSET ?"
    params.extend([page_size, offset])
    rows = execute_query(query, params)

    return {"total": total, "page": page, "page_size": page_size, "items": [dict(r) for r in rows]}


@router.post("/stock")
async def create_stock(data: dict):
    """创建库存记录"""
    stock_id = execute_insert(
        """INSERT INTO sim_warehouse_stock
           (warehouse, product_code, product_name, brand, model, unit, batch, quantity, position)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (data.get("warehouse"), data.get("product_code"), data.get("product_name"), data.get("brand"),
         data.get("model"), data.get("unit"), data.get("batch"), data.get("quantity", 0), data.get("position"))
    )
    return {"success": True, "id": stock_id}


@router.put("/stock/{stock_id}")
async def update_stock(stock_id: int, data: dict):
    """更新库存"""
    check_record_exists("sim_warehouse_stock", stock_id, error_msg="库存记录不存在")

    allowed = ["warehouse", "product_code", "product_name", "brand", "model", "unit", "batch", "quantity", "position"]
    query, params, has_fields = build_update_query("sim_warehouse_stock", allowed, data)

    if not has_fields:
        raise HTTPException(status_code=400, detail="未提供有效的更新字段")

    params.append(stock_id)
    execute_update(query, params)
    return {"success": True}


@router.delete("/stock/{stock_id}")
async def delete_stock(stock_id: int):
    """删除库存记录"""
    check_record_exists("sim_warehouse_stock", stock_id, error_msg="库存记录不存在")
    execute_delete("DELETE FROM sim_warehouse_stock WHERE id = ?", (stock_id,))
    return {"success": True}


@router.post("/stock/batch")
async def batch_create_stock(data: dict):
    """批量创建库存"""
    items = data.get("items", [])
    count = 0
    for item in items:
        execute_insert(
            """INSERT INTO sim_warehouse_stock
               (warehouse, product_code, product_name, brand, model, unit, batch, quantity, position)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (item.get("warehouse"), item.get("product_code"), item.get("product_name"), item.get("brand"),
             item.get("model"), item.get("unit"), item.get("batch"), item.get("quantity", 0), item.get("position"))
        )
        count += 1
    return {"success": True, "count": count}


# ============================================================
# 3.5 调拨单 (WarehouseStock.vue)
# ============================================================

@router.get("/transfer")
async def get_transfer_list(
    status: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    """获取调拨单列表"""
    offset = (page - 1) * page_size
    conditions = []
    params = []

    if status:
        conditions.append("status = ?")
        params.append(status)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM sim_warehouse_transfer{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"SELECT * FROM sim_warehouse_transfer{where_clause} ORDER BY id DESC LIMIT ? OFFSET ?"
    params.extend([page_size, offset])
    rows = execute_query(query, params)

    items = [row_to_dict(r, json_fields=["items"]) for r in rows]
    return {"total": total, "page": page, "page_size": page_size, "items": items}


@router.get("/transfer/{transfer_id}")
async def get_transfer_detail(transfer_id: int):
    """获取调拨单详情"""
    row = execute_query("SELECT * FROM sim_warehouse_transfer WHERE id = ?", (transfer_id,), fetch_one=True)
    if not row:
        raise HTTPException(status_code=404, detail="调拨单不存在")
    return row_to_dict(row, json_fields=["items"])


@router.post("/transfer")
async def create_transfer(data: dict):
    """创建调拨单"""
    transfer_id = execute_insert(
        """INSERT INTO sim_warehouse_transfer
           (transfer_no, transfer_type, apply_date, expect_date, applicant, department, from_warehouse, to_warehouse, items, total_qty, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (data.get("transfer_no"), data.get("transfer_type"), data.get("apply_date"), data.get("expect_date"),
         data.get("applicant"), data.get("department"), data.get("from_warehouse"), data.get("to_warehouse"),
         serialize_json_field(data.get("items")), data.get("total_qty", 0), data.get("status", "pending"))
    )
    return {"success": True, "id": transfer_id}


@router.put("/transfer/{transfer_id}")
async def update_transfer(transfer_id: int, data: dict):
    """更新调拨单"""
    check_record_exists("sim_warehouse_transfer", transfer_id, error_msg="调拨单不存在")

    allowed = ["transfer_no", "transfer_type", "apply_date", "expect_date", "applicant", "department",
               "from_warehouse", "to_warehouse", "items", "total_qty", "status"]
    query, params, has_fields = build_update_query(
        "sim_warehouse_transfer", allowed, data, json_fields=["items"]
    )

    if not has_fields:
        raise HTTPException(status_code=400, detail="未提供有效的更新字段")

    params.append(transfer_id)
    execute_update(query, params)
    return {"success": True}


@router.delete("/transfer/{transfer_id}")
async def delete_transfer(transfer_id: int):
    """删除调拨单"""
    check_record_exists("sim_warehouse_transfer", transfer_id, error_msg="调拨单不存在")
    execute_delete("DELETE FROM sim_warehouse_transfer WHERE id = ?", (transfer_id,))
    return {"success": True}


# ============================================================
# 3.6 出库单 (WarehouseOutbound.vue)
# ============================================================

@router.get("/outbound")
async def get_outbound_list(
    status: Optional[str] = None,
    outbound_type: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    """获取出库单列表"""
    offset = (page - 1) * page_size
    conditions = []
    params = []

    if status:
        conditions.append("status = ?")
        params.append(status)
    if outbound_type:
        conditions.append("outbound_type = ?")
        params.append(outbound_type)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM sim_warehouse_outbound{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"SELECT * FROM sim_warehouse_outbound{where_clause} ORDER BY id DESC LIMIT ? OFFSET ?"
    params.extend([page_size, offset])
    rows = execute_query(query, params)

    items = [row_to_dict(r, json_fields=["items"]) for r in rows]
    return {"total": total, "page": page, "page_size": page_size, "items": items}


@router.get("/outbound/{outbound_id}")
async def get_outbound_detail(outbound_id: int):
    """获取出库单详情"""
    row = execute_query("SELECT * FROM sim_warehouse_outbound WHERE id = ?", (outbound_id,), fetch_one=True)
    if not row:
        raise HTTPException(status_code=404, detail="出库单不存在")
    return row_to_dict(row, json_fields=["items"])


@router.post("/outbound")
async def create_outbound(data: dict):
    """创建出库单"""
    outbound_id = execute_insert(
        """INSERT INTO sim_warehouse_outbound
           (outbound_no, outbound_type, warehouse, province, city, district, address, outbound_time, operator, department, items, total_qty, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (data.get("outbound_no"), data.get("outbound_type"), data.get("warehouse"),
         data.get("province"), data.get("city"), data.get("district"), data.get("address"),
         data.get("outbound_time"), data.get("operator"), data.get("department"),
         serialize_json_field(data.get("items")), data.get("total_qty", 0), data.get("status", "pending"))
    )
    return {"success": True, "id": outbound_id}


@router.put("/outbound/{outbound_id}")
async def update_outbound(outbound_id: int, data: dict):
    """更新出库单"""
    check_record_exists("sim_warehouse_outbound", outbound_id, error_msg="出库单不存在")

    allowed = ["outbound_no", "outbound_type", "warehouse", "province", "city", "district", "address",
               "outbound_time", "operator", "department", "items", "total_qty", "status"]
    query, params, has_fields = build_update_query(
        "sim_warehouse_outbound", allowed, data, json_fields=["items"]
    )

    if not has_fields:
        raise HTTPException(status_code=400, detail="未提供有效的更新字段")

    params.append(outbound_id)
    execute_update(query, params)
    return {"success": True}


@router.delete("/outbound/{outbound_id}")
async def delete_outbound(outbound_id: int):
    """删除出库单"""
    check_record_exists("sim_warehouse_outbound", outbound_id, error_msg="出库单不存在")
    execute_delete("DELETE FROM sim_warehouse_outbound WHERE id = ?", (outbound_id,))
    return {"success": True}


# ============================================================
# 3.7 省市区数据 (WarehouseOutbound.vue)
# ============================================================

@router.get("/regions")
async def get_regions():
    """获取省市区数据"""
    rows = execute_query("SELECT DISTINCT province FROM sim_regions ORDER BY province")
    provinces = [r["province"] for r in rows]
    return {"provinces": provinces}


@router.get("/regions/{province}/cities")
async def get_cities(province: str):
    """获取省下的城市"""
    rows = execute_query("SELECT DISTINCT city FROM sim_regions WHERE province = ? ORDER BY city", (province,))
    cities = [r["city"] for r in rows]
    return {"cities": cities}


@router.get("/regions/{province}/{city}/districts")
async def get_districts(province: str, city: str):
    """获取市下的区县"""
    rows = execute_query("SELECT DISTINCT district FROM sim_regions WHERE province = ? AND city = ? ORDER BY district",
                         (province, city))
    districts = [r["district"] for r in rows]
    return {"districts": districts}


@router.post("/regions/batch")
async def batch_create_regions(data: dict):
    """批量创建省市区数据"""
    regions = data.get("regions", [])
    count = 0
    for r in regions:
        execute_insert(
            "INSERT INTO sim_regions (province, city, district) VALUES (?, ?, ?)",
            (r.get("province"), r.get("city"), r.get("district"))
        )
        count += 1
    return {"success": True, "count": count}


# ============================================================
# 辅助: 出入库类型字典
# ============================================================

@router.get("/inbound-outbound-types")
async def get_inbound_outbound_types(direction: Optional[str] = None):
    """获取出入库类型"""
    if direction:
        rows = execute_query("SELECT * FROM sim_inbound_outbound_types WHERE direction = ? ORDER BY type_code", (direction,))
    else:
        rows = execute_query("SELECT * FROM sim_inbound_outbound_types ORDER BY direction, type_code")
    return [dict(r) for r in rows]


@router.post("/inbound-outbound-types/batch")
async def batch_create_types(data: dict):
    """批量创建出入库类型"""
    types = data.get("types", [])
    count = 0
    for t in types:
        execute_insert(
            "INSERT INTO sim_inbound_outbound_types (type_code, type_name, direction) VALUES (?, ?, ?)",
            (t.get("type_code"), t.get("type_name"), t.get("direction"))
        )
        count += 1
    return {"success": True, "count": count}


# ============================================================
# 辅助: 部门字典
# ============================================================

@router.get("/departments")
async def get_departments():
    """获取部门列表"""
    rows = execute_query("SELECT * FROM sim_departments ORDER BY dept_code")
    return [dict(r) for r in rows]


@router.post("/departments/batch")
async def batch_create_departments(data: dict):
    """批量创建部门"""
    depts = data.get("departments", [])
    count = 0
    for d in depts:
        execute_insert(
            "INSERT INTO sim_departments (dept_code, dept_name) VALUES (?, ?)",
            (d.get("dept_code"), d.get("dept_name"))
        )
        count += 1
    return {"success": True, "count": count}
