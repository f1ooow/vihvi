"""
供应商管理模块 - 模拟数据 API
包含：准入审核、AVL名录、RFI、评级、采购订单、合同、订单跟踪、三单匹配、绩效、配额、履约、索赔
"""
from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List
from pydantic import BaseModel
from database import execute_query, execute_insert, execute_update, execute_delete
from .sim_common import (
    serialize_json_field, row_to_dict,
    check_record_exists, build_update_query,
    execute_in_transaction, insert_with_transaction
)

router = APIRouter()


# ============================================================
# 1.1 供应商准入审核 (SupplierAudit.vue)
# ============================================================

class AuditCreate(BaseModel):
    apply_no: Optional[str] = None
    name: str
    location: Optional[str] = None
    owner: Optional[str] = None
    apply_date: Optional[str] = None
    status: Optional[str] = "pending"
    trap_type: Optional[str] = "normal"
    trap_reason: Optional[str] = None


class AuditItemCreate(BaseModel):
    audit_id: int
    item_index: int
    item_name: str
    item_type: Optional[str] = None
    file_name: Optional[str] = None
    audit_state: Optional[str] = "pending"


@router.get("/audit")
async def get_audit_list(
    status: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    """获取供应商准入审核列表"""
    offset = (page - 1) * page_size
    conditions = []
    params = []

    if status:
        conditions.append("status = ?")
        params.append(status)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM sim_supplier_audit{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"SELECT * FROM sim_supplier_audit{where_clause} ORDER BY id DESC LIMIT ? OFFSET ?"
    params.extend([page_size, offset])
    rows = execute_query(query, params)

    return {"total": total, "page": page, "page_size": page_size, "items": [dict(r) for r in rows]}


@router.get("/audit/{audit_id}")
async def get_audit_detail(audit_id: int):
    """获取审核详情及审核项"""
    audit = execute_query("SELECT * FROM sim_supplier_audit WHERE id = ?", (audit_id,), fetch_one=True)
    if not audit:
        raise HTTPException(status_code=404, detail="审核记录不存在")

    items = execute_query("SELECT * FROM sim_supplier_audit_items WHERE audit_id = ? ORDER BY item_index", (audit_id,))

    result = dict(audit)
    result["items"] = [dict(i) for i in items]
    return result


@router.post("/audit")
async def create_audit(data: AuditCreate):
    """创建审核记录"""
    audit_id = execute_insert(
        "INSERT INTO sim_supplier_audit (apply_no, name, location, owner, apply_date, status, trap_type, trap_reason) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (data.apply_no, data.name, data.location, data.owner, data.apply_date, data.status, data.trap_type, data.trap_reason)
    )
    return {"success": True, "id": audit_id}


@router.put("/audit/{audit_id}")
async def update_audit(audit_id: int, data: dict):
    """更新审核记录"""
    check_record_exists("sim_supplier_audit", audit_id, error_msg="审核记录不存在")

    allowed = ["apply_no", "name", "location", "owner", "apply_date", "status", "trap_type", "trap_reason"]
    query, params, has_fields = build_update_query("sim_supplier_audit", allowed, data)

    if not has_fields:
        raise HTTPException(status_code=400, detail="未提供有效的更新字段")

    params.append(audit_id)
    execute_update(query, params)
    return {"success": True}


@router.post("/audit/{audit_id}/items")
async def add_audit_item(audit_id: int, data: AuditItemCreate):
    """添加审核项"""
    item_id = execute_insert(
        "INSERT INTO sim_supplier_audit_items (audit_id, item_index, item_name, item_type, file_name, audit_state) VALUES (?, ?, ?, ?, ?, ?)",
        (audit_id, data.item_index, data.item_name, data.item_type, data.file_name, data.audit_state)
    )
    return {"success": True, "id": item_id}


@router.put("/audit/items/{item_id}")
async def update_audit_item(item_id: int, data: dict):
    """更新审核项状态"""
    check_record_exists("sim_supplier_audit_items", item_id, error_msg="审核项不存在")

    if "audit_state" in data:
        execute_update("UPDATE sim_supplier_audit_items SET audit_state = ? WHERE id = ?", (data["audit_state"], item_id))
    return {"success": True}


# ============================================================
# 1.2 AVL名录 (SupplierAVL.vue)
# ============================================================

class AVLCreate(BaseModel):
    vendor_code: str
    name: str
    category: Optional[str] = None
    location: Optional[str] = None
    rating: Optional[str] = None
    status: Optional[str] = "pending"
    note: Optional[str] = None
    detail_rep: Optional[str] = None
    detail_cap: Optional[str] = None
    detail_date: Optional[str] = None
    detail_addr: Optional[str] = None
    detail_prod: Optional[str] = None
    detail_tel: Optional[str] = None
    detail_certs: Optional[List] = None
    detail_scores: Optional[List] = None
    is_task_group: Optional[int] = 0


@router.get("/avl")
async def get_avl_list(
    status: Optional[str] = None,
    rating: Optional[str] = None,
    is_task_group: Optional[int] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100)
):
    """获取AVL名录"""
    offset = (page - 1) * page_size
    conditions = []
    params = []

    if status:
        conditions.append("status = ?")
        params.append(status)
    if rating:
        conditions.append("rating = ?")
        params.append(rating)
    if is_task_group is not None:
        conditions.append("is_task_group = ?")
        params.append(is_task_group)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM sim_supplier_avl{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"SELECT * FROM sim_supplier_avl{where_clause} ORDER BY vendor_code LIMIT ? OFFSET ?"
    params.extend([page_size, offset])
    rows = execute_query(query, params)

    items = []
    for r in rows:
        item = row_to_dict(r, json_fields=["detail_certs", "detail_scores"])
        items.append(item)

    return {"total": total, "page": page, "page_size": page_size, "items": items}


@router.get("/avl/{avl_id}")
async def get_avl_detail(avl_id: int):
    """获取AVL详情"""
    row = execute_query("SELECT * FROM sim_supplier_avl WHERE id = ?", (avl_id,), fetch_one=True)
    if not row:
        raise HTTPException(status_code=404, detail="AVL记录不存在")
    return row_to_dict(row, json_fields=["detail_certs", "detail_scores"])


@router.post("/avl")
async def create_avl(data: AVLCreate):
    """创建AVL记录"""
    avl_id = execute_insert(
        """INSERT INTO sim_supplier_avl
           (vendor_code, name, category, location, rating, status, note,
            detail_rep, detail_cap, detail_date, detail_addr, detail_prod, detail_tel,
            detail_certs, detail_scores, is_task_group)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (data.vendor_code, data.name, data.category, data.location, data.rating, data.status, data.note,
         data.detail_rep, data.detail_cap, data.detail_date, data.detail_addr, data.detail_prod, data.detail_tel,
         serialize_json_field(data.detail_certs), serialize_json_field(data.detail_scores), data.is_task_group)
    )
    return {"success": True, "id": avl_id}


@router.put("/avl/{avl_id}")
async def update_avl(avl_id: int, data: dict):
    """更新AVL记录"""
    check_record_exists("sim_supplier_avl", avl_id, error_msg="AVL记录不存在")

    allowed = ["vendor_code", "name", "category", "location", "rating", "status", "note",
               "detail_rep", "detail_cap", "detail_date", "detail_addr", "detail_prod", "detail_tel",
               "detail_certs", "detail_scores", "is_task_group"]
    query, params, has_fields = build_update_query(
        "sim_supplier_avl", allowed, data, json_fields=["detail_certs", "detail_scores"]
    )

    if not has_fields:
        raise HTTPException(status_code=400, detail="未提供有效的更新字段")

    params.append(avl_id)
    execute_update(query, params)
    return {"success": True}


@router.delete("/avl/{avl_id}")
async def delete_avl(avl_id: int):
    """删除AVL记录"""
    check_record_exists("sim_supplier_avl", avl_id, error_msg="AVL记录不存在")
    execute_delete("DELETE FROM sim_supplier_avl WHERE id = ?", (avl_id,))
    return {"success": True}


# ============================================================
# 1.3 RFI信息邀请 (SupplierRFI.vue)
# ============================================================

@router.get("/rfi")
async def get_rfi_list(
    status: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    """获取RFI列表"""
    offset = (page - 1) * page_size
    conditions = []
    params = []

    if status:
        conditions.append("status = ?")
        params.append(status)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM sim_rfi{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"SELECT * FROM sim_rfi{where_clause} ORDER BY id DESC LIMIT ? OFFSET ?"
    params.extend([page_size, offset])
    rows = execute_query(query, params)

    return {"total": total, "page": page, "page_size": page_size, "items": [dict(r) for r in rows]}


@router.get("/rfi/{rfi_id}")
async def get_rfi_detail(rfi_id: int):
    """获取RFI详情"""
    row = execute_query("SELECT * FROM sim_rfi WHERE id = ?", (rfi_id,), fetch_one=True)
    if not row:
        raise HTTPException(status_code=404, detail="RFI记录不存在")
    return dict(row)


@router.post("/rfi")
async def create_rfi(data: dict):
    """创建RFI"""
    rfi_id = execute_insert(
        """INSERT INTO sim_rfi (rfi_no, title, receiver, create_date, status, template_type, capacity, facilities, certs, client)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (data.get("rfi_no"), data.get("title"), data.get("receiver"), data.get("create_date"),
         data.get("status", "waiting"), data.get("template_type"),
         data.get("capacity"), data.get("facilities"), data.get("certs"), data.get("client"))
    )
    return {"success": True, "id": rfi_id}


@router.put("/rfi/{rfi_id}")
async def update_rfi(rfi_id: int, data: dict):
    """更新RFI"""
    check_record_exists("sim_rfi", rfi_id, error_msg="RFI记录不存在")

    allowed = ["rfi_no", "title", "receiver", "create_date", "status", "template_type", "capacity", "facilities", "certs", "client"]
    query, params, has_fields = build_update_query("sim_rfi", allowed, data)

    if not has_fields:
        raise HTTPException(status_code=400, detail="未提供有效的更新字段")

    params.append(rfi_id)
    execute_update(query, params)
    return {"success": True}


# ============================================================
# 1.4 供应商评分与评级 (SupplierRating.vue)
# ============================================================

@router.get("/rating")
async def get_rating_list():
    """获取评分列表"""
    rows = execute_query("SELECT * FROM sim_supplier_rating ORDER BY id")
    return [dict(r) for r in rows]


@router.post("/rating")
async def create_rating(data: dict):
    """创建评分记录"""
    rating_id = execute_insert(
        """INSERT INTO sim_supplier_rating (name, q_score, c_score, d_score, s_score, total, grade, is_editable)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (data.get("name"), data.get("q_score", 0), data.get("c_score", 0), data.get("d_score", 0),
         data.get("s_score", 0), data.get("total", 0), data.get("grade"), data.get("is_editable", 0))
    )
    return {"success": True, "id": rating_id}


@router.put("/rating/{rating_id}")
async def update_rating(rating_id: int, data: dict):
    """更新评分"""
    check_record_exists("sim_supplier_rating", rating_id, error_msg="评分记录不存在")

    q = data.get("q_score", 0)
    c = data.get("c_score", 0)
    d = data.get("d_score", 0)
    s = data.get("s_score", 0)

    # QCDS 加权: Q(50%) + C(15%) + D(25%) + S(10%)
    total = q * 0.5 + c * 0.15 + d * 0.25 + s * 0.1

    # 评级计算
    if total >= 90:
        grade = "A"
    elif total >= 75:
        grade = "B"
    elif total >= 60:
        grade = "C"
    else:
        grade = "D"

    execute_update(
        "UPDATE sim_supplier_rating SET q_score = ?, c_score = ?, d_score = ?, s_score = ?, total = ?, grade = ? WHERE id = ?",
        (q, c, d, s, total, grade, rating_id)
    )
    return {"success": True, "total": round(total, 2), "grade": grade}


# ============================================================
# 1.5 采购订单 (PurchaseOrder.vue)
# ============================================================

@router.get("/purchase-orders")
async def get_purchase_orders(
    status: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    """获取采购订单列表"""
    offset = (page - 1) * page_size
    conditions = []
    params = []

    if status:
        conditions.append("status = ?")
        params.append(status)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM sim_purchase_orders{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"SELECT * FROM sim_purchase_orders{where_clause} ORDER BY id DESC LIMIT ? OFFSET ?"
    params.extend([page_size, offset])
    rows = execute_query(query, params)

    return {"total": total, "page": page, "page_size": page_size, "items": [dict(r) for r in rows]}


@router.get("/purchase-orders/{order_id}")
async def get_purchase_order_detail(order_id: int):
    """获取采购订单详情"""
    order = execute_query("SELECT * FROM sim_purchase_orders WHERE id = ?", (order_id,), fetch_one=True)
    if not order:
        raise HTTPException(status_code=404, detail="订单不存在")

    items = execute_query("SELECT * FROM sim_purchase_order_items WHERE order_id = ?", (order_id,))

    result = dict(order)
    result["items"] = [dict(i) for i in items]
    return result


@router.post("/purchase-orders")
async def create_purchase_order(data: dict):
    """创建采购订单（使用事务确保原子性）"""
    def operations(conn):
        order_id = insert_with_transaction(
            conn,
            """INSERT INTO sim_purchase_orders (order_no, supplier_id, supplier_name, order_date, delivery_date, total_amount, status, payment_term, delivery_term)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (data.get("order_no"), data.get("supplier_id"), data.get("supplier_name"), data.get("order_date"),
             data.get("delivery_date"), data.get("total_amount", 0), data.get("status", "pending"),
             data.get("payment_term"), data.get("delivery_term"))
        )

        # 插入明细
        for item in data.get("items", []):
            insert_with_transaction(
                conn,
                "INSERT INTO sim_purchase_order_items (order_id, item_name, spec, qty, unit, price, total) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (order_id, item.get("item_name"), item.get("spec"), item.get("qty"), item.get("unit"), item.get("price"), item.get("total"))
            )

        return order_id

    order_id = execute_in_transaction(operations)
    return {"success": True, "id": order_id}


@router.put("/purchase-orders/{order_id}")
async def update_purchase_order(order_id: int, data: dict):
    """更新采购订单"""
    check_record_exists("sim_purchase_orders", order_id, error_msg="订单不存在")

    allowed = ["order_no", "supplier_id", "supplier_name", "order_date", "delivery_date", "total_amount", "status", "payment_term", "delivery_term"]
    query, params, has_fields = build_update_query("sim_purchase_orders", allowed, data)

    if not has_fields:
        raise HTTPException(status_code=400, detail="未提供有效的更新字段")

    params.append(order_id)
    execute_update(query, params)
    return {"success": True}


# ============================================================
# 1.6 电子合同 (ElectronicContract.vue)
# ============================================================

@router.get("/contracts")
async def get_contracts(
    status: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    """获取合同列表"""
    offset = (page - 1) * page_size
    conditions = []
    params = []

    if status:
        conditions.append("status = ?")
        params.append(status)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM sim_contracts{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"SELECT * FROM sim_contracts{where_clause} ORDER BY id DESC LIMIT ? OFFSET ?"
    params.extend([page_size, offset])
    rows = execute_query(query, params)

    items = [row_to_dict(r, json_fields=["items"]) for r in rows]
    return {"total": total, "page": page, "page_size": page_size, "items": items}


@router.get("/contracts/{contract_id}")
async def get_contract_detail(contract_id: int):
    """获取合同详情"""
    row = execute_query("SELECT * FROM sim_contracts WHERE id = ?", (contract_id,), fetch_one=True)
    if not row:
        raise HTTPException(status_code=404, detail="合同不存在")
    return row_to_dict(row, json_fields=["items"])


@router.post("/contracts")
async def create_contract(data: dict):
    """创建合同"""
    contract_id = execute_insert(
        """INSERT INTO sim_contracts (contract_no, name, po_no, supplier, create_time, archive_date, status, items)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (data.get("contract_no"), data.get("name"), data.get("po_no"), data.get("supplier"),
         data.get("create_time"), data.get("archive_date"), data.get("status", "pending"),
         serialize_json_field(data.get("items")))
    )
    return {"success": True, "id": contract_id}


@router.put("/contracts/{contract_id}")
async def update_contract(contract_id: int, data: dict):
    """更新合同"""
    check_record_exists("sim_contracts", contract_id, error_msg="合同不存在")

    allowed = ["contract_no", "name", "po_no", "supplier", "create_time", "archive_date", "status", "items"]
    query, params, has_fields = build_update_query(
        "sim_contracts", allowed, data, json_fields=["items"]
    )

    if not has_fields:
        raise HTTPException(status_code=400, detail="未提供有效的更新字段")

    params.append(contract_id)
    execute_update(query, params)
    return {"success": True}


# ============================================================
# 1.7 订单跟踪 (OrderTracking.vue)
# ============================================================

@router.get("/order-tracking")
async def get_order_tracking_list():
    """获取订单跟踪场景列表"""
    rows = execute_query("SELECT * FROM sim_order_tracking ORDER BY id")
    items = [row_to_dict(r, json_fields=["keywords"]) for r in rows]
    return items


@router.get("/order-tracking/{tracking_id}")
async def get_order_tracking_detail(tracking_id: int):
    """获取订单跟踪详情及事件流"""
    tracking = execute_query("SELECT * FROM sim_order_tracking WHERE id = ?", (tracking_id,), fetch_one=True)
    if not tracking:
        raise HTTPException(status_code=404, detail="跟踪记录不存在")

    events = execute_query("SELECT * FROM sim_order_tracking_events WHERE tracking_id = ? ORDER BY sort_order", (tracking_id,))

    result = row_to_dict(tracking, json_fields=["keywords"])
    result["events"] = [dict(e) for e in events]
    return result


@router.post("/order-tracking")
async def create_order_tracking(data: dict):
    """创建订单跟踪场景（使用事务确保原子性）"""
    def operations(conn):
        tracking_id = insert_with_transaction(
            conn,
            """INSERT INTO sim_order_tracking (supplier_name, order_no, days_left, risk_type, correct_strategy, strategy_a_desc, strategy_b_desc, keywords)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            (data.get("supplier_name"), data.get("order_no"), data.get("days_left"), data.get("risk_type"),
             data.get("correct_strategy"), data.get("strategy_a_desc"), data.get("strategy_b_desc"),
             serialize_json_field(data.get("keywords")))
        )

        # 插入事件流
        for i, event in enumerate(data.get("events", [])):
            insert_with_transaction(
                conn,
                "INSERT INTO sim_order_tracking_events (tracking_id, event_time, event_type, event_icon, event_source, content, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (tracking_id, event.get("event_time"), event.get("event_type"), event.get("event_icon"),
                 event.get("event_source"), event.get("content"), i)
            )

        return tracking_id

    tracking_id = execute_in_transaction(operations)
    return {"success": True, "id": tracking_id}


# ============================================================
# 1.8 三单匹配 (ThreeWayMatch.vue)
# ============================================================

@router.get("/three-way-match")
async def get_three_way_match_list(
    status: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    """获取三单匹配列表"""
    offset = (page - 1) * page_size
    conditions = []
    params = []

    if status:
        conditions.append("status = ?")
        params.append(status)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM sim_three_way_match{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"SELECT * FROM sim_three_way_match{where_clause} ORDER BY id LIMIT ? OFFSET ?"
    params.extend([page_size, offset])
    rows = execute_query(query, params)

    return {"total": total, "page": page, "page_size": page_size, "items": [dict(r) for r in rows]}


@router.get("/three-way-match/{match_id}")
async def get_three_way_match_detail(match_id: int):
    """获取三单匹配详情"""
    row = execute_query("SELECT * FROM sim_three_way_match WHERE id = ?", (match_id,), fetch_one=True)
    if not row:
        raise HTTPException(status_code=404, detail="匹配记录不存在")
    return dict(row)


@router.post("/three-way-match")
async def create_three_way_match(data: dict):
    """创建三单匹配记录"""
    match_id = execute_insert(
        """INSERT INTO sim_three_way_match
           (pay_id, order_id, supplier, item, spec, status,
            po_vendor, po_price, po_qty, po_total,
            dn_vendor, dn_qty, remark,
            inv_vendor, inv_price, inv_qty, inv_total,
            has_trap, trap_type, correct_action)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (data.get("pay_id"), data.get("order_id"), data.get("supplier"), data.get("item"), data.get("spec"),
         data.get("status", "pending"),
         data.get("po_vendor"), data.get("po_price"), data.get("po_qty"), data.get("po_total"),
         data.get("dn_vendor"), data.get("dn_qty"), data.get("remark"),
         data.get("inv_vendor"), data.get("inv_price"), data.get("inv_qty"), data.get("inv_total"),
         data.get("has_trap", 0), data.get("trap_type"), data.get("correct_action"))
    )
    return {"success": True, "id": match_id}


@router.put("/three-way-match/{match_id}")
async def update_three_way_match(match_id: int, data: dict):
    """更新三单匹配状态"""
    check_record_exists("sim_three_way_match", match_id, error_msg="匹配记录不存在")

    if "status" in data:
        execute_update("UPDATE sim_three_way_match SET status = ? WHERE id = ?", (data["status"], match_id))
    return {"success": True}


# ============================================================
# 1.9 绩效看板 (SupplierPerformance.vue)
# ============================================================

@router.get("/performance")
async def get_performance_list():
    """获取绩效数据列表"""
    rows = execute_query("SELECT * FROM sim_supplier_performance ORDER BY id")
    items = []
    for r in rows:
        item = row_to_dict(r, json_fields=["delivery_log", "qc_report", "price_events", "monthly_scores", "std_trends"])
        items.append(item)
    return items


@router.get("/performance/{perf_id}")
async def get_performance_detail(perf_id: int):
    """获取绩效详情"""
    row = execute_query("SELECT * FROM sim_supplier_performance WHERE id = ?", (perf_id,), fetch_one=True)
    if not row:
        raise HTTPException(status_code=404, detail="绩效记录不存在")
    return row_to_dict(row, json_fields=["delivery_log", "qc_report", "price_events", "monthly_scores", "std_trends"])


@router.post("/performance")
async def create_performance(data: dict):
    """创建绩效数据"""
    perf_id = execute_insert(
        """INSERT INTO sim_supplier_performance
           (supplier_code, supplier_name, quarter, delivery_log, delivery_on_time, delivery_delayed,
            qc_report, qc_passed, qc_failed, price_events, monthly_scores,
            std_delivery_rate, std_quality_rate, std_c_score, std_s_score, std_trends)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (data.get("supplier_code"), data.get("supplier_name"), data.get("quarter"),
         serialize_json_field(data.get("delivery_log")), data.get("delivery_on_time"), data.get("delivery_delayed"),
         serialize_json_field(data.get("qc_report")), data.get("qc_passed"), data.get("qc_failed"),
         serialize_json_field(data.get("price_events")), serialize_json_field(data.get("monthly_scores")),
         data.get("std_delivery_rate"), data.get("std_quality_rate"), data.get("std_c_score"), data.get("std_s_score"),
         serialize_json_field(data.get("std_trends")))
    )
    return {"success": True, "id": perf_id}


# ============================================================
# 1.10 配额调整 (SupplierQuota.vue)
# ============================================================

@router.get("/quota-tasks")
async def get_quota_tasks():
    """获取配额调整任务列表"""
    rows = execute_query("SELECT * FROM sim_supplier_quota_tasks ORDER BY id")
    return [dict(r) for r in rows]


@router.get("/quota-tasks/{task_id}")
async def get_quota_task_detail(task_id: int):
    """获取配额任务详情及供应商画像"""
    task = execute_query("SELECT * FROM sim_supplier_quota_tasks WHERE id = ?", (task_id,), fetch_one=True)
    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")

    profiles = execute_query("SELECT * FROM sim_supplier_quota_profiles WHERE task_id = ?", (task_id,))

    result = dict(task)
    result["profiles"] = [row_to_dict(p, json_fields=["radar_data"]) for p in profiles]
    return result


@router.post("/quota-tasks")
async def create_quota_task(data: dict):
    """创建配额任务（使用事务确保原子性）"""
    def operations(conn):
        task_id = insert_with_transaction(
            conn,
            "INSERT INTO sim_supplier_quota_tasks (code, name, supplier_count, fluctuation, status) VALUES (?, ?, ?, ?, ?)",
            (data.get("code"), data.get("name"), data.get("supplier_count"), data.get("fluctuation"), data.get("status", "pending"))
        )

        # 插入供应商画像
        for profile in data.get("profiles", []):
            insert_with_transaction(
                conn,
                """INSERT INTO sim_supplier_quota_profiles
                   (task_id, supplier_name, grade, score, color, description, suggestion, q1_quota, q2_quota, radar_data, improve_focus)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (task_id, profile.get("supplier_name"), profile.get("grade"), profile.get("score"), profile.get("color"),
                 profile.get("description"), profile.get("suggestion"), profile.get("q1_quota"), profile.get("q2_quota"),
                 serialize_json_field(profile.get("radar_data")), profile.get("improve_focus"))
            )

        return task_id

    task_id = execute_in_transaction(operations)
    return {"success": True, "id": task_id}


@router.put("/quota-tasks/{task_id}/profiles/{profile_id}")
async def update_quota_profile(task_id: int, profile_id: int, data: dict):
    """更新配额画像（学生填写Q2配额）"""
    check_record_exists("sim_supplier_quota_profiles", profile_id, error_msg="配额画像不存在")

    if "q2_quota" in data:
        execute_update("UPDATE sim_supplier_quota_profiles SET q2_quota = ? WHERE id = ? AND task_id = ?",
                       (data["q2_quota"], profile_id, task_id))
    return {"success": True}


# ============================================================
# 1.11 履约异常 (SupplierLiability.vue)
# ============================================================

@router.get("/liability-orders")
async def get_liability_orders():
    """获取履约异常订单列表"""
    rows = execute_query("SELECT * FROM sim_liability_orders ORDER BY id")
    items = [row_to_dict(r, json_fields=["track"]) for r in rows]
    return items


@router.get("/liability-orders/{order_id}")
async def get_liability_order_detail(order_id: int):
    """获取履约订单详情"""
    row = execute_query("SELECT * FROM sim_liability_orders WHERE id = ?", (order_id,), fetch_one=True)
    if not row:
        raise HTTPException(status_code=404, detail="订单不存在")
    return row_to_dict(row, json_fields=["track"])


@router.post("/liability-orders")
async def create_liability_order(data: dict):
    """创建履约订单"""
    order_id = execute_insert(
        """INSERT INTO sim_liability_orders
           (order_id, supplier, origin, dest, item, ship_time, status, progress, path_type, temp, track, correct_risk_type, correct_resp, completed)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (data.get("order_id"), data.get("supplier"), data.get("origin"), data.get("dest"), data.get("item"),
         data.get("ship_time"), data.get("status"), data.get("progress"), data.get("path_type"), data.get("temp"),
         serialize_json_field(data.get("track")), data.get("correct_risk_type"), data.get("correct_resp"),
         data.get("completed", 0))
    )
    return {"success": True, "id": order_id}


@router.put("/liability-orders/{order_id}")
async def update_liability_order(order_id: int, data: dict):
    """更新履约订单（标记完成）"""
    check_record_exists("sim_liability_orders", order_id, error_msg="订单不存在")

    if "completed" in data:
        execute_update("UPDATE sim_liability_orders SET completed = ? WHERE id = ?", (data["completed"], order_id))
    return {"success": True}


# ============================================================
# 1.12 商业索赔 (SupplierClaim.vue)
# ============================================================

@router.get("/claims")
async def get_claims():
    """获取索赔列表"""
    rows = execute_query("SELECT * FROM sim_claims ORDER BY id")
    items = [row_to_dict(r, json_fields=["keywords"]) for r in rows]
    return items


@router.get("/claims/{claim_id}")
async def get_claim_detail(claim_id: int):
    """获取索赔详情"""
    row = execute_query("SELECT * FROM sim_claims WHERE id = ?", (claim_id,), fetch_one=True)
    if not row:
        raise HTTPException(status_code=404, detail="索赔记录不存在")
    return row_to_dict(row, json_fields=["keywords"])


@router.post("/claims")
async def create_claim(data: dict):
    """创建索赔记录"""
    claim_id = execute_insert(
        """INSERT INTO sim_claims (order_id, supplier, item, delivery_date, amount, status, status_desc, reason, keywords)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (data.get("order_id"), data.get("supplier"), data.get("item"), data.get("delivery_date"),
         data.get("amount"), data.get("status"), data.get("status_desc"), data.get("reason"),
         serialize_json_field(data.get("keywords")))
    )
    return {"success": True, "id": claim_id}


@router.put("/claims/{claim_id}")
async def update_claim(claim_id: int, data: dict):
    """更新索赔状态"""
    check_record_exists("sim_claims", claim_id, error_msg="索赔记录不存在")

    allowed = ["status", "status_desc"]
    query, params, has_fields = build_update_query("sim_claims", allowed, data)

    if not has_fields:
        raise HTTPException(status_code=400, detail="未提供有效的更新字段")

    params.append(claim_id)
    execute_update(query, params)
    return {"success": True}
