"""
生产计划模块 - 模拟数据 API
包含：产品选项、预测数据、分销数据、需求数据、BOM、库存参数、物料分组、工单、工作中心、工序
"""
from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from database import execute_query, execute_insert, execute_update, execute_delete
from .sim_common import (
    serialize_json_field, row_to_dict,
    check_record_exists, build_update_query,
    execute_in_transaction, insert_with_transaction
)

router = APIRouter()


# ============================================================
# 2.1 产品选项 (共用)
# ============================================================

@router.get("/plans")
async def get_production_plans(
    status: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    """获取生产计划列表"""
    offset = (page - 1) * page_size
    conditions = []
    params = []

    if status:
        conditions.append("status = ?")
        params.append(status)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM sim_production_plan{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"SELECT * FROM sim_production_plan{where_clause} ORDER BY id DESC LIMIT ? OFFSET ?"
    params.extend([page_size, offset])
    rows = execute_query(query, params)

    return {"total": total, "page": page, "page_size": page_size, "items": [dict(r) for r in rows]}


@router.get("/plans/{plan_id}")
async def get_production_plan_detail(plan_id: int):
    """获取生产计划详情"""
    row = execute_query("SELECT * FROM sim_production_plan WHERE id = ?", (plan_id,), fetch_one=True)
    if not row:
        raise HTTPException(status_code=404, detail="生产计划不存在")
    return dict(row)


@router.post("/plans")
async def create_production_plan(data: dict):
    """创建生产计划"""
    plan_id = execute_insert(
        """INSERT INTO sim_production_plan
           (plan_no, product_code, product_name, plan_qty, start_date, end_date, status)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        (data.get("plan_no"), data.get("product_code"), data.get("product_name"),
         data.get("plan_qty"), data.get("start_date"), data.get("end_date"), data.get("status", "draft"))
    )
    return {"success": True, "id": plan_id}


@router.put("/plans/{plan_id}")
async def update_production_plan(plan_id: int, data: dict):
    """更新生产计划"""
    check_record_exists("sim_production_plan", plan_id, error_msg="生产计划不存在")

    allowed = ["plan_no", "product_code", "product_name", "plan_qty", "start_date", "end_date", "status"]
    query, params, has_fields = build_update_query("sim_production_plan", allowed, data)

    if not has_fields:
        raise HTTPException(status_code=400, detail="未提供有效的更新字段")

    params.append(plan_id)
    execute_update(query, params)
    return {"success": True}


@router.delete("/plans/{plan_id}")
async def delete_production_plan(plan_id: int):
    """删除生产计划"""
    check_record_exists("sim_production_plan", plan_id, error_msg="生产计划不存在")
    execute_delete("DELETE FROM sim_production_plan WHERE id = ?", (plan_id,))
    return {"success": True}


@router.get("/products")
async def get_plan_products():
    """获取计划用产品列表"""
    rows = execute_query("SELECT * FROM sim_plan_products ORDER BY product_code")
    return [dict(r) for r in rows]


@router.post("/products")
async def create_plan_product(data: dict):
    """创建产品"""
    product_id = execute_insert(
        "INSERT INTO sim_plan_products (product_code, product_name, category, unit) VALUES (?, ?, ?, ?)",
        (data.get("product_code"), data.get("product_name"), data.get("category"), data.get("unit"))
    )
    return {"success": True, "id": product_id}


@router.post("/products/batch")
async def batch_create_products(data: dict):
    """批量创建产品"""
    products = data.get("products", [])
    count = 0
    for p in products:
        execute_insert(
            "INSERT INTO sim_plan_products (product_code, product_name, category, unit) VALUES (?, ?, ?, ?)",
            (p.get("product_code"), p.get("product_name"), p.get("category"), p.get("unit"))
        )
        count += 1
    return {"success": True, "count": count}


# ============================================================
# 2.2 预测数据 (PlanRequirement.vue)
# ============================================================

@router.get("/forecast")
async def get_forecast_data(product_code: Optional[str] = None):
    """获取预测数据"""
    if product_code:
        rows = execute_query("SELECT * FROM sim_plan_forecast WHERE product_code = ?", (product_code,))
    else:
        rows = execute_query("SELECT * FROM sim_plan_forecast ORDER BY product_code")
    return [dict(r) for r in rows]


@router.post("/forecast")
async def create_forecast(data: dict):
    """创建预测数据"""
    forecast_id = execute_insert(
        """INSERT INTO sim_plan_forecast
           (product_code, product_name, moving_avg, exp_smooth, trend, seasonal, ai_predict, final_predict)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (data.get("product_code"), data.get("product_name"), data.get("moving_avg"), data.get("exp_smooth"),
         data.get("trend"), data.get("seasonal"), data.get("ai_predict"), data.get("final_predict"))
    )
    return {"success": True, "id": forecast_id}


@router.put("/forecast/{forecast_id}")
async def update_forecast(forecast_id: int, data: dict):
    """更新预测数据"""
    check_record_exists("sim_plan_forecast", forecast_id, error_msg="预测数据不存在")

    allowed = ["moving_avg", "exp_smooth", "trend", "seasonal", "ai_predict", "final_predict"]
    query, params, has_fields = build_update_query("sim_plan_forecast", allowed, data)

    if not has_fields:
        raise HTTPException(status_code=400, detail="未提供有效的更新字段")

    params.append(forecast_id)
    execute_update(query, params)
    return {"success": True}


@router.delete("/forecast/{forecast_id}")
async def delete_forecast(forecast_id: int):
    """删除预测数据"""
    check_record_exists("sim_plan_forecast", forecast_id, error_msg="预测数据不存在")
    execute_delete("DELETE FROM sim_plan_forecast WHERE id = ?", (forecast_id,))
    return {"success": True}


# ============================================================
# 2.3 分销数据 (PlanRequirement.vue)
# ============================================================

@router.get("/distribution")
async def get_distribution_data(product_code: Optional[str] = None):
    """获取分销数据"""
    if product_code:
        rows = execute_query("SELECT * FROM sim_plan_distribution WHERE product_code = ?", (product_code,))
    else:
        rows = execute_query("SELECT * FROM sim_plan_distribution ORDER BY product_code, channel, region")
    return [dict(r) for r in rows]


@router.post("/distribution")
async def create_distribution(data: dict):
    """创建分销数据"""
    dist_id = execute_insert(
        """INSERT INTO sim_plan_distribution
           (product_code, product_name, channel, region, last_month, this_month, growth_rate)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        (data.get("product_code"), data.get("product_name"), data.get("channel"), data.get("region"),
         data.get("last_month"), data.get("this_month"), data.get("growth_rate"))
    )
    return {"success": True, "id": dist_id}


@router.post("/distribution/batch")
async def batch_create_distribution(data: dict):
    """批量创建分销数据"""
    items = data.get("items", [])
    count = 0
    for item in items:
        execute_insert(
            """INSERT INTO sim_plan_distribution
               (product_code, product_name, channel, region, last_month, this_month, growth_rate)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (item.get("product_code"), item.get("product_name"), item.get("channel"), item.get("region"),
             item.get("last_month"), item.get("this_month"), item.get("growth_rate"))
        )
        count += 1
    return {"success": True, "count": count}


@router.delete("/distribution/{dist_id}")
async def delete_distribution(dist_id: int):
    """删除分销数据"""
    check_record_exists("sim_plan_distribution", dist_id, error_msg="分销数据不存在")
    execute_delete("DELETE FROM sim_plan_distribution WHERE id = ?", (dist_id,))
    return {"success": True}


# ============================================================
# 2.4 时段需求数据 (PlanRequirement.vue)
# ============================================================

@router.get("/demand")
async def get_demand_data(product_code: Optional[str] = None):
    """获取时段需求数据"""
    if product_code:
        rows = execute_query("SELECT * FROM sim_plan_demand WHERE product_code = ? ORDER BY time_period", (product_code,))
    else:
        rows = execute_query("SELECT * FROM sim_plan_demand ORDER BY product_code, time_period")
    return [dict(r) for r in rows]


@router.post("/demand")
async def create_demand(data: dict):
    """创建需求数据"""
    demand_id = execute_insert(
        "INSERT INTO sim_plan_demand (product_code, time_period, demand_qty) VALUES (?, ?, ?)",
        (data.get("product_code"), data.get("time_period"), data.get("demand_qty"))
    )
    return {"success": True, "id": demand_id}


@router.post("/demand/batch")
async def batch_create_demand(data: dict):
    """批量创建需求数据"""
    items = data.get("items", [])
    count = 0
    for item in items:
        execute_insert(
            "INSERT INTO sim_plan_demand (product_code, time_period, demand_qty) VALUES (?, ?, ?)",
            (item.get("product_code"), item.get("time_period"), item.get("demand_qty"))
        )
        count += 1
    return {"success": True, "count": count}


@router.delete("/demand/{demand_id}")
async def delete_demand(demand_id: int):
    """删除需求数据"""
    check_record_exists("sim_plan_demand", demand_id, error_msg="需求数据不存在")
    execute_delete("DELETE FROM sim_plan_demand WHERE id = ?", (demand_id,))
    return {"success": True}


# ============================================================
# 2.5 物料BOM (PlanRequirement.vue)
# ============================================================

@router.get("/bom")
async def get_bom_data(product_code: Optional[str] = None):
    """获取BOM数据"""
    if product_code:
        rows = execute_query("SELECT * FROM sim_plan_bom WHERE product_code = ?", (product_code,))
    else:
        rows = execute_query("SELECT * FROM sim_plan_bom ORDER BY product_code, material_code")
    return [dict(r) for r in rows]


@router.post("/bom")
async def create_bom(data: dict):
    """创建BOM项"""
    bom_id = execute_insert(
        "INSERT INTO sim_plan_bom (product_code, material_code, material_name, quantity, unit, lead_time) VALUES (?, ?, ?, ?, ?, ?)",
        (data.get("product_code"), data.get("material_code"), data.get("material_name"),
         data.get("quantity"), data.get("unit"), data.get("lead_time"))
    )
    return {"success": True, "id": bom_id}


@router.post("/bom/batch")
async def batch_create_bom(data: dict):
    """批量创建BOM"""
    items = data.get("items", [])
    count = 0
    for item in items:
        execute_insert(
            "INSERT INTO sim_plan_bom (product_code, material_code, material_name, quantity, unit, lead_time) VALUES (?, ?, ?, ?, ?, ?)",
            (item.get("product_code"), item.get("material_code"), item.get("material_name"),
             item.get("quantity"), item.get("unit"), item.get("lead_time"))
        )
        count += 1
    return {"success": True, "count": count}


@router.delete("/bom/{bom_id}")
async def delete_bom(bom_id: int):
    """删除BOM项"""
    check_record_exists("sim_plan_bom", bom_id, error_msg="BOM项不存在")
    execute_delete("DELETE FROM sim_plan_bom WHERE id = ?", (bom_id,))
    return {"success": True}


# ============================================================
# 2.6 库存参数 (PlanRequirement.vue)
# ============================================================

@router.get("/inventory-params")
async def get_inventory_params(product_code: Optional[str] = None):
    """获取库存参数"""
    if product_code:
        row = execute_query("SELECT * FROM sim_plan_inventory WHERE product_code = ?", (product_code,), fetch_one=True)
        return dict(row) if row else None
    else:
        rows = execute_query("SELECT * FROM sim_plan_inventory ORDER BY product_code")
        return [dict(r) for r in rows]


@router.post("/inventory-params")
async def create_inventory_params(data: dict):
    """创建库存参数"""
    inv_id = execute_insert(
        """INSERT INTO sim_plan_inventory (product_code, current_stock, safety_stock, reorder_point, max_stock)
           VALUES (?, ?, ?, ?, ?)""",
        (data.get("product_code"), data.get("current_stock"), data.get("safety_stock"),
         data.get("reorder_point"), data.get("max_stock"))
    )
    return {"success": True, "id": inv_id}


@router.put("/inventory-params/{inv_id}")
async def update_inventory_params(inv_id: int, data: dict):
    """更新库存参数"""
    check_record_exists("sim_plan_inventory", inv_id, error_msg="库存参数不存在")

    allowed = ["current_stock", "safety_stock", "reorder_point", "max_stock"]
    query, params, has_fields = build_update_query("sim_plan_inventory", allowed, data)

    if not has_fields:
        raise HTTPException(status_code=400, detail="未提供有效的更新字段")

    params.append(inv_id)
    execute_update(query, params)
    return {"success": True}


@router.delete("/inventory-params/{inv_id}")
async def delete_inventory_params(inv_id: int):
    """删除库存参数"""
    check_record_exists("sim_plan_inventory", inv_id, error_msg="库存参数不存在")
    execute_delete("DELETE FROM sim_plan_inventory WHERE id = ?", (inv_id,))
    return {"success": True}


# ============================================================
# 2.7 物料分组 (PlanFormulation.vue)
# ============================================================

@router.get("/material-groups")
async def get_material_groups():
    """获取物料分组"""
    rows = execute_query("SELECT * FROM sim_material_groups ORDER BY id")
    items = [row_to_dict(r, json_fields=["materials"]) for r in rows]
    return items


@router.post("/material-groups")
async def create_material_group(data: dict):
    """创建物料分组"""
    group_id = execute_insert(
        "INSERT INTO sim_material_groups (group_name, materials) VALUES (?, ?)",
        (data.get("group_name"), serialize_json_field(data.get("materials")))
    )
    return {"success": True, "id": group_id}


@router.put("/material-groups/{group_id}")
async def update_material_group(group_id: int, data: dict):
    """更新物料分组"""
    check_record_exists("sim_material_groups", group_id, error_msg="物料分组不存在")

    allowed = ["group_name", "materials"]
    query, params, has_fields = build_update_query(
        "sim_material_groups", allowed, data, json_fields=["materials"]
    )

    if not has_fields:
        raise HTTPException(status_code=400, detail="未提供有效的更新字段")

    params.append(group_id)
    execute_update(query, params)
    return {"success": True}


@router.delete("/material-groups/{group_id}")
async def delete_material_group(group_id: int):
    """删除物料分组"""
    check_record_exists("sim_material_groups", group_id, error_msg="物料分组不存在")
    execute_delete("DELETE FROM sim_material_groups WHERE id = ?", (group_id,))
    return {"success": True}


# ============================================================
# 2.8 生产工单 (WorkOrder.vue)
# ============================================================

@router.get("/work-orders")
async def get_work_orders(
    status: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    """获取工单列表"""
    offset = (page - 1) * page_size
    conditions = []
    params = []

    # 状态映射：中文 -> 英文
    status_map = {
        '待派工': ['draft', 'pending'],
        '已派工': ['dispatched'],
        '生产中': ['in_progress'],
        '已完结': ['completed'],
        '已取消': ['cancelled']
    }

    if status:
        if status in status_map:
            placeholders = ','.join(['?' for _ in status_map[status]])
            conditions.append(f"wo.status IN ({placeholders})")
            params.extend(status_map[status])
        else:
            conditions.append("wo.status = ?")
            params.append(status)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM sim_work_orders wo{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    # JOIN 获取 plan_no，并做字段映射和状态转换
    query = f"""
        SELECT
            wo.id,
            wo.work_order_no as order_no,
            p.plan_no,
            wo.product_code,
            wo.product_name,
            wo.plan_qty as quantity,
            wo.actual_qty as completed,
            wo.start_date,
            wo.end_date,
            wo.work_center as team,
            CASE wo.status
                WHEN 'draft' THEN '待派工'
                WHEN 'pending' THEN '待派工'
                WHEN 'dispatched' THEN '已派工'
                WHEN 'in_progress' THEN '生产中'
                WHEN 'confirmed' THEN '已确认'
                WHEN 'completed' THEN '已完结'
                WHEN 'cancelled' THEN '已取消'
                ELSE wo.status
            END as status,
            wo.created_at as create_time
        FROM sim_work_orders wo
        LEFT JOIN sim_production_plan p ON wo.plan_id = p.id
        {where_clause}
        ORDER BY wo.id DESC LIMIT ? OFFSET ?
    """
    query_params = params + [page_size, offset]
    rows = execute_query(query, query_params)

    return {"total": total, "page": page, "page_size": page_size, "items": [dict(r) for r in rows]}


@router.get("/work-orders/{order_id}")
async def get_work_order_detail(order_id: int):
    """获取工单详情"""
    order = execute_query("SELECT * FROM sim_work_orders WHERE id = ?", (order_id,), fetch_one=True)
    if not order:
        raise HTTPException(status_code=404, detail="工单不存在")

    materials = execute_query("SELECT * FROM sim_work_order_materials WHERE work_order_id = ?", (order_id,))
    processes = execute_query("SELECT * FROM sim_work_order_processes WHERE work_order_id = ? ORDER BY process_no", (order_id,))

    result = dict(order)
    result["materials"] = [dict(m) for m in materials]
    result["processes"] = [dict(p) for p in processes]
    return result


@router.post("/work-orders")
async def create_work_order(data: dict):
    """创建工单（使用事务确保原子性）"""
    def operations(conn):
        # 插入工单主表
        order_id = insert_with_transaction(
            conn,
            """INSERT INTO sim_work_orders
               (work_order_no, product_code, product_name, plan_qty, actual_qty, start_date, end_date, work_center, status)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (data.get("work_order_no"), data.get("product_code"), data.get("product_name"),
             data.get("plan_qty"), data.get("actual_qty", 0), data.get("start_date"), data.get("end_date"),
             data.get("work_center"), data.get("status", "draft"))
        )

        # 插入物料
        materials = data.get("materials", [])
        for mat in materials:
            insert_with_transaction(
                conn,
                "INSERT INTO sim_work_order_materials (work_order_id, material_code, material_name, required_qty, issued_qty, unit) VALUES (?, ?, ?, ?, ?, ?)",
                (order_id, mat.get("material_code"), mat.get("material_name"), mat.get("required_qty"), mat.get("issued_qty", 0), mat.get("unit"))
            )

        # 插入工序
        processes = data.get("processes", [])
        for proc in processes:
            insert_with_transaction(
                conn,
                "INSERT INTO sim_work_order_processes (work_order_id, process_no, process_name, work_center, planned_hours, actual_hours, status) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (order_id, proc.get("process_no"), proc.get("process_name"), proc.get("work_center"),
                 proc.get("planned_hours"), proc.get("actual_hours", 0), proc.get("status", "pending"))
            )

        return order_id

    order_id = execute_in_transaction(operations)
    return {"success": True, "id": order_id}


@router.put("/work-orders/{order_id}")
async def update_work_order(order_id: int, data: dict):
    """更新工单"""
    check_record_exists("sim_work_orders", order_id, error_msg="工单不存在")

    allowed = ["work_order_no", "product_code", "product_name", "plan_qty", "actual_qty",
               "start_date", "end_date", "work_center", "status"]
    query, params, has_fields = build_update_query("sim_work_orders", allowed, data)

    if not has_fields:
        raise HTTPException(status_code=400, detail="未提供有效的更新字段")

    params.append(order_id)
    execute_update(query, params)
    return {"success": True}


@router.delete("/work-orders/{order_id}")
async def delete_work_order(order_id: int):
    """删除工单（级联删除物料和工序）"""
    check_record_exists("sim_work_orders", order_id, error_msg="工单不存在")

    def operations(conn):
        from .sim_common import delete_with_transaction
        delete_with_transaction(conn, "DELETE FROM sim_work_order_materials WHERE work_order_id = ?", (order_id,))
        delete_with_transaction(conn, "DELETE FROM sim_work_order_processes WHERE work_order_id = ?", (order_id,))
        delete_with_transaction(conn, "DELETE FROM sim_work_orders WHERE id = ?", (order_id,))

    execute_in_transaction(operations)
    return {"success": True}


@router.put("/work-orders/{order_id}/materials/{material_id}")
async def update_work_order_material(order_id: int, material_id: int, data: dict):
    """更新工单物料"""
    if "issued_qty" in data:
        affected = execute_update("UPDATE sim_work_order_materials SET issued_qty = ? WHERE id = ? AND work_order_id = ?",
                       (data["issued_qty"], material_id, order_id))
        if affected == 0:
            raise HTTPException(status_code=404, detail="物料记录不存在")
    return {"success": True}


@router.put("/work-orders/{order_id}/processes/{process_id}")
async def update_work_order_process(order_id: int, process_id: int, data: dict):
    """更新工单工序"""
    allowed = ["actual_hours", "status"]
    fields = []
    params = []
    for key in allowed:
        if key in data:
            fields.append(f"{key} = ?")
            params.append(data[key])

    if fields:
        params.extend([process_id, order_id])
        affected = execute_update(f"UPDATE sim_work_order_processes SET {', '.join(fields)} WHERE id = ? AND work_order_id = ?", params)
        if affected == 0:
            raise HTTPException(status_code=404, detail="工序记录不存在")
    return {"success": True}


# ============================================================
# 2.9 工作中心 (WorkOrder.vue)
# ============================================================

@router.get("/work-centers")
async def get_work_centers():
    """获取工作中心列表"""
    rows = execute_query("SELECT * FROM sim_work_centers ORDER BY center_code")
    return [dict(r) for r in rows]


@router.post("/work-centers")
async def create_work_center(data: dict):
    """创建工作中心"""
    center_id = execute_insert(
        "INSERT INTO sim_work_centers (center_code, center_name, capacity, efficiency) VALUES (?, ?, ?, ?)",
        (data.get("center_code"), data.get("center_name"), data.get("capacity"), data.get("efficiency"))
    )
    return {"success": True, "id": center_id}


@router.post("/work-centers/batch")
async def batch_create_work_centers(data: dict):
    """批量创建工作中心"""
    centers = data.get("centers", [])
    count = 0
    for c in centers:
        execute_insert(
            "INSERT INTO sim_work_centers (center_code, center_name, capacity, efficiency) VALUES (?, ?, ?, ?)",
            (c.get("center_code"), c.get("center_name"), c.get("capacity"), c.get("efficiency"))
        )
        count += 1
    return {"success": True, "count": count}


@router.delete("/work-centers/{center_id}")
async def delete_work_center(center_id: int):
    """删除工作中心"""
    check_record_exists("sim_work_centers", center_id, error_msg="工作中心不存在")
    execute_delete("DELETE FROM sim_work_centers WHERE id = ?", (center_id,))
    return {"success": True}


# ============================================================
# 2.10 工序定义 (WorkOrder.vue)
# ============================================================

@router.get("/processes")
async def get_processes():
    """获取工序列表"""
    rows = execute_query("SELECT * FROM sim_processes ORDER BY process_code")
    return [dict(r) for r in rows]


@router.post("/processes")
async def create_process(data: dict):
    """创建工序"""
    process_id = execute_insert(
        "INSERT INTO sim_processes (process_code, process_name, standard_hours) VALUES (?, ?, ?)",
        (data.get("process_code"), data.get("process_name"), data.get("standard_hours"))
    )
    return {"success": True, "id": process_id}


@router.post("/processes/batch")
async def batch_create_processes(data: dict):
    """批量创建工序"""
    processes = data.get("processes", [])
    count = 0
    for p in processes:
        execute_insert(
            "INSERT INTO sim_processes (process_code, process_name, standard_hours) VALUES (?, ?, ?)",
            (p.get("process_code"), p.get("process_name"), p.get("standard_hours"))
        )
        count += 1
    return {"success": True, "count": count}


@router.delete("/processes/{process_id}")
async def delete_process(process_id: int):
    """删除工序"""
    check_record_exists("sim_processes", process_id, error_msg="工序不存在")
    execute_delete("DELETE FROM sim_processes WHERE id = ?", (process_id,))
    return {"success": True}


# ============================================================
# 2.11 看板数据 (PlanDashboard.vue)
# ============================================================

@router.get("/dashboard/stats")
async def get_dashboard_stats():
    """获取看板统计数据"""
    row = execute_query("SELECT * FROM sim_dashboard_stats LIMIT 1", fetch_one=True)
    if row:
        return dict(row)
    return {"total_plans": 12, "in_progress": 5, "completed": 6, "delayed": 1}


@router.get("/dashboard/detail")
async def get_dashboard_detail():
    """获取看板明细数据"""
    rows = execute_query("SELECT * FROM sim_dashboard_detail ORDER BY id")
    return [dict(r) for r in rows]


@router.get("/dashboard/monitor")
async def get_dashboard_monitor():
    """获取看板监控数据"""
    rows = execute_query("SELECT * FROM sim_dashboard_monitor ORDER BY id")
    return [dict(r) for r in rows]


@router.get("/dashboard/line-status")
async def get_dashboard_line_status():
    """获取生产线状态详情"""
    rows = execute_query("SELECT * FROM sim_dashboard_line_status ORDER BY id")
    return [dict(r) for r in rows]


@router.get("/dashboard/material-status")
async def get_dashboard_material_status():
    """获取原材料余量详情"""
    rows = execute_query("SELECT * FROM sim_dashboard_material_status ORDER BY id")
    return [dict(r) for r in rows]


@router.get("/dashboard/decision")
async def get_dashboard_decision():
    """获取决策数据"""
    rows = execute_query("SELECT * FROM sim_dashboard_decision ORDER BY id")
    return [dict(r) for r in rows]


@router.get("/dashboard/material")
async def get_dashboard_material():
    """获取物资参数数据"""
    rows = execute_query("SELECT * FROM sim_dashboard_material ORDER BY id")
    return [dict(r) for r in rows]


@router.get("/dashboard/trend")
async def get_dashboard_trend():
    """获取趋势数据"""
    rows = execute_query("SELECT * FROM sim_dashboard_trend ORDER BY day_offset")
    return [dict(r) for r in rows]
