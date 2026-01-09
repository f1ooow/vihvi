/**
 * 冷链多式联运方案设计仿真系统 - 预置数据
 * 数据来源：《项目五-辅助材料1-干线物流渠道参数表》
 */

// 任务基础信息
const TASK_INFO = {
    cargoName: '高品质有机叶菜（菜心、芥蓝等）',
    cargoWeight: 5,  // 吨
    cargoValue: 100000,  // 元
    origin: '福建省漳州市（蔬菜基地）',
    destination: '北京市（高端批发市场）',
    distance: 2000,  // 公里
    qualityRequirement: '损耗率控制在5%以内',
    tempRequirement: '0-4℃',
    maxTransferTime: 20,  // 分钟
    maxLossRate: 5,  // 最大损耗率（%）
    cargoFragilityFactor: 1.2  // 易损货物系数（叶菜类易损）
};

// 运输方式参数
const TRANSPORT_PARAMS = {
    road: {
        name: '冷链汽运',
        nameShort: '公路',
        color: '#43A047',
        lineStyle: 'solid',
        unitPrice: 0.35,  // 元/吨·公里
        timeRange: '28-32小时',
        avgSpeed: 65,  // km/h（考虑休息）
        damageRate: 0.10,  // 10%
        damageRateRange: '8%-12%',
        frequency: '随时可发',
        minLoad: 1,  // 吨
        maxLoad: 30,  // 吨
        tempStability: '中等（受路况影响）',
        weatherSensitivity: '高（雨雪影响大）',
        needsTransfer: false,
        transferRisk: '低',
        advantages: '门到门服务，无需中转换装，调度灵活',
        disadvantages: '时效较长，货损率较高，受天气路况影响大',
        // 计算结果
        freight: 3500,  // 5吨 × 2000公里 × 0.35元
        transferFee: 0,
        totalFreight: 3500,
        damageCost: 10000,  // 10万元 × 10%
        totalCost: 13500,
        // 新增：成本参数
        costPerKm: 0.35,  // 每公里运费（元/吨·公里）
        fixedCost: 500,  // 固定起运费（元）
        costPerHour: 50,  // 按时间计费（元/小时，如司机工资）
        // 新增：损耗率参数
        baseLossRatePerHr: 0.15,  // 基础损耗率（%/小时）
        tempExcursionLossFactor: 2.0,  // 温度偏离额外损耗系数
        speedFactor: 1.0,  // 路况/天气影响系数
        lossFactor: 1.0  // 特定情境损耗系数
    },
    rail: {
        name: '高铁快运',
        nameShort: '铁路',
        color: '#1E88E5',
        lineStyle: 'dashed',
        unitPrice: 0.80,  // 元/吨·公里
        timeRange: '12-15小时',
        avgSpeed: 250,  // km/h
        mainLineTime: 8,  // 小时（干线）
        damageRate: 0.04,  // 4%
        damageRateRange: '3%-5%',
        frequency: '每日2-3班',
        minLoad: 0.5,  // 吨
        maxLoad: 10,  // 吨
        tempStability: '较好',
        weatherSensitivity: '低',
        needsTransfer: true,
        transferRisk: '中（需换装）',
        route: '漳州→福州→北京（京福高铁）',
        startStation: '漳州站/漳州东站',
        endStation: '北京南站',
        advantages: '时效快，准点率高，温控稳定',
        disadvantages: '需两端短驳，换装存在断链风险，班次有限',
        // 计算结果
        freight: 8000,  // 5吨 × 2000公里 × 0.80元
        transferFee: 2000,  // 始发端800元 + 终到端1200元
        totalFreight: 10000,
        damageCost: 4000,  // 10万元 × 4%
        totalCost: 14000,
        // 新增：成本参数
        costPerKm: 0.80,  // 每公里运费（元/吨·公里）
        fixedCost: 1200,  // 固定起运费（元）
        costPerHour: 30,  // 按时间计费（元/小时）
        // 新增：损耗率参数
        baseLossRatePerHr: 0.08,  // 基础损耗率（%/小时）
        tempExcursionLossFactor: 1.5,  // 温度偏离额外损耗系数
        speedFactor: 1.0,  // 路况/天气影响系数
        lossFactor: 1.0  // 特定情境损耗系数
    },
    air: {
        name: '航空货运',
        nameShort: '航空',
        color: '#FB8C00',
        lineStyle: 'dotdash',
        unitPrice: 3.50,  // 元/吨·公里
        timeRange: '5-6小时',
        avgSpeed: 800,  // km/h
        flightTime: 2.5,  // 小时
        damageRate: 0.015,  // 1.5%
        damageRateRange: '1%-2%',
        frequency: '每日1-2班',
        minLoad: 0.1,  // 吨
        maxLoad: 5,  // 吨
        tempStability: '良好',
        weatherSensitivity: '中（大雾影响）',
        needsTransfer: true,
        transferRisk: '中（需换装）',
        route: '厦门高崎机场→北京大兴机场',
        startStation: '厦门高崎国际机场（距漳州约50公里）',
        endStation: '北京大兴国际机场',
        advantages: '时效最快，货损率最低',
        disadvantages: '运费最高，受天气影响，需提前订舱',
        // 计算结果
        freight: 35000,  // 5吨 × 2000公里 × 3.50元
        transferFee: 3500,  // 始发端1500元 + 终到端2000元
        totalFreight: 38500,
        damageCost: 1500,  // 10万元 × 1.5%
        totalCost: 40000,
        // 新增：成本参数
        costPerKm: 3.50,  // 每公里运费（元/吨·公里）
        fixedCost: 3000,  // 固定起运费（元，包括燃油附加费）
        costPerHour: 100,  // 按时间计费（元/小时）
        // 新增：损耗率参数
        baseLossRatePerHr: 0.05,  // 基础损耗率（%/小时）
        tempExcursionLossFactor: 1.2,  // 温度偏离额外损耗系数
        speedFactor: 1.0,  // 路况/天气影响系数
        lossFactor: 1.0  // 特定情境损耗系数
    }
};

// 加权评分数据
const SCORING_DATA = {
    road: { timeliness: 3, economy: 10, safety: 3 },
    rail: { timeliness: 6, economy: 6, safety: 6 },
    air: { timeliness: 10, economy: 3, safety: 10 }
};

// 叶菜保鲜特性
const CARGO_PROPERTIES = {
    optimalTemp: '0-4℃',
    humidity: '90%-95%',
    shelfLifeColdChain: '5-7天',
    shelfLifeNormal: '1-2天',
    breakSensitivity: '高（温度波动>5℃易损伤）'
};

// 推荐节点数据 - 高铁快运方案
const RAIL_NODES = [
    { id: 'origin', type: 'origin', name: '漳州蔬菜基地', location: '福建省漳州市', facilities: ['预冷库', '分拣中心'] },
    { id: 'start_station', type: 'transfer', name: '漳州站', location: '漳州市区', facilities: ['冷链货运站台'] },
    { id: 'end_station', type: 'transfer', name: '北京南站', location: '北京市', facilities: ['冷链货运站台'] },
    { id: 'destination', type: 'destination', name: '北京高端批发市场', location: '北京市', facilities: ['冷藏库'] }
];

// 推荐节点数据 - 航空货运方案
const AIR_NODES = [
    { id: 'origin', type: 'origin', name: '漳州蔬菜基地', location: '福建省漳州市', facilities: ['预冷库', '分拣中心'] },
    { id: 'start_airport', type: 'transfer', name: '厦门高崎国际机场', location: '厦门市（距漳州约50公里）', facilities: ['航空冷链货站'] },
    { id: 'end_airport', type: 'transfer', name: '北京大兴国际机场', location: '北京市大兴区', facilities: ['航空冷链货站'] },
    { id: 'destination', type: 'destination', name: '北京高端批发市场', location: '北京市', facilities: ['冷藏库'] }
];

// 天气与路况模拟数据
const WEATHER_DATA = [
    { region: '漳州地区', weather: '多云，15-22℃', roadCondition: '道路通畅', impact: '无影响' },
    { region: '福建山区段', weather: '小雨转阴', roadCondition: '部分路段湿滑', impact: '轻微影响' },
    { region: '江西段', weather: '晴，8-18℃', roadCondition: '道路通畅', impact: '无影响' },
    { region: '安徽段', weather: '阴，5-12℃', roadCondition: '道路通畅', impact: '无影响' },
    { region: '山东段', weather: '多云，2-10℃', roadCondition: '道路通畅', impact: '无影响' },
    { region: '北京地区', weather: '晴，-2-8℃', roadCondition: '早晚高峰拥堵', impact: '末端配送需避峰' }
];

// 模板数据 - 高铁快运方案
const TEMPLATE_RAIL = {
    name: '高铁快运多式联运方案',
    nodes: [
        { id: 'n1', type: 'origin', name: '漳州蔬菜基地', location: '福建省漳州市', x: 100, y: 300, facilities: ['预冷库'] },
        { id: 'n2', type: 'transfer', name: '漳州站', location: '漳州市区', x: 350, y: 300, facilities: ['冷链站台'], transferTime: 15 },
        { id: 'n3', type: 'transfer', name: '北京南站', location: '北京市', x: 650, y: 300, facilities: ['冷链站台'], transferTime: 18 },
        { id: 'n4', type: 'destination', name: '北京批发市场', location: '北京市', x: 900, y: 300, facilities: ['冷藏库'] }
    ],
    lines: [
        { id: 'l1', from: 'n1', to: 'n2', transport: 'road', distance: 30, time: 1 },
        { id: 'l2', from: 'n2', to: 'n3', transport: 'rail', distance: 1800, time: 8 },
        { id: 'l3', from: 'n3', to: 'n4', transport: 'road', distance: 40, time: 1.5 }
    ],
    tempControl: { min: 0, max: 4 }
};

// 校验规则
const VALIDATION_RULES = {
    requiredNodeTypes: ['origin', 'destination'],
    minNodes: 2,
    maxTransferTime: 20,  // 分钟
    tempRange: { min: 0, max: 4 },
    requiredLabels: ['tempControl'],
    maxLossRate: 5  // 最大损耗率（%）
};

// 加权评分权重配置（V2.4优化）
// 基于学习任务："在确保鲜活度前提下，严格控制成本"
const SCORING_WEIGHTS = {
    time: 0.25,      // 时效权重 25%
    cost: 0.50,      // 成本权重 50%（提高，体现成本控制重要性）
    lossRate: 0.25   // 损耗率权重 25%
};

// 中转站操作成本配置
const TRANSFER_COSTS = {
    default: 300,  // 默认中转成本（元）
    road_to_rail: 400,  // 公路转铁路
    road_to_air: 500,   // 公路转航空
    rail_to_road: 400,  // 铁路转公路
    air_to_road: 500    // 航空转公路
};

// 换装时间对损耗率的影响
const TRANSFER_TIME_LOSS_CONFIG = {
    standardTime: 20,  // 标准换装时间（分钟）
    lossFactorPerMinute: 0.05  // 每超标1分钟增加的损耗率（%）
};

// 离线地理编码数据库（中国主要城市、机场、高铁站、港口）
const OFFLINE_GEOCODING = {
    // 省会城市和直辖市
    '北京市': { lat: 39.9, lon: 116.4 },
    '上海市': { lat: 31.23, lon: 121.47 },
    '天津市': { lat: 39.13, lon: 117.2 },
    '重庆市': { lat: 29.56, lon: 106.55 },
    '广州市': { lat: 23.13, lon: 113.26 },
    '深圳市': { lat: 22.54, lon: 114.06 },
    '杭州市': { lat: 30.25, lon: 120.17 },
    '南京市': { lat: 32.06, lon: 118.78 },
    '武汉市': { lat: 30.59, lon: 114.31 },
    '成都市': { lat: 30.67, lon: 104.07 },
    '西安市': { lat: 34.27, lon: 108.93 },
    '郑州市': { lat: 34.75, lon: 113.63 },
    '长沙市': { lat: 28.23, lon: 112.94 },
    '济南市': { lat: 36.65, lon: 117.12 },
    '沈阳市': { lat: 41.8, lon: 123.43 },
    '哈尔滨市': { lat: 45.75, lon: 126.63 },
    '昆明市': { lat: 25.04, lon: 102.72 },
    '南宁市': { lat: 22.82, lon: 108.37 },
    '贵阳市': { lat: 26.58, lon: 106.72 },
    '福州市': { lat: 26.08, lon: 119.3 },
    '厦门市': { lat: 24.48, lon: 118.08 },
    '漳州市': { lat: 24.5, lon: 117.6 },
    '泉州市': { lat: 24.87, lon: 118.67 },
    '合肥市': { lat: 31.82, lon: 117.23 },
    '南昌市': { lat: 28.68, lon: 115.86 },
    '长春市': { lat: 43.88, lon: 125.32 },
    '太原市': { lat: 37.87, lon: 112.55 },
    '石家庄市': { lat: 38.05, lon: 114.48 },
    '呼和浩特市': { lat: 40.84, lon: 111.75 },
    '乌鲁木齐市': { lat: 43.83, lon: 87.62 },
    '拉萨市': { lat: 29.65, lon: 91.13 },
    '兰州市': { lat: 36.06, lon: 103.83 },
    '银川市': { lat: 38.47, lon: 106.27 },
    '西宁市': { lat: 36.62, lon: 101.78 },
    '海口市': { lat: 20.04, lon: 110.32 },

    // 主要机场
    '北京首都国际机场': { lat: 40.08, lon: 116.58 },
    '北京大兴国际机场': { lat: 39.51, lon: 116.41 },
    '上海浦东国际机场': { lat: 31.14, lon: 121.81 },
    '上海虹桥国际机场': { lat: 31.20, lon: 121.34 },
    '广州白云国际机场': { lat: 23.39, lon: 113.30 },
    '深圳宝安国际机场': { lat: 22.64, lon: 113.81 },
    '成都双流国际机场': { lat: 30.58, lon: 103.95 },
    '成都天府国际机场': { lat: 30.31, lon: 104.44 },
    '杭州萧山国际机场': { lat: 30.23, lon: 120.43 },
    '西安咸阳国际机场': { lat: 34.45, lon: 108.75 },
    '厦门高崎国际机场': { lat: 24.54, lon: 118.13 },
    '武汉天河国际机场': { lat: 30.78, lon: 114.21 },
    '南京禄口国际机场': { lat: 31.74, lon: 118.86 },
    '重庆江北国际机场': { lat: 29.72, lon: 106.64 },
    '昆明长水国际机场': { lat: 25.10, lon: 102.93 },

    // 主要高铁站
    '北京南站': { lat: 39.87, lon: 116.38 },
    '北京西站': { lat: 39.89, lon: 116.32 },
    '上海虹桥站': { lat: 31.20, lon: 121.32 },
    '广州南站': { lat: 23.00, lon: 113.26 },
    '深圳北站': { lat: 22.61, lon: 114.03 },
    '杭州东站': { lat: 30.29, lon: 120.21 },
    '南京南站': { lat: 31.95, lon: 118.71 },
    '武汉站': { lat: 30.61, lon: 114.43 },
    '成都东站': { lat: 30.62, lon: 104.14 },
    '西安北站': { lat: 34.37, lon: 108.96 },
    '郑州东站': { lat: 34.78, lon: 113.72 },
    '长沙南站': { lat: 28.15, lon: 113.08 },
    '福州站': { lat: 26.08, lon: 119.30 },
    '厦门北站': { lat: 24.61, lon: 118.14 },
    '漳州站': { lat: 24.52, lon: 117.65 },
    '泉州站': { lat: 24.91, lon: 118.59 },

    // 主要港口
    '上海港': { lat: 31.40, lon: 121.50 },
    '深圳港': { lat: 22.48, lon: 114.13 },
    '宁波舟山港': { lat: 29.94, lon: 122.11 },
    '广州港': { lat: 23.10, lon: 113.60 },
    '青岛港': { lat: 36.07, lon: 120.32 },
    '天津港': { lat: 38.98, lon: 117.73 },
    '厦门港': { lat: 24.45, lon: 118.08 },
    '大连港': { lat: 38.92, lon: 121.63 },

    // === 冷链仿真系统专用节点数据 ===

    // 漳州产地节点
    '漳州蔬菜基地': { lat: 24.5, lon: 117.2 },
    '漳州市南靖县书洋镇有机蔬菜基地': { lat: 24.5, lon: 117.2 },
    '漳州市南靖县': { lat: 24.5, lon: 117.2 },
    '福建漳州蔬菜基地': { lat: 24.5, lon: 117.2 },
    '福建省漳州市': { lat: 24.5, lon: 117.6 },
    '福建漳州': { lat: 24.5, lon: 117.6 },
    '漳州': { lat: 24.5, lon: 117.6 },

    // 漳州运输枢纽
    '漳州站': { lat: 24.52, lon: 117.65 },
    '漳州市芗城区漳州站': { lat: 24.52, lon: 117.65 },
    '漳州火车站': { lat: 24.52, lon: 117.65 },
    '漳州东站': { lat: 24.52, lon: 117.71 },

    // 厦门枢纽
    '厦门高崎机场': { lat: 24.54, lon: 118.13 },
    '厦门高崎国际机场': { lat: 24.54, lon: 118.13 },
    '厦门市湖里区': { lat: 24.54, lon: 118.13 },
    '厦门机场': { lat: 24.54, lon: 118.13 },
    '厦门': { lat: 24.48, lon: 118.08 },

    // 广州产地节点
    '广州蔬菜基地': { lat: 23.15, lon: 113.22 },
    '广州江南果菜批发市场': { lat: 23.08, lon: 113.22 },
    '江南果菜市场': { lat: 23.08, lon: 113.22 },
    '广东省广州市': { lat: 23.13, lon: 113.26 },
    '广州': { lat: 23.13, lon: 113.26 },

    // 广州运输枢纽
    '广州南站': { lat: 23.00, lon: 113.26 },
    '广州火车站': { lat: 23.15, lon: 113.26 },
    '广州东站': { lat: 23.15, lon: 113.33 },
    '广州白云机场': { lat: 23.39, lon: 113.30 },
    '白云机场': { lat: 23.39, lon: 113.30 },
    '广州机场': { lat: 23.39, lon: 113.30 },

    // 北京枢纽
    '北京南站': { lat: 39.87, lon: 116.38 },
    '北京市丰台区': { lat: 39.87, lon: 116.38 },
    '北京西站': { lat: 39.89, lon: 116.32 },
    '北京站': { lat: 39.90, lon: 116.43 },
    '首都国际机场': { lat: 40.08, lon: 116.58 },
    '北京首都国际机场': { lat: 40.08, lon: 116.58 },
    '首都机场': { lat: 40.08, lon: 116.58 },
    '北京机场': { lat: 40.08, lon: 116.58 },
    '北京市顺义区': { lat: 40.08, lon: 116.58 },
    '大兴机场': { lat: 39.51, lon: 116.41 },
    '北京大兴机场': { lat: 39.51, lon: 116.41 },
    '北京': { lat: 39.9, lon: 116.4 },

    // 北京目的地
    '新发地批发市场': { lat: 39.8, lon: 116.3 },
    '北京市丰台区新发地': { lat: 39.8, lon: 116.3 },
    '北京新发地': { lat: 39.8, lon: 116.3 },
    '新发地': { lat: 39.8, lon: 116.3 },
    '新发地市场': { lat: 39.8, lon: 116.3 },

    // 上海枢纽
    '上海': { lat: 31.23, lon: 121.47 },
    '上海虹桥站': { lat: 31.20, lon: 121.32 },
    '上海虹桥机场': { lat: 31.20, lon: 121.34 },
    '虹桥站': { lat: 31.20, lon: 121.32 },
    '虹桥机场': { lat: 31.20, lon: 121.34 },
    '浦东机场': { lat: 31.14, lon: 121.81 },
    '上海浦东机场': { lat: 31.14, lon: 121.81 }
};

// 导出数据供其他模块使用
window.AppData = {
    TASK_INFO,
    TRANSPORT_PARAMS,
    SCORING_DATA,
    CARGO_PROPERTIES,
    RAIL_NODES,
    AIR_NODES,
    WEATHER_DATA,
    TEMPLATE_RAIL,
    VALIDATION_RULES,
    OFFLINE_GEOCODING,
    SCORING_WEIGHTS,
    TRANSFER_COSTS,
    TRANSFER_TIME_LOSS_CONFIG
};
