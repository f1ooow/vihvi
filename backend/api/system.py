"""
系统API路由 - 数据导入导出

API 端点：
- GET  /export     导出全量数据（14张表，中文表头，空表也导出）
- GET  /template   下载空白模板
- POST /validate   导入前校验
- POST /import     事务化导入
- POST /reset      重置数据库
- GET  /stats      数据统计
- GET  /backup     创建备份
- GET  /backups    备份列表
- POST /restore/{id} 从备份恢复
"""
from fastapi import APIRouter, HTTPException, UploadFile, File
from fastapi.responses import FileResponse
from typing import List, Dict, Any
import tempfile
import os
import shutil
from pathlib import Path
from datetime import datetime
from database import get_db_connection, reset_db

# 导入元数据模块
from services.excel_meta import (
    EXPORT_TABLES,
    TABLE_DEFS,
    get_table_def,
    get_column_keys,
    get_column_labels,
    get_delete_order,
    get_label_to_key_map,
    get_sheet_to_table_map,
)

router = APIRouter()

# 备份目录（从环境变量读取，默认使用数据库目录）
BACKUP_DIR = os.environ.get("BACKUP_DIR") or os.environ.get("USER_DATA_DIR")
if not BACKUP_DIR:
    # 回退到数据库目录
    from database import DB_PATH
    BACKUP_DIR = os.path.dirname(DB_PATH)
BACKUP_DIR = os.path.join(BACKUP_DIR, "backups")

# 确保备份目录存在
os.makedirs(BACKUP_DIR, exist_ok=True)

# 最大备份数量
MAX_BACKUPS = 10

@router.get("/export")
async def export_database():
    """
    导出整个数据库为Excel文件

    特性：
    - 14张业务表，按外键依赖顺序
    - 空表也导出（仅含表头）
    - Row1: 英文字段名（隐藏行）
    - Row2: 中文列名（可见表头）
    - ID列等隐藏列也导出但列隐藏
    """
    try:
        import pandas as pd
        from openpyxl import Workbook
        from openpyxl.utils.dataframe import dataframe_to_rows

        conn = get_db_connection()

        # 创建临时文件
        temp_dir = tempfile.mkdtemp()
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        export_path = os.path.join(temp_dir, f"教学数据_{timestamp}.xlsx")

        # 创建工作簿
        wb = Workbook()
        wb.remove(wb.active)  # 移除默认 Sheet

        for table in EXPORT_TABLES:
            table_def = get_table_def(table)
            if not table_def:
                continue

            # 获取列定义
            columns = table_def.columns
            keys = [col.key for col in columns]
            labels = [col.label for col in columns]

            # 从数据库读取数据
            try:
                df = pd.read_sql_query(f"SELECT {','.join(keys)} FROM {table}", conn)
            except Exception as e:
                print(f"导出表 {table} 时出错: {e}")
                df = pd.DataFrame(columns=keys)

            # 创建 Sheet（使用中文名）
            ws = wb.create_sheet(title=table_def.sheet[:31])  # Excel 限制 31 字符

            # Row1: 英文字段名（将隐藏）
            for col_idx, key in enumerate(keys, 1):
                ws.cell(row=1, column=col_idx, value=key)

            # Row2: 中文列名（可见表头）
            for col_idx, label in enumerate(labels, 1):
                cell = ws.cell(row=2, column=col_idx, value=label)
                cell.font = cell.font.copy(bold=True)

            # Row3+: 数据
            for row_idx, row_data in enumerate(df.values.tolist(), 3):
                for col_idx, value in enumerate(row_data, 1):
                    # 处理 NaN 值
                    if pd.isna(value):
                        value = None
                    # 处理日期时间格式
                    elif isinstance(value, (pd.Timestamp, datetime)):
                        value = value.strftime("%Y-%m-%d %H:%M:%S")
                    # 处理浮点数精度（金额保留2位）
                    elif isinstance(value, float):
                        col_def = columns[col_idx - 1]
                        if col_def.type == "float":
                            value = round(value, 2)
                    ws.cell(row=row_idx, column=col_idx, value=value)

            # 隐藏 Row1（英文字段名）
            ws.row_dimensions[1].hidden = True

            # 隐藏指定列（id, created_at 等）
            for col_idx, col_def in enumerate(columns, 1):
                if col_def.hidden:
                    ws.column_dimensions[ws.cell(row=1, column=col_idx).column_letter].hidden = True

            # 冻结窗格（冻结前2行）
            ws.freeze_panes = "A3"

            # 设置列宽
            for col_idx, col_def in enumerate(columns, 1):
                col_letter = ws.cell(row=1, column=col_idx).column_letter
                # 根据列名长度设置宽度，最小12，最大40
                width = max(12, min(40, len(col_def.label) * 2 + 4))
                ws.column_dimensions[col_letter].width = width

        # 保存文件
        wb.save(export_path)
        conn.close()

        return FileResponse(
            export_path,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            filename=f"教学数据_{timestamp}.xlsx"
        )

    except ImportError:
        raise HTTPException(status_code=500, detail="缺少pandas或openpyxl库")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"导出失败: {str(e)}")


@router.get("/template")
async def download_template():
    """
    下载空白数据模板

    特性：
    - 与导出格式一致，但不含数据行
    - Row1: 英文字段名（隐藏行）
    - Row2: 中文列名（可见表头）
    - 用于老师编辑后导入
    """
    try:
        from openpyxl import Workbook

        # 创建临时文件
        temp_dir = tempfile.mkdtemp()
        template_path = os.path.join(temp_dir, "数据模板.xlsx")

        # 创建工作簿
        wb = Workbook()
        wb.remove(wb.active)  # 移除默认 Sheet

        for table in EXPORT_TABLES:
            table_def = get_table_def(table)
            if not table_def:
                continue

            # 获取列定义
            columns = table_def.columns
            keys = [col.key for col in columns]
            labels = [col.label for col in columns]

            # 创建 Sheet（使用中文名）
            ws = wb.create_sheet(title=table_def.sheet[:31])

            # Row1: 英文字段名（将隐藏）
            for col_idx, key in enumerate(keys, 1):
                ws.cell(row=1, column=col_idx, value=key)

            # Row2: 中文列名（可见表头）
            for col_idx, label in enumerate(labels, 1):
                cell = ws.cell(row=2, column=col_idx, value=label)
                cell.font = cell.font.copy(bold=True)

            # 隐藏 Row1（英文字段名）
            ws.row_dimensions[1].hidden = True

            # 隐藏指定列（id, created_at 等）
            for col_idx, col_def in enumerate(columns, 1):
                if col_def.hidden:
                    ws.column_dimensions[ws.cell(row=1, column=col_idx).column_letter].hidden = True

            # 冻结窗格（冻结前2行）
            ws.freeze_panes = "A3"

            # 设置列宽
            for col_idx, col_def in enumerate(columns, 1):
                col_letter = ws.cell(row=1, column=col_idx).column_letter
                width = max(12, min(40, len(col_def.label) * 2 + 4))
                ws.column_dimensions[col_letter].width = width

        # 保存文件
        wb.save(template_path)

        return FileResponse(
            template_path,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            filename="数据模板.xlsx"
        )

    except ImportError:
        raise HTTPException(status_code=500, detail="缺少openpyxl库")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"生成模板失败: {str(e)}")


@router.post("/validate")
async def validate_import_file(file: UploadFile = File(...)):
    """
    导入前校验（不执行导入）

    校验规则：
    - Sheet 存在性检查
    - 表头匹配（支持中文/英文/模板格式）
    - 字段类型校验
    - 必填字段检查
    - 唯一性检查（表内）
    - 外键引用检查（跨表）

    返回：校验报告（errors/warnings/stats）
    """
    if not file.filename.endswith('.xlsx'):
        raise HTTPException(status_code=400, detail="只支持 .xlsx 格式")

    try:
        import pandas as pd
        from openpyxl import load_workbook

        # 保存上传文件
        temp_dir = tempfile.mkdtemp()
        temp_path = os.path.join(temp_dir, file.filename)

        with open(temp_path, "wb") as f:
            content = await file.read()
            f.write(content)

        # 执行校验
        report = _validate_workbook(temp_path)

        # 清理临时文件
        os.remove(temp_path)

        return report

    except ImportError:
        raise HTTPException(status_code=500, detail="缺少pandas或openpyxl库")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"校验失败: {str(e)}")


def _validate_workbook(file_path: str) -> Dict[str, Any]:
    """
    校验 Excel 工作簿

    返回格式：
    {
        "ok": bool,
        "errors": [{"table": str, "sheet": str, "row": int, "column": str, "key": str, "code": str, "message": str}],
        "warnings": [...],
        "stats": {"tables": {"products": 800, ...}, "missing_tables": ["materials"]}
    }
    """
    import pandas as pd
    from openpyxl import load_workbook

    errors = []
    warnings = []
    stats = {"tables": {}, "missing_tables": []}

    # Sheet 名称映射
    sheet_to_table = get_sheet_to_table_map()

    # 加载工作簿
    wb = load_workbook(file_path, read_only=True)
    sheet_names = wb.sheetnames

    # 解析每个 Sheet
    normalized_data = {}  # table -> list[dict]
    id_sets = {}  # table -> set(ids)，用于外键校验

    for table in EXPORT_TABLES:
        table_def = get_table_def(table)
        if not table_def:
            continue

        # 查找对应的 Sheet（支持中文名或英文表名）
        sheet_name = None
        if table_def.sheet in sheet_names:
            sheet_name = table_def.sheet
        elif table in sheet_names:
            sheet_name = table

        if not sheet_name:
            stats["missing_tables"].append(table)
            errors.append({
                "table": table,
                "sheet": table_def.sheet,
                "row": None,
                "column": None,
                "key": None,
                "code": "MISSING_SHEET",
                "message": f"缺少必要的数据表: {table_def.sheet}"
            })
            continue

        # 读取 Sheet 数据
        ws = wb[sheet_name]
        rows = list(ws.iter_rows(values_only=True))

        if len(rows) < 2:
            stats["tables"][table] = 0
            continue

        # 识别表头格式
        row1 = rows[0]
        row2 = rows[1]
        keys = get_column_keys(table)
        labels = get_column_labels(table)
        label_to_key = get_label_to_key_map(table)

        # 判断表头类型
        header_row = None
        data_start = None

        if all(k in row1 for k in keys):
            # 模板格式：Row1 是英文，Row2 是中文
            header_keys = row1
            data_start = 2
        elif all(k in row2 for k in keys):
            # 模板格式：Row1 隐藏，Row2 是英文
            header_keys = row2
            data_start = 2
        elif all(label_to_key.get(str(h), h) in keys for h in row1 if h):
            # 纯中文表头
            header_keys = tuple(label_to_key.get(str(h), h) for h in row1)
            data_start = 1
        else:
            errors.append({
                "table": table,
                "sheet": sheet_name,
                "row": 1,
                "column": None,
                "key": None,
                "code": "INVALID_HEADER",
                "message": f"表头格式不匹配，期望列: {', '.join(labels[:5])}..."
            })
            continue

        # 解析数据行
        table_data = []
        col_defs = {col.key: col for col in table_def.columns}

        for row_idx, row in enumerate(rows[data_start:], start=data_start + 1):
            if all(v is None for v in row):
                continue  # 跳过空行

            row_data = {}
            for col_idx, value in enumerate(row):
                if col_idx >= len(header_keys) or not header_keys[col_idx]:
                    continue
                key = header_keys[col_idx]
                if key not in col_defs:
                    continue

                col_def = col_defs[key]

                # 类型转换和校验
                if value is None or (isinstance(value, str) and value.strip() == ""):
                    if col_def.required:
                        errors.append({
                            "table": table,
                            "sheet": sheet_name,
                            "row": row_idx,
                            "column": col_def.label,
                            "key": key,
                            "code": "REQUIRED_FIELD",
                            "message": f"'{col_def.label}' 第 {row_idx} 行为空（必填字段）"
                        })
                    row_data[key] = None
                    continue

                # 类型校验
                try:
                    if col_def.type == "int":
                        if isinstance(value, float) and value == int(value):
                            row_data[key] = int(value)
                        elif isinstance(value, int):
                            row_data[key] = value
                        else:
                            raise ValueError("不是有效整数")
                    elif col_def.type == "float":
                        row_data[key] = round(float(value), 2)
                    elif col_def.type in ("date", "datetime"):
                        if isinstance(value, str):
                            row_data[key] = value
                        elif hasattr(value, "strftime"):
                            row_data[key] = value.strftime("%Y-%m-%d %H:%M:%S" if col_def.type == "datetime" else "%Y-%m-%d")
                        else:
                            row_data[key] = str(value)
                    else:
                        row_data[key] = str(value) if value is not None else None
                except (ValueError, TypeError) as e:
                    errors.append({
                        "table": table,
                        "sheet": sheet_name,
                        "row": row_idx,
                        "column": col_def.label,
                        "key": key,
                        "code": "TYPE_ERROR",
                        "message": f"'{col_def.label}' 第 {row_idx} 行类型错误: {e}"
                    })

            table_data.append(row_data)

        normalized_data[table] = table_data
        stats["tables"][table] = len(table_data)

        # 收集 ID 集合（用于外键校验）
        if table_data:
            id_sets[table] = {row.get("id") for row in table_data if row.get("id") is not None}

        # 唯一性检查
        for col in table_def.columns:
            if col.unique and col.key != "id":
                values = [row.get(col.key) for row in table_data if row.get(col.key) is not None]
                duplicates = [v for v in values if values.count(v) > 1]
                if duplicates:
                    errors.append({
                        "table": table,
                        "sheet": sheet_name,
                        "row": None,
                        "column": col.label,
                        "key": col.key,
                        "code": "DUPLICATE_VALUE",
                        "message": f"'{col.label}' 存在重复值: {set(duplicates)}"
                    })

    wb.close()

    # 外键引用检查
    for table in EXPORT_TABLES:
        table_def = get_table_def(table)
        if not table_def or table not in normalized_data:
            continue

        from services.excel_meta import get_fk_columns
        fk_columns = get_fk_columns(table)

        for row_idx, row in enumerate(normalized_data[table], start=3):
            for fk_key, parent_table, parent_col in fk_columns:
                fk_value = row.get(fk_key)
                if fk_value is None:
                    continue
                if parent_table not in id_sets:
                    warnings.append({
                        "table": table,
                        "sheet": table_def.sheet,
                        "row": row_idx,
                        "column": fk_key,
                        "key": fk_key,
                        "code": "FK_TABLE_MISSING",
                        "message": f"外键引用的表 {parent_table} 不在导入数据中"
                    })
                elif fk_value not in id_sets[parent_table]:
                    errors.append({
                        "table": table,
                        "sheet": table_def.sheet,
                        "row": row_idx,
                        "column": fk_key,
                        "key": fk_key,
                        "code": "FK_NOT_FOUND",
                        "message": f"外键 {fk_key}={fk_value} 在 {parent_table} 中不存在"
                    })

    return {
        "ok": len(errors) == 0,
        "errors": errors[:50],  # 最多返回50条错误
        "warnings": warnings[:20],
        "stats": stats,
        "normalized_data": normalized_data if len(errors) == 0 else None
    }


@router.post("/import")
async def import_database(file: UploadFile = File(...)):
    """
    事务化导入数据（全量覆盖）

    流程：
    1. 校验文件格式
    2. BEGIN 事务
    3. DELETE 所有表（逆序）
    4. INSERT 数据（正序）
    5. COMMIT / ROLLBACK

    返回：导入结果统计
    """
    if not file.filename.endswith('.xlsx'):
        raise HTTPException(status_code=400, detail="只支持 .xlsx 格式")

    temp_dir = None
    try:
        import pandas as pd

        # 保存上传文件
        temp_dir = tempfile.mkdtemp()
        temp_path = os.path.join(temp_dir, file.filename)

        with open(temp_path, "wb") as f:
            content = await file.read()
            f.write(content)

        # 先校验
        validation = _validate_workbook(temp_path)
        if not validation["ok"]:
            return {
                "success": False,
                "message": "校验失败，请先修正错误",
                "errors": validation["errors"],
                "stats": validation["stats"]
            }

        # 获取标准化数据
        normalized_data = validation.get("normalized_data", {})
        if not normalized_data:
            raise HTTPException(status_code=400, detail="无有效数据")

        # 开始事务化导入
        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            # 1. 禁用外键约束（SQLite）
            cursor.execute("PRAGMA foreign_keys = OFF")

            # 2. DELETE 所有表（逆序，子表先删）
            delete_order = get_delete_order()
            for table in delete_order:
                cursor.execute(f"DELETE FROM {table}")

            # 3. INSERT 数据（正序，父表先插）
            inserted_stats = {}
            for table in EXPORT_TABLES:
                if table not in normalized_data:
                    inserted_stats[table] = 0
                    continue

                table_def = get_table_def(table)
                rows = normalized_data[table]

                if not rows:
                    inserted_stats[table] = 0
                    continue

                # 获取列顺序
                columns = [col.key for col in table_def.columns]
                placeholders = ",".join(["?" for _ in columns])
                insert_sql = f"INSERT INTO {table} ({','.join(columns)}) VALUES ({placeholders})"

                for row in rows:
                    values = [row.get(col) for col in columns]
                    cursor.execute(insert_sql, values)

                inserted_stats[table] = len(rows)

            # 4. 重新启用外键约束
            cursor.execute("PRAGMA foreign_keys = ON")

            # 5. 提交事务
            conn.commit()

            return {
                "success": True,
                "message": "导入成功",
                "stats": inserted_stats,
                "total": sum(inserted_stats.values())
            }

        except Exception as e:
            # 回滚事务
            conn.rollback()
            raise HTTPException(status_code=500, detail=f"导入失败（已回滚）: {str(e)}")

        finally:
            conn.close()

    except ImportError:
        raise HTTPException(status_code=500, detail="缺少pandas或openpyxl库")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"导入失败: {str(e)}")
    finally:
        # 清理临时文件
        if temp_dir and os.path.exists(temp_dir):
            shutil.rmtree(temp_dir, ignore_errors=True)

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


# ============================================================
# 备份恢复 API
# ============================================================

def _cleanup_old_backups():
    """清理旧备份，保留最近 MAX_BACKUPS 个"""
    try:
        files = sorted(Path(BACKUP_DIR).glob("backup_*.xlsx"), key=lambda f: f.stat().st_mtime, reverse=True)
        for old_file in files[MAX_BACKUPS:]:
            old_file.unlink()
    except Exception:
        pass  # 清理失败不影响主流程


@router.get("/backup")
async def create_backup():
    """
    创建数据备份

    返回：备份文件信息
    """
    try:
        import pandas as pd
        from openpyxl import Workbook

        conn = get_db_connection()

        # 生成备份文件名
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        backup_filename = f"backup_{timestamp}.xlsx"
        backup_path = os.path.join(BACKUP_DIR, backup_filename)

        # 创建工作簿
        wb = Workbook()
        wb.remove(wb.active)

        for table in EXPORT_TABLES:
            table_def = get_table_def(table)
            if not table_def:
                continue

            columns = table_def.columns
            keys = [col.key for col in columns]
            labels = [col.label for col in columns]

            try:
                df = pd.read_sql_query(f"SELECT {','.join(keys)} FROM {table}", conn)
            except Exception:
                df = pd.DataFrame(columns=keys)

            ws = wb.create_sheet(title=table_def.sheet[:31])

            # Row1: 英文字段名
            for col_idx, key in enumerate(keys, 1):
                ws.cell(row=1, column=col_idx, value=key)

            # Row2: 中文列名
            for col_idx, label in enumerate(labels, 1):
                cell = ws.cell(row=2, column=col_idx, value=label)
                cell.font = cell.font.copy(bold=True)

            # Row3+: 数据
            for row_idx, row_data in enumerate(df.values.tolist(), 3):
                for col_idx, value in enumerate(row_data, 1):
                    if pd.isna(value):
                        value = None
                    elif isinstance(value, (pd.Timestamp, datetime)):
                        value = value.strftime("%Y-%m-%d %H:%M:%S")
                    elif isinstance(value, float):
                        col_def = columns[col_idx - 1]
                        if col_def.type == "float":
                            value = round(value, 2)
                    ws.cell(row=row_idx, column=col_idx, value=value)

            # 隐藏 Row1
            ws.row_dimensions[1].hidden = True

            # 隐藏指定列
            for col_idx, col_def in enumerate(columns, 1):
                if col_def.hidden:
                    ws.column_dimensions[ws.cell(row=1, column=col_idx).column_letter].hidden = True

            ws.freeze_panes = "A3"

        wb.save(backup_path)
        conn.close()

        # 清理旧备份
        _cleanup_old_backups()

        # 获取文件大小
        file_size = os.path.getsize(backup_path)

        return {
            "success": True,
            "backup": {
                "id": timestamp,
                "filename": backup_filename,
                "created_at": datetime.now().isoformat(),
                "size": file_size
            }
        }

    except ImportError:
        raise HTTPException(status_code=500, detail="缺少pandas或openpyxl库")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"备份失败: {str(e)}")


@router.get("/backups")
async def list_backups():
    """
    获取备份列表

    返回：备份文件列表（按时间倒序）
    """
    try:
        backups = []
        backup_dir = Path(BACKUP_DIR)

        if not backup_dir.exists():
            return {"backups": []}

        for f in sorted(backup_dir.glob("backup_*.xlsx"), key=lambda x: x.stat().st_mtime, reverse=True):
            # 从文件名提取时间戳
            # backup_20260117_143052.xlsx -> 20260117_143052
            name_parts = f.stem.replace("backup_", "")
            try:
                created_dt = datetime.strptime(name_parts, "%Y%m%d_%H%M%S")
            except ValueError:
                created_dt = datetime.fromtimestamp(f.stat().st_mtime)

            backups.append({
                "id": name_parts,
                "filename": f.name,
                "created_at": created_dt.isoformat(),
                "size": f.stat().st_size
            })

        return {"backups": backups}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取备份列表失败: {str(e)}")


@router.post("/restore/{backup_id}")
async def restore_from_backup(backup_id: str):
    """
    从备份恢复数据

    参数：backup_id - 备份时间戳（如 20260117_143052）

    流程：与导入相同，事务化恢复
    """
    # 查找备份文件
    backup_filename = f"backup_{backup_id}.xlsx"
    backup_path = os.path.join(BACKUP_DIR, backup_filename)

    if not os.path.exists(backup_path):
        raise HTTPException(status_code=404, detail=f"备份不存在: {backup_filename}")

    try:
        # 校验备份文件
        validation = _validate_workbook(backup_path)
        if not validation["ok"]:
            return {
                "success": False,
                "message": "备份文件校验失败",
                "errors": validation["errors"]
            }

        normalized_data = validation.get("normalized_data", {})
        if not normalized_data:
            raise HTTPException(status_code=400, detail="备份文件无有效数据")

        # 事务化恢复
        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            cursor.execute("PRAGMA foreign_keys = OFF")

            # DELETE
            for table in get_delete_order():
                cursor.execute(f"DELETE FROM {table}")

            # INSERT
            restored_stats = {}
            for table in EXPORT_TABLES:
                if table not in normalized_data:
                    restored_stats[table] = 0
                    continue

                table_def = get_table_def(table)
                rows = normalized_data[table]

                if not rows:
                    restored_stats[table] = 0
                    continue

                columns = [col.key for col in table_def.columns]
                placeholders = ",".join(["?" for _ in columns])
                insert_sql = f"INSERT INTO {table} ({','.join(columns)}) VALUES ({placeholders})"

                for row in rows:
                    values = [row.get(col) for col in columns]
                    cursor.execute(insert_sql, values)

                restored_stats[table] = len(rows)

            cursor.execute("PRAGMA foreign_keys = ON")
            conn.commit()

            return {
                "success": True,
                "message": f"已从备份 {backup_id} 恢复",
                "stats": restored_stats,
                "total": sum(restored_stats.values())
            }

        except Exception as e:
            conn.rollback()
            raise HTTPException(status_code=500, detail=f"恢复失败（已回滚）: {str(e)}")

        finally:
            conn.close()

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"恢复失败: {str(e)}")


@router.delete("/backups/{backup_id}")
async def delete_backup(backup_id: str):
    """
    删除指定备份

    参数：backup_id - 备份时间戳
    """
    backup_filename = f"backup_{backup_id}.xlsx"
    backup_path = os.path.join(BACKUP_DIR, backup_filename)

    if not os.path.exists(backup_path):
        raise HTTPException(status_code=404, detail=f"备份不存在: {backup_filename}")

    try:
        os.remove(backup_path)
        return {"success": True, "message": f"已删除备份 {backup_filename}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"删除失败: {str(e)}")


@router.get("/backups/{backup_id}/download")
async def download_backup(backup_id: str):
    """
    下载备份文件

    参数：backup_id - 备份时间戳
    """
    backup_filename = f"backup_{backup_id}.xlsx"
    backup_path = os.path.join(BACKUP_DIR, backup_filename)

    if not os.path.exists(backup_path):
        raise HTTPException(status_code=404, detail=f"备份不存在: {backup_filename}")

    return FileResponse(
        backup_path,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        filename=backup_filename
    )
