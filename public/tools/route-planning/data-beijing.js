// 北京市物流路线规划数据
// 场景：新发地农产品批发市场配送至城区各客户

// 北京配送中心数据
const beijingDepot = {
    id: 'DC',
    name: '新发地农产品物流中心',
    location: '丰台区新发地批发市场',
    coordinates: { x: 259, y: 440 },
    geoCoordinates: { lat: 39.80, lon: 116.30 },
    operatingHours: { start: '04:00', end: '18:00' }
};

// 北京客户点数据
const beijingCustomers = [
    {
        id: 'A01',
        name: '物美超市（西单店）',
        type: '大型超市',
        address: '西城区西单北大街',
        region: '西城区',
        coordinates: { x: 269, y: 219 },
        geoCoordinates: { lat: 39.91, lon: 116.37 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 18,
        unitWeight: 3.0,
        totalWeight: 54.0,
        cargoType: '蔬菜、水果、肉类',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '须在开门前送达'
    },
    {
        id: 'A02',
        name: '北京饭店',
        type: '星级酒店',
        address: '东城区东长安街33号',
        region: '东城区',
        coordinates: { x: 411, y: 242 },
        geoCoordinates: { lat: 39.91, lon: 116.42 },
        timeWindow: { start: '07:00', end: '09:00' },
        demand: 12,
        unitWeight: 5.0,
        totalWeight: 60.0,
        cargoType: '高端海鲜、有机蔬菜、进口水果',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '走员工通道，需验收签字'
    },
    {
        id: 'A03',
        name: '全聚德（前门店）',
        type: '高端餐厅',
        address: '东城区前门大街',
        region: '东城区',
        coordinates: { x: 357, y: 283 },
        geoCoordinates: { lat: 39.90, lon: 116.40 },
        timeWindow: { start: '08:00', end: '10:00' },
        demand: 10,
        unitWeight: 4.5,
        totalWeight: 45.0,
        cargoType: '鲜鸭、蔬菜、调料',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '需验收称重'
    },
    {
        id: 'B01',
        name: '盒马鲜生（望京店）',
        type: '新零售超市',
        address: '朝阳区望京SOHO',
        region: '朝阳区',
        coordinates: { x: 558, y: 149 },
        geoCoordinates: { lat: 40.00, lon: 116.48 },
        timeWindow: { start: '05:30', end: '07:00' },
        demand: 22,
        unitWeight: 2.8,
        totalWeight: 61.6,
        cargoType: '蔬菜、水果、海鲜、肉类',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '须最早送达，有冷链交接要求'
    },
    {
        id: 'B02',
        name: '永辉超市（国贸店）',
        type: '生鲜超市',
        address: '朝阳区国贸商城B1',
        region: '朝阳区',
        coordinates: { x: 521, y: 248 },
        geoCoordinates: { lat: 39.91, lon: 116.46 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 16,
        unitWeight: 3.2,
        totalWeight: 51.2,
        cargoType: '蔬菜、水果、肉类、水产',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '地下卸货口'
    },
    {
        id: 'B03',
        name: '清华大学食堂',
        type: '高校食堂',
        address: '海淀区清华园',
        region: '海淀区',
        coordinates: { x: 289, y: 97 },
        geoCoordinates: { lat: 40.00, lon: 116.33 },
        timeWindow: { start: '05:00', end: '06:30' },
        demand: 35,
        unitWeight: 4.0,
        totalWeight: 140.0,
        cargoType: '蔬菜、肉类、豆制品、米面',
        serviceTime: 20,
        priority: '最紧急',
        specialRequirements: '须最早送达，需分批卸货'
    },
    {
        id: 'B04',
        name: '北大食堂',
        type: '高校食堂',
        address: '海淀区颐和园路',
        region: '海淀区',
        coordinates: { x: 204, y: 117 },
        geoCoordinates: { lat: 39.99, lon: 116.31 },
        timeWindow: { start: '05:00', end: '06:30' },
        demand: 32,
        unitWeight: 4.0,
        totalWeight: 128.0,
        cargoType: '蔬菜、肉类、豆制品、米面',
        serviceTime: 20,
        priority: '最紧急',
        specialRequirements: '须最早送达'
    },
    {
        id: 'C01',
        name: '京东七鲜超市（丰台店）',
        type: '新零售超市',
        address: '丰台区丽泽商务区',
        region: '丰台区',
        coordinates: { x: 151, y: 352 },
        geoCoordinates: { lat: 39.87, lon: 116.32 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 14,
        unitWeight: 2.5,
        totalWeight: 35.0,
        cargoType: '蔬菜、水果、海鲜',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: ''
    },
    {
        id: 'C02',
        name: '便宜坊（方庄店）',
        type: '老字号餐厅',
        address: '丰台区方庄路',
        region: '丰台区',
        coordinates: { x: 402, y: 414 },
        geoCoordinates: { lat: 39.85, lon: 116.43 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 8,
        unitWeight: 4.8,
        totalWeight: 38.4,
        cargoType: '鲜鸭、蔬菜、调料',
        serviceTime: 10,
        priority: '一般',
        specialRequirements: ''
    },
    {
        id: 'D01',
        name: '首都机场员工餐厅',
        type: '企业食堂',
        address: '顺义区首都机场T3',
        region: '顺义区',
        coordinates: { x: 651, y: 72 },
        geoCoordinates: { lat: 40.08, lon: 116.60 },
        timeWindow: { start: '04:00', end: '06:00' },
        demand: 40,
        unitWeight: 3.5,
        totalWeight: 140.0,
        cargoType: '蔬菜、肉类、主食原料',
        serviceTime: 25,
        priority: '最紧急',
        specialRequirements: '须最早送达，需安检'
    },
    {
        id: 'D02',
        name: '华为北研所食堂',
        type: '企业食堂',
        address: '海淀区上地信息路',
        region: '海淀区',
        coordinates: { x: 151, y: 70 },
        geoCoordinates: { lat: 40.04, lon: 116.30 },
        timeWindow: { start: '06:00', end: '07:30' },
        demand: 28,
        unitWeight: 3.8,
        totalWeight: 106.4,
        cargoType: '蔬菜、肉类、豆制品',
        serviceTime: 20,
        priority: '紧急',
        specialRequirements: '需预约入园'
    },
    {
        id: 'E01',
        name: '三里屯太古里餐饮区',
        type: '餐饮集群',
        address: '朝阳区三里屯路',
        region: '朝阳区',
        coordinates: { x: 470, y: 196 },
        geoCoordinates: { lat: 39.94, lon: 116.45 },
        timeWindow: { start: '10:00', end: '12:00' },
        demand: 15,
        unitWeight: 3.0,
        totalWeight: 45.0,
        cargoType: '蔬菜、肉类、进口食材',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多点分送'
    },
    // === 新增客户 A04-A05, B05-B06, C03-C04, D03-D04 ===
    {
        id: 'A04',
        name: '金融街丽思卡尔顿酒店',
        type: '星级酒店',
        address: '西城区金城坊东街',
        region: '西城区',
        coordinates: { x: 247, y: 233 },
        geoCoordinates: { lat: 39.92, lon: 116.36 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 14,
        unitWeight: 5.0,
        totalWeight: 70.0,
        cargoType: '高端海鲜、有机蔬菜、烘焙原料',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '地下卸货，需预约'
    },
    {
        id: 'A05',
        name: '王府井银泰in88餐饮区',
        type: '餐饮集群',
        address: '东城区王府井大街88号',
        region: '东城区',
        coordinates: { x: 403, y: 222 },
        geoCoordinates: { lat: 39.91, lon: 116.41 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 12,
        unitWeight: 3.5,
        totalWeight: 42.0,
        cargoType: '半成品菜、蔬菜、进口牛排',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '分店分送'
    },
    {
        id: 'B05',
        name: '家乐福（双井店）',
        type: '大型超市',
        address: '朝阳区广渠路',
        region: '朝阳区',
        coordinates: { x: 501, y: 298 },
        geoCoordinates: { lat: 39.89, lon: 116.47 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 20,
        unitWeight: 2.9,
        totalWeight: 58.0,
        cargoType: '蔬菜、水果、乳制品、肉类',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '冷链交接'
    },
    {
        id: 'B06',
        name: '中关村软件园员工食堂',
        type: '企业食堂',
        address: '海淀区东升镇软件园',
        region: '海淀区',
        coordinates: { x: 198, y: 138 },
        geoCoordinates: { lat: 40.05, lon: 116.28 },
        timeWindow: { start: '05:00', end: '07:00' },
        demand: 26,
        unitWeight: 3.6,
        totalWeight: 93.6,
        cargoType: '蔬菜、肉类、豆制品、米面',
        serviceTime: 20,
        priority: '最紧急',
        specialRequirements: '需厂区通行证'
    },
    {
        id: 'C03',
        name: '丽泽SOHO商务餐厅集配',
        type: '商务餐饮',
        address: '丰台区丽泽路',
        region: '丰台区',
        coordinates: { x: 182, y: 359 },
        geoCoordinates: { lat: 39.86, lon: 116.30 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 10,
        unitWeight: 3.2,
        totalWeight: 32.0,
        cargoType: '简餐半成品、沙拉、烘焙',
        serviceTime: 12,
        priority: '一般',
        specialRequirements: '高层集中卸货'
    },
    {
        id: 'C04',
        name: '物美超市（花乡店）',
        type: '大型超市',
        address: '丰台区花乡南路',
        region: '丰台区',
        coordinates: { x: 120, y: 382 },
        geoCoordinates: { lat: 39.83, lon: 116.27 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 18,
        unitWeight: 2.7,
        totalWeight: 48.6,
        cargoType: '蔬菜、水果、禽肉、米面油',
        serviceTime: 12,
        priority: '紧急',
        specialRequirements: ''
    },
    {
        id: 'D03',
        name: '国家会展中心万豪酒店',
        type: '星级酒店',
        address: '顺义区天竺裕翔路',
        region: '顺义区',
        coordinates: { x: 621, y: 118 },
        geoCoordinates: { lat: 40.05, lon: 116.55 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 18,
        unitWeight: 4.8,
        totalWeight: 86.4,
        cargoType: '高端食材、海鲜、果蔬',
        serviceTime: 18,
        priority: '紧急',
        specialRequirements: '会展期需安检'
    },
    {
        id: 'D04',
        name: '城市副中心万达广场后场',
        type: '商业餐饮+超市',
        address: '通州区新华东街',
        region: '通州区',
        coordinates: { x: 660, y: 278 },
        geoCoordinates: { lat: 39.90, lon: 116.65 },
        timeWindow: { start: '08:30', end: '10:30' },
        demand: 20,
        unitWeight: 3.3,
        totalWeight: 66.0,
        cargoType: '连锁餐饮原料、鲜活水产',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '需配合商场卸货时间窗'
    }
];

// 北京拥堵区域
const beijingCongestionZones = [
    {
        id: 'CZ01',
        name: '国贸CBD拥堵区',
        region: {
            topLeft: { x: 500, y: 180 },
            bottomRight: { x: 660, y: 260 }
        },
        geoCoordinates: {
            topLeft: { lat: 39.92, lon: 116.44 },
            bottomRight: { lat: 39.90, lon: 116.48 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:30',
                end: '09:30',
                level: '严重拥堵',
                speedFactor: 0.25,
                description: 'CBD核心区，车速<10km/h'
            },
            {
                period: '晚高峰',
                start: '17:30',
                end: '20:00',
                level: '严重拥堵',
                speedFactor: 0.25,
                description: '下班高峰，车速<10km/h'
            }
        ],
        reason: 'CBD商务区'
    },
    {
        id: 'CZ02',
        name: '西直门立交拥堵区',
        region: {
            topLeft: { x: 260, y: 110 },
            bottomRight: { x: 420, y: 190 }
        },
        geoCoordinates: {
            topLeft: { lat: 39.95, lon: 116.34 },
            bottomRight: { lat: 39.93, lon: 116.37 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:00',
                end: '09:00',
                level: '拥堵',
                speedFactor: 0.5,
                description: '交通枢纽，车速10-20km/h'
            },
            {
                period: '晚高峰',
                start: '17:00',
                end: '19:00',
                level: '严重拥堵',
                speedFactor: 0.25,
                description: '车速<10km/h'
            }
        ],
        reason: '交通枢纽'
    },
    {
        id: 'CZ03',
        name: '望京拥堵区',
        region: {
            topLeft: { x: 540, y: 80 },
            bottomRight: { x: 700, y: 160 }
        },
        geoCoordinates: {
            topLeft: { lat: 40.02, lon: 116.46 },
            bottomRight: { lat: 39.98, lon: 116.50 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '08:00',
                end: '10:00',
                level: '拥堵',
                speedFactor: 0.5,
                description: '科技园区上班高峰'
            }
        ],
        reason: '科技园区'
    },
    {
        id: 'CZ04',
        name: '中关村拥堵区',
        region: {
            topLeft: { x: 250, y: 60 },
            bottomRight: { x: 410, y: 140 }
        },
        geoCoordinates: {
            topLeft: { lat: 40.02, lon: 116.30 },
            bottomRight: { lat: 39.98, lon: 116.35 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '08:00',
                end: '10:00',
                level: '拥堵',
                speedFactor: 0.5,
                description: '高校+科技园区'
            },
            {
                period: '晚高峰',
                start: '17:00',
                end: '19:00',
                level: '拥堵',
                speedFactor: 0.5,
                description: '车速10-20km/h'
            }
        ],
        reason: '高校科技区'
    },
    {
        id: 'CZ05',
        name: '长安街沿线',
        region: {
            topLeft: { x: 370, y: 170 },
            bottomRight: { x: 530, y: 250 }
        },
        geoCoordinates: {
            topLeft: { lat: 39.915, lon: 116.38 },
            bottomRight: { lat: 39.905, lon: 116.44 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:00',
                end: '09:00',
                level: '缓行',
                speedFactor: 0.75,
                description: '主干道，车速20-30km/h'
            }
        ],
        reason: '城市主干道'
    },
    // === 新增拥堵区域 CZ06-CZ10 ===
    {
        id: 'CZ06',
        name: '三里屯商业区',
        region: { topLeft: { x: 470, y: 150 }, bottomRight: { x: 630, y: 230 } },
        geoCoordinates: { topLeft: { lat: 39.94, lon: 116.45 }, bottomRight: { lat: 39.92, lon: 116.47 } },
        timeSlots: [
            { period: '早高峰', start: '07:30', end: '09:30', level: '拥堵', speedFactor: 0.5, description: '上班车流+早间配送集中' },
            { period: '晚高峰', start: '17:00', end: '21:00', level: '严重拥堵', speedFactor: 0.25, description: '餐饮客流+下班高峰' }
        ],
        reason: '商业餐饮核心区'
    },
    {
        id: 'CZ07',
        name: '西单商圈',
        region: { topLeft: { x: 300, y: 140 }, bottomRight: { x: 460, y: 220 } },
        geoCoordinates: { topLeft: { lat: 39.92, lon: 116.36 }, bottomRight: { lat: 39.90, lon: 116.38 } },
        timeSlots: [
            { period: '早高峰', start: '07:00', end: '09:00', level: '拥堵', speedFactor: 0.5, description: '主干路口排队' },
            { period: '晚高峰', start: '17:00', end: '19:30', level: '严重拥堵', speedFactor: 0.25, description: '购物客流集中' }
        ],
        reason: '核心商圈'
    },
    {
        id: 'CZ08',
        name: '北京南站枢纽区',
        region: { topLeft: { x: 350, y: 320 }, bottomRight: { x: 510, y: 400 } },
        geoCoordinates: { topLeft: { lat: 39.87, lon: 116.38 }, bottomRight: { lat: 39.86, lon: 116.40 } },
        timeSlots: [
            { period: '早高峰', start: '06:30', end: '09:00', level: '拥堵', speedFactor: 0.5, description: '客流+出租/网约车聚集' },
            { period: '午间返程', start: '15:00', end: '17:00', level: '缓行', speedFactor: 0.75, description: '到发车集中' },
            { period: '晚高峰', start: '17:00', end: '20:00', level: '严重拥堵', speedFactor: 0.25, description: '下班+到站叠加' }
        ],
        reason: '铁路枢纽'
    },
    {
        id: 'CZ09',
        name: '亚运村/北四环',
        region: { topLeft: { x: 520, y: 50 }, bottomRight: { x: 680, y: 130 } },
        geoCoordinates: { topLeft: { lat: 40.01, lon: 116.40 }, bottomRight: { lat: 39.98, lon: 116.43 } },
        timeSlots: [
            { period: '早高峰', start: '07:00', end: '09:30', level: '拥堵', speedFactor: 0.5, description: '四环主路早高峰' },
            { period: '晚高峰', start: '17:00', end: '19:30', level: '拥堵', speedFactor: 0.5, description: '回龙观/天通苑通勤回流' }
        ],
        reason: '环路+居住区通勤'
    },
    {
        id: 'CZ10',
        name: '丽泽金融商务区',
        region: { topLeft: { x: 220, y: 290 }, bottomRight: { x: 380, y: 370 } },
        geoCoordinates: { topLeft: { lat: 39.87, lon: 116.31 }, bottomRight: { lat: 39.85, lon: 116.34 } },
        timeSlots: [
            { period: '早高峰', start: '07:30', end: '10:00', level: '拥堵', speedFactor: 0.5, description: '商务车流集中' },
            { period: '晚高峰', start: '17:00', end: '19:30', level: '拥堵', speedFactor: 0.5, description: '下班高峰+施工占道' }
        ],
        reason: '新兴金融区'
    }
];

// 北京限行区域
const beijingRestrictedZones = [
    {
        id: 'RZ01',
        name: '王府井步行街区',
        region: {
            topLeft: { x: 450, y: 210 },
            bottomRight: { x: 520, y: 260 }
        },
        timeSlots: ['09:00-22:00'],
        vehicleType: '货车禁行',
        exception: '凌晨配送04:00-07:00可通行'
    }
];

// 北京距离矩阵（单位：公里）- 21x21完整矩阵
const beijingDistanceMatrix = {
    'DC': { 'DC': 0.0, 'A01': 14.5, 'A02': 15.3, 'A03': 11.0, 'A04': 13.2, 'A05': 15.6, 'B01': 24.2, 'B02': 18.3, 'B03': 21.7, 'B04': 20.5, 'B05': 15.8, 'B06': 18.2, 'C01': 7.3, 'C02': 8.2, 'C03': 5.7, 'C04': 7.5, 'D01': 30.6, 'D02': 23.2, 'D03': 28.4, 'D04': 23.1, 'E01': 18.4 },
    'A01': { 'DC': 14.5, 'A01': 0.0, 'A02': 6.1, 'A03': 6.0, 'A04': 1.7, 'A05': 5.4, 'B01': 14.8, 'B02': 12.2, 'B03': 7.2, 'B04': 7.0, 'B05': 11.8, 'B06': 6.0, 'C01': 10.3, 'C02': 13.4, 'C03': 10.7, 'C04': 13.7, 'D01': 20.7, 'D02': 10.3, 'D03': 19.0, 'D04': 19.8, 'E01': 9.6 },
    'A02': { 'DC': 15.3, 'A01': 6.1, 'A02': 0.0, 'A03': 4.3, 'A04': 7.2, 'A05': 0.8, 'B01': 9.7, 'B02': 6.1, 'B03': 10.3, 'B04': 12.0, 'B05': 6.0, 'B06': 11.8, 'C01': 14.0, 'C02': 10.8, 'C03': 13.7, 'C04': 17.3, 'D01': 16.0, 'D02': 15.4, 'D03': 14.0, 'D04': 13.7, 'E01': 3.8 },
    'A03': { 'DC': 11.0, 'A01': 6.0, 'A02': 4.3, 'A03': 0.0, 'A04': 6.0, 'A05': 4.6, 'B01': 13.7, 'B02': 8.7, 'B03': 12.5, 'B04': 13.0, 'B05': 7.2, 'B06': 11.9, 'C01': 10.3, 'C02': 7.6, 'C03': 9.7, 'C04': 13.4, 'D01': 20.1, 'D02': 16.3, 'D03': 18.0, 'D04': 15.6, 'E01': 7.7 },
    'A04': { 'DC': 13.2, 'A01': 1.7, 'A02': 7.2, 'A03': 6.0, 'A04': 0.0, 'A05': 6.6, 'B01': 16.3, 'B02': 13.3, 'B03': 8.5, 'B04': 7.6, 'B05': 12.5, 'B06': 6.0, 'C01': 8.7, 'C02': 13.0, 'C03': 9.1, 'C04': 12.0, 'D01': 22.3, 'D02': 10.7, 'D03': 20.5, 'D04': 20.7, 'E01': 10.9 },
    'A05': { 'DC': 15.6, 'A01': 5.4, 'A02': 0.8, 'A03': 4.6, 'A04': 6.6, 'A05': 0.0, 'B01': 9.9, 'B02': 6.8, 'B03': 9.5, 'B04': 11.2, 'B05': 6.8, 'B06': 11.0, 'C01': 13.8, 'C02': 11.4, 'C03': 13.6, 'C04': 17.2, 'D01': 16.2, 'D02': 14.5, 'D03': 14.2, 'D04': 14.4, 'E01': 4.2 },
    'B01': { 'DC': 24.2, 'A01': 14.8, 'A02': 9.7, 'A03': 13.7, 'A04': 16.3, 'A05': 9.9, 'B01': 0.0, 'B02': 6.5, 'B03': 14.8, 'B04': 18.2, 'B05': 9.1, 'B06': 19.2, 'C01': 23.7, 'C02': 17.7, 'C03': 23.3, 'C04': 27.0, 'D01': 6.4, 'D02': 21.0, 'D03': 4.3, 'D04': 9.7, 'E01': 6.0 },
    'B02': { 'DC': 18.3, 'A01': 12.2, 'A02': 6.1, 'A03': 8.7, 'A04': 13.3, 'A05': 6.8, 'B01': 6.5, 'B02': 0.0, 'B03': 15.4, 'B04': 17.7, 'B05': 2.7, 'B06': 17.8, 'C01': 19.0, 'C02': 11.3, 'C03': 18.3, 'C04': 22.1, 'D01': 12.5, 'D02': 21.0, 'D03': 10.3, 'D04': 7.6, 'E01': 3.4 },
    'B03': { 'DC': 21.7, 'A01': 7.2, 'A02': 10.3, 'A03': 12.5, 'A04': 8.5, 'A05': 9.5, 'B01': 14.8, 'B02': 15.4, 'B03': 0.0, 'B04': 3.8, 'B05': 16.1, 'B06': 6.0, 'C01': 16.7, 'C02': 20.1, 'C03': 17.5, 'C04': 19.9, 'D01': 19.2, 'D02': 6.1, 'D03': 18.0, 'D04': 22.6, 'E01': 12.0 },
    'B04': { 'DC': 20.5, 'A01': 7.0, 'A02': 12.0, 'A03': 13.0, 'A04': 7.6, 'A05': 11.2, 'B01': 18.2, 'B02': 17.7, 'B03': 3.8, 'B04': 0.0, 'B05': 18.0, 'B06': 2.7, 'C01': 14.6, 'C02': 20.4, 'C03': 15.6, 'C04': 17.5, 'D01': 22.9, 'D02': 3.4, 'D03': 21.6, 'D04': 25.2, 'E01': 14.5 },
    'B05': { 'DC': 15.8, 'A01': 11.8, 'A02': 6.0, 'A03': 7.2, 'A04': 12.5, 'A05': 6.8, 'B01': 9.1, 'B02': 2.7, 'B03': 16.1, 'B04': 18.0, 'B05': 0.0, 'B06': 17.7, 'C01': 17.2, 'C02': 8.7, 'C03': 16.3, 'C04': 20.1, 'D01': 15.1, 'D02': 21.4, 'D03': 13.0, 'D04': 8.4, 'E01': 4.9 },
    'B06': { 'DC': 18.2, 'A01': 6.0, 'A02': 11.8, 'A03': 11.9, 'A04': 6.0, 'A05': 11.0, 'B01': 19.2, 'B02': 17.8, 'B03': 6.0, 'B04': 2.7, 'B05': 17.7, 'B06': 0.0, 'C01': 12.1, 'C02': 19.0, 'C03': 13.2, 'C04': 14.8, 'D01': 24.4, 'D02': 4.9, 'D03': 22.9, 'D04': 25.4, 'E01': 14.8 },
    'C01': { 'DC': 7.3, 'A01': 10.3, 'A02': 14.0, 'A03': 10.3, 'A04': 8.7, 'A05': 13.8, 'B01': 23.7, 'B02': 19.0, 'B03': 16.7, 'B04': 14.6, 'B05': 17.2, 'B06': 12.1, 'C01': 0.0, 'C02': 12.5, 'C03': 1.7, 'C04': 3.4, 'D01': 30.0, 'D02': 16.8, 'D03': 28.0, 'D04': 25.5, 'E01': 17.7 },
    'C02': { 'DC': 8.2, 'A01': 13.4, 'A02': 10.8, 'A03': 7.6, 'A04': 13.0, 'A05': 11.4, 'B01': 17.7, 'B02': 11.3, 'B03': 20.1, 'B04': 20.4, 'B05': 8.7, 'B06': 19.0, 'C01': 12.5, 'C02': 0.0, 'C03': 11.1, 'C04': 14.4, 'D01': 23.8, 'D02': 23.7, 'D03': 21.6, 'D04': 15.0, 'E01': 12.5 },
    'C03': { 'DC': 5.7, 'A01': 10.7, 'A02': 13.7, 'A03': 9.7, 'A04': 9.1, 'A05': 13.6, 'B01': 23.3, 'B02': 18.3, 'B03': 17.5, 'B04': 15.6, 'B05': 16.3, 'B06': 13.2, 'C01': 1.7, 'C02': 11.1, 'C03': 0.0, 'C04': 3.8, 'D01': 29.6, 'D02': 18.0, 'D03': 27.6, 'D04': 24.5, 'E01': 17.3 },
    'C04': { 'DC': 7.5, 'A01': 13.7, 'A02': 17.3, 'A03': 13.4, 'A04': 12.0, 'A05': 17.2, 'B01': 27.0, 'B02': 22.1, 'B03': 19.9, 'B04': 17.5, 'B05': 20.1, 'B06': 14.8, 'C01': 3.4, 'C02': 14.4, 'C03': 3.8, 'C04': 0.0, 'D01': 33.3, 'D02': 19.3, 'D03': 31.3, 'D04': 28.2, 'E01': 21.0 },
    'D01': { 'DC': 30.6, 'A01': 20.7, 'A02': 16.0, 'A03': 20.1, 'A04': 22.3, 'A05': 16.2, 'B01': 6.4, 'B02': 12.5, 'B03': 19.2, 'B04': 22.9, 'B05': 15.1, 'B06': 24.4, 'C01': 30.0, 'C02': 23.8, 'C03': 29.6, 'C04': 33.3, 'D01': 0.0, 'D02': 25.2, 'D03': 2.2, 'D04': 12.6, 'E01': 12.4 },
    'D02': { 'DC': 23.2, 'A01': 10.3, 'A02': 15.4, 'A03': 16.3, 'A04': 10.7, 'A05': 14.5, 'B01': 21.0, 'B02': 21.0, 'B03': 6.1, 'B04': 3.4, 'B05': 21.4, 'B06': 4.9, 'C01': 16.8, 'C02': 23.7, 'C03': 18.0, 'C04': 19.3, 'D01': 25.2, 'D02': 0.0, 'D03': 24.1, 'D04': 28.4, 'E01': 17.7 },
    'D03': { 'DC': 28.4, 'A01': 19.0, 'A02': 14.0, 'A03': 18.0, 'A04': 20.5, 'A05': 14.2, 'B01': 4.3, 'B02': 10.3, 'B03': 18.0, 'B04': 21.6, 'B05': 13.0, 'B06': 22.9, 'C01': 28.0, 'C02': 21.6, 'C03': 27.6, 'C04': 31.3, 'D01': 2.2, 'D02': 24.1, 'D03': 0.0, 'D04': 10.9, 'E01': 10.3 },
    'D04': { 'DC': 23.1, 'A01': 19.8, 'A02': 13.7, 'A03': 15.6, 'A04': 20.7, 'A05': 14.4, 'B01': 9.7, 'B02': 7.6, 'B03': 22.6, 'B04': 25.2, 'B05': 8.4, 'B06': 25.4, 'C01': 25.5, 'C02': 15.0, 'C03': 24.5, 'C04': 28.2, 'D01': 12.6, 'D02': 28.4, 'D03': 10.9, 'D04': 0.0, 'E01': 10.7 },
    'E01': { 'DC': 18.4, 'A01': 9.6, 'A02': 3.8, 'A03': 7.7, 'A04': 10.9, 'A05': 4.2, 'B01': 6.0, 'B02': 3.4, 'B03': 12.0, 'B04': 14.5, 'B05': 4.9, 'B06': 14.8, 'C01': 17.7, 'C02': 12.5, 'C03': 17.3, 'C04': 21.0, 'D01': 12.4, 'D02': 17.7, 'D03': 10.3, 'D04': 10.7, 'E01': 0.0 }
};

// 北京车辆配置
const beijingVehicleConfig = {
    type: '新能源冷藏车',
    capacity: 25,
    maxWeight: 1500,
    normalSpeed: 30,
    availableCount: 10,
    colors: ['#3498db', '#2ecc71', '#9b59b6', '#e67e22', '#1abc9c', '#e74c3c', '#f39c12', '#16a085', '#8e44ad', '#d35400'],
    fuelConsumption: 0,
    electricConsumption: 0.25,
    costPerKm: 0.6,
    workStart: '04:00',
    workEnd: '14:00',
    maxWorkHours: 10
};

// 北京速度配置
const beijingSpeedConfig = {
    normal: 30,
    slow: 22.5,
    congested: 15,
    severe: 7.5
};

// 导出北京数据
window.BeijingData = {
    depot: beijingDepot,
    customers: beijingCustomers,
    congestionZones: beijingCongestionZones,
    restrictedZones: beijingRestrictedZones,
    distanceMatrix: beijingDistanceMatrix,
    vehicleConfig: beijingVehicleConfig,
    speedConfig: beijingSpeedConfig,
    mapConfig: {
        center: [39.9, 116.4],
        zoom: 11,
        name: '北京市'
    }
};
