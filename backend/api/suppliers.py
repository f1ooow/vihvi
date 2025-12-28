"""
供应商API路由
"""
from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from database import execute_query

router = APIRouter()

@router.get("/")
async def get_suppliers(
    status: Optional[str] = None,
    rating: Optional[str] = None,
    keyword: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    """获取供应商列表"""
    offset = (page - 1) * page_size

    conditions = []
    params = []

    if status:
        conditions.append("status = ?")
        params.append(status)

    if rating:
        conditions.append("rating = ?")
        params.append(rating)

    if keyword:
        conditions.append("(name LIKE ? OR code LIKE ? OR main_products LIKE ?)")
        params.extend([f"%{keyword}%"] * 3)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM suppliers{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"""
        SELECT * FROM suppliers{where_clause}
        ORDER BY code
        LIMIT ? OFFSET ?
    """
    params.extend([page_size, offset])
    suppliers = execute_query(query, params)

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "items": [dict(s) for s in suppliers]
    }

@router.get("/ratings")
async def get_rating_distribution():
    """获取评级分布"""
    query = """
        SELECT rating, COUNT(*) as count
        FROM suppliers
        GROUP BY rating
        ORDER BY rating
    """
    ratings = execute_query(query)
    return [dict(r) for r in ratings]

@router.get("/statistics")
async def get_supplier_statistics():
    """获取供应商统计信息"""
    total = execute_query("SELECT COUNT(*) as count FROM suppliers", fetch_one=True)["count"]
    active = execute_query("SELECT COUNT(*) as count FROM suppliers WHERE status = '合格'", fetch_one=True)["count"]
    avg_scores = execute_query("""
        SELECT
            AVG(q_score) as avg_q,
            AVG(c_score) as avg_c,
            AVG(d_score) as avg_d,
            AVG(s_score) as avg_s
        FROM suppliers
    """, fetch_one=True)

    return {
        "total": total,
        "active": active,
        "inactive": total - active,
        "avg_scores": dict(avg_scores)
    }

@router.get("/{supplier_id}")
async def get_supplier(supplier_id: int):
    """获取单个供应商详情"""
    query = "SELECT * FROM suppliers WHERE id = ?"
    supplier = execute_query(query, (supplier_id,), fetch_one=True)
    if not supplier:
        raise HTTPException(status_code=404, detail="供应商不存在")
    return dict(supplier)

@router.get("/code/{code}")
async def get_supplier_by_code(code: str):
    """通过编码获取供应商"""
    query = "SELECT * FROM suppliers WHERE code = ?"
    supplier = execute_query(query, (code,), fetch_one=True)
    if not supplier:
        raise HTTPException(status_code=404, detail="供应商不存在")
    return dict(supplier)

@router.get("/for-rating/list")
async def get_suppliers_for_rating():
    """获取可参评的供应商列表（状态为合格的）"""
    query = """
        SELECT id, code, name, category, region, rating,
               q_score, c_score, d_score, s_score,
               risk_notes, trap_type, main_products
        FROM suppliers
        WHERE status = '合格'
        ORDER BY code
    """
    suppliers = execute_query(query)
    return [dict(s) for s in suppliers]

@router.put("/{supplier_id}/scores")
async def update_supplier_scores(supplier_id: int, scores: dict):
    """更新供应商评分"""
    q = scores.get('q_score', 0)
    c = scores.get('c_score', 0)
    d = scores.get('d_score', 0)
    s = scores.get('s_score', 0)

    # 计算加权总分
    total = q * 0.5 + c * 0.15 + d * 0.25 + s * 0.1

    # 确定评级
    if total >= 90:
        rating = 'A'
    elif total >= 75:
        rating = 'B'
    elif total >= 60:
        rating = 'C'
    else:
        rating = 'D'

    query = """
        UPDATE suppliers
        SET q_score = ?, c_score = ?, d_score = ?, s_score = ?, rating = ?
        WHERE id = ?
    """
    execute_query(query, (q, c, d, s, rating, supplier_id))

    return {"success": True, "total": round(total, 2), "rating": rating}
