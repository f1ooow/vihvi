"""
配送管理模块 - 模拟数据 API
包含：配送订单、拣货任务、配送调度
"""
from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from database import execute_query, execute_insert, execute_update, execute_delete
from .sim_common import (
    parse_json_field, serialize_json_field, row_to_dict,
    check_record_exists, build_update_query
)

router = APIRouter()


# ============================================================
# 4.1 配送订单 (OrderManagement.vue)
# ============================================================

@router.get("/orders")
async def get_delivery_orders(
    status: Optional[str] = None,
    order_type: Optional[str] = None,
    channel: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    """获取配送订单列表"""
    offset = (page - 1) * page_size
    conditions = []
    params = []

    if status:
        conditions.append("status = ?")
        params.append(status)
    if order_type:
        conditions.append("order_type = ?")
        params.append(order_type)
    if channel:
        conditions.append("channel = ?")
        params.append(channel)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM sim_delivery_orders{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"SELECT * FROM sim_delivery_orders{where_clause} ORDER BY id DESC LIMIT ? OFFSET ?"
    params.extend([page_size, offset])
    rows = execute_query(query, params)

    items = [row_to_dict(r, json_fields=["items", "audit_items"]) for r in rows]
    return {"total": total, "page": page, "page_size": page_size, "items": items}


@router.get("/orders/{order_id}")
async def get_delivery_order_detail(order_id: int):
    """获取配送订单详情"""
    row = execute_query("SELECT * FROM sim_delivery_orders WHERE id = ?", (order_id,), fetch_one=True)
    if not row:
        raise HTTPException(status_code=404, detail="订单不存在")
    return row_to_dict(row, json_fields=["items", "audit_items"])


@router.post("/orders")
async def create_delivery_order(data: dict):
    """创建配送订单"""
    order_id = execute_insert(
        """INSERT INTO sim_delivery_orders
           (order_no, order_type, channel, customer, address, order_time, delivery_time, status, warehouse, items, audit_items)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (data.get("order_no"), data.get("order_type"), data.get("channel"), data.get("customer"),
         data.get("address"), data.get("order_time"), data.get("delivery_time"),
         data.get("status", "pending"), data.get("warehouse"),
         serialize_json_field(data.get("items")), serialize_json_field(data.get("audit_items")))
    )
    return {"success": True, "id": order_id}


@router.put("/orders/{order_id}")
async def update_delivery_order(order_id: int, data: dict):
    """更新配送订单"""
    check_record_exists("sim_delivery_orders", order_id, error_msg="订单不存在")

    allowed = ["order_no", "order_type", "channel", "customer", "address", "order_time",
               "delivery_time", "status", "warehouse", "items", "audit_items"]
    query, params, has_fields = build_update_query(
        "sim_delivery_orders", allowed, data, json_fields=["items", "audit_items"]
    )

    if not has_fields:
        raise HTTPException(status_code=400, detail="未提供有效的更新字段")

    params.append(order_id)
    execute_update(query, params)
    return {"success": True}


@router.delete("/orders/{order_id}")
async def delete_delivery_order(order_id: int):
    """删除配送订单"""
    check_record_exists("sim_delivery_orders", order_id, error_msg="订单不存在")
    execute_delete("DELETE FROM sim_delivery_orders WHERE id = ?", (order_id,))
    return {"success": True}


@router.post("/orders/batch")
async def batch_create_orders(data: dict):
    """批量创建配送订单"""
    orders = data.get("orders", [])
    count = 0
    for order in orders:
        execute_insert(
            """INSERT INTO sim_delivery_orders
               (order_no, order_type, channel, customer, address, order_time, delivery_time, status, warehouse, items, audit_items)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (order.get("order_no"), order.get("order_type"), order.get("channel"), order.get("customer"),
             order.get("address"), order.get("order_time"), order.get("delivery_time"),
             order.get("status", "pending"), order.get("warehouse"),
             serialize_json_field(order.get("items")), serialize_json_field(order.get("audit_items")))
        )
        count += 1
    return {"success": True, "count": count}


# ============================================================
# 4.2 拣货任务 (PickingManagement.vue)
# ============================================================

@router.get("/picking")
async def get_picking_tasks(
    status: Optional[str] = None,
    warehouse: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    """获取拣货任务列表"""
    offset = (page - 1) * page_size
    conditions = []
    params = []

    if status:
        conditions.append("status = ?")
        params.append(status)
    if warehouse:
        conditions.append("warehouse = ?")
        params.append(warehouse)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM sim_picking_tasks{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"SELECT * FROM sim_picking_tasks{where_clause} ORDER BY id DESC LIMIT ? OFFSET ?"
    params.extend([page_size, offset])
    rows = execute_query(query, params)

    items = [row_to_dict(r, json_fields=["items"]) for r in rows]
    return {"total": total, "page": page, "page_size": page_size, "items": items}


@router.get("/picking/{task_id}")
async def get_picking_task_detail(task_id: int):
    """获取拣货任务详情"""
    row = execute_query("SELECT * FROM sim_picking_tasks WHERE id = ?", (task_id,), fetch_one=True)
    if not row:
        raise HTTPException(status_code=404, detail="任务不存在")
    return row_to_dict(row, json_fields=["items"])


@router.post("/picking")
async def create_picking_task(data: dict):
    """创建拣货任务"""
    task_id = execute_insert(
        """INSERT INTO sim_picking_tasks (task_no, order_no, warehouse, picker, status, items)
           VALUES (?, ?, ?, ?, ?, ?)""",
        (data.get("task_no"), data.get("order_no"), data.get("warehouse"),
         data.get("picker"), data.get("status", "pending"), serialize_json_field(data.get("items")))
    )
    return {"success": True, "id": task_id}


@router.put("/picking/{task_id}")
async def update_picking_task(task_id: int, data: dict):
    """更新拣货任务"""
    check_record_exists("sim_picking_tasks", task_id, error_msg="任务不存在")

    allowed = ["task_no", "order_no", "warehouse", "picker", "status", "items"]
    query, params, has_fields = build_update_query(
        "sim_picking_tasks", allowed, data, json_fields=["items"]
    )

    if not has_fields:
        raise HTTPException(status_code=400, detail="未提供有效的更新字段")

    params.append(task_id)
    execute_update(query, params)
    return {"success": True}


@router.delete("/picking/{task_id}")
async def delete_picking_task(task_id: int):
    """删除拣货任务"""
    check_record_exists("sim_picking_tasks", task_id, error_msg="任务不存在")
    execute_delete("DELETE FROM sim_picking_tasks WHERE id = ?", (task_id,))
    return {"success": True}


@router.post("/picking/batch")
async def batch_create_picking_tasks(data: dict):
    """批量创建拣货任务"""
    tasks = data.get("tasks", [])
    count = 0
    for task in tasks:
        execute_insert(
            """INSERT INTO sim_picking_tasks (task_no, order_no, warehouse, picker, status, items)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (task.get("task_no"), task.get("order_no"), task.get("warehouse"),
             task.get("picker"), task.get("status", "pending"), serialize_json_field(task.get("items")))
        )
        count += 1
    return {"success": True, "count": count}


# ============================================================
# 4.3 配送调度 (DeliveryDispatch.vue)
# ============================================================

@router.get("/dispatch")
async def get_dispatch_orders(
    status: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    """获取配送调度订单列表"""
    offset = (page - 1) * page_size
    conditions = []
    params = []

    if status:
        conditions.append("status = ?")
        params.append(status)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM sim_dispatch_orders{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"SELECT * FROM sim_dispatch_orders{where_clause} ORDER BY id DESC LIMIT ? OFFSET ?"
    params.extend([page_size, offset])
    rows = execute_query(query, params)

    return {"total": total, "page": page, "page_size": page_size, "items": [dict(r) for r in rows]}


@router.get("/dispatch/{dispatch_id}")
async def get_dispatch_order_detail(dispatch_id: int):
    """获取配送调度详情"""
    row = execute_query("SELECT * FROM sim_dispatch_orders WHERE id = ?", (dispatch_id,), fetch_one=True)
    if not row:
        raise HTTPException(status_code=404, detail="配送单不存在")
    return dict(row)


@router.post("/dispatch")
async def create_dispatch_order(data: dict):
    """创建配送调度订单"""
    dispatch_id = execute_insert(
        """INSERT INTO sim_dispatch_orders
           (dispatch_no, cargo, customer, address, dispatch_time, status, anomaly_reason,
            loading_done, delivering_done, signed_done, loading_photo, sign_photo)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (data.get("dispatch_no"), data.get("cargo"), data.get("customer"), data.get("address"),
         data.get("dispatch_time"), data.get("status", "pending"), data.get("anomaly_reason"),
         data.get("loading_done", 0), data.get("delivering_done", 0), data.get("signed_done", 0),
         data.get("loading_photo"), data.get("sign_photo"))
    )
    return {"success": True, "id": dispatch_id}


@router.put("/dispatch/{dispatch_id}")
async def update_dispatch_order(dispatch_id: int, data: dict):
    """更新配送调度订单"""
    check_record_exists("sim_dispatch_orders", dispatch_id, error_msg="配送单不存在")

    allowed = ["dispatch_no", "cargo", "customer", "address", "dispatch_time", "status", "anomaly_reason",
               "loading_done", "delivering_done", "signed_done", "loading_photo", "sign_photo"]
    query, params, has_fields = build_update_query("sim_dispatch_orders", allowed, data)

    if not has_fields:
        raise HTTPException(status_code=400, detail="未提供有效的更新字段")

    params.append(dispatch_id)
    execute_update(query, params)
    return {"success": True}


@router.delete("/dispatch/{dispatch_id}")
async def delete_dispatch_order(dispatch_id: int):
    """删除配送调度订单"""
    check_record_exists("sim_dispatch_orders", dispatch_id, error_msg="配送单不存在")
    execute_delete("DELETE FROM sim_dispatch_orders WHERE id = ?", (dispatch_id,))
    return {"success": True}


@router.post("/dispatch/batch")
async def batch_create_dispatch_orders(data: dict):
    """批量创建配送调度订单"""
    orders = data.get("orders", [])
    count = 0
    for order in orders:
        execute_insert(
            """INSERT INTO sim_dispatch_orders
               (dispatch_no, cargo, customer, address, dispatch_time, status, anomaly_reason,
                loading_done, delivering_done, signed_done, loading_photo, sign_photo)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (order.get("dispatch_no"), order.get("cargo"), order.get("customer"), order.get("address"),
             order.get("dispatch_time"), order.get("status", "pending"), order.get("anomaly_reason"),
             order.get("loading_done", 0), order.get("delivering_done", 0), order.get("signed_done", 0),
             order.get("loading_photo"), order.get("sign_photo"))
        )
        count += 1
    return {"success": True, "count": count}


# ============================================================
# 配送环节更新
# ============================================================

@router.put("/dispatch/{dispatch_id}/loading")
async def update_dispatch_loading(dispatch_id: int, data: dict):
    """更新装车状态"""
    check_record_exists("sim_dispatch_orders", dispatch_id, error_msg="配送单不存在")
    execute_update(
        "UPDATE sim_dispatch_orders SET loading_done = ?, loading_photo = ?, status = ? WHERE id = ?",
        (1, data.get("loading_photo"), "loading", dispatch_id)
    )
    return {"success": True}


@router.put("/dispatch/{dispatch_id}/delivering")
async def update_dispatch_delivering(dispatch_id: int):
    """更新配送中状态"""
    check_record_exists("sim_dispatch_orders", dispatch_id, error_msg="配送单不存在")
    execute_update(
        "UPDATE sim_dispatch_orders SET delivering_done = ?, status = ? WHERE id = ?",
        (1, "delivering", dispatch_id)
    )
    return {"success": True}


@router.put("/dispatch/{dispatch_id}/signed")
async def update_dispatch_signed(dispatch_id: int, data: dict):
    """更新签收状态"""
    check_record_exists("sim_dispatch_orders", dispatch_id, error_msg="配送单不存在")
    execute_update(
        "UPDATE sim_dispatch_orders SET signed_done = ?, sign_photo = ?, status = ? WHERE id = ?",
        (1, data.get("sign_photo"), "signed", dispatch_id)
    )
    return {"success": True}


@router.put("/dispatch/{dispatch_id}/exception")
async def update_dispatch_exception(dispatch_id: int, data: dict):
    """更新异常状态"""
    check_record_exists("sim_dispatch_orders", dispatch_id, error_msg="配送单不存在")
    execute_update(
        "UPDATE sim_dispatch_orders SET status = ?, anomaly_reason = ? WHERE id = ?",
        ("exception", data.get("anomaly_reason"), dispatch_id)
    )
    return {"success": True}
