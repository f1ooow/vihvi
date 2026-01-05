# 去区域化改动 - 开发文档

> **新对话必读** - 本文档详细说明去区域化改动的所有要求和实施细节

---

## 一、任务背景

### 1.1 当前状态

原系统是为"漳州地区"定制的物流仿真平台，存在以下区域性限制：
- 产品数据仅覆盖漳州11个区县（~600条）
- 供应商、客户、仓库都是漳州本地
- 物流地图工具固定在漳州地区

### 1.2 改动目标

| 目标 | 说明 |
|------|------|
| **去区域化** | 移除"漳州"硬编码，支持全国范围 |
| **数据丰富化** | 产品从600条扩展到6000+条，覆盖全国特色农产品 |
| **地图全国化** | 物流工具支持20个地区选择，每个地区有完整数据包 |
| **功能保持** | 原有功能、固定数据全部保留不变 |

### 1.3 版本存档

改动前已创建存档：
```bash
git tag v1.0-zhangzhou  # 漳州区域版本存档
git checkout v1.0-zhangzhou  # 如需恢复
```

---

## 二、固定数据 - 绝对不可修改

以下数据是老师出题依据，**必须原封不动保留**：

| 数据 | 条目数 | 位置 | 说明 |
|------|--------|------|------|
| 供应商 | 15 | `backend/init_data.py:SUPPLIERS` | 项目三固定，不删不改不重排 |
| 客户 | 20 | `backend/init_data.py:CUSTOMERS` | 项目五固定，不删不改不重排 |
| 禁行区域 | 4 | `public/tools/route-planning/data.js` | 项目五固定 |
| 拥堵路段 | 10 | `public/tools/route-planning/data.js` | 项目五固定 |
| 产品预测 | 10 | `backend/init_data.py:PRODUCT_FORECASTS_BASE` | 项目二固定 |
| 物料BOM | 20 | `backend/init_data.py:MATERIALS` | 项目二固定 |

**扩展原则**：只新增数据，不删除、不修改、不重排现有数据。

---

## 三、产品数据扩充方案

### 3.1 科学分类体系（8大类目）

```python
CATEGORY_CONFIG = {
    "水产海鲜": {
        "target_count": 800,
        "subcategories": {
            "海水鱼": ["大黄鱼", "带鱼", "鲳鱼", "石斑鱼", "金枪鱼", "三文鱼", ...],
            "淡水鱼": ["草鱼", "鲫鱼", "鲈鱼", "鳜鱼", "罗非鱼", ...],
            "虾蟹类": ["对虾", "基围虾", "龙虾", "梭子蟹", "大闸蟹", ...],
            "贝类": ["扇贝", "生蚝", "花蛤", "蛏子", "鲍鱼", ...],
            "海藻类": ["海带", "紫菜", "裙带菜", ...]
        },
        "price_range": (20, 500),
        "storage_temp": "0-4℃",
        "shelf_life_range": (2, 7),
        "representative_origins": ["山东威海", "浙江舟山", "广东湛江", "辽宁大连", "福建福州"]
    },

    "新鲜水果": {
        "target_count": 1000,
        "subcategories": {
            "柑橘类": ["橙子", "柚子", "柠檬", "橘子", "金桔", ...],
            "热带水果": ["芒果", "榴莲", "火龙果", "椰子", "菠萝蜜", ...],
            "温带水果": ["苹果", "梨", "桃", "葡萄", "樱桃", ...],
            "浆果类": ["草莓", "蓝莓", "树莓", "桑葚", ...],
            "瓜果类": ["西瓜", "哈密瓜", "香瓜", ...]
        },
        "price_range": (5, 200),
        "storage_temp": "8-12℃",
        "shelf_life_range": (7, 30),
        "representative_origins": ["广西荔浦", "海南三亚", "新疆吐鲁番", "陕西洛川", "山东烟台"]
    },

    "新鲜蔬菜": {
        "target_count": 1200,
        "subcategories": {
            "叶菜类": ["白菜", "菠菜", "生菜", "油麦菜", "芹菜", ...],
            "根茎类": ["萝卜", "胡萝卜", "土豆", "莲藕", "山药", ...],
            "茄果类": ["番茄", "茄子", "辣椒", "黄瓜", ...],
            "瓜类": ["冬瓜", "南瓜", "苦瓜", "丝瓜", ...],
            "豆类": ["毛豆", "豌豆", "四季豆", "扁豆", ...]
        },
        "price_range": (3, 50),
        "storage_temp": "5-10℃",
        "shelf_life_range": (5, 15),
        "representative_origins": ["山东寿光", "云南元谋", "甘肃兰州", "河北张家口", "福建漳州"]
    },

    "茶叶": {
        "target_count": 600,
        "subcategories": {
            "绿茶": ["龙井", "碧螺春", "毛峰", "信阳毛尖", ...],
            "红茶": ["正山小种", "祁门红茶", "滇红", "金骏眉", ...],
            "乌龙茶": ["铁观音", "大红袍", "单丛", "冻顶乌龙", ...],
            "白茶": ["白毫银针", "白牡丹", "寿眉", ...],
            "黑茶": ["普洱茶", "安化黑茶", "六堡茶", ...],
            "花茶": ["茉莉花茶", "桂花茶", "玫瑰花茶", ...]
        },
        "price_range": (50, 2000),
        "storage_temp": "常温避光",
        "shelf_life_range": (180, 730),
        "representative_origins": ["福建安溪", "浙江杭州", "云南普洱", "安徽黄山", "江苏苏州"]
    },

    "粮油制品": {
        "target_count": 800,
        "subcategories": {
            "大米": ["东北大米", "泰国香米", "五常大米", "丝苗米", ...],
            "面粉": ["高筋粉", "中筋粉", "低筋粉", "全麦粉", ...],
            "杂粮": ["小米", "玉米", "燕麦", "红豆", "绿豆", ...],
            "食用油": ["花生油", "菜籽油", "橄榄油", "葵花籽油", ...]
        },
        "price_range": (10, 200),
        "storage_temp": "常温干燥",
        "shelf_life_range": (180, 365),
        "representative_origins": ["黑龙江五常", "河南郑州", "山东鲁花", "吉林长春", "湖北荆州"]
    },

    "肉禽蛋奶": {
        "target_count": 700,
        "subcategories": {
            "猪肉": ["五花肉", "排骨", "里脊", "猪蹄", ...],
            "牛羊肉": ["牛腩", "牛腱", "羊腿", "羊排", ...],
            "禽肉": ["鸡胸肉", "鸡腿", "鸭肉", "鹅肉", ...],
            "禽蛋": ["鸡蛋", "鸭蛋", "鹅蛋", "鹌鹑蛋", ...],
            "乳制品": ["鲜牛奶", "酸奶", "奶酪", ...]
        },
        "price_range": (15, 300),
        "storage_temp": "0-4℃",
        "shelf_life_range": (3, 30),
        "representative_origins": ["内蒙古锡林郭勒", "四川成都", "河北承德", "新疆伊犁", "云南大理"]
    },

    "菌菇干货": {
        "target_count": 500,
        "subcategories": {
            "食用菌": ["香菇", "平菇", "金针菇", "杏鲍菇", "松茸", ...],
            "干果": ["核桃", "杏仁", "腰果", "开心果", "板栗", ...],
            "干货": ["木耳", "银耳", "黄花菜", "枸杞", "红枣", ...],
            "药食同源": ["人参", "枸杞", "当归", "黄芪", ...]
        },
        "price_range": (20, 800),
        "storage_temp": "常温干燥",
        "shelf_life_range": (180, 365),
        "representative_origins": ["云南楚雄", "福建古田", "新疆和田", "宁夏中宁", "吉林长白山"]
    },

    "调味香料": {
        "target_count": 400,
        "subcategories": {
            "酱料": ["酱油", "豆瓣酱", "黄豆酱", "沙茶酱", ...],
            "醋类": ["陈醋", "米醋", "香醋", "白醋", ...],
            "香辛料": ["花椒", "八角", "桂皮", "辣椒", "姜", ...],
            "腌制品": ["榨菜", "酸菜", "泡椒", "腐乳", ...]
        },
        "price_range": (5, 100),
        "storage_temp": "常温避光",
        "shelf_life_range": (180, 730),
        "representative_origins": ["山西太原", "四川郫县", "贵州遵义", "广东阳江", "江苏镇江"]
    }
}
```

### 3.2 全国产地列表

```python
NATIONAL_ORIGINS = {
    # 华东地区
    "山东": ["威海市", "青岛市", "烟台市", "寿光市", "潍坊市"],
    "浙江": ["舟山市", "杭州市", "宁波市", "温州市", "湖州市"],
    "江苏": ["南通市", "苏州市", "无锡市", "南京市", "连云港市"],
    "福建": ["福州市", "厦门市", "漳州市", "泉州市", "宁德市"],
    "安徽": ["黄山市", "合肥市", "六安市", "安庆市"],
    "上海": ["浦东新区", "崇明区"],

    # 华南地区
    "广东": ["湛江市", "广州市", "深圳市", "汕头市", "珠海市"],
    "广西": ["北海市", "南宁市", "桂林市", "柳州市", "钦州市"],
    "海南": ["海口市", "三亚市", "儋州市", "文昌市"],

    # 华北地区
    "北京": ["朝阳区", "大兴区", "顺义区"],
    "天津": ["滨海新区", "武清区"],
    "河北": ["秦皇岛市", "张家口市", "承德市", "石家庄市"],
    "山西": ["太原市", "大同市", "运城市"],

    # 东北地区
    "辽宁": ["大连市", "沈阳市", "营口市", "丹东市"],
    "吉林": ["长春市", "延边州", "白山市", "吉林市"],
    "黑龙江": ["哈尔滨市", "五常市", "牡丹江市", "佳木斯市"],

    # 华中地区
    "湖北": ["武汉市", "宜昌市", "荆州市", "襄阳市"],
    "湖南": ["长沙市", "岳阳市", "常德市", "株洲市"],
    "河南": ["郑州市", "洛阳市", "信阳市", "南阳市"],
    "江西": ["南昌市", "景德镇市", "九江市", "赣州市"],

    # 西南地区
    "四川": ["成都市", "郫县", "宜宾市", "泸州市", "攀枝花市"],
    "云南": ["昆明市", "普洱市", "楚雄州", "大理州", "西双版纳"],
    "贵州": ["贵阳市", "遵义市", "六盘水市"],
    "重庆": ["渝中区", "江北区", "涪陵区"],

    # 西北地区
    "陕西": ["西安市", "洛川县", "延安市", "咸阳市"],
    "甘肃": ["兰州市", "天水市", "酒泉市"],
    "新疆": ["乌鲁木齐市", "吐鲁番市", "和田地区", "伊犁州"],
    "宁夏": ["银川市", "中宁县", "固原市"],
    "青海": ["西宁市", "海东市"],

    # 内蒙古
    "内蒙古": ["呼和浩特市", "锡林郭勒盟", "呼伦贝尔市", "包头市"]
}
```

### 3.3 产品生成逻辑

```python
def generate_products_national(target_total=6000, seed=42):
    """生成全国农副产品数据"""
    random.seed(seed)  # 固定种子，保证可复现
    products = []
    code_idx = 1

    for category_l1, config in CATEGORY_CONFIG.items():
        target = config["target_count"]
        generated = 0

        for category_l2, items in config["subcategories"].items():
            for item_name in items:
                # 每个品种生成多个产地变体
                for province, cities in NATIONAL_ORIGINS.items():
                    if generated >= target:
                        break

                    city = random.choice(cities)
                    origin = f"{province}{city}"

                    # 价格浮动
                    price = round(random.uniform(*config["price_range"]), 2)
                    cost = round(price * random.uniform(0.6, 0.85), 2)
                    shelf_life = random.randint(*config["shelf_life_range"])

                    # 规格
                    unit = random.choice(["500g", "1kg", "2kg", "5kg", "袋", "盒", "箱"])

                    products.append((
                        f"P{code_idx:05d}",           # code
                        f"{origin}{item_name}",       # name
                        category_l1,                   # category_l1
                        category_l2,                   # category_l2
                        item_name,                     # category_l3
                        unit,
                        price,
                        cost,
                        shelf_life,
                        config["storage_temp"],
                        origin,
                        f"{origin}特产，品质保证"
                    ))
                    code_idx += 1
                    generated += 1

    return products[:target_total]
```

---

## 四、20个地区数据包方案

### 4.1 数据包结构

每个地区包含完整的配送仿真数据：

```javascript
// public/tools/route-planning/regions/index.js
const REGION_PACKS = {
    // ========== 原版保留 ==========
    "fujian_zhangzhou": {
        id: "fujian_zhangzhou",
        name: "福建漳州",
        center: [24.51, 117.65],
        zoom: 12,
        depot: {
            id: "DC",
            name: "绿鲜源物流中心",
            location: "龙文区蓝田工业园区",
            coordinates: { lat: 24.49, lng: 117.71 }
        },
        customers: [/* 原版20个客户，保持不变 */],
        congestionZones: [/* 原版10个拥堵路段，保持不变 */],
        restrictedZones: [/* 原版4个禁行区域，保持不变 */]
    },

    // ========== 新增地区 ==========
    "beijing": {
        id: "beijing",
        name: "北京",
        center: [39.9, 116.4],
        zoom: 11,
        depot: {
            id: "DC",
            name: "新发地冷链物流中心",
            location: "丰台区新发地批发市场",
            coordinates: { lat: 39.8, lng: 116.3 }
        },
        customers: [
            { id: "A01", name: "盒马鲜生(望京店)", type: "商超", region: "朝阳区", lat: 40.00, lng: 116.48, ... },
            { id: "A02", name: "永辉超市(中关村店)", type: "商超", region: "海淀区", lat: 39.98, lng: 116.31, ... },
            // ... 共20个客户
        ],
        congestionZones: [
            { id: "CZ01", name: "西二环拥堵区", region: {...}, timeSlots: [...], reason: "主干道高峰" },
            { id: "CZ02", name: "国贸商圈拥堵区", region: {...}, timeSlots: [...], reason: "商业区" },
            // ... 共10个拥堵区域
        ],
        restrictedZones: [
            { id: "RZ01", name: "长安街核心区", vehicleType: "2吨以上货车", timeSlots: ["07:00-21:00"] },
            // ... 共4个禁行区域
        ]
    },

    // 上海、广州、深圳、杭州... 共20个地区
};
```

### 4.2 20个地区清单

| 编号 | 地区ID | 名称 | 特色产品 | 配送中心 |
|------|--------|------|----------|----------|
| 1 | fujian_zhangzhou | 福建漳州 | 水产、蔬菜、水果 | 绿鲜源物流中心（原版） |
| 2 | beijing | 北京 | 综合农产品 | 新发地冷链中心 |
| 3 | shanghai | 上海 | 水产、进口水果 | 西郊国际冷链中心 |
| 4 | guangzhou | 广州 | 热带水果、海鲜 | 江南果蔬批发中心 |
| 5 | shenzhen | 深圳 | 进口生鲜 | 海吉星物流中心 |
| 6 | hangzhou | 杭州 | 茶叶、水产 | 勾庄冷链中心 |
| 7 | nanjing | 南京 | 水产、蔬菜 | 众彩物流中心 |
| 8 | wuhan | 武汉 | 淡水水产、蔬菜 | 白沙洲冷链中心 |
| 9 | chengdu | 成都 | 川菜食材、菌菇 | 彭州蔬菜中心 |
| 10 | chongqing | 重庆 | 火锅食材 | 双福物流中心 |
| 11 | xian | 西安 | 苹果、牛羊肉 | 欣桥冷链中心 |
| 12 | shenyang | 沈阳 | 东北大米、水果 | 地利生鲜中心 |
| 13 | dalian | 大连 | 海鲜 | 大连港冷链中心 |
| 14 | qingdao | 青岛 | 海鲜 | 城阳冷链中心 |
| 15 | zhengzhou | 郑州 | 粮油 | 万邦物流中心 |
| 16 | changsha | 长沙 | 湘菜食材 | 红星冷链中心 |
| 17 | kunming | 昆明 | 鲜花、菌菇、普洱 | 呈贡物流中心 |
| 18 | haikou | 海口 | 热带水果、海鲜 | 秀英港冷链中心 |
| 19 | haerbin | 哈尔滨 | 东北特产 | 哈达冷链中心 |
| 20 | urumqi | 乌鲁木齐 | 新疆水果、牛羊肉 | 北园春冷链中心 |

### 4.3 地区数据规格

每个地区数据包必须包含：

| 数据项 | 数量 | 说明 |
|--------|------|------|
| 配送中心 | 1个 | 含名称、地址、经纬度 |
| 客户点 | 20个 | 含编号、名称、类型、地址、经纬度、时间窗、需求量 |
| 拥堵路段 | 10个 | 含名称、区域坐标、时段、拥堵等级、速度因子 |
| 禁行区域 | 4个 | 含名称、区域坐标、限行时段、限行车型、例外情况 |

---

## 五、地图工具改造方案

### 5.1 路线规划工具 (`public/tools/route-planning/`)

**改动文件清单**：

| 文件 | 改动内容 |
|------|----------|
| `index.html` | 添加区域选择下拉框 |
| `app.js` | 添加区域切换逻辑 |
| `data.js` | 重构为按区域组织的数据结构 |
| `regions/*.js` | 新增20个地区数据文件 |

**区域选择器UI**：

```html
<!-- index.html 顶部工具栏添加 -->
<div class="region-selector">
    <label>选择地区：</label>
    <select id="regionSelect" onchange="switchRegion(this.value)">
        <option value="fujian_zhangzhou">福建漳州（原版）</option>
        <option value="beijing">北京</option>
        <option value="shanghai">上海</option>
        <!-- ... 其他18个地区 -->
    </select>
</div>
```

**切换逻辑**：

```javascript
// app.js
function switchRegion(regionId) {
    const pack = REGION_PACKS[regionId];
    if (!pack) return;

    // 1. 切换地图视图
    map.setView(pack.center, pack.zoom);

    // 2. 加载配送中心
    depot = pack.depot;

    // 3. 加载客户数据
    customers = pack.customers;

    // 4. 加载拥堵/禁行数据
    congestionZones = pack.congestionZones;
    restrictedZones = pack.restrictedZones;

    // 5. 重新渲染地图
    renderMapMarkers();
    renderOrderList();
}
```

### 5.2 冷链多式联运工具 (`public/tools/cold-chain-multimodal/`)

**改动文件清单**：

| 文件 | 改动内容 |
|------|----------|
| `index.html` | 添加省份快捷定位按钮组 |
| `js/mapManager.js` | 添加定位方法 |

**快捷定位按钮**：

```html
<!-- index.html 地图工具栏添加 -->
<div class="quick-locate">
    <span>快捷定位：</span>
    <button onclick="locateTo('fujian')">福建</button>
    <button onclick="locateTo('beijing')">北京</button>
    <button onclick="locateTo('shanghai')">上海</button>
    <button onclick="locateTo('guangdong')">广东</button>
    <button onclick="locateTo('sichuan')">四川</button>
    <button onclick="locateTo('nationwide')">全国</button>
</div>
```

**定位方法**：

```javascript
// mapManager.js
const QUICK_LOCATIONS = {
    fujian: { center: [25.5, 118], zoom: 8 },
    beijing: { center: [40, 116.4], zoom: 9 },
    shanghai: { center: [31.2, 121.5], zoom: 10 },
    guangdong: { center: [23, 113.5], zoom: 8 },
    sichuan: { center: [30.5, 104], zoom: 7 },
    nationwide: { center: [35, 105], zoom: 5 }
};

function locateTo(locationKey) {
    const loc = QUICK_LOCATIONS[locationKey];
    if (loc) {
        mapManager.map.setView(loc.center, loc.zoom);
    }
}
```

---

## 六、实施步骤

### 阶段一：数据层改造（优先级P0）

| 步骤 | 任务 | 文件 |
|------|------|------|
| 1.1 | 修改products表默认产地 | `database/schema.sql` |
| 1.2 | 设计8大类目配置结构 | `backend/init_data.py` |
| 1.3 | 实现全国产地列表 | `backend/init_data.py` |
| 1.4 | 重构产品生成函数 | `backend/init_data.py` |
| 1.5 | 验证生成6000+条产品 | 测试 |

### 阶段二：地图工具改造（优先级P1）

| 步骤 | 任务 | 文件 |
|------|------|------|
| 2.1 | 设计地区数据包结构 | `public/tools/route-planning/regions/` |
| 2.2 | 创建20个地区数据文件 | 同上 |
| 2.3 | 添加区域选择器UI | `index.html` |
| 2.4 | 实现区域切换逻辑 | `app.js` |
| 2.5 | 冷链工具添加快捷定位 | `cold-chain-multimodal/` |

### 阶段三：测试验证（优先级P2）

| 步骤 | 任务 |
|------|------|
| 3.1 | 验证原版漳州数据完整保留 |
| 3.2 | 验证20个地区切换正常 |
| 3.3 | 验证产品数据6000+且分布均衡 |
| 3.4 | 验证所有原有功能不受影响 |

---

## 七、注意事项

### 7.1 随机数据可复现

```python
# 必须固定随机种子
random.seed(42)
products = generate_products_national()
```

### 7.2 性能优化

- 产品列表需分页加载（page_size=50）
- 地图标记按需渲染，避免一次性加载全部
- 地区数据包按需加载（懒加载）

### 7.3 离线地图瓦片

当前离线瓦片可能不支持全国缩放级别，需要：
1. 检查 `public/tools/*/tiles/` 覆盖范围
2. 如不足，考虑使用在线地图或补充瓦片

### 7.4 首页不变

首页的"项目工作情境"等内容保持不变，本次改动只涉及内部工具。

---

## 八、快速参考

### 关键文件路径

```
backend/init_data.py          # 产品/供应商/客户数据生成
database/schema.sql           # 数据库表结构
public/tools/route-planning/  # 物流路线规划工具
public/tools/cold-chain-multimodal/  # 冷链多式联运工具
```

### 常用命令

```bash
# 重置数据库（慎用）
cd backend && python -c "from database import reset_db; reset_db()"

# 前端开发
npm run dev

# 后端开发
cd backend && source venv/bin/activate && python main.py
```

### 版本恢复

```bash
# 恢复到漳州原版
git checkout v1.0-zhangzhou
```
