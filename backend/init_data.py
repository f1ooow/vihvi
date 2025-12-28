"""
数据库初始化脚本 - 包含所有固定数据和生成的农副产品数据
v1.1 - 修复订单主表+明细表分离插入
"""
import random
from datetime import datetime, timedelta
from database import execute_many, execute_query

# =====================================================
# 固定数据 - 不可修改（老师出题依据）
# =====================================================

# 供应商数据（项目3固定，15家）
SUPPLIERS = [
    ("VEN-001", "漳州海源水产有限公司", "水产品", "林建华", 500, "2015-03-15", "福建省漳州市龙海区海澄镇", "龙海区", "0596-6812345", "海鲜干货、鱼干、虾干", "A", "合格", 92, 88, 90, 85, "ISO9001,HACCP", None),
    ("VEN-002", "漳浦县绿源农业发展公司", "果蔬", "张明辉", 800, "2012-06-20", "福建省漳州市漳浦县绥安镇", "漳浦县", "0596-3212345", "时令蔬菜、水果", "A", "合格", 90, 92, 88, 90, "绿色食品认证", None),
    ("VEN-003", "福建闽南食品加工厂", "加工食品", "陈志强", 1200, "2008-09-10", "福建省漳州市芗城区金峰开发区", "芗城区", "0596-2512345", "罐头食品、调味品", "B", "合格", 85, 80, 82, 78, "QS认证", None),
    ("VEN-004", "东山县海鲜批发市场", "水产品", "吴国平", 300, "2018-01-25", "福建省漳州市东山县铜陵镇", "东山县", "0596-5612345", "活海鲜、冷冻海鲜", "A", "合格", 88, 90, 92, 88, "HACCP", None),
    ("VEN-005", "南靖县茶叶合作社", "茶叶", "黄德发", 200, "2016-04-08", "福建省漳州市南靖县书洋镇", "南靖县", "0596-7812345", "铁观音、白芽奇兰", "B", "合格", 82, 85, 80, 88, "有机认证", None),
    ("VEN-006", "云霄县果蔬配送中心", "果蔬", "李秀英", 450, "2014-11-30", "福建省漳州市云霄县云陵镇", "云霄县", "0596-8512345", "枇杷、杨梅、蔬菜", "B", "合格", 80, 82, 85, 80, "绿色食品认证", None),
    ("VEN-007", "诏安县粮油贸易公司", "粮油", "王建国", 600, "2010-07-15", "福建省漳州市诏安县南诏镇", "诏安县", "0596-3612345", "大米、食用油、面粉", "A", "合格", 90, 88, 86, 92, "ISO9001", None),
    ("VEN-008", "平和县蜜柚产业园", "水果", "谢志远", 1500, "2005-02-28", "福建省漳州市平和县小溪镇", "平和县", "0596-5312345", "琯溪蜜柚、红心柚", "A", "合格", 95, 92, 90, 94, "地理标志产品", None),
    ("VEN-009", "华安县山珍特产公司", "山珍", "郑文杰", 280, "2017-08-12", "福建省漳州市华安县华丰镇", "华安县", "0596-7512345", "竹笋、香菇、木耳", "B", "合格", 78, 80, 76, 82, "有机认证", None),
    ("VEN-010", "长泰县禽蛋养殖场", "禽蛋", "刘美玲", 350, "2013-05-20", "福建省漳州市长泰区岩溪镇", "长泰区", "0596-8212345", "土鸡蛋、鸭蛋、鹌鹑蛋", "B", "合格", 84, 86, 82, 80, "无公害认证", None),
    ("VEN-011", "漳州市调味品批发商行", "调味品", "周建明", 180, "2019-03-05", "福建省漳州市龙文区蓝田开发区", "龙文区", "0596-2912345", "酱油、醋、料酒", "C", "合格", 72, 75, 70, 68, "QS认证", "近期有2次交货延迟"),
    ("VEN-102", "漳浦县冷链物流公司", "物流服务", "杨志华", 2000, "2011-10-18", "福建省漳州市漳浦县旧镇", "漳浦县", "0596-3312345", "冷链运输、仓储", "A", "合格", 88, 90, 94, 86, "冷链资质", None),
    ("VEN-201", "东山海产品深加工厂", "加工食品", "蔡国荣", 850, "2009-04-22", "福建省漳州市东山县西埔镇", "东山县", "0596-5712345", "鱼丸、虾滑、海鲜酱", "B", "合格", 80, 78, 82, 76, "HACCP,ISO22000", None),
    ("VEN-803", "九龙江水产养殖基地", "水产品", "林海涛", 680, "2016-09-08", "福建省漳州市芗城区浦南镇", "芗城区", "0596-2612345", "淡水鱼、河虾、田螺", "B", "待审核", 0, 0, 0, 0, None, "新供应商，资质审核中"),
    ("VEN-905", "闽南农产品电商公司", "综合", "许志鹏", 150, "2020-06-30", "福建省漳州市芗城区", "芗城区", "0596-2812345", "各类农产品电商", "C", "观察", 65, 60, 68, 62, None, "配送时效不稳定，需持续观察"),
]

# 客户数据（项目5固定，20家）
CUSTOMERS = [
    ("A01", "永辉超市（万达店）", "大型超市", "漳州市芗城区万达广场B1层", "芗城区", 117.6498, 24.5127, "08:00-20:00", 180, "冷链配送", "0596-2881001"),
    ("A02", "新华都超市（龙文店）", "大型超市", "漳州市龙文区龙文路88号", "龙文区", 117.6825, 24.5089, "09:00-21:00", 150, "定时配送", "0596-2882002"),
    ("A03", "沃尔玛（九龙城店）", "大型超市", "漳州市芗城区九龙城购物中心", "芗城区", 117.6378, 24.5198, "08:30-22:00", 220, "冷链配送", "0596-2883003"),
    ("A04", "大润发（芗城店）", "大型超市", "漳州市芗城区新华东路168号", "芗城区", 117.6612, 24.5156, "08:00-22:00", 200, "定时配送", "0596-2884004"),
    ("A05", "麦德龙（开发区店）", "批发超市", "漳州市龙文区蓝田开发区", "龙文区", 117.7125, 24.4956, "07:00-21:00", 300, "大宗配送", "0596-2885005"),
    ("B01", "漳州宾馆", "酒店", "漳州市芗城区胜利东路18号", "芗城区", 117.6456, 24.5089, "06:00-14:00", 80, "每日鲜配", "0596-2101001"),
    ("B02", "明珠大酒店", "酒店", "漳州市芗城区南昌路128号", "芗城区", 117.6523, 24.5134, "06:00-14:00", 65, "每日鲜配", "0596-2102002"),
    ("B03", "悦华酒店", "酒店", "漳州市龙文区九龙大道288号", "龙文区", 117.6912, 24.5012, "06:00-14:00", 95, "冷链配送", "0596-2103003"),
    ("B04", "万达嘉华酒店", "酒店", "漳州市芗城区万达广场", "芗城区", 117.6502, 24.5125, "05:30-14:00", 110, "冷链配送", "0596-2104004"),
    ("C01", "闽南师大食堂", "学校食堂", "漳州市芗城区闽南师范大学", "芗城区", 117.6234, 24.5267, "05:00-08:00", 350, "大宗配送", "0596-2201001"),
    ("C02", "漳州一中食堂", "学校食堂", "漳州市芗城区新华西路", "芗城区", 117.6389, 24.5178, "05:00-08:00", 280, "大宗配送", "0596-2202002"),
    ("C03", "漳州职业技术学院", "学校食堂", "漳州市龙文区蓝田开发区", "龙文区", 117.7056, 24.4878, "05:00-08:00", 420, "大宗配送", "0596-2203003"),
    ("C04", "龙海一中食堂", "学校食堂", "漳州市龙海区石码镇", "龙海区", 117.8123, 24.4534, "05:00-08:00", 260, "定时配送", "0596-2204004"),
    ("D01", "海底捞（万达店）", "连锁餐饮", "漳州市芗城区万达广场3层", "芗城区", 117.6495, 24.5130, "09:00-22:00", 120, "每日鲜配", "0596-2301001"),
    ("D02", "肯德基（新华店）", "连锁餐饮", "漳州市芗城区新华东路", "芗城区", 117.6567, 24.5145, "07:00-23:00", 50, "定时配送", "0596-2302002"),
    ("D03", "必胜客（九龙城店）", "连锁餐饮", "漳州市芗城区九龙城", "芗城区", 117.6382, 24.5195, "10:00-22:00", 45, "定时配送", "0596-2303003"),
    ("D04", "星巴克（万达店）", "连锁餐饮", "漳州市芗城区万达广场1层", "芗城区", 117.6500, 24.5128, "08:00-22:00", 30, "定时配送", "0596-2304004"),
    ("E01", "芗城区机关食堂", "企事业单位", "漳州市芗城区政府大院", "芗城区", 117.6478, 24.5167, "06:00-09:00", 150, "定时配送", "0596-2401001"),
    ("E02", "漳州市医院食堂", "医院食堂", "漳州市芗城区胜利西路", "芗城区", 117.6345, 24.5098, "05:00-19:00", 200, "每日鲜配", "0596-2402002"),
    ("E03", "龙文区政务中心", "企事业单位", "漳州市龙文区龙文路", "龙文区", 117.6834, 24.5078, "06:00-09:00", 80, "定时配送", "0596-2403003"),
]

# 运输方式（项目5固定）
TRANSPORT_MODES = [
    ("冷藏车", 3.5, 60, 0.5, "每日3班", "温控精准，适合短途", "主要用于市内及周边县区配送"),
    ("冷藏集装箱", 2.0, 40, 0.8, "每周5班", "容量大，成本低", "适合大批量跨区域运输"),
    ("保温箱+普通货车", 1.5, 70, 2.0, "随时调度", "灵活机动", "适合小批量紧急配送"),
    ("铁路冷链", 1.2, 80, 0.3, "每日1班", "成本最低，损耗小", "适合超远距离运输"),
]

# 禁行区域（项目5固定，4个）
RESTRICTION_ZONES = [
    ("RZ01", "芗城区核心商圈", "7:00-9:00,17:00-19:00", "货车限行", '[[[117.645,24.512],[117.655,24.512],[117.655,24.520],[117.645,24.520]]]', "#ff0000", "早晚高峰禁止货车通行"),
    ("RZ02", "龙文区政务中心周边", "8:00-18:00", "大型货车限行", '[[[117.680,24.505],[117.690,24.505],[117.690,24.515],[117.680,24.515]]]', "#ff6600", "工作时间大货车绕行"),
    ("RZ03", "万达广场商圈", "10:00-22:00", "货车限行", '[[[117.647,24.510],[117.653,24.510],[117.653,24.516],[117.647,24.516]]]', "#ff3300", "营业时间货车限行"),
    ("RZ04", "闽南师大校区", "6:00-22:00", "货车限行", '[[[117.620,24.524],[117.628,24.524],[117.628,24.530],[117.620,24.530]]]', "#cc0000", "校区内禁止货车"),
]

# 拥堵路段（项目5固定，10条）
CONGESTION_SEGMENTS = [
    ("CS01", "胜利东路", "早高峰", "[[117.6400,24.5100],[117.6550,24.5100]]", "117.6400,24.5100", "117.6550,24.5100", "严重", 2.8, "上班车流量大"),
    ("CS02", "新华东路", "早高峰", "[[117.6500,24.5150],[117.6680,24.5150]]", "117.6500,24.5150", "117.6680,24.5150", "严重", 2.5, "学校路段"),
    ("CS03", "南昌路", "早高峰", "[[117.6480,24.5080],[117.6580,24.5180]]", "117.6480,24.5080", "117.6580,24.5180", "中度", 1.8, "住宅区出行"),
    ("CS04", "延安北路", "早高峰", "[[117.6450,24.5200],[117.6450,24.5350]]", "117.6450,24.5200", "117.6450,24.5350", "中度", 2.0, "主干道车流"),
    ("CS05", "九龙大道", "早高峰", "[[117.6800,24.4950],[117.7000,24.5050]]", "117.6800,24.4950", "117.7000,24.5050", "中度", 1.9, "跨区通勤"),
    ("CS06", "胜利西路", "晚高峰", "[[117.6200,24.5100],[117.6400,24.5100]]", "117.6200,24.5100", "117.6400,24.5100", "严重", 2.6, "下班返程"),
    ("CS07", "龙文路", "晚高峰", "[[117.6750,24.5050],[117.6900,24.5100]]", "117.6750,24.5050", "117.6900,24.5100", "中度", 2.2, "商业区下班"),
    ("CS08", "万达周边", "晚高峰", "[[117.6450,24.5100],[117.6550,24.5150]]", "117.6450,24.5100", "117.6550,24.5150", "严重", 3.0, "购物人流"),
    ("CS09", "漳华路", "晚高峰", "[[117.6300,24.5000],[117.6500,24.5000]]", "117.6300,24.5000", "117.6500,24.5000", "中度", 1.7, "过境车辆"),
    ("CS10", "水仙大街", "晚高峰", "[[117.6550,24.5200],[117.6700,24.5200]]", "117.6550,24.5200", "117.6700,24.5200", "中度", 1.8, "餐饮街区"),
]

# 物料BOM（项目2固定，20条）
MATERIALS = [
    ("WL001", "鲜虾仁", "500g/袋", "袋", 45.00, 200, 500, 2000, 800, 3),
    ("WL002", "鱼糜", "1kg/袋", "袋", 28.00, 300, 800, 3000, 1200, 2),
    ("WL003", "淀粉", "25kg/袋", "袋", 85.00, 50, 150, 500, 200, 5),
    ("WL004", "食盐", "500g/袋", "袋", 3.00, 100, 300, 1000, 400, 7),
    ("WL005", "味精", "1kg/袋", "袋", 18.00, 30, 100, 300, 120, 5),
    ("WL006", "白糖", "50kg/袋", "袋", 180.00, 20, 60, 200, 80, 7),
    ("WL007", "酱油", "5L/桶", "桶", 35.00, 40, 120, 400, 160, 5),
    ("WL008", "料酒", "2.5L/瓶", "瓶", 22.00, 25, 80, 250, 100, 5),
    ("WL009", "葱姜蒜", "混合/kg", "公斤", 12.00, 80, 200, 800, 300, 2),
    ("WL010", "包装袋", "100个/包", "包", 25.00, 150, 400, 1500, 600, 10),
    ("WL011", "包装盒", "50个/箱", "箱", 120.00, 60, 180, 600, 240, 10),
    ("WL012", "冰袋", "200g/个", "个", 1.50, 500, 1500, 5000, 2000, 7),
    ("WL013", "保鲜膜", "300m/卷", "卷", 28.00, 30, 100, 300, 120, 14),
    ("WL014", "蛋清", "500g/袋", "袋", 15.00, 100, 300, 1000, 400, 2),
    ("WL015", "胡椒粉", "500g/袋", "袋", 45.00, 10, 30, 100, 40, 30),
    ("WL016", "五香粉", "500g/袋", "袋", 38.00, 8, 25, 80, 32, 30),
    ("WL017", "辣椒粉", "500g/袋", "袋", 32.00, 15, 45, 150, 60, 30),
    ("WL018", "鸡精", "1kg/袋", "袋", 28.00, 20, 60, 200, 80, 14),
    ("WL019", "芝麻油", "500ml/瓶", "瓶", 35.00, 15, 50, 150, 60, 30),
    ("WL020", "蚝油", "500g/瓶", "瓶", 18.00, 25, 80, 250, 100, 14),
]

# 产品预测（项目2固定，10条）
PRODUCT_FORECASTS_BASE = [
    ("Ct95221", "红烧肉罐头", "一季度", 8000),
    ("Ct95222", "鲜虾丸", "一季度", 12000),
    ("Ct95223", "鱼豆腐", "一季度", 15000),
    ("Ct95224", "蟹黄包", "一季度", 6000),
    ("Ct95225", "虾滑", "一季度", 10000),
    ("Ct95226", "墨鱼丸", "一季度", 9000),
    ("Ct95227", "牛肉丸", "一季度", 11000),
    ("Ct95228", "鱼丸", "一季度", 18000),
    ("Ct95229", "蛋饺", "一季度", 7000),
    ("Ct95230", "豆腐干", "一季度", 5000),
]

# =====================================================
# 生成农副产品数据（600+条）
# =====================================================

# 三级类目结构（电商风格）
# 格式: 一级类目 -> 二级类目 -> [(三级类目/单品名, 成本, 售价, 保质期, 存储条件), ...]
PRODUCT_CATEGORIES = {
    "生鲜食品": {
        "水产海鲜": [
            ("鲈鱼", 28, 42, 2, "冷藏"),
            ("带鱼", 18, 28, 2, "冷藏"),
            ("黄花鱼", 25, 38, 2, "冷藏"),
            ("鲳鱼", 35, 52, 2, "冷藏"),
            ("石斑鱼", 68, 98, 2, "冷藏"),
            ("鳗鱼", 55, 82, 2, "冷藏"),
            ("草鱼", 12, 18, 2, "冷藏"),
            ("鲫鱼", 15, 22, 2, "冷藏"),
            ("基围虾", 45, 68, 2, "冷藏"),
            ("明虾", 65, 98, 2, "冷藏"),
            ("皮皮虾", 38, 55, 2, "冷藏"),
            ("螃蟹", 85, 128, 2, "冷藏"),
            ("梭子蟹", 55, 82, 2, "冷藏"),
            ("生蚝", 8, 12, 3, "冷藏"),
            ("扇贝", 15, 22, 2, "冷藏"),
            ("花蛤", 8, 12, 2, "冷藏"),
            ("蛏子", 18, 28, 2, "冷藏"),
            ("鲜鱿鱼", 25, 38, 2, "冷藏"),
            ("墨鱼", 28, 42, 2, "冷藏"),
            ("章鱼", 35, 52, 2, "冷藏"),
            ("海参", 180, 280, 3, "冷藏"),
            ("鲍鱼", 120, 180, 3, "冷藏"),
        ],
        "新鲜蔬菜": [
            ("小白菜", 2.5, 4, 3, "冷藏"),
            ("大白菜", 1.8, 3, 7, "冷藏"),
            ("菠菜", 3.5, 5.5, 3, "冷藏"),
            ("空心菜", 2.8, 4.5, 2, "冷藏"),
            ("生菜", 3.2, 5, 3, "冷藏"),
            ("西红柿", 3.5, 5.5, 7, "冷藏"),
            ("黄瓜", 2.8, 4.5, 5, "冷藏"),
            ("茄子", 3.2, 5, 5, "冷藏"),
            ("辣椒", 4.5, 7, 7, "冷藏"),
            ("青椒", 3.8, 6, 7, "冷藏"),
            ("豆角", 4.2, 6.5, 5, "冷藏"),
            ("苦瓜", 3.5, 5.5, 5, "冷藏"),
            ("丝瓜", 2.8, 4.5, 3, "冷藏"),
            ("冬瓜", 1.5, 2.5, 14, "常温阴凉"),
            ("南瓜", 2.2, 3.5, 30, "常温阴凉"),
            ("花菜", 3.5, 5.5, 5, "冷藏"),
            ("西兰花", 5.5, 8.5, 5, "冷藏"),
            ("芹菜", 3.2, 5, 5, "冷藏"),
            ("韭菜", 4.5, 7, 3, "冷藏"),
            ("蒜苗", 5.5, 8.5, 5, "冷藏"),
        ],
        "新鲜水果": [
            ("琯溪蜜柚", 2.5, 4.5, 60, "常温"),
            ("红心柚", 3.5, 5.8, 60, "常温"),
            ("白心柚", 2.8, 4.8, 60, "常温"),
            ("枇杷", 18, 28, 7, "冷藏"),
            ("杨梅", 25, 38, 3, "冷藏"),
            ("香蕉", 2.8, 4.5, 10, "常温"),
            ("龙眼", 12, 18, 5, "冷藏"),
            ("荔枝", 15, 25, 3, "冷藏"),
            ("芒果", 8, 12, 7, "冷藏"),
            ("菠萝", 3.5, 5.5, 10, "常温"),
            ("木瓜", 5.5, 8.5, 7, "冷藏"),
            ("百香果", 8, 12, 7, "冷藏"),
            ("火龙果", 6.5, 10, 7, "冷藏"),
            ("橙子", 3.5, 5.5, 30, "常温"),
            ("柠檬", 5.5, 8.5, 30, "常温"),
            ("苹果", 5.5, 8.5, 30, "冷藏"),
            ("梨", 4.5, 7, 14, "冷藏"),
            ("葡萄", 8, 12, 5, "冷藏"),
        ],
        "根茎薯类": [
            ("土豆", 2.5, 4, 30, "常温阴凉"),
            ("红薯", 2.2, 3.5, 60, "常温阴凉"),
            ("紫薯", 3.5, 5.5, 45, "常温阴凉"),
            ("芋头", 3.5, 5.5, 30, "常温阴凉"),
            ("山药", 8, 12, 30, "冷藏"),
            ("莲藕", 5, 8, 14, "冷藏"),
            ("萝卜", 1.8, 3, 14, "冷藏"),
            ("胡萝卜", 2.5, 4, 14, "冷藏"),
            ("洋葱", 2.8, 4.5, 30, "常温阴凉"),
            ("大蒜", 8, 12, 60, "常温阴凉"),
            ("生姜", 12, 18, 30, "常温阴凉"),
        ],
        "禽蛋类": [
            ("土鸡蛋", 1.2, 1.8, 30, "冷藏"),
            ("洋鸡蛋", 0.8, 1.2, 30, "冷藏"),
            ("鸭蛋", 0.9, 1.4, 45, "冷藏"),
            ("鹌鹑蛋", 0.3, 0.5, 30, "冷藏"),
            ("鹅蛋", 8, 12, 30, "冷藏"),
            ("乌鸡蛋", 1.8, 2.8, 30, "冷藏"),
            ("绿壳蛋", 1.5, 2.3, 30, "冷藏"),
        ],
        "菌菇鲜品": [
            ("香菇", 12, 18, 7, "冷藏"),
            ("平菇", 8, 12, 5, "冷藏"),
            ("金针菇", 6, 9, 7, "冷藏"),
            ("杏鲍菇", 12, 18, 7, "冷藏"),
            ("茶树菇", 15, 22, 5, "冷藏"),
            ("白玉菇", 8, 12, 7, "冷藏"),
            ("蟹味菇", 10, 15, 7, "冷藏"),
            ("鸡枞菌", 35, 52, 3, "冷藏"),
        ],
    },
    "粮油调味": {
        "米面杂粮": [
            ("大米", 3.5, 5.5, 365, "常温干燥"),
            ("糯米", 5.5, 8, 365, "常温干燥"),
            ("红米", 8, 12, 365, "常温干燥"),
            ("黑米", 9, 14, 365, "常温干燥"),
            ("小米", 6.5, 10, 365, "常温干燥"),
            ("燕麦", 8, 12, 365, "常温干燥"),
            ("玉米碴", 4.5, 7, 365, "常温干燥"),
            ("面粉", 3.5, 5.5, 365, "常温干燥"),
            ("糯米粉", 5.5, 8.5, 365, "常温干燥"),
            ("红豆", 8, 12, 365, "常温干燥"),
            ("绿豆", 7, 11, 365, "常温干燥"),
            ("黄豆", 5.5, 8.5, 365, "常温干燥"),
            ("黑豆", 9, 14, 365, "常温干燥"),
        ],
        "食用油": [
            ("花生油", 45, 68, 540, "常温阴凉"),
            ("茶籽油", 85, 128, 540, "常温阴凉"),
            ("芝麻油", 28, 42, 365, "常温阴凉"),
            ("菜籽油", 35, 52, 540, "常温阴凉"),
            ("大豆油", 28, 42, 540, "常温阴凉"),
            ("玉米油", 35, 52, 540, "常温阴凉"),
            ("橄榄油", 65, 98, 540, "常温阴凉"),
            ("葵花籽油", 38, 55, 540, "常温阴凉"),
        ],
        "调味酱料": [
            ("酱油", 8, 12, 730, "常温"),
            ("生抽", 10, 15, 730, "常温"),
            ("老抽", 9, 14, 730, "常温"),
            ("香醋", 6, 9, 730, "常温"),
            ("陈醋", 8, 12, 730, "常温"),
            ("蚝油", 12, 18, 540, "常温"),
            ("豆瓣酱", 15, 22, 365, "常温"),
            ("辣椒酱", 12, 18, 365, "常温"),
            ("甜面酱", 10, 15, 365, "常温"),
            ("芝麻酱", 22, 32, 365, "常温"),
            ("番茄酱", 8, 12, 365, "常温"),
            ("沙拉酱", 12, 18, 180, "冷藏"),
            ("料酒", 8, 12, 730, "常温"),
            ("米醋", 5, 8, 730, "常温"),
        ],
        "干调香料": [
            ("食盐", 1.5, 2.5, 1095, "常温干燥"),
            ("白糖", 5, 8, 730, "常温干燥"),
            ("冰糖", 8, 12, 730, "常温干燥"),
            ("味精", 8, 12, 730, "常温干燥"),
            ("鸡精", 12, 18, 730, "常温干燥"),
            ("花椒", 35, 52, 365, "常温密封"),
            ("八角", 28, 42, 365, "常温密封"),
            ("桂皮", 25, 38, 365, "常温密封"),
            ("干辣椒", 18, 28, 365, "常温干燥"),
            ("五香粉", 15, 22, 365, "常温密封"),
            ("十三香", 18, 28, 365, "常温密封"),
            ("咖喱粉", 22, 32, 365, "常温密封"),
            ("胡椒粉", 25, 38, 365, "常温密封"),
        ],
    },
    "干货特产": {
        "海产干货": [
            ("鱿鱼干", 85, 120, 365, "常温阴凉"),
            ("虾米", 95, 150, 180, "常温阴凉"),
            ("干贝", 280, 350, 365, "常温阴凉"),
            ("海带结", 25, 40, 180, "常温阴凉"),
            ("紫菜", 45, 68, 365, "常温阴凉"),
            ("鱼干", 65, 95, 180, "常温阴凉"),
            ("墨鱼干", 120, 168, 365, "常温阴凉"),
            ("海蜇皮", 38, 55, 180, "冷藏"),
            ("虾皮", 35, 52, 180, "常温阴凉"),
            ("烤鳗", 180, 258, 90, "冷藏"),
            ("小鱼干", 45, 68, 180, "常温阴凉"),
            ("海苔", 55, 82, 365, "常温密封"),
        ],
        "菌菇干货": [
            ("干香菇", 55, 82, 365, "常温干燥"),
            ("木耳", 45, 68, 365, "常温干燥"),
            ("银耳", 65, 98, 365, "常温干燥"),
            ("竹笋干", 38, 55, 365, "常温干燥"),
            ("笋干", 28, 42, 365, "常温干燥"),
            ("干茶树菇", 48, 72, 365, "常温干燥"),
            ("猴头菇", 120, 180, 365, "常温干燥"),
            ("羊肚菌", 280, 420, 365, "常温干燥"),
            ("鸡枞菌干", 150, 220, 365, "常温干燥"),
        ],
        "滋补干货": [
            ("红枣", 25, 38, 365, "常温干燥"),
            ("桂圆干", 35, 52, 365, "常温干燥"),
            ("枸杞", 55, 82, 365, "常温干燥"),
            ("莲子", 45, 68, 365, "常温干燥"),
            ("百合干", 65, 98, 365, "常温干燥"),
            ("黄芪", 35, 52, 730, "常温干燥"),
            ("当归", 45, 68, 730, "常温干燥"),
            ("党参", 55, 82, 730, "常温干燥"),
        ],
        "茶叶": [
            ("铁观音", 150, 280, 730, "常温密封"),
            ("白芽奇兰", 120, 220, 730, "常温密封"),
            ("水仙茶", 80, 150, 730, "常温密封"),
            ("肉桂", 180, 320, 730, "常温密封"),
            ("大红袍", 250, 450, 730, "常温密封"),
            ("普洱茶", 200, 380, 3650, "常温通风"),
            ("金骏眉", 280, 520, 730, "常温密封"),
            ("正山小种", 150, 280, 730, "常温密封"),
            ("白茶", 180, 320, 730, "常温密封"),
            ("绿茶", 85, 150, 365, "常温密封"),
            ("茉莉花茶", 65, 120, 365, "常温密封"),
        ],
        "坚果炒货": [
            ("花生", 12, 18, 180, "常温密封"),
            ("瓜子", 15, 22, 180, "常温密封"),
            ("核桃", 35, 52, 180, "常温密封"),
            ("杏仁", 45, 68, 180, "常温密封"),
            ("腰果", 55, 82, 180, "常温密封"),
            ("开心果", 65, 98, 180, "常温密封"),
            ("夏威夷果", 75, 112, 180, "常温密封"),
            ("松子", 85, 128, 180, "常温密封"),
        ],
    },
    "加工食品": {
        "火锅食材": [
            ("鱼丸", 18, 28, 90, "冷冻"),
            ("牛肉丸", 22, 35, 90, "冷冻"),
            ("猪肉丸", 18, 28, 90, "冷冻"),
            ("虾丸", 28, 42, 90, "冷冻"),
            ("墨鱼丸", 25, 38, 90, "冷冻"),
            ("蟹棒", 15, 22, 90, "冷冻"),
            ("鱼豆腐", 12, 18, 90, "冷冻"),
            ("虾滑", 35, 52, 30, "冷冻"),
            ("撒尿牛丸", 28, 42, 90, "冷冻"),
            ("鱼籽福袋", 18, 28, 90, "冷冻"),
            ("鱼皮饺", 15, 22, 90, "冷冻"),
        ],
        "罐头制品": [
            ("午餐肉罐头", 15, 22, 730, "常温"),
            ("鱼罐头", 12, 18, 730, "常温"),
            ("红烧肉罐头", 18, 28, 730, "常温"),
            ("香菇肉酱", 15, 22, 365, "常温"),
            ("黄桃罐头", 12, 18, 365, "常温"),
            ("糖水菠萝", 10, 15, 365, "常温"),
            ("八宝粥", 8, 12, 365, "常温"),
        ],
        "速食调理": [
            ("火腿肠", 8, 12, 180, "常温"),
            ("香肠", 15, 22, 90, "冷藏"),
            ("培根", 25, 38, 60, "冷藏"),
            ("肉松", 35, 52, 180, "常温密封"),
            ("鱼松", 42, 62, 180, "常温密封"),
            ("粉丝", 6, 9, 365, "常温干燥"),
            ("米粉", 5, 8, 365, "常温干燥"),
            ("方便面", 3.5, 5.5, 180, "常温"),
            ("速冻水饺", 18, 28, 180, "冷冻"),
            ("速冻馄饨", 15, 22, 180, "冷冻"),
            ("速冻汤圆", 12, 18, 180, "冷冻"),
        ],
        "豆制品": [
            ("豆腐干", 8, 12, 30, "冷藏"),
            ("腐竹", 18, 28, 180, "常温干燥"),
            ("豆腐皮", 12, 18, 7, "冷藏"),
            ("油豆腐", 8, 12, 3, "冷藏"),
            ("素鸡", 10, 15, 7, "冷藏"),
            ("千张", 8, 12, 7, "冷藏"),
            ("豆腐", 3.5, 5.5, 3, "冷藏"),
        ],
        "蛋制品": [
            ("咸鸭蛋", 2.5, 3.8, 90, "常温阴凉"),
            ("皮蛋", 1.8, 2.8, 120, "常温阴凉"),
            ("卤蛋", 1.5, 2.2, 15, "冷藏"),
            ("茶叶蛋", 1.2, 1.8, 7, "冷藏"),
            ("蛋黄酥", 3.5, 5.5, 30, "常温"),
            ("蛋卷", 2.5, 4, 60, "常温密封"),
        ],
    },
}

# 漳州特色产地
ORIGINS = [
    "漳州市芗城区", "漳州市龙文区", "龙海区", "漳浦县", "云霄县",
    "东山县", "南靖县", "平和县", "华安县", "长泰区", "诏安县"
]

def generate_products():
    """生成600+农副产品数据（三级类目结构）"""
    products = []
    product_id = 1

    for category_l1, category_l2_dict in PRODUCT_CATEGORIES.items():
        for category_l2, items in category_l2_dict.items():
            for item_name, cost, price, shelf_life, storage in items:
                # 每个基础产品生成多个规格/产地变体
                variants = random.randint(2, 5)
                for v in range(variants):
                    origin = random.choice(ORIGINS)
                    code = f"P{str(product_id).zfill(5)}"

                    # 根据产地和规格调整价格
                    price_factor = random.uniform(0.9, 1.15)
                    actual_cost = round(cost * price_factor, 2)
                    actual_price = round(price * price_factor, 2)

                    # 生成规格
                    unit = random.choice(["500g", "1kg", "2kg", "5kg", "袋", "盒", "箱", "份"])

                    # 生成描述
                    descriptions = [
                        f"{origin}特产{item_name}，新鲜直供",
                        f"优质{item_name}，产自{origin}",
                        f"{origin}{item_name}，品质保证",
                        f"精选{item_name}，{origin}直发",
                    ]
                    desc = random.choice(descriptions)

                    # 三级类目: category_l1(一级), category_l2(二级), item_name(三级/单品名)
                    products.append((
                        code, f"{origin}{item_name}", category_l1, category_l2, item_name, unit,
                        actual_price, actual_cost, shelf_life, storage, origin, desc
                    ))
                    product_id += 1

    return products

def generate_sales_orders(product_count, customer_count):
    """生成销售订单数据（主表+明细表）"""
    orders = []
    order_items = []

    # 固定基准日期为2026年1月22日，与项目三教学场景一致（春节前采购）
    base_date = datetime(2026, 1, 22)
    for order_no in range(1, 501):
        order_date = base_date - timedelta(days=random.randint(0, 90))
        delivery_date = order_date + timedelta(days=random.randint(1, 5))

        customer_id = random.randint(1, customer_count)
        status = random.choice(["已完成", "已完成", "已完成", "配送中", "待配送"])
        customer_type = random.choice(["大型超市", "酒店", "学校食堂", "连锁餐饮", "企事业单位"])
        actual_delivery = delivery_date if status == "已完成" else None
        freight_cost = round(random.uniform(20, 200), 2)

        # 每个订单1-5个商品
        item_count = random.randint(1, 5)
        total_amount = 0
        for _ in range(item_count):
            product_id = random.randint(1, product_count)
            quantity = random.randint(10, 100)
            unit_price = round(random.uniform(5, 200), 2)
            amount = round(quantity * unit_price, 2)
            total_amount += amount
            order_items.append((order_no, product_id, quantity, unit_price, amount))

        orders.append((
            f"SO{str(order_no).zfill(8)}", customer_id,
            order_date.strftime("%Y-%m-%d"),
            delivery_date.strftime("%Y-%m-%d"),
            actual_delivery.strftime("%Y-%m-%d") if actual_delivery else None,
            status, customer_type, round(total_amount, 2), freight_cost
        ))

    return orders, order_items

def generate_purchase_orders(product_count, supplier_count):
    """生成采购订单数据（主表+明细表）"""
    orders = []
    order_items = []

    # 固定基准日期为2026年1月22日
    base_date = datetime(2026, 1, 22)
    for order_no in range(1, 301):
        order_date = base_date - timedelta(days=random.randint(0, 90))
        arrival_date = order_date + timedelta(days=random.randint(2, 7))

        supplier_id = random.randint(1, supplier_count)
        status = random.choice(["已入库", "已入库", "待入库", "在途"])

        # 每个订单1-3个商品
        item_count = random.randint(1, 3)
        total_amount = 0
        for _ in range(item_count):
            product_id = random.randint(1, product_count)
            quantity = random.randint(50, 500)
            unit_price = round(random.uniform(3, 150), 2)
            qualified = int(quantity * random.uniform(0.95, 1.0))
            unqualified = quantity - qualified
            result = "合格" if unqualified == 0 else "部分合格"
            total_amount += quantity * unit_price
            order_items.append((order_no, product_id, quantity, unit_price, qualified, unqualified, result, None))

        orders.append((
            f"PO{str(order_no).zfill(8)}", supplier_id,
            order_date.strftime("%Y-%m-%d"),
            arrival_date.strftime("%Y-%m-%d"),
            round(total_amount, 2), status
        ))

    return orders, order_items

def generate_inventory(product_count):
    """生成库存台账数据"""
    inventory = []
    for product_id in range(1, min(product_count + 1, 201)):
        opening = random.randint(100, 1000)
        period_in = random.randint(200, 800)
        period_out = random.randint(150, 700)
        damage = random.randint(0, 20)
        closing = opening + period_in - period_out - damage
        safety_stock = random.randint(50, 200)

        inventory.append((
            product_id, 1, opening, period_in, period_out, damage,
            max(0, closing), safety_stock, "2025-10-22", "2026-01-22"
        ))

    return inventory

def generate_expenses():
    """生成费用明细数据"""
    expenses = []
    expense_types = ["运输费", "仓储费", "包装费", "人工费", "水电费", "设备维护费"]
    departments = ["物流部", "仓储部", "采购部", "销售部", "行政部"]

    # 固定基准日期为2026年1月22日
    base_date = datetime(2026, 1, 22)
    for i in range(200):
        exp_date = base_date - timedelta(days=random.randint(0, 90))
        exp_type = random.choice(expense_types)
        amount = round(random.uniform(500, 50000), 2)
        dept = random.choice(departments)

        expenses.append((
            f"EXP{str(i+1).zfill(6)}", exp_type, exp_type,
            amount, exp_date.strftime("%Y-%m-%d"),
            f"{exp_date.strftime('%Y年%m月')}{exp_type}",
            dept, "已审批"
        ))

    return expenses

# 司机名单
DRIVERS = [
    "张伟", "李强", "王磊", "刘洋", "陈明", "杨光", "黄海", "周涛",
    "吴刚", "赵勇", "钱军", "孙健", "林峰", "郑浩", "谢飞", "许鹏"
]

# 车辆类型及其特性
VEHICLE_TYPES = [
    {"type": "冷藏车", "base_cost": 150, "speed_factor": 0.9, "capacity": "大型"},
    {"type": "普通货车", "base_cost": 80, "speed_factor": 1.0, "capacity": "中型"},
    {"type": "小型面包车", "base_cost": 50, "speed_factor": 1.1, "capacity": "小型"},
]

# 仓库信息
WAREHOUSES_INFO = [
    {"name": "漳州中心仓", "region": "芗城区", "lng": 117.6650, "lat": 24.5080},
    {"name": "龙文分仓", "region": "龙文区", "lng": 117.7100, "lat": 24.4950},
    {"name": "龙海分仓", "region": "龙海区", "lng": 117.8100, "lat": 24.4500},
]

def calculate_distance(lat1, lng1, lat2, lng2):
    """计算两点间的大致距离(km)，使用简化的Haversine公式"""
    import math
    R = 6371  # 地球半径(km)
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng/2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
    return round(R * c, 1)

def generate_deliveries(sales_orders, customers):
    """生成配送记录数据"""
    deliveries = []

    # 构建客户字典（用于获取坐标和地址）
    customer_dict = {}
    for i, c in enumerate(customers):
        customer_dict[i + 1] = {
            "code": c[0], "name": c[1], "type": c[2], "address": c[3],
            "region": c[4], "lng": c[5], "lat": c[6], "time_window": c[7]
        }

    base_date = datetime(2026, 1, 22)

    for order_idx, order in enumerate(sales_orders):
        order_id = order_idx + 1
        order_no = order[0]
        customer_id = order[1]
        order_date_str = order[2]
        delivery_date_str = order[3]
        actual_delivery_str = order[4]
        status = order[5]
        freight_cost = order[8]

        # 获取客户信息
        customer = customer_dict.get(customer_id)
        if not customer:
            continue

        # 根据客户区域选择最近的仓库
        if customer["region"] == "龙海区":
            warehouse = WAREHOUSES_INFO[2]  # 龙海分仓
        elif customer["region"] == "龙文区":
            warehouse = WAREHOUSES_INFO[1]  # 龙文分仓
        else:
            warehouse = WAREHOUSES_INFO[0]  # 漳州中心仓

        # 计算配送距离
        distance = calculate_distance(
            warehouse["lat"], warehouse["lng"],
            customer["lat"], customer["lng"]
        )
        # 添加市内绕行系数
        distance = round(distance * random.uniform(1.2, 1.5), 1)

        # 根据订单金额选择车辆类型
        order_amount = order[7]
        if order_amount > 5000:
            vehicle = VEHICLE_TYPES[0]  # 冷藏车
        elif order_amount > 2000:
            vehicle = VEHICLE_TYPES[1]  # 普通货车
        else:
            vehicle = VEHICLE_TYPES[2]  # 小型面包车

        # 随机选择司机
        driver = random.choice(DRIVERS)

        # 计算发车时间（根据客户时间窗口反推）
        order_date = datetime.strptime(order_date_str, "%Y-%m-%d")
        delivery_date = datetime.strptime(delivery_date_str, "%Y-%m-%d")

        # 解析客户时间窗口
        time_window = customer.get("time_window", "08:00-18:00")
        try:
            end_time_str = time_window.split("-")[0]  # 取时间窗口开始时间作为承诺到达时间
            end_hour = int(end_time_str.split(":")[0])
        except:
            end_hour = 10

        # 计算预计配送时间（距离/平均速度）
        avg_speed = 35  # 市内平均速度35km/h
        travel_hours = distance / avg_speed

        # 发车时间 = 承诺到达时间 - 配送时间 - 缓冲时间
        departure_hour = max(5, end_hour - int(travel_hours) - 1)
        departure_minute = random.randint(0, 59)

        departure_time = delivery_date.replace(hour=departure_hour, minute=departure_minute)
        promised_time = delivery_date.replace(hour=end_hour, minute=0)

        # 根据订单状态确定配送状态和实际到达时间
        if status == "已完成":
            delivery_status = "已完成"
            # 90%准时，10%延迟
            if random.random() < 0.9:
                # 准时：比承诺时间早到
                early_minutes = random.randint(5, 60)
                actual_arrival = promised_time - timedelta(minutes=early_minutes)
            else:
                # 延迟：比承诺时间晚到
                late_minutes = random.randint(10, 90)
                actual_arrival = promised_time + timedelta(minutes=late_minutes)
        elif status == "配送中":
            delivery_status = "配送中"
            actual_arrival = None
        else:
            delivery_status = "待发货"
            actual_arrival = None
            departure_time = None  # 待发货的还没发车

        # 计算运费（基于距离和车辆类型）
        calculated_freight = round(
            vehicle["base_cost"] + distance * random.uniform(2, 4),
            2
        )

        deliveries.append((
            order_id,
            warehouse["name"],
            customer["address"],
            customer_id,
            vehicle["type"],
            driver,
            departure_time.strftime("%Y-%m-%d %H:%M:%S") if departure_time else None,
            promised_time.strftime("%Y-%m-%d %H:%M:%S"),
            actual_arrival.strftime("%Y-%m-%d %H:%M:%S") if actual_arrival else None,
            calculated_freight,
            distance,
            delivery_status
        ))

    return deliveries

def init_all_data():
    """初始化所有数据"""
    print("开始初始化数据...")

    # 1. 插入供应商
    print("插入供应商数据...")
    supplier_sql = """
        INSERT INTO suppliers (code, name, category, legal_rep, registered_capital,
            established_date, address, region, contact_phone, main_products,
            rating, status, q_score, c_score, d_score, s_score, certifications, risk_notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """
    execute_many(supplier_sql, SUPPLIERS)
    print(f"  已插入 {len(SUPPLIERS)} 条供应商数据")

    # 2. 插入客户
    print("插入客户数据...")
    customer_sql = """
        INSERT INTO customers (code, name, type, address, region,
            longitude, latitude, time_window, daily_orders,
            special_requirements, contact_phone)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """
    execute_many(customer_sql, CUSTOMERS)
    print(f"  已插入 {len(CUSTOMERS)} 条客户数据")

    # 3. 插入运输方式
    print("插入运输方式数据...")
    transport_sql = """
        INSERT INTO transport_modes (name, unit_price, avg_speed, damage_rate,
            frequency, advantages, description)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """
    execute_many(transport_sql, TRANSPORT_MODES)
    print(f"  已插入 {len(TRANSPORT_MODES)} 条运输方式数据")

    # 4. 插入禁行区域
    print("插入禁行区域数据...")
    zone_sql = """
        INSERT INTO restriction_zones (code, name, time_restriction,
            vehicle_restriction, polygon_coords, color, note)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """
    execute_many(zone_sql, RESTRICTION_ZONES)
    print(f"  已插入 {len(RESTRICTION_ZONES)} 条禁行区域数据")

    # 5. 插入拥堵路段
    print("插入拥堵路段数据...")
    congestion_sql = """
        INSERT INTO congestion_segments (code, name, period, coordinates,
            start_point, end_point, level, congestion_index, cause)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """
    execute_many(congestion_sql, CONGESTION_SEGMENTS)
    print(f"  已插入 {len(CONGESTION_SEGMENTS)} 条拥堵路段数据")

    # 6. 插入物料
    print("插入物料数据...")
    material_sql = """
        INSERT INTO materials (code, name, spec, unit, unit_price,
            daily_consumption, safety_stock, max_capacity,
            production_capacity, lead_time_days)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """
    execute_many(material_sql, MATERIALS)
    print(f"  已插入 {len(MATERIALS)} 条物料数据")

    # 7. 生成并插入产品
    print("生成产品数据...")
    products = generate_products()
    product_sql = """
        INSERT INTO products (code, name, category_l1, category_l2, category_l3, unit,
            price, cost, shelf_life_days, storage_temp, origin, description)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """
    execute_many(product_sql, products)
    print(f"  已插入 {len(products)} 条产品数据")

    # 8. 插入产品预测
    print("插入产品预测数据...")
    # 根据schema结构插入预测数据
    forecast_data = []
    for code, name, period, qty in PRODUCT_FORECASTS_BASE:
        # 为每个产品生成5个季度的预测
        p1 = int(qty * random.uniform(0.9, 1.1))
        p2 = int(qty * random.uniform(0.9, 1.1))
        p3 = int(qty * random.uniform(0.9, 1.1))
        p4 = int(qty * random.uniform(0.9, 1.1))
        p5 = int(qty * random.uniform(0.9, 1.1))
        forecast_data.append((code, name, "件", p1, p2, p3, p4, p5))

    if forecast_data:
        forecast_sql = """
            INSERT INTO product_forecasts (product_code, product_name,
                unit, period_1, period_2, period_3, period_4, period_5)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """
        execute_many(forecast_sql, forecast_data)
        print(f"  已插入 {len(forecast_data)} 条产品预测数据")

    # 9. 生成销售订单（主表+明细表）
    print("生成销售订单数据...")
    sales_orders, sales_items = generate_sales_orders(len(products), len(CUSTOMERS))
    sales_sql = """
        INSERT INTO sales_orders (order_no, customer_id, order_date, delivery_date,
            actual_delivery_date, status, customer_type, total_amount, freight_cost)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """
    execute_many(sales_sql, sales_orders)
    print(f"  已插入 {len(sales_orders)} 条销售订单数据")

    # 插入销售订单明细（order_no就是order_id，因为自增从1开始）
    sales_items_sql = """
        INSERT INTO sales_order_items (order_id, product_id, quantity, unit_price, amount)
        VALUES (?, ?, ?, ?, ?)
    """
    execute_many(sales_items_sql, sales_items)
    print(f"  已插入 {len(sales_items)} 条销售订单明细")

    # 9.5 生成配送记录（基于销售订单）
    print("生成配送记录数据...")
    deliveries = generate_deliveries(sales_orders, CUSTOMERS)
    delivery_sql = """
        INSERT INTO deliveries (order_id, from_warehouse, to_address, to_customer_id,
            vehicle_type, driver_name, departure_time, promised_time,
            actual_arrival_time, freight_cost, route_distance, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """
    execute_many(delivery_sql, deliveries)
    print(f"  已插入 {len(deliveries)} 条配送记录数据")

    # 10. 生成采购订单（主表+明细表）
    print("生成采购订单数据...")
    purchase_orders, purchase_items = generate_purchase_orders(len(products), len(SUPPLIERS))
    purchase_sql = """
        INSERT INTO purchase_orders (order_no, supplier_id, order_date, arrival_date,
            total_amount, status)
        VALUES (?, ?, ?, ?, ?, ?)
    """
    execute_many(purchase_sql, purchase_orders)
    print(f"  已插入 {len(purchase_orders)} 条采购订单数据")

    # 插入采购订单明细（order_no就是order_id）
    purchase_items_sql = """
        INSERT INTO purchase_order_items (order_id, product_id, quantity, unit_price,
            qualified_qty, unqualified_qty, inspection_result, unqualified_reason)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """
    execute_many(purchase_items_sql, purchase_items)
    print(f"  已插入 {len(purchase_items)} 条采购订单明细")

    # 11. 生成库存数据
    print("生成库存数据...")
    inventory = generate_inventory(len(products))
    inventory_sql = """
        INSERT INTO inventory (product_id, warehouse_id, opening_stock,
            period_in, period_out, damage_qty, closing_stock,
            safety_stock, period_start, period_end)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """
    execute_many(inventory_sql, inventory)
    print(f"  已插入 {len(inventory)} 条库存数据")

    # 12. 生成费用数据
    print("生成费用数据...")
    expenses = generate_expenses()
    expense_sql = """
        INSERT INTO expenses (expense_no, expense_type, expense_category,
            amount, expense_date, description, department, approval_status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """
    execute_many(expense_sql, expenses)
    print(f"  已插入 {len(expenses)} 条费用数据")

    # 13. 插入默认仓库
    print("插入仓库数据...")
    warehouse_sql = """
        INSERT INTO warehouses (code, name, type, address, region,
            longitude, latitude, capacity, is_cold_storage)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """
    warehouses = [
        ("WH001", "漳州中心仓", "主仓", "漳州市芗城区金峰开发区", "芗城区", 117.6650, 24.5080, 50000, 1),
        ("WH002", "龙文分仓", "分仓", "漳州市龙文区蓝田开发区", "龙文区", 117.7100, 24.4950, 20000, 1),
        ("WH003", "龙海分仓", "分仓", "漳州市龙海区石码镇", "龙海区", 117.8100, 24.4500, 15000, 0),
    ]
    execute_many(warehouse_sql, warehouses)
    print(f"  已插入 {len(warehouses)} 条仓库数据")

    print("\n数据初始化完成!")
    print(f"总计: 产品 {len(products)} 条, 供应商 {len(SUPPLIERS)} 条, 客户 {len(CUSTOMERS)} 条, 配送记录 {len(deliveries)} 条")

if __name__ == "__main__":
    init_all_data()
