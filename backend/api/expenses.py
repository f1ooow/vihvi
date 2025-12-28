"""
费用API路由 - 费用明细查询
"""
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional
from database import execute_query, execute_insert, execute_update, execute_delete

router = APIRouter()

# ==================== 数据模型 ====================
class ExpenseCreate(BaseModel):
    expense_date: str
    expense_type: str
    expense_category: str
    amount: float
    department: str
    description: Optional[str] = None
    approval_status: str = "待审批"

class ExpenseUpdate(BaseModel):
    expense_date: Optional[str] = None
    expense_type: Optional[str] = None
    expense_category: Optional[str] = None
    amount: Optional[float] = None
    department: Optional[str] = None
    description: Optional[str] = None
    approval_status: Optional[str] = None

@router.get("/")
async def get_expenses(
    expense_type: Optional[str] = None,
    expense_category: Optional[str] = None,
    department: Optional[str] = None,
    approval_status: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=10000)
):
    """获取费用明细列表"""
    offset = (page - 1) * page_size

    conditions = []
    params = []

    if expense_type:
        conditions.append("expense_type = ?")
        params.append(expense_type)

    if expense_category:
        conditions.append("expense_category = ?")
        params.append(expense_category)

    if department:
        conditions.append("department = ?")
        params.append(department)

    if approval_status:
        conditions.append("approval_status = ?")
        params.append(approval_status)

    if start_date:
        conditions.append("expense_date >= ?")
        params.append(start_date)

    if end_date:
        conditions.append("expense_date <= ?")
        params.append(end_date)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    count_query = f"SELECT COUNT(*) as total FROM expenses{where_clause}"
    total = execute_query(count_query, params if params else None, fetch_one=True)["total"]

    query = f"""
        SELECT
            id,
            expense_no as 费用编号,
            expense_date as 费用日期,
            expense_type as 费用类型,
            expense_category as 费用科目,
            amount as 金额,
            department as 部门,
            description as 费用说明,
            approval_status as 审批状态,
            created_at as 创建时间
        FROM expenses
        {where_clause}
        ORDER BY expense_date DESC, id DESC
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
async def get_expense_summary(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
):
    """获取费用汇总统计"""
    conditions = []
    params = []

    if start_date:
        conditions.append("expense_date >= ?")
        params.append(start_date)
    if end_date:
        conditions.append("expense_date <= ?")
        params.append(end_date)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    # 总体统计
    stats = execute_query(f"""
        SELECT
            COUNT(*) as expense_count,
            SUM(amount) as total_amount,
            AVG(amount) as avg_amount
        FROM expenses{where_clause}
    """, params if params else None, fetch_one=True)

    # 按类型统计
    by_type = execute_query(f"""
        SELECT
            expense_type,
            SUM(amount) as amount
        FROM expenses{where_clause}
        GROUP BY expense_type
        ORDER BY amount DESC
    """, params if params else None)

    # 待审批数量
    pending = execute_query(f"""
        SELECT COUNT(*) as count
        FROM expenses
        {where_clause + (' AND ' if where_clause else ' WHERE ')}
        approval_status = '待审批'
    """, params if params else None, fetch_one=True)

    return {
        "expense_count": stats["expense_count"] or 0,
        "total_amount": round(stats["total_amount"] or 0, 2),
        "avg_amount": round(stats["avg_amount"] or 0, 2),
        "pending_count": pending["count"] or 0,
        "by_type": [dict(d) for d in by_type]
    }

@router.get("/by-type")
async def get_expenses_by_type(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
):
    """按费用类型统计"""
    conditions = []
    params = []

    if start_date:
        conditions.append("expense_date >= ?")
        params.append(start_date)
    if end_date:
        conditions.append("expense_date <= ?")
        params.append(end_date)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    query = f"""
        SELECT
            expense_type as type,
            COUNT(*) as count,
            SUM(amount) as total_amount,
            AVG(amount) as avg_amount
        FROM expenses{where_clause}
        GROUP BY expense_type
        ORDER BY total_amount DESC
    """
    data = execute_query(query, params if params else None)
    return [dict(d) for d in data]

@router.get("/by-category")
async def get_expenses_by_category(
    expense_type: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
):
    """按费用科目统计"""
    conditions = []
    params = []

    if expense_type:
        conditions.append("expense_type = ?")
        params.append(expense_type)
    if start_date:
        conditions.append("expense_date >= ?")
        params.append(start_date)
    if end_date:
        conditions.append("expense_date <= ?")
        params.append(end_date)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    query = f"""
        SELECT
            expense_type,
            expense_category as category,
            COUNT(*) as count,
            SUM(amount) as total_amount
        FROM expenses{where_clause}
        GROUP BY expense_type, expense_category
        ORDER BY expense_type, total_amount DESC
    """
    data = execute_query(query, params if params else None)
    return [dict(d) for d in data]

@router.get("/by-department")
async def get_expenses_by_department(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
):
    """按部门统计费用"""
    conditions = []
    params = []

    if start_date:
        conditions.append("expense_date >= ?")
        params.append(start_date)
    if end_date:
        conditions.append("expense_date <= ?")
        params.append(end_date)

    where_clause = " WHERE " + " AND ".join(conditions) if conditions else ""

    query = f"""
        SELECT
            department,
            COUNT(*) as count,
            SUM(amount) as total_amount,
            AVG(amount) as avg_amount
        FROM expenses{where_clause}
        GROUP BY department
        ORDER BY total_amount DESC
    """
    data = execute_query(query, params if params else None)
    return [dict(d) for d in data]

@router.get("/trends")
async def get_expense_trends(
    period: str = Query("daily", regex="^(daily|weekly|monthly)$"),
    limit: int = Query(30, ge=1, le=365)
):
    """获取费用趋势"""
    if period == "daily":
        group_format = "%Y-%m-%d"
    elif period == "weekly":
        group_format = "%Y-W%W"
    else:
        group_format = "%Y-%m"

    query = f"""
        SELECT
            strftime('{group_format}', expense_date) as period,
            COUNT(*) as count,
            SUM(amount) as total_amount
        FROM expenses
        GROUP BY strftime('{group_format}', expense_date)
        ORDER BY period DESC
        LIMIT ?
    """
    trends = execute_query(query, (limit,))
    return [dict(t) for t in reversed(trends)]

@router.get("/types")
async def get_expense_types():
    """获取费用类型列表"""
    query = """
        SELECT DISTINCT expense_type
        FROM expenses
        ORDER BY expense_type
    """
    data = execute_query(query)
    return [d["expense_type"] for d in data]

@router.get("/categories")
async def get_expense_categories(expense_type: Optional[str] = None):
    """获取费用科目列表"""
    if expense_type:
        query = """
            SELECT DISTINCT expense_category
            FROM expenses
            WHERE expense_type = ?
            ORDER BY expense_category
        """
        data = execute_query(query, (expense_type,))
    else:
        query = """
            SELECT DISTINCT expense_category
            FROM expenses
            ORDER BY expense_category
        """
        data = execute_query(query)
    return [d["expense_category"] for d in data]

@router.get("/{expense_id}")
async def get_expense_detail(expense_id: int):
    """获取费用详情"""
    query = "SELECT * FROM expenses WHERE id = ?"
    expense = execute_query(query, (expense_id,), fetch_one=True)
    if not expense:
        raise HTTPException(status_code=404, detail="费用记录不存在")
    return dict(expense)

# ==================== 增删改操作 ====================

@router.post("/")
async def create_expense(expense: ExpenseCreate):
    """创建费用记录"""
    # 生成费用编号
    count = execute_query("SELECT COUNT(*) as c FROM expenses", fetch_one=True)["c"]
    expense_no = f"EXP{str(count + 1).zfill(8)}"

    expense_id = execute_insert("""
        INSERT INTO expenses (expense_no, expense_date, expense_type, expense_category, amount, department, description, approval_status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (expense_no, expense.expense_date, expense.expense_type, expense.expense_category, expense.amount, expense.department, expense.description, expense.approval_status))

    return {"id": expense_id, "expense_no": expense_no, "message": "费用记录创建成功"}

@router.put("/{expense_id}")
async def update_expense(expense_id: int, expense: ExpenseUpdate):
    """更新费用记录"""
    existing = execute_query("SELECT id FROM expenses WHERE id = ?", (expense_id,), fetch_one=True)
    if not existing:
        raise HTTPException(status_code=404, detail="费用记录不存在")

    updates = []
    params = []

    if expense.expense_date is not None:
        updates.append("expense_date = ?")
        params.append(expense.expense_date)
    if expense.expense_type is not None:
        updates.append("expense_type = ?")
        params.append(expense.expense_type)
    if expense.expense_category is not None:
        updates.append("expense_category = ?")
        params.append(expense.expense_category)
    if expense.amount is not None:
        updates.append("amount = ?")
        params.append(expense.amount)
    if expense.department is not None:
        updates.append("department = ?")
        params.append(expense.department)
    if expense.description is not None:
        updates.append("description = ?")
        params.append(expense.description)
    if expense.approval_status is not None:
        updates.append("approval_status = ?")
        params.append(expense.approval_status)

    if not updates:
        return {"message": "无更新内容"}

    params.append(expense_id)
    affected = execute_update(f"UPDATE expenses SET {', '.join(updates)} WHERE id = ?", params)

    return {"affected": affected, "message": "费用记录更新成功"}

@router.delete("/{expense_id}")
async def delete_expense(expense_id: int):
    """删除费用记录"""
    existing = execute_query("SELECT id FROM expenses WHERE id = ?", (expense_id,), fetch_one=True)
    if not existing:
        raise HTTPException(status_code=404, detail="费用记录不存在")

    affected = execute_delete("DELETE FROM expenses WHERE id = ?", (expense_id,))
    return {"affected": affected, "message": "费用记录删除成功"}
