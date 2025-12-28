"""
产品API路由
"""
from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List
from database import execute_query

router = APIRouter()

@router.get("/")
async def get_products(
    category: Optional[str] = None,
    keyword: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    """获取产品列表"""
    offset = (page - 1) * page_size

    conditions = []
    params = []

    if category:
        conditions.append("category_l1 = ?")
        params.append(category)

    if keyword:
        conditions.append("(name LIKE ? OR code LIKE ? OR description LIKE ?)")
        params.extend([f"%{keyword}%"] * 3)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    # 获取总数
    count_query = f"SELECT COUNT(*) as total FROM products{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    # 获取数据
    query = f"""
        SELECT * FROM products{where_clause}
        ORDER BY category_l1, category_l2, code
        LIMIT ? OFFSET ?
    """
    params.extend([page_size, offset])
    products = execute_query(query, params)

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "items": [dict(p) for p in products]
    }

@router.get("/categories")
async def get_categories():
    """获取产品分类列表"""
    query = """
        SELECT category, COUNT(*) as count
        FROM products
        GROUP BY category
        ORDER BY category
    """
    categories = execute_query(query)
    return [dict(c) for c in categories]

@router.get("/{product_id}")
async def get_product(product_id: int):
    """获取单个产品详情"""
    query = "SELECT * FROM products WHERE id = ?"
    product = execute_query(query, (product_id,), fetch_one=True)
    if not product:
        raise HTTPException(status_code=404, detail="产品不存在")
    return dict(product)

@router.get("/code/{code}")
async def get_product_by_code(code: str):
    """通过编码获取产品"""
    query = "SELECT * FROM products WHERE code = ?"
    product = execute_query(query, (code,), fetch_one=True)
    if not product:
        raise HTTPException(status_code=404, detail="产品不存在")
    return dict(product)
