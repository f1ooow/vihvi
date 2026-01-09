// 重庆市物流路线规划数据
// 场景：双福农产品批发市场配送至城区各客户

// 重庆配送中心数据
const chongqingDepot = {
    id: 'DC',
    name: '双福农产品物流中心',
    location: '江津区双福街道',
    coordinates: { x: 147, y: 432 },
    geoCoordinates: { lat: 29.45, lon: 106.35 },
    operatingHours: { start: '04:00', end: '18:00' }
};

// 重庆客户点数据
const chongqingCustomers = [
    {
        id: 'A01',
        name: '重百超市（解放碑店）',
        type: '大型商超',
        address: '渝中区解放碑',
        region: '渝中区',
        coordinates: { x: 446, y: 328 },
        geoCoordinates: { lat: 29.56, lon: 106.58 },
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
        name: '洲际酒店',
        type: '星级酒店',
        address: '渝中区青年路',
        region: '渝中区',
        coordinates: { x: 453, y: 326 },
        geoCoordinates: { lat: 29.56, lon: 106.57 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 14,
        unitWeight: 5.0,
        totalWeight: 70.0,
        cargoType: '高端食材、有机蔬菜、川渝特产',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '走员工通道'
    },
    {
        id: 'A03',
        name: '德庄火锅（较场口店）',
        type: '知名餐厅',
        address: '渝中区较场口',
        region: '渝中区',
        coordinates: { x: 397, y: 367 },
        geoCoordinates: { lat: 29.55, lon: 106.56 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 15,
        unitWeight: 4.0,
        totalWeight: 60.0,
        cargoType: '火锅底料原料、蔬菜、肉类',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '需验收签字'
    },
    {
        id: 'B01',
        name: '盒马鲜生（观音桥店）',
        type: '新零售超市',
        address: '江北区观音桥',
        region: '江北区',
        coordinates: { x: 487, y: 222 },
        geoCoordinates: { lat: 29.58, lon: 106.57 },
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
        name: '永辉超市（南坪店）',
        type: '生鲜超市',
        address: '南岸区南坪',
        region: '南岸区',
        coordinates: { x: 516, y: 411 },
        geoCoordinates: { lat: 29.52, lon: 106.57 },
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
        name: '重庆大学食堂',
        type: '高校食堂',
        address: '沙坪坝区沙正街',
        region: '沙坪坝区',
        coordinates: { x: 253, y: 234 },
        geoCoordinates: { lat: 29.57, lon: 106.47 },
        timeWindow: { start: '05:00', end: '06:30' },
        demand: 42,
        unitWeight: 4.0,
        totalWeight: 168.0,
        cargoType: '蔬菜、肉类、豆制品、米面',
        serviceTime: 25,
        priority: '最紧急',
        specialRequirements: '须最早送达，多食堂分送'
    },
    {
        id: 'B04',
        name: '西南大学食堂',
        type: '高校食堂',
        address: '北碚区天生路',
        region: '北碚区',
        coordinates: { x: 310, y: 70 },
        geoCoordinates: { lat: 29.82, lon: 106.43 },
        timeWindow: { start: '05:00', end: '06:30' },
        demand: 38,
        unitWeight: 4.0,
        totalWeight: 152.0,
        cargoType: '蔬菜、肉类、豆制品、米面',
        serviceTime: 25,
        priority: '最紧急',
        specialRequirements: '须最早送达，路途较远'
    },
    {
        id: 'C01',
        name: '朴朴超市（九龙坡仓）',
        type: '前置仓',
        address: '九龙坡区杨家坪',
        region: '九龙坡区',
        coordinates: { x: 302, y: 329 },
        geoCoordinates: { lat: 29.50, lon: 106.51 },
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
        name: '洪崖洞餐饮区',
        type: '旅游餐饮',
        address: '渝中区洪崖洞',
        region: '渝中区',
        coordinates: { x: 456, y: 351 },
        geoCoordinates: { lat: 29.56, lon: 106.58 },
        timeWindow: { start: '10:00', end: '12:00' },
        demand: 20,
        unitWeight: 3.5,
        totalWeight: 70.0,
        cargoType: '蔬菜、肉类、重庆小吃原料',
        serviceTime: 20,
        priority: '一般',
        specialRequirements: '多店分送，交通不便'
    },
    {
        id: 'D01',
        name: '江北机场员工餐厅',
        type: '企业食堂',
        address: '渝北区机场路',
        region: '渝北区',
        coordinates: { x: 571, y: 105 },
        geoCoordinates: { lat: 29.72, lon: 106.64 },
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
        name: '长安汽车食堂',
        type: '企业食堂',
        address: '渝北区龙兴工业园',
        region: '渝北区',
        coordinates: { x: 648, y: 191 },
        geoCoordinates: { lat: 29.68, lon: 106.72 },
        timeWindow: { start: '06:00', end: '07:30' },
        demand: 40,
        unitWeight: 3.8,
        totalWeight: 152.0,
        cargoType: '蔬菜、肉类、豆制品',
        serviceTime: 20,
        priority: '紧急',
        specialRequirements: '需预约入园'
    },
    {
        id: 'E01',
        name: '磁器口餐饮区',
        type: '旅游餐饮',
        address: '沙坪坝区磁器口',
        region: '沙坪坝区',
        coordinates: { x: 238, y: 265 },
        geoCoordinates: { lat: 29.58, lon: 106.45 },
        timeWindow: { start: '08:00', end: '10:00' },
        demand: 16,
        unitWeight: 3.0,
        totalWeight: 48.0,
        cargoType: '蔬菜、肉类、麻花原料',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多点分送'
    },
    // ===== 新增客户 (扩充至20家) =====
    {
        id: 'A04',
        name: '珮姐老火锅（解放碑店）',
        type: '知名餐厅',
        address: '渝中区民权路',
        region: '渝中区',
        coordinates: { x: 404, y: 361 },
        geoCoordinates: { lat: 29.555, lon: 106.575 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 18,
        unitWeight: 3.5,
        totalWeight: 63.0,
        cargoType: '火锅食材、毛肚、鸭肠、蔬菜',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '需冷链交接'
    },
    {
        id: 'A05',
        name: '朝天门批发市场',
        type: '批发市场',
        address: '渝中区朝天门',
        region: '渝中区',
        coordinates: { x: 501, y: 376 },
        geoCoordinates: { lat: 29.565, lon: 106.595 },
        timeWindow: { start: '04:00', end: '06:00' },
        demand: 50,
        unitWeight: 2.5,
        totalWeight: 125.0,
        cargoType: '蔬菜、水果、干货',
        serviceTime: 25,
        priority: '最紧急',
        specialRequirements: '须最早送达，大批量'
    },
    {
        id: 'B05',
        name: '重庆医科大学食堂',
        type: '高校食堂',
        address: '渝中区医学院路',
        region: '渝中区',
        coordinates: { x: 373, y: 394 },
        geoCoordinates: { lat: 29.545, lon: 106.555 },
        timeWindow: { start: '05:00', end: '06:30' },
        demand: 35,
        unitWeight: 4.0,
        totalWeight: 140.0,
        cargoType: '蔬菜、肉类、豆制品、米面',
        serviceTime: 20,
        priority: '最紧急',
        specialRequirements: '多食堂配送'
    },
    {
        id: 'B06',
        name: '重庆邮电大学食堂',
        type: '高校食堂',
        address: '南岸区崇文路',
        region: '南岸区',
        coordinates: { x: 542, y: 448 },
        geoCoordinates: { lat: 29.515, lon: 106.595 },
        timeWindow: { start: '05:00', end: '06:30' },
        demand: 32,
        unitWeight: 4.0,
        totalWeight: 128.0,
        cargoType: '蔬菜、肉类、豆制品、米面',
        serviceTime: 20,
        priority: '最紧急',
        specialRequirements: '南山校区，坡道多'
    },
    {
        id: 'C03',
        name: '弹子石餐饮街',
        type: '美食街',
        address: '南岸区弹子石',
        region: '南岸区',
        coordinates: { x: 580, y: 393 },
        geoCoordinates: { lat: 29.545, lon: 106.605 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 22,
        unitWeight: 3.0,
        totalWeight: 66.0,
        cargoType: '蔬菜、肉类、江湖菜食材',
        serviceTime: 20,
        priority: '一般',
        specialRequirements: '多店分送'
    },
    {
        id: 'C04',
        name: '新世纪超市（大渡口店）',
        type: '大型商超',
        address: '大渡口区步行街',
        region: '大渡口区',
        coordinates: { x: 193, y: 410 },
        geoCoordinates: { lat: 29.485, lon: 106.485 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 16,
        unitWeight: 3.0,
        totalWeight: 48.0,
        cargoType: '蔬菜、水果、肉类',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: ''
    },
    {
        id: 'D03',
        name: '惠普（重庆）食堂',
        type: '企业食堂',
        address: '沙坪坝区西永微电园',
        region: '沙坪坝区',
        coordinates: { x: 120, y: 278 },
        geoCoordinates: { lat: 29.555, lon: 106.385 },
        timeWindow: { start: '06:00', end: '07:30' },
        demand: 38,
        unitWeight: 3.5,
        totalWeight: 133.0,
        cargoType: '蔬菜、肉类、主食原料',
        serviceTime: 20,
        priority: '紧急',
        specialRequirements: '需预约入园'
    },
    {
        id: 'D04',
        name: '赛力斯汽车食堂',
        type: '企业食堂',
        address: '两江新区鱼复工业园',
        region: '江北区',
        coordinates: { x: 631, y: 161 },
        geoCoordinates: { lat: 29.70, lon: 106.68 },
        timeWindow: { start: '06:00', end: '07:30' },
        demand: 42,
        unitWeight: 3.8,
        totalWeight: 159.6,
        cargoType: '蔬菜、肉类、豆制品',
        serviceTime: 20,
        priority: '紧急',
        specialRequirements: '需预约入园'
    }
];

// 重庆拥堵区域
const chongqingCongestionZones = [
    {
        id: 'CZ01',
        name: '解放碑商圈',
        region: {
            topLeft: { x: 320, y: 250 },
            bottomRight: { x: 480, y: 330 }
        },
        geoCoordinates: {
            topLeft: { lat: 29.575, lon: 106.555 },
            bottomRight: { lat: 29.545, lon: 106.595 }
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
        name: '观音桥商圈',
        region: {
            topLeft: { x: 360, y: 170 },
            bottomRight: { x: 520, y: 250 }
        },
        geoCoordinates: {
            topLeft: { lat: 29.595, lon: 106.545 },
            bottomRight: { lat: 29.565, lon: 106.585 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '08:00',
                end: '10:00',
                level: '拥堵',
                speedFactor: 0.5,
                description: '商业中心，车速10-20km/h'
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
        id: 'CZ03',
        name: '嘉陵江大桥',
        region: {
            topLeft: { x: 290, y: 200 },
            bottomRight: { x: 450, y: 280 }
        },
        geoCoordinates: {
            topLeft: { lat: 29.585, lon: 106.52 },
            bottomRight: { lat: 29.565, lon: 106.56 }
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
        name: '杨家坪商圈',
        region: {
            topLeft: { x: 230, y: 250 },
            bottomRight: { x: 390, y: 330 }
        },
        geoCoordinates: {
            topLeft: { lat: 29.515, lon: 106.495 },
            bottomRight: { lat: 29.485, lon: 106.525 }
        },
        timeSlots: [
            {
                period: '全天',
                start: '10:00',
                end: '21:00',
                level: '缓行',
                speedFactor: 0.6,
                description: '商业区常态拥堵'
            }
        ],
        reason: '商业区'
    },
    {
        id: 'CZ05',
        name: '内环快速路',
        region: {
            topLeft: { x: 290, y: 240 },
            bottomRight: { x: 450, y: 320 }
        },
        geoCoordinates: {
            topLeft: { lat: 29.60, lon: 106.45 },
            bottomRight: { lat: 29.48, lon: 106.62 }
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
    // ===== 新增拥堵区域 (扩充至10个) =====
    {
        id: 'CZ06',
        name: '南坪商圈',
        region: {
            topLeft: { x: 390, y: 310 },
            bottomRight: { x: 550, y: 390 }
        },
        geoCoordinates: {
            topLeft: { lat: 29.535, lon: 106.555 },
            bottomRight: { lat: 29.505, lon: 106.585 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '08:00',
                end: '10:00',
                level: '拥堵',
                speedFactor: 0.5,
                description: '商业中心，车速10-20km/h'
            },
            {
                period: '晚高峰',
                start: '17:30',
                end: '20:00',
                level: '严重拥堵',
                speedFactor: 0.3,
                description: '下班高峰'
            }
        ],
        reason: '商业中心'
    },
    {
        id: 'CZ07',
        name: '沙坪坝商圈',
        region: {
            topLeft: { x: 210, y: 170 },
            bottomRight: { x: 370, y: 250 }
        },
        geoCoordinates: {
            topLeft: { lat: 29.585, lon: 106.455 },
            bottomRight: { lat: 29.555, lon: 106.485 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:30',
                end: '09:30',
                level: '拥堵',
                speedFactor: 0.5,
                description: '三峡广场区域，车速10-20km/h'
            },
            {
                period: '晚高峰',
                start: '17:00',
                end: '19:30',
                level: '严重拥堵',
                speedFactor: 0.3,
                description: '下班+学生放学'
            }
        ],
        reason: '商业+学区中心'
    },
    {
        id: 'CZ08',
        name: '长江大桥',
        region: {
            topLeft: { x: 330, y: 280 },
            bottomRight: { x: 490, y: 360 }
        },
        geoCoordinates: {
            topLeft: { lat: 29.565, lon: 106.555 },
            bottomRight: { lat: 29.535, lon: 106.585 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:00',
                end: '09:00',
                level: '严重拥堵',
                speedFactor: 0.25,
                description: '过江通道，车速<10km/h'
            },
            {
                period: '晚高峰',
                start: '17:30',
                end: '19:30',
                level: '严重拥堵',
                speedFactor: 0.25,
                description: '下班高峰'
            }
        ],
        reason: '过江通道'
    },
    {
        id: 'CZ09',
        name: '两江新区核心区',
        region: {
            topLeft: { x: 440, y: 100 },
            bottomRight: { x: 600, y: 180 }
        },
        geoCoordinates: {
            topLeft: { lat: 29.73, lon: 106.62 },
            bottomRight: { lat: 29.67, lon: 106.70 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:30',
                end: '09:00',
                level: '缓行',
                speedFactor: 0.6,
                description: '上班高峰，车速20-25km/h'
            },
            {
                period: '晚高峰',
                start: '17:30',
                end: '19:00',
                level: '拥堵',
                speedFactor: 0.5,
                description: '下班高峰'
            }
        ],
        reason: '产业新区'
    },
    {
        id: 'CZ10',
        name: '大学城片区',
        region: {
            topLeft: { x: 110, y: 210 },
            bottomRight: { x: 270, y: 290 }
        },
        geoCoordinates: {
            topLeft: { lat: 29.57, lon: 106.37 },
            bottomRight: { lat: 29.54, lon: 106.40 }
        },
        timeSlots: [
            {
                period: '上课高峰',
                start: '07:30',
                end: '08:30',
                level: '缓行',
                speedFactor: 0.6,
                description: '学生上课时段'
            },
            {
                period: '放学高峰',
                start: '11:30',
                end: '12:30',
                level: '缓行',
                speedFactor: 0.6,
                description: '学生放学时段'
            }
        ],
        reason: '高校聚集区'
    }
];

// 重庆限行区域
const chongqingRestrictedZones = [
    {
        id: 'RZ01',
        name: '解放碑步行街',
        region: {
            topLeft: { x: 430, y: 310 },
            bottomRight: { x: 500, y: 360 }
        },
        timeSlots: ['09:00-22:00'],
        vehicleType: '货车禁行',
        exception: '凌晨配送04:00-07:00可通行'
    }
];

// 重庆距离矩阵（单位：公里）- 21x21完整矩阵
const chongqingDistanceMatrix = {
    'DC':  { 'DC': 0,    'A01': 25.0, 'A02': 26.0, 'A03': 24.0, 'A04': 25.5, 'A05': 28.0, 'B01': 28.0, 'B02': 30.0, 'B03': 18.0, 'B04': 40.0, 'B05': 26.0, 'B06': 32.0, 'C01': 12.0, 'C02': 26.0, 'C03': 35.0, 'C04': 8.0,  'D01': 45.0, 'D02': 50.0, 'D03': 15.0, 'D04': 48.0, 'E01': 16.0 },
    'A01': { 'DC': 25.0, 'A01': 0,    'A02': 2.0,  'A03': 2.5,  'A04': 1.5,  'A05': 3.0,  'B01': 5.0,  'B02': 8.0,  'B03': 15.0, 'B04': 30.0, 'B05': 3.0,  'B06': 10.0, 'C01': 14.0, 'C02': 1.0,  'C03': 12.0, 'C04': 18.0, 'D01': 25.0, 'D02': 28.0, 'D03': 20.0, 'D04': 26.0, 'E01': 12.0 },
    'A02': { 'DC': 26.0, 'A01': 2.0,  'A02': 0,    'A03': 3.0,  'A04': 2.5,  'A05': 4.0,  'B01': 4.0,  'B02': 10.0, 'B03': 16.0, 'B04': 32.0, 'B05': 4.0,  'B06': 12.0, 'C01': 15.0, 'C02': 2.0,  'C03': 14.0, 'C04': 19.0, 'D01': 24.0, 'D02': 26.0, 'D03': 21.0, 'D04': 25.0, 'E01': 13.0 },
    'A03': { 'DC': 24.0, 'A01': 2.5,  'A02': 3.0,  'A03': 0,    'A04': 2.0,  'A05': 4.5,  'B01': 6.0,  'B02': 7.0,  'B03': 14.0, 'B04': 28.0, 'B05': 4.0,  'B06': 9.0,  'C01': 13.0, 'C02': 2.5,  'C03': 11.0, 'C04': 17.0, 'D01': 26.0, 'D02': 30.0, 'D03': 19.0, 'D04': 28.0, 'E01': 11.0 },
    'A04': { 'DC': 25.5, 'A01': 1.5,  'A02': 2.5,  'A03': 2.0,  'A04': 0,    'A05': 3.5,  'B01': 5.5,  'B02': 7.5,  'B03': 14.5, 'B04': 29.0, 'B05': 3.5,  'B06': 9.5,  'C01': 13.5, 'C02': 1.5,  'C03': 11.5, 'C04': 17.5, 'D01': 25.5, 'D02': 28.5, 'D03': 19.5, 'D04': 27.0, 'E01': 11.5 },
    'A05': { 'DC': 28.0, 'A01': 3.0,  'A02': 4.0,  'A03': 4.5,  'A04': 3.5,  'A05': 0,    'B01': 6.0,  'B02': 10.0, 'B03': 17.0, 'B04': 32.0, 'B05': 5.0,  'B06': 12.0, 'C01': 16.0, 'C02': 2.0,  'C03': 10.0, 'C04': 20.0, 'D01': 22.0, 'D02': 25.0, 'D03': 22.0, 'D04': 24.0, 'E01': 14.0 },
    'B01': { 'DC': 28.0, 'A01': 5.0,  'A02': 4.0,  'A03': 6.0,  'A04': 5.5,  'A05': 6.0,  'B01': 0,    'B02': 12.0, 'B03': 18.0, 'B04': 28.0, 'B05': 7.0,  'B06': 14.0, 'C01': 18.0, 'C02': 5.0,  'C03': 16.0, 'C04': 22.0, 'D01': 20.0, 'D02': 22.0, 'D03': 23.0, 'D04': 18.0, 'E01': 15.0 },
    'B02': { 'DC': 30.0, 'A01': 8.0,  'A02': 10.0, 'A03': 7.0,  'A04': 7.5,  'A05': 10.0, 'B01': 12.0, 'B02': 0,    'B03': 22.0, 'B04': 38.0, 'B05': 9.0,  'B06': 5.0,  'C01': 18.0, 'C02': 8.0,  'C03': 8.0,  'C04': 22.0, 'D01': 32.0, 'D02': 35.0, 'D03': 25.0, 'D04': 34.0, 'E01': 18.0 },
    'B03': { 'DC': 18.0, 'A01': 15.0, 'A02': 16.0, 'A03': 14.0, 'A04': 14.5, 'A05': 17.0, 'B01': 18.0, 'B02': 22.0, 'B03': 0,    'B04': 25.0, 'B05': 16.0, 'B06': 24.0, 'C01': 10.0, 'C02': 15.0, 'C03': 24.0, 'C04': 12.0, 'D01': 35.0, 'D02': 40.0, 'D03': 8.0,  'D04': 38.0, 'E01': 4.0 },
    'B04': { 'DC': 40.0, 'A01': 30.0, 'A02': 32.0, 'A03': 28.0, 'A04': 29.0, 'A05': 32.0, 'B01': 28.0, 'B02': 38.0, 'B03': 25.0, 'B04': 0,    'B05': 32.0, 'B06': 40.0, 'C01': 32.0, 'C02': 30.0, 'C03': 42.0, 'C04': 35.0, 'D01': 35.0, 'D02': 40.0, 'D03': 28.0, 'D04': 32.0, 'E01': 22.0 },
    'B05': { 'DC': 26.0, 'A01': 3.0,  'A02': 4.0,  'A03': 4.0,  'A04': 3.5,  'A05': 5.0,  'B01': 7.0,  'B02': 9.0,  'B03': 16.0, 'B04': 32.0, 'B05': 0,    'B06': 11.0, 'C01': 14.0, 'C02': 3.0,  'C03': 13.0, 'C04': 18.0, 'D01': 27.0, 'D02': 30.0, 'D03': 20.0, 'D04': 28.0, 'E01': 13.0 },
    'B06': { 'DC': 32.0, 'A01': 10.0, 'A02': 12.0, 'A03': 9.0,  'A04': 9.5,  'A05': 12.0, 'B01': 14.0, 'B02': 5.0,  'B03': 24.0, 'B04': 40.0, 'B05': 11.0, 'B06': 0,    'C01': 20.0, 'C02': 10.0, 'C03': 6.0,  'C04': 24.0, 'D01': 34.0, 'D02': 38.0, 'D03': 28.0, 'D04': 36.0, 'E01': 20.0 },
    'C01': { 'DC': 12.0, 'A01': 14.0, 'A02': 15.0, 'A03': 13.0, 'A04': 13.5, 'A05': 16.0, 'B01': 18.0, 'B02': 18.0, 'B03': 10.0, 'B04': 32.0, 'B05': 14.0, 'B06': 20.0, 'C01': 0,    'C02': 14.0, 'C03': 22.0, 'C04': 6.0,  'D01': 38.0, 'D02': 42.0, 'D03': 10.0, 'D04': 40.0, 'E01': 8.0 },
    'C02': { 'DC': 26.0, 'A01': 1.0,  'A02': 2.0,  'A03': 2.5,  'A04': 1.5,  'A05': 2.0,  'B01': 5.0,  'B02': 8.0,  'B03': 15.0, 'B04': 30.0, 'B05': 3.0,  'B06': 10.0, 'C01': 14.0, 'C02': 0,    'C03': 12.0, 'C04': 18.0, 'D01': 25.0, 'D02': 28.0, 'D03': 20.0, 'D04': 26.0, 'E01': 12.0 },
    'C03': { 'DC': 35.0, 'A01': 12.0, 'A02': 14.0, 'A03': 11.0, 'A04': 11.5, 'A05': 10.0, 'B01': 16.0, 'B02': 8.0,  'B03': 24.0, 'B04': 42.0, 'B05': 13.0, 'B06': 6.0,  'C01': 22.0, 'C02': 12.0, 'C03': 0,    'C04': 26.0, 'D01': 30.0, 'D02': 32.0, 'D03': 28.0, 'D04': 28.0, 'E01': 20.0 },
    'C04': { 'DC': 8.0,  'A01': 18.0, 'A02': 19.0, 'A03': 17.0, 'A04': 17.5, 'A05': 20.0, 'B01': 22.0, 'B02': 22.0, 'B03': 12.0, 'B04': 35.0, 'B05': 18.0, 'B06': 24.0, 'C01': 6.0,  'C02': 18.0, 'C03': 26.0, 'C04': 0,    'D01': 42.0, 'D02': 46.0, 'D03': 12.0, 'D04': 44.0, 'E01': 10.0 },
    'D01': { 'DC': 45.0, 'A01': 25.0, 'A02': 24.0, 'A03': 26.0, 'A04': 25.5, 'A05': 22.0, 'B01': 20.0, 'B02': 32.0, 'B03': 35.0, 'B04': 35.0, 'B05': 27.0, 'B06': 34.0, 'C01': 38.0, 'C02': 25.0, 'C03': 30.0, 'C04': 42.0, 'D01': 0,    'D02': 15.0, 'D03': 38.0, 'D04': 12.0, 'E01': 32.0 },
    'D02': { 'DC': 50.0, 'A01': 28.0, 'A02': 26.0, 'A03': 30.0, 'A04': 28.5, 'A05': 25.0, 'B01': 22.0, 'B02': 35.0, 'B03': 40.0, 'B04': 40.0, 'B05': 30.0, 'B06': 38.0, 'C01': 42.0, 'C02': 28.0, 'C03': 32.0, 'C04': 46.0, 'D01': 15.0, 'D02': 0,    'D03': 42.0, 'D04': 10.0, 'E01': 38.0 },
    'D03': { 'DC': 15.0, 'A01': 20.0, 'A02': 21.0, 'A03': 19.0, 'A04': 19.5, 'A05': 22.0, 'B01': 23.0, 'B02': 25.0, 'B03': 8.0,  'B04': 28.0, 'B05': 20.0, 'B06': 28.0, 'C01': 10.0, 'C02': 20.0, 'C03': 28.0, 'C04': 12.0, 'D01': 38.0, 'D02': 42.0, 'D03': 0,    'D04': 40.0, 'E01': 6.0 },
    'D04': { 'DC': 48.0, 'A01': 26.0, 'A02': 25.0, 'A03': 28.0, 'A04': 27.0, 'A05': 24.0, 'B01': 18.0, 'B02': 34.0, 'B03': 38.0, 'B04': 32.0, 'B05': 28.0, 'B06': 36.0, 'C01': 40.0, 'C02': 26.0, 'C03': 28.0, 'C04': 44.0, 'D01': 12.0, 'D02': 10.0, 'D03': 40.0, 'D04': 0,    'E01': 36.0 },
    'E01': { 'DC': 16.0, 'A01': 12.0, 'A02': 13.0, 'A03': 11.0, 'A04': 11.5, 'A05': 14.0, 'B01': 15.0, 'B02': 18.0, 'B03': 4.0,  'B04': 22.0, 'B05': 13.0, 'B06': 20.0, 'C01': 8.0,  'C02': 12.0, 'C03': 20.0, 'C04': 10.0, 'D01': 32.0, 'D02': 38.0, 'D03': 6.0,  'D04': 36.0, 'E01': 0 }
};

// 重庆车辆配置
const chongqingVehicleConfig = {
    type: '新能源冷藏车',
    capacity: 25,
    maxWeight: 1500,
    normalSpeed: 28,
    availableCount: 10,
    colors: ['#3498db', '#2ecc71', '#9b59b6', '#e67e22', '#1abc9c', '#e74c3c', '#f39c12', '#16a085', '#8e44ad', '#d35400'],
    fuelConsumption: 0,
    electricConsumption: 0.28,
    costPerKm: 0.6,
    workStart: '04:00',
    workEnd: '14:00',
    maxWorkHours: 10
};

// 重庆速度配置（因地形原因速度略低）
const chongqingSpeedConfig = {
    normal: 28,
    slow: 20,
    congested: 12,
    severe: 6
};

// 导出重庆数据
window.ChongqingData = {
    depot: chongqingDepot,
    customers: chongqingCustomers,
    congestionZones: chongqingCongestionZones,
    restrictedZones: chongqingRestrictedZones,
    distanceMatrix: chongqingDistanceMatrix,
    vehicleConfig: chongqingVehicleConfig,
    speedConfig: chongqingSpeedConfig,
    mapConfig: {
        center: [29.56, 106.55],
        zoom: 11,
        name: '重庆市'
    }
};
