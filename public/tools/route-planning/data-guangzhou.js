// 广州市物流路线规划数据
// 场景：江南果菜批发市场配送至城区各客户

// 广州配送中心数据
const guangzhouDepot = {
    id: 'DC',
    name: '江南果菜物流中心',
    location: '白云区增槎路',
    coordinates: { x: 120, y: 201 },
    geoCoordinates: { lat: 23.15, lon: 113.22 },
    operatingHours: { start: '03:00', end: '17:00' }
};

// 广州客户点数据 - 分散到整个广州市区
const guangzhouCustomers = [
    {
        id: 'A01',
        name: '广州酒家（文昌总店）',
        type: '老字号餐厅',
        address: '荔湾区文昌南路',
        region: '荔湾区',
        coordinates: { x: 179, y: 266 },
        geoCoordinates: { lat: 23.10, lon: 113.21 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 15,
        unitWeight: 4.5,
        totalWeight: 67.5,
        cargoType: '海鲜、蔬菜、肉类、点心原料',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '需验收签字'
    },
    {
        id: 'A02',
        name: '白天鹅宾馆',
        type: '星级酒店',
        address: '荔湾区沙面南街',
        region: '荔湾区',
        coordinates: { x: 160, y: 296 },
        geoCoordinates: { lat: 23.06, lon: 113.18 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 18,
        unitWeight: 5.0,
        totalWeight: 90.0,
        cargoType: '高端海鲜、有机蔬菜、进口水果',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '走员工通道'
    },
    {
        id: 'A03',
        name: '陶陶居（第十甫店）',
        type: '传统茶楼',
        address: '荔湾区第十甫路',
        region: '荔湾区',
        coordinates: { x: 235, y: 282 },
        geoCoordinates: { lat: 23.08, lon: 113.23 },
        timeWindow: { start: '05:00', end: '07:00' },
        demand: 12,
        unitWeight: 4.0,
        totalWeight: 48.0,
        cargoType: '蔬菜、肉类、点心原料',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '早茶备料'
    },
    {
        id: 'B01',
        name: '盒马鲜生（天河城店）',
        type: '新零售超市',
        address: '天河区天河路',
        region: '天河区',
        coordinates: { x: 420, y: 235 },
        geoCoordinates: { lat: 23.14, lon: 113.35 },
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
        name: '华润万家（珠江新城店）',
        type: '大型超市',
        address: '天河区珠江新城',
        region: '天河区',
        coordinates: { x: 481, y: 276 },
        geoCoordinates: { lat: 23.11, lon: 113.38 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 25,
        unitWeight: 3.0,
        totalWeight: 75.0,
        cargoType: '蔬菜、水果、肉类、水产',
        serviceTime: 20,
        priority: '紧急',
        specialRequirements: '地下卸货'
    },
    {
        id: 'B03',
        name: '中山大学食堂',
        type: '高校食堂',
        address: '海珠区新港西路',
        region: '海珠区',
        coordinates: { x: 296, y: 338 },
        geoCoordinates: { lat: 23.02, lon: 113.30 },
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
        id: 'B04',
        name: '华南理工食堂',
        type: '高校食堂',
        address: '天河区五山路',
        region: '天河区',
        coordinates: { x: 346, y: 192 },
        geoCoordinates: { lat: 23.20, lon: 113.32 },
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
        name: '朴朴超市（番禺仓）',
        type: '前置仓',
        address: '番禺区市桥',
        region: '番禺区',
        coordinates: { x: 326, y: 420 },
        geoCoordinates: { lat: 22.92, lon: 113.38 },
        timeWindow: { start: '04:30', end: '06:00' },
        demand: 38,
        unitWeight: 2.5,
        totalWeight: 95.0,
        cargoType: '蔬菜、水果、肉类、水产',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '须最早送达'
    },
    {
        id: 'C02',
        name: '正佳广场餐饮区',
        type: '商业综合体',
        address: '天河区天河路228号',
        region: '天河区',
        coordinates: { x: 462, y: 247 },
        geoCoordinates: { lat: 23.16, lon: 113.40 },
        timeWindow: { start: '08:00', end: '10:00' },
        demand: 16,
        unitWeight: 3.5,
        totalWeight: 56.0,
        cargoType: '蔬菜、肉类、调料',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多店分送'
    },
    {
        id: 'D01',
        name: '白云机场员工餐厅',
        type: '企业食堂',
        address: '白云区机场路',
        region: '白云区',
        coordinates: { x: 269, y: 76 },
        geoCoordinates: { lat: 23.38, lon: 113.30 },
        timeWindow: { start: '04:00', end: '06:00' },
        demand: 45,
        unitWeight: 3.5,
        totalWeight: 157.5,
        cargoType: '蔬菜、肉类、主食原料',
        serviceTime: 25,
        priority: '最紧急',
        specialRequirements: '须最早送达，需安检'
    },
    {
        id: 'D02',
        name: '广汽集团食堂',
        type: '企业食堂',
        address: '黄埔区开发区',
        region: '黄埔区',
        coordinates: { x: 653, y: 232 },
        geoCoordinates: { lat: 23.22, lon: 113.52 },
        timeWindow: { start: '06:00', end: '07:30' },
        demand: 30,
        unitWeight: 3.8,
        totalWeight: 114.0,
        cargoType: '蔬菜、肉类、豆制品',
        serviceTime: 20,
        priority: '紧急',
        specialRequirements: '需预约入园'
    },
    {
        id: 'E01',
        name: '北京路步行街餐饮',
        type: '餐饮集群',
        address: '越秀区北京路',
        region: '越秀区',
        coordinates: { x: 279, y: 266 },
        geoCoordinates: { lat: 23.12, lon: 113.27 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 18,
        unitWeight: 3.0,
        totalWeight: 54.0,
        cargoType: '蔬菜、肉类、小吃原料',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多点分送'
    },
    // === 新增客户 A04-A05, B05-B06, C03-C04, D03-D04 ===
    {
        id: 'A04',
        name: '点都德（东山口店）',
        type: '传统茶楼',
        address: '越秀区东山口',
        region: '越秀区',
        coordinates: { x: 352, y: 273 },
        geoCoordinates: { lat: 23.08, lon: 113.30 },
        timeWindow: { start: '05:00', end: '07:00' },
        demand: 14,
        unitWeight: 4.0,
        totalWeight: 56.0,
        cargoType: '点心原料、蔬菜、肉类',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '早茶备料'
    },
    {
        id: 'A05',
        name: '花园酒店',
        type: '五星酒店',
        address: '越秀区环市东路',
        region: '越秀区',
        coordinates: { x: 318, y: 215 },
        geoCoordinates: { lat: 23.18, lon: 113.28 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 16,
        unitWeight: 5.0,
        totalWeight: 80.0,
        cargoType: '高端海鲜、有机蔬菜、进口水果',
        serviceTime: 18,
        priority: '紧急',
        specialRequirements: '走员工通道'
    },
    {
        id: 'B05',
        name: '沃尔玛（东圃店）',
        type: '大型超市',
        address: '天河区东圃',
        region: '天河区',
        coordinates: { x: 563, y: 271 },
        geoCoordinates: { lat: 23.10, lon: 113.45 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 22,
        unitWeight: 3.0,
        totalWeight: 66.0,
        cargoType: '蔬菜、水果、肉类、乳制品',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '冷链验收'
    },
    {
        id: 'B06',
        name: '暨南大学食堂',
        type: '高校食堂',
        address: '天河区黄埔大道西',
        region: '天河区',
        coordinates: { x: 450, y: 224 },
        geoCoordinates: { lat: 23.06, lon: 113.36 },
        timeWindow: { start: '05:00', end: '06:30' },
        demand: 28,
        unitWeight: 4.0,
        totalWeight: 112.0,
        cargoType: '蔬菜、肉类、豆制品、米面',
        serviceTime: 20,
        priority: '最紧急',
        specialRequirements: '须最早送达'
    },
    {
        id: 'C03',
        name: '南沙万达广场餐饮',
        type: '商业综合体',
        address: '南沙区港前大道',
        region: '南沙区',
        coordinates: { x: 445, y: 447 },
        geoCoordinates: { lat: 22.78, lon: 113.55 },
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
        name: '美团买菜（白云仓）',
        type: '前置仓',
        address: '白云区嘉禾',
        region: '白云区',
        coordinates: { x: 179, y: 168 },
        geoCoordinates: { lat: 23.26, lon: 113.24 },
        timeWindow: { start: '04:30', end: '06:00' },
        demand: 35,
        unitWeight: 2.5,
        totalWeight: 87.5,
        cargoType: '蔬菜、水果、肉类、水产',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '须最早送达'
    },
    {
        id: 'D03',
        name: '广州南站餐饮配送中心',
        type: '交通枢纽',
        address: '番禺区石壁街道',
        region: '番禺区',
        coordinates: { x: 242, y: 444 },
        geoCoordinates: { lat: 22.98, lon: 113.26 },
        timeWindow: { start: '05:00', end: '07:00' },
        demand: 30,
        unitWeight: 3.5,
        totalWeight: 105.0,
        cargoType: '快餐原料、蔬菜、肉类',
        serviceTime: 20,
        priority: '紧急',
        specialRequirements: '高铁餐饮配送'
    },
    {
        id: 'D04',
        name: '保利天悦湾会所',
        type: '高端会所',
        address: '海珠区琶洲',
        region: '海珠区',
        coordinates: { x: 432, y: 323 },
        geoCoordinates: { lat: 23.04, lon: 113.42 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 12,
        unitWeight: 5.5,
        totalWeight: 66.0,
        cargoType: '高端海鲜、有机蔬菜、进口食材',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '需预约入小区'
    }
];

// 广州拥堵区域
const guangzhouCongestionZones = [
    {
        id: 'CZ01',
        name: '珠江新城CBD',
        region: {
            topLeft: { x: 440, y: 280 },
            bottomRight: { x: 600, y: 360 }
        },
        geoCoordinates: {
            topLeft: { lat: 23.14, lon: 113.31 },
            bottomRight: { lat: 23.11, lon: 113.35 }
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
        name: '天河路商圈',
        region: {
            topLeft: { x: 400, y: 230 },
            bottomRight: { x: 560, y: 310 }
        },
        geoCoordinates: {
            topLeft: { lat: 23.15, lon: 113.31 },
            bottomRight: { lat: 23.12, lon: 113.34 }
        },
        timeSlots: [
            {
                period: '全天',
                start: '10:00',
                end: '21:00',
                level: '拥堵',
                speedFactor: 0.5,
                description: '商业中心，车速10-20km/h'
            }
        ],
        reason: '商业中心'
    },
    {
        id: 'CZ03',
        name: '广州大道',
        region: {
            topLeft: { x: 360, y: 260 },
            bottomRight: { x: 520, y: 340 }
        },
        geoCoordinates: {
            topLeft: { lat: 23.16, lon: 113.28 },
            bottomRight: { lat: 23.10, lon: 113.30 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:00',
                end: '09:00',
                level: '缓行',
                speedFactor: 0.6,
                description: '主干道，车速15-25km/h'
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
        reason: '城市主干道'
    },
    {
        id: 'CZ04',
        name: '上下九步行街周边',
        region: {
            topLeft: { x: 270, y: 270 },
            bottomRight: { x: 430, y: 350 }
        },
        geoCoordinates: {
            topLeft: { lat: 23.13, lon: 113.24 },
            bottomRight: { lat: 23.11, lon: 113.27 }
        },
        timeSlots: [
            {
                period: '全天',
                start: '09:00',
                end: '22:00',
                level: '缓行',
                speedFactor: 0.6,
                description: '老城区道路窄'
            }
        ],
        reason: '老城商业区'
    },
    {
        id: 'CZ05',
        name: '环市路',
        region: {
            topLeft: { x: 310, y: 200 },
            bottomRight: { x: 470, y: 280 }
        },
        geoCoordinates: {
            topLeft: { lat: 23.15, lon: 113.23 },
            bottomRight: { lat: 23.13, lon: 113.32 }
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
        name: '琶洲会展区',
        region: { topLeft: { x: 420, y: 330 }, bottomRight: { x: 580, y: 410 } },
        geoCoordinates: {
            topLeft: { lat: 23.11, lon: 113.34 },
            bottomRight: { lat: 23.09, lon: 113.38 }
        },
        timeSlots: [
            { period: '展会期间', start: '08:00', end: '18:00', level: '严重拥堵', speedFactor: 0.25, description: '会展客流集中' },
            { period: '早高峰', start: '07:30', end: '09:30', level: '拥堵', speedFactor: 0.5, description: '上班高峰' }
        ],
        reason: '会展商务区'
    },
    {
        id: 'CZ07',
        name: '番禺广场商圈',
        region: { topLeft: { x: 350, y: 430 }, bottomRight: { x: 510, y: 510 } },
        geoCoordinates: {
            topLeft: { lat: 22.96, lon: 113.34 },
            bottomRight: { lat: 22.93, lon: 113.38 }
        },
        timeSlots: [
            { period: '早高峰', start: '07:00', end: '09:00', level: '拥堵', speedFactor: 0.5, description: '番禺中心区' },
            { period: '晚高峰', start: '17:00', end: '19:30', level: '严重拥堵', speedFactor: 0.25, description: '下班+购物叠加' }
        ],
        reason: '番禺核心商圈'
    },
    {
        id: 'CZ08',
        name: '白云新城',
        region: { topLeft: { x: 280, y: 130 }, bottomRight: { x: 440, y: 210 } },
        geoCoordinates: {
            topLeft: { lat: 23.22, lon: 113.24 },
            bottomRight: { lat: 23.18, lon: 113.27 }
        },
        timeSlots: [
            { period: '早高峰', start: '07:30', end: '09:00', level: '拥堵', speedFactor: 0.5, description: '新城区上班高峰' },
            { period: '晚高峰', start: '17:00', end: '19:00', level: '拥堵', speedFactor: 0.5, description: '下班高峰' }
        ],
        reason: '新兴商务区'
    },
    {
        id: 'CZ09',
        name: '黄埔开发区',
        region: { topLeft: { x: 540, y: 200 }, bottomRight: { x: 700, y: 280 } },
        geoCoordinates: {
            topLeft: { lat: 23.20, lon: 113.46 },
            bottomRight: { lat: 23.16, lon: 113.50 }
        },
        timeSlots: [
            { period: '早高峰', start: '07:00', end: '09:00', level: '拥堵', speedFactor: 0.5, description: '工业区上班高峰' },
            { period: '晚高峰', start: '17:00', end: '19:00', level: '拥堵', speedFactor: 0.5, description: '下班高峰' }
        ],
        reason: '工业园区'
    },
    {
        id: 'CZ10',
        name: '广州南站枢纽',
        region: { topLeft: { x: 310, y: 440 }, bottomRight: { x: 470, y: 520 } },
        geoCoordinates: {
            topLeft: { lat: 23.01, lon: 113.25 },
            bottomRight: { lat: 22.97, lon: 113.29 }
        },
        timeSlots: [
            { period: '早高峰', start: '06:30', end: '09:00', level: '拥堵', speedFactor: 0.5, description: '高铁客流' },
            { period: '节假日', start: '08:00', end: '20:00', level: '严重拥堵', speedFactor: 0.25, description: '节假日返程高峰' }
        ],
        reason: '高铁枢纽'
    }
];

// 广州限行区域
const guangzhouRestrictedZones = [
    {
        id: 'RZ01',
        name: '越秀老城区',
        region: {
            topLeft: { x: 280, y: 265 },
            bottomRight: { x: 350, y: 315 }
        },
        geoCoordinates: {
            topLeft: { lat: 23.16, lon: 113.24 },
            bottomRight: { lat: 23.10, lon: 113.30 }
        },
        timeSlots: ['09:00-22:00'],
        vehicleType: '货车禁行',
        exception: '凌晨配送04:00-07:00可通行'
    },
    {
        id: 'RZ02',
        name: '天河商业区',
        region: {
            topLeft: { x: 400, y: 220 },
            bottomRight: { x: 470, y: 270 }
        },
        geoCoordinates: {
            topLeft: { lat: 23.18, lon: 113.32 },
            bottomRight: { lat: 23.10, lon: 113.42 }
        },
        timeSlots: ['07:00-22:00'],
        vehicleType: '货车禁行',
        exception: '凌晨配送04:00-06:00可通行'
    }
];

// 广州距离矩阵（单位：公里）- 21x21完整矩阵
const guangzhouDistanceMatrix = {
    'DC': { 'DC': 0.0, 'A01': 8.0, 'A02': 10.0, 'A03': 9.0, 'A04': 10.0, 'A05': 6.0, 'B01': 15.0, 'B02': 18.0, 'B03': 16.0, 'B04': 12.0, 'B05': 22.0, 'B06': 16.0, 'C01': 25.0, 'C02': 16.0, 'C03': 35.0, 'C04': 5.0, 'D01': 30.0, 'D02': 35.0, 'D03': 30.0, 'D04': 20.0, 'E01': 10.0 },
    'A01': { 'DC': 8.0, 'A01': 0.0, 'A02': 3.0, 'A03': 2.0, 'A04': 5.0, 'A05': 4.0, 'B01': 10.0, 'B02': 12.0, 'B03': 10.0, 'B04': 8.0, 'B05': 18.0, 'B06': 12.0, 'C01': 20.0, 'C02': 11.0, 'C03': 30.0, 'C04': 10.0, 'D01': 35.0, 'D02': 30.0, 'D03': 25.0, 'D04': 15.0, 'E01': 3.0 },
    'A02': { 'DC': 10.0, 'A01': 3.0, 'A02': 0.0, 'A03': 2.5, 'A04': 6.0, 'A05': 5.0, 'B01': 12.0, 'B02': 14.0, 'B03': 8.0, 'B04': 10.0, 'B05': 20.0, 'B06': 14.0, 'C01': 18.0, 'C02': 13.0, 'C03': 28.0, 'C04': 12.0, 'D01': 38.0, 'D02': 32.0, 'D03': 24.0, 'D04': 12.0, 'E01': 4.0 },
    'A03': { 'DC': 9.0, 'A01': 2.0, 'A02': 2.5, 'A03': 0.0, 'A04': 4.0, 'A05': 4.5, 'B01': 11.0, 'B02': 13.0, 'B03': 9.0, 'B04': 9.0, 'B05': 19.0, 'B06': 13.0, 'C01': 19.0, 'C02': 12.0, 'C03': 29.0, 'C04': 11.0, 'D01': 36.0, 'D02': 31.0, 'D03': 24.0, 'D04': 14.0, 'E01': 2.5 },
    'A04': { 'DC': 10.0, 'A01': 5.0, 'A02': 6.0, 'A03': 4.0, 'A04': 0.0, 'A05': 5.0, 'B01': 8.0, 'B02': 10.0, 'B03': 8.0, 'B04': 6.0, 'B05': 16.0, 'B06': 10.0, 'C01': 18.0, 'C02': 9.0, 'C03': 28.0, 'C04': 12.0, 'D01': 34.0, 'D02': 28.0, 'D03': 26.0, 'D04': 12.0, 'E01': 4.0 },
    'A05': { 'DC': 6.0, 'A01': 4.0, 'A02': 5.0, 'A03': 4.5, 'A04': 5.0, 'A05': 0.0, 'B01': 10.0, 'B02': 12.0, 'B03': 12.0, 'B04': 6.0, 'B05': 18.0, 'B06': 10.0, 'C01': 22.0, 'C02': 11.0, 'C03': 32.0, 'C04': 8.0, 'D01': 32.0, 'D02': 30.0, 'D03': 28.0, 'D04': 16.0, 'E01': 5.0 },
    'B01': { 'DC': 15.0, 'A01': 10.0, 'A02': 12.0, 'A03': 11.0, 'A04': 8.0, 'A05': 10.0, 'B01': 0.0, 'B02': 4.0, 'B03': 12.0, 'B04': 6.0, 'B05': 10.0, 'B06': 5.0, 'C01': 18.0, 'C02': 2.0, 'C03': 28.0, 'C04': 18.0, 'D01': 32.0, 'D02': 20.0, 'D03': 22.0, 'D04': 10.0, 'E01': 8.0 },
    'B02': { 'DC': 18.0, 'A01': 12.0, 'A02': 14.0, 'A03': 13.0, 'A04': 10.0, 'A05': 12.0, 'B01': 4.0, 'B02': 0.0, 'B03': 10.0, 'B04': 8.0, 'B05': 8.0, 'B06': 6.0, 'C01': 16.0, 'C02': 3.0, 'C03': 26.0, 'C04': 20.0, 'D01': 35.0, 'D02': 18.0, 'D03': 20.0, 'D04': 6.0, 'E01': 10.0 },
    'B03': { 'DC': 16.0, 'A01': 10.0, 'A02': 8.0, 'A03': 9.0, 'A04': 8.0, 'A05': 12.0, 'B01': 12.0, 'B02': 10.0, 'B03': 0.0, 'B04': 14.0, 'B05': 18.0, 'B06': 16.0, 'C01': 12.0, 'C02': 11.0, 'C03': 22.0, 'C04': 18.0, 'D01': 40.0, 'D02': 28.0, 'D03': 18.0, 'D04': 8.0, 'E01': 8.0 },
    'B04': { 'DC': 12.0, 'A01': 8.0, 'A02': 10.0, 'A03': 9.0, 'A04': 6.0, 'A05': 6.0, 'B01': 6.0, 'B02': 8.0, 'B03': 14.0, 'B04': 0.0, 'B05': 14.0, 'B06': 4.0, 'C01': 22.0, 'C02': 7.0, 'C03': 32.0, 'C04': 14.0, 'D01': 28.0, 'D02': 22.0, 'D03': 26.0, 'D04': 14.0, 'E01': 6.0 },
    'B05': { 'DC': 22.0, 'A01': 18.0, 'A02': 20.0, 'A03': 19.0, 'A04': 16.0, 'A05': 18.0, 'B01': 10.0, 'B02': 8.0, 'B03': 18.0, 'B04': 14.0, 'B05': 0.0, 'B06': 12.0, 'C01': 20.0, 'C02': 9.0, 'C03': 30.0, 'C04': 24.0, 'D01': 38.0, 'D02': 15.0, 'D03': 28.0, 'D04': 12.0, 'E01': 16.0 },
    'B06': { 'DC': 16.0, 'A01': 12.0, 'A02': 14.0, 'A03': 13.0, 'A04': 10.0, 'A05': 10.0, 'B01': 5.0, 'B02': 6.0, 'B03': 16.0, 'B04': 4.0, 'B05': 12.0, 'B06': 0.0, 'C01': 20.0, 'C02': 6.0, 'C03': 30.0, 'C04': 18.0, 'D01': 30.0, 'D02': 18.0, 'D03': 24.0, 'D04': 12.0, 'E01': 10.0 },
    'C01': { 'DC': 25.0, 'A01': 20.0, 'A02': 18.0, 'A03': 19.0, 'A04': 18.0, 'A05': 22.0, 'B01': 18.0, 'B02': 16.0, 'B03': 12.0, 'B04': 22.0, 'B05': 20.0, 'B06': 20.0, 'C01': 0.0, 'C02': 17.0, 'C03': 15.0, 'C04': 28.0, 'D01': 50.0, 'D02': 35.0, 'D03': 10.0, 'D04': 14.0, 'E01': 18.0 },
    'C02': { 'DC': 16.0, 'A01': 11.0, 'A02': 13.0, 'A03': 12.0, 'A04': 9.0, 'A05': 11.0, 'B01': 2.0, 'B02': 3.0, 'B03': 11.0, 'B04': 7.0, 'B05': 9.0, 'B06': 6.0, 'C01': 17.0, 'C02': 0.0, 'C03': 27.0, 'C04': 19.0, 'D01': 33.0, 'D02': 19.0, 'D03': 21.0, 'D04': 9.0, 'E01': 9.0 },
    'C03': { 'DC': 35.0, 'A01': 30.0, 'A02': 28.0, 'A03': 29.0, 'A04': 28.0, 'A05': 32.0, 'B01': 28.0, 'B02': 26.0, 'B03': 22.0, 'B04': 32.0, 'B05': 30.0, 'B06': 30.0, 'C01': 15.0, 'C02': 27.0, 'C03': 0.0, 'C04': 38.0, 'D01': 55.0, 'D02': 45.0, 'D03': 12.0, 'D04': 24.0, 'E01': 28.0 },
    'C04': { 'DC': 5.0, 'A01': 10.0, 'A02': 12.0, 'A03': 11.0, 'A04': 12.0, 'A05': 8.0, 'B01': 18.0, 'B02': 20.0, 'B03': 18.0, 'B04': 14.0, 'B05': 24.0, 'B06': 18.0, 'C01': 28.0, 'C02': 19.0, 'C03': 38.0, 'C04': 0.0, 'D01': 28.0, 'D02': 38.0, 'D03': 32.0, 'D04': 22.0, 'E01': 12.0 },
    'D01': { 'DC': 30.0, 'A01': 35.0, 'A02': 38.0, 'A03': 36.0, 'A04': 34.0, 'A05': 32.0, 'B01': 32.0, 'B02': 35.0, 'B03': 40.0, 'B04': 28.0, 'B05': 38.0, 'B06': 30.0, 'C01': 50.0, 'C02': 33.0, 'C03': 55.0, 'C04': 28.0, 'D01': 0.0, 'D02': 45.0, 'D03': 50.0, 'D04': 40.0, 'E01': 32.0 },
    'D02': { 'DC': 35.0, 'A01': 30.0, 'A02': 32.0, 'A03': 31.0, 'A04': 28.0, 'A05': 30.0, 'B01': 20.0, 'B02': 18.0, 'B03': 28.0, 'B04': 22.0, 'B05': 15.0, 'B06': 18.0, 'C01': 35.0, 'C02': 19.0, 'C03': 45.0, 'C04': 38.0, 'D01': 45.0, 'D02': 0.0, 'D03': 40.0, 'D04': 20.0, 'E01': 28.0 },
    'D03': { 'DC': 30.0, 'A01': 25.0, 'A02': 24.0, 'A03': 24.0, 'A04': 26.0, 'A05': 28.0, 'B01': 22.0, 'B02': 20.0, 'B03': 18.0, 'B04': 26.0, 'B05': 28.0, 'B06': 24.0, 'C01': 10.0, 'C02': 21.0, 'C03': 12.0, 'C04': 32.0, 'D01': 50.0, 'D02': 40.0, 'D03': 0.0, 'D04': 18.0, 'E01': 22.0 },
    'D04': { 'DC': 20.0, 'A01': 15.0, 'A02': 12.0, 'A03': 14.0, 'A04': 12.0, 'A05': 16.0, 'B01': 10.0, 'B02': 6.0, 'B03': 8.0, 'B04': 14.0, 'B05': 12.0, 'B06': 12.0, 'C01': 14.0, 'C02': 9.0, 'C03': 24.0, 'C04': 22.0, 'D01': 40.0, 'D02': 20.0, 'D03': 18.0, 'D04': 0.0, 'E01': 12.0 },
    'E01': { 'DC': 10.0, 'A01': 3.0, 'A02': 4.0, 'A03': 2.5, 'A04': 4.0, 'A05': 5.0, 'B01': 8.0, 'B02': 10.0, 'B03': 8.0, 'B04': 6.0, 'B05': 16.0, 'B06': 10.0, 'C01': 18.0, 'C02': 9.0, 'C03': 28.0, 'C04': 12.0, 'D01': 32.0, 'D02': 28.0, 'D03': 22.0, 'D04': 12.0, 'E01': 0.0 }
};

// 广州车辆配置
const guangzhouVehicleConfig = {
    type: '新能源冷藏车',
    capacity: 25,
    maxWeight: 1500,
    normalSpeed: 30,
    availableCount: 10,
    colors: ['#3498db', '#2ecc71', '#9b59b6', '#e67e22', '#1abc9c', '#e74c3c', '#f39c12', '#16a085', '#8e44ad', '#d35400'],
    fuelConsumption: 0,
    electricConsumption: 0.25,
    costPerKm: 0.6,
    workStart: '03:00',
    workEnd: '13:00',
    maxWorkHours: 10
};

// 广州速度配置
const guangzhouSpeedConfig = {
    normal: 30,
    slow: 22.5,
    congested: 15,
    severe: 7.5
};

// 导出广州数据
window.GuangzhouData = {
    depot: guangzhouDepot,
    customers: guangzhouCustomers,
    congestionZones: guangzhouCongestionZones,
    restrictedZones: guangzhouRestrictedZones,
    distanceMatrix: guangzhouDistanceMatrix,
    vehicleConfig: guangzhouVehicleConfig,
    speedConfig: guangzhouSpeedConfig,
    mapConfig: {
        center: [23.13, 113.26],
        zoom: 11,
        name: '广州市'
    }
};
