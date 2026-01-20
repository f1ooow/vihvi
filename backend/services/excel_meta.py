"""
Excel 导入导出元数据定义

定义 63 张业务表的字段映射、中文列名、校验规则等。
- 数据中心模块：14张核心业务表
- 供应商管理模块：16张模拟数据表
- 生产计划模块：21张模拟数据表
- 仓储管理模块：7张模拟数据表
- 配送管理模块：3张模拟数据表
- 系统辅助表：2张

用于导出（中文表头）、导入（字段映射）、校验（类型/必填/外键）。
"""
from dataclasses import dataclass, field
from typing import Literal, Optional, List, Dict

# 数据类型
ExcelType = Literal["int", "float", "text", "date", "datetime"]


@dataclass(frozen=True)
class FKRef:
    """外键引用"""
    table: str          # 父表名
    column: str = "id"  # 父列名（默认 id）


@dataclass(frozen=True)
class ColumnDef:
    """列定义"""
    key: str                        # DB 字段名（英文）
    label: str                      # 中文列名
    type: ExcelType                 # 数据类型
    required: bool = False          # 必填
    unique: bool = False            # 唯一
    hidden: bool = False            # Excel 列隐藏（用于 id 等）
    fk: Optional[FKRef] = None      # 外键引用


@dataclass(frozen=True)
class TableDef:
    """表定义"""
    table: str                      # DB 表名（英文）
    sheet: str                      # Sheet 中文名
    columns: tuple                  # 列定义元组


# ============================================================
# 14 张业务表定义
# ============================================================

# 表顺序（按外键依赖：父表在前，子表在后）
# 用于导出 Sheet 顺序、导入插入顺序
# 删除顺序为其逆序
EXPORT_TABLES = [
    # ============================================================
    # 一、核心业务表（14张）
    # ============================================================
    # 基础表（根表）
    "products",
    "suppliers",
    "customers",
    "warehouses",
    # 项目专用（无外键）
    "materials",
    "product_forecasts",
    "transport_modes",
    # 业务表（父表）
    "sales_orders",
    "purchase_orders",
    # 业务表（子表/依赖表）
    "sales_order_items",
    "purchase_order_items",
    "inventory",
    "deliveries",
    # 无外键表
    "expenses",

    # ============================================================
    # 二、供应商管理模块（16张）
    # ============================================================
    "sim_supplier_audit",
    "sim_supplier_audit_items",
    "sim_supplier_avl",
    "sim_rfi",
    "sim_supplier_rating",
    "sim_purchase_orders",
    "sim_purchase_order_items",
    "sim_contracts",
    "sim_order_tracking",
    "sim_order_tracking_events",
    "sim_three_way_match",
    "sim_supplier_performance",
    "sim_supplier_quota_tasks",
    "sim_supplier_quota_profiles",
    "sim_liability_orders",
    "sim_claims",

    # ============================================================
    # 三、生产计划模块（21张）
    # ============================================================
    "sim_plan_products",
    "sim_plan_forecast",
    "sim_plan_distribution",
    "sim_plan_demand",
    "sim_plan_bom",
    "sim_plan_inventory",
    "sim_production_plan",
    "sim_material_groups",
    "sim_work_orders",
    "sim_work_order_materials",
    "sim_work_order_processes",
    "sim_work_centers",
    "sim_processes",
    "sim_dashboard_stats",
    "sim_dashboard_detail",
    "sim_dashboard_monitor",
    "sim_dashboard_line_status",
    "sim_dashboard_material_status",
    "sim_dashboard_decision",
    "sim_dashboard_material",
    "sim_dashboard_trend",

    # ============================================================
    # 四、仓储管理模块（7张）
    # ============================================================
    "sim_warehouse_products",
    "sim_warehouses",
    "sim_warehouse_inbound",
    "sim_warehouse_stock",
    "sim_warehouse_transfer",
    "sim_warehouse_outbound",
    "sim_regions",

    # ============================================================
    # 五、配送管理模块（3张）
    # ============================================================
    "sim_delivery_orders",
    "sim_picking_tasks",
    "sim_dispatch_orders",

    # ============================================================
    # 六、辅助表（2张）
    # ============================================================
    "sim_inbound_outbound_types",
    "sim_departments",
]

# ============================================================
# 表定义字典
# ============================================================

TABLE_DEFS: Dict[str, TableDef] = {
    # ----------------------------------------------------------
    # 产品表
    # ----------------------------------------------------------
    "products": TableDef(
        table="products",
        sheet="数据中心-产品数据",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("code", "产品编号", "text", required=True, unique=True),
            ColumnDef("name", "产品名称", "text", required=True),
            ColumnDef("category_l1", "一级分类", "text", required=True),
            ColumnDef("category_l2", "二级分类", "text"),
            ColumnDef("category_l3", "三级分类", "text"),
            ColumnDef("unit", "单位", "text"),
            ColumnDef("price", "售价", "float", required=True),
            ColumnDef("cost", "成本", "float"),
            ColumnDef("shelf_life_days", "保质期(天)", "int"),
            ColumnDef("storage_temp", "存储温度", "text"),
            ColumnDef("origin", "产地", "text"),
            ColumnDef("description", "描述", "text"),
            ColumnDef("image_url", "图片URL", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
            ColumnDef("updated_at", "更新时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 供应商表
    # ----------------------------------------------------------
    "suppliers": TableDef(
        table="suppliers",
        sheet="数据中心-供应商数据",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("code", "供应商编号", "text", required=True, unique=True),
            ColumnDef("name", "供应商名称", "text", required=True),
            ColumnDef("category", "类别", "text"),
            ColumnDef("legal_rep", "法人代表", "text"),
            ColumnDef("registered_capital", "注册资本", "text"),
            ColumnDef("established_date", "成立日期", "text"),
            ColumnDef("address", "地址", "text"),
            ColumnDef("region", "地区", "text"),
            ColumnDef("contact_phone", "联系电话", "text"),
            ColumnDef("main_products", "主营产品", "text"),
            ColumnDef("rating", "评级", "text"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("q_score", "质量分", "int"),
            ColumnDef("c_score", "成本分", "int"),
            ColumnDef("d_score", "交付分", "int"),
            ColumnDef("s_score", "服务分", "int"),
            ColumnDef("certifications", "资质认证", "text"),
            ColumnDef("risk_notes", "风险备注", "text"),
            ColumnDef("trap_type", "陷阱类型", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
            ColumnDef("updated_at", "更新时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 客户表
    # ----------------------------------------------------------
    "customers": TableDef(
        table="customers",
        sheet="数据中心-客户数据",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("code", "客户编号", "text", required=True, unique=True),
            ColumnDef("name", "客户名称", "text", required=True),
            ColumnDef("type", "客户类型", "text"),
            ColumnDef("address", "地址", "text"),
            ColumnDef("region", "地区", "text"),
            ColumnDef("longitude", "经度", "float"),
            ColumnDef("latitude", "纬度", "float"),
            ColumnDef("time_window", "时间窗口", "text"),
            ColumnDef("daily_orders", "日订单量", "int"),
            ColumnDef("special_requirements", "特殊要求", "text"),
            ColumnDef("contact_phone", "联系电话", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 仓库表
    # ----------------------------------------------------------
    "warehouses": TableDef(
        table="warehouses",
        sheet="数据中心-仓库数据",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("code", "仓库编号", "text", required=True, unique=True),
            ColumnDef("name", "仓库名称", "text", required=True),
            ColumnDef("type", "仓库类型", "text"),
            ColumnDef("address", "地址", "text"),
            ColumnDef("region", "地区", "text"),
            ColumnDef("longitude", "经度", "float"),
            ColumnDef("latitude", "纬度", "float"),
            ColumnDef("capacity", "容量", "int"),
            ColumnDef("is_cold_storage", "是否冷库", "int"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 物料BOM表
    # ----------------------------------------------------------
    "materials": TableDef(
        table="materials",
        sheet="数据中心-物料BOM",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("code", "物料编号", "text", required=True, unique=True),
            ColumnDef("name", "物料名称", "text", required=True),
            ColumnDef("spec", "规格", "text"),
            ColumnDef("unit", "单位", "text"),
            ColumnDef("unit_price", "单价", "float"),
            ColumnDef("daily_consumption", "日消耗量", "int"),
            ColumnDef("safety_stock", "安全库存", "int"),
            ColumnDef("max_capacity", "最大容量", "int"),
            ColumnDef("production_capacity", "生产能力", "int"),
            ColumnDef("lead_time_days", "提前期(天)", "int"),
            ColumnDef("current_stock", "当前库存", "int"),
        ),
    ),

    # ----------------------------------------------------------
    # 产品预测表
    # ----------------------------------------------------------
    "product_forecasts": TableDef(
        table="product_forecasts",
        sheet="数据中心-产品预测",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("product_code", "产品编号", "text", required=True),
            ColumnDef("product_name", "产品名称", "text", required=True),
            ColumnDef("unit", "单位", "text"),
            ColumnDef("period_1", "期间1", "int"),
            ColumnDef("period_2", "期间2", "int"),
            ColumnDef("period_3", "期间3", "int"),
            ColumnDef("period_4", "期间4", "int"),
            ColumnDef("period_5", "期间5", "int"),
        ),
    ),

    # ----------------------------------------------------------
    # 运输方式表
    # ----------------------------------------------------------
    "transport_modes": TableDef(
        table="transport_modes",
        sheet="数据中心-运输方式",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("name", "运输方式", "text", required=True),
            ColumnDef("unit_price", "单价", "float"),
            ColumnDef("avg_speed", "平均速度", "float"),
            ColumnDef("damage_rate", "损耗率", "float"),
            ColumnDef("frequency", "频次", "text"),
            ColumnDef("advantages", "优势", "text"),
            ColumnDef("description", "描述", "text"),
        ),
    ),

    # ----------------------------------------------------------
    # 销售订单表
    # ----------------------------------------------------------
    "sales_orders": TableDef(
        table="sales_orders",
        sheet="数据中心-销售订单",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("order_no", "订单编号", "text", required=True, unique=True),
            ColumnDef("customer_id", "客户ID", "int", fk=FKRef("customers")),
            ColumnDef("order_date", "订单日期", "date", required=True),
            ColumnDef("delivery_date", "交货日期", "date"),
            ColumnDef("actual_delivery_date", "实际交货日期", "date"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("customer_type", "客户类型", "text"),
            ColumnDef("total_amount", "总金额", "float"),
            ColumnDef("freight_cost", "运费", "float"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 采购订单表
    # ----------------------------------------------------------
    "purchase_orders": TableDef(
        table="purchase_orders",
        sheet="数据中心-采购订单",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("order_no", "订单编号", "text", required=True, unique=True),
            ColumnDef("supplier_id", "供应商ID", "int", fk=FKRef("suppliers")),
            ColumnDef("order_date", "订单日期", "date", required=True),
            ColumnDef("arrival_date", "到货日期", "date"),
            ColumnDef("total_amount", "总金额", "float"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 销售订单明细表
    # ----------------------------------------------------------
    "sales_order_items": TableDef(
        table="sales_order_items",
        sheet="数据中心-销售订单明细",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("order_id", "订单ID", "int", required=True, fk=FKRef("sales_orders")),
            ColumnDef("product_id", "产品ID", "int", required=True, fk=FKRef("products")),
            ColumnDef("quantity", "数量", "int", required=True),
            ColumnDef("unit_price", "单价", "float", required=True),
            ColumnDef("amount", "金额", "float", required=True),
        ),
    ),

    # ----------------------------------------------------------
    # 采购订单明细表
    # ----------------------------------------------------------
    "purchase_order_items": TableDef(
        table="purchase_order_items",
        sheet="数据中心-采购订单明细",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("order_id", "订单ID", "int", required=True, fk=FKRef("purchase_orders")),
            ColumnDef("product_id", "产品ID", "int", required=True, fk=FKRef("products")),
            ColumnDef("quantity", "数量", "int", required=True),
            ColumnDef("unit_price", "单价", "float", required=True),
            ColumnDef("qualified_qty", "合格数量", "int"),
            ColumnDef("unqualified_qty", "不合格数量", "int"),
            ColumnDef("inspection_result", "检验结果", "text"),
            ColumnDef("unqualified_reason", "不合格原因", "text"),
        ),
    ),

    # ----------------------------------------------------------
    # 库存台账表
    # ----------------------------------------------------------
    "inventory": TableDef(
        table="inventory",
        sheet="数据中心-库存台账",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("product_id", "产品ID", "int", required=True, fk=FKRef("products")),
            ColumnDef("warehouse_id", "仓库ID", "int", fk=FKRef("warehouses")),
            ColumnDef("period_start", "期间开始", "date"),
            ColumnDef("period_end", "期间结束", "date"),
            ColumnDef("opening_stock", "期初库存", "int"),
            ColumnDef("period_in", "本期入库", "int"),
            ColumnDef("period_out", "本期出库", "int"),
            ColumnDef("damage_qty", "损耗数量", "int"),
            ColumnDef("closing_stock", "期末库存", "int"),
            ColumnDef("safety_stock", "安全库存", "int"),
            ColumnDef("unit_price", "单价", "float"),
        ),
    ),

    # ----------------------------------------------------------
    # 配送记录表
    # ----------------------------------------------------------
    "deliveries": TableDef(
        table="deliveries",
        sheet="数据中心-配送记录",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("order_id", "订单ID", "int", fk=FKRef("sales_orders")),
            ColumnDef("from_warehouse", "发货仓库", "text"),
            ColumnDef("to_address", "收货地址", "text"),
            ColumnDef("to_customer_id", "客户ID", "int", fk=FKRef("customers")),
            ColumnDef("vehicle_type", "车辆类型", "text"),
            ColumnDef("driver_name", "司机姓名", "text"),
            ColumnDef("departure_time", "发车时间", "datetime"),
            ColumnDef("promised_time", "承诺到达时间", "datetime"),
            ColumnDef("actual_arrival_time", "实际到达时间", "datetime"),
            ColumnDef("freight_cost", "运费", "float"),
            ColumnDef("route_distance", "配送距离", "float"),
            ColumnDef("status", "状态", "text"),
        ),
    ),

    # ----------------------------------------------------------
    # 费用明细表
    # ----------------------------------------------------------
    "expenses": TableDef(
        table="expenses",
        sheet="数据中心-费用明细",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("expense_no", "费用编号", "text", required=True, unique=True),
            ColumnDef("expense_type", "费用类型", "text", required=True),
            ColumnDef("expense_category", "费用分类", "text", required=True),
            ColumnDef("amount", "金额", "float", required=True),
            ColumnDef("expense_date", "费用日期", "date", required=True),
            ColumnDef("description", "描述", "text"),
            ColumnDef("department", "部门", "text"),
            ColumnDef("approval_status", "审批状态", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ============================================================
    # 供应商管理模块（16张表）
    # ============================================================

    # ----------------------------------------------------------
    # 供应商准入审核
    # ----------------------------------------------------------
    "sim_supplier_audit": TableDef(
        table="sim_supplier_audit",
        sheet="供应商管理-准入审核",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("apply_no", "申请编号", "text"),
            ColumnDef("name", "供应商名称", "text", required=True),
            ColumnDef("location", "注册地", "text"),
            ColumnDef("owner", "法定代表人", "text"),
            ColumnDef("apply_date", "申请日期", "text"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("trap_type", "陷阱类型", "text"),
            ColumnDef("trap_reason", "陷阱原因", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    "sim_supplier_audit_items": TableDef(
        table="sim_supplier_audit_items",
        sheet="供应商管理-审核项目",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("audit_id", "审核ID", "int"),
            ColumnDef("item_index", "序号", "int"),
            ColumnDef("item_name", "材料名称", "text"),
            ColumnDef("item_type", "类型", "text"),
            ColumnDef("file_name", "文件名", "text"),
            ColumnDef("audit_state", "审核状态", "text"),
        ),
    ),

    # ----------------------------------------------------------
    # AVL名录
    # ----------------------------------------------------------
    "sim_supplier_avl": TableDef(
        table="sim_supplier_avl",
        sheet="供应商管理-AVL名录",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("vendor_code", "供应商编码", "text", required=True),
            ColumnDef("name", "供应商名称", "text", required=True),
            ColumnDef("category", "类别", "text"),
            ColumnDef("location", "注册地", "text"),
            ColumnDef("rating", "评级", "text"),
            ColumnDef("status", "AVL状态", "text"),
            ColumnDef("note", "备注", "text"),
            ColumnDef("detail_rep", "法定代表人", "text"),
            ColumnDef("detail_cap", "注册资本", "text"),
            ColumnDef("detail_date", "成立日期", "text"),
            ColumnDef("detail_addr", "企业地址", "text"),
            ColumnDef("detail_prod", "主营产品", "text"),
            ColumnDef("detail_tel", "联系电话", "text"),
            ColumnDef("detail_certs", "资质证书", "text"),
            ColumnDef("detail_scores", "绩效分数", "text"),
            ColumnDef("is_task_group", "是否任务组", "int"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # RFI信息邀请
    # ----------------------------------------------------------
    "sim_rfi": TableDef(
        table="sim_rfi",
        sheet="供应商管理-RFI邀请",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("rfi_no", "RFI编号", "text", required=True),
            ColumnDef("title", "标题", "text"),
            ColumnDef("receiver", "接收方", "text"),
            ColumnDef("create_date", "创建日期", "text"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("template_type", "模板类型", "text"),
            ColumnDef("capacity", "预计日供量", "text"),
            ColumnDef("facilities", "设施要求", "text"),
            ColumnDef("certs", "认证要求", "text"),
            ColumnDef("client", "标杆客户", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 供应商评分
    # ----------------------------------------------------------
    "sim_supplier_rating": TableDef(
        table="sim_supplier_rating",
        sheet="供应商管理-供应商评分",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("name", "供应商名称", "text", required=True),
            ColumnDef("q_score", "质量分Q", "float"),
            ColumnDef("c_score", "成本分C", "float"),
            ColumnDef("d_score", "交付分D", "float"),
            ColumnDef("s_score", "服务分S", "float"),
            ColumnDef("total", "总分", "float"),
            ColumnDef("grade", "评级", "text"),
            ColumnDef("is_editable", "是否可编辑", "int"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 采购订单（模拟）
    # ----------------------------------------------------------
    "sim_purchase_orders": TableDef(
        table="sim_purchase_orders",
        sheet="供应商管理-采购订单",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("order_no", "订单编号", "text", required=True),
            ColumnDef("supplier_id", "供应商ID", "int"),
            ColumnDef("supplier_name", "供应商名称", "text"),
            ColumnDef("order_date", "订单日期", "text"),
            ColumnDef("delivery_date", "交货日期", "text"),
            ColumnDef("total_amount", "总金额", "float"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("payment_term", "付款条款", "text"),
            ColumnDef("delivery_term", "交付条款", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    "sim_purchase_order_items": TableDef(
        table="sim_purchase_order_items",
        sheet="供应商管理-采购订单明细",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("order_id", "订单ID", "int"),
            ColumnDef("item_name", "物料名称", "text"),
            ColumnDef("spec", "规格", "text"),
            ColumnDef("qty", "数量", "float"),
            ColumnDef("unit", "单位", "text"),
            ColumnDef("price", "单价", "float"),
            ColumnDef("total", "小计", "float"),
        ),
    ),

    # ----------------------------------------------------------
    # 电子合同
    # ----------------------------------------------------------
    "sim_contracts": TableDef(
        table="sim_contracts",
        sheet="供应商管理-电子合同",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("contract_no", "合同编号", "text", required=True),
            ColumnDef("name", "合同名称", "text"),
            ColumnDef("po_no", "关联订单号", "text"),
            ColumnDef("supplier", "供应商", "text"),
            ColumnDef("create_time", "发起时间", "text"),
            ColumnDef("archive_date", "归档时间", "text"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("items", "合同明细", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 订单跟踪
    # ----------------------------------------------------------
    "sim_order_tracking": TableDef(
        table="sim_order_tracking",
        sheet="供应商管理-订单跟踪",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("supplier_name", "供应商名称", "text"),
            ColumnDef("order_no", "订单编号", "text"),
            ColumnDef("days_left", "距离交货天数", "int"),
            ColumnDef("risk_type", "风险类型", "text"),
            ColumnDef("correct_strategy", "正确策略", "text"),
            ColumnDef("strategy_a_desc", "策略A描述", "text"),
            ColumnDef("strategy_b_desc", "策略B描述", "text"),
            ColumnDef("keywords", "得体关键词", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    "sim_order_tracking_events": TableDef(
        table="sim_order_tracking_events",
        sheet="供应商管理-跟踪事件",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("tracking_id", "跟踪ID", "int"),
            ColumnDef("event_time", "事件时间", "text"),
            ColumnDef("event_type", "事件类型", "text"),
            ColumnDef("event_icon", "图标", "text"),
            ColumnDef("event_source", "来源", "text"),
            ColumnDef("content", "内容", "text"),
            ColumnDef("sort_order", "排序", "int"),
        ),
    ),

    # ----------------------------------------------------------
    # 三单匹配
    # ----------------------------------------------------------
    "sim_three_way_match": TableDef(
        table="sim_three_way_match",
        sheet="供应商管理-三单匹配",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("pay_id", "申请单号", "text"),
            ColumnDef("order_id", "关联订单号", "text"),
            ColumnDef("supplier", "供应商名称", "text"),
            ColumnDef("item", "物料摘要", "text"),
            ColumnDef("spec", "规格型号", "text"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("po_vendor", "PO供应商", "text"),
            ColumnDef("po_price", "PO单价", "float"),
            ColumnDef("po_qty", "PO数量", "float"),
            ColumnDef("po_total", "PO总额", "float"),
            ColumnDef("dn_vendor", "DN供应商", "text"),
            ColumnDef("dn_qty", "DN实收数量", "float"),
            ColumnDef("remark", "DN异常备注", "text"),
            ColumnDef("inv_vendor", "发票供应商", "text"),
            ColumnDef("inv_price", "发票单价", "float"),
            ColumnDef("inv_qty", "发票数量", "float"),
            ColumnDef("inv_total", "发票总额", "float"),
            ColumnDef("has_trap", "是否有陷阱", "int"),
            ColumnDef("trap_type", "陷阱类型", "text"),
            ColumnDef("correct_action", "正确操作", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 绩效看板
    # ----------------------------------------------------------
    "sim_supplier_performance": TableDef(
        table="sim_supplier_performance",
        sheet="供应商管理-绩效看板",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("supplier_code", "供应商编码", "text"),
            ColumnDef("supplier_name", "供应商名称", "text"),
            ColumnDef("quarter", "季度", "text"),
            ColumnDef("delivery_log", "交付记录", "text"),
            ColumnDef("delivery_on_time", "准时单数", "int"),
            ColumnDef("delivery_delayed", "延误单数", "int"),
            ColumnDef("qc_report", "质检记录", "text"),
            ColumnDef("qc_passed", "合格批次", "int"),
            ColumnDef("qc_failed", "不合格批次", "int"),
            ColumnDef("price_events", "采购与服务事件", "text"),
            ColumnDef("monthly_scores", "月度评分", "text"),
            ColumnDef("std_delivery_rate", "标准准时率", "int"),
            ColumnDef("std_quality_rate", "标准合格率", "int"),
            ColumnDef("std_c_score", "标准成本分", "int"),
            ColumnDef("std_s_score", "标准服务分", "int"),
            ColumnDef("std_trends", "标准月度趋势", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 配额调整
    # ----------------------------------------------------------
    "sim_supplier_quota_tasks": TableDef(
        table="sim_supplier_quota_tasks",
        sheet="供应商管理-配额任务",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("code", "品类编码", "text"),
            ColumnDef("name", "物料名称", "text"),
            ColumnDef("supplier_count", "供应商数量", "int"),
            ColumnDef("fluctuation", "绩效波动", "text"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    "sim_supplier_quota_profiles": TableDef(
        table="sim_supplier_quota_profiles",
        sheet="供应商管理-配额画像",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("task_id", "任务ID", "int"),
            ColumnDef("supplier_name", "供应商名称", "text"),
            ColumnDef("grade", "评级", "text"),
            ColumnDef("score", "综合分", "float"),
            ColumnDef("color", "显示颜色", "text"),
            ColumnDef("description", "描述", "text"),
            ColumnDef("suggestion", "建议", "text"),
            ColumnDef("q1_quota", "Q1配额", "int"),
            ColumnDef("q2_quota", "Q2配额", "int"),
            ColumnDef("radar_data", "雷达图数据", "text"),
            ColumnDef("improve_focus", "改进重点", "text"),
        ),
    ),

    # ----------------------------------------------------------
    # 履约异常
    # ----------------------------------------------------------
    "sim_liability_orders": TableDef(
        table="sim_liability_orders",
        sheet="供应商管理-履约异常",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("order_id", "订单编号", "text"),
            ColumnDef("supplier", "供应商", "text"),
            ColumnDef("origin", "发货地", "text"),
            ColumnDef("dest", "收货地", "text"),
            ColumnDef("item", "物料名称", "text"),
            ColumnDef("ship_time", "发货时间", "text"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("progress", "运输进度", "int"),
            ColumnDef("path_type", "路径类型", "text"),
            ColumnDef("temp", "实时温度", "text"),
            ColumnDef("track", "轨迹记录", "text"),
            ColumnDef("correct_risk_type", "正确风险类型", "text"),
            ColumnDef("correct_resp", "正确责任归属", "text"),
            ColumnDef("completed", "是否已处理", "int"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 商业索赔
    # ----------------------------------------------------------
    "sim_claims": TableDef(
        table="sim_claims",
        sheet="供应商管理-商业索赔",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("order_id", "关联订单号", "text"),
            ColumnDef("supplier", "供应商", "text"),
            ColumnDef("item", "物料名称", "text"),
            ColumnDef("delivery_date", "交付日期", "text"),
            ColumnDef("amount", "金额", "text"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("status_desc", "状态描述", "text"),
            ColumnDef("reason", "违约原因", "text"),
            ColumnDef("keywords", "必填关键词", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ============================================================
    # 生产计划模块（21张表）
    # ============================================================

    # ----------------------------------------------------------
    # 产品选项
    # ----------------------------------------------------------
    "sim_plan_products": TableDef(
        table="sim_plan_products",
        sheet="生产计划-产品选项",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("product_code", "产品编码", "text", required=True),
            ColumnDef("product_name", "产品名称", "text", required=True),
            ColumnDef("category", "类别", "text"),
            ColumnDef("unit", "单位", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 需求预测
    # ----------------------------------------------------------
    "sim_plan_forecast": TableDef(
        table="sim_plan_forecast",
        sheet="生产计划-需求预测",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("product_code", "产品编码", "text"),
            ColumnDef("product_name", "产品名称", "text"),
            ColumnDef("unit", "单位", "text"),
            ColumnDef("t1", "T1时段", "float"),
            ColumnDef("t2", "T2时段", "float"),
            ColumnDef("t3", "T3时段", "float"),
            ColumnDef("t4", "T4时段", "float"),
            ColumnDef("t5", "T5时段", "float"),
            ColumnDef("moving_avg", "移动平均", "float"),
            ColumnDef("exp_smooth", "指数平滑", "float"),
            ColumnDef("trend", "趋势预测", "float"),
            ColumnDef("seasonal", "季节性预测", "float"),
            ColumnDef("ai_predict", "AI预测", "float"),
            ColumnDef("final_predict", "最终预测", "float"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 分销数据
    # ----------------------------------------------------------
    "sim_plan_distribution": TableDef(
        table="sim_plan_distribution",
        sheet="生产计划-分销数据",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("product_code", "产品编码", "text"),
            ColumnDef("product_name", "产品名称", "text"),
            ColumnDef("destination", "目标仓库", "text"),
            ColumnDef("weight", "占比权重", "text"),
            ColumnDef("stock", "库存量", "text"),
            ColumnDef("transport_time", "运输时间", "text"),
            ColumnDef("cold_chain", "是否冷链", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 时段需求
    # ----------------------------------------------------------
    "sim_plan_demand": TableDef(
        table="sim_plan_demand",
        sheet="生产计划-时段需求",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("product_code", "产品编码", "text"),
            ColumnDef("product_name", "产品名称", "text"),
            ColumnDef("time_period", "时段", "text"),
            ColumnDef("channel", "渠道", "text"),
            ColumnDef("demand", "需求数量", "float"),
            ColumnDef("unit", "单位", "text"),
            ColumnDef("capacity", "日产能", "text"),
            ColumnDef("speed", "小时产能", "text"),
            ColumnDef("safety_stock", "安全库存", "float"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 物料BOM
    # ----------------------------------------------------------
    "sim_plan_bom": TableDef(
        table="sim_plan_bom",
        sheet="生产计划-物料BOM",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("product_code", "产品编码", "text"),
            ColumnDef("material_code", "物料编码", "text"),
            ColumnDef("material_name", "物料名称", "text"),
            ColumnDef("quantity", "用量", "float"),
            ColumnDef("unit", "单位", "text"),
            ColumnDef("lead_time", "提前期天", "int"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 库存参数
    # ----------------------------------------------------------
    "sim_plan_inventory": TableDef(
        table="sim_plan_inventory",
        sheet="生产计划-库存参数",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("product_code", "产品编码", "text"),
            ColumnDef("current_stock", "当前库存", "float"),
            ColumnDef("safety_stock", "安全库存", "float"),
            ColumnDef("reorder_point", "再订货点", "float"),
            ColumnDef("max_stock", "最大库存", "float"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 生产计划
    # ----------------------------------------------------------
    "sim_production_plan": TableDef(
        table="sim_production_plan",
        sheet="生产计划-计划制定",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("plan_no", "计划编号", "text", required=True),
            ColumnDef("product_code", "产品编码", "text"),
            ColumnDef("product_name", "产品名称", "text"),
            ColumnDef("plan_qty", "计划数量", "float"),
            ColumnDef("start_date", "开始日期", "text"),
            ColumnDef("end_date", "结束日期", "text"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 物料分组
    # ----------------------------------------------------------
    "sim_material_groups": TableDef(
        table="sim_material_groups",
        sheet="生产计划-物料分组",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("group_name", "分组名称", "text"),
            ColumnDef("materials", "物料列表", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 生产工单
    # ----------------------------------------------------------
    "sim_work_orders": TableDef(
        table="sim_work_orders",
        sheet="生产计划-生产工单",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("work_order_no", "工单号", "text", required=True),
            ColumnDef("product_code", "产品编码", "text"),
            ColumnDef("product_name", "产品名称", "text"),
            ColumnDef("plan_qty", "计划数量", "float"),
            ColumnDef("actual_qty", "实际数量", "float"),
            ColumnDef("start_date", "开始日期", "text"),
            ColumnDef("end_date", "结束日期", "text"),
            ColumnDef("work_center", "工作中心", "text"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    "sim_work_order_materials": TableDef(
        table="sim_work_order_materials",
        sheet="生产计划-工单物料",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("work_order_id", "工单ID", "int"),
            ColumnDef("material_code", "物料编码", "text"),
            ColumnDef("material_name", "物料名称", "text"),
            ColumnDef("required_qty", "需求数量", "float"),
            ColumnDef("issued_qty", "已发数量", "float"),
            ColumnDef("unit", "单位", "text"),
        ),
    ),

    "sim_work_order_processes": TableDef(
        table="sim_work_order_processes",
        sheet="生产计划-工单工序",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("work_order_id", "工单ID", "int"),
            ColumnDef("process_no", "工序号", "int"),
            ColumnDef("process_name", "工序名称", "text"),
            ColumnDef("work_center", "工作中心", "text"),
            ColumnDef("planned_hours", "计划工时", "float"),
            ColumnDef("actual_hours", "实际工时", "float"),
            ColumnDef("status", "状态", "text"),
        ),
    ),

    # ----------------------------------------------------------
    # 工作中心
    # ----------------------------------------------------------
    "sim_work_centers": TableDef(
        table="sim_work_centers",
        sheet="生产计划-工作中心",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("center_code", "中心编码", "text"),
            ColumnDef("center_name", "中心名称", "text"),
            ColumnDef("capacity", "产能", "float"),
            ColumnDef("efficiency", "效率", "float"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 工序定义
    # ----------------------------------------------------------
    "sim_processes": TableDef(
        table="sim_processes",
        sheet="生产计划-工序定义",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("process_code", "工序编码", "text"),
            ColumnDef("process_name", "工序名称", "text"),
            ColumnDef("standard_hours", "标准工时", "float"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 看板数据
    # ----------------------------------------------------------
    "sim_dashboard_stats": TableDef(
        table="sim_dashboard_stats",
        sheet="生产计划-看板统计",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("total_plans", "计划总数", "int"),
            ColumnDef("in_progress", "进行中", "int"),
            ColumnDef("completed", "已完成", "int"),
            ColumnDef("delayed", "延误", "int"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    "sim_dashboard_detail": TableDef(
        table="sim_dashboard_detail",
        sheet="生产计划-看板明细",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("plan_no_suffix", "计划编号后缀", "text"),
            ColumnDef("product_code", "产品编码", "text"),
            ColumnDef("product_name", "产品名称", "text"),
            ColumnDef("plan_qty", "计划数量", "int"),
            ColumnDef("actual_qty", "实际数量", "int"),
            ColumnDef("rate", "完成率", "int"),
            ColumnDef("start_offset", "开始日期偏移", "int"),
            ColumnDef("end_offset", "结束日期偏移", "int"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    "sim_dashboard_monitor": TableDef(
        table="sim_dashboard_monitor",
        sheet="生产计划-看板监控",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("product_code", "产品编码", "text"),
            ColumnDef("product_name", "产品名称", "text"),
            ColumnDef("plan_demand", "计划需求量", "int"),
            ColumnDef("actual_demand", "实际需求量", "text"),
            ColumnDef("unit", "单位", "text"),
            ColumnDef("demand_increased", "需求是否增加", "text"),
            ColumnDef("line_status", "生产线状态", "text"),
            ColumnDef("material_status", "原材料状态", "text"),
            ColumnDef("emergency_plan", "应急方案", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    "sim_dashboard_line_status": TableDef(
        table="sim_dashboard_line_status",
        sheet="生产计划-生产线状态",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("item", "指标项", "text"),
            ColumnDef("plan_value", "原计划数值", "text"),
            ColumnDef("actual_value", "现实突发数值", "text"),
            ColumnDef("remark", "备注", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    "sim_dashboard_material_status": TableDef(
        table="sim_dashboard_material_status",
        sheet="生产计划-原材料状态",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("item", "指标项", "text"),
            ColumnDef("plan_value", "原计划数值", "text"),
            ColumnDef("actual_value", "现实突发数值", "text"),
            ColumnDef("remark", "备注", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    "sim_dashboard_decision": TableDef(
        table="sim_dashboard_decision",
        sheet="生产计划-决策数据",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("strategy", "策略选项", "text"),
            ColumnDef("cost", "成本", "text"),
            ColumnDef("result", "时效后果", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    "sim_dashboard_material": TableDef(
        table="sim_dashboard_material",
        sheet="生产计划-物资参数",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("material_id", "物料编号", "text"),
            ColumnDef("name", "物料名称", "text"),
            ColumnDef("unit", "单位", "text"),
            ColumnDef("daily_consume", "日均消耗量", "int"),
            ColumnDef("safety_stock", "安全库存", "int"),
            ColumnDef("warehouse_capacity", "仓库最大容量", "int"),
            ColumnDef("line_capacity", "生产线容量", "int"),
            ColumnDef("lead_time", "采购提前期", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    "sim_dashboard_trend": TableDef(
        table="sim_dashboard_trend",
        sheet="生产计划-趋势数据",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("day_offset", "日期偏移", "int"),
            ColumnDef("plan_qty", "计划产量", "int"),
            ColumnDef("actual_qty", "实际产量", "int"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ============================================================
    # 仓储管理模块（7张表）
    # ============================================================

    # ----------------------------------------------------------
    # 产品目录
    # ----------------------------------------------------------
    "sim_warehouse_products": TableDef(
        table="sim_warehouse_products",
        sheet="仓储管理-产品目录",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("product_code", "产品编码", "text", required=True),
            ColumnDef("product_name", "产品名称", "text", required=True),
            ColumnDef("brand", "品牌", "text"),
            ColumnDef("model", "型号规格", "text"),
            ColumnDef("unit", "单位", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 仓库列表
    # ----------------------------------------------------------
    "sim_warehouses": TableDef(
        table="sim_warehouses",
        sheet="仓储管理-仓库列表",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("warehouse_name", "仓库名称", "text", required=True),
            ColumnDef("warehouse_type", "类型", "text"),
            ColumnDef("region", "区域", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 入库单
    # ----------------------------------------------------------
    "sim_warehouse_inbound": TableDef(
        table="sim_warehouse_inbound",
        sheet="仓储管理-入库单",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("inbound_no", "入库单号", "text", required=True),
            ColumnDef("inbound_type", "入库类型", "text"),
            ColumnDef("warehouse", "入库仓库", "text"),
            ColumnDef("supplier", "供应商", "text"),
            ColumnDef("po_no", "关联采购单", "text"),
            ColumnDef("inbound_date", "入库日期", "text"),
            ColumnDef("operator", "操作员", "text"),
            ColumnDef("department", "部门", "text"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("items", "入库明细", "text"),
            ColumnDef("total_qty", "总数量", "float"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 库存数据
    # ----------------------------------------------------------
    "sim_warehouse_stock": TableDef(
        table="sim_warehouse_stock",
        sheet="仓储管理-库存数据",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("warehouse", "仓库", "text"),
            ColumnDef("product_code", "产品编码", "text"),
            ColumnDef("product_name", "产品名称", "text"),
            ColumnDef("brand", "品牌", "text"),
            ColumnDef("model", "规格", "text"),
            ColumnDef("unit", "单位", "text"),
            ColumnDef("batch", "批次", "text"),
            ColumnDef("quantity", "库存数量", "float"),
            ColumnDef("position", "库位", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 调拨单
    # ----------------------------------------------------------
    "sim_warehouse_transfer": TableDef(
        table="sim_warehouse_transfer",
        sheet="仓储管理-调拨单",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("transfer_no", "调拨单号", "text", required=True),
            ColumnDef("transfer_type", "类型", "text"),
            ColumnDef("apply_date", "申请日期", "text"),
            ColumnDef("expect_date", "期望日期", "text"),
            ColumnDef("applicant", "申请人", "text"),
            ColumnDef("department", "部门", "text"),
            ColumnDef("from_warehouse", "调出仓库", "text"),
            ColumnDef("to_warehouse", "调入仓库", "text"),
            ColumnDef("items", "调拨明细", "text"),
            ColumnDef("total_qty", "总数量", "float"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 出库单
    # ----------------------------------------------------------
    "sim_warehouse_outbound": TableDef(
        table="sim_warehouse_outbound",
        sheet="仓储管理-出库单",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("outbound_no", "出库单号", "text", required=True),
            ColumnDef("outbound_type", "出库类型", "text"),
            ColumnDef("warehouse", "出库仓库", "text"),
            ColumnDef("province", "省", "text"),
            ColumnDef("city", "市", "text"),
            ColumnDef("district", "区", "text"),
            ColumnDef("address", "详细地址", "text"),
            ColumnDef("outbound_time", "出库时间", "text"),
            ColumnDef("operator", "操作员", "text"),
            ColumnDef("department", "部门", "text"),
            ColumnDef("items", "出库明细", "text"),
            ColumnDef("total_qty", "总数量", "float"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 省市区
    # ----------------------------------------------------------
    "sim_regions": TableDef(
        table="sim_regions",
        sheet="仓储管理-省市区",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("province", "省", "text"),
            ColumnDef("city", "市", "text"),
            ColumnDef("district", "区", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ============================================================
    # 配送管理模块（3张表）
    # ============================================================

    # ----------------------------------------------------------
    # 配送订单
    # ----------------------------------------------------------
    "sim_delivery_orders": TableDef(
        table="sim_delivery_orders",
        sheet="配送管理-配送订单",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("order_no", "订单号", "text", required=True),
            ColumnDef("order_type", "类型", "text"),
            ColumnDef("channel", "渠道", "text"),
            ColumnDef("customer", "客户", "text"),
            ColumnDef("address", "地址", "text"),
            ColumnDef("order_time", "下单时间", "text"),
            ColumnDef("delivery_time", "期望送达", "text"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("warehouse", "仓库", "text"),
            ColumnDef("items", "订单明细", "text"),
            ColumnDef("audit_items", "审核项目", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 拣货任务
    # ----------------------------------------------------------
    "sim_picking_tasks": TableDef(
        table="sim_picking_tasks",
        sheet="配送管理-拣货任务",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("task_no", "任务号", "text", required=True),
            ColumnDef("order_no", "关联订单号", "text"),
            ColumnDef("warehouse", "仓库", "text"),
            ColumnDef("picker", "拣货员", "text"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("items", "拣货明细", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 配送调度
    # ----------------------------------------------------------
    "sim_dispatch_orders": TableDef(
        table="sim_dispatch_orders",
        sheet="配送管理-配送调度",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("dispatch_no", "配送单号", "text", required=True),
            ColumnDef("cargo", "货物名称", "text"),
            ColumnDef("customer", "客户", "text"),
            ColumnDef("address", "地址", "text"),
            ColumnDef("dispatch_time", "配送时间", "text"),
            ColumnDef("status", "状态", "text"),
            ColumnDef("anomaly_reason", "异常原因", "text"),
            ColumnDef("loading_done", "装车完成", "int"),
            ColumnDef("delivering_done", "配送完成", "int"),
            ColumnDef("signed_done", "签收完成", "int"),
            ColumnDef("loading_photo", "装车照片", "text"),
            ColumnDef("sign_photo", "签收照片", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ============================================================
    # 辅助表（2张表）
    # ============================================================

    # ----------------------------------------------------------
    # 出入库类型
    # ----------------------------------------------------------
    "sim_inbound_outbound_types": TableDef(
        table="sim_inbound_outbound_types",
        sheet="系统-出入库类型",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("type_code", "类型编码", "text"),
            ColumnDef("type_name", "类型名称", "text"),
            ColumnDef("direction", "方向", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),

    # ----------------------------------------------------------
    # 部门
    # ----------------------------------------------------------
    "sim_departments": TableDef(
        table="sim_departments",
        sheet="系统-部门",
        columns=(
            ColumnDef("id", "ID", "int", required=True, unique=True, hidden=True),
            ColumnDef("dept_code", "部门编码", "text"),
            ColumnDef("dept_name", "部门名称", "text"),
            ColumnDef("created_at", "创建时间", "datetime", hidden=True),
        ),
    ),
}


# ============================================================
# 辅助函数
# ============================================================

def get_table_def(table_name: str) -> Optional[TableDef]:
    """获取表定义"""
    return TABLE_DEFS.get(table_name)


def get_sheet_to_table_map() -> Dict[str, str]:
    """中文 Sheet 名 -> 表名映射"""
    return {td.sheet: td.table for td in TABLE_DEFS.values()}


def get_table_to_sheet_map() -> Dict[str, str]:
    """表名 -> 中文 Sheet 名映射"""
    return {td.table: td.sheet for td in TABLE_DEFS.values()}


def get_column_labels(table_name: str) -> List[str]:
    """获取表的中文列名列表"""
    td = TABLE_DEFS.get(table_name)
    if not td:
        return []
    return [col.label for col in td.columns]


def get_column_keys(table_name: str) -> List[str]:
    """获取表的英文字段名列表"""
    td = TABLE_DEFS.get(table_name)
    if not td:
        return []
    return [col.key for col in td.columns]


def get_visible_columns(table_name: str) -> List[ColumnDef]:
    """获取表的可见列（非隐藏）"""
    td = TABLE_DEFS.get(table_name)
    if not td:
        return []
    return [col for col in td.columns if not col.hidden]


def get_label_to_key_map(table_name: str) -> Dict[str, str]:
    """中文列名 -> 英文字段名映射"""
    td = TABLE_DEFS.get(table_name)
    if not td:
        return {}
    return {col.label: col.key for col in td.columns}


def get_key_to_label_map(table_name: str) -> Dict[str, str]:
    """英文字段名 -> 中文列名映射"""
    td = TABLE_DEFS.get(table_name)
    if not td:
        return {}
    return {col.key: col.label for col in td.columns}


def get_required_columns(table_name: str) -> List[str]:
    """获取必填字段列表"""
    td = TABLE_DEFS.get(table_name)
    if not td:
        return []
    return [col.key for col in td.columns if col.required]


def get_unique_columns(table_name: str) -> List[str]:
    """获取唯一字段列表"""
    td = TABLE_DEFS.get(table_name)
    if not td:
        return []
    return [col.key for col in td.columns if col.unique]


def get_fk_columns(table_name: str) -> List[tuple]:
    """获取外键字段列表，返回 [(column_key, parent_table, parent_column), ...]"""
    td = TABLE_DEFS.get(table_name)
    if not td:
        return []
    result = []
    for col in td.columns:
        if col.fk:
            result.append((col.key, col.fk.table, col.fk.column))
    return result


def get_delete_order() -> List[str]:
    """获取删除顺序（插入顺序的逆序）"""
    return list(reversed(EXPORT_TABLES))
