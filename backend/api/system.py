"""
系统API路由 - 数据导入导出
"""
from fastapi import APIRouter, HTTPException, UploadFile, File
from fastapi.responses import FileResponse
from typing import List
import tempfile
import os
from pathlib import Path
from database import get_db_connection, reset_db

router = APIRouter()

# 需要导出的表（按顺序）
EXPORT_TABLES = [
    "products",
    "suppliers",
    "customers",
    "warehouses",
    "sales_orders",
    "purchase_orders",
    "inventory",
    "expenses",
    "deliveries",
    "materials",
    "product_forecasts",
    "transport_modes",
    "restriction_zones",
    "congestion_segments"
]

@router.get("/export")
async def export_database():
    """导出整个数据库为Excel文件"""
    try:
        import pandas as pd
        from openpyxl import Workbook

        conn = get_db_connection()

        # 创建临时文件
        temp_dir = tempfile.mkdtemp()
        export_path = os.path.join(temp_dir, "simulation_data_export.xlsx")

        with pd.ExcelWriter(export_path, engine='openpyxl') as writer:
            for table in EXPORT_TABLES:
                try:
                    df = pd.read_sql_query(f"SELECT * FROM {table}", conn)
                    if not df.empty:
                        # 截断sheet名称（Excel限制31字符）
                        sheet_name = table[:31]
                        df.to_excel(writer, sheet_name=sheet_name, index=False)
                except Exception as e:
                    print(f"导出表 {table} 时出错: {e}")
                    continue

        conn.close()

        return FileResponse(
            export_path,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            filename="simulation_data_export.xlsx"
        )

    except ImportError:
        raise HTTPException(status_code=500, detail="缺少pandas或openpyxl库")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"导出失败: {str(e)}")

@router.post("/import")
async def import_database(file: UploadFile = File(...)):
    """从Excel文件导入数据（覆盖现有数据）"""
    if not file.filename.endswith(('.xlsx', '.xls')):
        raise HTTPException(status_code=400, detail="只支持Excel文件格式")

    try:
        import pandas as pd

        # 保存上传文件
        temp_dir = tempfile.mkdtemp()
        temp_path = os.path.join(temp_dir, file.filename)

        with open(temp_path, "wb") as f:
            content = await file.read()
            f.write(content)

        # 读取Excel文件
        excel_file = pd.ExcelFile(temp_path)

        conn = get_db_connection()
        cursor = conn.cursor()

        imported_tables = []
        errors = []

        for sheet_name in excel_file.sheet_names:
            if sheet_name in EXPORT_TABLES:
                try:
                    df = pd.read_excel(excel_file, sheet_name=sheet_name)
                    if df.empty:
                        continue

                    # 清空表
                    cursor.execute(f"DELETE FROM {sheet_name}")

                    # 导入数据
                    columns = df.columns.tolist()
                    placeholders = ",".join(["?" for _ in columns])
                    insert_query = f"INSERT INTO {sheet_name} ({','.join(columns)}) VALUES ({placeholders})"

                    for _, row in df.iterrows():
                        values = [None if pd.isna(v) else v for v in row.tolist()]
                        cursor.execute(insert_query, values)

                    imported_tables.append(sheet_name)

                except Exception as e:
                    errors.append(f"{sheet_name}: {str(e)}")

        conn.commit()
        conn.close()

        # 清理临时文件
        os.remove(temp_path)

        return {
            "success": True,
            "imported_tables": imported_tables,
            "errors": errors if errors else None
        }

    except ImportError:
        raise HTTPException(status_code=500, detail="缺少pandas库")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"导入失败: {str(e)}")

@router.post("/reset")
async def reset_database():
    """重置数据库（恢复初始数据）"""
    try:
        reset_db()
        return {"success": True, "message": "数据库已重置"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"重置失败: {str(e)}")

@router.get("/stats")
async def get_system_stats():
    """获取系统数据统计"""
    conn = get_db_connection()
    cursor = conn.cursor()

    stats = {}
    for table in EXPORT_TABLES:
        try:
            cursor.execute(f"SELECT COUNT(*) FROM {table}")
            stats[table] = cursor.fetchone()[0]
        except:
            stats[table] = 0

    conn.close()
    return stats

@router.get("/health")
async def health_check():
    """系统健康检查"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT 1")
        conn.close()
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        return {"status": "unhealthy", "database": "disconnected", "error": str(e)}
