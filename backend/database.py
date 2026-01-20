"""
数据库连接与初始化
"""
import sqlite3
import os
import sys
from pathlib import Path

# 判断是否打包运行
def get_base_path():
    if getattr(sys, 'frozen', False):
        # PyInstaller 打包后，数据库在 Resources/database 目录
        # 可执行文件在 Resources/backend/backend
        return Path(sys.executable).parent.parent / "database"
    else:
        return Path(__file__).parent.parent / "database"

# 数据库路径 - 支持环境变量配置（用于打包后的应用）
if os.environ.get('DATABASE_PATH'):
    DB_PATH = Path(os.environ.get('DATABASE_PATH'))
    DB_DIR = DB_PATH.parent
else:
    DB_DIR = get_base_path()
    DB_PATH = DB_DIR / "simulation.db"

SCHEMA_PATH = DB_DIR / "schema.sql"
SIM_SCHEMA_PATH = DB_DIR / "sim_schema.sql"

def get_db_connection():
    """获取数据库连接"""
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """初始化数据库"""
    # 确保目录存在
    DB_DIR.mkdir(parents=True, exist_ok=True)

    # 如果数据库已存在且非空，确保 sim_schema 也被执行
    if DB_PATH.exists() and DB_PATH.stat().st_size > 0:
        print(f"数据库已存在: {DB_PATH}")
        # 确保 sim_schema 表存在（CREATE IF NOT EXISTS 安全重复执行）
        ensure_sim_schema()
        return
    elif DB_PATH.exists():
        print(f"检测到空数据库文件，重新初始化: {DB_PATH}")
        DB_PATH.unlink()  # 删除空文件

    print("初始化数据库...")

    # 读取并执行schema
    if SCHEMA_PATH.exists():
        conn = get_db_connection()
        with open(SCHEMA_PATH, 'r', encoding='utf-8') as f:
            conn.executescript(f.read())
        conn.commit()
        conn.close()
        print("Schema创建完成")

    # 执行模拟数据表结构
    if SIM_SCHEMA_PATH.exists():
        conn = get_db_connection()
        with open(SIM_SCHEMA_PATH, 'r', encoding='utf-8') as f:
            conn.executescript(f.read())
        conn.commit()
        conn.close()
        print("Sim Schema创建完成")

    # 导入初始数据
    from init_data import init_all_data
    init_all_data()

    print("数据库初始化完成")

def ensure_sim_schema():
    """确保模拟数据表存在（用于已有数据库升级）"""
    if SIM_SCHEMA_PATH.exists():
        conn = get_db_connection()
        with open(SIM_SCHEMA_PATH, 'r', encoding='utf-8') as f:
            conn.executescript(f.read())
        conn.commit()
        conn.close()
        print("Sim Schema 检查完成")

def reset_db():
    """重置数据库（删除并重新创建）"""
    if DB_PATH.exists():
        os.remove(DB_PATH)
        print("已删除旧数据库")
    init_db()

def execute_query(query, params=None, fetch_one=False, fetch_all=True):
    """执行查询"""
    conn = get_db_connection()
    cursor = conn.cursor()

    if params is not None:
        cursor.execute(query, params)
    else:
        cursor.execute(query)

    if fetch_one:
        result = cursor.fetchone()
    elif fetch_all:
        result = cursor.fetchall()
    else:
        result = None
        conn.commit()

    conn.close()
    return result

def execute_many(query, data_list):
    """批量执行"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.executemany(query, data_list)
    conn.commit()
    conn.close()

def execute_insert(query, params=None):
    """执行插入并返回新记录ID"""
    conn = get_db_connection()
    cursor = conn.cursor()
    if params is not None:
        cursor.execute(query, params)
    else:
        cursor.execute(query)
    conn.commit()
    last_id = cursor.lastrowid
    conn.close()
    return last_id

def execute_update(query, params=None):
    """执行更新并返回影响行数"""
    conn = get_db_connection()
    cursor = conn.cursor()
    if params is not None:
        cursor.execute(query, params)
    else:
        cursor.execute(query)
    conn.commit()
    affected = cursor.rowcount
    conn.close()
    return affected

def execute_delete(query, params=None):
    """执行删除并返回影响行数"""
    conn = get_db_connection()
    cursor = conn.cursor()
    if params is not None:
        cursor.execute(query, params)
    else:
        cursor.execute(query)
    conn.commit()
    affected = cursor.rowcount
    conn.close()
    return affected
