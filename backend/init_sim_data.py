"""
模拟数据初始化脚本
从前端硬编码数据迁移到 sim_* 数据库表

创建日期: 2026-01-18
"""

import json
from database import execute_insert, execute_many

# ============================================================
# 1. 供应商准入审核 (SupplierAudit.vue)
# ============================================================

# 数据结构: (name, location, owner, trap_type, trap_reason)
SIM_SUPPLIER_AUDIT = [
    ("阳光生态农场", "广州天河", "王大阳", "normal", None),
    ("优质农产品合作社", "深圳宝安", "林建国", "normal", None),
    ("绿野家庭农场", "上海浦东", "陈绿野", "normal", None),
    ("丰收农业发展有限公司", "北京顺义", "张丰收", "trap_expired", "有机认证过期"),
    ("鲜美农庄", "杭州余杭", "刘鲜美", "normal", None),
    ("大地之子农业科技", "南京江宁", "赵大地", "normal", None),
    ("田园乐生态农业有限公司", "成都郫都", "李四", "trap_scope", "经营范围无蔬菜种植"),
    ("四季青农场", "武汉东西湖", "孙四季", "normal", None),
    ("绿谷有机合作社", "西安长安", "周绿谷", "normal", None),
    ("新希望种植基地", "青岛即墨", "吴希望", "normal", None),
]

# ============================================================
# 2. AVL名录 (SupplierAVL.vue)
# ============================================================

SIM_SUPPLIER_AVL = [
    # 核心任务组 (10家)
    {
        "vendor_code": "VEN-001",
        "name": "阳光生态农场",
        "category": "蔬菜种植",
        "location": "广东广州",
        "rating": "A",
        "status": "pending",
        "note": "品质稳定，价格高",
        "detail_rep": "王大阳",
        "detail_cap": "200万",
        "detail_date": "2018-03-12",
        "detail_prod": "有机生菜、西兰花",
        "detail_tel": "1390596****",
        "detail_addr": "广州市天河区现代农业园区18号",
        "detail_scores": json.dumps([95, 80, 90, 85]),
        "detail_certs": json.dumps(["营业执照", "有机认证"]),
        "is_task_group": 1
    },
    {
        "vendor_code": "VEN-002",
        "name": "优质农产品合作社",
        "category": "蔬菜种植",
        "location": "广东深圳",
        "rating": "B",
        "status": "pending",
        "note": "表现均衡",
        "detail_rep": "林建国",
        "detail_cap": "50万",
        "detail_date": "2021-06-01",
        "detail_prod": "普通蔬菜、根茎类",
        "detail_tel": "1380000****",
        "detail_addr": "深圳市宝安区农业产业园",
        "detail_scores": json.dumps([85, 88, 85, 80]),
        "detail_certs": json.dumps(["营业执照", "农产品产地证"]),
        "is_task_group": 1
    },
    {
        "vendor_code": "VEN-003",
        "name": "绿野家庭农场",
        "category": "蔬菜种植",
        "location": "上海浦东",
        "rating": "C",
        "status": "pending",
        "note": "价格低，品质差",
        "detail_rep": "陈绿野",
        "detail_cap": "10万",
        "detail_date": "2022-01-01",
        "detail_prod": "低价蔬菜",
        "detail_tel": "1360000****",
        "detail_addr": "上海市浦东新区惠南镇",
        "detail_scores": json.dumps([70, 95, 65, 70]),
        "detail_certs": json.dumps(["营业执照"]),
        "is_task_group": 1
    },
    {
        "vendor_code": "VEN-004",
        "name": "丰收农业发展有限公司",
        "category": "蔬菜种植",
        "location": "北京顺义",
        "rating": "D",
        "status": "pending",
        "note": "诚信问题(伪造认证)",
        "detail_rep": "张丰收",
        "detail_cap": "500万",
        "detail_date": "2015-11-11",
        "detail_prod": "大宗蔬菜批发",
        "detail_tel": "1360000****",
        "detail_addr": "北京市顺义区杨镇农业园",
        "detail_scores": json.dumps([50, 70, 60, 60]),
        "detail_certs": json.dumps(["营业执照"]),
        "is_task_group": 1
    },
    {
        "vendor_code": "VEN-005",
        "name": "鲜美农庄",
        "category": "禽肉养殖",
        "location": "浙江杭州",
        "rating": "B",
        "status": "pending",
        "note": "表现良好",
        "detail_rep": "刘鲜美",
        "detail_cap": "300万",
        "detail_date": "2019-08-20",
        "detail_prod": "土鸡、鸡蛋",
        "detail_tel": "0571-555****",
        "detail_addr": "杭州市余杭区良渚镇",
        "detail_scores": json.dumps([88, 82, 80, 85]),
        "detail_certs": json.dumps(["养殖许可证"]),
        "is_task_group": 1
    },
    {
        "vendor_code": "VEN-006",
        "name": "大地之子农业科技",
        "category": "科技农产",
        "location": "江苏南京",
        "rating": "A",
        "status": "pending",
        "note": "技术好，服务差",
        "detail_rep": "赵大地",
        "detail_cap": "8000万",
        "detail_date": "2010-04-15",
        "detail_prod": "水培蔬菜",
        "detail_tel": "400-888-****",
        "detail_addr": "南京市江宁区科技园",
        "detail_scores": json.dumps([92, 75, 88, 80]),
        "detail_certs": json.dumps(["高新企业", "ISO9001"]),
        "is_task_group": 1
    },
    {
        "vendor_code": "VEN-007",
        "name": "田园乐生态农业",
        "category": "农业旅游",
        "location": "四川成都",
        "rating": "D",
        "status": "pending",
        "note": "资质未通过",
        "detail_rep": "李四",
        "detail_cap": "10万",
        "detail_date": "2025-11-15",
        "detail_prod": "观光采摘",
        "detail_tel": "1390000****",
        "detail_addr": "成都市郫都区犀浦镇",
        "detail_scores": json.dumps([45, 80, 50, 55]),
        "detail_certs": json.dumps(["营业执照(范围不符)"]),
        "is_task_group": 1
    },
    {
        "vendor_code": "VEN-008",
        "name": "四季青农场",
        "category": "蔬菜种植",
        "location": "湖北武汉",
        "rating": "B",
        "status": "pending",
        "note": "服务好，无成本优势",
        "detail_rep": "孙四季",
        "detail_cap": "300万",
        "detail_date": "2016-09-09",
        "detail_prod": "反季节蔬菜",
        "detail_tel": "1370000****",
        "detail_addr": "武汉市东西湖区走马岭",
        "detail_scores": json.dumps([78, 75, 82, 88]),
        "detail_certs": json.dumps(["绿色食品"]),
        "is_task_group": 1
    },
    {
        "vendor_code": "VEN-009",
        "name": "绿谷有机合作社",
        "category": "蔬菜种植",
        "location": "陕西西安",
        "rating": "C",
        "status": "pending",
        "note": "产能不足",
        "detail_rep": "周绿谷",
        "detail_cap": "50万",
        "detail_date": "2020-01-01",
        "detail_prod": "叶菜类",
        "detail_tel": "029-888****",
        "detail_addr": "西安市长安区引镇",
        "detail_scores": json.dumps([65, 85, 70, 60]),
        "detail_certs": json.dumps(["有机认证"]),
        "is_task_group": 1
    },
    {
        "vendor_code": "VEN-010",
        "name": "新希望种植基地",
        "category": "粮食种植",
        "location": "山东青岛",
        "rating": "B",
        "status": "pending",
        "note": "交付延迟",
        "detail_rep": "吴希望",
        "detail_cap": "200万",
        "detail_date": "2022-05-20",
        "detail_prod": "水稻、玉米",
        "detail_tel": "1350000****",
        "detail_addr": "青岛市即墨区蓝村镇",
        "detail_scores": json.dumps([80, 80, 78, 75]),
        "detail_certs": json.dumps(["营业执照"]),
        "is_task_group": 1
    },
    # 背景组 (5家)
    {
        "vendor_code": "VEN-901",
        "name": "厦门宏发包装厂",
        "category": "包装材料",
        "location": "辽宁大连",
        "rating": "A",
        "status": "approved",
        "note": "战略合作",
        "detail_rep": "林志宏",
        "detail_cap": "1200万",
        "detail_date": "2015-08-20",
        "detail_prod": "纸箱、胶带",
        "detail_tel": "0411-555****",
        "detail_addr": "大连市金州区工业园",
        "detail_scores": json.dumps([95, 90, 95, 90]),
        "detail_certs": json.dumps(["ISO9001"]),
        "is_task_group": 0
    },
    {
        "vendor_code": "VEN-902",
        "name": "顺风冷链物流",
        "category": "物流运输",
        "location": "河南郑州",
        "rating": "A",
        "status": "approved",
        "note": "核心物流商",
        "detail_rep": "王速达",
        "detail_cap": "8000万",
        "detail_date": "2010-04-15",
        "detail_prod": "干线冷链",
        "detail_tel": "400-888****",
        "detail_addr": "郑州市经开区物流园",
        "detail_scores": json.dumps([98, 80, 98, 95]),
        "detail_certs": json.dumps(["道路运输"]),
        "is_task_group": 0
    },
    {
        "vendor_code": "VEN-903",
        "name": "东山水产养殖",
        "category": "水产海鲜",
        "location": "湖南长沙",
        "rating": "C",
        "status": "frozen",
        "note": "整改中",
        "detail_rep": "张海",
        "detail_cap": "100万",
        "detail_date": "2020-07-20",
        "detail_prod": "对虾",
        "detail_tel": "1300000****",
        "detail_addr": "长沙市望城区乔口镇",
        "detail_scores": json.dumps([70, 80, 60, 65]),
        "detail_certs": json.dumps(["养殖证"]),
        "is_task_group": 0
    },
    {
        "vendor_code": "VEN-904",
        "name": "老王化肥厂",
        "category": "农业物资",
        "location": "安徽合肥",
        "rating": "D",
        "status": "rejected",
        "note": "环保违规",
        "detail_rep": "王大",
        "detail_cap": "10万",
        "detail_date": "2010-01-01",
        "detail_prod": "复合肥",
        "detail_tel": "1310000****",
        "detail_addr": "合肥市肥东县撮镇",
        "detail_scores": json.dumps([40, 95, 50, 40]),
        "detail_certs": json.dumps(["营业执照"]),
        "is_task_group": 0
    },
    {
        "vendor_code": "VEN-905",
        "name": "永辉超市供应链",
        "category": "零售渠道",
        "location": "江西南昌",
        "rating": "B",
        "status": "approved",
        "note": "正常合作",
        "detail_rep": "张永",
        "detail_cap": "10亿",
        "detail_date": "2000-01-01",
        "detail_prod": "零售",
        "detail_tel": "0791-888****",
        "detail_addr": "南昌市红谷滩区",
        "detail_scores": json.dumps([90, 85, 85, 90]),
        "detail_certs": json.dumps(["ISO14001"]),
        "is_task_group": 0
    },
]

# ============================================================
# 初始化函数
# ============================================================

def init_sim_supplier_audit():
    """初始化供应商准入审核数据"""
    print("初始化 sim_supplier_audit...")

    from datetime import datetime
    year = datetime.now().year

    adapted_data = []
    for i, (name, location, owner, trap_type, trap_reason) in enumerate(SIM_SUPPLIER_AUDIT, 1):
        apply_no = f"AP-{year}-{1000 + i}"
        apply_date = f"{year}-01-22"
        adapted_data.append((apply_no, name, location, owner, apply_date, 'pending', trap_type, trap_reason))

    sql = """
        INSERT INTO sim_supplier_audit (
            apply_no, name, location, owner, apply_date, status, trap_type, trap_reason
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """

    execute_many(sql, adapted_data)
    print(f"  已插入 {len(adapted_data)} 条供应商准入审核数据")


def init_sim_supplier_avl():
    """初始化 AVL 名录数据"""
    print("初始化 sim_supplier_avl...")

    for vendor in SIM_SUPPLIER_AVL:
        sql = """
            INSERT INTO sim_supplier_avl (
                vendor_code, name, category, location, rating, status, note,
                detail_rep, detail_cap, detail_date, detail_addr, detail_prod, detail_tel,
                detail_certs, detail_scores, is_task_group
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """
        execute_insert(sql, (
            vendor["vendor_code"], vendor["name"], vendor["category"], vendor["location"],
            vendor["rating"], vendor["status"], vendor["note"],
            vendor["detail_rep"], vendor["detail_cap"], vendor["detail_date"], vendor["detail_addr"],
            vendor["detail_prod"], vendor["detail_tel"],
            vendor["detail_certs"], vendor["detail_scores"], vendor["is_task_group"]
        ))

    print(f"  已插入 {len(SIM_SUPPLIER_AVL)} 条 AVL 名录数据")


# ============================================================
# 2.5 RFI 信息邀请书 (SupplierRFI.vue)
# ============================================================

# RFI 数据: (rfi_no, title, receiver, create_date, status, template_type, capacity, facilities, certs, client)
SIM_RFI = [
    ("RFI-2026-0001", "关于有机蔬菜供应能力的信息邀请", "阳光生态农场", "2026-01-05", "closed", "std_veg", "500kg/日", "冷库,分拣线", "有机认证,ISO9001", "华润万家"),
    ("RFI-2026-0002", "绿色包装材料供应商信息邀请", "优质农产品合作社", "2026-01-08", "closed", "std_pack", "10000件/月", "分拣线", "有机认证", "永辉超市"),
    ("RFI-2026-0003", "冷链仓储设施供应商信息邀请", "丰收农业发展有限公司", "2026-01-10", "waiting", "std_veg", "800kg/日", "冷库,自动灌溉", "有机认证", "盒马鲜生"),
    ("RFI-2026-0004", "有机水果供应能力信息邀请", "鲜美农庄", "2026-01-12", "waiting", "std_veg", "300kg/日", "冷库,分拣线,自动灌溉", "有机认证,ISO9001", "山姆会员店"),
    ("RFI-2026-0005", "根茎类蔬菜供应信息邀请", "大地之子农业科技", "2026-01-15", "waiting", "std_veg", "1000kg/日", "冷库", "有机认证", "美团优选"),
]


def init_sim_rfi():
    """初始化 RFI 信息邀请书数据"""
    print("初始化 sim_rfi...")

    sql = """
        INSERT INTO sim_rfi (
            rfi_no, title, receiver, create_date, status, template_type,
            capacity, facilities, certs, client
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """
    execute_many(sql, SIM_RFI)
    print(f"  已插入 {len(SIM_RFI)} 条 RFI 数据")


# ============================================================
# 3. 看板数据 (PlanDashboard.vue)
# ============================================================

# 统计数据
SIM_DASHBOARD_STATS = (12, 5, 6, 1)  # total_plans, in_progress, completed, delayed

# 明细数据: (plan_no_suffix, product_code, product_name, plan_qty, actual_qty, rate, start_offset, end_offset, status)
SIM_DASHBOARD_DETAIL = [
    ("01220001", "Ct95221", "经典风味·农家优选礼盒", 2500, 2100, 84, 0, 4, "进行中"),
    ("01220002", "Ct95222", "黄金砂糖橘·如意分享装", 1875, 1875, 100, 0, 3, "已完成"),
    ("01220003", "Ct95223", "智利进口车厘子 (双J双斤装)", 912, 750, 82, 1, 5, "进行中"),
    ("01220004", "Ct95225", "团圆福气全家欢蔬菜大礼包", 2155, 2155, 100, -1, 2, "已完成"),
    ("01220005", "Ct95228", "半成品净菜组合", 2922, 1500, 51, 2, 7, "延误"),
]

# 监控数据: (product_code, product_name, plan_demand, actual_demand, unit, demand_increased, line_status, material_status, emergency_plan)
SIM_DASHBOARD_MONITOR = [
    ("Ct95221", "经典风味·农家优选礼盒", 2000, "+15%", "套", "是", "异常", "异常", "查看"),
    ("Ct95222", "黄金砂糖橘·如意分享装", 1788, "-1.5%", "件", "否", "正常", "正常", "无"),
    ("Ct95223", "智利进口车厘子 (双J双斤装)", 1820, "-2%", "箱", "否", "正常", "正常", "无"),
    ("Ct95224", "农家土鸡蛋·五谷杂粮组合", 940, "+5.2%", "套", "是", "正常", "正常", "无"),
    ("Ct95225", "团圆福气全家欢蔬菜大礼包", 1523, "+7%", "盒", "是", "正常", "正常", "无"),
    ("Ct95226", "精选有机时令蔬菜篮 (8味)", 1524, "+3.4%", "套", "是", "正常", "正常", "无"),
    ("Ct95227", "蜜香红柚·红红火火礼盒", 925, "-2.6%", "盒", "否", "正常", "正常", "无"),
    ("Ct95228", "半成品净菜组合", 850, "-8.8%", "箱", "否", "正常", "正常", "无"),
    ("Ct95229", "农家粗粮杂粮大礼包", 1955, "+9.5%", "套", "是", "正常", "正常", "无"),
    ("Ct95230", "野生干货菌菇礼包", 140, "+6.3%", "盒", "是", "正常", "正常", "无"),
]

# 生产线状态: (item, plan_value, actual_value, remark)
SIM_DASHBOARD_LINE_STATUS = [
    ("包装产线日产能", "2000套", "1600套", "真空机故障，效率降至80%"),
]

# 原材料余量: (item, plan_value, actual_value, remark)
SIM_DASHBOARD_MATERIAL_STATUS = [
    ("东山紫菜到货量", "5000kg", "0kg", "寒潮封路，预计延误3天"),
    ("现有紫菜库存", "200kg", "200kg", "仅够维持极少量生产"),
]

# 决策数据: (strategy, cost, result)
SIM_DASHBOARD_DECISION = [
    ("策略A：等待原产地恢复", "成本0元", "需等待3天，导致1300套礼盒延迟交付。平台罚款：50元/单。"),
    ("策略B：温州基地紧急调货", "运费溢价：+2元/kg", "空运当天可达。需调货量：1300套×0.2kg=260kg。"),
    ("策略C：生产外包", "加工费溢价：+5元/套", "外协厂产能充足，可当日完成700套缺口。"),
    ("策略D：推迟交付", "赔偿金：10元/套", "需与客户协商，存在退单风险。"),
]

# 物资参数: (material_id, name, unit, daily_consume, safety_stock, warehouse_capacity, line_capacity, lead_time)
SIM_DASHBOARD_MATERIAL = [
    ("WL001", "纸箱", "个", 500, 200, 3000, 1000, "3天"),
    ("WL002", "诏安富硒蛋", "箱", 380, 610, 2400, 870, "2天"),
    ("WL003", "东山虾皮", "千克", 50, 30, 1350, 980, "5天"),
    ("WL004", "头水紫菜", "包", 560, 270, 6250, 880, "7天"),
    ("WL005", "平和琯溪蜜柚", "箱", 325, 530, 3150, 790, "2天"),
    ("WL006", "诏安红星青梅", "千克", 1000, 3600, 10800, 2490, "6天"),
    ("WL007", "云霄枇杷", "箱", 220, 80, 6650, 1050, "6天"),
    ("WL008", "漳浦六鳌地瓜", "箱", 635, 260, 3550, 970, "6天"),
    ("WL009", "龙海浮宫杨梅", "篮", 375, 780, 4650, 800, "3天"),
    ("WL010", "华安铁观音", "盒", 120, 340, 1700, 170, "4天"),
    ("WL011", "南靖金线莲", "千克", 655, 2010, 6000, 1370, "5天"),
    ("WL012", "长泰芦柑", "箱", 745, 2730, 13650, 1170, "5天"),
    ("WL013", "东山鲍鱼", "千克", 55, 320, 1100, 1530, "6天"),
    ("WL014", "诏安八仙茶", "包", 235, 1030, 5150, 400, "6天"),
    ("WL015", "漳浦乌石荔枝", "篮", 405, 1100, 5500, 990, "3天"),
    ("WL016", "龙文豆皮", "包", 880, 2420, 9650, 1960, "3天"),
    ("WL017", "手工面线", "箱", 710, 850, 8900, 960, "7天"),
    ("WL018", "东山巴浪鱼干", "箱", 285, 140, 1100, 400, "2天"),
    ("WL019", "杜浔酥糖", "包", 270, 1160, 6950, 360, "7天"),
    ("WL020", "真空包装袋", "捆", 90, 300, 1500, 130, "4天"),
]

# 趋势数据: (day_offset, plan_qty, actual_qty)
SIM_DASHBOARD_TREND = [
    (0, 2000, 1850),
    (1, 2000, 1950),
    (2, 2000, 2100),
    (3, 2000, 1800),
    (4, 2000, 2050),
    (5, 2000, 1900),
    (6, 2000, 2000),
]


def init_sim_dashboard():
    """初始化看板数据"""
    print("初始化看板数据...")

    # 统计数据
    execute_insert(
        "INSERT INTO sim_dashboard_stats (total_plans, in_progress, completed, delayed) VALUES (?, ?, ?, ?)",
        SIM_DASHBOARD_STATS
    )
    print("  已插入统计数据")

    # 明细数据
    execute_many(
        """INSERT INTO sim_dashboard_detail
           (plan_no_suffix, product_code, product_name, plan_qty, actual_qty, rate, start_offset, end_offset, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        SIM_DASHBOARD_DETAIL
    )
    print(f"  已插入 {len(SIM_DASHBOARD_DETAIL)} 条明细数据")

    # 监控数据
    execute_many(
        """INSERT INTO sim_dashboard_monitor
           (product_code, product_name, plan_demand, actual_demand, unit, demand_increased, line_status, material_status, emergency_plan)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        SIM_DASHBOARD_MONITOR
    )
    print(f"  已插入 {len(SIM_DASHBOARD_MONITOR)} 条监控数据")

    # 生产线状态
    execute_many(
        "INSERT INTO sim_dashboard_line_status (item, plan_value, actual_value, remark) VALUES (?, ?, ?, ?)",
        SIM_DASHBOARD_LINE_STATUS
    )
    print(f"  已插入 {len(SIM_DASHBOARD_LINE_STATUS)} 条生产线状态")

    # 原材料余量
    execute_many(
        "INSERT INTO sim_dashboard_material_status (item, plan_value, actual_value, remark) VALUES (?, ?, ?, ?)",
        SIM_DASHBOARD_MATERIAL_STATUS
    )
    print(f"  已插入 {len(SIM_DASHBOARD_MATERIAL_STATUS)} 条原材料状态")

    # 决策数据
    execute_many(
        "INSERT INTO sim_dashboard_decision (strategy, cost, result) VALUES (?, ?, ?)",
        SIM_DASHBOARD_DECISION
    )
    print(f"  已插入 {len(SIM_DASHBOARD_DECISION)} 条决策数据")

    # 物资参数
    execute_many(
        """INSERT INTO sim_dashboard_material
           (material_id, name, unit, daily_consume, safety_stock, warehouse_capacity, line_capacity, lead_time)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        SIM_DASHBOARD_MATERIAL
    )
    print(f"  已插入 {len(SIM_DASHBOARD_MATERIAL)} 条物资参数")

    # 趋势数据
    execute_many(
        "INSERT INTO sim_dashboard_trend (day_offset, plan_qty, actual_qty) VALUES (?, ?, ?)",
        SIM_DASHBOARD_TREND
    )
    print(f"  已插入 {len(SIM_DASHBOARD_TREND)} 条趋势数据")


# ============================================================
# 4. 仓储管理模块 (Warehouse*.vue)
# ============================================================

# 产品目录
SIM_WAREHOUSE_PRODUCTS = [
    ("MYG-01", "蜜柚干", "平和农产", "50g*50袋/箱", "箱"),
    ("YJJL-02", "有机芥蓝", "绿源有机园", "1kg/捆", "捆"),
    ("DSHC-03", "东山海产干货", "东山海品", "礼盒装", "盒"),
    ("YXPP-04", "云霄枇杷膏", "云霄古方", "250ml/瓶", "瓶"),
    ("ZZSXC-05", "名品水仙茶", "水仙名茶", "特级250g", "罐"),
]

# 仓库列表
SIM_WAREHOUSES = [
    ("华南分拨中心", "分拨中心", "华南"),
    ("华东配送中心", "配送中心", "华东"),
    ("华北集散中心", "集散中心", "华北"),
    ("华中前置仓", "前置仓", "华中"),
]

# 部门列表
SIM_DEPARTMENTS = [
    ("LOG", "物流部"),
    ("WH", "仓储部"),
    ("PUR", "采购部"),
    ("SAL", "销售部"),
    ("OPS", "运营部"),
    ("QC", "质检部"),
]

# 入库/出库类型
SIM_INBOUND_OUTBOUND_TYPES = [
    # 入库类型
    ("IN01", "采购入库", "inbound"),
    ("IN02", "销售退货入库", "inbound"),
    ("IN03", "销售换货入库", "inbound"),
    ("IN04", "报溢入库", "inbound"),
    ("IN05", "借入入库", "inbound"),
    ("IN06", "期初入库", "inbound"),
    ("IN07", "盘盈入库", "inbound"),
    ("IN08", "调拨入库", "inbound"),
    ("IN09", "其他", "inbound"),
    # 出库类型
    ("OUT01", "销售换货出库", "outbound"),
    ("OUT02", "采购退货出库", "outbound"),
    ("OUT03", "报损出库", "outbound"),
    ("OUT04", "借出出库", "outbound"),
    ("OUT05", "借出直发出库", "outbound"),
    ("OUT06", "盘亏出库", "outbound"),
    ("OUT07", "库存冻结", "outbound"),
    ("OUT08", "调拨出库", "outbound"),
    ("OUT09", "其他", "outbound"),
]

# 初始库存数据: (warehouse, product_code, product_name, brand, model, unit, batch, quantity, position)
SIM_WAREHOUSE_STOCK = [
    ("华南分拨中心", "MYG-01", "蜜柚干", "平和农产", "50g*50袋/箱", "箱", "BT20260110", 8, "A-01-02"),
    ("华南分拨中心", "YJJL-02", "有机芥蓝", "绿源有机园", "1kg/捆", "捆", "BT20260115", 500, "B-02-01"),
    ("华南分拨中心", "DSHC-03", "东山海产干货", "东山海品", "礼盒装", "盒", "BT20260112", 85, "C-01-01"),
    ("华南分拨中心", "YXPP-04", "云霄枇杷膏", "云霄古方", "250ml/瓶", "瓶", "BT20260108", 400, "D-01-02"),
    ("华南分拨中心", "ZZSXC-05", "名品水仙茶", "水仙名茶", "特级250g", "罐", "BT20260105", 300, "E-01-01"),
    ("华东配送中心", "MYG-01", "蜜柚干", "平和农产", "50g*50袋/箱", "箱", "BT20260112", 200, "A-02-01"),
    ("华东配送中心", "YJJL-02", "有机芥蓝", "绿源有机园", "1kg/捆", "捆", "BT20260116", 300, "B-01-02"),
    ("华东配送中心", "DSHC-03", "东山海产干货", "东山海品", "礼盒装", "盒", "BT20260115", 60, "C-01-03"),
    ("华东配送中心", "YXPP-04", "云霄枇杷膏", "云霄古方", "250ml/瓶", "瓶", "BT20260110", 150, "D-02-01"),
    ("华东配送中心", "ZZSXC-05", "名品水仙茶", "水仙名茶", "特级250g", "罐", "BT20260108", 550, "E-02-01"),
]

# 初始入库单 (day_offset相对基准日期, 动态计算实际日期)
# (inbound_no_suffix, inbound_type, warehouse, supplier, po_no_suffix, day_offset, operator, department, status, items_json, total_qty)
SIM_WAREHOUSE_INBOUND = [
    (1, "采购入库", "华南分拨中心", "平和农产合作社", 101, -5, "张三", "仓储部", "completed",
     '[{"name":"蜜柚干","code":"MYG-01","brand":"平和农产","model":"50g*50袋/箱","unit":"箱","batch":"BT{year}0115","qty":200,"pos":"A-01-02"}]', 200),
    (2, "采购入库", "华南分拨中心", "绿源有机园", 102, -2, "李四", "仓储部", "completed",
     '[{"name":"有机芥蓝","code":"YJJL-02","brand":"绿源有机园","model":"1kg/捆","unit":"捆","batch":"BT{year}0118","qty":500,"pos":"B-02-01"}]', 500),
    (3, "采购入库", "华东配送中心", "东山海品公司", 103, 0, "王五", "采购部", "pending",
     '[{"name":"东山海产干货","code":"DSHC-03","brand":"东山海品","model":"礼盒装","unit":"盒","batch":"BT{year}0120","qty":80,"pos":"C-01-03"}]', 80),
    (4, "销售退货入库", "华南分拨中心", "云霄古方药业", None, 2, "赵六", "销售部", "pending",
     '[{"name":"云霄枇杷膏","code":"YXPP-04","brand":"云霄古方","model":"250ml/瓶","unit":"瓶","batch":"BT{year}0108","qty":50,"pos":"D-01-02"}]', 50),
]

# 初始调拨单
# (transfer_no_suffix, transfer_type, apply_day_offset, expect_day_offset, applicant, department, from_warehouse, to_warehouse, items_json, total_qty, status)
SIM_WAREHOUSE_TRANSFER = [
    (1, "库存预警", -4, -1, "张三", "仓储部", "华东配送中心", "华南分拨中心",
     '[{"name":"蜜柚干","code":"MYG-01","brand":"平和农产","model":"50g*50袋/箱","unit":"箱","batch":"BT{year}0110","qty":100}]', 100, "completed"),
    (2, "满仓调离", -2, 1, "李四", "仓储部", "华南分拨中心", "华东配送中心",
     '[{"name":"有机芥蓝","code":"YJJL-02","brand":"绿源有机园","model":"1kg/捆","unit":"捆","batch":"BT{year}0115","qty":200}]', 200, "completed"),
    (3, "库存预警", 0, 3, "王五", "运营部", "华南分拨中心", "华北集散中心",
     '[{"name":"名品水仙茶","code":"ZZSXC-05","brand":"水仙名茶","model":"特级250g","unit":"罐","batch":"BT{year}0118","qty":150}]', 150, "pending"),
]

# 初始出库单
# (outbound_no_suffix, outbound_type, warehouse, province, city, district, address, day_offset, operator, department, items_json, total_qty, status)
SIM_WAREHOUSE_OUTBOUND = [
    (1, "销售换货出库", "华南分拨中心", "广东省", "广州市", "天河区", "软件园二期观日路18号", -3, "张三", "销售部",
     '[{"name":"蜜柚干","code":"MYG-01","brand":"平和农产","model":"50g*50袋/箱","unit":"箱","batch":"BT{year}0112","qty":50,"pos":"A-01-02"}]', 50, "completed"),
    (2, "调拨出库", "华南分拨中心", "上海市", "上海市", "浦东新区", "张江高科技园区3号仓", -1, "李四", "仓储部",
     '[{"name":"有机芥蓝","code":"YJJL-02","brand":"绿源有机园","model":"1kg/捆","unit":"捆","batch":"BT{year}0115","qty":100,"pos":"B-02-01"}]', 100, "completed"),
    (3, "销售换货出库", "华东配送中心", "北京市", "北京市", "朝阳区", "望京万达广场B座1楼", 1, "王五", "销售部",
     '[{"name":"东山海产干货","code":"DSHC-03","brand":"东山海品","model":"礼盒装","unit":"盒","batch":"BT{year}0118","qty":30,"pos":"C-01-03"}]', 30, "pending"),
    (4, "采购退货出库", "华南分拨中心", "浙江省", "杭州市", "西湖区", "西溪路88号永辉超市配送中心", 2, "赵六", "采购部",
     '[{"name":"云霄枇杷膏","code":"YXPP-04","brand":"云霄古方","model":"250ml/瓶","unit":"瓶","batch":"BT{year}0105","qty":20,"pos":"D-01-02"}]', 20, "pending"),
]

# 省市区数据 (简化版，只包含常用省市)
SIM_REGIONS = [
    # 北京市
    ("北京市", "北京市", "东城区"), ("北京市", "北京市", "西城区"), ("北京市", "北京市", "朝阳区"),
    ("北京市", "北京市", "海淀区"), ("北京市", "北京市", "丰台区"), ("北京市", "北京市", "顺义区"),
    # 上海市
    ("上海市", "上海市", "黄浦区"), ("上海市", "上海市", "徐汇区"), ("上海市", "上海市", "静安区"),
    ("上海市", "上海市", "浦东新区"), ("上海市", "上海市", "闵行区"), ("上海市", "上海市", "宝山区"),
    # 广东省
    ("广东省", "广州市", "越秀区"), ("广东省", "广州市", "天河区"), ("广东省", "广州市", "海珠区"),
    ("广东省", "广州市", "白云区"), ("广东省", "广州市", "番禺区"),
    ("广东省", "深圳市", "福田区"), ("广东省", "深圳市", "南山区"), ("广东省", "深圳市", "罗湖区"),
    ("广东省", "深圳市", "宝安区"), ("广东省", "深圳市", "龙岗区"),
    # 浙江省
    ("浙江省", "杭州市", "上城区"), ("浙江省", "杭州市", "西湖区"), ("浙江省", "杭州市", "滨江区"),
    ("浙江省", "杭州市", "余杭区"), ("浙江省", "杭州市", "萧山区"),
    ("浙江省", "宁波市", "海曙区"), ("浙江省", "宁波市", "鄞州区"),
    # 江苏省
    ("江苏省", "南京市", "玄武区"), ("江苏省", "南京市", "鼓楼区"), ("江苏省", "南京市", "建邺区"),
    ("江苏省", "苏州市", "姑苏区"), ("江苏省", "苏州市", "吴中区"), ("江苏省", "苏州市", "工业园区"),
    # 福建省
    ("福建省", "福州市", "鼓楼区"), ("福建省", "福州市", "台江区"), ("福建省", "福州市", "仓山区"),
    ("福建省", "厦门市", "思明区"), ("福建省", "厦门市", "湖里区"), ("福建省", "厦门市", "集美区"),
    ("福建省", "漳州市", "芗城区"), ("福建省", "漳州市", "龙文区"), ("福建省", "漳州市", "龙海区"),
    # 四川省
    ("四川省", "成都市", "锦江区"), ("四川省", "成都市", "青羊区"), ("四川省", "成都市", "武侯区"),
    ("四川省", "成都市", "高新区"),
    # 湖北省
    ("湖北省", "武汉市", "江岸区"), ("湖北省", "武汉市", "武昌区"), ("湖北省", "武汉市", "洪山区"),
    # 陕西省
    ("陕西省", "西安市", "雁塔区"), ("陕西省", "西安市", "碑林区"), ("陕西省", "西安市", "未央区"),
    # 重庆市
    ("重庆市", "重庆市", "渝中区"), ("重庆市", "重庆市", "江北区"), ("重庆市", "重庆市", "南岸区"),
    # 山东省
    ("山东省", "青岛市", "市南区"), ("山东省", "青岛市", "市北区"), ("山东省", "青岛市", "崂山区"),
    ("山东省", "济南市", "历下区"), ("山东省", "济南市", "市中区"),
]


def init_sim_warehouse():
    """初始化仓储管理数据"""
    from datetime import datetime, timedelta

    print("初始化仓储管理数据...")

    # 获取当前年份
    year = datetime.now().year
    base_date = datetime.now().date()

    # 产品目录
    execute_many(
        "INSERT INTO sim_warehouse_products (product_code, product_name, brand, model, unit) VALUES (?, ?, ?, ?, ?)",
        SIM_WAREHOUSE_PRODUCTS
    )
    print(f"  已插入 {len(SIM_WAREHOUSE_PRODUCTS)} 条产品目录")

    # 仓库列表
    execute_many(
        "INSERT INTO sim_warehouses (warehouse_name, warehouse_type, region) VALUES (?, ?, ?)",
        SIM_WAREHOUSES
    )
    print(f"  已插入 {len(SIM_WAREHOUSES)} 条仓库数据")

    # 部门列表
    execute_many(
        "INSERT INTO sim_departments (dept_code, dept_name) VALUES (?, ?)",
        SIM_DEPARTMENTS
    )
    print(f"  已插入 {len(SIM_DEPARTMENTS)} 条部门数据")

    # 出入库类型
    execute_many(
        "INSERT INTO sim_inbound_outbound_types (type_code, type_name, direction) VALUES (?, ?, ?)",
        SIM_INBOUND_OUTBOUND_TYPES
    )
    print(f"  已插入 {len(SIM_INBOUND_OUTBOUND_TYPES)} 条出入库类型")

    # 库存数据
    execute_many(
        """INSERT INTO sim_warehouse_stock
           (warehouse, product_code, product_name, brand, model, unit, batch, quantity, position)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        SIM_WAREHOUSE_STOCK
    )
    print(f"  已插入 {len(SIM_WAREHOUSE_STOCK)} 条库存数据")

    # 入库单
    for row in SIM_WAREHOUSE_INBOUND:
        suffix, inbound_type, warehouse, supplier, po_suffix, day_offset, op, dept, status, items_json, total_qty = row
        inbound_no = f"RK{year}{str(suffix).zfill(4)}"
        po_no = f"CG{year}{str(po_suffix).zfill(4)}" if po_suffix else None
        inbound_date = (base_date + timedelta(days=day_offset)).strftime("%Y-%m-%d") + " 09:30"
        items = items_json.replace("{year}", str(year))

        execute_insert(
            """INSERT INTO sim_warehouse_inbound
               (inbound_no, inbound_type, warehouse, supplier, po_no, inbound_date, operator, department, status, items, total_qty)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (inbound_no, inbound_type, warehouse, supplier, po_no, inbound_date, op, dept, status, items, total_qty)
        )
    print(f"  已插入 {len(SIM_WAREHOUSE_INBOUND)} 条入库单")

    # 调拨单
    for row in SIM_WAREHOUSE_TRANSFER:
        suffix, transfer_type, apply_offset, expect_offset, applicant, dept, from_wh, to_wh, items_json, total_qty, status = row
        transfer_no = f"DB{year}{str(suffix).zfill(4)}"
        apply_date = (base_date + timedelta(days=apply_offset)).strftime("%Y-%m-%d")
        expect_date = (base_date + timedelta(days=expect_offset)).strftime("%Y-%m-%d")
        items = items_json.replace("{year}", str(year))

        execute_insert(
            """INSERT INTO sim_warehouse_transfer
               (transfer_no, transfer_type, apply_date, expect_date, applicant, department, from_warehouse, to_warehouse, items, total_qty, status)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (transfer_no, transfer_type, apply_date, expect_date, applicant, dept, from_wh, to_wh, items, total_qty, status)
        )
    print(f"  已插入 {len(SIM_WAREHOUSE_TRANSFER)} 条调拨单")

    # 出库单
    for row in SIM_WAREHOUSE_OUTBOUND:
        suffix, outbound_type, warehouse, prov, city, dist, addr, day_offset, op, dept, items_json, total_qty, status = row
        outbound_no = f"CK{year}{str(suffix).zfill(4)}"
        outbound_time = (base_date + timedelta(days=day_offset)).strftime("%Y-%m-%d") + " 14:20"
        items = items_json.replace("{year}", str(year))

        execute_insert(
            """INSERT INTO sim_warehouse_outbound
               (outbound_no, outbound_type, warehouse, province, city, district, address, outbound_time, operator, department, items, total_qty, status)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (outbound_no, outbound_type, warehouse, prov, city, dist, addr, outbound_time, op, dept, items, total_qty, status)
        )
    print(f"  已插入 {len(SIM_WAREHOUSE_OUTBOUND)} 条出库单")

    # 省市区数据
    execute_many(
        "INSERT INTO sim_regions (province, city, district) VALUES (?, ?, ?)",
        SIM_REGIONS
    )
    print(f"  已插入 {len(SIM_REGIONS)} 条省市区数据")


# ============================================================
# 5. 供应商评分 (SupplierRating.vue)
# ============================================================

# 从 AVL 生成评分数据 (name, q_score, c_score, d_score, s_score, total, grade, is_editable)
SIM_SUPPLIER_RATING = [
    # 10家任务组 - 可编辑
    ("阳光生态农场", 95, 80, 90, 85, 90.5, "A", 1),
    ("优质农产品合作社", 85, 88, 85, 80, 85.3, "B", 1),
    ("绿野家庭农场", 70, 95, 65, 70, 73.0, "C", 1),
    ("丰收农业发展有限公司", 50, 70, 60, 60, 56.5, "D", 1),
    ("鲜美农庄", 88, 82, 80, 85, 84.5, "B", 1),
    ("大地之子农业科技", 92, 75, 88, 80, 87.3, "A", 1),
    ("田园乐生态农业", 45, 80, 50, 55, 51.5, "D", 1),
    ("四季青农场", 78, 75, 82, 88, 79.3, "C", 1),
    ("绿谷有机合作社", 65, 85, 70, 60, 69.0, "C", 1),
    ("新希望种植基地", 80, 80, 78, 75, 79.0, "C", 1),
    # 5家背景组 - 不可编辑
    ("厦门宏发包装厂", 95, 90, 95, 90, 93.5, "A", 0),
    ("顺风冷链物流", 98, 80, 98, 95, 95.3, "A", 0),
    ("东山水产养殖", 70, 80, 60, 65, 68.0, "C", 0),
    ("老王化肥厂", 40, 95, 50, 40, 48.5, "D", 0),
    ("永辉超市供应链", 90, 85, 85, 90, 87.5, "A", 0),
]


def init_sim_supplier_rating():
    """初始化供应商评分数据"""
    print("初始化 sim_supplier_rating...")

    execute_many(
        """INSERT INTO sim_supplier_rating
           (name, q_score, c_score, d_score, s_score, total, grade, is_editable)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        SIM_SUPPLIER_RATING
    )
    print(f"  已插入 {len(SIM_SUPPLIER_RATING)} 条供应商评分数据")


# ============================================================
# 6. 电子合同 (ElectronicContract.vue)
# ============================================================

# (contract_no_suffix, name, po_no_suffix, supplier, day_offset, status, items_json)
SIM_CONTRACTS = [
    # 待办合同
    (1, "有机蔬菜采购合同", 101, "阳光生态农场", -3, "pending",
     '[{"name":"有机生菜","spec":"500g/袋","qty":200,"unit":"袋","price":8.5,"total":1700}]'),
    (2, "包装材料采购合同", 102, "厦门宏发包装厂", -2, "pending",
     '[{"name":"纸箱","spec":"40*30*20cm","qty":500,"unit":"个","price":3.2,"total":1600}]'),
    (3, "禽蛋类采购合同", 103, "鲜美农庄", -1, "pending",
     '[{"name":"土鸡蛋","spec":"30枚/盒","qty":100,"unit":"盒","price":45,"total":4500}]'),
    # 历史归档
    (101, "有机西兰花采购合同", 201, "优质农产品合作社", -30, "done",
     '[{"name":"有机西兰花","spec":"500g/份","qty":300,"unit":"份","price":12,"total":3600}]'),
    (102, "冷链运输服务合同", None, "顺风冷链物流", -45, "done",
     '[{"name":"冷链运输","spec":"华南区域","qty":1,"unit":"年","price":50000,"total":50000}]'),
    (103, "水培蔬菜采购合同", 202, "大地之子农业科技", -60, "terminated",
     '[{"name":"水培生菜","spec":"300g/袋","qty":500,"unit":"袋","price":6,"total":3000}]'),
]


def init_sim_contracts():
    """初始化电子合同数据"""
    from datetime import datetime, timedelta
    print("初始化 sim_contracts...")

    year = datetime.now().year
    base_date = datetime.now().date()

    for row in SIM_CONTRACTS:
        suffix, name, po_suffix, supplier, day_offset, status, items = row
        contract_no = f"HT{year}{str(suffix).zfill(4)}"
        po_no = f"CG{year}{str(po_suffix).zfill(4)}" if po_suffix else None
        create_time = (base_date + timedelta(days=day_offset)).strftime("%Y-%m-%d") + " 10:30"
        archive_date = (base_date + timedelta(days=day_offset+5)).strftime("%Y-%m-%d") if status != 'pending' else None

        execute_insert(
            """INSERT INTO sim_contracts
               (contract_no, name, po_no, supplier, create_time, archive_date, status, items)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            (contract_no, name, po_no, supplier, create_time, archive_date, status, items)
        )

    print(f"  已插入 {len(SIM_CONTRACTS)} 条电子合同数据")


# ============================================================
# 7. 三单匹配 (ThreeWayMatch.vue)
# ============================================================

# (pay_id_suffix, order_id_suffix, supplier, item, spec, status, po_vendor, po_price, po_qty, po_total,
#  dn_vendor, dn_qty, remark, inv_vendor, inv_price, inv_qty, inv_total, has_trap, trap_type, correct_action)
SIM_THREE_WAY_MATCH = [
    # 待处理 - 有陷阱：数量不符
    (1, 101, "阳光生态农场", "有机西兰花", "500g/份", "pending",
     "阳光生态农场", 12.0, 300, 3600.0,
     "阳光生态农场", 280, "实收280份，短少20份",
     "阳光生态农场", 12.0, 300, 3600.0,
     1, "qty_mismatch", "suspend"),
    # 待处理 - 正常
    (2, 102, "优质农产品合作社", "有机生菜", "500g/袋", "pending",
     "优质农产品合作社", 8.5, 200, 1700.0,
     "优质农产品合作社", 200, None,
     "优质农产品合作社", 8.5, 200, 1700.0,
     0, None, "approve"),
    # 待处理 - 有陷阱：价格不符
    (3, 103, "鲜美农庄", "土鸡蛋", "30枚/盒", "pending",
     "鲜美农庄", 45.0, 100, 4500.0,
     "鲜美农庄", 100, None,
     "鲜美农庄", 48.0, 100, 4800.0,
     1, "price_mismatch", "reject"),
    # 已处理
    (4, 104, "厦门宏发包装厂", "纸箱", "40*30*20cm", "approved",
     "厦门宏发包装厂", 3.2, 500, 1600.0,
     "厦门宏发包装厂", 500, None,
     "厦门宏发包装厂", 3.2, 500, 1600.0,
     0, None, "approve"),
    (5, 105, "大地之子农业科技", "水培生菜", "300g/袋", "rejected",
     "大地之子农业科技", 6.0, 500, 3000.0,
     "大地之子农业科技", 480, "实收480袋",
     "大地之子农业科技", 6.0, 500, 3000.0,
     1, "qty_mismatch", "reject"),
]


def init_sim_three_way_match():
    """初始化三单匹配数据"""
    from datetime import datetime
    print("初始化 sim_three_way_match...")

    year = datetime.now().year

    for row in SIM_THREE_WAY_MATCH:
        (pay_suffix, order_suffix, supplier, item, spec, status,
         po_vendor, po_price, po_qty, po_total,
         dn_vendor, dn_qty, remark,
         inv_vendor, inv_price, inv_qty, inv_total,
         has_trap, trap_type, correct_action) = row

        pay_id = f"PAY{year}{str(pay_suffix).zfill(4)}"
        order_id = f"PO-{year}-{str(order_suffix).zfill(4)}"

        execute_insert(
            """INSERT INTO sim_three_way_match
               (pay_id, order_id, supplier, item, spec, status,
                po_vendor, po_price, po_qty, po_total,
                dn_vendor, dn_qty, remark,
                inv_vendor, inv_price, inv_qty, inv_total,
                has_trap, trap_type, correct_action)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (pay_id, order_id, supplier, item, spec, status,
             po_vendor, po_price, po_qty, po_total,
             dn_vendor, dn_qty, remark,
             inv_vendor, inv_price, inv_qty, inv_total,
             has_trap, trap_type, correct_action)
        )

    print(f"  已插入 {len(SIM_THREE_WAY_MATCH)} 条三单匹配数据")


# ============================================================
# 8. 供应商绩效 (SupplierPerformance.vue)
# ============================================================

SIM_SUPPLIER_PERFORMANCE = [
    {
        "supplier_code": "VEN-001",
        "supplier_name": "阳光生态农场",
        "quarter": "Q1",
        "delivery_log": json.dumps([
            {"date": "01-05", "order": "PO-001", "plan": "01-05", "actual": "01-05", "status": "准时"},
            {"date": "01-12", "order": "PO-008", "plan": "01-12", "actual": "01-13", "status": "延误"},
            {"date": "01-18", "order": "PO-015", "plan": "01-18", "actual": "01-18", "status": "准时"},
            {"date": "01-25", "order": "PO-022", "plan": "01-25", "actual": "01-25", "status": "准时"},
        ]),
        "delivery_on_time": 3,
        "delivery_delayed": 1,
        "qc_report": json.dumps([
            {"date": "01-05", "batch": "BT001", "result": "合格", "defect": None},
            {"date": "01-12", "batch": "BT002", "result": "合格", "defect": None},
            {"date": "01-18", "batch": "BT003", "result": "不合格", "defect": "农残超标"},
            {"date": "01-25", "batch": "BT004", "result": "合格", "defect": None},
        ]),
        "qc_passed": 3,
        "qc_failed": 1,
        "price_events": json.dumps([
            {"type": "采购单价", "value": "8.5元/kg", "trend": "稳定"},
            {"type": "服务响应", "value": "2小时", "trend": "良好"},
        ]),
        "monthly_scores": json.dumps([{"month": "1月", "score": 88}, {"month": "2月", "score": 92}, {"month": "3月", "score": 85}]),
        "std_delivery_rate": 75,
        "std_quality_rate": 75,
        "std_c_score": 80,
        "std_s_score": 85,
        "std_trends": json.dumps({"delivery": "稳定", "quality": "波动"})
    },
    {
        "supplier_code": "VEN-002",
        "supplier_name": "优质农产品合作社",
        "quarter": "Q1",
        "delivery_log": json.dumps([
            {"date": "01-06", "order": "PO-002", "plan": "01-06", "actual": "01-06", "status": "准时"},
            {"date": "01-15", "order": "PO-012", "plan": "01-15", "actual": "01-15", "status": "准时"},
        ]),
        "delivery_on_time": 2,
        "delivery_delayed": 0,
        "qc_report": json.dumps([
            {"date": "01-06", "batch": "BT101", "result": "合格", "defect": None},
            {"date": "01-15", "batch": "BT102", "result": "合格", "defect": None},
        ]),
        "qc_passed": 2,
        "qc_failed": 0,
        "price_events": json.dumps([
            {"type": "采购单价", "value": "7.2元/kg", "trend": "下降"},
        ]),
        "monthly_scores": json.dumps([{"month": "1月", "score": 90}, {"month": "2月", "score": 88}]),
        "std_delivery_rate": 100,
        "std_quality_rate": 100,
        "std_c_score": 88,
        "std_s_score": 80,
        "std_trends": json.dumps({"delivery": "优秀", "quality": "稳定"})
    },
]


def init_sim_supplier_performance():
    """初始化供应商绩效数据"""
    print("初始化 sim_supplier_performance...")

    for perf in SIM_SUPPLIER_PERFORMANCE:
        execute_insert(
            """INSERT INTO sim_supplier_performance
               (supplier_code, supplier_name, quarter,
                delivery_log, delivery_on_time, delivery_delayed,
                qc_report, qc_passed, qc_failed,
                price_events, monthly_scores,
                std_delivery_rate, std_quality_rate, std_c_score, std_s_score, std_trends)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (perf["supplier_code"], perf["supplier_name"], perf["quarter"],
             perf["delivery_log"], perf["delivery_on_time"], perf["delivery_delayed"],
             perf["qc_report"], perf["qc_passed"], perf["qc_failed"],
             perf["price_events"], perf["monthly_scores"],
             perf["std_delivery_rate"], perf["std_quality_rate"],
             perf["std_c_score"], perf["std_s_score"], perf["std_trends"])
        )

    print(f"  已插入 {len(SIM_SUPPLIER_PERFORMANCE)} 条供应商绩效数据")


# ============================================================
# 9. 配送管理模块
# ============================================================

# 配送订单 (order_no_suffix, order_type, channel, customer, address, day_offset, status, warehouse, items_json, audit_items_json)
SIM_DELIVERY_ORDERS = [
    (1, "TO", "电商平台", "张三", "广州市天河区软件园", -2, "pending", "华南分拨中心",
     '[{"name":"蜜柚干","qty":5,"unit":"箱"}]',
     '[{"item":"订单信息核对","status":"pending"},{"item":"库存锁定","status":"pending"},{"item":"配送安排","status":"pending"}]'),
    (2, "DO", "线下门店", "李四超市", "深圳市南山区科技园", -1, "audited", "华南分拨中心",
     '[{"name":"有机芥蓝","qty":20,"unit":"捆"}]',
     '[{"item":"订单信息核对","status":"pass"},{"item":"库存锁定","status":"pass"},{"item":"配送安排","status":"pass"}]'),
    (3, "TO", "电商平台", "王五", "上海市浦东新区陆家嘴", 0, "pending", "华东配送中心",
     '[{"name":"东山海产干货","qty":3,"unit":"盒"}]',
     '[{"item":"订单信息核对","status":"pending"},{"item":"库存锁定","status":"pending"},{"item":"配送安排","status":"pending"}]'),
    (4, "DO", "批发客户", "永辉超市", "杭州市西湖区文三路", 1, "pending", "华东配送中心",
     '[{"name":"云霄枇杷膏","qty":50,"unit":"瓶"},{"name":"名品水仙茶","qty":30,"unit":"罐"}]',
     '[{"item":"订单信息核对","status":"pending"},{"item":"库存锁定","status":"pending"},{"item":"配送安排","status":"pending"}]'),
    (5, "TO", "电商平台", "赵六", "北京市朝阳区望京", -3, "shipped", "华北集散中心",
     '[{"name":"蜜柚干","qty":2,"unit":"箱"}]',
     '[{"item":"订单信息核对","status":"pass"},{"item":"库存锁定","status":"pass"},{"item":"配送安排","status":"pass"}]'),
    (6, "DO", "线下门店", "盒马鲜生", "成都市武侯区天府三街", 0, "audited", "华中前置仓",
     '[{"name":"有机芥蓝","qty":100,"unit":"捆"}]',
     '[{"item":"订单信息核对","status":"pass"},{"item":"库存锁定","status":"pass"},{"item":"配送安排","status":"pass"}]'),
    (7, "TO", "电商平台", "孙七", "武汉市洪山区光谷", 1, "pending", "华中前置仓",
     '[{"name":"东山海产干货","qty":1,"unit":"盒"}]',
     '[{"item":"订单信息核对","status":"pending"},{"item":"库存锁定","status":"pending"},{"item":"配送安排","status":"pending"}]'),
    (8, "DO", "批发客户", "大润发", "西安市雁塔区小寨", -1, "shipped", "华北集散中心",
     '[{"name":"名品水仙茶","qty":100,"unit":"罐"}]',
     '[{"item":"订单信息核对","status":"pass"},{"item":"库存锁定","status":"pass"},{"item":"配送安排","status":"pass"}]'),
]


def init_sim_delivery_orders():
    """初始化配送订单数据"""
    from datetime import datetime, timedelta
    print("初始化 sim_delivery_orders...")

    year = datetime.now().year
    base_date = datetime.now().date()

    for row in SIM_DELIVERY_ORDERS:
        suffix, order_type, channel, customer, address, day_offset, status, warehouse, items, audit_items = row
        order_no = f"PS{year}{str(suffix).zfill(4)}"
        order_time = (base_date + timedelta(days=day_offset)).strftime("%Y-%m-%d") + " 08:30"
        delivery_time = (base_date + timedelta(days=day_offset+1)).strftime("%Y-%m-%d") + " 18:00"

        execute_insert(
            """INSERT INTO sim_delivery_orders
               (order_no, order_type, channel, customer, address, order_time, delivery_time, status, warehouse, items, audit_items)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (order_no, order_type, channel, customer, address, order_time, delivery_time, status, warehouse, items, audit_items)
        )

    print(f"  已插入 {len(SIM_DELIVERY_ORDERS)} 条配送订单数据")


# 拣货任务 (task_no_suffix, order_no_suffix, warehouse, picker, status, items_json)
SIM_PICKING_TASKS = [
    (1, 2, "华南分拨中心", "张师傅", "completed", '[{"name":"有机芥蓝","code":"YJJL-02","qty":20,"picked":20,"pos":"B-02-01"}]'),
    (2, 5, "华北集散中心", "李师傅", "completed", '[{"name":"蜜柚干","code":"MYG-01","qty":2,"picked":2,"pos":"A-01-02"}]'),
    (3, 6, "华中前置仓", "王师傅", "in_progress", '[{"name":"有机芥蓝","code":"YJJL-02","qty":100,"picked":50,"pos":"B-01-01"}]'),
    (4, 8, "华北集散中心", "赵师傅", "completed", '[{"name":"名品水仙茶","code":"ZZSXC-05","qty":100,"picked":100,"pos":"E-01-01"}]'),
    (5, 1, "华南分拨中心", None, "pending", '[{"name":"蜜柚干","code":"MYG-01","qty":5,"picked":0,"pos":"A-01-02"}]'),
    (6, 3, "华东配送中心", None, "pending", '[{"name":"东山海产干货","code":"DSHC-03","qty":3,"picked":0,"pos":"C-01-03"}]'),
    (7, 4, "华东配送中心", None, "pending", '[{"name":"云霄枇杷膏","code":"YXPP-04","qty":50,"picked":0,"pos":"D-02-01"},{"name":"名品水仙茶","code":"ZZSXC-05","qty":30,"picked":0,"pos":"E-02-01"}]'),
    (8, 7, "华中前置仓", None, "pending", '[{"name":"东山海产干货","code":"DSHC-03","qty":1,"picked":0,"pos":"C-01-01"}]'),
]


def init_sim_picking_tasks():
    """初始化拣货任务数据"""
    from datetime import datetime
    print("初始化 sim_picking_tasks...")

    year = datetime.now().year

    for row in SIM_PICKING_TASKS:
        task_suffix, order_suffix, warehouse, picker, status, items = row
        task_no = f"JH{year}{str(task_suffix).zfill(4)}"
        order_no = f"PS{year}{str(order_suffix).zfill(4)}"

        execute_insert(
            """INSERT INTO sim_picking_tasks (task_no, order_no, warehouse, picker, status, items)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (task_no, order_no, warehouse, picker, status, items)
        )

    print(f"  已插入 {len(SIM_PICKING_TASKS)} 条拣货任务数据")


# 配送调度 (dispatch_no_suffix, cargo, customer, address, day_offset, status, anomaly_reason, loading_done, delivering_done, signed_done)
SIM_DISPATCH_ORDERS = [
    (1, "有机芥蓝 x20捆", "李四超市", "深圳市南山区科技园", -1, "signed", None, 1, 1, 1),
    (2, "蜜柚干 x2箱", "赵六", "北京市朝阳区望京", -2, "delivering", None, 1, 0, 0),
    (3, "名品水仙茶 x100罐", "大润发", "西安市雁塔区小寨", 0, "loading", None, 0, 0, 0),
    (4, "有机芥蓝 x100捆", "盒马鲜生", "成都市武侯区天府三街", 1, "pending", None, 0, 0, 0),
    (5, "蜜柚干 x5箱", "张三", "广州市天河区软件园", 2, "pending", None, 0, 0, 0),
    (6, "东山海产干货 x3盒", "王五", "上海市浦东新区陆家嘴", 2, "pending", None, 0, 0, 0),
    (7, "混合货物", "永辉超市", "杭州市西湖区文三路", 3, "pending", None, 0, 0, 0),
    (8, "东山海产干货 x1盒", "孙七", "武汉市洪山区光谷", 3, "exception", "客户拒收", 1, 1, 0),
]


def init_sim_dispatch_orders():
    """初始化配送调度数据"""
    from datetime import datetime, timedelta
    print("初始化 sim_dispatch_orders...")

    year = datetime.now().year
    base_date = datetime.now().date()

    for row in SIM_DISPATCH_ORDERS:
        suffix, cargo, customer, address, day_offset, status, anomaly, loading, delivering, signed = row
        dispatch_no = f"PS{year}{str(suffix).zfill(4)}"
        dispatch_time = (base_date + timedelta(days=day_offset)).strftime("%Y-%m-%d") + " 14:00"

        execute_insert(
            """INSERT INTO sim_dispatch_orders
               (dispatch_no, cargo, customer, address, dispatch_time, status, anomaly_reason, loading_done, delivering_done, signed_done)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (dispatch_no, cargo, customer, address, dispatch_time, status, anomaly, loading, delivering, signed)
        )

    print(f"  已插入 {len(SIM_DISPATCH_ORDERS)} 条配送调度数据")


# ============================================================
# 10. 生产计划模块补充
# ============================================================

# 计划产品
SIM_PLAN_PRODUCTS = [
    ("Ct95221", "经典风味·农家优选礼盒", "礼盒", "套"),
    ("Ct95222", "黄金砂糖橘·如意分享装", "水果", "件"),
    ("Ct95223", "智利进口车厘子 (双J双斤装)", "进口水果", "箱"),
    ("Ct95224", "农家土鸡蛋·五谷杂粮组合", "禽蛋", "套"),
    ("Ct95225", "团圆福气全家欢蔬菜大礼包", "蔬菜", "盒"),
    ("Ct95226", "精选有机时令蔬菜篮 (8味)", "有机蔬菜", "套"),
    ("Ct95227", "蜜香红柚·红红火火礼盒", "水果", "盒"),
    ("Ct95228", "半成品净菜组合", "净菜", "箱"),
    ("Ct95229", "农家粗粮杂粮大礼包", "粮油", "套"),
    ("Ct95230", "野生干货菌菇礼包", "干货", "盒"),
]


def init_sim_plan_products():
    """初始化计划产品数据"""
    print("初始化 sim_plan_products...")

    execute_many(
        "INSERT INTO sim_plan_products (product_code, product_name, category, unit) VALUES (?, ?, ?, ?)",
        SIM_PLAN_PRODUCTS
    )
    print(f"  已插入 {len(SIM_PLAN_PRODUCTS)} 条计划产品数据")


# 旧的预测数据已移动到下方，重新定义为 T1-T5 格式


SIM_PLAN_FORECAST = [
    ("Ct95221", "经典风味·农家优选礼盒", "盒", 1850, 2135, 2500, 2625, 1888),
    ("Ct95222", "黄金砂糖橘·如意分享装", "件", 1256, 1525, 1875, 2353, 1920),
    ("Ct95223", "智利进口车厘子 (双J双斤装)", "箱", 510, 708, 912, 905, 1140),
    ("Ct95224", "农家土鸡蛋·五谷杂粮组合", "套", 1920, 1850, 1672, 1515, 1623),
    ("Ct95225", "团圆福气全家欢蔬菜大礼包", "盒", 2125, 2434, 2155, 2063, 2224),
    ("Ct95226", "精选有机时令蔬菜篮 (8味)", "套", 705, 1125, 952, 1050, 1125),
    ("Ct95227", "蜜香红柚·红红火火礼盒", "盒", 850, 1155, 1210, 1250, 950),
    ("Ct95228", "半成品净菜组合", "箱", 3262, 3325, 2922, 2500, 1955),
    ("Ct95229", "农家粗粮杂粮大礼包", "套", 1288, 1344, 1524, 1620, 1700),
    ("Ct95230", "野生干货菌菇礼包", "盒", 82, 152, 200, 150, 140),
]


def init_sim_plan_forecast():
    """初始化预测数据（改为T1-T5时段格式）"""
    print("初始化 sim_plan_forecast...")

    execute_many(
        """INSERT INTO sim_plan_forecast
           (product_code, product_name, unit, t1, t2, t3, t4, t5)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        SIM_PLAN_FORECAST
    )
    print(f"  已插入 {len(SIM_PLAN_FORECAST)} 条预测数据")


# 区域市场分布数据 (PlanRequirement.vue: distributionData)
SIM_PLAN_DISTRIBUTION = [
    ("Ct95221", "经典风味·农家优选礼盒", "广州中心仓", "50%", "200 盒", "0.5 天", "否"),
    ("Ct95221", "经典风味·农家优选礼盒", "深圳分仓", "30%", "100 盒", "1.0 天", "否"),
    ("Ct95221", "经典风味·农家优选礼盒", "上海分仓", "20%", "50 盒", "0.5 天", "否"),
    ("Ct95222", "黄金砂糖橘·如意分享装", "广州中心仓", "35%", "400 盒", "0.5 天", "否"),
    ("Ct95222", "黄金砂糖橘·如意分享装", "深圳分仓", "25%", "280 盒", "1.0 天", "否"),
    ("Ct95222", "黄金砂糖橘·如意分享装", "上海分仓", "20%", "200 盒", "0.5 天", "否"),
    ("Ct95222", "黄金砂糖橘·如意分享装", "北京分仓", "20%", "180 盒", "0.5 天", "否"),
    ("Ct95223", "智利进口车厘子 (双J双斤装)", "广州中心仓", "45%", "120 盒", "0.5 天", "是"),
    ("Ct95223", "智利进口车厘子 (双J双斤装)", "深圳分仓", "35%", "80 盒", "1.0 天", "是"),
    ("Ct95223", "智利进口车厘子 (双J双斤装)", "上海分仓", "20%", "50 盒", "0.5 天", "是"),
    ("Ct95224", "农家土鸡蛋·五谷杂粮组合", "广州中心仓", "30%", "150 盒", "0.5 天", "否"),
    ("Ct95224", "农家土鸡蛋·五谷杂粮组合", "杭州分仓", "30%", "120 盒", "1.5 天", "否"),
    ("Ct95224", "农家土鸡蛋·五谷杂粮组合", "深圳分仓", "20%", "80 盒", "1.0 天", "否"),
    ("Ct95224", "农家土鸡蛋·五谷杂粮组合", "成都分仓", "20%", "60 盒", "1.5 天", "否"),
    ("Ct95225", "团圆福气全家欢蔬菜大礼包", "广州中心仓", "40%", "100 盒", "0.5 天", "是"),
    ("Ct95225", "团圆福气全家欢蔬菜大礼包", "深圳分仓", "30%", "80 盒", "1.0 天", "是"),
    ("Ct95225", "团圆福气全家欢蔬菜大礼包", "上海分仓", "30%", "60 盒", "0.5 天", "是"),
    ("Ct95226", "精选有机时令蔬菜篮 (8味)", "深圳分仓", "40%", "80 盒", "1.0 天", "是"),
    ("Ct95226", "精选有机时令蔬菜篮 (8味)", "广州中心仓", "30%", "60 盒", "0.5 天", "是"),
    ("Ct95226", "精选有机时令蔬菜篮 (8味)", "上海分仓", "15%", "30 盒", "0.5 天", "是"),
    ("Ct95226", "精选有机时令蔬菜篮 (8味)", "武汉分仓", "15%", "30 盒", "0.8 天", "是"),
    ("Ct95227", "蜜香红柚·红红火火礼盒", "北京分仓", "40%", "300 盒", "0.5 天", "否"),
    ("Ct95227", "蜜香红柚·红红火火礼盒", "深圳分仓", "30%", "200 盒", "0.8 天", "否"),
    ("Ct95227", "蜜香红柚·红红火火礼盒", "广州中心仓", "30%", "150 盒", "1.0 天", "否"),
    ("Ct95228", "半成品净菜组合", "广州中心仓", "50%", "50 盒", "0.5 天", "是"),
    ("Ct95228", "半成品净菜组合", "深圳分仓", "25%", "30 盒", "1.0 天", "是"),
    ("Ct95228", "半成品净菜组合", "上海分仓", "25%", "20 盒", "0.5 天", "是"),
    ("Ct95229", "农家粗粮杂粮大礼包", "杭州分仓", "30%", "200 盒", "0.5 天", "否"),
    ("Ct95229", "农家粗粮杂粮大礼包", "广州中心仓", "30%", "150 盒", "1.5 天", "否"),
    ("Ct95229", "农家粗粮杂粮大礼包", "深圳分仓", "20%", "100 盒", "1.0 天", "否"),
    ("Ct95229", "农家粗粮杂粮大礼包", "西安分仓", "20%", "80 盒", "2.0 天", "否"),
    ("Ct95230", "野生干货菌菇礼包", "广州中心仓", "40%", "180 盒", "0.5 天", "否"),
    ("Ct95230", "野生干货菌菇礼包", "深圳分仓", "20%", "100 盒", "1.0 天", "否"),
    ("Ct95230", "野生干货菌菇礼包", "上海分仓", "20%", "80 盒", "0.5 天", "否"),
    ("Ct95230", "野生干货菌菇礼包", "南京分仓", "20%", "60 盒", "1.0 天", "否"),
]


def init_sim_plan_distribution():
    """初始化区域市场分布数据"""
    print("初始化 sim_plan_distribution...")

    execute_many(
        """INSERT INTO sim_plan_distribution
           (product_code, product_name, destination, weight, stock, transport_time, cold_chain)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        SIM_PLAN_DISTRIBUTION
    )
    print(f"  已插入 {len(SIM_PLAN_DISTRIBUTION)} 条区域分布数据")


# 时段需求数据 (PlanRequirement.vue: demandDataByTime)
# 前端字段: code, name, demand, unit, capacity, speed
# 数据结构: (product_code, product_name, time_period, channel, demand, unit, capacity, speed, safety_stock)
# 只存储 T1 和 T7 作为基础数据，其他时段前端动态生成
SIM_PLAN_DEMAND = [
    # T1 时段（10条产品）
    ("Ct95221", "经典风味·农家优选礼盒", "T1", "线上", 1850, "盒", "2000套/天", "250套/小时", 200),
    ("Ct95222", "黄金砂糖橘·如意分享装", "T1", "线上", 1256, "件", "3000件/天", "375件/小时", 300),
    ("Ct95223", "智利进口车厘子 (双J双斤装)", "T1", "线上", 510, "箱", "1600箱/天", "200箱/小时", 160),
    ("Ct95224", "农家土鸡蛋·五谷杂粮组合", "T1", "线上", 1920, "套", "3640套/天", "455套/小时", 364),
    ("Ct95225", "团圆福气全家欢蔬菜大礼包", "T1", "线上", 2125, "盒", "3504盒/天", "438盒/小时", 350),
    ("Ct95226", "精选有机时令蔬菜篮 (8味)", "T1", "线上", 705, "套", "1600套/天", "200套/小时", 160),
    ("Ct95227", "蜜香红柚·红红火火礼盒", "T1", "线上", 850, "盒", "960盒/天", "120盒/小时", 96),
    ("Ct95228", "半成品净菜组合", "T1", "线上", 3262, "箱", "2400箱/天", "300箱/小时", 240),
    ("Ct95229", "农家粗粮杂粮大礼包", "T1", "线上", 1288, "套", "1200套/天", "150套/小时", 120),
    ("Ct95230", "野生干货菌菇礼包", "T1", "线上", 82, "盒", "800盒/天", "100盒/小时", 80),
    # T7 时段（10条产品）
    ("Ct95221", "经典风味·农家优选礼盒", "T7", "线上", 2500, "盒", "2000套/天", "250套/小时", 200),
    ("Ct95222", "黄金砂糖橘·如意分享装", "T7", "线上", 1875, "件", "3000件/天", "375件/小时", 300),
    ("Ct95223", "智利进口车厘子 (双J双斤装)", "T7", "线上", 912, "箱", "1600箱/天", "200箱/小时", 160),
    ("Ct95224", "农家土鸡蛋·五谷杂粮组合", "T7", "线上", 1672, "套", "3640套/天", "455套/小时", 364),
    ("Ct95225", "团圆福气全家欢蔬菜大礼包", "T7", "线上", 2155, "盒", "3504盒/天", "438盒/小时", 350),
    ("Ct95226", "精选有机时令蔬菜篮 (8味)", "T7", "线上", 952, "套", "1600套/天", "200套/小时", 160),
    ("Ct95227", "蜜香红柚·红红火火礼盒", "T7", "线上", 1210, "盒", "960盒/天", "120盒/小时", 96),
    ("Ct95228", "半成品净菜组合", "T7", "线上", 2922, "箱", "2400箱/天", "300箱/小时", 240),
    ("Ct95229", "农家粗粮杂粮大礼包", "T7", "线上", 1524, "套", "1200套/天", "150套/小时", 120),
    ("Ct95230", "野生干货菌菇礼包", "T7", "线上", 200, "盒", "800盒/天", "100盒/小时", 80),
]


def init_sim_plan_demand():
    """初始化时段需求数据"""
    print("初始化 sim_plan_demand...")

    execute_many(
        """INSERT INTO sim_plan_demand
           (product_code, product_name, time_period, channel, demand, unit, capacity, speed, safety_stock)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        SIM_PLAN_DEMAND
    )
    print(f"  已插入 {len(SIM_PLAN_DEMAND)} 条时段需求数据")


# 生产计划数据 (plan_no_suffix, product_code, product_name, plan_qty, start_offset, end_offset, status)
SIM_PRODUCTION_PLANS = [
    (1, "Ct95221", "经典风味·农家优选礼盒", 2500, -2, 4, "in_progress"),
    (2, "Ct95222", "黄金砂糖橘·如意分享装", 1875, -2, 3, "completed"),
    (3, "Ct95223", "智利进口车厘子 (双J双斤装)", 912, 0, 5, "in_progress"),
    (4, "Ct95225", "团圆福气全家欢蔬菜大礼包", 2155, -3, 2, "completed"),
    (5, "Ct95228", "半成品净菜组合", 2922, 1, 7, "in_progress"),
    (6, "Ct95229", "农家粗粮杂粮大礼包", 1955, 2, 8, "confirmed"),
    (7, "Ct95230", "野生干货菌菇礼包", 140, 3, 6, "confirmed"),
]


def init_sim_production_plan():
    """初始化生产计划数据"""
    from datetime import datetime, timedelta
    print("初始化 sim_production_plan...")

    year = datetime.now().year
    base_date = datetime.now().date()

    for row in SIM_PRODUCTION_PLANS:
        suffix, product_code, product_name, plan_qty, start_offset, end_offset, status = row
        plan_no = f"SCP{year}{str(suffix).zfill(4)}"
        start_date = (base_date + timedelta(days=start_offset)).strftime("%Y-%m-%d")
        end_date = (base_date + timedelta(days=end_offset)).strftime("%Y-%m-%d")

        execute_insert(
            """INSERT INTO sim_production_plan
               (plan_no, product_code, product_name, plan_qty, start_date, end_date, status)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (plan_no, product_code, product_name, plan_qty, start_date, end_date, status)
        )

    print(f"  已插入 {len(SIM_PRODUCTION_PLANS)} 条生产计划数据")


# 工单数据 (work_order_no_suffix, plan_id, product_code, product_name, plan_qty, actual_qty, start_offset, end_offset, work_center, status)
SIM_WORK_ORDERS = [
    (1, 1, "Ct95221", "经典风味·农家优选礼盒", 2500, 2100, 0, 4, "包装车间A", "in_progress"),
    (2, 2, "Ct95222", "黄金砂糖橘·如意分享装", 1875, 1875, 0, 3, "分拣车间B", "completed"),
    (3, 3, "Ct95223", "智利进口车厘子 (双J双斤装)", 912, 750, 1, 5, "冷库车间C", "in_progress"),
    (4, 4, "Ct95225", "团圆福气全家欢蔬菜大礼包", 2155, 2155, -1, 2, "包装车间A", "completed"),
    (5, 5, "Ct95228", "半成品净菜组合", 2922, 1500, 2, 7, "净菜车间D", "in_progress"),
    (6, 6, "Ct95229", "农家粗粮杂粮大礼包", 1955, 0, 3, 8, "包装车间B", "draft"),
    (7, 7, "Ct95230", "野生干货菌菇礼包", 140, 0, 4, 6, "干货车间E", "confirmed"),
]


def init_sim_work_orders():
    """初始化工单数据"""
    from datetime import datetime, timedelta
    print("初始化 sim_work_orders...")

    year = datetime.now().year
    base_date = datetime.now().date()

    for row in SIM_WORK_ORDERS:
        suffix, plan_id, product_code, product_name, plan_qty, actual_qty, start_offset, end_offset, work_center, status = row
        work_order_no = f"WO{year}{str(suffix).zfill(4)}"
        start_date = (base_date + timedelta(days=start_offset)).strftime("%Y-%m-%d")
        end_date = (base_date + timedelta(days=end_offset)).strftime("%Y-%m-%d")

        execute_insert(
            """INSERT INTO sim_work_orders
               (work_order_no, plan_id, product_code, product_name, plan_qty, actual_qty, start_date, end_date, work_center, status)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (work_order_no, plan_id, product_code, product_name, plan_qty, actual_qty, start_date, end_date, work_center, status)
        )

    print(f"  已插入 {len(SIM_WORK_ORDERS)} 条工单数据")


def init_all_sim_data():
    """初始化所有模拟数据"""
    print("\n=== 开始初始化模拟数据 (sim_*) ===\n")

    # 供应商模块
    init_sim_supplier_audit()
    init_sim_supplier_avl()
    init_sim_rfi()
    init_sim_supplier_rating()
    init_sim_contracts()
    init_sim_three_way_match()
    init_sim_supplier_performance()

    # 生产计划模块
    init_sim_dashboard()
    init_sim_plan_products()
    init_sim_plan_forecast()
    init_sim_plan_distribution()
    init_sim_plan_demand()
    init_sim_production_plan()  # 必须在工单之前初始化
    init_sim_work_orders()

    # 仓储管理模块
    init_sim_warehouse()

    # 配送管理模块
    init_sim_delivery_orders()
    init_sim_picking_tasks()
    init_sim_dispatch_orders()

    print("\n=== 模拟数据初始化完成 ===\n")


if __name__ == "__main__":
    init_all_sim_data()
