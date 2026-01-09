// 深圳市物流路线规划数据
// 场景：海吉星农产品批发市场配送至城区各客户

// 深圳配送中心数据
const shenzhenDepot = {
    id: 'DC',
    name: '海吉星农产品物流中心',
    location: '龙岗区布吉街道',
    coordinates: { x: 481, y: 141 },
    geoCoordinates: { lat: 22.62, lon: 114.12 },
    operatingHours: { start: '03:00', end: '17:00' }
};

// 深圳客户点数据
const shenzhenCustomers = [
    {
        id: 'A01',
        name: '盒马鲜生（福田中心店）',
        type: '新零售超市',
        address: '福田区福华三路',
        region: '福田区',
        coordinates: { x: 384, y: 352 },
        geoCoordinates: { lat: 22.54, lon: 114.06 },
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
        id: 'A02',
        name: '香格里拉大酒店',
        type: '星级酒店',
        address: '罗湖区建设路',
        region: '罗湖区',
        coordinates: { x: 414, y: 273 },
        geoCoordinates: { lat: 22.55, lon: 114.11 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 16,
        unitWeight: 5.0,
        totalWeight: 80.0,
        cargoType: '高端海鲜、有机蔬菜、进口水果',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '走员工通道'
    },
    {
        id: 'A03',
        name: '润园四季（福田店）',
        type: '高端餐厅',
        address: '福田区振兴路',
        region: '福田区',
        coordinates: { x: 371, y: 326 },
        geoCoordinates: { lat: 22.54, lon: 114.05 },
        timeWindow: { start: '07:00', end: '09:00' },
        demand: 12,
        unitWeight: 4.5,
        totalWeight: 54.0,
        cargoType: '海鲜、蔬菜、肉类',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '需验收签字'
    },
    {
        id: 'B01',
        name: '永辉超市（南山店）',
        type: '生鲜超市',
        address: '南山区南海大道',
        region: '南山区',
        coordinates: { x: 261, y: 379 },
        geoCoordinates: { lat: 22.52, lon: 113.93 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 20,
        unitWeight: 3.0,
        totalWeight: 60.0,
        cargoType: '蔬菜、水果、肉类、水产',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: ''
    },
    {
        id: 'B02',
        name: '华润万家（科技园店）',
        type: '大型超市',
        address: '南山区科技园',
        region: '南山区',
        coordinates: { x: 232, y: 325 },
        geoCoordinates: { lat: 22.55, lon: 113.95 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 25,
        unitWeight: 3.2,
        totalWeight: 80.0,
        cargoType: '蔬菜、水果、肉类',
        serviceTime: 20,
        priority: '最紧急',
        specialRequirements: '地下卸货'
    },
    {
        id: 'B03',
        name: '深圳大学食堂',
        type: '高校食堂',
        address: '南山区南海大道',
        region: '南山区',
        coordinates: { x: 230, y: 442 },
        geoCoordinates: { lat: 22.53, lon: 113.93 },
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
        id: 'B04',
        name: '北大深研院食堂',
        type: '高校食堂',
        address: '南山区西丽大学城',
        region: '南山区',
        coordinates: { x: 265, y: 189 },
        geoCoordinates: { lat: 22.59, lon: 113.97 },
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
        id: 'C01',
        name: '朴朴超市（宝安仓）',
        type: '前置仓',
        address: '宝安区新安街道',
        region: '宝安区',
        coordinates: { x: 212, y: 227 },
        geoCoordinates: { lat: 22.56, lon: 113.90 },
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
        name: '海岸城餐饮区',
        type: '商业综合体',
        address: '南山区文心五路',
        region: '南山区',
        coordinates: { x: 202, y: 432 },
        geoCoordinates: { lat: 22.52, lon: 113.93 },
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
        name: '宝安机场员工餐厅',
        type: '企业食堂',
        address: '宝安区机场',
        region: '宝安区',
        coordinates: { x: 120, y: 193 },
        geoCoordinates: { lat: 22.64, lon: 113.82 },
        timeWindow: { start: '04:00', end: '06:00' },
        demand: 42,
        unitWeight: 3.5,
        totalWeight: 147.0,
        cargoType: '蔬菜、肉类、主食原料',
        serviceTime: 25,
        priority: '最紧急',
        specialRequirements: '须最早送达，需安检'
    },
    {
        id: 'D02',
        name: '华为坂田基地食堂',
        type: '企业食堂',
        address: '龙岗区坂田街道',
        region: '龙岗区',
        coordinates: { x: 424, y: 106 },
        geoCoordinates: { lat: 22.65, lon: 114.05 },
        timeWindow: { start: '06:00', end: '07:30' },
        demand: 50,
        unitWeight: 3.8,
        totalWeight: 190.0,
        cargoType: '蔬菜、肉类、豆制品',
        serviceTime: 25,
        priority: '紧急',
        specialRequirements: '需预约入园，多食堂分送'
    },
    {
        id: 'E01',
        name: '东门老街餐饮',
        type: '餐饮集群',
        address: '罗湖区东门',
        region: '罗湖区',
        coordinates: { x: 440, y: 318 },
        geoCoordinates: { lat: 22.55, lon: 114.12 },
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
        name: '深圳喜来登酒店',
        type: '星级酒店',
        address: '福田区益田路',
        region: '福田区',
        coordinates: { x: 401, y: 399 },
        geoCoordinates: { lat: 22.53, lon: 114.08 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 14,
        unitWeight: 5.0,
        totalWeight: 70.0,
        cargoType: '高端海鲜、有机蔬菜、进口水果',
        serviceTime: 18,
        priority: '紧急',
        specialRequirements: '走员工通道'
    },
    {
        id: 'A05',
        name: '八卦岭美食城',
        type: '餐饮集群',
        address: '福田区八卦三路',
        region: '福田区',
        coordinates: { x: 377, y: 243 },
        geoCoordinates: { lat: 22.56, lon: 114.05 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 18,
        unitWeight: 3.0,
        totalWeight: 54.0,
        cargoType: '快餐原料、蔬菜、肉类',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '多店分送'
    },
    {
        id: 'B05',
        name: '腾讯总部食堂',
        type: '企业食堂',
        address: '南山区科苑路',
        region: '南山区',
        coordinates: { x: 194, y: 346 },
        geoCoordinates: { lat: 22.54, lon: 113.93 },
        timeWindow: { start: '06:00', end: '07:30' },
        demand: 45,
        unitWeight: 3.8,
        totalWeight: 171.0,
        cargoType: '蔬菜、肉类、豆制品、主食',
        serviceTime: 25,
        priority: '最紧急',
        specialRequirements: '需预约入园，多食堂分送'
    },
    {
        id: 'B06',
        name: '哈工大深圳食堂',
        type: '高校食堂',
        address: '南山区西丽大学城',
        region: '南山区',
        coordinates: { x: 291, y: 158 },
        geoCoordinates: { lat: 22.59, lon: 113.98 },
        timeWindow: { start: '05:00', end: '06:30' },
        demand: 26,
        unitWeight: 4.0,
        totalWeight: 104.0,
        cargoType: '蔬菜、肉类、豆制品、米面',
        serviceTime: 20,
        priority: '最紧急',
        specialRequirements: '须最早送达'
    },
    {
        id: 'C03',
        name: '前海壹方城餐饮',
        type: '商业综合体',
        address: '宝安区前海',
        region: '宝安区',
        coordinates: { x: 164, y: 318 },
        geoCoordinates: { lat: 22.53, lon: 113.88 },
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
        name: '美团买菜（龙华仓）',
        type: '前置仓',
        address: '龙华区民治',
        region: '龙华区',
        coordinates: { x: 392, y: 70 },
        geoCoordinates: { lat: 22.66, lon: 114.03 },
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
        name: '比亚迪坪山基地食堂',
        type: '企业食堂',
        address: '坪山区比亚迪路',
        region: '坪山区',
        coordinates: { x: 576, y: 220 },
        geoCoordinates: { lat: 22.68, lon: 114.35 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 40,
        unitWeight: 3.8,
        totalWeight: 152.0,
        cargoType: '蔬菜、肉类、豆制品、主食',
        serviceTime: 25,
        priority: '紧急',
        specialRequirements: '需入厂证'
    },
    {
        id: 'D04',
        name: '大鹏半岛度假酒店群',
        type: '度假酒店',
        address: '大鹏新区',
        region: '大鹏新区',
        coordinates: { x: 660, y: 427 },
        geoCoordinates: { lat: 22.56, lon: 114.48 },
        timeWindow: { start: '06:00', end: '09:00' },
        demand: 25,
        unitWeight: 4.5,
        totalWeight: 112.5,
        cargoType: '海鲜、蔬菜、水果、高端食材',
        serviceTime: 20,
        priority: '一般',
        specialRequirements: '需提前预约'
    }
];

// 深圳拥堵区域
const shenzhenCongestionZones = [
    {
        id: 'CZ01',
        name: '福田CBD',
        region: {
            topLeft: { x: 300, y: 240 },
            bottomRight: { x: 460, y: 320 }
        },
        geoCoordinates: {
            topLeft: { lat: 22.55, lon: 114.04 },
            bottomRight: { lat: 22.52, lon: 114.09 }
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
        name: '科技园片区',
        region: {
            topLeft: { x: 130, y: 240 },
            bottomRight: { x: 290, y: 320 }
        },
        geoCoordinates: {
            topLeft: { lat: 22.56, lon: 113.93 },
            bottomRight: { lat: 22.53, lon: 113.97 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '08:00',
                end: '10:00',
                level: '拥堵',
                speedFactor: 0.5,
                description: '科技园上班高峰'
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
        name: '深南大道',
        region: {
            topLeft: { x: 220, y: 240 },
            bottomRight: { x: 380, y: 320 }
        },
        geoCoordinates: {
            topLeft: { lat: 22.55, lon: 113.95 },
            bottomRight: { lat: 22.53, lon: 114.10 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:00',
                end: '09:00',
                level: '缓行',
                speedFactor: 0.6,
                description: '主干道，车速15-25km/h'
            }
        ],
        reason: '城市主干道'
    },
    {
        id: 'CZ04',
        name: '罗湖商圈',
        region: {
            topLeft: { x: 360, y: 200 },
            bottomRight: { x: 520, y: 280 }
        },
        geoCoordinates: {
            topLeft: { lat: 22.56, lon: 114.10 },
            bottomRight: { lat: 22.54, lon: 114.13 }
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
        reason: '传统商业区'
    },
    {
        id: 'CZ05',
        name: '北环大道',
        region: {
            topLeft: { x: 260, y: 140 },
            bottomRight: { x: 420, y: 220 }
        },
        geoCoordinates: {
            topLeft: { lat: 22.59, lon: 113.96 },
            bottomRight: { lat: 22.57, lon: 114.08 }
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
        name: '后海总部基地',
        region: { topLeft: { x: 90, y: 290 }, bottomRight: { x: 250, y: 370 } },
        geoCoordinates: {
            topLeft: { lat: 22.53, lon: 113.91 },
            bottomRight: { lat: 22.51, lon: 113.95 }
        },
        timeSlots: [
            { period: '早高峰', start: '08:00', end: '10:00', level: '拥堵', speedFactor: 0.5, description: '总部聚集区上班高峰' },
            { period: '晚高峰', start: '17:30', end: '20:00', level: '严重拥堵', speedFactor: 0.25, description: '下班高峰' }
        ],
        reason: '总部基地'
    },
    {
        id: 'CZ07',
        name: '华强北商圈',
        region: { topLeft: { x: 290, y: 190 }, bottomRight: { x: 450, y: 270 } },
        geoCoordinates: {
            topLeft: { lat: 22.56, lon: 114.08 },
            bottomRight: { lat: 22.54, lon: 114.10 }
        },
        timeSlots: [
            { period: '全天', start: '10:00', end: '21:00', level: '缓行', speedFactor: 0.6, description: '电子市场常态拥堵' },
            { period: '周末', start: '14:00', end: '20:00', level: '拥堵', speedFactor: 0.5, description: '周末客流高峰' }
        ],
        reason: '电子商业区'
    },
    {
        id: 'CZ08',
        name: '坂田科技园',
        region: { topLeft: { x: 370, y: 90 }, bottomRight: { x: 530, y: 170 } },
        geoCoordinates: {
            topLeft: { lat: 22.67, lon: 114.03 },
            bottomRight: { lat: 22.64, lon: 114.07 }
        },
        timeSlots: [
            { period: '早高峰', start: '08:00', end: '10:00', level: '拥堵', speedFactor: 0.5, description: '华为等企业上班高峰' },
            { period: '晚高峰', start: '18:00', end: '21:00', level: '严重拥堵', speedFactor: 0.25, description: '下班高峰+加班返程' }
        ],
        reason: '科技园区'
    },
    {
        id: 'CZ09',
        name: '龙华中心区',
        region: { topLeft: { x: 310, y: 70 }, bottomRight: { x: 470, y: 150 } },
        geoCoordinates: {
            topLeft: { lat: 22.68, lon: 114.01 },
            bottomRight: { lat: 22.65, lon: 114.05 }
        },
        timeSlots: [
            { period: '早高峰', start: '07:00', end: '09:00', level: '拥堵', speedFactor: 0.5, description: '新城区上班高峰' },
            { period: '晚高峰', start: '17:00', end: '19:30', level: '拥堵', speedFactor: 0.5, description: '下班高峰' }
        ],
        reason: '新兴商务区'
    },
    {
        id: 'CZ10',
        name: '深圳北站枢纽',
        region: { topLeft: { x: 270, y: 110 }, bottomRight: { x: 430, y: 190 } },
        geoCoordinates: {
            topLeft: { lat: 22.62, lon: 114.02 },
            bottomRight: { lat: 22.60, lon: 114.06 }
        },
        timeSlots: [
            { period: '早高峰', start: '06:30', end: '09:00', level: '拥堵', speedFactor: 0.5, description: '高铁客流' },
            { period: '晚高峰', start: '17:00', end: '20:00', level: '严重拥堵', speedFactor: 0.25, description: '返程高峰' }
        ],
        reason: '高铁枢纽'
    }
];

// 深圳限行区域
const shenzhenRestrictedZones = [
    {
        id: 'RZ01',
        name: '东门步行街区',
        region: {
            topLeft: { x: 400, y: 260 },
            bottomRight: { x: 470, y: 310 }
        },
        timeSlots: ['09:00-22:00'],
        vehicleType: '货车禁行',
        exception: '凌晨配送04:00-07:00可通行'
    }
];

// 深圳距离矩阵（单位：公里）- 21x21完整矩阵
const shenzhenDistanceMatrix = {
    'DC': { 'DC': 0.0, 'A01': 15.0, 'A02': 10.0, 'A03': 16.0, 'A04': 17.0, 'A05': 12.0, 'B01': 25.0, 'B02': 22.0, 'B03': 28.0, 'B04': 18.0, 'B05': 24.0, 'B06': 16.0, 'C01': 28.0, 'C02': 30.0, 'C03': 32.0, 'C04': 8.0, 'D01': 40.0, 'D02': 8.0, 'D03': 25.0, 'D04': 45.0, 'E01': 12.0 },
    'A01': { 'DC': 15.0, 'A01': 0.0, 'A02': 6.0, 'A03': 3.0, 'A04': 4.0, 'A05': 6.0, 'B01': 12.0, 'B02': 10.0, 'B03': 14.0, 'B04': 15.0, 'B05': 12.0, 'B06': 16.0, 'C01': 18.0, 'C02': 16.0, 'C03': 20.0, 'C04': 18.0, 'D01': 30.0, 'D02': 20.0, 'D03': 35.0, 'D04': 50.0, 'E01': 5.0 },
    'A02': { 'DC': 10.0, 'A01': 6.0, 'A02': 0.0, 'A03': 8.0, 'A04': 8.0, 'A05': 4.0, 'B01': 18.0, 'B02': 15.0, 'B03': 20.0, 'B04': 12.0, 'B05': 18.0, 'B06': 14.0, 'C01': 22.0, 'C02': 24.0, 'C03': 26.0, 'C04': 14.0, 'D01': 35.0, 'D02': 15.0, 'D03': 30.0, 'D04': 45.0, 'E01': 3.0 },
    'A03': { 'DC': 16.0, 'A01': 3.0, 'A02': 8.0, 'A03': 0.0, 'A04': 5.0, 'A05': 7.0, 'B01': 10.0, 'B02': 8.0, 'B03': 12.0, 'B04': 16.0, 'B05': 10.0, 'B06': 17.0, 'C01': 16.0, 'C02': 14.0, 'C03': 18.0, 'C04': 19.0, 'D01': 28.0, 'D02': 22.0, 'D03': 36.0, 'D04': 52.0, 'E01': 7.0 },
    'A04': { 'DC': 17.0, 'A01': 4.0, 'A02': 8.0, 'A03': 5.0, 'A04': 0.0, 'A05': 8.0, 'B01': 14.0, 'B02': 12.0, 'B03': 16.0, 'B04': 18.0, 'B05': 14.0, 'B06': 19.0, 'C01': 20.0, 'C02': 18.0, 'C03': 22.0, 'C04': 20.0, 'D01': 32.0, 'D02': 22.0, 'D03': 38.0, 'D04': 54.0, 'E01': 6.0 },
    'A05': { 'DC': 12.0, 'A01': 6.0, 'A02': 4.0, 'A03': 7.0, 'A04': 8.0, 'A05': 0.0, 'B01': 16.0, 'B02': 14.0, 'B03': 18.0, 'B04': 10.0, 'B05': 16.0, 'B06': 12.0, 'C01': 20.0, 'C02': 22.0, 'C03': 24.0, 'C04': 12.0, 'D01': 33.0, 'D02': 18.0, 'D03': 32.0, 'D04': 48.0, 'E01': 4.0 },
    'B01': { 'DC': 25.0, 'A01': 12.0, 'A02': 18.0, 'A03': 10.0, 'A04': 14.0, 'A05': 16.0, 'B01': 0.0, 'B02': 5.0, 'B03': 4.0, 'B04': 18.0, 'B05': 6.0, 'B06': 20.0, 'C01': 10.0, 'C02': 6.0, 'C03': 12.0, 'C04': 28.0, 'D01': 20.0, 'D02': 30.0, 'D03': 45.0, 'D04': 60.0, 'E01': 16.0 },
    'B02': { 'DC': 22.0, 'A01': 10.0, 'A02': 15.0, 'A03': 8.0, 'A04': 12.0, 'A05': 14.0, 'B01': 5.0, 'B02': 0.0, 'B03': 8.0, 'B04': 14.0, 'B05': 4.0, 'B06': 16.0, 'C01': 12.0, 'C02': 10.0, 'C03': 14.0, 'C04': 24.0, 'D01': 22.0, 'D02': 28.0, 'D03': 42.0, 'D04': 58.0, 'E01': 14.0 },
    'B03': { 'DC': 28.0, 'A01': 14.0, 'A02': 20.0, 'A03': 12.0, 'A04': 16.0, 'A05': 18.0, 'B01': 4.0, 'B02': 8.0, 'B03': 0.0, 'B04': 20.0, 'B05': 6.0, 'B06': 22.0, 'C01': 12.0, 'C02': 3.0, 'C03': 10.0, 'C04': 30.0, 'D01': 18.0, 'D02': 32.0, 'D03': 48.0, 'D04': 62.0, 'E01': 18.0 },
    'B04': { 'DC': 18.0, 'A01': 15.0, 'A02': 12.0, 'A03': 16.0, 'A04': 18.0, 'A05': 10.0, 'B01': 18.0, 'B02': 14.0, 'B03': 20.0, 'B04': 0.0, 'B05': 16.0, 'B06': 4.0, 'C01': 20.0, 'C02': 22.0, 'C03': 24.0, 'C04': 12.0, 'D01': 28.0, 'D02': 22.0, 'D03': 35.0, 'D04': 52.0, 'E01': 14.0 },
    'B05': { 'DC': 24.0, 'A01': 12.0, 'A02': 18.0, 'A03': 10.0, 'A04': 14.0, 'A05': 16.0, 'B01': 6.0, 'B02': 4.0, 'B03': 6.0, 'B04': 16.0, 'B05': 0.0, 'B06': 18.0, 'C01': 10.0, 'C02': 8.0, 'C03': 12.0, 'C04': 26.0, 'D01': 20.0, 'D02': 30.0, 'D03': 44.0, 'D04': 60.0, 'E01': 16.0 },
    'B06': { 'DC': 16.0, 'A01': 16.0, 'A02': 14.0, 'A03': 17.0, 'A04': 19.0, 'A05': 12.0, 'B01': 20.0, 'B02': 16.0, 'B03': 22.0, 'B04': 4.0, 'B05': 18.0, 'B06': 0.0, 'C01': 22.0, 'C02': 24.0, 'C03': 26.0, 'C04': 10.0, 'D01': 30.0, 'D02': 20.0, 'D03': 33.0, 'D04': 50.0, 'E01': 16.0 },
    'C01': { 'DC': 28.0, 'A01': 18.0, 'A02': 22.0, 'A03': 16.0, 'A04': 20.0, 'A05': 20.0, 'B01': 10.0, 'B02': 12.0, 'B03': 12.0, 'B04': 20.0, 'B05': 10.0, 'B06': 22.0, 'C01': 0.0, 'C02': 14.0, 'C03': 8.0, 'C04': 30.0, 'D01': 15.0, 'D02': 35.0, 'D03': 50.0, 'D04': 65.0, 'E01': 22.0 },
    'C02': { 'DC': 30.0, 'A01': 16.0, 'A02': 24.0, 'A03': 14.0, 'A04': 18.0, 'A05': 22.0, 'B01': 6.0, 'B02': 10.0, 'B03': 3.0, 'B04': 22.0, 'B05': 8.0, 'B06': 24.0, 'C01': 14.0, 'C02': 0.0, 'C03': 12.0, 'C04': 32.0, 'D01': 20.0, 'D02': 34.0, 'D03': 50.0, 'D04': 64.0, 'E01': 20.0 },
    'C03': { 'DC': 32.0, 'A01': 20.0, 'A02': 26.0, 'A03': 18.0, 'A04': 22.0, 'A05': 24.0, 'B01': 12.0, 'B02': 14.0, 'B03': 10.0, 'B04': 24.0, 'B05': 12.0, 'B06': 26.0, 'C01': 8.0, 'C02': 12.0, 'C03': 0.0, 'C04': 34.0, 'D01': 12.0, 'D02': 38.0, 'D03': 54.0, 'D04': 68.0, 'E01': 24.0 },
    'C04': { 'DC': 8.0, 'A01': 18.0, 'A02': 14.0, 'A03': 19.0, 'A04': 20.0, 'A05': 12.0, 'B01': 28.0, 'B02': 24.0, 'B03': 30.0, 'B04': 12.0, 'B05': 26.0, 'B06': 10.0, 'C01': 30.0, 'C02': 32.0, 'C03': 34.0, 'C04': 0.0, 'D01': 42.0, 'D02': 12.0, 'D03': 22.0, 'D04': 48.0, 'E01': 16.0 },
    'D01': { 'DC': 40.0, 'A01': 30.0, 'A02': 35.0, 'A03': 28.0, 'A04': 32.0, 'A05': 33.0, 'B01': 20.0, 'B02': 22.0, 'B03': 18.0, 'B04': 28.0, 'B05': 20.0, 'B06': 30.0, 'C01': 15.0, 'C02': 20.0, 'C03': 12.0, 'C04': 42.0, 'D01': 0.0, 'D02': 45.0, 'D03': 60.0, 'D04': 75.0, 'E01': 35.0 },
    'D02': { 'DC': 8.0, 'A01': 20.0, 'A02': 15.0, 'A03': 22.0, 'A04': 22.0, 'A05': 18.0, 'B01': 30.0, 'B02': 28.0, 'B03': 32.0, 'B04': 22.0, 'B05': 30.0, 'B06': 20.0, 'C01': 35.0, 'C02': 34.0, 'C03': 38.0, 'C04': 12.0, 'D01': 45.0, 'D02': 0.0, 'D03': 20.0, 'D04': 40.0, 'E01': 18.0 },
    'D03': { 'DC': 25.0, 'A01': 35.0, 'A02': 30.0, 'A03': 36.0, 'A04': 38.0, 'A05': 32.0, 'B01': 45.0, 'B02': 42.0, 'B03': 48.0, 'B04': 35.0, 'B05': 44.0, 'B06': 33.0, 'C01': 50.0, 'C02': 50.0, 'C03': 54.0, 'C04': 22.0, 'D01': 60.0, 'D02': 20.0, 'D03': 0.0, 'D04': 35.0, 'E01': 32.0 },
    'D04': { 'DC': 45.0, 'A01': 50.0, 'A02': 45.0, 'A03': 52.0, 'A04': 54.0, 'A05': 48.0, 'B01': 60.0, 'B02': 58.0, 'B03': 62.0, 'B04': 52.0, 'B05': 60.0, 'B06': 50.0, 'C01': 65.0, 'C02': 64.0, 'C03': 68.0, 'C04': 48.0, 'D01': 75.0, 'D02': 40.0, 'D03': 35.0, 'D04': 0.0, 'E01': 48.0 },
    'E01': { 'DC': 12.0, 'A01': 5.0, 'A02': 3.0, 'A03': 7.0, 'A04': 6.0, 'A05': 4.0, 'B01': 16.0, 'B02': 14.0, 'B03': 18.0, 'B04': 14.0, 'B05': 16.0, 'B06': 16.0, 'C01': 22.0, 'C02': 20.0, 'C03': 24.0, 'C04': 16.0, 'D01': 35.0, 'D02': 18.0, 'D03': 32.0, 'D04': 48.0, 'E01': 0.0 }
};

// 深圳车辆配置
const shenzhenVehicleConfig = {
    type: '新能源冷藏车',
    capacity: 25,
    maxWeight: 1500,
    normalSpeed: 35,
    availableCount: 10,
    colors: ['#3498db', '#2ecc71', '#9b59b6', '#e67e22', '#1abc9c', '#e74c3c', '#f39c12', '#16a085', '#8e44ad', '#d35400'],
    fuelConsumption: 0,
    electricConsumption: 0.25,
    costPerKm: 0.6,
    workStart: '03:00',
    workEnd: '13:00',
    maxWorkHours: 10
};

// 深圳速度配置
const shenzhenSpeedConfig = {
    normal: 35,
    slow: 25,
    congested: 15,
    severe: 8
};

// 导出深圳数据
window.ShenzhenData = {
    depot: shenzhenDepot,
    customers: shenzhenCustomers,
    congestionZones: shenzhenCongestionZones,
    restrictedZones: shenzhenRestrictedZones,
    distanceMatrix: shenzhenDistanceMatrix,
    vehicleConfig: shenzhenVehicleConfig,
    speedConfig: shenzhenSpeedConfig,
    mapConfig: {
        center: [22.54, 114.06],
        zoom: 11,
        name: '深圳市'
    }
};
