"""
智慧物流与供应链仿真平台 - FastAPI后端入口
"""
import sys
import os

# Windows 编码修复：防止中文 print 导致 UnicodeEncodeError
if sys.platform == 'win32':
    import io
    try:
        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
        sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')
    except Exception:
        pass  # PyInstaller 打包后可能没有 buffer 属性

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from database import init_db
from api import products, suppliers, customers, sales, purchases, inventory, deliveries, expenses, system, kpi
from api import sim_supplier, sim_production, sim_warehouse, sim_delivery

app = FastAPI(
    title="智慧物流与供应链仿真平台 API",
    description="漳州农副产品供应链仿真系统后端接口",
    version="1.0.0"
)

# CORS配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
app.include_router(products.router, prefix="/api/v1/products", tags=["产品"])
app.include_router(suppliers.router, prefix="/api/v1/suppliers", tags=["供应商"])
app.include_router(customers.router, prefix="/api/v1/customers", tags=["客户"])
app.include_router(sales.router, prefix="/api/v1/sales", tags=["销售"])
app.include_router(purchases.router, prefix="/api/v1/purchases", tags=["采购"])
app.include_router(inventory.router, prefix="/api/v1/inventory", tags=["库存"])
app.include_router(deliveries.router, prefix="/api/v1/deliveries", tags=["配送"])
app.include_router(expenses.router, prefix="/api/v1/expenses", tags=["费用"])
app.include_router(system.router, prefix="/api/v1/system", tags=["系统"])
app.include_router(kpi.router, prefix="/api/v1/kpi", tags=["绩效"])

# 模拟数据 API（供前端仿真页面使用）
app.include_router(sim_supplier.router, prefix="/api/v1/sim/supplier", tags=["模拟-供应商管理"])
app.include_router(sim_production.router, prefix="/api/v1/sim/production", tags=["模拟-生产计划"])
app.include_router(sim_warehouse.router, prefix="/api/v1/sim/warehouse", tags=["模拟-仓储管理"])
app.include_router(sim_delivery.router, prefix="/api/v1/sim/delivery", tags=["模拟-配送管理"])

@app.on_event("startup")
async def startup():
    """应用启动时初始化数据库"""
    init_db()

@app.get("/")
async def root():
    return {"message": "智慧物流与供应链仿真平台 API", "version": "1.0.0"}

@app.get("/api/v1/health")
async def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    import sys
    # 打包后不用 reload，且直接传 app 对象
    is_frozen = getattr(sys, 'frozen', False)
    if is_frozen:
        uvicorn.run(app, host="0.0.0.0", port=8000)
    else:
        uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
