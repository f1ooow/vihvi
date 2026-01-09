// 成都市物流路线规划数据
// 场景：白家农产品批发市场配送至城区各客户

// 成都配送中心数据
const chengduDepot = {
    id: 'DC',
    name: '白家农产品物流中心',
    location: '双流区白家镇',
    coordinates: { x: 454, y: 393 },
    geoCoordinates: { lat: 30.55, lon: 104.05 },
    operatingHours: { start: '04:00', end: '18:00' }
};

// 成都客户点数据
const chengduCustomers = [
    {
        id: 'A01',
        name: '伊藤洋华堂（春熙店）',
        type: '大型超市',
        address: '锦江区春熙路',
        region: '锦江区',
        coordinates: { x: 529, y: 207 },
        geoCoordinates: { lat: 30.66, lon: 104.08 },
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
        address: '锦江区滨江东路',
        region: '锦江区',
        coordinates: { x: 602, y: 218 },
        geoCoordinates: { lat: 30.65, lon: 104.09 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 16,
        unitWeight: 5.0,
        totalWeight: 80.0,
        cargoType: '高端食材、有机蔬菜、川味原料',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '走员工通道'
    },
    {
        id: 'A03',
        name: '龙抄手（春熙店）',
        type: '老字号餐厅',
        address: '锦江区春熙路',
        region: '锦江区',
        coordinates: { x: 465, y: 172 },
        geoCoordinates: { lat: 30.66, lon: 104.07 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 10,
        unitWeight: 3.5,
        totalWeight: 35.0,
        cargoType: '面粉、肉馅、调料',
        serviceTime: 10,
        priority: '紧急',
        specialRequirements: '早餐备料'
    },
    {
        id: 'B01',
        name: '盒马鲜生（天府店）',
        type: '新零售超市',
        address: '武侯区天府大道',
        region: '武侯区',
        coordinates: { x: 475, y: 298 },
        geoCoordinates: { lat: 30.62, lon: 104.06 },
        timeWindow: { start: '05:30', end: '07:00' },
        demand: 25,
        unitWeight: 2.8,
        totalWeight: 70.0,
        cargoType: '蔬菜、水果、海鲜、肉类',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '冷链交接'
    },
    {
        id: 'B02',
        name: '永辉超市（双楠店）',
        type: '生鲜超市',
        address: '武侯区双楠路',
        region: '武侯区',
        coordinates: { x: 321, y: 251 },
        geoCoordinates: { lat: 30.63, lon: 104.02 },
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
        name: '四川大学食堂',
        type: '高校食堂',
        address: '武侯区望江路',
        region: '武侯区',
        coordinates: { x: 625, y: 286 },
        geoCoordinates: { lat: 30.63, lon: 104.10 },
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
        name: '电子科大食堂',
        type: '高校食堂',
        address: '成华区建设北路',
        region: '成华区',
        coordinates: { x: 633, y: 109 },
        geoCoordinates: { lat: 30.68, lon: 104.12 },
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
        name: '朴朴超市（高新仓）',
        type: '前置仓',
        address: '高新区天府三街',
        region: '高新区',
        coordinates: { x: 410, y: 363 },
        geoCoordinates: { lat: 30.58, lon: 104.05 },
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
        name: '宽窄巷子餐饮区',
        type: '餐饮集群',
        address: '青羊区宽窄巷子',
        region: '青羊区',
        coordinates: { x: 381, y: 136 },
        geoCoordinates: { lat: 30.67, lon: 104.04 },
        timeWindow: { start: '08:00', end: '10:00' },
        demand: 18,
        unitWeight: 3.5,
        totalWeight: 63.0,
        cargoType: '蔬菜、肉类、川味原料',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多店分送'
    },
    {
        id: 'D01',
        name: '双流机场员工餐厅',
        type: '企业食堂',
        address: '双流区机场路',
        region: '双流区',
        coordinates: { x: 253, y: 446 },
        geoCoordinates: { lat: 30.57, lon: 103.95 },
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
        name: '天府软件园食堂',
        type: '企业食堂',
        address: '高新区天府大道',
        region: '高新区',
        coordinates: { x: 520, y: 365 },
        geoCoordinates: { lat: 30.56, lon: 104.07 },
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
        name: '太古里餐饮区',
        type: '商业综合体',
        address: '锦江区中纱帽街',
        region: '锦江区',
        coordinates: { x: 557, y: 197 },
        geoCoordinates: { lat: 30.66, lon: 104.08 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 16,
        unitWeight: 3.0,
        totalWeight: 48.0,
        cargoType: '蔬菜、肉类、高端食材',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多点分送'
    },
    // === 新增客户 A04-A05, B05-B06, C03-C04, D03-D04 ===
    {
        id: 'A04',
        name: '成都世纪城洲际酒店',
        type: '星级酒店',
        address: '高新区世纪城路',
        region: '高新区',
        coordinates: { x: 546, y: 359 },
        geoCoordinates: { lat: 30.58, lon: 104.08 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 15,
        unitWeight: 5.0,
        totalWeight: 75.0,
        cargoType: '高端食材、有机蔬菜、川味原料',
        serviceTime: 18,
        priority: '紧急',
        specialRequirements: '走员工通道'
    },
    {
        id: 'A05',
        name: '陈麻婆豆腐（总店）',
        type: '老字号餐厅',
        address: '青羊区西玉龙街',
        region: '青羊区',
        coordinates: { x: 420, y: 176 },
        geoCoordinates: { lat: 30.67, lon: 104.05 },
        timeWindow: { start: '07:00', end: '09:00' },
        demand: 10,
        unitWeight: 3.5,
        totalWeight: 35.0,
        cargoType: '豆腐、辣椒、调料',
        serviceTime: 12,
        priority: '紧急',
        specialRequirements: '午餐备料'
    },
    {
        id: 'B05',
        name: '腾讯成都总部食堂',
        type: '企业食堂',
        address: '高新区天府四街',
        region: '高新区',
        coordinates: { x: 458, y: 362 },
        geoCoordinates: { lat: 30.56, lon: 104.06 },
        timeWindow: { start: '06:00', end: '07:30' },
        demand: 40,
        unitWeight: 3.8,
        totalWeight: 152.0,
        cargoType: '蔬菜、肉类、豆制品、主食',
        serviceTime: 25,
        priority: '紧急',
        specialRequirements: '需预约入园，多食堂分送'
    },
    {
        id: 'B06',
        name: '西南交大食堂',
        type: '高校食堂',
        address: '金牛区二环路北一段',
        region: '金牛区',
        coordinates: { x: 434, y: 71 },
        geoCoordinates: { lat: 30.70, lon: 104.06 },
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
        name: '万象城餐饮区',
        type: '商业综合体',
        address: '成华区双庆路',
        region: '成华区',
        coordinates: { x: 660, y: 155 },
        geoCoordinates: { lat: 30.67, lon: 104.11 },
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
        name: '叮咚买菜（武侯仓）',
        type: '前置仓',
        address: '武侯区簇桥',
        region: '武侯区',
        coordinates: { x: 308, y: 316 },
        geoCoordinates: { lat: 30.60, lon: 104.00 },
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
        name: '京东方成都工厂食堂',
        type: '企业食堂',
        address: '高新西区西芯大道',
        region: '高新西区',
        coordinates: { x: 128, y: 209 },
        geoCoordinates: { lat: 30.66, lon: 103.92 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 45,
        unitWeight: 3.8,
        totalWeight: 171.0,
        cargoType: '蔬菜、肉类、豆制品',
        serviceTime: 25,
        priority: '紧急',
        specialRequirements: '需入厂证'
    },
    {
        id: 'D04',
        name: '锦里餐饮区',
        type: '旅游餐饮',
        address: '武侯区武侯祠大街',
        region: '武侯区',
        coordinates: { x: 357, y: 237 },
        geoCoordinates: { lat: 30.64, lon: 104.04 },
        timeWindow: { start: '08:00', end: '10:00' },
        demand: 18,
        unitWeight: 3.5,
        totalWeight: 63.0,
        cargoType: '蔬菜、肉类、川味小吃原料',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多店分送'
    }
];

// 成都拥堵区域
const chengduCongestionZones = [
    {
        id: 'CZ01',
        name: '春熙路商圈',
        region: {
            topLeft: { x: 340, y: 230 },
            bottomRight: { x: 500, y: 310 }
        },
        geoCoordinates: {
            topLeft: { lat: 30.67, lon: 104.06 },
            bottomRight: { lat: 30.65, lon: 104.09 }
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
        name: '天府广场',
        region: {
            topLeft: { x: 290, y: 230 },
            bottomRight: { x: 450, y: 310 }
        },
        geoCoordinates: {
            topLeft: { lat: 30.67, lon: 104.04 },
            bottomRight: { lat: 30.65, lon: 104.07 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '08:00',
                end: '10:00',
                level: '拥堵',
                speedFactor: 0.5,
                description: '城市中心，车速10-20km/h'
            }
        ],
        reason: '城市中心'
    },
    {
        id: 'CZ03',
        name: '高新区软件园',
        region: {
            topLeft: { x: 320, y: 350 },
            bottomRight: { x: 480, y: 430 }
        },
        geoCoordinates: {
            topLeft: { lat: 30.59, lon: 104.04 },
            bottomRight: { lat: 30.55, lon: 104.08 }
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
        id: 'CZ04',
        name: '二环路',
        region: {
            topLeft: { x: 320, y: 230 },
            bottomRight: { x: 480, y: 310 }
        },
        geoCoordinates: {
            topLeft: { lat: 30.69, lon: 104.00 },
            bottomRight: { lat: 30.62, lon: 104.11 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:00',
                end: '09:00',
                level: '缓行',
                speedFactor: 0.6,
                description: '快速路，车速20-30km/h'
            }
        ],
        reason: '城市快速路'
    },
    {
        id: 'CZ05',
        name: '建设路',
        region: {
            topLeft: { x: 400, y: 150 },
            bottomRight: { x: 560, y: 230 }
        },
        geoCoordinates: {
            topLeft: { lat: 30.70, lon: 104.10 },
            bottomRight: { lat: 30.67, lon: 104.14 }
        },
        timeSlots: [
            {
                period: '全天',
                start: '10:00',
                end: '22:00',
                level: '缓行',
                speedFactor: 0.7,
                description: '商业街区'
            }
        ],
        reason: '商业街区'
    },
    // === 新增拥堵区域 CZ06-CZ10 ===
    {
        id: 'CZ06',
        name: '天府新区核心区',
        region: { topLeft: { x: 340, y: 370 }, bottomRight: { x: 500, y: 450 } },
        geoCoordinates: {
            topLeft: { lat: 30.60, lon: 104.04 },
            bottomRight: { lat: 30.56, lon: 104.09 }
        },
        timeSlots: [
            { period: '早高峰', start: '08:00', end: '10:00', level: '拥堵', speedFactor: 0.5, description: '新区企业上班高峰' },
            { period: '晚高峰', start: '18:00', end: '20:00', level: '拥堵', speedFactor: 0.5, description: '下班高峰' }
        ],
        reason: '新兴商务区'
    },
    {
        id: 'CZ07',
        name: '犀浦大学城',
        region: { topLeft: { x: 160, y: 170 }, bottomRight: { x: 320, y: 250 } },
        geoCoordinates: {
            topLeft: { lat: 30.72, lon: 103.97 },
            bottomRight: { lat: 30.69, lon: 104.02 }
        },
        timeSlots: [
            { period: '早高峰', start: '07:30', end: '08:30', level: '拥堵', speedFactor: 0.5, description: '学生上课高峰' },
            { period: '晚高峰', start: '17:00', end: '18:30', level: '缓行', speedFactor: 0.6, description: '晚间活动' }
        ],
        reason: '高校密集区'
    },
    {
        id: 'CZ08',
        name: '成都东站枢纽',
        region: { topLeft: { x: 450, y: 270 }, bottomRight: { x: 610, y: 350 } },
        geoCoordinates: {
            topLeft: { lat: 30.65, lon: 104.10 },
            bottomRight: { lat: 30.62, lon: 104.14 }
        },
        timeSlots: [
            { period: '早高峰', start: '07:00', end: '09:30', level: '拥堵', speedFactor: 0.5, description: '高铁客流' },
            { period: '晚高峰', start: '17:00', end: '20:00', level: '严重拥堵', speedFactor: 0.25, description: '返程高峰' }
        ],
        reason: '高铁枢纽'
    },
    {
        id: 'CZ09',
        name: '金沙遗址周边',
        region: { topLeft: { x: 230, y: 210 }, bottomRight: { x: 390, y: 290 } },
        geoCoordinates: {
            topLeft: { lat: 30.69, lon: 104.02 },
            bottomRight: { lat: 30.66, lon: 104.06 }
        },
        timeSlots: [
            { period: '周末全天', start: '09:00', end: '18:00', level: '缓行', speedFactor: 0.6, description: '景区游客' }
        ],
        reason: '旅游景区'
    },
    {
        id: 'CZ10',
        name: '高新西区工业园',
        region: { topLeft: { x: 110, y: 230 }, bottomRight: { x: 270, y: 310 } },
        geoCoordinates: {
            topLeft: { lat: 30.68, lon: 103.90 },
            bottomRight: { lat: 30.64, lon: 103.95 }
        },
        timeSlots: [
            { period: '早高峰', start: '07:00', end: '08:30', level: '拥堵', speedFactor: 0.5, description: '工厂上班高峰' },
            { period: '晚高峰', start: '17:00', end: '18:30', level: '拥堵', speedFactor: 0.5, description: '下班高峰' }
        ],
        reason: '工业园区'
    }
];

// 成都限行区域
const chengduRestrictedZones = [
    {
        id: 'RZ01',
        name: '春熙路步行街',
        region: {
            topLeft: { x: 380, y: 260 },
            bottomRight: { x: 450, y: 310 }
        },
        timeSlots: ['09:00-22:00'],
        vehicleType: '货车禁行',
        exception: '凌晨配送04:00-07:00可通行'
    }
];

// 成都距离矩阵（单位：公里）- 21x21完整矩阵
const chengduDistanceMatrix = {
    'DC': { 'DC': 0.0, 'A01': 15.0, 'A02': 16.0, 'A03': 14.0, 'A04': 6.0, 'A05': 16.0, 'B01': 10.0, 'B02': 14.0, 'B03': 18.0, 'B04': 25.0, 'B05': 5.0, 'B06': 28.0, 'C01': 6.0, 'C02': 18.0, 'C03': 22.0, 'C04': 10.0, 'D01': 12.0, 'D02': 8.0, 'D03': 20.0, 'D04': 12.0, 'E01': 16.0 },
    'A01': { 'DC': 15.0, 'A01': 0.0, 'A02': 2.5, 'A03': 1.5, 'A04': 12.0, 'A05': 4.0, 'B01': 8.0, 'B02': 10.0, 'B03': 6.0, 'B04': 12.0, 'B05': 14.0, 'B06': 15.0, 'C01': 12.0, 'C02': 5.0, 'C03': 6.0, 'C04': 16.0, 'D01': 22.0, 'D02': 10.0, 'D03': 18.0, 'D04': 6.0, 'E01': 1.5 },
    'A02': { 'DC': 16.0, 'A01': 2.5, 'A02': 0.0, 'A03': 3.0, 'A04': 11.0, 'A05': 5.0, 'B01': 7.0, 'B02': 12.0, 'B03': 5.0, 'B04': 14.0, 'B05': 13.0, 'B06': 17.0, 'C01': 13.0, 'C02': 6.0, 'C03': 5.0, 'C04': 18.0, 'D01': 24.0, 'D02': 11.0, 'D03': 16.0, 'D04': 8.0, 'E01': 2.0 },
    'A03': { 'DC': 14.0, 'A01': 1.5, 'A02': 3.0, 'A03': 0.0, 'A04': 13.0, 'A05': 3.0, 'B01': 9.0, 'B02': 9.0, 'B03': 7.0, 'B04': 11.0, 'B05': 15.0, 'B06': 14.0, 'C01': 11.0, 'C02': 4.0, 'C03': 8.0, 'C04': 15.0, 'D01': 21.0, 'D02': 9.0, 'D03': 16.0, 'D04': 5.0, 'E01': 2.0 },
    'A04': { 'DC': 6.0, 'A01': 12.0, 'A02': 11.0, 'A03': 13.0, 'A04': 0.0, 'A05': 14.0, 'B01': 5.0, 'B02': 12.0, 'B03': 14.0, 'B04': 22.0, 'B05': 3.0, 'B06': 26.0, 'C01': 4.0, 'C02': 16.0, 'C03': 18.0, 'C04': 8.0, 'D01': 14.0, 'D02': 4.0, 'D03': 22.0, 'D04': 10.0, 'E01': 13.0 },
    'A05': { 'DC': 16.0, 'A01': 4.0, 'A02': 5.0, 'A03': 3.0, 'A04': 14.0, 'A05': 0.0, 'B01': 10.0, 'B02': 8.0, 'B03': 8.0, 'B04': 12.0, 'B05': 16.0, 'B06': 15.0, 'C01': 12.0, 'C02': 2.0, 'C03': 10.0, 'C04': 14.0, 'D01': 22.0, 'D02': 11.0, 'D03': 14.0, 'D04': 4.0, 'E01': 4.0 },
    'B01': { 'DC': 10.0, 'A01': 8.0, 'A02': 7.0, 'A03': 9.0, 'A04': 5.0, 'A05': 10.0, 'B01': 0.0, 'B02': 8.0, 'B03': 8.0, 'B04': 18.0, 'B05': 4.0, 'B06': 22.0, 'C01': 6.0, 'C02': 10.0, 'C03': 12.0, 'C04': 8.0, 'D01': 16.0, 'D02': 5.0, 'D03': 18.0, 'D04': 6.0, 'E01': 8.0 },
    'B02': { 'DC': 14.0, 'A01': 10.0, 'A02': 12.0, 'A03': 9.0, 'A04': 12.0, 'A05': 8.0, 'B01': 8.0, 'B02': 0.0, 'B03': 14.0, 'B04': 16.0, 'B05': 14.0, 'B06': 18.0, 'C01': 10.0, 'C02': 6.0, 'C03': 16.0, 'C04': 6.0, 'D01': 18.0, 'D02': 12.0, 'D03': 10.0, 'D04': 4.0, 'E01': 11.0 },
    'B03': { 'DC': 18.0, 'A01': 6.0, 'A02': 5.0, 'A03': 7.0, 'A04': 14.0, 'A05': 8.0, 'B01': 8.0, 'B02': 14.0, 'B03': 0.0, 'B04': 16.0, 'B05': 16.0, 'B06': 20.0, 'C01': 15.0, 'C02': 10.0, 'C03': 4.0, 'C04': 20.0, 'D01': 26.0, 'D02': 12.0, 'D03': 22.0, 'D04': 10.0, 'E01': 5.0 },
    'B04': { 'DC': 25.0, 'A01': 12.0, 'A02': 14.0, 'A03': 11.0, 'A04': 22.0, 'A05': 12.0, 'B01': 18.0, 'B02': 16.0, 'B03': 16.0, 'B04': 0.0, 'B05': 24.0, 'B06': 8.0, 'C01': 22.0, 'C02': 10.0, 'C03': 12.0, 'C04': 22.0, 'D01': 32.0, 'D02': 20.0, 'D03': 20.0, 'D04': 14.0, 'E01': 12.0 },
    'B05': { 'DC': 5.0, 'A01': 14.0, 'A02': 13.0, 'A03': 15.0, 'A04': 3.0, 'A05': 16.0, 'B01': 4.0, 'B02': 14.0, 'B03': 16.0, 'B04': 24.0, 'B05': 0.0, 'B06': 28.0, 'C01': 3.0, 'C02': 18.0, 'C03': 20.0, 'C04': 6.0, 'D01': 12.0, 'D02': 3.0, 'D03': 24.0, 'D04': 12.0, 'E01': 15.0 },
    'B06': { 'DC': 28.0, 'A01': 15.0, 'A02': 17.0, 'A03': 14.0, 'A04': 26.0, 'A05': 15.0, 'B01': 22.0, 'B02': 18.0, 'B03': 20.0, 'B04': 8.0, 'B05': 28.0, 'B06': 0.0, 'C01': 26.0, 'C02': 14.0, 'C03': 16.0, 'C04': 26.0, 'D01': 36.0, 'D02': 24.0, 'D03': 18.0, 'D04': 18.0, 'E01': 16.0 },
    'C01': { 'DC': 6.0, 'A01': 12.0, 'A02': 13.0, 'A03': 11.0, 'A04': 4.0, 'A05': 12.0, 'B01': 6.0, 'B02': 10.0, 'B03': 15.0, 'B04': 22.0, 'B05': 3.0, 'B06': 26.0, 'C01': 0.0, 'C02': 14.0, 'C03': 18.0, 'C04': 8.0, 'D01': 14.0, 'D02': 4.0, 'D03': 22.0, 'D04': 10.0, 'E01': 13.0 },
    'C02': { 'DC': 18.0, 'A01': 5.0, 'A02': 6.0, 'A03': 4.0, 'A04': 16.0, 'A05': 2.0, 'B01': 10.0, 'B02': 6.0, 'B03': 10.0, 'B04': 10.0, 'B05': 18.0, 'B06': 14.0, 'C01': 14.0, 'C02': 0.0, 'C03': 12.0, 'C04': 12.0, 'D01': 25.0, 'D02': 13.0, 'D03': 12.0, 'D04': 3.0, 'E01': 5.0 },
    'C03': { 'DC': 22.0, 'A01': 6.0, 'A02': 5.0, 'A03': 8.0, 'A04': 18.0, 'A05': 10.0, 'B01': 12.0, 'B02': 16.0, 'B03': 4.0, 'B04': 12.0, 'B05': 20.0, 'B06': 16.0, 'C01': 18.0, 'C02': 12.0, 'C03': 0.0, 'C04': 24.0, 'D01': 30.0, 'D02': 16.0, 'D03': 26.0, 'D04': 14.0, 'E01': 6.0 },
    'C04': { 'DC': 10.0, 'A01': 16.0, 'A02': 18.0, 'A03': 15.0, 'A04': 8.0, 'A05': 14.0, 'B01': 8.0, 'B02': 6.0, 'B03': 20.0, 'B04': 22.0, 'B05': 6.0, 'B06': 26.0, 'C01': 8.0, 'C02': 12.0, 'C03': 24.0, 'C04': 0.0, 'D01': 16.0, 'D02': 10.0, 'D03': 8.0, 'D04': 8.0, 'E01': 17.0 },
    'D01': { 'DC': 12.0, 'A01': 22.0, 'A02': 24.0, 'A03': 21.0, 'A04': 14.0, 'A05': 22.0, 'B01': 16.0, 'B02': 18.0, 'B03': 26.0, 'B04': 32.0, 'B05': 12.0, 'B06': 36.0, 'C01': 14.0, 'C02': 25.0, 'C03': 30.0, 'C04': 16.0, 'D01': 0.0, 'D02': 15.0, 'D03': 28.0, 'D04': 20.0, 'E01': 23.0 },
    'D02': { 'DC': 8.0, 'A01': 10.0, 'A02': 11.0, 'A03': 9.0, 'A04': 4.0, 'A05': 11.0, 'B01': 5.0, 'B02': 12.0, 'B03': 12.0, 'B04': 20.0, 'B05': 3.0, 'B06': 24.0, 'C01': 4.0, 'C02': 13.0, 'C03': 16.0, 'C04': 10.0, 'D01': 15.0, 'D02': 0.0, 'D03': 20.0, 'D04': 9.0, 'E01': 11.0 },
    'D03': { 'DC': 20.0, 'A01': 18.0, 'A02': 16.0, 'A03': 16.0, 'A04': 22.0, 'A05': 14.0, 'B01': 18.0, 'B02': 10.0, 'B03': 22.0, 'B04': 20.0, 'B05': 24.0, 'B06': 18.0, 'C01': 22.0, 'C02': 12.0, 'C03': 26.0, 'C04': 8.0, 'D01': 28.0, 'D02': 20.0, 'D03': 0.0, 'D04': 14.0, 'E01': 18.0 },
    'D04': { 'DC': 12.0, 'A01': 6.0, 'A02': 8.0, 'A03': 5.0, 'A04': 10.0, 'A05': 4.0, 'B01': 6.0, 'B02': 4.0, 'B03': 10.0, 'B04': 14.0, 'B05': 12.0, 'B06': 18.0, 'C01': 10.0, 'C02': 3.0, 'C03': 14.0, 'C04': 8.0, 'D01': 20.0, 'D02': 9.0, 'D03': 14.0, 'D04': 0.0, 'E01': 6.0 },
    'E01': { 'DC': 16.0, 'A01': 1.5, 'A02': 2.0, 'A03': 2.0, 'A04': 13.0, 'A05': 4.0, 'B01': 8.0, 'B02': 11.0, 'B03': 5.0, 'B04': 12.0, 'B05': 15.0, 'B06': 16.0, 'C01': 13.0, 'C02': 5.0, 'C03': 6.0, 'C04': 17.0, 'D01': 23.0, 'D02': 11.0, 'D03': 18.0, 'D04': 6.0, 'E01': 0.0 }
};

// 成都车辆配置
const chengduVehicleConfig = {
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

// 成都速度配置
const chengduSpeedConfig = {
    normal: 30,
    slow: 22.5,
    congested: 15,
    severe: 7.5
};

// 导出成都数据
window.ChengduData = {
    depot: chengduDepot,
    customers: chengduCustomers,
    congestionZones: chengduCongestionZones,
    restrictedZones: chengduRestrictedZones,
    distanceMatrix: chengduDistanceMatrix,
    vehicleConfig: chengduVehicleConfig,
    speedConfig: chengduSpeedConfig,
    mapConfig: {
        center: [30.66, 104.06],
        zoom: 12,
        name: '成都市'
    }
};
