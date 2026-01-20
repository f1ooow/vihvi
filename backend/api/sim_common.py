"""
模拟数据 API 公共模块
包含：JSON 处理、事务支持、通用响应
"""
import json
from typing import Optional, List, Any, Callable
from fastapi import HTTPException
from database import get_db_connection


# ============================================================
# JSON 字段处理
# ============================================================

def parse_json_field(value):
    """解析 JSON 字段"""
    if value is None:
        return None
    if isinstance(value, str):
        try:
            return json.loads(value)
        except json.JSONDecodeError:
            # JSON 解析失败，返回原始字符串
            return value
    return value


def serialize_json_field(value):
    """序列化 JSON 字段"""
    if value is None:
        return None
    if isinstance(value, (list, dict)):
        return json.dumps(value, ensure_ascii=False)
    return value


def row_to_dict(row, json_fields: Optional[List[str]] = None):
    """将数据库行转换为字典，处理 JSON 字段"""
    if row is None:
        return None
    d = dict(row)
    if json_fields:
        for field in json_fields:
            if field in d:
                d[field] = parse_json_field(d[field])
    return d


# ============================================================
# 事务支持
# ============================================================

def execute_in_transaction(operations: Callable):
    """
    在事务中执行多个数据库操作

    用法:
        def ops(conn):
            cursor = conn.cursor()
            cursor.execute("INSERT INTO ...", (...))
            order_id = cursor.lastrowid
            cursor.execute("INSERT INTO ...", (...))
            return order_id

        result = execute_in_transaction(ops)
    """
    conn = get_db_connection()
    try:
        result = operations(conn)
        conn.commit()
        return result
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        conn.close()


def insert_with_transaction(conn, query: str, params: tuple) -> int:
    """事务内执行插入，返回 lastrowid"""
    cursor = conn.cursor()
    cursor.execute(query, params)
    return cursor.lastrowid


def update_with_transaction(conn, query: str, params: tuple) -> int:
    """事务内执行更新，返回影响行数"""
    cursor = conn.cursor()
    cursor.execute(query, params)
    return cursor.rowcount


def delete_with_transaction(conn, query: str, params: tuple) -> int:
    """事务内执行删除，返回影响行数"""
    cursor = conn.cursor()
    cursor.execute(query, params)
    return cursor.rowcount


# ============================================================
# 通用校验
# ============================================================

def check_record_exists(table: str, record_id: int, id_field: str = "id", error_msg: str = "记录不存在"):
    """检查记录是否存在，不存在则抛出 404"""
    from database import execute_query
    row = execute_query(f"SELECT 1 FROM {table} WHERE {id_field} = ?", (record_id,), fetch_one=True)
    if not row:
        raise HTTPException(status_code=404, detail=error_msg)


def build_update_query(table: str, allowed_fields: List[str], data: dict, id_field: str = "id", json_fields: Optional[List[str]] = None):
    """
    构建更新 SQL 和参数

    返回: (query, params, has_fields)
    """
    fields = []
    params = []

    for key in allowed_fields:
        if key in data:
            fields.append(f"{key} = ?")
            value = data[key]
            if json_fields and key in json_fields:
                value = serialize_json_field(value)
            params.append(value)

    if not fields:
        return None, None, False

    query = f"UPDATE {table} SET {', '.join(fields)} WHERE {id_field} = ?"
    return query, params, True
