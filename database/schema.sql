-- 智慧物流与供应链仿真平台 - 数据库结构
-- SQLite 数据库

-- ============================================================
-- 基础数据表
-- ============================================================

-- 产品表 (500+条目)
CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category_l1 TEXT NOT NULL,           -- 一级类目
    category_l2 TEXT,                    -- 二级类目
    category_l3 TEXT,                    -- 三级类目
    unit TEXT DEFAULT '件',
    price REAL NOT NULL,
    cost REAL,
    shelf_life_days INTEGER,
    storage_temp TEXT,
    origin TEXT DEFAULT '漳州',
    description TEXT,
    image_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 供应商表 (15+条目，含项目3固定数据)
CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category TEXT,
    legal_rep TEXT,
    registered_capital TEXT,
    established_date TEXT,
    address TEXT,
    region TEXT,
    contact_phone TEXT,
    main_products TEXT,
    rating TEXT DEFAULT 'B',
    status TEXT DEFAULT 'pending',
    q_score INTEGER DEFAULT 80,
    c_score INTEGER DEFAULT 80,
    d_score INTEGER DEFAULT 80,
    s_score INTEGER DEFAULT 80,
    certifications TEXT,
    risk_notes TEXT,
    trap_type TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 客户表 (20+条目，项目5固定数据)
CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    type TEXT,
    address TEXT,
    region TEXT,
    longitude REAL,
    latitude REAL,
    time_window TEXT,
    daily_orders INTEGER DEFAULT 10,
    special_requirements TEXT,
    contact_phone TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 仓库/分仓表
CREATE TABLE IF NOT EXISTS warehouses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    type TEXT DEFAULT '配送中心',
    address TEXT,
    region TEXT,
    longitude REAL,
    latitude REAL,
    capacity INTEGER,
    is_cold_storage INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 业务数据表
-- ============================================================

-- 销售订单表
CREATE TABLE IF NOT EXISTS sales_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_no TEXT UNIQUE NOT NULL,
    customer_id INTEGER,
    order_date DATE NOT NULL,
    delivery_date DATE,
    actual_delivery_date DATE,
    status TEXT DEFAULT '待处理',
    customer_type TEXT,
    total_amount REAL DEFAULT 0,
    freight_cost REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- 销售订单明细
CREATE TABLE IF NOT EXISTS sales_order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price REAL NOT NULL,
    amount REAL NOT NULL,
    FOREIGN KEY (order_id) REFERENCES sales_orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- 采购订单表
CREATE TABLE IF NOT EXISTS purchase_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_no TEXT UNIQUE NOT NULL,
    supplier_id INTEGER,
    order_date DATE NOT NULL,
    arrival_date DATE,
    total_amount REAL DEFAULT 0,
    status TEXT DEFAULT '待到货',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
);

-- 采购订单明细(含验收)
CREATE TABLE IF NOT EXISTS purchase_order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price REAL NOT NULL,
    qualified_qty INTEGER DEFAULT 0,
    unqualified_qty INTEGER DEFAULT 0,
    inspection_result TEXT,
    unqualified_reason TEXT,
    FOREIGN KEY (order_id) REFERENCES purchase_orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- 库存台账
CREATE TABLE IF NOT EXISTS inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    warehouse_id INTEGER DEFAULT 1,
    period_start DATE,
    period_end DATE,
    opening_stock INTEGER DEFAULT 0,
    period_in INTEGER DEFAULT 0,
    period_out INTEGER DEFAULT 0,
    damage_qty INTEGER DEFAULT 0,
    closing_stock INTEGER DEFAULT 0,
    safety_stock INTEGER DEFAULT 100,
    unit_price REAL,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id)
);

-- 费用明细
CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    expense_no TEXT UNIQUE NOT NULL,
    expense_type TEXT NOT NULL,
    expense_category TEXT NOT NULL,
    amount REAL NOT NULL,
    expense_date DATE NOT NULL,
    description TEXT,
    department TEXT,
    approval_status TEXT DEFAULT '待审批',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 配送记录
CREATE TABLE IF NOT EXISTS deliveries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    from_warehouse TEXT DEFAULT '漳州配送中心',
    to_address TEXT,
    to_customer_id INTEGER,
    vehicle_type TEXT,
    driver_name TEXT,
    departure_time DATETIME,
    promised_time DATETIME,
    actual_arrival_time DATETIME,
    freight_cost REAL DEFAULT 0,
    route_distance REAL,
    status TEXT DEFAULT '待发货',
    FOREIGN KEY (order_id) REFERENCES sales_orders(id),
    FOREIGN KEY (to_customer_id) REFERENCES customers(id)
);

-- ============================================================
-- 项目专用表
-- ============================================================

-- 物料BOM表 (项目2, 20条固定)
CREATE TABLE IF NOT EXISTS materials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    spec TEXT,
    unit TEXT,
    unit_price REAL,
    daily_consumption INTEGER,
    safety_stock INTEGER,
    max_capacity INTEGER,
    production_capacity INTEGER,
    lead_time_days INTEGER,
    current_stock INTEGER DEFAULT 0
);

-- 产品预测表 (项目2)
CREATE TABLE IF NOT EXISTS product_forecasts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_code TEXT NOT NULL,
    product_name TEXT NOT NULL,
    unit TEXT,
    period_1 INTEGER,
    period_2 INTEGER,
    period_3 INTEGER,
    period_4 INTEGER,
    period_5 INTEGER
);

-- 运输方式表 (项目5, 3条)
CREATE TABLE IF NOT EXISTS transport_modes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    unit_price REAL,
    avg_speed REAL,
    damage_rate REAL,
    frequency TEXT,
    advantages TEXT,
    description TEXT
);

-- 禁行区域表 (项目5, 4条固定)
CREATE TABLE IF NOT EXISTS restriction_zones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    time_restriction TEXT,
    vehicle_restriction TEXT,
    polygon_coords TEXT,
    color TEXT DEFAULT '#ff0000',
    note TEXT
);

-- 拥堵路段表 (项目5, 10条固定)
CREATE TABLE IF NOT EXISTS congestion_segments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    period TEXT,
    start_point TEXT,
    end_point TEXT,
    level TEXT,
    congestion_index REAL,
    cause TEXT,
    coordinates TEXT
);

-- 配送中心表 (项目5)
CREATE TABLE IF NOT EXISTS depots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    address TEXT,
    longitude REAL,
    latitude REAL
);

-- ============================================================
-- 绩效相关表 (项目7)
-- ============================================================

-- 绩效指标历史数据
CREATE TABLE IF NOT EXISTS kpi_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    period TEXT NOT NULL,
    order_fulfillment_rate REAL,
    incoming_quality_rate REAL,
    order_delivery_days REAL,
    logistics_cost_rate REAL,
    inventory_damage_rate REAL,
    inventory_turnover REAL,
    overall_score REAL,
    rating TEXT
);

-- KPI指标配置
CREATE TABLE IF NOT EXISTS kpi_config (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dimension TEXT NOT NULL,
    indicator_name TEXT NOT NULL,
    weight REAL,
    red_line REAL,
    baseline REAL,
    challenge REAL,
    unit TEXT
);

-- ============================================================
-- 沙盘模拟相关表
-- ============================================================

-- 沙盘模拟记录
CREATE TABLE IF NOT EXISTS sandbox_simulations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scenario_type TEXT NOT NULL,
    simulation_period INTEGER DEFAULT 14,
    fluctuation_rate REAL,
    safety_factor REAL,
    response_days INTEGER,
    result_turnover REAL,
    result_stockout_rate REAL,
    result_total_cost REAL,
    result_service_level REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 索引
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_products_category_l1 ON products(category_l1);
CREATE INDEX IF NOT EXISTS idx_products_category_l2 ON products(category_l2);
CREATE INDEX IF NOT EXISTS idx_products_code ON products(code);
CREATE INDEX IF NOT EXISTS idx_suppliers_status ON suppliers(status);
CREATE INDEX IF NOT EXISTS idx_suppliers_rating ON suppliers(rating);
CREATE INDEX IF NOT EXISTS idx_customers_region ON customers(region);
CREATE INDEX IF NOT EXISTS idx_sales_orders_date ON sales_orders(order_date);
CREATE INDEX IF NOT EXISTS idx_sales_orders_status ON sales_orders(status);
CREATE INDEX IF NOT EXISTS idx_purchase_orders_date ON purchase_orders(order_date);
CREATE INDEX IF NOT EXISTS idx_inventory_product ON inventory(product_id);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(expense_date);
CREATE INDEX IF NOT EXISTS idx_expenses_type ON expenses(expense_type);
CREATE INDEX IF NOT EXISTS idx_deliveries_status ON deliveries(status);
