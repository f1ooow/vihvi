// 上海市物流路线规划数据
// 场景：江杨农产品批发市场配送至城区各客户

// 上海配送中心数据
const shanghaiDepot = {
    id: 'DC',
    name: '江杨农产品物流中心',
    location: '宝山区江杨北路',
    coordinates: { x: 328, y: 70 },
    geoCoordinates: { lat: 31.40, lon: 121.45 },
    operatingHours: { start: '04:00', end: '18:00' }
};

// 上海客户点数据
const shanghaiCustomers = [
    {
        id: 'A01',
        name: '盒马鲜生（南京西路店）',
        type: '新零售超市',
        address: '静安区南京西路1618号',
        region: '静安区',
        coordinates: { x: 287, y: 261 },
        geoCoordinates: { lat: 31.23, lon: 121.44 },
        timeWindow: { start: '05:30', end: '07:00' },
        demand: 20,
        unitWeight: 2.8,
        totalWeight: 56.0,
        cargoType: '蔬菜、水果、海鲜、肉类',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '须最早送达，有冷链交接要求'
    },
    {
        id: 'A02',
        name: '和平饭店',
        type: '星级酒店',
        address: '黄浦区南京东路20号',
        region: '黄浦区',
        coordinates: { x: 403, y: 302 },
        geoCoordinates: { lat: 31.24, lon: 121.49 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 15,
        unitWeight: 5.0,
        totalWeight: 75.0,
        cargoType: '高端海鲜、有机蔬菜、进口水果',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '走员工通道，需验收签字'
    },
    {
        id: 'A03',
        name: '老城隍庙餐饮',
        type: '传统餐饮',
        address: '黄浦区豫园路',
        region: '黄浦区',
        coordinates: { x: 386, y: 340 },
        geoCoordinates: { lat: 31.23, lon: 121.49 },
        timeWindow: { start: '07:00', end: '09:00' },
        demand: 12,
        unitWeight: 4.0,
        totalWeight: 48.0,
        cargoType: '蔬菜、肉类、豆制品',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '多店分送'
    },
    {
        id: 'B01',
        name: '大润发（浦东店）',
        type: '大型超市',
        address: '浦东新区张杨路501号',
        region: '浦东新区',
        coordinates: { x: 538, y: 328 },
        geoCoordinates: { lat: 31.23, lon: 121.52 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 25,
        unitWeight: 3.0,
        totalWeight: 75.0,
        cargoType: '蔬菜、水果、肉类、水产',
        serviceTime: 20,
        priority: '紧急',
        specialRequirements: '地下卸货口'
    },
    {
        id: 'B02',
        name: '永辉超市（陆家嘴店）',
        type: '生鲜超市',
        address: '浦东新区陆家嘴环路',
        region: '浦东新区',
        coordinates: { x: 485, y: 279 },
        geoCoordinates: { lat: 31.24, lon: 121.50 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 18,
        unitWeight: 3.2,
        totalWeight: 57.6,
        cargoType: '蔬菜、水果、肉类',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: ''
    },
    {
        id: 'B03',
        name: '复旦大学食堂',
        type: '高校食堂',
        address: '杨浦区邯郸路220号',
        region: '杨浦区',
        coordinates: { x: 451, y: 142 },
        geoCoordinates: { lat: 31.30, lon: 121.50 },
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
        name: '交通大学食堂',
        type: '高校食堂',
        address: '闵行区东川路800号',
        region: '闵行区',
        coordinates: { x: 219, y: 441 },
        geoCoordinates: { lat: 31.02, lon: 121.43 },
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
        name: '叮咚买菜（徐汇仓）',
        type: '前置仓',
        address: '徐汇区宜山路',
        region: '徐汇区',
        coordinates: { x: 269, y: 354 },
        geoCoordinates: { lat: 31.18, lon: 121.43 },
        timeWindow: { start: '04:30', end: '06:00' },
        demand: 40,
        unitWeight: 2.5,
        totalWeight: 100.0,
        cargoType: '蔬菜、水果、肉类、水产',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '须最早送达'
    },
    {
        id: 'C02',
        name: '绿地缤纷城餐饮区',
        type: '商业综合体',
        address: '长宁区长宁路1018号',
        region: '长宁区',
        coordinates: { x: 189, y: 242 },
        geoCoordinates: { lat: 31.22, lon: 121.40 },
        timeWindow: { start: '08:00', end: '10:00' },
        demand: 15,
        unitWeight: 3.5,
        totalWeight: 52.5,
        cargoType: '蔬菜、肉类、调料',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多店分送'
    },
    {
        id: 'D01',
        name: '浦东机场员工餐厅',
        type: '企业食堂',
        address: '浦东新区迎宾大道',
        region: '浦东新区',
        coordinates: { x: 660, y: 377 },
        geoCoordinates: { lat: 31.15, lon: 121.80 },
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
        name: '张江科技园食堂',
        type: '企业食堂',
        address: '浦东新区张江高科技园区',
        region: '浦东新区',
        coordinates: { x: 580, y: 384 },
        geoCoordinates: { lat: 31.20, lon: 121.60 },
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
        name: '新天地餐饮区',
        type: '餐饮集群',
        address: '黄浦区太仓路',
        region: '黄浦区',
        coordinates: { x: 371, y: 309 },
        geoCoordinates: { lat: 31.22, lon: 121.47 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 18,
        unitWeight: 3.0,
        totalWeight: 54.0,
        cargoType: '蔬菜、肉类、进口食材',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多点分送'
    },
    // === 新增客户 A04-A05, B05-B06, C03-C04, D03-D04 ===
    {
        id: 'A04',
        name: '上海外滩华尔道夫酒店',
        type: '奢华酒店',
        address: '黄浦区中山东一路2号',
        region: '黄浦区',
        coordinates: { x: 435, y: 281 },
        geoCoordinates: { lat: 31.24, lon: 121.49 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 16,
        unitWeight: 5.5,
        totalWeight: 88.0,
        cargoType: '高端海鲜、和牛、有机蔬菜、进口水果',
        serviceTime: 18,
        priority: '紧急',
        specialRequirements: '专用通道，冷链验收'
    },
    {
        id: 'A05',
        name: '南京路步行街商户集配',
        type: '商业餐饮',
        address: '黄浦区南京东路',
        region: '黄浦区',
        coordinates: { x: 366, y: 276 },
        geoCoordinates: { lat: 31.24, lon: 121.48 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 22,
        unitWeight: 3.0,
        totalWeight: 66.0,
        cargoType: '快餐原料、饮品、糕点',
        serviceTime: 20,
        priority: '紧急',
        specialRequirements: '多店分送，限早间配送'
    },
    {
        id: 'B05',
        name: '世纪联华（金桥店）',
        type: '大型超市',
        address: '浦东新区金桥路',
        region: '浦东新区',
        coordinates: { x: 557, y: 272 },
        geoCoordinates: { lat: 31.25, lon: 121.58 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 24,
        unitWeight: 3.0,
        totalWeight: 72.0,
        cargoType: '蔬菜、水果、肉类、乳制品',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '冷链验收'
    },
    {
        id: 'B06',
        name: '同济大学食堂',
        type: '高校食堂',
        address: '杨浦区四平路1239号',
        region: '杨浦区',
        coordinates: { x: 430, y: 140 },
        geoCoordinates: { lat: 31.29, lon: 121.50 },
        timeWindow: { start: '05:00', end: '06:30' },
        demand: 30,
        unitWeight: 4.0,
        totalWeight: 120.0,
        cargoType: '蔬菜、肉类、豆制品、米面',
        serviceTime: 20,
        priority: '最紧急',
        specialRequirements: '须最早送达'
    },
    {
        id: 'C03',
        name: '虹桥商务区餐饮中心',
        type: '商务餐饮',
        address: '闵行区申长路',
        region: '闵行区',
        coordinates: { x: 157, y: 325 },
        geoCoordinates: { lat: 31.20, lon: 121.35 },
        timeWindow: { start: '07:00', end: '09:00' },
        demand: 18,
        unitWeight: 3.2,
        totalWeight: 57.6,
        cargoType: '商务简餐、沙拉、咖啡原料',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '需预约卸货'
    },
    {
        id: 'C04',
        name: '美团买菜（普陀仓）',
        type: '前置仓',
        address: '普陀区真北路',
        region: '普陀区',
        coordinates: { x: 199, y: 184 },
        geoCoordinates: { lat: 31.26, lon: 121.40 },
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
        name: '特斯拉上海工厂食堂',
        type: '企业食堂',
        address: '浦东新区临港新片区',
        region: '浦东新区',
        coordinates: { x: 632, y: 443 },
        geoCoordinates: { lat: 30.92, lon: 121.75 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 38,
        unitWeight: 3.8,
        totalWeight: 144.4,
        cargoType: '蔬菜、肉类、豆制品、主食',
        serviceTime: 25,
        priority: '紧急',
        specialRequirements: '需入厂证'
    },
    {
        id: 'D04',
        name: '虹桥机场餐饮供应',
        type: '机场餐饮',
        address: '闵行区虹桥机场T2',
        region: '闵行区',
        coordinates: { x: 127, y: 273 },
        geoCoordinates: { lat: 31.20, lon: 121.34 },
        timeWindow: { start: '04:30', end: '06:30' },
        demand: 35,
        unitWeight: 3.5,
        totalWeight: 122.5,
        cargoType: '航空餐原料、蔬菜、肉类',
        serviceTime: 25,
        priority: '最紧急',
        specialRequirements: '须安检，最早送达'
    }
];

// 上海拥堵区域
const shanghaiCongestionZones = [
    {
        id: 'CZ01',
        name: '陆家嘴金融区',
        region: {
            topLeft: { x: 460, y: 260 },
            bottomRight: { x: 620, y: 340 }
        },
        geoCoordinates: {
            topLeft: { lat: 31.25, lon: 121.49 },
            bottomRight: { lat: 31.23, lon: 121.52 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:30',
                end: '09:30',
                level: '严重拥堵',
                speedFactor: 0.25,
                description: '金融区核心，车速<10km/h'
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
        reason: '金融商务区'
    },
    {
        id: 'CZ02',
        name: '人民广场商圈',
        region: {
            topLeft: { x: 340, y: 270 },
            bottomRight: { x: 500, y: 350 }
        },
        geoCoordinates: {
            topLeft: { lat: 31.24, lon: 121.46 },
            bottomRight: { lat: 31.22, lon: 121.48 }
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
                start: '17:00',
                end: '19:00',
                level: '严重拥堵',
                speedFactor: 0.25,
                description: '车速<10km/h'
            }
        ],
        reason: '商业中心'
    },
    {
        id: 'CZ03',
        name: '徐家汇商圈',
        region: {
            topLeft: { x: 260, y: 330 },
            bottomRight: { x: 420, y: 410 }
        },
        geoCoordinates: {
            topLeft: { lat: 31.20, lon: 121.43 },
            bottomRight: { lat: 31.18, lon: 121.46 }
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
        reason: '商业综合体'
    },
    {
        id: 'CZ04',
        name: '中环路(杨浦段)',
        region: {
            topLeft: { x: 440, y: 100 },
            bottomRight: { x: 600, y: 180 }
        },
        geoCoordinates: {
            topLeft: { lat: 31.32, lon: 121.50 },
            bottomRight: { lat: 31.29, lon: 121.53 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:00',
                end: '09:00',
                level: '拥堵',
                speedFactor: 0.5,
                description: '高校区上班高峰'
            }
        ],
        reason: '高校密集区'
    },
    {
        id: 'CZ05',
        name: '延安高架',
        region: {
            topLeft: { x: 290, y: 240 },
            bottomRight: { x: 450, y: 320 }
        },
        geoCoordinates: {
            topLeft: { lat: 31.24, lon: 121.40 },
            bottomRight: { lat: 31.22, lon: 121.50 }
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
        name: '南京路商圈',
        region: { topLeft: { x: 380, y: 250 }, bottomRight: { x: 540, y: 330 } },
        geoCoordinates: { topLeft: { lat: 31.24, lon: 121.47 }, bottomRight: { lat: 31.23, lon: 121.49 } },
        timeSlots: [
            { period: '全天', start: '10:00', end: '22:00', level: '缓行', speedFactor: 0.6, description: '步行街周边常态拥堵' },
            { period: '周末', start: '14:00', end: '20:00', level: '拥堵', speedFactor: 0.5, description: '周末客流高峰' }
        ],
        reason: '核心商圈'
    },
    {
        id: 'CZ07',
        name: '虹桥交通枢纽',
        region: { topLeft: { x: 160, y: 250 }, bottomRight: { x: 320, y: 330 } },
        geoCoordinates: { topLeft: { lat: 31.22, lon: 121.32 }, bottomRight: { lat: 31.19, lon: 121.36 } },
        timeSlots: [
            { period: '早高峰', start: '07:00', end: '09:30', level: '拥堵', speedFactor: 0.5, description: '机场+高铁客流叠加' },
            { period: '晚高峰', start: '17:00', end: '20:00', level: '严重拥堵', speedFactor: 0.25, description: '返程高峰' }
        ],
        reason: '综合交通枢纽'
    },
    {
        id: 'CZ08',
        name: '张江科技园',
        region: { topLeft: { x: 560, y: 370 }, bottomRight: { x: 720, y: 450 } },
        geoCoordinates: { topLeft: { lat: 31.22, lon: 121.58 }, bottomRight: { lat: 31.19, lon: 121.62 } },
        timeSlots: [
            { period: '早高峰', start: '08:00', end: '10:00', level: '拥堵', speedFactor: 0.5, description: '科技园上班高峰' },
            { period: '晚高峰', start: '17:30', end: '19:30', level: '拥堵', speedFactor: 0.5, description: '下班高峰' }
        ],
        reason: '科技园区'
    },
    {
        id: 'CZ09',
        name: '五角场商圈',
        region: { topLeft: { x: 450, y: 110 }, bottomRight: { x: 610, y: 190 } },
        geoCoordinates: { topLeft: { lat: 31.31, lon: 121.51 }, bottomRight: { lat: 31.29, lon: 121.53 } },
        timeSlots: [
            { period: '早高峰', start: '07:30', end: '09:00', level: '拥堵', speedFactor: 0.5, description: '高校+商业区' },
            { period: '晚高峰', start: '17:00', end: '20:00', level: '严重拥堵', speedFactor: 0.25, description: '购物+下班叠加' }
        ],
        reason: '高校商业区'
    },
    {
        id: 'CZ10',
        name: '北外滩滨江',
        region: { topLeft: { x: 430, y: 220 }, bottomRight: { x: 590, y: 300 } },
        geoCoordinates: { topLeft: { lat: 31.26, lon: 121.49 }, bottomRight: { lat: 31.24, lon: 121.51 } },
        timeSlots: [
            { period: '早高峰', start: '07:30', end: '09:30', level: '拥堵', speedFactor: 0.5, description: '新兴商务区' },
            { period: '晚高峰', start: '17:00', end: '19:00', level: '拥堵', speedFactor: 0.5, description: '下班高峰' }
        ],
        reason: '新兴商务区'
    }
];

// 上海限行区域
const shanghaiRestrictedZones = [
    {
        id: 'RZ01',
        name: '南京路步行街区',
        region: {
            topLeft: { x: 350, y: 240 },
            bottomRight: { x: 420, y: 290 }
        },
        timeSlots: ['09:00-22:00'],
        vehicleType: '货车禁行',
        exception: '凌晨配送04:00-07:00可通行'
    }
];

// 上海距离矩阵（单位：公里）- 21x21完整矩阵
const shanghaiDistanceMatrix = {
    'DC': { 'DC': 0.0, 'A01': 18.0, 'A02': 20.0, 'A03': 21.0, 'A04': 20.5, 'A05': 19.5, 'B01': 25.0, 'B02': 22.0, 'B03': 12.0, 'B04': 40.0, 'B05': 24.0, 'B06': 10.0, 'C01': 25.0, 'C02': 20.0, 'C03': 28.0, 'C04': 15.0, 'D01': 55.0, 'D02': 35.0, 'D03': 60.0, 'D04': 30.0, 'E01': 20.0 },
    'A01': { 'DC': 18.0, 'A01': 0.0, 'A02': 3.5, 'A03': 4.0, 'A04': 4.0, 'A05': 2.5, 'B01': 8.0, 'B02': 6.0, 'B03': 10.0, 'B04': 22.0, 'B05': 12.0, 'B06': 8.0, 'C01': 8.0, 'C02': 4.0, 'C03': 12.0, 'C04': 6.0, 'D01': 40.0, 'D02': 20.0, 'D03': 45.0, 'D04': 15.0, 'E01': 3.0 },
    'A02': { 'DC': 20.0, 'A01': 3.5, 'A02': 0.0, 'A03': 2.0, 'A04': 1.0, 'A05': 1.5, 'B01': 5.0, 'B02': 4.0, 'B03': 12.0, 'B04': 24.0, 'B05': 10.0, 'B06': 10.0, 'C01': 10.0, 'C02': 6.0, 'C03': 14.0, 'C04': 8.0, 'D01': 38.0, 'D02': 18.0, 'D03': 43.0, 'D04': 17.0, 'E01': 2.5 },
    'A03': { 'DC': 21.0, 'A01': 4.0, 'A02': 2.0, 'A03': 0.0, 'A04': 2.5, 'A05': 2.0, 'B01': 6.0, 'B02': 5.0, 'B03': 13.0, 'B04': 23.0, 'B05': 11.0, 'B06': 11.0, 'C01': 9.0, 'C02': 7.0, 'C03': 15.0, 'C04': 9.0, 'D01': 40.0, 'D02': 20.0, 'D03': 45.0, 'D04': 18.0, 'E01': 1.5 },
    'A04': { 'DC': 20.5, 'A01': 4.0, 'A02': 1.0, 'A03': 2.5, 'A04': 0.0, 'A05': 1.8, 'B01': 4.5, 'B02': 3.5, 'B03': 12.5, 'B04': 24.5, 'B05': 9.5, 'B06': 10.5, 'C01': 10.5, 'C02': 6.5, 'C03': 14.5, 'C04': 8.5, 'D01': 37.5, 'D02': 17.5, 'D03': 42.5, 'D04': 17.5, 'E01': 2.0 },
    'A05': { 'DC': 19.5, 'A01': 2.5, 'A02': 1.5, 'A03': 2.0, 'A04': 1.8, 'A05': 0.0, 'B01': 5.5, 'B02': 4.5, 'B03': 11.5, 'B04': 23.5, 'B05': 10.5, 'B06': 9.5, 'C01': 9.5, 'C02': 5.5, 'C03': 13.5, 'C04': 7.5, 'D01': 38.5, 'D02': 18.5, 'D03': 43.5, 'D04': 16.5, 'E01': 1.8 },
    'B01': { 'DC': 25.0, 'A01': 8.0, 'A02': 5.0, 'A03': 6.0, 'A04': 4.5, 'A05': 5.5, 'B01': 0.0, 'B02': 3.0, 'B03': 15.0, 'B04': 28.0, 'B05': 6.0, 'B06': 13.0, 'C01': 14.0, 'C02': 12.0, 'C03': 18.0, 'C04': 12.0, 'D01': 35.0, 'D02': 12.0, 'D03': 40.0, 'D04': 20.0, 'E01': 5.0 },
    'B02': { 'DC': 22.0, 'A01': 6.0, 'A02': 4.0, 'A03': 5.0, 'A04': 3.5, 'A05': 4.5, 'B01': 3.0, 'B02': 0.0, 'B03': 14.0, 'B04': 26.0, 'B05': 8.0, 'B06': 12.0, 'C01': 12.0, 'C02': 10.0, 'C03': 16.0, 'C04': 10.0, 'D01': 38.0, 'D02': 15.0, 'D03': 43.0, 'D04': 18.0, 'E01': 4.0 },
    'B03': { 'DC': 12.0, 'A01': 10.0, 'A02': 12.0, 'A03': 13.0, 'A04': 12.5, 'A05': 11.5, 'B01': 15.0, 'B02': 14.0, 'B03': 0.0, 'B04': 35.0, 'B05': 18.0, 'B06': 4.0, 'C01': 18.0, 'C02': 14.0, 'C03': 22.0, 'C04': 10.0, 'D01': 50.0, 'D02': 25.0, 'D03': 55.0, 'D04': 25.0, 'E01': 12.0 },
    'B04': { 'DC': 40.0, 'A01': 22.0, 'A02': 24.0, 'A03': 23.0, 'A04': 24.5, 'A05': 23.5, 'B01': 28.0, 'B02': 26.0, 'B03': 35.0, 'B04': 0.0, 'B05': 30.0, 'B06': 32.0, 'C01': 15.0, 'C02': 18.0, 'C03': 10.0, 'C04': 25.0, 'D01': 55.0, 'D02': 30.0, 'D03': 35.0, 'D04': 12.0, 'E01': 22.0 },
    'B05': { 'DC': 24.0, 'A01': 12.0, 'A02': 10.0, 'A03': 11.0, 'A04': 9.5, 'A05': 10.5, 'B01': 6.0, 'B02': 8.0, 'B03': 18.0, 'B04': 30.0, 'B05': 0.0, 'B06': 16.0, 'C01': 16.0, 'C02': 14.0, 'C03': 20.0, 'C04': 14.0, 'D01': 32.0, 'D02': 10.0, 'D03': 38.0, 'D04': 22.0, 'E01': 10.0 },
    'B06': { 'DC': 10.0, 'A01': 8.0, 'A02': 10.0, 'A03': 11.0, 'A04': 10.5, 'A05': 9.5, 'B01': 13.0, 'B02': 12.0, 'B03': 4.0, 'B04': 32.0, 'B05': 16.0, 'B06': 0.0, 'C01': 16.0, 'C02': 12.0, 'C03': 20.0, 'C04': 8.0, 'D01': 48.0, 'D02': 23.0, 'D03': 53.0, 'D04': 23.0, 'E01': 10.0 },
    'C01': { 'DC': 25.0, 'A01': 8.0, 'A02': 10.0, 'A03': 9.0, 'A04': 10.5, 'A05': 9.5, 'B01': 14.0, 'B02': 12.0, 'B03': 18.0, 'B04': 15.0, 'B05': 16.0, 'B06': 16.0, 'C01': 0.0, 'C02': 8.0, 'C03': 8.0, 'C04': 12.0, 'D01': 45.0, 'D02': 25.0, 'D03': 40.0, 'D04': 10.0, 'E01': 8.0 },
    'C02': { 'DC': 20.0, 'A01': 4.0, 'A02': 6.0, 'A03': 7.0, 'A04': 6.5, 'A05': 5.5, 'B01': 12.0, 'B02': 10.0, 'B03': 14.0, 'B04': 18.0, 'B05': 14.0, 'B06': 12.0, 'C01': 8.0, 'C02': 0.0, 'C03': 10.0, 'C04': 8.0, 'D01': 48.0, 'D02': 28.0, 'D03': 45.0, 'D04': 8.0, 'E01': 6.0 },
    'C03': { 'DC': 28.0, 'A01': 12.0, 'A02': 14.0, 'A03': 15.0, 'A04': 14.5, 'A05': 13.5, 'B01': 18.0, 'B02': 16.0, 'B03': 22.0, 'B04': 10.0, 'B05': 20.0, 'B06': 20.0, 'C01': 8.0, 'C02': 10.0, 'C03': 0.0, 'C04': 16.0, 'D01': 50.0, 'D02': 32.0, 'D03': 45.0, 'D04': 5.0, 'E01': 14.0 },
    'C04': { 'DC': 15.0, 'A01': 6.0, 'A02': 8.0, 'A03': 9.0, 'A04': 8.5, 'A05': 7.5, 'B01': 12.0, 'B02': 10.0, 'B03': 10.0, 'B04': 25.0, 'B05': 14.0, 'B06': 8.0, 'C01': 12.0, 'C02': 8.0, 'C03': 16.0, 'C04': 0.0, 'D01': 45.0, 'D02': 25.0, 'D03': 50.0, 'D04': 18.0, 'E01': 8.0 },
    'D01': { 'DC': 55.0, 'A01': 40.0, 'A02': 38.0, 'A03': 40.0, 'A04': 37.5, 'A05': 38.5, 'B01': 35.0, 'B02': 38.0, 'B03': 50.0, 'B04': 55.0, 'B05': 32.0, 'B06': 48.0, 'C01': 45.0, 'C02': 48.0, 'C03': 50.0, 'C04': 45.0, 'D01': 0.0, 'D02': 25.0, 'D03': 15.0, 'D04': 55.0, 'E01': 38.0 },
    'D02': { 'DC': 35.0, 'A01': 20.0, 'A02': 18.0, 'A03': 20.0, 'A04': 17.5, 'A05': 18.5, 'B01': 12.0, 'B02': 15.0, 'B03': 25.0, 'B04': 30.0, 'B05': 10.0, 'B06': 23.0, 'C01': 25.0, 'C02': 28.0, 'C03': 32.0, 'C04': 25.0, 'D01': 25.0, 'D02': 0.0, 'D03': 30.0, 'D04': 35.0, 'E01': 18.0 },
    'D03': { 'DC': 60.0, 'A01': 45.0, 'A02': 43.0, 'A03': 45.0, 'A04': 42.5, 'A05': 43.5, 'B01': 40.0, 'B02': 43.0, 'B03': 55.0, 'B04': 35.0, 'B05': 38.0, 'B06': 53.0, 'C01': 40.0, 'C02': 45.0, 'C03': 45.0, 'C04': 50.0, 'D01': 15.0, 'D02': 30.0, 'D03': 0.0, 'D04': 50.0, 'E01': 43.0 },
    'D04': { 'DC': 30.0, 'A01': 15.0, 'A02': 17.0, 'A03': 18.0, 'A04': 17.5, 'A05': 16.5, 'B01': 20.0, 'B02': 18.0, 'B03': 25.0, 'B04': 12.0, 'B05': 22.0, 'B06': 23.0, 'C01': 10.0, 'C02': 8.0, 'C03': 5.0, 'C04': 18.0, 'D01': 55.0, 'D02': 35.0, 'D03': 50.0, 'D04': 0.0, 'E01': 16.0 },
    'E01': { 'DC': 20.0, 'A01': 3.0, 'A02': 2.5, 'A03': 1.5, 'A04': 2.0, 'A05': 1.8, 'B01': 5.0, 'B02': 4.0, 'B03': 12.0, 'B04': 22.0, 'B05': 10.0, 'B06': 10.0, 'C01': 8.0, 'C02': 6.0, 'C03': 14.0, 'C04': 8.0, 'D01': 38.0, 'D02': 18.0, 'D03': 43.0, 'D04': 16.0, 'E01': 0.0 }
};

// 上海车辆配置
const shanghaiVehicleConfig = {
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

// 上海速度配置
const shanghaiSpeedConfig = {
    normal: 30,
    slow: 22.5,
    congested: 15,
    severe: 7.5
};

// 导出上海数据
window.ShanghaiData = {
    depot: shanghaiDepot,
    customers: shanghaiCustomers,
    congestionZones: shanghaiCongestionZones,
    restrictedZones: shanghaiRestrictedZones,
    distanceMatrix: shanghaiDistanceMatrix,
    vehicleConfig: shanghaiVehicleConfig,
    speedConfig: shanghaiSpeedConfig,
    mapConfig: {
        center: [31.23, 121.47],
        zoom: 11,
        name: '上海市'
    }
};
