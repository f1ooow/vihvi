// 西安市物流路线规划数据
// 场景：欣桥农产品批发市场配送至城区各客户

// 西安配送中心数据
const xianDepot = {
    id: 'DC',
    name: '欣桥农产品物流中心',
    location: '未央区草滩街道',
    coordinates: { x: 497, y: 105 },
    geoCoordinates: { lat: 34.38, lon: 108.92 },
    operatingHours: { start: '04:00', end: '18:00' }
};

// 西安客户点数据
const xianCustomers = [
    {
        id: 'A01',
        name: '开元商城（钟楼店）',
        type: '大型商超',
        address: '碑林区东大街',
        region: '碑林区',
        coordinates: { x: 508, y: 323 },
        geoCoordinates: { lat: 34.26, lon: 108.95 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 20,
        unitWeight: 3.0,
        totalWeight: 60.0,
        cargoType: '蔬菜、水果、肉类、水产',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '地下卸货'
    },
    {
        id: 'A02',
        name: '威斯汀大酒店',
        type: '星级酒店',
        address: '高新区科技路',
        region: '高新区',
        coordinates: { x: 364, y: 402 },
        geoCoordinates: { lat: 34.23, lon: 108.90 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 14,
        unitWeight: 5.0,
        totalWeight: 70.0,
        cargoType: '高端食材、有机蔬菜、陕西特产',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '走员工通道'
    },
    {
        id: 'A03',
        name: '同盛祥（钟鼓楼店）',
        type: '老字号餐厅',
        address: '碑林区钟鼓楼广场',
        region: '碑林区',
        coordinates: { x: 475, y: 312 },
        geoCoordinates: { lat: 34.26, lon: 108.94 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 10,
        unitWeight: 4.0,
        totalWeight: 40.0,
        cargoType: '羊肉、馍、调料',
        serviceTime: 10,
        priority: '紧急',
        specialRequirements: '早餐备料'
    },
    {
        id: 'B01',
        name: '盒马鲜生（曲江店）',
        type: '新零售超市',
        address: '雁塔区曲江池',
        region: '雁塔区',
        coordinates: { x: 584, y: 439 },
        geoCoordinates: { lat: 34.20, lon: 108.98 },
        timeWindow: { start: '05:30', end: '07:00' },
        demand: 22,
        unitWeight: 2.8,
        totalWeight: 61.6,
        cargoType: '蔬菜、水果、海鲜、肉类',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '冷链交接'
    },
    {
        id: 'B02',
        name: '永辉超市（高新店）',
        type: '生鲜超市',
        address: '高新区高新路',
        region: '高新区',
        coordinates: { x: 274, y: 365 },
        geoCoordinates: { lat: 34.24, lon: 108.88 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 18,
        unitWeight: 3.2,
        totalWeight: 57.6,
        cargoType: '蔬菜、水果、肉类',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: ''
    },
    {
        id: 'B03',
        name: '西安交大食堂',
        type: '高校食堂',
        address: '碑林区咸宁西路',
        region: '碑林区',
        coordinates: { x: 653, y: 354 },
        geoCoordinates: { lat: 34.25, lon: 108.99 },
        timeWindow: { start: '05:00', end: '06:30' },
        demand: 40,
        unitWeight: 4.0,
        totalWeight: 160.0,
        cargoType: '蔬菜、肉类、豆制品、米面',
        serviceTime: 25,
        priority: '最紧急',
        specialRequirements: '须最早送达，多食堂分送'
    },
    {
        id: 'B04',
        name: '西北工业大学食堂',
        type: '高校食堂',
        address: '碑林区友谊西路',
        region: '碑林区',
        coordinates: { x: 391, y: 340 },
        geoCoordinates: { lat: 34.25, lon: 108.91 },
        timeWindow: { start: '05:00', end: '06:30' },
        demand: 35,
        unitWeight: 4.0,
        totalWeight: 140.0,
        cargoType: '蔬菜、肉类、豆制品、米面',
        serviceTime: 20,
        priority: '最紧急',
        specialRequirements: '须最早送达'
    },
    {
        id: 'C01',
        name: '美团买菜（经开仓）',
        type: '前置仓',
        address: '经开区凤城路',
        region: '经开区',
        coordinates: { x: 539, y: 158 },
        geoCoordinates: { lat: 34.33, lon: 108.96 },
        timeWindow: { start: '04:30', end: '06:00' },
        demand: 32,
        unitWeight: 2.5,
        totalWeight: 80.0,
        cargoType: '蔬菜、水果、肉类、水产',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '须最早送达'
    },
    {
        id: 'C02',
        name: '大雁塔餐饮区',
        type: '旅游餐饮',
        address: '雁塔区大雁塔南广场',
        region: '雁塔区',
        coordinates: { x: 530, y: 411 },
        geoCoordinates: { lat: 34.22, lon: 108.96 },
        timeWindow: { start: '08:00', end: '10:00' },
        demand: 16,
        unitWeight: 3.5,
        totalWeight: 56.0,
        cargoType: '蔬菜、肉类、陕西小吃原料',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多店分送'
    },
    {
        id: 'D01',
        name: '咸阳机场员工餐厅',
        type: '企业食堂',
        address: '咸阳市渭城区',
        region: '咸阳机场',
        coordinates: { x: 120, y: 83 },
        geoCoordinates: { lat: 34.44, lon: 108.76 },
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
        name: '比亚迪工厂食堂',
        type: '企业食堂',
        address: '高新区比亚迪路',
        region: '高新区',
        coordinates: { x: 221, y: 442 },
        geoCoordinates: { lat: 34.18, lon: 108.85 },
        timeWindow: { start: '06:00', end: '07:30' },
        demand: 45,
        unitWeight: 3.8,
        totalWeight: 171.0,
        cargoType: '蔬菜、肉类、豆制品',
        serviceTime: 25,
        priority: '紧急',
        specialRequirements: '需预约入园，多食堂分送'
    },
    {
        id: 'E01',
        name: '回民街餐饮区',
        type: '餐饮集群',
        address: '莲湖区北院门',
        region: '莲湖区',
        coordinates: { x: 435, y: 290 },
        geoCoordinates: { lat: 34.27, lon: 108.93 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 18,
        unitWeight: 3.0,
        totalWeight: 54.0,
        cargoType: '蔬菜、牛羊肉、小吃原料',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多点分送，清真要求'
    },
    // === 新增客户 A04-A05, B05-B06, C03-C04, D03-D04 ===
    {
        id: 'A04',
        name: '西安凯悦酒店',
        type: '星级酒店',
        address: '雁塔区小寨东路',
        region: '雁塔区',
        coordinates: { x: 490, y: 411 },
        geoCoordinates: { lat: 34.22, lon: 108.95 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 13,
        unitWeight: 5.0,
        totalWeight: 65.0,
        cargoType: '高端食材、有机蔬菜、陕西特产',
        serviceTime: 18,
        priority: '紧急',
        specialRequirements: '走员工通道'
    },
    {
        id: 'A05',
        name: '西安饭庄（总店）',
        type: '老字号餐厅',
        address: '碑林区东大街',
        region: '碑林区',
        coordinates: { x: 547, y: 302 },
        geoCoordinates: { lat: 34.26, lon: 108.96 },
        timeWindow: { start: '07:00', end: '09:00' },
        demand: 12,
        unitWeight: 4.0,
        totalWeight: 48.0,
        cargoType: '陕菜原料、面点原料',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '需验收签字'
    },
    {
        id: 'B05',
        name: '华为西安研究所食堂',
        type: '企业食堂',
        address: '高新区锦业路',
        region: '高新区',
        coordinates: { x: 199, y: 416 },
        geoCoordinates: { lat: 34.20, lon: 108.86 },
        timeWindow: { start: '06:00', end: '07:30' },
        demand: 42,
        unitWeight: 3.8,
        totalWeight: 159.6,
        cargoType: '蔬菜、肉类、豆制品、主食',
        serviceTime: 25,
        priority: '紧急',
        specialRequirements: '需预约入园，多食堂分送'
    },
    {
        id: 'B06',
        name: '西安电子科大食堂',
        type: '高校食堂',
        address: '雁塔区太白南路',
        region: '雁塔区',
        coordinates: { x: 336, y: 402 },
        geoCoordinates: { lat: 34.23, lon: 108.90 },
        timeWindow: { start: '05:00', end: '06:30' },
        demand: 35,
        unitWeight: 4.0,
        totalWeight: 140.0,
        cargoType: '蔬菜、肉类、豆制品、米面',
        serviceTime: 22,
        priority: '最紧急',
        specialRequirements: '须最早送达'
    },
    {
        id: 'C03',
        name: '赛格国际餐饮区',
        type: '商业综合体',
        address: '雁塔区小寨',
        region: '雁塔区',
        coordinates: { x: 454, y: 394 },
        geoCoordinates: { lat: 34.22, lon: 108.94 },
        timeWindow: { start: '08:00', end: '10:00' },
        demand: 20,
        unitWeight: 3.2,
        totalWeight: 64.0,
        cargoType: '蔬菜、肉类、海鲜',
        serviceTime: 18,
        priority: '一般',
        specialRequirements: '需预约卸货'
    },
    {
        id: 'C04',
        name: '朴朴超市（高新仓）',
        type: '前置仓',
        address: '高新区科技路',
        region: '高新区',
        coordinates: { x: 266, y: 340 },
        geoCoordinates: { lat: 34.25, lon: 108.88 },
        timeWindow: { start: '04:30', end: '06:00' },
        demand: 33,
        unitWeight: 2.5,
        totalWeight: 82.5,
        cargoType: '蔬菜、水果、肉类、水产',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '须最早送达'
    },
    {
        id: 'D03',
        name: '三星电子食堂',
        type: '企业食堂',
        address: '高新区沣惠南路',
        region: '高新区',
        coordinates: { x: 157, y: 336 },
        geoCoordinates: { lat: 34.24, lon: 108.84 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 48,
        unitWeight: 3.8,
        totalWeight: 182.4,
        cargoType: '蔬菜、肉类、豆制品',
        serviceTime: 25,
        priority: '紧急',
        specialRequirements: '需入厂证'
    },
    {
        id: 'D04',
        name: '永兴坊餐饮区',
        type: '旅游餐饮',
        address: '新城区东新街',
        region: '新城区',
        coordinates: { x: 595, y: 273 },
        geoCoordinates: { lat: 34.27, lon: 108.97 },
        timeWindow: { start: '08:00', end: '10:00' },
        demand: 16,
        unitWeight: 3.5,
        totalWeight: 56.0,
        cargoType: '蔬菜、肉类、陕西小吃原料',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多店分送'
    }
];

// 西安拥堵区域
const xianCongestionZones = [
    {
        id: 'CZ01',
        name: '钟楼商圈',
        region: {
            topLeft: { x: 320, y: 230 },
            bottomRight: { x: 480, y: 310 }
        },
        geoCoordinates: {
            topLeft: { lat: 34.28, lon: 108.92 },
            bottomRight: { lat: 34.25, lon: 108.97 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:30',
                end: '09:30',
                level: '严重拥堵',
                speedFactor: 0.25,
                description: '城市中心，车速<10km/h'
            },
            {
                period: '晚高峰',
                start: '17:30',
                end: '20:00',
                level: '严重拥堵',
                speedFactor: 0.25,
                description: '下班高峰'
            }
        ],
        reason: '城市中心'
    },
    {
        id: 'CZ02',
        name: '高新区软件园',
        region: {
            topLeft: { x: 220, y: 290 },
            bottomRight: { x: 380, y: 370 }
        },
        geoCoordinates: {
            topLeft: { lat: 34.26, lon: 108.86 },
            bottomRight: { lat: 34.22, lon: 108.92 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '08:00',
                end: '10:00',
                level: '拥堵',
                speedFactor: 0.5,
                description: '科技园区上班高峰'
            },
            {
                period: '晚高峰',
                start: '18:00',
                end: '20:00',
                level: '严重拥堵',
                speedFactor: 0.25,
                description: '下班高峰'
            }
        ],
        reason: '科技园区'
    },
    {
        id: 'CZ03',
        name: '南二环',
        region: {
            topLeft: { x: 300, y: 300 },
            bottomRight: { x: 460, y: 380 }
        },
        geoCoordinates: {
            topLeft: { lat: 34.24, lon: 108.88 },
            bottomRight: { lat: 34.22, lon: 108.98 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:00',
                end: '09:00',
                level: '缓行',
                speedFactor: 0.6,
                description: '快速路，车速15-25km/h'
            }
        ],
        reason: '城市快速路'
    },
    {
        id: 'CZ04',
        name: '大雁塔景区',
        region: {
            topLeft: { x: 350, y: 320 },
            bottomRight: { x: 510, y: 400 }
        },
        geoCoordinates: {
            topLeft: { lat: 34.23, lon: 108.94 },
            bottomRight: { lat: 34.19, lon: 108.99 }
        },
        timeSlots: [
            {
                period: '周末全天',
                start: '09:00',
                end: '18:00',
                level: '拥堵',
                speedFactor: 0.5,
                description: '景区车流大'
            }
        ],
        reason: '旅游景区'
    },
    {
        id: 'CZ05',
        name: '北二环',
        region: {
            topLeft: { x: 320, y: 140 },
            bottomRight: { x: 480, y: 220 }
        },
        geoCoordinates: {
            topLeft: { lat: 34.34, lon: 108.90 },
            bottomRight: { lat: 34.32, lon: 108.98 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:00',
                end: '09:00',
                level: '缓行',
                speedFactor: 0.75,
                description: '快速路，车速30-40km/h'
            }
        ],
        reason: '城市快速路'
    },
    // === 新增拥堵区域 CZ06-CZ10 ===
    {
        id: 'CZ06',
        name: '小寨商圈',
        region: { topLeft: { x: 310, y: 310 }, bottomRight: { x: 470, y: 390 } },
        geoCoordinates: {
            topLeft: { lat: 34.24, lon: 108.93 },
            bottomRight: { lat: 34.21, lon: 108.96 }
        },
        timeSlots: [
            { period: '早高峰', start: '08:00', end: '10:00', level: '拥堵', speedFactor: 0.5, description: '商业区+学校' },
            { period: '晚高峰', start: '17:00', end: '20:00', level: '严重拥堵', speedFactor: 0.25, description: '下班+购物高峰' }
        ],
        reason: '商业中心'
    },
    {
        id: 'CZ07',
        name: '西安北站枢纽',
        region: { topLeft: { x: 330, y: 50 }, bottomRight: { x: 490, y: 130 } },
        geoCoordinates: {
            topLeft: { lat: 34.40, lon: 108.94 },
            bottomRight: { lat: 34.37, lon: 108.98 }
        },
        timeSlots: [
            { period: '早高峰', start: '07:00', end: '09:30', level: '拥堵', speedFactor: 0.5, description: '高铁客流' },
            { period: '晚高峰', start: '17:00', end: '20:00', level: '拥堵', speedFactor: 0.5, description: '返程高峰' }
        ],
        reason: '高铁枢纽'
    },
    {
        id: 'CZ08',
        name: '高新区创业咖啡街区',
        region: { topLeft: { x: 210, y: 270 }, bottomRight: { x: 370, y: 350 } },
        geoCoordinates: {
            topLeft: { lat: 34.26, lon: 108.84 },
            bottomRight: { lat: 34.23, lon: 108.88 }
        },
        timeSlots: [
            { period: '早高峰', start: '08:00', end: '10:00', level: '拥堵', speedFactor: 0.5, description: '科技企业上班' },
            { period: '晚高峰', start: '18:00', end: '21:00', level: '严重拥堵', speedFactor: 0.25, description: '下班高峰' }
        ],
        reason: '科技园区'
    },
    {
        id: 'CZ09',
        name: '兵马俑景区周边',
        region: { topLeft: { x: 510, y: 230 }, bottomRight: { x: 670, y: 310 } },
        geoCoordinates: {
            topLeft: { lat: 34.40, lon: 109.25 },
            bottomRight: { lat: 34.36, lon: 109.30 }
        },
        timeSlots: [
            { period: '周末全天', start: '08:00', end: '18:00', level: '拥堵', speedFactor: 0.5, description: '景区游客' }
        ],
        reason: '旅游景区'
    },
    {
        id: 'CZ10',
        name: '西安火车站',
        region: { topLeft: { x: 350, y: 190 }, bottomRight: { x: 510, y: 270 } },
        geoCoordinates: {
            topLeft: { lat: 34.29, lon: 108.94 },
            bottomRight: { lat: 34.26, lon: 108.98 }
        },
        timeSlots: [
            { period: '早高峰', start: '06:00', end: '09:00', level: '拥堵', speedFactor: 0.5, description: '铁路客流' },
            { period: '晚高峰', start: '17:00', end: '20:00', level: '拥堵', speedFactor: 0.5, description: '返程高峰' }
        ],
        reason: '铁路枢纽'
    }
];

// 西安限行区域 - 只保留核心步行区（参考漳州模式）
const xianRestrictedZones = [
    {
        id: 'RZ01',
        name: '回民街步行区',
        region: {
            topLeft: { x: 420, y: 275 },
            bottomRight: { x: 490, y: 320 }
        },
        timeSlots: ['09:00-22:00'],
        vehicleType: '货车禁行',
        exception: '凌晨配送04:00-07:00可通行'
    }
];

// 西安距离矩阵（单位：公里）- 21x21完整矩阵
const xianDistanceMatrix = {
    'DC': { 'DC': 0.0, 'A01': 15.0, 'A02': 18.0, 'A03': 14.0, 'A04': 22.0, 'A05': 16.0, 'B01': 22.0, 'B02': 20.0, 'B03': 18.0, 'B04': 16.0, 'B05': 26.0, 'B06': 24.0, 'C01': 8.0, 'C02': 20.0, 'C03': 22.0, 'C04': 18.0, 'D01': 25.0, 'D02': 25.0, 'D03': 22.0, 'D04': 14.0, 'E01': 13.0 },
    'A01': { 'DC': 15.0, 'A01': 0.0, 'A02': 8.0, 'A03': 2.0, 'A04': 10.0, 'A05': 3.0, 'B01': 10.0, 'B02': 10.0, 'B03': 5.0, 'B04': 5.0, 'B05': 16.0, 'B06': 12.0, 'C01': 10.0, 'C02': 8.0, 'C03': 10.0, 'C04': 12.0, 'D01': 35.0, 'D02': 15.0, 'D03': 18.0, 'D04': 4.0, 'E01': 2.0 },
    'A02': { 'DC': 18.0, 'A01': 8.0, 'A02': 0.0, 'A03': 9.0, 'A04': 10.0, 'A05': 10.0, 'B01': 12.0, 'B02': 4.0, 'B03': 12.0, 'B04': 6.0, 'B05': 10.0, 'B06': 8.0, 'C01': 16.0, 'C02': 10.0, 'C03': 10.0, 'C04': 8.0, 'D01': 30.0, 'D02': 8.0, 'D03': 12.0, 'D04': 10.0, 'E01': 9.0 },
    'A03': { 'DC': 14.0, 'A01': 2.0, 'A02': 9.0, 'A03': 0.0, 'A04': 12.0, 'A05': 4.0, 'B01': 12.0, 'B02': 10.0, 'B03': 6.0, 'B04': 4.0, 'B05': 18.0, 'B06': 14.0, 'C01': 12.0, 'C02': 10.0, 'C03': 12.0, 'C04': 12.0, 'D01': 36.0, 'D02': 16.0, 'D03': 18.0, 'D04': 5.0, 'E01': 1.5 },
    'A04': { 'DC': 22.0, 'A01': 10.0, 'A02': 10.0, 'A03': 12.0, 'A04': 0.0, 'A05': 12.0, 'B01': 4.0, 'B02': 12.0, 'B03': 8.0, 'B04': 14.0, 'B05': 12.0, 'B06': 6.0, 'C01': 18.0, 'C02': 4.0, 'C03': 4.0, 'C04': 14.0, 'D01': 42.0, 'D02': 14.0, 'D03': 18.0, 'D04': 14.0, 'E01': 12.0 },
    'A05': { 'DC': 16.0, 'A01': 3.0, 'A02': 10.0, 'A03': 4.0, 'A04': 12.0, 'A05': 0.0, 'B01': 12.0, 'B02': 12.0, 'B03': 6.0, 'B04': 6.0, 'B05': 18.0, 'B06': 14.0, 'C01': 12.0, 'C02': 10.0, 'C03': 12.0, 'C04': 14.0, 'D01': 36.0, 'D02': 16.0, 'D03': 20.0, 'D04': 4.0, 'E01': 3.0 },
    'B01': { 'DC': 22.0, 'A01': 10.0, 'A02': 12.0, 'A03': 12.0, 'A04': 4.0, 'A05': 12.0, 'B01': 0.0, 'B02': 15.0, 'B03': 8.0, 'B04': 12.0, 'B05': 14.0, 'B06': 8.0, 'C01': 18.0, 'C02': 4.0, 'C03': 6.0, 'C04': 16.0, 'D01': 42.0, 'D02': 16.0, 'D03': 20.0, 'D04': 14.0, 'E01': 12.0 },
    'B02': { 'DC': 20.0, 'A01': 10.0, 'A02': 4.0, 'A03': 10.0, 'A04': 12.0, 'A05': 12.0, 'B01': 15.0, 'B02': 0.0, 'B03': 14.0, 'B04': 5.0, 'B05': 8.0, 'B06': 6.0, 'C01': 18.0, 'C02': 12.0, 'C03': 12.0, 'C04': 6.0, 'D01': 28.0, 'D02': 6.0, 'D03': 10.0, 'D04': 12.0, 'E01': 10.0 },
    'B03': { 'DC': 18.0, 'A01': 5.0, 'A02': 12.0, 'A03': 6.0, 'A04': 8.0, 'A05': 6.0, 'B01': 8.0, 'B02': 14.0, 'B03': 0.0, 'B04': 8.0, 'B05': 18.0, 'B06': 10.0, 'C01': 14.0, 'C02': 6.0, 'C03': 8.0, 'C04': 16.0, 'D01': 40.0, 'D02': 18.0, 'D03': 22.0, 'D04': 8.0, 'E01': 6.0 },
    'B04': { 'DC': 16.0, 'A01': 5.0, 'A02': 6.0, 'A03': 4.0, 'A04': 14.0, 'A05': 6.0, 'B01': 12.0, 'B02': 5.0, 'B03': 8.0, 'B04': 0.0, 'B05': 14.0, 'B06': 8.0, 'C01': 14.0, 'C02': 10.0, 'C03': 12.0, 'C04': 10.0, 'D01': 32.0, 'D02': 12.0, 'D03': 14.0, 'D04': 8.0, 'E01': 5.0 },
    'B05': { 'DC': 26.0, 'A01': 16.0, 'A02': 10.0, 'A03': 18.0, 'A04': 12.0, 'A05': 18.0, 'B01': 14.0, 'B02': 8.0, 'B03': 18.0, 'B04': 14.0, 'B05': 0.0, 'B06': 10.0, 'C01': 22.0, 'C02': 14.0, 'C03': 12.0, 'C04': 6.0, 'D01': 35.0, 'D02': 4.0, 'D03': 6.0, 'D04': 18.0, 'E01': 16.0 },
    'B06': { 'DC': 24.0, 'A01': 12.0, 'A02': 8.0, 'A03': 14.0, 'A04': 6.0, 'A05': 14.0, 'B01': 8.0, 'B02': 6.0, 'B03': 10.0, 'B04': 8.0, 'B05': 10.0, 'B06': 0.0, 'C01': 20.0, 'C02': 8.0, 'C03': 6.0, 'C04': 8.0, 'D01': 38.0, 'D02': 10.0, 'D03': 12.0, 'D04': 14.0, 'E01': 12.0 },
    'C01': { 'DC': 8.0, 'A01': 10.0, 'A02': 16.0, 'A03': 12.0, 'A04': 18.0, 'A05': 12.0, 'B01': 18.0, 'B02': 18.0, 'B03': 14.0, 'B04': 14.0, 'B05': 22.0, 'B06': 20.0, 'C01': 0.0, 'C02': 16.0, 'C03': 18.0, 'C04': 14.0, 'D01': 28.0, 'D02': 22.0, 'D03': 18.0, 'D04': 10.0, 'E01': 11.0 },
    'C02': { 'DC': 20.0, 'A01': 8.0, 'A02': 10.0, 'A03': 10.0, 'A04': 4.0, 'A05': 10.0, 'B01': 4.0, 'B02': 12.0, 'B03': 6.0, 'B04': 10.0, 'B05': 14.0, 'B06': 8.0, 'C01': 16.0, 'C02': 0.0, 'C03': 4.0, 'C04': 14.0, 'D01': 40.0, 'D02': 14.0, 'D03': 18.0, 'D04': 12.0, 'E01': 10.0 },
    'C03': { 'DC': 22.0, 'A01': 10.0, 'A02': 10.0, 'A03': 12.0, 'A04': 4.0, 'A05': 12.0, 'B01': 6.0, 'B02': 12.0, 'B03': 8.0, 'B04': 12.0, 'B05': 12.0, 'B06': 6.0, 'C01': 18.0, 'C02': 4.0, 'C03': 0.0, 'C04': 14.0, 'D01': 42.0, 'D02': 14.0, 'D03': 16.0, 'D04': 14.0, 'E01': 12.0 },
    'C04': { 'DC': 18.0, 'A01': 12.0, 'A02': 8.0, 'A03': 12.0, 'A04': 14.0, 'A05': 14.0, 'B01': 16.0, 'B02': 6.0, 'B03': 16.0, 'B04': 10.0, 'B05': 6.0, 'B06': 8.0, 'C01': 14.0, 'C02': 14.0, 'C03': 14.0, 'C04': 0.0, 'D01': 30.0, 'D02': 8.0, 'D03': 6.0, 'D04': 14.0, 'E01': 12.0 },
    'D01': { 'DC': 25.0, 'A01': 35.0, 'A02': 30.0, 'A03': 36.0, 'A04': 42.0, 'A05': 36.0, 'B01': 42.0, 'B02': 28.0, 'B03': 40.0, 'B04': 32.0, 'B05': 35.0, 'B06': 38.0, 'C01': 28.0, 'C02': 40.0, 'C03': 42.0, 'C04': 30.0, 'D01': 0.0, 'D02': 35.0, 'D03': 38.0, 'D04': 36.0, 'E01': 35.0 },
    'D02': { 'DC': 25.0, 'A01': 15.0, 'A02': 8.0, 'A03': 16.0, 'A04': 14.0, 'A05': 16.0, 'B01': 16.0, 'B02': 6.0, 'B03': 18.0, 'B04': 12.0, 'B05': 4.0, 'B06': 10.0, 'C01': 22.0, 'C02': 14.0, 'C03': 14.0, 'C04': 8.0, 'D01': 35.0, 'D02': 0.0, 'D03': 8.0, 'D04': 16.0, 'E01': 15.0 },
    'D03': { 'DC': 22.0, 'A01': 18.0, 'A02': 12.0, 'A03': 18.0, 'A04': 18.0, 'A05': 20.0, 'B01': 20.0, 'B02': 10.0, 'B03': 22.0, 'B04': 14.0, 'B05': 6.0, 'B06': 12.0, 'C01': 18.0, 'C02': 18.0, 'C03': 16.0, 'C04': 6.0, 'D01': 38.0, 'D02': 8.0, 'D03': 0.0, 'D04': 20.0, 'E01': 18.0 },
    'D04': { 'DC': 14.0, 'A01': 4.0, 'A02': 10.0, 'A03': 5.0, 'A04': 14.0, 'A05': 4.0, 'B01': 14.0, 'B02': 12.0, 'B03': 8.0, 'B04': 8.0, 'B05': 18.0, 'B06': 14.0, 'C01': 10.0, 'C02': 12.0, 'C03': 14.0, 'C04': 14.0, 'D01': 36.0, 'D02': 16.0, 'D03': 20.0, 'D04': 0.0, 'E01': 4.0 },
    'E01': { 'DC': 13.0, 'A01': 2.0, 'A02': 9.0, 'A03': 1.5, 'A04': 12.0, 'A05': 3.0, 'B01': 12.0, 'B02': 10.0, 'B03': 6.0, 'B04': 5.0, 'B05': 16.0, 'B06': 12.0, 'C01': 11.0, 'C02': 10.0, 'C03': 12.0, 'C04': 12.0, 'D01': 35.0, 'D02': 15.0, 'D03': 18.0, 'D04': 4.0, 'E01': 0.0 }
};

// 西安车辆配置
const xianVehicleConfig = {
    type: '新能源冷藏车',
    capacity: 25,
    maxWeight: 1500,
    normalSpeed: 30,
    availableCount: 10,
    colors: ['#3498db', '#2ecc71', '#9b59b6', '#e67e22', '#1abc9c', '#e74c3c', '#f39c12', '#16a085', '#8e44ad', '#d35400'],
    fuelConsumption: 0,
    electricConsumption: 0.25,
    costPerKm: 0.5,
    workStart: '04:00',
    workEnd: '14:00',
    maxWorkHours: 10
};

// 西安速度配置
const xianSpeedConfig = {
    normal: 30,
    slow: 22.5,
    congested: 15,
    severe: 7.5
};

// 导出西安数据
window.XianData = {
    depot: xianDepot,
    customers: xianCustomers,
    congestionZones: xianCongestionZones,
    restrictedZones: xianRestrictedZones,
    distanceMatrix: xianDistanceMatrix,
    vehicleConfig: xianVehicleConfig,
    speedConfig: xianSpeedConfig,
    mapConfig: {
        center: [34.27, 108.94],
        zoom: 12,
        name: '西安市'
    }
};
