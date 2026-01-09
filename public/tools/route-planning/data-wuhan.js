// 武汉市物流路线规划数据
// 场景：白沙洲农产品批发市场配送至城区各客户

// 武汉配送中心数据
const wuhanDepot = {
    id: 'DC',
    name: '白沙洲农产品物流中心',
    location: '洪山区白沙洲大道',
    coordinates: { x: 274, y: 449 },
    geoCoordinates: { lat: 30.52, lon: 114.28 },
    operatingHours: { start: '04:00', end: '18:00' }
};

// 武汉客户点数据
const wuhanCustomers = [
    {
        id: 'A01',
        name: '中百仓储（武广店）',
        type: '大型超市',
        address: '江汉区解放大道',
        region: '江汉区',
        coordinates: { x: 316, y: 253 },
        geoCoordinates: { lat: 30.59, lon: 114.28 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 22,
        unitWeight: 3.0,
        totalWeight: 66.0,
        cargoType: '蔬菜、水果、肉类、水产',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '地下卸货'
    },
    {
        id: 'A02',
        name: '香格里拉大酒店',
        type: '星级酒店',
        address: '江汉区建设大道',
        region: '江汉区',
        coordinates: { x: 336, y: 223 },
        geoCoordinates: { lat: 30.60, lon: 114.27 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 15,
        unitWeight: 5.0,
        totalWeight: 75.0,
        cargoType: '高端食材、有机蔬菜、湖北特产',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '走员工通道'
    },
    {
        id: 'A03',
        name: '蔡林记（户部巷店）',
        type: '老字号餐厅',
        address: '武昌区户部巷',
        region: '武昌区',
        coordinates: { x: 365, y: 345 },
        geoCoordinates: { lat: 30.55, lon: 114.30 },
        timeWindow: { start: '05:00', end: '07:00' },
        demand: 10,
        unitWeight: 3.5,
        totalWeight: 35.0,
        cargoType: '面粉、芝麻酱、调料',
        serviceTime: 10,
        priority: '紧急',
        specialRequirements: '早餐备料'
    },
    {
        id: 'B01',
        name: '盒马鲜生（光谷店）',
        type: '新零售超市',
        address: '洪山区光谷广场',
        region: '洪山区',
        coordinates: { x: 540, y: 389 },
        geoCoordinates: { lat: 30.51, lon: 114.40 },
        timeWindow: { start: '05:30', end: '07:00' },
        demand: 24,
        unitWeight: 2.8,
        totalWeight: 67.2,
        cargoType: '蔬菜、水果、海鲜、肉类',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '冷链交接'
    },
    {
        id: 'B02',
        name: '永辉超市（汉口店）',
        type: '生鲜超市',
        address: '江岸区中山大道',
        region: '江岸区',
        coordinates: { x: 407, y: 213 },
        geoCoordinates: { lat: 30.62, lon: 114.30 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 20,
        unitWeight: 3.2,
        totalWeight: 64.0,
        cargoType: '蔬菜、水果、肉类',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: ''
    },
    {
        id: 'B03',
        name: '武汉大学食堂',
        type: '高校食堂',
        address: '武昌区珞珈山',
        region: '武昌区',
        coordinates: { x: 460, y: 374 },
        geoCoordinates: { lat: 30.54, lon: 114.36 },
        timeWindow: { start: '05:00', end: '06:30' },
        demand: 45,
        unitWeight: 4.0,
        totalWeight: 180.0,
        cargoType: '蔬菜、肉类、豆制品、米面',
        serviceTime: 25,
        priority: '最紧急',
        specialRequirements: '须最早送达，多食堂分送'
    },
    {
        id: 'B04',
        name: '华中科技大学食堂',
        type: '高校食堂',
        address: '洪山区珞喻路',
        region: '洪山区',
        coordinates: { x: 562, y: 353 },
        geoCoordinates: { lat: 30.51, lon: 114.42 },
        timeWindow: { start: '05:00', end: '06:30' },
        demand: 50,
        unitWeight: 4.0,
        totalWeight: 200.0,
        cargoType: '蔬菜、肉类、豆制品、米面',
        serviceTime: 30,
        priority: '最紧急',
        specialRequirements: '须最早送达，多食堂分送'
    },
    {
        id: 'C01',
        name: '美团买菜（汉阳仓）',
        type: '前置仓',
        address: '汉阳区钟家村',
        region: '汉阳区',
        coordinates: { x: 163, y: 297 },
        geoCoordinates: { lat: 30.55, lon: 114.22 },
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
        id: 'C02',
        name: '楚河汉街餐饮区',
        type: '商业综合体',
        address: '武昌区楚河汉街',
        region: '武昌区',
        coordinates: { x: 430, y: 383 },
        geoCoordinates: { lat: 30.55, lon: 114.35 },
        timeWindow: { start: '08:00', end: '10:00' },
        demand: 18,
        unitWeight: 3.5,
        totalWeight: 63.0,
        cargoType: '蔬菜、肉类、调料',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多店分送'
    },
    {
        id: 'D01',
        name: '天河机场员工餐厅',
        type: '企业食堂',
        address: '黄陂区天河机场',
        region: '黄陂区',
        coordinates: { x: 344, y: 70 },
        geoCoordinates: { lat: 30.78, lon: 114.21 },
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
        name: '东风汽车食堂',
        type: '企业食堂',
        address: '经开区东风大道',
        region: '经开区',
        coordinates: { x: 120, y: 397 },
        geoCoordinates: { lat: 30.48, lon: 114.18 },
        timeWindow: { start: '06:00', end: '07:30' },
        demand: 38,
        unitWeight: 3.8,
        totalWeight: 144.4,
        cargoType: '蔬菜、肉类、豆制品',
        serviceTime: 20,
        priority: '紧急',
        specialRequirements: '需预约入园'
    },
    {
        id: 'E01',
        name: '江汉路步行街餐饮',
        type: '餐饮集群',
        address: '江汉区江汉路',
        region: '江汉区',
        coordinates: { x: 331, y: 277 },
        geoCoordinates: { lat: 30.58, lon: 114.29 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 16,
        unitWeight: 3.0,
        totalWeight: 48.0,
        cargoType: '蔬菜、肉类、小吃原料',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多点分送'
    },
    // === 新增客户 A04-A05, B05-B06, C03-C04, D03-D04 ===
    {
        id: 'A04',
        name: '武汉万达瑞华酒店',
        type: '星级酒店',
        address: '武昌区中北路',
        region: '武昌区',
        coordinates: { x: 446, y: 394 },
        geoCoordinates: { lat: 30.54, lon: 114.35 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 14,
        unitWeight: 5.0,
        totalWeight: 70.0,
        cargoType: '高端食材、有机蔬菜、湖北特产',
        serviceTime: 18,
        priority: '紧急',
        specialRequirements: '走员工通道'
    },
    {
        id: 'A05',
        name: '老通城（总店）',
        type: '老字号餐厅',
        address: '江岸区大智路',
        region: '江岸区',
        coordinates: { x: 414, y: 228 },
        geoCoordinates: { lat: 30.60, lon: 114.31 },
        timeWindow: { start: '05:00', end: '07:00' },
        demand: 10,
        unitWeight: 3.5,
        totalWeight: 35.0,
        cargoType: '豆皮、面粉、调料',
        serviceTime: 12,
        priority: '紧急',
        specialRequirements: '早餐备料'
    },
    {
        id: 'B05',
        name: '小米武汉总部食堂',
        type: '企业食堂',
        address: '洪山区光谷软件园',
        region: '洪山区',
        coordinates: { x: 607, y: 392 },
        geoCoordinates: { lat: 30.50, lon: 114.43 },
        timeWindow: { start: '06:00', end: '07:30' },
        demand: 38,
        unitWeight: 3.8,
        totalWeight: 144.4,
        cargoType: '蔬菜、肉类、豆制品、主食',
        serviceTime: 25,
        priority: '紧急',
        specialRequirements: '需预约入园'
    },
    {
        id: 'B06',
        name: '中南财经政法大学食堂',
        type: '高校食堂',
        address: '洪山区南湖大道',
        region: '洪山区',
        coordinates: { x: 382, y: 450 },
        geoCoordinates: { lat: 30.48, lon: 114.32 },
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
        id: 'C03',
        name: '武商广场餐饮区',
        type: '商业综合体',
        address: '江汉区解放大道',
        region: '江汉区',
        coordinates: { x: 265, y: 235 },
        geoCoordinates: { lat: 30.59, lon: 114.27 },
        timeWindow: { start: '08:00', end: '10:00' },
        demand: 18,
        unitWeight: 3.2,
        totalWeight: 57.6,
        cargoType: '蔬菜、肉类、海鲜',
        serviceTime: 18,
        priority: '一般',
        specialRequirements: '需预约卸货'
    },
    {
        id: 'C04',
        name: '叮咚买菜（武昌仓）',
        type: '前置仓',
        address: '武昌区水果湖',
        region: '武昌区',
        coordinates: { x: 408, y: 375 },
        geoCoordinates: { lat: 30.55, lon: 114.33 },
        timeWindow: { start: '04:30', end: '06:00' },
        demand: 34,
        unitWeight: 2.5,
        totalWeight: 85.0,
        cargoType: '蔬菜、水果、肉类、水产',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '须最早送达'
    },
    {
        id: 'D03',
        name: '联想武汉产业基地食堂',
        type: '企业食堂',
        address: '东湖高新区未来科技城',
        region: '东湖高新区',
        coordinates: { x: 652, y: 373 },
        geoCoordinates: { lat: 30.52, lon: 114.48 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 42,
        unitWeight: 3.8,
        totalWeight: 159.6,
        cargoType: '蔬菜、肉类、豆制品',
        serviceTime: 25,
        priority: '紧急',
        specialRequirements: '需入厂证'
    },
    {
        id: 'D04',
        name: '昙华林餐饮区',
        type: '旅游餐饮',
        address: '武昌区昙华林',
        region: '武昌区',
        coordinates: { x: 366, y: 301 },
        geoCoordinates: { lat: 30.56, lon: 114.31 },
        timeWindow: { start: '08:00', end: '10:00' },
        demand: 15,
        unitWeight: 3.5,
        totalWeight: 52.5,
        cargoType: '蔬菜、肉类、文艺小吃原料',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多店分送'
    }
];

// 武汉拥堵区域
const wuhanCongestionZones = [
    {
        id: 'CZ01',
        name: '武广商圈',
        region: {
            topLeft: { x: 340, y: 170 },
            bottomRight: { x: 500, y: 250 }
        },
        geoCoordinates: {
            topLeft: { lat: 30.60, lon: 114.26 },
            bottomRight: { lat: 30.58, lon: 114.30 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:30',
                end: '09:30',
                level: '严重拥堵',
                speedFactor: 0.25,
                description: '商业中心，车速<10km/h'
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
        reason: '商业中心'
    },
    {
        id: 'CZ02',
        name: '光谷广场',
        region: {
            topLeft: { x: 460, y: 280 },
            bottomRight: { x: 620, y: 360 }
        },
        geoCoordinates: {
            topLeft: { lat: 30.52, lon: 114.38 },
            bottomRight: { lat: 30.49, lon: 114.43 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '08:00',
                end: '10:00',
                level: '严重拥堵',
                speedFactor: 0.25,
                description: '科技园区+商业区'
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
        reason: '科技商业区'
    },
    {
        id: 'CZ03',
        name: '长江大桥',
        region: {
            topLeft: { x: 330, y: 240 },
            bottomRight: { x: 490, y: 320 }
        },
        geoCoordinates: {
            topLeft: { lat: 30.57, lon: 114.27 },
            bottomRight: { lat: 30.54, lon: 114.31 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:00',
                end: '09:00',
                level: '拥堵',
                speedFactor: 0.5,
                description: '过江通道，车速10-20km/h'
            }
        ],
        reason: '过江通道'
    },
    {
        id: 'CZ04',
        name: '二七路',
        region: {
            topLeft: { x: 370, y: 140 },
            bottomRight: { x: 530, y: 220 }
        },
        geoCoordinates: {
            topLeft: { lat: 30.62, lon: 114.29 },
            bottomRight: { lat: 30.59, lon: 114.32 }
        },
        timeSlots: [
            {
                period: '全天',
                start: '09:00',
                end: '21:00',
                level: '缓行',
                speedFactor: 0.6,
                description: '老城区道路'
            }
        ],
        reason: '老城商业区'
    },
    {
        id: 'CZ05',
        name: '珞喻路',
        region: {
            topLeft: { x: 450, y: 260 },
            bottomRight: { x: 610, y: 340 }
        },
        geoCoordinates: {
            topLeft: { lat: 30.55, lon: 114.34 },
            bottomRight: { lat: 30.52, lon: 114.42 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:30',
                end: '09:00',
                level: '拥堵',
                speedFactor: 0.5,
                description: '高校区上课高峰'
            }
        ],
        reason: '高校密集区'
    },
    // === 新增拥堵区域 CZ06-CZ10 ===
    {
        id: 'CZ06',
        name: '光谷软件园',
        region: { topLeft: { x: 500, y: 290 }, bottomRight: { x: 660, y: 370 } },
        geoCoordinates: {
            topLeft: { lat: 30.53, lon: 114.41 },
            bottomRight: { lat: 30.49, lon: 114.49 }
        },
        timeSlots: [
            { period: '早高峰', start: '08:00', end: '10:00', level: '严重拥堵', speedFactor: 0.25, description: '科技企业上班高峰' },
            { period: '晚高峰', start: '18:00', end: '21:00', level: '严重拥堵', speedFactor: 0.25, description: '下班高峰+加班返程' }
        ],
        reason: '科技园区'
    },
    {
        id: 'CZ07',
        name: '武汉站枢纽',
        region: { topLeft: { x: 450, y: 210 }, bottomRight: { x: 610, y: 290 } },
        geoCoordinates: {
            topLeft: { lat: 30.56, lon: 114.38 },
            bottomRight: { lat: 30.52, lon: 114.43 }
        },
        timeSlots: [
            { period: '早高峰', start: '07:00', end: '09:30', level: '拥堵', speedFactor: 0.5, description: '高铁客流' },
            { period: '晚高峰', start: '17:00', end: '20:00', level: '拥堵', speedFactor: 0.5, description: '返程高峰' }
        ],
        reason: '高铁枢纽'
    },
    {
        id: 'CZ08',
        name: '汉口火车站',
        region: { topLeft: { x: 310, y: 130 }, bottomRight: { x: 470, y: 210 } },
        geoCoordinates: {
            topLeft: { lat: 30.63, lon: 114.25 },
            bottomRight: { lat: 30.59, lon: 114.29 }
        },
        timeSlots: [
            { period: '早高峰', start: '07:00', end: '09:00', level: '拥堵', speedFactor: 0.5, description: '铁路客流' },
            { period: '晚高峰', start: '17:00', end: '19:30', level: '拥堵', speedFactor: 0.5, description: '返程高峰' }
        ],
        reason: '铁路枢纽'
    },
    {
        id: 'CZ09',
        name: '汉阳王家湾商圈',
        region: { topLeft: { x: 230, y: 250 }, bottomRight: { x: 390, y: 330 } },
        geoCoordinates: {
            topLeft: { lat: 30.56, lon: 114.20 },
            bottomRight: { lat: 30.53, lon: 114.24 }
        },
        timeSlots: [
            { period: '周末全天', start: '10:00', end: '21:00', level: '缓行', speedFactor: 0.6, description: '周末购物高峰' }
        ],
        reason: '商业中心'
    },
    {
        id: 'CZ10',
        name: '南湖大道',
        region: { topLeft: { x: 360, y: 340 }, bottomRight: { x: 520, y: 420 } },
        geoCoordinates: {
            topLeft: { lat: 30.49, lon: 114.30 },
            bottomRight: { lat: 30.46, lon: 114.35 }
        },
        timeSlots: [
            { period: '早高峰', start: '07:30', end: '08:30', level: '拥堵', speedFactor: 0.5, description: '高校区上课高峰' },
            { period: '晚高峰', start: '17:00', end: '18:30', level: '缓行', speedFactor: 0.6, description: '晚间活动' }
        ],
        reason: '高校密集区'
    }
];

// 武汉限行区域
const wuhanRestrictedZones = [
    {
        id: 'RZ01',
        name: '江汉路步行街',
        region: {
            topLeft: { x: 300, y: 220 },
            bottomRight: { x: 370, y: 270 }
        },
        timeSlots: ['09:00-22:00'],
        vehicleType: '货车禁行',
        exception: '凌晨配送04:00-07:00可通行'
    }
];

// 武汉距离矩阵（单位：公里）- 21x21完整矩阵
const wuhanDistanceMatrix = {
    'DC': { 'DC': 0.0, 'A01': 10.0, 'A02': 12.0, 'A03': 8.0, 'A04': 6.0, 'A05': 14.0, 'B01': 15.0, 'B02': 14.0, 'B03': 12.0, 'B04': 18.0, 'B05': 20.0, 'B06': 8.0, 'C01': 12.0, 'C02': 10.0, 'C03': 12.0, 'C04': 8.0, 'D01': 35.0, 'D02': 14.0, 'D03': 25.0, 'D04': 10.0, 'E01': 11.0 },
    'A01': { 'DC': 10.0, 'A01': 0.0, 'A02': 3.0, 'A03': 6.0, 'A04': 12.0, 'A05': 5.0, 'B01': 15.0, 'B02': 5.0, 'B03': 10.0, 'B04': 18.0, 'B05': 22.0, 'B06': 14.0, 'C01': 8.0, 'C02': 12.0, 'C03': 3.0, 'C04': 10.0, 'D01': 25.0, 'D02': 16.0, 'D03': 28.0, 'D04': 8.0, 'E01': 2.5 },
    'A02': { 'DC': 12.0, 'A01': 3.0, 'A02': 0.0, 'A03': 8.0, 'A04': 14.0, 'A05': 4.0, 'B01': 18.0, 'B02': 4.0, 'B03': 12.0, 'B04': 20.0, 'B05': 24.0, 'B06': 16.0, 'C01': 10.0, 'C02': 14.0, 'C03': 4.0, 'C04': 12.0, 'D01': 22.0, 'D02': 18.0, 'D03': 30.0, 'D04': 10.0, 'E01': 3.5 },
    'A03': { 'DC': 8.0, 'A01': 6.0, 'A02': 8.0, 'A03': 0.0, 'A04': 4.0, 'A05': 10.0, 'B01': 12.0, 'B02': 10.0, 'B03': 6.0, 'B04': 14.0, 'B05': 16.0, 'B06': 6.0, 'C01': 12.0, 'C02': 5.0, 'C03': 8.0, 'C04': 4.0, 'D01': 30.0, 'D02': 15.0, 'D03': 20.0, 'D04': 4.0, 'E01': 5.0 },
    'A04': { 'DC': 6.0, 'A01': 12.0, 'A02': 14.0, 'A03': 4.0, 'A04': 0.0, 'A05': 16.0, 'B01': 8.0, 'B02': 16.0, 'B03': 6.0, 'B04': 10.0, 'B05': 12.0, 'B06': 4.0, 'C01': 16.0, 'C02': 4.0, 'C03': 14.0, 'C04': 2.0, 'D01': 35.0, 'D02': 18.0, 'D03': 18.0, 'D04': 6.0, 'E01': 12.0 },
    'A05': { 'DC': 14.0, 'A01': 5.0, 'A02': 4.0, 'A03': 10.0, 'A04': 16.0, 'A05': 0.0, 'B01': 20.0, 'B02': 3.0, 'B03': 14.0, 'B04': 22.0, 'B05': 26.0, 'B06': 18.0, 'C01': 12.0, 'C02': 16.0, 'C03': 5.0, 'C04': 14.0, 'D01': 20.0, 'D02': 20.0, 'D03': 32.0, 'D04': 12.0, 'E01': 4.0 },
    'B01': { 'DC': 15.0, 'A01': 15.0, 'A02': 18.0, 'A03': 12.0, 'A04': 8.0, 'A05': 20.0, 'B01': 0.0, 'B02': 20.0, 'B03': 8.0, 'B04': 5.0, 'B05': 6.0, 'B06': 10.0, 'C01': 22.0, 'C02': 6.0, 'C03': 18.0, 'C04': 6.0, 'D01': 40.0, 'D02': 25.0, 'D03': 10.0, 'D04': 10.0, 'E01': 16.0 },
    'B02': { 'DC': 14.0, 'A01': 5.0, 'A02': 4.0, 'A03': 10.0, 'A04': 16.0, 'A05': 3.0, 'B01': 20.0, 'B02': 0.0, 'B03': 14.0, 'B04': 22.0, 'B05': 26.0, 'B06': 18.0, 'C01': 12.0, 'C02': 16.0, 'C03': 4.0, 'C04': 14.0, 'D01': 20.0, 'D02': 20.0, 'D03': 32.0, 'D04': 12.0, 'E01': 4.0 },
    'B03': { 'DC': 12.0, 'A01': 10.0, 'A02': 12.0, 'A03': 6.0, 'A04': 6.0, 'A05': 14.0, 'B01': 8.0, 'B02': 14.0, 'B03': 0.0, 'B04': 10.0, 'B05': 12.0, 'B06': 6.0, 'C01': 18.0, 'C02': 4.0, 'C03': 12.0, 'C04': 4.0, 'D01': 35.0, 'D02': 20.0, 'D03': 16.0, 'D04': 4.0, 'E01': 10.0 },
    'B04': { 'DC': 18.0, 'A01': 18.0, 'A02': 20.0, 'A03': 14.0, 'A04': 10.0, 'A05': 22.0, 'B01': 5.0, 'B02': 22.0, 'B03': 10.0, 'B04': 0.0, 'B05': 6.0, 'B06': 12.0, 'C01': 25.0, 'C02': 8.0, 'C03': 20.0, 'C04': 8.0, 'D01': 42.0, 'D02': 28.0, 'D03': 8.0, 'D04': 12.0, 'E01': 18.0 },
    'B05': { 'DC': 20.0, 'A01': 22.0, 'A02': 24.0, 'A03': 16.0, 'A04': 12.0, 'A05': 26.0, 'B01': 6.0, 'B02': 26.0, 'B03': 12.0, 'B04': 6.0, 'B05': 0.0, 'B06': 16.0, 'C01': 28.0, 'C02': 10.0, 'C03': 24.0, 'C04': 10.0, 'D01': 45.0, 'D02': 32.0, 'D03': 6.0, 'D04': 14.0, 'E01': 22.0 },
    'B06': { 'DC': 8.0, 'A01': 14.0, 'A02': 16.0, 'A03': 6.0, 'A04': 4.0, 'A05': 18.0, 'B01': 10.0, 'B02': 18.0, 'B03': 6.0, 'B04': 12.0, 'B05': 16.0, 'B06': 0.0, 'C01': 18.0, 'C02': 5.0, 'C03': 16.0, 'C04': 4.0, 'D01': 38.0, 'D02': 18.0, 'D03': 20.0, 'D04': 8.0, 'E01': 14.0 },
    'C01': { 'DC': 12.0, 'A01': 8.0, 'A02': 10.0, 'A03': 12.0, 'A04': 16.0, 'A05': 12.0, 'B01': 22.0, 'B02': 12.0, 'B03': 18.0, 'B04': 25.0, 'B05': 28.0, 'B06': 18.0, 'C01': 0.0, 'C02': 18.0, 'C03': 10.0, 'C04': 14.0, 'D01': 30.0, 'D02': 10.0, 'D03': 35.0, 'D04': 14.0, 'E01': 9.0 },
    'C02': { 'DC': 10.0, 'A01': 12.0, 'A02': 14.0, 'A03': 5.0, 'A04': 4.0, 'A05': 16.0, 'B01': 6.0, 'B02': 16.0, 'B03': 4.0, 'B04': 8.0, 'B05': 10.0, 'B06': 5.0, 'C01': 18.0, 'C02': 0.0, 'C03': 14.0, 'C04': 3.0, 'D01': 38.0, 'D02': 18.0, 'D03': 14.0, 'D04': 3.0, 'E01': 12.0 },
    'C03': { 'DC': 12.0, 'A01': 3.0, 'A02': 4.0, 'A03': 8.0, 'A04': 14.0, 'A05': 5.0, 'B01': 18.0, 'B02': 4.0, 'B03': 12.0, 'B04': 20.0, 'B05': 24.0, 'B06': 16.0, 'C01': 10.0, 'C02': 14.0, 'C03': 0.0, 'C04': 12.0, 'D01': 24.0, 'D02': 18.0, 'D03': 30.0, 'D04': 10.0, 'E01': 3.0 },
    'C04': { 'DC': 8.0, 'A01': 10.0, 'A02': 12.0, 'A03': 4.0, 'A04': 2.0, 'A05': 14.0, 'B01': 6.0, 'B02': 14.0, 'B03': 4.0, 'B04': 8.0, 'B05': 10.0, 'B06': 4.0, 'C01': 14.0, 'C02': 3.0, 'C03': 12.0, 'C04': 0.0, 'D01': 36.0, 'D02': 16.0, 'D03': 16.0, 'D04': 4.0, 'E01': 10.0 },
    'D01': { 'DC': 35.0, 'A01': 25.0, 'A02': 22.0, 'A03': 30.0, 'A04': 35.0, 'A05': 20.0, 'B01': 40.0, 'B02': 20.0, 'B03': 35.0, 'B04': 42.0, 'B05': 45.0, 'B06': 38.0, 'C01': 30.0, 'C02': 38.0, 'C03': 24.0, 'C04': 36.0, 'D01': 0.0, 'D02': 40.0, 'D03': 50.0, 'D04': 32.0, 'E01': 24.0 },
    'D02': { 'DC': 14.0, 'A01': 16.0, 'A02': 18.0, 'A03': 15.0, 'A04': 18.0, 'A05': 20.0, 'B01': 25.0, 'B02': 20.0, 'B03': 20.0, 'B04': 28.0, 'B05': 32.0, 'B06': 18.0, 'C01': 10.0, 'C02': 18.0, 'C03': 18.0, 'C04': 16.0, 'D01': 40.0, 'D02': 0.0, 'D03': 38.0, 'D04': 18.0, 'E01': 16.0 },
    'D03': { 'DC': 25.0, 'A01': 28.0, 'A02': 30.0, 'A03': 20.0, 'A04': 18.0, 'A05': 32.0, 'B01': 10.0, 'B02': 32.0, 'B03': 16.0, 'B04': 8.0, 'B05': 6.0, 'B06': 20.0, 'C01': 35.0, 'C02': 14.0, 'C03': 30.0, 'C04': 16.0, 'D01': 50.0, 'D02': 38.0, 'D03': 0.0, 'D04': 18.0, 'E01': 28.0 },
    'D04': { 'DC': 10.0, 'A01': 8.0, 'A02': 10.0, 'A03': 4.0, 'A04': 6.0, 'A05': 12.0, 'B01': 10.0, 'B02': 12.0, 'B03': 4.0, 'B04': 12.0, 'B05': 14.0, 'B06': 8.0, 'C01': 14.0, 'C02': 3.0, 'C03': 10.0, 'C04': 4.0, 'D01': 32.0, 'D02': 18.0, 'D03': 18.0, 'D04': 0.0, 'E01': 8.0 },
    'E01': { 'DC': 11.0, 'A01': 2.5, 'A02': 3.5, 'A03': 5.0, 'A04': 12.0, 'A05': 4.0, 'B01': 16.0, 'B02': 4.0, 'B03': 10.0, 'B04': 18.0, 'B05': 22.0, 'B06': 14.0, 'C01': 9.0, 'C02': 12.0, 'C03': 3.0, 'C04': 10.0, 'D01': 24.0, 'D02': 16.0, 'D03': 28.0, 'D04': 8.0, 'E01': 0.0 }
};

// 武汉车辆配置
const wuhanVehicleConfig = {
    type: '新能源冷藏车',
    capacity: 25,
    maxWeight: 1500,
    normalSpeed: 30,
    availableCount: 10,
    colors: ['#3498db', '#2ecc71', '#9b59b6', '#e67e22', '#1abc9c', '#e74c3c', '#f39c12', '#16a085', '#8e44ad', '#d35400'],
    fuelConsumption: 0,
    electricConsumption: 0.25,
    costPerKm: 0.55,
    workStart: '04:00',
    workEnd: '14:00',
    maxWorkHours: 10
};

// 武汉速度配置
const wuhanSpeedConfig = {
    normal: 30,
    slow: 22.5,
    congested: 15,
    severe: 7.5
};

// 导出武汉数据
window.WuhanData = {
    depot: wuhanDepot,
    customers: wuhanCustomers,
    congestionZones: wuhanCongestionZones,
    restrictedZones: wuhanRestrictedZones,
    distanceMatrix: wuhanDistanceMatrix,
    vehicleConfig: wuhanVehicleConfig,
    speedConfig: wuhanSpeedConfig,
    mapConfig: {
        center: [30.59, 114.30],
        zoom: 11,
        name: '武汉市'
    }
};
