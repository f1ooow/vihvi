-- ============================================================
-- 模拟数据表结构设计
--
-- 说明：
-- 1. 所有表使用 sim_ 前缀，与核心业务表区分
-- 2. 每个页面独立存储，不考虑跨页面关联
-- 3. 仅迁移前端硬编码数据，用于教学模拟
-- 4. 使用 year_offset 支持系统年份动态计算
--
-- 创建日期：2026-01-18
-- ============================================================

-- ============================================================
-- 一、供应商管理模块
-- ============================================================

-- 1.1 供应商准入审核 (SupplierAudit.vue)
CREATE TABLE IF NOT EXISTS sim_supplier_audit (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    apply_no TEXT,                    -- 申请编号（动态生成 AP-{year}-{id}）
    name TEXT NOT NULL,               -- 供应商名称
    location TEXT,                    -- 注册地
    owner TEXT,                       -- 法定代表人
    apply_date TEXT,                  -- 申请日期（动态生成）
    status TEXT DEFAULT 'pending',    -- 状态: pending/pass/reject
    trap_type TEXT DEFAULT 'normal',  -- 陷阱类型: normal/trap_expired/trap_scope
    trap_reason TEXT,                 -- 陷阱原因说明
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 1.2 供应商准入审核-审核项目
CREATE TABLE IF NOT EXISTS sim_supplier_audit_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    audit_id INTEGER,                 -- 关联 sim_supplier_audit.id
    item_index INTEGER,               -- 序号
    item_name TEXT,                   -- 材料名称
    item_type TEXT,                   -- 类型: license/permit
    file_name TEXT,                   -- 文件名
    audit_state TEXT DEFAULT 'pending', -- 审核状态: pending/pass/reject
    FOREIGN KEY (audit_id) REFERENCES sim_supplier_audit(id)
);

-- 1.3 AVL名录 (SupplierAVL.vue)
CREATE TABLE IF NOT EXISTS sim_supplier_avl (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vendor_code TEXT NOT NULL,        -- 编码如 VEN-001
    name TEXT NOT NULL,               -- 供应商名称
    category TEXT,                    -- 类别: 蔬菜种植/禽肉养殖/包装材料等
    location TEXT,                    -- 注册地
    rating TEXT,                      -- 评级: A/B/C/D
    status TEXT DEFAULT 'pending',    -- AVL状态: pending/approved/frozen/rejected
    note TEXT,                        -- 风险/备注
    -- 详情字段
    detail_rep TEXT,                  -- 法定代表人
    detail_cap TEXT,                  -- 注册资本
    detail_date TEXT,                 -- 成立日期
    detail_addr TEXT,                 -- 企业地址
    detail_prod TEXT,                 -- 主营产品
    detail_tel TEXT,                  -- 联系电话
    detail_certs TEXT,                -- 资质证书(JSON数组)
    detail_scores TEXT,               -- 绩效分数(JSON数组 [Q,C,D,S])
    is_task_group INTEGER DEFAULT 0,  -- 是否为任务组(学生需处理)
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 1.4 RFI信息邀请 (SupplierRFI.vue)
CREATE TABLE IF NOT EXISTS sim_rfi (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    rfi_no TEXT NOT NULL,             -- RFI编号
    title TEXT,                       -- 标题
    receiver TEXT,                    -- 接收方(供应商名称)
    create_date TEXT,                 -- 创建日期
    status TEXT DEFAULT 'waiting',    -- 状态: waiting/closed
    template_type TEXT,               -- 模板类型: std_veg/std_pack
    -- RFI内容字段
    capacity TEXT,                    -- 预计日供量
    facilities TEXT,                  -- 设施要求(逗号分隔)
    certs TEXT,                       -- 认证要求(逗号分隔)
    client TEXT,                      -- 标杆客户
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 1.5 供应商评分与评级 (SupplierRating.vue)
CREATE TABLE IF NOT EXISTS sim_supplier_rating (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,               -- 供应商名称
    q_score REAL DEFAULT 0,           -- 质量分(Q) 权重50%
    c_score REAL DEFAULT 0,           -- 成本分(C) 权重15%
    d_score REAL DEFAULT 0,           -- 交付分(D) 权重25%
    s_score REAL DEFAULT 0,           -- 服务分(S) 权重10%
    total REAL DEFAULT 0,             -- 总分
    grade TEXT,                       -- 评级: A/B/C/D
    is_editable INTEGER DEFAULT 0,    -- 是否可编辑(学生填写)
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 1.6 采购订单 (PurchaseOrder.vue)
CREATE TABLE IF NOT EXISTS sim_purchase_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_no TEXT NOT NULL,           -- 订单编号
    supplier_id INTEGER,              -- 供应商ID(可选)
    supplier_name TEXT,               -- 供应商名称
    order_date TEXT,                  -- 订单日期
    delivery_date TEXT,               -- 交货日期
    total_amount REAL DEFAULT 0,      -- 总金额
    status TEXT DEFAULT 'pending',    -- 状态: pending/confirmed/shipped/completed
    payment_term TEXT,                -- 付款条款
    delivery_term TEXT,               -- 交付条款
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 1.6.1 采购订单明细
CREATE TABLE IF NOT EXISTS sim_purchase_order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,                 -- 关联 sim_purchase_orders.id
    item_name TEXT,                   -- 物料名称
    spec TEXT,                        -- 规格
    qty REAL,                         -- 数量
    unit TEXT,                        -- 单位
    price REAL,                       -- 单价
    total REAL,                       -- 小计
    FOREIGN KEY (order_id) REFERENCES sim_purchase_orders(id)
);

-- 1.7 电子合同 (ElectronicContract.vue)
CREATE TABLE IF NOT EXISTS sim_contracts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    contract_no TEXT NOT NULL,        -- 合同编号
    name TEXT,                        -- 合同名称
    po_no TEXT,                       -- 关联订单号
    supplier TEXT,                    -- 供应商
    create_time TEXT,                 -- 发起时间
    archive_date TEXT,                -- 归档时间
    status TEXT DEFAULT 'pending',    -- 状态: pending/done/terminated
    items TEXT,                       -- 合同明细(JSON数组)
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 1.8 订单跟踪事件 (OrderTracking.vue)
CREATE TABLE IF NOT EXISTS sim_order_tracking (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    supplier_name TEXT,               -- 供应商名称
    order_no TEXT,                    -- 订单编号
    days_left INTEGER,                -- 距离交货天数
    risk_type TEXT,                   -- 风险类型: 暴雨延期等
    -- 策略选择
    correct_strategy TEXT,            -- 正确策略: A/B
    strategy_a_desc TEXT,             -- 策略A描述
    strategy_b_desc TEXT,             -- 策略B描述
    -- 邮件关键词
    keywords TEXT,                    -- 得体关键词(JSON数组)
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 1.8.1 订单跟踪事件流
CREATE TABLE IF NOT EXISTS sim_order_tracking_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tracking_id INTEGER,              -- 关联 sim_order_tracking.id
    event_time TEXT,                  -- 事件时间
    event_type TEXT,                  -- 类型: alert/warehouse/system/manager/sent
    event_icon TEXT,                  -- 图标
    event_source TEXT,                -- 来源
    content TEXT,                     -- 内容(支持HTML)
    sort_order INTEGER,               -- 排序
    FOREIGN KEY (tracking_id) REFERENCES sim_order_tracking(id)
);

-- 1.9 三单匹配 (ThreeWayMatch.vue)
CREATE TABLE IF NOT EXISTS sim_three_way_match (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pay_id TEXT,                      -- 申请单号
    order_id TEXT,                    -- 关联订单号
    supplier TEXT,                    -- 供应商名称
    item TEXT,                        -- 物料摘要
    spec TEXT,                        -- 规格型号
    status TEXT DEFAULT 'pending',    -- 状态: pending/approved/rejected/suspended
    -- PO数据
    po_vendor TEXT,                   -- PO供应商
    po_price REAL,                    -- PO单价
    po_qty REAL,                      -- PO数量
    po_total REAL,                    -- PO总额
    -- DN数据
    dn_vendor TEXT,                   -- DN供应商
    dn_qty REAL,                      -- DN实收数量
    remark TEXT,                      -- DN异常备注
    -- Invoice数据
    inv_vendor TEXT,                  -- 发票供应商
    inv_price REAL,                   -- 发票单价
    inv_qty REAL,                     -- 发票数量
    inv_total REAL,                   -- 发票总额
    -- 陷阱设计
    has_trap INTEGER DEFAULT 0,       -- 是否有陷阱
    trap_type TEXT,                   -- 陷阱类型: qty_mismatch/price_mismatch等
    correct_action TEXT,              -- 正确操作: approve/reject/suspend
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 1.10 绩效看板数据 (SupplierPerformance.vue)
CREATE TABLE IF NOT EXISTS sim_supplier_performance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    supplier_code TEXT,               -- 供应商编码
    supplier_name TEXT,               -- 供应商名称
    quarter TEXT,                     -- 季度如 'Q1'
    -- 交付日志
    delivery_log TEXT,                -- 交付记录(JSON数组)
    delivery_on_time INTEGER,         -- 准时单数
    delivery_delayed INTEGER,         -- 延误单数
    -- 质检报告
    qc_report TEXT,                   -- 质检记录(JSON数组)
    qc_passed INTEGER,                -- 合格批次
    qc_failed INTEGER,                -- 不合格批次
    -- 综合记录
    price_events TEXT,                -- 采购单价与服务事件(JSON数组)
    monthly_scores TEXT,              -- 月度评分(JSON数组)
    -- 标准答案
    std_delivery_rate INTEGER,        -- 标准准时率
    std_quality_rate INTEGER,         -- 标准合格率
    std_c_score INTEGER,              -- 标准成本分
    std_s_score INTEGER,              -- 标准服务分
    std_trends TEXT,                  -- 标准月度趋势(JSON)
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 1.11 配额调整任务 (SupplierQuota.vue)
CREATE TABLE IF NOT EXISTS sim_supplier_quota_tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT,                        -- 品类编码
    name TEXT,                        -- 物料名称
    supplier_count INTEGER,           -- 供应商数量
    fluctuation TEXT,                 -- 绩效波动情况
    status TEXT DEFAULT 'pending',    -- 状态: pending/done
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 1.11.1 配额调整供应商画像
CREATE TABLE IF NOT EXISTS sim_supplier_quota_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER,                  -- 关联 sim_supplier_quota_tasks.id
    supplier_name TEXT,               -- 供应商名称
    grade TEXT,                       -- 评级: A/B/C
    score REAL,                       -- 综合分
    color TEXT,                       -- 显示颜色
    description TEXT,                 -- 描述
    suggestion TEXT,                  -- 建议
    q1_quota INTEGER,                 -- Q1配额%
    q2_quota INTEGER,                 -- Q2配额%(学生填写)
    radar_data TEXT,                  -- 雷达图数据(JSON)
    improve_focus TEXT,               -- 改进重点(C级供应商)
    FOREIGN KEY (task_id) REFERENCES sim_supplier_quota_tasks(id)
);

-- 1.12 履约异常订单 (SupplierLiability.vue)
CREATE TABLE IF NOT EXISTS sim_liability_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT,                    -- 订单编号
    supplier TEXT,                    -- 供应商
    origin TEXT,                      -- 发货地
    dest TEXT,                        -- 收货地
    item TEXT,                        -- 物料名称
    ship_time TEXT,                   -- 发货时间
    status TEXT,                      -- 状态: normal/error_critical/error_mild/error_force
    progress INTEGER,                 -- 运输进度%
    path_type TEXT,                   -- 路径类型(用于SVG)
    temp TEXT,                        -- 实时温度
    -- 物流轨迹
    track TEXT,                       -- 轨迹记录(JSON数组)
    -- 定责答案
    correct_risk_type TEXT,           -- 正确风险类型
    correct_resp TEXT,                -- 正确责任归属
    completed INTEGER DEFAULT 0,      -- 是否已处理
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 1.13 商业索赔 (SupplierClaim.vue)
CREATE TABLE IF NOT EXISTS sim_claims (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT,                    -- 关联订单号
    supplier TEXT,                    -- 供应商
    item TEXT,                        -- 物料名称
    delivery_date TEXT,               -- 交付日期
    amount TEXT,                      -- 金额
    status TEXT,                      -- 状态: done/err/warn/progress
    status_desc TEXT,                 -- 状态描述
    reason TEXT,                      -- 违约原因
    keywords TEXT,                    -- 必填关键词(JSON数组)
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);


-- ============================================================
-- 二、生产计划模块
-- ============================================================

-- 2.1 产品选项 (PlanRequirement/PlanFormulation/WorkOrder共用)
CREATE TABLE IF NOT EXISTS sim_plan_products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_code TEXT NOT NULL,       -- 产品编码
    product_name TEXT NOT NULL,       -- 产品名称
    category TEXT,                    -- 类别
    unit TEXT,                        -- 单位
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 2.2 产品预测数据 (PlanRequirement.vue)
-- 注: 前端需要 t1-t5 时间段数据, 这里保留算法字段并新增时段字段
CREATE TABLE IF NOT EXISTS sim_plan_forecast (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_code TEXT,                -- 产品编码
    product_name TEXT,                -- 产品名称
    unit TEXT,                        -- 单位
    t1 REAL,                          -- T1时段需求
    t2 REAL,                          -- T2时段需求
    t3 REAL,                          -- T3时段需求
    t4 REAL,                          -- T4时段需求
    t5 REAL,                          -- T5时段需求
    moving_avg REAL,                  -- 移动平均（备用）
    exp_smooth REAL,                  -- 指数平滑（备用）
    trend REAL,                       -- 趋势预测（备用）
    seasonal REAL,                    -- 季节性预测（备用）
    ai_predict REAL,                  -- AI预测（备用）
    final_predict REAL,               -- 最终预测（备用）
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 2.3 产品分销数据 (PlanRequirement.vue)
-- 前端字段: code, name, destination, weight, stock, time, cold
CREATE TABLE IF NOT EXISTS sim_plan_distribution (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_code TEXT,                -- 产品编码
    product_name TEXT,                -- 产品名称
    destination TEXT,                 -- 目标仓库
    weight TEXT,                      -- 占比权重
    stock TEXT,                       -- 库存量
    transport_time TEXT,              -- 运输时间
    cold_chain TEXT,                  -- 是否冷链: 是/否
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 2.4 时段需求数据 (PlanRequirement.vue)
-- 前端字段: code, name, demand, unit, capacity, speed
CREATE TABLE IF NOT EXISTS sim_plan_demand (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_code TEXT,                -- 产品编码
    product_name TEXT,                -- 产品名称
    time_period TEXT,                 -- 时段如 T1, T2...T15
    channel TEXT,                     -- 渠道
    demand REAL,                      -- 需求数量
    unit TEXT,                        -- 单位（盒/件/箱/套）
    capacity TEXT,                    -- 日产能（如"2000套/天"）
    speed TEXT,                       -- 小时产能（如"250套/小时"）
    safety_stock REAL,                -- 安全库存
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 2.5 物料BOM (PlanRequirement.vue)
CREATE TABLE IF NOT EXISTS sim_plan_bom (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_code TEXT,                -- 产品编码
    material_code TEXT,               -- 物料编码
    material_name TEXT,               -- 物料名称
    quantity REAL,                    -- 用量
    unit TEXT,                        -- 单位
    lead_time INTEGER,                -- 提前期(天)
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 2.6 库存参数 (PlanRequirement.vue)
CREATE TABLE IF NOT EXISTS sim_plan_inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_code TEXT,                -- 产品编码
    current_stock REAL,               -- 当前库存
    safety_stock REAL,                -- 安全库存
    reorder_point REAL,               -- 再订货点
    max_stock REAL,                   -- 最大库存
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 2.6.1 生产计划 (PlanFormulation.vue)
CREATE TABLE IF NOT EXISTS sim_production_plan (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    plan_no TEXT NOT NULL,            -- 计划编号
    plan_name TEXT,                   -- 计划名称
    product_code TEXT,                -- 产品编码
    product_name TEXT,                -- 产品名称
    plan_qty REAL,                    -- 计划数量
    manager TEXT,                     -- 计划负责人
    start_date TEXT,                  -- 开始日期
    end_date TEXT,                    -- 结束日期
    status TEXT DEFAULT 'draft',      -- 状态: draft/confirmed/in_progress/completed
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 2.7 物料分组 (PlanFormulation.vue)
CREATE TABLE IF NOT EXISTS sim_material_groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    group_name TEXT,                  -- 分组名称
    materials TEXT,                   -- 物料列表(JSON数组)
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 2.8 生产工单 (WorkOrder.vue)
CREATE TABLE IF NOT EXISTS sim_work_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    work_order_no TEXT NOT NULL,      -- 工单号
    plan_id INTEGER,                  -- 关联 sim_production_plan.id
    product_code TEXT,                -- 产品编码
    product_name TEXT,                -- 产品名称
    plan_qty REAL,                    -- 计划数量
    actual_qty REAL,                  -- 实际数量
    start_date TEXT,                  -- 开始日期
    end_date TEXT,                    -- 结束日期
    work_center TEXT,                 -- 工作中心
    status TEXT DEFAULT 'draft',      -- 状态: draft/confirmed/in_progress/completed
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (plan_id) REFERENCES sim_production_plan(id)
);

-- 2.8.1 工单物料
CREATE TABLE IF NOT EXISTS sim_work_order_materials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    work_order_id INTEGER,            -- 关联 sim_work_orders.id
    material_code TEXT,               -- 物料编码
    material_name TEXT,               -- 物料名称
    required_qty REAL,                -- 需求数量
    issued_qty REAL,                  -- 已发数量
    unit TEXT,                        -- 单位
    FOREIGN KEY (work_order_id) REFERENCES sim_work_orders(id)
);

-- 2.8.2 工单工序
CREATE TABLE IF NOT EXISTS sim_work_order_processes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    work_order_id INTEGER,            -- 关联 sim_work_orders.id
    process_no INTEGER,               -- 工序号
    process_name TEXT,                -- 工序名称
    work_center TEXT,                 -- 工作中心
    planned_hours REAL,               -- 计划工时
    actual_hours REAL,                -- 实际工时
    status TEXT DEFAULT 'pending',    -- 状态
    FOREIGN KEY (work_order_id) REFERENCES sim_work_orders(id)
);

-- 2.9 工作中心 (WorkOrder.vue)
CREATE TABLE IF NOT EXISTS sim_work_centers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    center_code TEXT,                 -- 中心编码
    center_name TEXT,                 -- 中心名称
    capacity REAL,                    -- 产能
    efficiency REAL,                  -- 效率
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 2.10 工序定义 (WorkOrder.vue)
CREATE TABLE IF NOT EXISTS sim_processes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    process_code TEXT,                -- 工序编码
    process_name TEXT,                -- 工序名称
    standard_hours REAL,              -- 标准工时
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 2.11 看板统计数据 (PlanDashboard.vue)
CREATE TABLE IF NOT EXISTS sim_dashboard_stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    total_plans INTEGER DEFAULT 0,    -- 计划总数
    in_progress INTEGER DEFAULT 0,    -- 进行中
    completed INTEGER DEFAULT 0,      -- 已完成
    delayed INTEGER DEFAULT 0,        -- 延误
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 2.12 看板明细数据 (PlanDashboard.vue)
CREATE TABLE IF NOT EXISTS sim_dashboard_detail (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    plan_no_suffix TEXT,              -- 计划编号后缀(如 01220001)
    product_code TEXT,                -- 产品编码
    product_name TEXT,                -- 产品名称
    plan_qty INTEGER,                 -- 计划数量
    actual_qty INTEGER,               -- 实际数量
    rate INTEGER,                     -- 完成率%
    start_offset INTEGER,             -- 开始日期偏移(相对系统日期)
    end_offset INTEGER,               -- 结束日期偏移(相对系统日期)
    status TEXT,                      -- 状态: 待开始/进行中/已完成/延误
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 2.13 看板监控数据 (PlanDashboard.vue)
CREATE TABLE IF NOT EXISTS sim_dashboard_monitor (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_code TEXT,                -- 产品编码
    product_name TEXT,                -- 产品名称
    plan_demand INTEGER,              -- 计划需求量
    actual_demand TEXT,               -- 实际需求量(如 +15%)
    unit TEXT,                        -- 单位
    demand_increased TEXT,            -- 需求量是否增加
    line_status TEXT,                 -- 生产线状态: 正常/异常
    material_status TEXT,             -- 原材料状态: 正常/异常
    emergency_plan TEXT,              -- 应急方案: 查看/无
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 2.14 看板生产线状态详情 (PlanDashboard.vue)
CREATE TABLE IF NOT EXISTS sim_dashboard_line_status (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item TEXT,                        -- 指标项
    plan_value TEXT,                  -- 原计划数值
    actual_value TEXT,                -- 现实突发数值
    remark TEXT,                      -- 备注
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 2.15 看板原材料余量详情 (PlanDashboard.vue)
CREATE TABLE IF NOT EXISTS sim_dashboard_material_status (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item TEXT,                        -- 指标项
    plan_value TEXT,                  -- 原计划数值
    actual_value TEXT,                -- 现实突发数值
    remark TEXT,                      -- 备注
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 2.16 看板决策数据 (PlanDashboard.vue)
CREATE TABLE IF NOT EXISTS sim_dashboard_decision (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    strategy TEXT,                    -- 策略选项
    cost TEXT,                        -- 成本
    result TEXT,                      -- 时效/后果
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 2.17 看板物资参数 (PlanDashboard.vue)
CREATE TABLE IF NOT EXISTS sim_dashboard_material (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    material_id TEXT,                 -- 物料编号
    name TEXT,                        -- 物料名称
    unit TEXT,                        -- 单位
    daily_consume INTEGER,            -- 日均消耗量
    safety_stock INTEGER,             -- 安全库存
    warehouse_capacity INTEGER,       -- 仓库最大容量
    line_capacity INTEGER,            -- 生产线容量
    lead_time TEXT,                   -- 采购提前期
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 2.18 看板趋势数据 (PlanDashboard.vue)
CREATE TABLE IF NOT EXISTS sim_dashboard_trend (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    day_offset INTEGER,               -- 相对系统日期偏移天数
    plan_qty INTEGER,                 -- 计划产量
    actual_qty INTEGER,               -- 实际产量
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);


-- ============================================================
-- 三、仓储管理模块
-- ============================================================

-- 3.1 产品目录 (WarehouseInbound/Stock/Outbound共用)
CREATE TABLE IF NOT EXISTS sim_warehouse_products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_code TEXT NOT NULL,       -- 产品编码如 MYG-01
    product_name TEXT NOT NULL,       -- 产品名称
    brand TEXT,                       -- 品牌
    model TEXT,                       -- 型号规格
    unit TEXT,                        -- 单位
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 3.2 仓库列表 (共用)
CREATE TABLE IF NOT EXISTS sim_warehouses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    warehouse_name TEXT NOT NULL,     -- 仓库名称
    warehouse_type TEXT,              -- 类型: 分拨中心/配送中心/集散中心/前置仓
    region TEXT,                      -- 区域
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 3.3 入库单 (WarehouseInbound.vue)
CREATE TABLE IF NOT EXISTS sim_warehouse_inbound (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    inbound_no TEXT NOT NULL,         -- 入库单号
    inbound_type TEXT,                -- 入库类型(9种)
    warehouse TEXT,                   -- 入库仓库
    supplier TEXT,                    -- 供应商
    po_no TEXT,                       -- 关联采购单
    inbound_date TEXT,                -- 入库日期
    operator TEXT,                    -- 操作员
    department TEXT,                  -- 部门
    status TEXT DEFAULT 'pending',    -- 状态: pending/confirmed/cancelled
    items TEXT,                       -- 入库明细(JSON数组)
    total_qty REAL,                   -- 总数量
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 3.4 库存数据 (WarehouseStock.vue)
CREATE TABLE IF NOT EXISTS sim_warehouse_stock (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    warehouse TEXT,                   -- 仓库
    product_code TEXT,                -- 产品编码
    product_name TEXT,                -- 产品名称
    brand TEXT,                       -- 品牌
    model TEXT,                       -- 规格
    unit TEXT,                        -- 单位
    batch TEXT,                       -- 批次
    quantity REAL,                    -- 库存数量
    position TEXT,                    -- 库位
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 3.5 调拨单 (WarehouseStock.vue)
CREATE TABLE IF NOT EXISTS sim_warehouse_transfer (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    transfer_no TEXT NOT NULL,        -- 调拨单号
    transfer_type TEXT,               -- 类型: 调拨/归还/借用
    apply_date TEXT,                  -- 申请日期
    expect_date TEXT,                 -- 期望日期
    applicant TEXT,                   -- 申请人
    department TEXT,                  -- 部门
    from_warehouse TEXT,              -- 调出仓库
    to_warehouse TEXT,                -- 调入仓库
    items TEXT,                       -- 调拨明细(JSON数组)
    total_qty REAL,                   -- 总数量
    status TEXT DEFAULT 'pending',    -- 状态: pending/approved/completed
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 3.6 出库单 (WarehouseOutbound.vue)
CREATE TABLE IF NOT EXISTS sim_warehouse_outbound (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    outbound_no TEXT NOT NULL,        -- 出库单号
    outbound_type TEXT,               -- 出库类型(9种)
    warehouse TEXT,                   -- 出库仓库
    province TEXT,                    -- 省
    city TEXT,                        -- 市
    district TEXT,                    -- 区
    address TEXT,                     -- 详细地址
    outbound_time TEXT,               -- 出库时间
    operator TEXT,                    -- 操作员
    department TEXT,                  -- 部门
    items TEXT,                       -- 出库明细(JSON数组)
    total_qty REAL,                   -- 总数量
    status TEXT DEFAULT 'pending',    -- 状态: pending/confirmed/shipped
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 3.7 省市区数据 (WarehouseOutbound.vue共用)
CREATE TABLE IF NOT EXISTS sim_regions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    province TEXT,                    -- 省
    city TEXT,                        -- 市
    district TEXT,                    -- 区
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);


-- ============================================================
-- 四、配送管理模块
-- ============================================================

-- 4.1 配送订单 (OrderManagement.vue)
CREATE TABLE IF NOT EXISTS sim_delivery_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_no TEXT NOT NULL,           -- 订单号
    order_type TEXT,                  -- 类型: TO/DO
    channel TEXT,                     -- 渠道
    customer TEXT,                    -- 客户
    address TEXT,                     -- 地址
    order_time TEXT,                  -- 下单时间
    delivery_time TEXT,               -- 期望送达
    status TEXT DEFAULT 'pending',    -- 状态
    warehouse TEXT,                   -- 仓库
    items TEXT,                       -- 订单明细(JSON数组)
    -- 审核相关
    audit_items TEXT,                 -- 审核项目(JSON数组)
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 4.2 拣货任务 (PickingManagement.vue)
CREATE TABLE IF NOT EXISTS sim_picking_tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_no TEXT NOT NULL,            -- 任务号
    order_no TEXT,                    -- 关联订单号
    warehouse TEXT,                   -- 仓库
    picker TEXT,                      -- 拣货员
    status TEXT DEFAULT 'pending',    -- 状态
    items TEXT,                       -- 拣货明细(JSON数组)
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 4.3 配送调度订单 (DeliveryDispatch.vue)
CREATE TABLE IF NOT EXISTS sim_dispatch_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dispatch_no TEXT NOT NULL,        -- 配送单号
    cargo TEXT,                       -- 货物名称
    customer TEXT,                    -- 客户
    address TEXT,                     -- 地址
    dispatch_time TEXT,               -- 配送时间
    status TEXT DEFAULT 'pending',    -- 状态: pending/loading/delivering/signed/exception
    anomaly_reason TEXT,              -- 异常原因
    -- 环节状态
    loading_done INTEGER DEFAULT 0,   -- 装车完成
    delivering_done INTEGER DEFAULT 0,-- 配送完成
    signed_done INTEGER DEFAULT 0,    -- 签收完成
    -- 照片
    loading_photo TEXT,               -- 装车照片
    sign_photo TEXT,                  -- 签收照片
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);


-- ============================================================
-- 五、辅助表
-- ============================================================

-- 5.1 出入库类型字典
CREATE TABLE IF NOT EXISTS sim_inbound_outbound_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type_code TEXT,                   -- 类型编码
    type_name TEXT,                   -- 类型名称
    direction TEXT,                   -- 方向: inbound/outbound
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- 5.2 部门字典
CREATE TABLE IF NOT EXISTS sim_departments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dept_code TEXT,                   -- 部门编码
    dept_name TEXT,                   -- 部门名称
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);


-- ============================================================
-- 索引优化
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_sim_supplier_avl_status ON sim_supplier_avl(status);
CREATE INDEX IF NOT EXISTS idx_sim_supplier_avl_rating ON sim_supplier_avl(rating);
CREATE INDEX IF NOT EXISTS idx_sim_purchase_orders_status ON sim_purchase_orders(status);
CREATE INDEX IF NOT EXISTS idx_sim_contracts_status ON sim_contracts(status);
CREATE INDEX IF NOT EXISTS idx_sim_three_way_match_status ON sim_three_way_match(status);
CREATE INDEX IF NOT EXISTS idx_sim_work_orders_status ON sim_work_orders(status);
CREATE INDEX IF NOT EXISTS idx_sim_warehouse_inbound_status ON sim_warehouse_inbound(status);
CREATE INDEX IF NOT EXISTS idx_sim_warehouse_outbound_status ON sim_warehouse_outbound(status);
CREATE INDEX IF NOT EXISTS idx_sim_delivery_orders_status ON sim_delivery_orders(status);
CREATE INDEX IF NOT EXISTS idx_sim_dispatch_orders_status ON sim_dispatch_orders(status);
