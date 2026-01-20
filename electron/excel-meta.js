/**
 * Excel 导入导出元数据定义 (从 Python 迁移)
 *
 * 定义 63 张业务表的字段映射、中文列名、校验规则等。
 */

// 表导出顺序（按外键依赖：父表在前，子表在后）
const EXPORT_TABLES = [
  // 一、核心业务表（14张）
  'products', 'suppliers', 'customers', 'warehouses',
  'materials', 'product_forecasts', 'transport_modes',
  'sales_orders', 'purchase_orders',
  'sales_order_items', 'purchase_order_items',
  'inventory', 'deliveries', 'expenses',

  // 二、供应商管理模块（16张）
  'sim_supplier_audit', 'sim_supplier_audit_items', 'sim_supplier_avl',
  'sim_rfi', 'sim_supplier_rating', 'sim_purchase_orders', 'sim_purchase_order_items',
  'sim_contracts', 'sim_order_tracking', 'sim_order_tracking_events',
  'sim_three_way_match', 'sim_supplier_performance',
  'sim_supplier_quota_tasks', 'sim_supplier_quota_profiles',
  'sim_liability_orders', 'sim_claims',

  // 三、生产计划模块（21张）
  'sim_plan_products', 'sim_plan_forecast', 'sim_plan_distribution', 'sim_plan_demand',
  'sim_plan_bom', 'sim_plan_inventory', 'sim_production_plan', 'sim_material_groups',
  'sim_work_orders', 'sim_work_order_materials', 'sim_work_order_processes',
  'sim_work_centers', 'sim_processes',
  'sim_dashboard_stats', 'sim_dashboard_detail', 'sim_dashboard_monitor',
  'sim_dashboard_line_status', 'sim_dashboard_material_status',
  'sim_dashboard_decision', 'sim_dashboard_material', 'sim_dashboard_trend',

  // 四、仓储管理模块（7张）
  'sim_warehouse_products', 'sim_warehouses', 'sim_warehouse_inbound',
  'sim_warehouse_stock', 'sim_warehouse_transfer', 'sim_warehouse_outbound', 'sim_regions',

  // 五、配送管理模块（3张）
  'sim_delivery_orders', 'sim_picking_tasks', 'sim_dispatch_orders',

  // 六、辅助表（2张）
  'sim_inbound_outbound_types', 'sim_departments'
]

// 表定义：table -> { sheet, columns: [{ key, label, type, required, hidden }] }
const TABLE_DEFS = {
  // ============ 核心业务表 ============
  products: {
    sheet: '数据中心-产品数据',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'code', label: '产品编号', type: 'text', required: true },
      { key: 'name', label: '产品名称', type: 'text', required: true },
      { key: 'category_l1', label: '一级分类', type: 'text', required: true },
      { key: 'category_l2', label: '二级分类', type: 'text' },
      { key: 'category_l3', label: '三级分类', type: 'text' },
      { key: 'unit', label: '单位', type: 'text' },
      { key: 'price', label: '售价', type: 'float', required: true },
      { key: 'cost', label: '成本', type: 'float' },
      { key: 'shelf_life_days', label: '保质期(天)', type: 'int' },
      { key: 'storage_temp', label: '存储温度', type: 'text' },
      { key: 'origin', label: '产地', type: 'text' },
      { key: 'description', label: '描述', type: 'text' },
      { key: 'image_url', label: '图片URL', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true },
      { key: 'updated_at', label: '更新时间', type: 'datetime', hidden: true }
    ]
  },

  suppliers: {
    sheet: '数据中心-供应商数据',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'code', label: '供应商编号', type: 'text', required: true },
      { key: 'name', label: '供应商名称', type: 'text', required: true },
      { key: 'category', label: '类别', type: 'text' },
      { key: 'legal_rep', label: '法人代表', type: 'text' },
      { key: 'registered_capital', label: '注册资本', type: 'text' },
      { key: 'established_date', label: '成立日期', type: 'text' },
      { key: 'address', label: '地址', type: 'text' },
      { key: 'region', label: '地区', type: 'text' },
      { key: 'contact_phone', label: '联系电话', type: 'text' },
      { key: 'main_products', label: '主营产品', type: 'text' },
      { key: 'rating', label: '评级', type: 'text' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'q_score', label: '质量分', type: 'int' },
      { key: 'c_score', label: '成本分', type: 'int' },
      { key: 'd_score', label: '交付分', type: 'int' },
      { key: 's_score', label: '服务分', type: 'int' },
      { key: 'certifications', label: '资质认证', type: 'text' },
      { key: 'risk_notes', label: '风险备注', type: 'text' },
      { key: 'trap_type', label: '陷阱类型', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true },
      { key: 'updated_at', label: '更新时间', type: 'datetime', hidden: true }
    ]
  },

  customers: {
    sheet: '数据中心-客户数据',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'code', label: '客户编号', type: 'text', required: true },
      { key: 'name', label: '客户名称', type: 'text', required: true },
      { key: 'type', label: '客户类型', type: 'text' },
      { key: 'address', label: '地址', type: 'text' },
      { key: 'region', label: '地区', type: 'text' },
      { key: 'longitude', label: '经度', type: 'float' },
      { key: 'latitude', label: '纬度', type: 'float' },
      { key: 'time_window', label: '时间窗口', type: 'text' },
      { key: 'daily_orders', label: '日订单量', type: 'int' },
      { key: 'special_requirements', label: '特殊要求', type: 'text' },
      { key: 'contact_phone', label: '联系电话', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  warehouses: {
    sheet: '数据中心-仓库数据',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'code', label: '仓库编号', type: 'text', required: true },
      { key: 'name', label: '仓库名称', type: 'text', required: true },
      { key: 'type', label: '仓库类型', type: 'text' },
      { key: 'address', label: '地址', type: 'text' },
      { key: 'region', label: '地区', type: 'text' },
      { key: 'longitude', label: '经度', type: 'float' },
      { key: 'latitude', label: '纬度', type: 'float' },
      { key: 'capacity', label: '容量', type: 'int' },
      { key: 'is_cold_storage', label: '是否冷库', type: 'int' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  materials: {
    sheet: '数据中心-物料BOM',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'code', label: '物料编号', type: 'text', required: true },
      { key: 'name', label: '物料名称', type: 'text', required: true },
      { key: 'spec', label: '规格', type: 'text' },
      { key: 'unit', label: '单位', type: 'text' },
      { key: 'unit_price', label: '单价', type: 'float' },
      { key: 'daily_consumption', label: '日消耗量', type: 'int' },
      { key: 'safety_stock', label: '安全库存', type: 'int' },
      { key: 'max_capacity', label: '最大容量', type: 'int' },
      { key: 'production_capacity', label: '生产能力', type: 'int' },
      { key: 'lead_time_days', label: '提前期(天)', type: 'int' },
      { key: 'current_stock', label: '当前库存', type: 'int' }
    ]
  },

  product_forecasts: {
    sheet: '数据中心-产品预测',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'product_code', label: '产品编号', type: 'text', required: true },
      { key: 'product_name', label: '产品名称', type: 'text', required: true },
      { key: 'unit', label: '单位', type: 'text' },
      { key: 'period_1', label: '期间1', type: 'int' },
      { key: 'period_2', label: '期间2', type: 'int' },
      { key: 'period_3', label: '期间3', type: 'int' },
      { key: 'period_4', label: '期间4', type: 'int' },
      { key: 'period_5', label: '期间5', type: 'int' }
    ]
  },

  transport_modes: {
    sheet: '数据中心-运输方式',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'name', label: '运输方式', type: 'text', required: true },
      { key: 'unit_price', label: '单价', type: 'float' },
      { key: 'avg_speed', label: '平均速度', type: 'float' },
      { key: 'damage_rate', label: '损耗率', type: 'float' },
      { key: 'frequency', label: '频次', type: 'text' },
      { key: 'advantages', label: '优势', type: 'text' },
      { key: 'description', label: '描述', type: 'text' }
    ]
  },

  sales_orders: {
    sheet: '数据中心-销售订单',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'order_no', label: '订单编号', type: 'text', required: true },
      { key: 'customer_id', label: '客户ID', type: 'int' },
      { key: 'order_date', label: '订单日期', type: 'date', required: true },
      { key: 'delivery_date', label: '交货日期', type: 'date' },
      { key: 'actual_delivery_date', label: '实际交货日期', type: 'date' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'customer_type', label: '客户类型', type: 'text' },
      { key: 'total_amount', label: '总金额', type: 'float' },
      { key: 'freight_cost', label: '运费', type: 'float' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  purchase_orders: {
    sheet: '数据中心-采购订单',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'order_no', label: '订单编号', type: 'text', required: true },
      { key: 'supplier_id', label: '供应商ID', type: 'int' },
      { key: 'order_date', label: '订单日期', type: 'date', required: true },
      { key: 'arrival_date', label: '到货日期', type: 'date' },
      { key: 'total_amount', label: '总金额', type: 'float' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sales_order_items: {
    sheet: '数据中心-销售订单明细',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'order_id', label: '订单ID', type: 'int', required: true },
      { key: 'product_id', label: '产品ID', type: 'int', required: true },
      { key: 'quantity', label: '数量', type: 'int', required: true },
      { key: 'unit_price', label: '单价', type: 'float', required: true },
      { key: 'amount', label: '金额', type: 'float', required: true }
    ]
  },

  purchase_order_items: {
    sheet: '数据中心-采购订单明细',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'order_id', label: '订单ID', type: 'int', required: true },
      { key: 'product_id', label: '产品ID', type: 'int', required: true },
      { key: 'quantity', label: '数量', type: 'int', required: true },
      { key: 'unit_price', label: '单价', type: 'float', required: true },
      { key: 'qualified_qty', label: '合格数量', type: 'int' },
      { key: 'unqualified_qty', label: '不合格数量', type: 'int' },
      { key: 'inspection_result', label: '检验结果', type: 'text' },
      { key: 'unqualified_reason', label: '不合格原因', type: 'text' }
    ]
  },

  inventory: {
    sheet: '数据中心-库存台账',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'product_id', label: '产品ID', type: 'int', required: true },
      { key: 'warehouse_id', label: '仓库ID', type: 'int' },
      { key: 'period_start', label: '期间开始', type: 'date' },
      { key: 'period_end', label: '期间结束', type: 'date' },
      { key: 'opening_stock', label: '期初库存', type: 'int' },
      { key: 'period_in', label: '本期入库', type: 'int' },
      { key: 'period_out', label: '本期出库', type: 'int' },
      { key: 'damage_qty', label: '损耗数量', type: 'int' },
      { key: 'closing_stock', label: '期末库存', type: 'int' },
      { key: 'safety_stock', label: '安全库存', type: 'int' },
      { key: 'unit_price', label: '单价', type: 'float' }
    ]
  },

  deliveries: {
    sheet: '数据中心-配送记录',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'order_id', label: '订单ID', type: 'int' },
      { key: 'from_warehouse', label: '发货仓库', type: 'text' },
      { key: 'to_address', label: '收货地址', type: 'text' },
      { key: 'to_customer_id', label: '客户ID', type: 'int' },
      { key: 'vehicle_type', label: '车辆类型', type: 'text' },
      { key: 'driver_name', label: '司机姓名', type: 'text' },
      { key: 'departure_time', label: '发车时间', type: 'datetime' },
      { key: 'promised_time', label: '承诺到达时间', type: 'datetime' },
      { key: 'actual_arrival_time', label: '实际到达时间', type: 'datetime' },
      { key: 'freight_cost', label: '运费', type: 'float' },
      { key: 'route_distance', label: '配送距离', type: 'float' },
      { key: 'status', label: '状态', type: 'text' }
    ]
  },

  expenses: {
    sheet: '数据中心-费用明细',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'expense_no', label: '费用编号', type: 'text', required: true },
      { key: 'expense_type', label: '费用类型', type: 'text', required: true },
      { key: 'expense_category', label: '费用分类', type: 'text', required: true },
      { key: 'amount', label: '金额', type: 'float', required: true },
      { key: 'expense_date', label: '费用日期', type: 'date', required: true },
      { key: 'description', label: '描述', type: 'text' },
      { key: 'department', label: '部门', type: 'text' },
      { key: 'approval_status', label: '审批状态', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  // ============ 供应商管理模块 ============
  sim_supplier_audit: {
    sheet: '供应商管理-准入审核',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'apply_no', label: '申请编号', type: 'text' },
      { key: 'name', label: '供应商名称', type: 'text', required: true },
      { key: 'location', label: '注册地', type: 'text' },
      { key: 'owner', label: '法定代表人', type: 'text' },
      { key: 'apply_date', label: '申请日期', type: 'text' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'trap_type', label: '陷阱类型', type: 'text' },
      { key: 'trap_reason', label: '陷阱原因', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_supplier_audit_items: {
    sheet: '供应商管理-审核项目',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'audit_id', label: '审核ID', type: 'int' },
      { key: 'item_index', label: '序号', type: 'int' },
      { key: 'item_name', label: '材料名称', type: 'text' },
      { key: 'item_type', label: '类型', type: 'text' },
      { key: 'file_name', label: '文件名', type: 'text' },
      { key: 'audit_state', label: '审核状态', type: 'text' }
    ]
  },

  sim_supplier_avl: {
    sheet: '供应商管理-AVL名录',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'vendor_code', label: '供应商编码', type: 'text', required: true },
      { key: 'name', label: '供应商名称', type: 'text', required: true },
      { key: 'category', label: '类别', type: 'text' },
      { key: 'location', label: '注册地', type: 'text' },
      { key: 'rating', label: '评级', type: 'text' },
      { key: 'status', label: 'AVL状态', type: 'text' },
      { key: 'note', label: '备注', type: 'text' },
      { key: 'detail_rep', label: '法定代表人', type: 'text' },
      { key: 'detail_cap', label: '注册资本', type: 'text' },
      { key: 'detail_date', label: '成立日期', type: 'text' },
      { key: 'detail_addr', label: '企业地址', type: 'text' },
      { key: 'detail_prod', label: '主营产品', type: 'text' },
      { key: 'detail_tel', label: '联系电话', type: 'text' },
      { key: 'detail_certs', label: '资质证书', type: 'text' },
      { key: 'detail_scores', label: '绩效分数', type: 'text' },
      { key: 'is_task_group', label: '是否任务组', type: 'int' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_rfi: {
    sheet: '供应商管理-RFI邀请',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'rfi_no', label: 'RFI编号', type: 'text', required: true },
      { key: 'title', label: '标题', type: 'text' },
      { key: 'receiver', label: '接收方', type: 'text' },
      { key: 'create_date', label: '创建日期', type: 'text' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'template_type', label: '模板类型', type: 'text' },
      { key: 'capacity', label: '预计日供量', type: 'text' },
      { key: 'facilities', label: '设施要求', type: 'text' },
      { key: 'certs', label: '认证要求', type: 'text' },
      { key: 'client', label: '标杆客户', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_supplier_rating: {
    sheet: '供应商管理-供应商评分',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'name', label: '供应商名称', type: 'text', required: true },
      { key: 'q_score', label: '质量分Q', type: 'float' },
      { key: 'c_score', label: '成本分C', type: 'float' },
      { key: 'd_score', label: '交付分D', type: 'float' },
      { key: 's_score', label: '服务分S', type: 'float' },
      { key: 'total', label: '总分', type: 'float' },
      { key: 'grade', label: '评级', type: 'text' },
      { key: 'is_editable', label: '是否可编辑', type: 'int' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_purchase_orders: {
    sheet: '供应商管理-采购订单',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'order_no', label: '订单编号', type: 'text', required: true },
      { key: 'supplier_id', label: '供应商ID', type: 'int' },
      { key: 'supplier_name', label: '供应商名称', type: 'text' },
      { key: 'order_date', label: '订单日期', type: 'text' },
      { key: 'delivery_date', label: '交货日期', type: 'text' },
      { key: 'total_amount', label: '总金额', type: 'float' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'payment_term', label: '付款条款', type: 'text' },
      { key: 'delivery_term', label: '交付条款', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_purchase_order_items: {
    sheet: '供应商管理-采购订单明细',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'order_id', label: '订单ID', type: 'int' },
      { key: 'item_name', label: '物料名称', type: 'text' },
      { key: 'spec', label: '规格', type: 'text' },
      { key: 'qty', label: '数量', type: 'float' },
      { key: 'unit', label: '单位', type: 'text' },
      { key: 'price', label: '单价', type: 'float' },
      { key: 'total', label: '小计', type: 'float' }
    ]
  },

  sim_contracts: {
    sheet: '供应商管理-电子合同',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'contract_no', label: '合同编号', type: 'text', required: true },
      { key: 'name', label: '合同名称', type: 'text' },
      { key: 'po_no', label: '关联订单号', type: 'text' },
      { key: 'supplier', label: '供应商', type: 'text' },
      { key: 'create_time', label: '发起时间', type: 'text' },
      { key: 'archive_date', label: '归档时间', type: 'text' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'items', label: '合同明细', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_order_tracking: {
    sheet: '供应商管理-订单跟踪',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'supplier_name', label: '供应商名称', type: 'text' },
      { key: 'order_no', label: '订单编号', type: 'text' },
      { key: 'days_left', label: '距离交货天数', type: 'int' },
      { key: 'risk_type', label: '风险类型', type: 'text' },
      { key: 'correct_strategy', label: '正确策略', type: 'text' },
      { key: 'strategy_a_desc', label: '策略A描述', type: 'text' },
      { key: 'strategy_b_desc', label: '策略B描述', type: 'text' },
      { key: 'keywords', label: '得体关键词', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_order_tracking_events: {
    sheet: '供应商管理-跟踪事件',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'tracking_id', label: '跟踪ID', type: 'int' },
      { key: 'event_time', label: '事件时间', type: 'text' },
      { key: 'event_type', label: '事件类型', type: 'text' },
      { key: 'event_icon', label: '图标', type: 'text' },
      { key: 'event_source', label: '来源', type: 'text' },
      { key: 'content', label: '内容', type: 'text' },
      { key: 'sort_order', label: '排序', type: 'int' }
    ]
  },

  sim_three_way_match: {
    sheet: '供应商管理-三单匹配',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'pay_id', label: '申请单号', type: 'text' },
      { key: 'order_id', label: '关联订单号', type: 'text' },
      { key: 'supplier', label: '供应商名称', type: 'text' },
      { key: 'item', label: '物料摘要', type: 'text' },
      { key: 'spec', label: '规格型号', type: 'text' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'po_vendor', label: 'PO供应商', type: 'text' },
      { key: 'po_price', label: 'PO单价', type: 'float' },
      { key: 'po_qty', label: 'PO数量', type: 'float' },
      { key: 'po_total', label: 'PO总额', type: 'float' },
      { key: 'dn_vendor', label: 'DN供应商', type: 'text' },
      { key: 'dn_qty', label: 'DN实收数量', type: 'float' },
      { key: 'remark', label: 'DN异常备注', type: 'text' },
      { key: 'inv_vendor', label: '发票供应商', type: 'text' },
      { key: 'inv_price', label: '发票单价', type: 'float' },
      { key: 'inv_qty', label: '发票数量', type: 'float' },
      { key: 'inv_total', label: '发票总额', type: 'float' },
      { key: 'has_trap', label: '是否有陷阱', type: 'int' },
      { key: 'trap_type', label: '陷阱类型', type: 'text' },
      { key: 'correct_action', label: '正确操作', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_supplier_performance: {
    sheet: '供应商管理-绩效看板',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'supplier_code', label: '供应商编码', type: 'text' },
      { key: 'supplier_name', label: '供应商名称', type: 'text' },
      { key: 'quarter', label: '季度', type: 'text' },
      { key: 'delivery_log', label: '交付记录', type: 'text' },
      { key: 'delivery_on_time', label: '准时单数', type: 'int' },
      { key: 'delivery_delayed', label: '延误单数', type: 'int' },
      { key: 'qc_report', label: '质检记录', type: 'text' },
      { key: 'qc_passed', label: '合格批次', type: 'int' },
      { key: 'qc_failed', label: '不合格批次', type: 'int' },
      { key: 'price_events', label: '采购与服务事件', type: 'text' },
      { key: 'monthly_scores', label: '月度评分', type: 'text' },
      { key: 'std_delivery_rate', label: '标准准时率', type: 'int' },
      { key: 'std_quality_rate', label: '标准合格率', type: 'int' },
      { key: 'std_c_score', label: '标准成本分', type: 'int' },
      { key: 'std_s_score', label: '标准服务分', type: 'int' },
      { key: 'std_trends', label: '标准月度趋势', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_supplier_quota_tasks: {
    sheet: '供应商管理-配额任务',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'code', label: '品类编码', type: 'text' },
      { key: 'name', label: '物料名称', type: 'text' },
      { key: 'supplier_count', label: '供应商数量', type: 'int' },
      { key: 'fluctuation', label: '绩效波动', type: 'text' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_supplier_quota_profiles: {
    sheet: '供应商管理-配额画像',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'task_id', label: '任务ID', type: 'int' },
      { key: 'supplier_name', label: '供应商名称', type: 'text' },
      { key: 'grade', label: '评级', type: 'text' },
      { key: 'score', label: '综合分', type: 'float' },
      { key: 'color', label: '显示颜色', type: 'text' },
      { key: 'description', label: '描述', type: 'text' },
      { key: 'suggestion', label: '建议', type: 'text' },
      { key: 'q1_quota', label: 'Q1配额', type: 'int' },
      { key: 'q2_quota', label: 'Q2配额', type: 'int' },
      { key: 'radar_data', label: '雷达图数据', type: 'text' },
      { key: 'improve_focus', label: '改进重点', type: 'text' }
    ]
  },

  sim_liability_orders: {
    sheet: '供应商管理-履约异常',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'order_id', label: '订单编号', type: 'text' },
      { key: 'supplier', label: '供应商', type: 'text' },
      { key: 'origin', label: '发货地', type: 'text' },
      { key: 'dest', label: '收货地', type: 'text' },
      { key: 'item', label: '物料名称', type: 'text' },
      { key: 'ship_time', label: '发货时间', type: 'text' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'progress', label: '运输进度', type: 'int' },
      { key: 'path_type', label: '路径类型', type: 'text' },
      { key: 'temp', label: '实时温度', type: 'text' },
      { key: 'track', label: '轨迹记录', type: 'text' },
      { key: 'correct_risk_type', label: '正确风险类型', type: 'text' },
      { key: 'correct_resp', label: '正确责任归属', type: 'text' },
      { key: 'completed', label: '是否已处理', type: 'int' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_claims: {
    sheet: '供应商管理-商业索赔',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'order_id', label: '关联订单号', type: 'text' },
      { key: 'supplier', label: '供应商', type: 'text' },
      { key: 'item', label: '物料名称', type: 'text' },
      { key: 'delivery_date', label: '交付日期', type: 'text' },
      { key: 'amount', label: '金额', type: 'text' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'status_desc', label: '状态描述', type: 'text' },
      { key: 'reason', label: '违约原因', type: 'text' },
      { key: 'keywords', label: '必填关键词', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  // ============ 生产计划模块 ============
  sim_plan_products: {
    sheet: '生产计划-产品选项',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'product_code', label: '产品编码', type: 'text', required: true },
      { key: 'product_name', label: '产品名称', type: 'text', required: true },
      { key: 'category', label: '类别', type: 'text' },
      { key: 'unit', label: '单位', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_plan_forecast: {
    sheet: '生产计划-需求预测',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'product_code', label: '产品编码', type: 'text' },
      { key: 'product_name', label: '产品名称', type: 'text' },
      { key: 'unit', label: '单位', type: 'text' },
      { key: 't1', label: 'T1时段', type: 'float' },
      { key: 't2', label: 'T2时段', type: 'float' },
      { key: 't3', label: 'T3时段', type: 'float' },
      { key: 't4', label: 'T4时段', type: 'float' },
      { key: 't5', label: 'T5时段', type: 'float' },
      { key: 'moving_avg', label: '移动平均', type: 'float' },
      { key: 'exp_smooth', label: '指数平滑', type: 'float' },
      { key: 'trend', label: '趋势预测', type: 'float' },
      { key: 'seasonal', label: '季节性预测', type: 'float' },
      { key: 'ai_predict', label: 'AI预测', type: 'float' },
      { key: 'final_predict', label: '最终预测', type: 'float' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_plan_distribution: {
    sheet: '生产计划-分销数据',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'product_code', label: '产品编码', type: 'text' },
      { key: 'product_name', label: '产品名称', type: 'text' },
      { key: 'destination', label: '目标仓库', type: 'text' },
      { key: 'weight', label: '占比权重', type: 'text' },
      { key: 'stock', label: '库存量', type: 'text' },
      { key: 'transport_time', label: '运输时间', type: 'text' },
      { key: 'cold_chain', label: '是否冷链', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_plan_demand: {
    sheet: '生产计划-时段需求',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'product_code', label: '产品编码', type: 'text' },
      { key: 'product_name', label: '产品名称', type: 'text' },
      { key: 'time_period', label: '时段', type: 'text' },
      { key: 'channel', label: '渠道', type: 'text' },
      { key: 'demand', label: '需求数量', type: 'float' },
      { key: 'unit', label: '单位', type: 'text' },
      { key: 'capacity', label: '日产能', type: 'text' },
      { key: 'speed', label: '小时产能', type: 'text' },
      { key: 'safety_stock', label: '安全库存', type: 'float' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_plan_bom: {
    sheet: '生产计划-物料BOM',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'product_code', label: '产品编码', type: 'text' },
      { key: 'material_code', label: '物料编码', type: 'text' },
      { key: 'material_name', label: '物料名称', type: 'text' },
      { key: 'quantity', label: '用量', type: 'float' },
      { key: 'unit', label: '单位', type: 'text' },
      { key: 'lead_time', label: '提前期天', type: 'int' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_plan_inventory: {
    sheet: '生产计划-库存参数',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'product_code', label: '产品编码', type: 'text' },
      { key: 'current_stock', label: '当前库存', type: 'float' },
      { key: 'safety_stock', label: '安全库存', type: 'float' },
      { key: 'reorder_point', label: '再订货点', type: 'float' },
      { key: 'max_stock', label: '最大库存', type: 'float' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_production_plan: {
    sheet: '生产计划-计划制定',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'plan_no', label: '计划编号', type: 'text', required: true },
      { key: 'product_code', label: '产品编码', type: 'text' },
      { key: 'product_name', label: '产品名称', type: 'text' },
      { key: 'plan_qty', label: '计划数量', type: 'float' },
      { key: 'start_date', label: '开始日期', type: 'text' },
      { key: 'end_date', label: '结束日期', type: 'text' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_material_groups: {
    sheet: '生产计划-物料分组',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'group_name', label: '分组名称', type: 'text' },
      { key: 'materials', label: '物料列表', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_work_orders: {
    sheet: '生产计划-生产工单',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'work_order_no', label: '工单号', type: 'text', required: true },
      { key: 'product_code', label: '产品编码', type: 'text' },
      { key: 'product_name', label: '产品名称', type: 'text' },
      { key: 'plan_qty', label: '计划数量', type: 'float' },
      { key: 'actual_qty', label: '实际数量', type: 'float' },
      { key: 'start_date', label: '开始日期', type: 'text' },
      { key: 'end_date', label: '结束日期', type: 'text' },
      { key: 'work_center', label: '工作中心', type: 'text' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_work_order_materials: {
    sheet: '生产计划-工单物料',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'work_order_id', label: '工单ID', type: 'int' },
      { key: 'material_code', label: '物料编码', type: 'text' },
      { key: 'material_name', label: '物料名称', type: 'text' },
      { key: 'required_qty', label: '需求数量', type: 'float' },
      { key: 'issued_qty', label: '已发数量', type: 'float' },
      { key: 'unit', label: '单位', type: 'text' }
    ]
  },

  sim_work_order_processes: {
    sheet: '生产计划-工单工序',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'work_order_id', label: '工单ID', type: 'int' },
      { key: 'process_no', label: '工序号', type: 'int' },
      { key: 'process_name', label: '工序名称', type: 'text' },
      { key: 'work_center', label: '工作中心', type: 'text' },
      { key: 'planned_hours', label: '计划工时', type: 'float' },
      { key: 'actual_hours', label: '实际工时', type: 'float' },
      { key: 'status', label: '状态', type: 'text' }
    ]
  },

  sim_work_centers: {
    sheet: '生产计划-工作中心',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'center_code', label: '中心编码', type: 'text' },
      { key: 'center_name', label: '中心名称', type: 'text' },
      { key: 'capacity', label: '产能', type: 'float' },
      { key: 'efficiency', label: '效率', type: 'float' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_processes: {
    sheet: '生产计划-工序定义',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'process_code', label: '工序编码', type: 'text' },
      { key: 'process_name', label: '工序名称', type: 'text' },
      { key: 'standard_hours', label: '标准工时', type: 'float' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_dashboard_stats: {
    sheet: '生产计划-看板统计',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'total_plans', label: '计划总数', type: 'int' },
      { key: 'in_progress', label: '进行中', type: 'int' },
      { key: 'completed', label: '已完成', type: 'int' },
      { key: 'delayed', label: '延误', type: 'int' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_dashboard_detail: {
    sheet: '生产计划-看板明细',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'plan_no_suffix', label: '计划编号后缀', type: 'text' },
      { key: 'product_code', label: '产品编码', type: 'text' },
      { key: 'product_name', label: '产品名称', type: 'text' },
      { key: 'plan_qty', label: '计划数量', type: 'int' },
      { key: 'actual_qty', label: '实际数量', type: 'int' },
      { key: 'rate', label: '完成率', type: 'int' },
      { key: 'start_offset', label: '开始日期偏移', type: 'int' },
      { key: 'end_offset', label: '结束日期偏移', type: 'int' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_dashboard_monitor: {
    sheet: '生产计划-看板监控',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'product_code', label: '产品编码', type: 'text' },
      { key: 'product_name', label: '产品名称', type: 'text' },
      { key: 'plan_demand', label: '计划需求量', type: 'int' },
      { key: 'actual_demand', label: '实际需求量', type: 'text' },
      { key: 'unit', label: '单位', type: 'text' },
      { key: 'demand_increased', label: '需求是否增加', type: 'text' },
      { key: 'line_status', label: '生产线状态', type: 'text' },
      { key: 'material_status', label: '原材料状态', type: 'text' },
      { key: 'emergency_plan', label: '应急方案', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_dashboard_line_status: {
    sheet: '生产计划-生产线状态',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'item', label: '指标项', type: 'text' },
      { key: 'plan_value', label: '原计划数值', type: 'text' },
      { key: 'actual_value', label: '现实突发数值', type: 'text' },
      { key: 'remark', label: '备注', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_dashboard_material_status: {
    sheet: '生产计划-原材料状态',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'item', label: '指标项', type: 'text' },
      { key: 'plan_value', label: '原计划数值', type: 'text' },
      { key: 'actual_value', label: '现实突发数值', type: 'text' },
      { key: 'remark', label: '备注', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_dashboard_decision: {
    sheet: '生产计划-决策数据',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'strategy', label: '策略选项', type: 'text' },
      { key: 'cost', label: '成本', type: 'text' },
      { key: 'result', label: '时效后果', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_dashboard_material: {
    sheet: '生产计划-物资参数',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'material_id', label: '物料编号', type: 'text' },
      { key: 'name', label: '物料名称', type: 'text' },
      { key: 'unit', label: '单位', type: 'text' },
      { key: 'daily_consume', label: '日均消耗量', type: 'int' },
      { key: 'safety_stock', label: '安全库存', type: 'int' },
      { key: 'warehouse_capacity', label: '仓库最大容量', type: 'int' },
      { key: 'line_capacity', label: '生产线容量', type: 'int' },
      { key: 'lead_time', label: '采购提前期', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_dashboard_trend: {
    sheet: '生产计划-趋势数据',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'day_offset', label: '日期偏移', type: 'int' },
      { key: 'plan_qty', label: '计划产量', type: 'int' },
      { key: 'actual_qty', label: '实际产量', type: 'int' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  // ============ 仓储管理模块 ============
  sim_warehouse_products: {
    sheet: '仓储管理-产品目录',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'product_code', label: '产品编码', type: 'text', required: true },
      { key: 'product_name', label: '产品名称', type: 'text', required: true },
      { key: 'brand', label: '品牌', type: 'text' },
      { key: 'model', label: '型号规格', type: 'text' },
      { key: 'unit', label: '单位', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_warehouses: {
    sheet: '仓储管理-仓库列表',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'warehouse_name', label: '仓库名称', type: 'text', required: true },
      { key: 'warehouse_type', label: '类型', type: 'text' },
      { key: 'region', label: '区域', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_warehouse_inbound: {
    sheet: '仓储管理-入库单',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'inbound_no', label: '入库单号', type: 'text', required: true },
      { key: 'inbound_type', label: '入库类型', type: 'text' },
      { key: 'warehouse', label: '入库仓库', type: 'text' },
      { key: 'supplier', label: '供应商', type: 'text' },
      { key: 'po_no', label: '关联采购单', type: 'text' },
      { key: 'inbound_date', label: '入库日期', type: 'text' },
      { key: 'operator', label: '操作员', type: 'text' },
      { key: 'department', label: '部门', type: 'text' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'items', label: '入库明细', type: 'text' },
      { key: 'total_qty', label: '总数量', type: 'float' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_warehouse_stock: {
    sheet: '仓储管理-库存数据',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'warehouse', label: '仓库', type: 'text' },
      { key: 'product_code', label: '产品编码', type: 'text' },
      { key: 'product_name', label: '产品名称', type: 'text' },
      { key: 'brand', label: '品牌', type: 'text' },
      { key: 'model', label: '规格', type: 'text' },
      { key: 'unit', label: '单位', type: 'text' },
      { key: 'batch', label: '批次', type: 'text' },
      { key: 'quantity', label: '库存数量', type: 'float' },
      { key: 'position', label: '库位', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_warehouse_transfer: {
    sheet: '仓储管理-调拨单',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'transfer_no', label: '调拨单号', type: 'text', required: true },
      { key: 'transfer_type', label: '类型', type: 'text' },
      { key: 'apply_date', label: '申请日期', type: 'text' },
      { key: 'expect_date', label: '期望日期', type: 'text' },
      { key: 'applicant', label: '申请人', type: 'text' },
      { key: 'department', label: '部门', type: 'text' },
      { key: 'from_warehouse', label: '调出仓库', type: 'text' },
      { key: 'to_warehouse', label: '调入仓库', type: 'text' },
      { key: 'items', label: '调拨明细', type: 'text' },
      { key: 'total_qty', label: '总数量', type: 'float' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_warehouse_outbound: {
    sheet: '仓储管理-出库单',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'outbound_no', label: '出库单号', type: 'text', required: true },
      { key: 'outbound_type', label: '出库类型', type: 'text' },
      { key: 'warehouse', label: '出库仓库', type: 'text' },
      { key: 'province', label: '省', type: 'text' },
      { key: 'city', label: '市', type: 'text' },
      { key: 'district', label: '区', type: 'text' },
      { key: 'address', label: '详细地址', type: 'text' },
      { key: 'outbound_time', label: '出库时间', type: 'text' },
      { key: 'operator', label: '操作员', type: 'text' },
      { key: 'department', label: '部门', type: 'text' },
      { key: 'items', label: '出库明细', type: 'text' },
      { key: 'total_qty', label: '总数量', type: 'float' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_regions: {
    sheet: '仓储管理-省市区',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'province', label: '省', type: 'text' },
      { key: 'city', label: '市', type: 'text' },
      { key: 'district', label: '区', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  // ============ 配送管理模块 ============
  sim_delivery_orders: {
    sheet: '配送管理-配送订单',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'order_no', label: '订单号', type: 'text', required: true },
      { key: 'order_type', label: '类型', type: 'text' },
      { key: 'channel', label: '渠道', type: 'text' },
      { key: 'customer', label: '客户', type: 'text' },
      { key: 'address', label: '地址', type: 'text' },
      { key: 'order_time', label: '下单时间', type: 'text' },
      { key: 'delivery_time', label: '期望送达', type: 'text' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'warehouse', label: '仓库', type: 'text' },
      { key: 'items', label: '订单明细', type: 'text' },
      { key: 'audit_items', label: '审核项目', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_picking_tasks: {
    sheet: '配送管理-拣货任务',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'task_no', label: '任务号', type: 'text', required: true },
      { key: 'order_no', label: '关联订单号', type: 'text' },
      { key: 'warehouse', label: '仓库', type: 'text' },
      { key: 'picker', label: '拣货员', type: 'text' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'items', label: '拣货明细', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_dispatch_orders: {
    sheet: '配送管理-配送调度',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'dispatch_no', label: '配送单号', type: 'text', required: true },
      { key: 'cargo', label: '货物名称', type: 'text' },
      { key: 'customer', label: '客户', type: 'text' },
      { key: 'address', label: '地址', type: 'text' },
      { key: 'dispatch_time', label: '配送时间', type: 'text' },
      { key: 'status', label: '状态', type: 'text' },
      { key: 'anomaly_reason', label: '异常原因', type: 'text' },
      { key: 'loading_done', label: '装车完成', type: 'int' },
      { key: 'delivering_done', label: '配送完成', type: 'int' },
      { key: 'signed_done', label: '签收完成', type: 'int' },
      { key: 'loading_photo', label: '装车照片', type: 'text' },
      { key: 'sign_photo', label: '签收照片', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  // ============ 辅助表 ============
  sim_inbound_outbound_types: {
    sheet: '系统-出入库类型',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'type_code', label: '类型编码', type: 'text' },
      { key: 'type_name', label: '类型名称', type: 'text' },
      { key: 'direction', label: '方向', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  },

  sim_departments: {
    sheet: '系统-部门',
    columns: [
      { key: 'id', label: 'ID', type: 'int', required: true, hidden: true },
      { key: 'dept_code', label: '部门编码', type: 'text' },
      { key: 'dept_name', label: '部门名称', type: 'text' },
      { key: 'created_at', label: '创建时间', type: 'datetime', hidden: true }
    ]
  }
}

// ============ 辅助函数 ============

/**
 * 获取删除顺序（插入顺序的逆序）
 */
function getDeleteOrder() {
  return [...EXPORT_TABLES].reverse()
}

/**
 * 获取表定义
 */
function getTableDef(tableName) {
  return TABLE_DEFS[tableName] || null
}

/**
 * 获取 Sheet名 -> 表名 映射
 */
function getSheetToTableMap() {
  const map = {}
  for (const [table, def] of Object.entries(TABLE_DEFS)) {
    map[def.sheet] = table
  }
  return map
}

/**
 * 获取 表名 -> Sheet名 映射
 */
function getTableToSheetMap() {
  const map = {}
  for (const [table, def] of Object.entries(TABLE_DEFS)) {
    map[table] = def.sheet
  }
  return map
}

/**
 * 获取表的可见列（非隐藏）
 */
function getVisibleColumns(tableName) {
  const def = TABLE_DEFS[tableName]
  if (!def) return []
  return def.columns.filter(col => !col.hidden)
}

/**
 * 获取 中文列名 -> 英文字段名 映射
 */
function getLabelToKeyMap(tableName) {
  const def = TABLE_DEFS[tableName]
  if (!def) return {}
  const map = {}
  for (const col of def.columns) {
    map[col.label] = col.key
  }
  return map
}

/**
 * 获取 英文字段名 -> 中文列名 映射
 */
function getKeyToLabelMap(tableName) {
  const def = TABLE_DEFS[tableName]
  if (!def) return {}
  const map = {}
  for (const col of def.columns) {
    map[col.key] = col.label
  }
  return map
}

/**
 * 获取必填字段列表
 */
function getRequiredColumns(tableName) {
  const def = TABLE_DEFS[tableName]
  if (!def) return []
  return def.columns.filter(col => col.required).map(col => col.key)
}

module.exports = {
  EXPORT_TABLES,
  TABLE_DEFS,
  getDeleteOrder,
  getTableDef,
  getSheetToTableMap,
  getTableToSheetMap,
  getVisibleColumns,
  getLabelToKeyMap,
  getKeyToLabelMap,
  getRequiredColumns
}
