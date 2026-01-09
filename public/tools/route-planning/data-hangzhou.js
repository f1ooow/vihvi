// 杭州市物流路线规划数据
// 场景：勾庄农产品批发市场配送至城区各客户

// 杭州配送中心数据
const hangzhouDepot = {
    id: 'DC',
    name: '勾庄农产品物流中心',
    location: '余杭区勾庄街道',
    coordinates: { x: 329, y: 70 },
    geoCoordinates: { lat: 30.35, lon: 120.10 },
    operatingHours: { start: '04:00', end: '18:00' }
};

// 杭州客户点数据
const hangzhouCustomers = [
    {
        id: 'A01',
        name: '盒马鲜生（西湖银泰店）',
        type: '新零售超市',
        address: '上城区延安路',
        region: '上城区',
        coordinates: { x: 384, y: 281 },
        geoCoordinates: { lat: 30.25, lon: 120.16 },
        timeWindow: { start: '05:30', end: '07:00' },
        demand: 20,
        unitWeight: 2.8,
        totalWeight: 56.0,
        cargoType: '蔬菜、水果、海鲜、肉类',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '冷链交接'
    },
    {
        id: 'A02',
        name: '西子宾馆',
        type: '星级酒店',
        address: '西湖区南山路',
        region: '西湖区',
        coordinates: { x: 317, y: 319 },
        geoCoordinates: { lat: 30.24, lon: 120.14 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 15,
        unitWeight: 5.0,
        totalWeight: 75.0,
        cargoType: '高端海鲜、有机蔬菜、西湖特产',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '走员工通道'
    },
    {
        id: 'A03',
        name: '楼外楼（孤山店）',
        type: '老字号餐厅',
        address: '西湖区孤山路',
        region: '西湖区',
        coordinates: { x: 297, y: 265 },
        geoCoordinates: { lat: 30.25, lon: 120.13 },
        timeWindow: { start: '07:00', end: '09:00' },
        demand: 12,
        unitWeight: 4.5,
        totalWeight: 54.0,
        cargoType: '西湖醋鱼原料、蔬菜、肉类',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '需验收签字'
    },
    {
        id: 'B01',
        name: '世纪联华（庆春店）',
        type: '大型超市',
        address: '上城区庆春路',
        region: '上城区',
        coordinates: { x: 466, y: 253 },
        geoCoordinates: { lat: 30.26, lon: 120.18 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 22,
        unitWeight: 3.0,
        totalWeight: 66.0,
        cargoType: '蔬菜、水果、肉类、水产',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: ''
    },
    {
        id: 'B02',
        name: '永辉超市（城西店）',
        type: '生鲜超市',
        address: '西湖区文三路',
        region: '西湖区',
        coordinates: { x: 234, y: 214 },
        geoCoordinates: { lat: 30.27, lon: 120.11 },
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
        name: '浙江大学食堂',
        type: '高校食堂',
        address: '西湖区浙大路',
        region: '西湖区',
        coordinates: { x: 175, y: 289 },
        geoCoordinates: { lat: 30.26, lon: 120.12 },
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
        name: '浙工大食堂',
        type: '高校食堂',
        address: '拱墅区潮王路',
        region: '拱墅区',
        coordinates: { x: 362, y: 173 },
        geoCoordinates: { lat: 30.29, lon: 120.15 },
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
        name: '叮咚买菜（滨江仓）',
        type: '前置仓',
        address: '滨江区江南大道',
        region: '滨江区',
        coordinates: { x: 472, y: 387 },
        geoCoordinates: { lat: 30.20, lon: 120.20 },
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
        name: '湖滨银泰餐饮区',
        type: '商业综合体',
        address: '上城区湖滨路',
        region: '上城区',
        coordinates: { x: 358, y: 319 },
        geoCoordinates: { lat: 30.24, lon: 120.16 },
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
        name: '萧山机场员工餐厅',
        type: '企业食堂',
        address: '萧山区空港大道',
        region: '萧山区',
        coordinates: { x: 660, y: 443 },
        geoCoordinates: { lat: 30.23, lon: 120.43 },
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
        name: '阿里巴巴园区食堂',
        type: '企业食堂',
        address: '余杭区文一西路',
        region: '余杭区',
        coordinates: { x: 124, y: 140 },
        geoCoordinates: { lat: 30.28, lon: 120.02 },
        timeWindow: { start: '06:00', end: '07:30' },
        demand: 55,
        unitWeight: 3.8,
        totalWeight: 209.0,
        cargoType: '蔬菜、肉类、豆制品',
        serviceTime: 30,
        priority: '紧急',
        specialRequirements: '需预约入园，多食堂分送'
    },
    {
        id: 'E01',
        name: '河坊街餐饮区',
        type: '餐饮集群',
        address: '上城区河坊街',
        region: '上城区',
        coordinates: { x: 420, y: 328 },
        geoCoordinates: { lat: 30.24, lon: 120.17 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 16,
        unitWeight: 3.0,
        totalWeight: 48.0,
        cargoType: '蔬菜、肉类、杭帮菜原料',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多点分送'
    },
    // === 新增客户 A04-A05, B05-B06, C03-C04, D03-D04 ===
    {
        id: 'A04',
        name: '杭州香格里拉饭店',
        type: '星级酒店',
        address: '西湖区北山路',
        region: '西湖区',
        coordinates: { x: 259, y: 270 },
        geoCoordinates: { lat: 30.26, lon: 120.13 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 14,
        unitWeight: 5.0,
        totalWeight: 70.0,
        cargoType: '高端海鲜、有机蔬菜、西湖特产',
        serviceTime: 18,
        priority: '紧急',
        specialRequirements: '走员工通道'
    },
    {
        id: 'A05',
        name: '知味观（总店）',
        type: '老字号餐厅',
        address: '上城区仁和路',
        region: '上城区',
        coordinates: { x: 412, y: 293 },
        geoCoordinates: { lat: 30.25, lon: 120.16 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 12,
        unitWeight: 4.0,
        totalWeight: 48.0,
        cargoType: '杭帮菜原料、面点原料',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '需验收签字'
    },
    {
        id: 'B05',
        name: '网易总部食堂',
        type: '企业食堂',
        address: '滨江区网商路',
        region: '滨江区',
        coordinates: { x: 380, y: 436 },
        geoCoordinates: { lat: 30.19, lon: 120.18 },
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
        name: '浙江工商大学食堂',
        type: '高校食堂',
        address: '上城区下沙学林街',
        region: '上城区',
        coordinates: { x: 649, y: 217 },
        geoCoordinates: { lat: 30.32, lon: 120.36 },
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
        name: '大悦城餐饮区',
        type: '商业综合体',
        address: '拱墅区上塘路',
        region: '拱墅区',
        coordinates: { x: 435, y: 105 },
        geoCoordinates: { lat: 30.32, lon: 120.16 },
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
        name: '美团买菜（城西仓）',
        type: '前置仓',
        address: '西湖区三墩镇',
        region: '西湖区',
        coordinates: { x: 129, y: 151 },
        geoCoordinates: { lat: 30.30, lon: 120.06 },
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
        id: 'D03',
        name: '海康威视总部食堂',
        type: '企业食堂',
        address: '滨江区阡陌路',
        region: '滨江区',
        coordinates: { x: 491, y: 437 },
        geoCoordinates: { lat: 30.18, lon: 120.21 },
        timeWindow: { start: '06:00', end: '07:30' },
        demand: 48,
        unitWeight: 3.8,
        totalWeight: 182.4,
        cargoType: '蔬菜、肉类、豆制品',
        serviceTime: 25,
        priority: '紧急',
        specialRequirements: '需预约入园'
    },
    {
        id: 'D04',
        name: '杭州东站商圈餐饮',
        type: '交通枢纽',
        address: '上城区新塘路',
        region: '上城区',
        coordinates: { x: 547, y: 237 },
        geoCoordinates: { lat: 30.29, lon: 120.22 },
        timeWindow: { start: '05:00', end: '08:00' },
        demand: 25,
        unitWeight: 3.5,
        totalWeight: 87.5,
        cargoType: '快餐原料、便当食材',
        serviceTime: 20,
        priority: '紧急',
        specialRequirements: '多店分送，安检入内'
    }
];

// 杭州拥堵区域
const hangzhouCongestionZones = [
    {
        id: 'CZ01',
        name: '武林商圈',
        region: {
            topLeft: { x: 300, y: 200 },
            bottomRight: { x: 460, y: 280 }
        },
        geoCoordinates: {
            topLeft: { lat: 30.28, lon: 120.15 },
            bottomRight: { lat: 30.25, lon: 120.18 }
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
                description: '下班高峰，车速<10km/h'
            }
        ],
        reason: '商业中心'
    },
    {
        id: 'CZ02',
        name: '西湖景区',
        region: {
            topLeft: { x: 250, y: 270 },
            bottomRight: { x: 410, y: 350 }
        },
        geoCoordinates: {
            topLeft: { lat: 30.26, lon: 120.12 },
            bottomRight: { lat: 30.23, lon: 120.16 }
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
        id: 'CZ03',
        name: '文三路IT街',
        region: {
            topLeft: { x: 200, y: 190 },
            bottomRight: { x: 360, y: 270 }
        },
        geoCoordinates: {
            topLeft: { lat: 30.28, lon: 120.10 },
            bottomRight: { lat: 30.26, lon: 120.13 }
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
        reason: '科技商务区'
    },
    {
        id: 'CZ04',
        name: '钱江新城',
        region: {
            topLeft: { x: 400, y: 300 },
            bottomRight: { x: 560, y: 380 }
        },
        geoCoordinates: {
            topLeft: { lat: 30.25, lon: 120.19 },
            bottomRight: { lat: 30.22, lon: 120.23 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:30',
                end: '09:30',
                level: '拥堵',
                speedFactor: 0.5,
                description: 'CBD区域'
            }
        ],
        reason: 'CBD商务区'
    },
    {
        id: 'CZ05',
        name: '中河高架',
        region: {
            topLeft: { x: 320, y: 240 },
            bottomRight: { x: 480, y: 320 }
        },
        geoCoordinates: {
            topLeft: { lat: 30.30, lon: 120.165 },
            bottomRight: { lat: 30.22, lon: 120.175 }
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
        name: '滨江科技园',
        region: { topLeft: { x: 330, y: 370 }, bottomRight: { x: 490, y: 450 } },
        geoCoordinates: {
            topLeft: { lat: 30.21, lon: 120.17 },
            bottomRight: { lat: 30.18, lon: 120.22 }
        },
        timeSlots: [
            { period: '早高峰', start: '08:00', end: '10:00', level: '拥堵', speedFactor: 0.5, description: '科技园区上班高峰' },
            { period: '晚高峰', start: '18:00', end: '21:00', level: '严重拥堵', speedFactor: 0.25, description: '下班高峰+加班返程' }
        ],
        reason: '科技园区'
    },
    {
        id: 'CZ07',
        name: '下沙大学城',
        region: { topLeft: { x: 460, y: 190 }, bottomRight: { x: 620, y: 270 } },
        geoCoordinates: {
            topLeft: { lat: 30.34, lon: 120.34 },
            bottomRight: { lat: 30.30, lon: 120.38 }
        },
        timeSlots: [
            { period: '早高峰', start: '07:30', end: '08:30', level: '拥堵', speedFactor: 0.5, description: '学生上课高峰' },
            { period: '晚高峰', start: '17:00', end: '18:30', level: '缓行', speedFactor: 0.6, description: '晚间活动' }
        ],
        reason: '高校密集区'
    },
    {
        id: 'CZ08',
        name: '杭州东站枢纽',
        region: { topLeft: { x: 410, y: 210 }, bottomRight: { x: 570, y: 290 } },
        geoCoordinates: {
            topLeft: { lat: 30.31, lon: 120.20 },
            bottomRight: { lat: 30.28, lon: 120.24 }
        },
        timeSlots: [
            { period: '早高峰', start: '07:00', end: '09:30', level: '拥堵', speedFactor: 0.5, description: '高铁客流' },
            { period: '晚高峰', start: '17:00', end: '20:00', level: '严重拥堵', speedFactor: 0.25, description: '返程高峰' }
        ],
        reason: '高铁枢纽'
    },
    {
        id: 'CZ09',
        name: '城西银泰商圈',
        region: { topLeft: { x: 150, y: 190 }, bottomRight: { x: 310, y: 270 } },
        geoCoordinates: {
            topLeft: { lat: 30.29, lon: 120.09 },
            bottomRight: { lat: 30.26, lon: 120.12 }
        },
        timeSlots: [
            { period: '周末全天', start: '10:00', end: '21:00', level: '缓行', speedFactor: 0.6, description: '周末购物高峰' },
            { period: '晚高峰', start: '17:30', end: '19:30', level: '拥堵', speedFactor: 0.5, description: '下班+购物叠加' }
        ],
        reason: '商业中心'
    },
    {
        id: 'CZ10',
        name: '未来科技城',
        region: { topLeft: { x: 120, y: 130 }, bottomRight: { x: 280, y: 210 } },
        geoCoordinates: {
            topLeft: { lat: 30.30, lon: 120.01 },
            bottomRight: { lat: 30.27, lon: 120.06 }
        },
        timeSlots: [
            { period: '早高峰', start: '08:00', end: '10:00', level: '拥堵', speedFactor: 0.5, description: '阿里等企业上班高峰' },
            { period: '晚高峰', start: '18:00', end: '21:00', level: '严重拥堵', speedFactor: 0.25, description: '下班高峰' }
        ],
        reason: '科技新城'
    }
];

// 杭州限行区域
const hangzhouRestrictedZones = [
    {
        id: 'RZ01',
        name: '河坊街步行区',
        region: {
            topLeft: { x: 340, y: 300 },
            bottomRight: { x: 410, y: 350 }
        },
        timeSlots: ['09:00-22:00'],
        vehicleType: '货车禁行',
        exception: '凌晨配送04:00-07:00可通行'
    }
];

// 杭州距离矩阵（单位：公里）- 21x21完整矩阵
const hangzhouDistanceMatrix = {
    'DC': { 'DC': 0.0, 'A01': 18.0, 'A02': 20.0, 'A03': 19.0, 'A04': 21.0, 'A05': 19.0, 'B01': 16.0, 'B02': 15.0, 'B03': 17.0, 'B04': 10.0, 'B05': 28.0, 'B06': 25.0, 'C01': 25.0, 'C02': 19.0, 'C03': 8.0, 'C04': 10.0, 'D01': 45.0, 'D02': 12.0, 'D03': 30.0, 'D04': 16.0, 'E01': 20.0 },
    'A01': { 'DC': 18.0, 'A01': 0.0, 'A02': 3.0, 'A03': 4.0, 'A04': 4.0, 'A05': 2.0, 'B01': 3.0, 'B02': 6.0, 'B03': 5.0, 'B04': 8.0, 'B05': 12.0, 'B06': 18.0, 'C01': 10.0, 'C02': 2.0, 'C03': 10.0, 'C04': 12.0, 'D01': 30.0, 'D02': 18.0, 'D03': 14.0, 'D04': 6.0, 'E01': 3.0 },
    'A02': { 'DC': 20.0, 'A01': 3.0, 'A02': 0.0, 'A03': 2.5, 'A04': 2.0, 'A05': 4.0, 'B01': 5.0, 'B02': 5.0, 'B03': 3.0, 'B04': 10.0, 'B05': 14.0, 'B06': 20.0, 'C01': 12.0, 'C02': 2.5, 'C03': 12.0, 'C04': 10.0, 'D01': 32.0, 'D02': 20.0, 'D03': 16.0, 'D04': 8.0, 'E01': 4.0 },
    'A03': { 'DC': 19.0, 'A01': 4.0, 'A02': 2.5, 'A03': 0.0, 'A04': 3.0, 'A05': 5.0, 'B01': 6.0, 'B02': 4.0, 'B03': 2.0, 'B04': 9.0, 'B05': 15.0, 'B06': 21.0, 'C01': 14.0, 'C02': 4.0, 'C03': 11.0, 'C04': 8.0, 'D01': 34.0, 'D02': 18.0, 'D03': 17.0, 'D04': 9.0, 'E01': 5.0 },
    'A04': { 'DC': 21.0, 'A01': 4.0, 'A02': 2.0, 'A03': 3.0, 'A04': 0.0, 'A05': 5.0, 'B01': 6.0, 'B02': 6.0, 'B03': 4.0, 'B04': 11.0, 'B05': 15.0, 'B06': 22.0, 'C01': 13.0, 'C02': 3.5, 'C03': 13.0, 'C04': 11.0, 'D01': 33.0, 'D02': 21.0, 'D03': 17.0, 'D04': 9.0, 'E01': 5.0 },
    'A05': { 'DC': 19.0, 'A01': 2.0, 'A02': 4.0, 'A03': 5.0, 'A04': 5.0, 'A05': 0.0, 'B01': 4.0, 'B02': 7.0, 'B03': 6.0, 'B04': 9.0, 'B05': 13.0, 'B06': 19.0, 'C01': 11.0, 'C02': 1.5, 'C03': 11.0, 'C04': 13.0, 'D01': 31.0, 'D02': 19.0, 'D03': 15.0, 'D04': 7.0, 'E01': 2.0 },
    'B01': { 'DC': 16.0, 'A01': 3.0, 'A02': 5.0, 'A03': 6.0, 'A04': 6.0, 'A05': 4.0, 'B01': 0.0, 'B02': 8.0, 'B03': 7.0, 'B04': 6.0, 'B05': 10.0, 'B06': 16.0, 'C01': 12.0, 'C02': 4.0, 'C03': 8.0, 'C04': 14.0, 'D01': 28.0, 'D02': 20.0, 'D03': 12.0, 'D04': 5.0, 'E01': 4.0 },
    'B02': { 'DC': 15.0, 'A01': 6.0, 'A02': 5.0, 'A03': 4.0, 'A04': 6.0, 'A05': 7.0, 'B01': 8.0, 'B02': 0.0, 'B03': 3.0, 'B04': 8.0, 'B05': 18.0, 'B06': 24.0, 'C01': 16.0, 'C02': 6.0, 'C03': 10.0, 'C04': 5.0, 'D01': 36.0, 'D02': 10.0, 'D03': 20.0, 'D04': 12.0, 'E01': 7.0 },
    'B03': { 'DC': 17.0, 'A01': 5.0, 'A02': 3.0, 'A03': 2.0, 'A04': 4.0, 'A05': 6.0, 'B01': 7.0, 'B02': 3.0, 'B03': 0.0, 'B04': 10.0, 'B05': 16.0, 'B06': 22.0, 'C01': 15.0, 'C02': 5.0, 'C03': 12.0, 'C04': 7.0, 'D01': 35.0, 'D02': 15.0, 'D03': 18.0, 'D04': 10.0, 'E01': 6.0 },
    'B04': { 'DC': 10.0, 'A01': 8.0, 'A02': 10.0, 'A03': 9.0, 'A04': 11.0, 'A05': 9.0, 'B01': 6.0, 'B02': 8.0, 'B03': 10.0, 'B04': 0.0, 'B05': 20.0, 'B06': 22.0, 'C01': 18.0, 'C02': 9.0, 'C03': 5.0, 'C04': 12.0, 'D01': 38.0, 'D02': 15.0, 'D03': 22.0, 'D04': 10.0, 'E01': 10.0 },
    'B05': { 'DC': 28.0, 'A01': 12.0, 'A02': 14.0, 'A03': 15.0, 'A04': 15.0, 'A05': 13.0, 'B01': 10.0, 'B02': 18.0, 'B03': 16.0, 'B04': 20.0, 'B05': 0.0, 'B06': 22.0, 'C01': 5.0, 'C02': 12.0, 'C03': 20.0, 'C04': 25.0, 'D01': 25.0, 'D02': 32.0, 'D03': 4.0, 'D04': 15.0, 'E01': 12.0 },
    'B06': { 'DC': 25.0, 'A01': 18.0, 'A02': 20.0, 'A03': 21.0, 'A04': 22.0, 'A05': 19.0, 'B01': 16.0, 'B02': 24.0, 'B03': 22.0, 'B04': 22.0, 'B05': 22.0, 'B06': 0.0, 'C01': 20.0, 'C02': 18.0, 'C03': 18.0, 'C04': 28.0, 'D01': 35.0, 'D02': 30.0, 'D03': 25.0, 'D04': 12.0, 'E01': 18.0 },
    'C01': { 'DC': 25.0, 'A01': 10.0, 'A02': 12.0, 'A03': 14.0, 'A04': 13.0, 'A05': 11.0, 'B01': 12.0, 'B02': 16.0, 'B03': 15.0, 'B04': 18.0, 'B05': 5.0, 'B06': 20.0, 'C01': 0.0, 'C02': 10.0, 'C03': 18.0, 'C04': 22.0, 'D01': 22.0, 'D02': 30.0, 'D03': 6.0, 'D04': 14.0, 'E01': 8.0 },
    'C02': { 'DC': 19.0, 'A01': 2.0, 'A02': 2.5, 'A03': 4.0, 'A04': 3.5, 'A05': 1.5, 'B01': 4.0, 'B02': 6.0, 'B03': 5.0, 'B04': 9.0, 'B05': 12.0, 'B06': 18.0, 'C01': 10.0, 'C02': 0.0, 'C03': 11.0, 'C04': 12.0, 'D01': 30.0, 'D02': 19.0, 'D03': 14.0, 'D04': 6.0, 'E01': 2.0 },
    'C03': { 'DC': 8.0, 'A01': 10.0, 'A02': 12.0, 'A03': 11.0, 'A04': 13.0, 'A05': 11.0, 'B01': 8.0, 'B02': 10.0, 'B03': 12.0, 'B04': 5.0, 'B05': 20.0, 'B06': 18.0, 'C01': 18.0, 'C02': 11.0, 'C03': 0.0, 'C04': 14.0, 'D01': 40.0, 'D02': 18.0, 'D03': 22.0, 'D04': 12.0, 'E01': 12.0 },
    'C04': { 'DC': 10.0, 'A01': 12.0, 'A02': 10.0, 'A03': 8.0, 'A04': 11.0, 'A05': 13.0, 'B01': 14.0, 'B02': 5.0, 'B03': 7.0, 'B04': 12.0, 'B05': 25.0, 'B06': 28.0, 'C01': 22.0, 'C02': 12.0, 'C03': 14.0, 'C04': 0.0, 'D01': 42.0, 'D02': 8.0, 'D03': 28.0, 'D04': 18.0, 'E01': 14.0 },
    'D01': { 'DC': 45.0, 'A01': 30.0, 'A02': 32.0, 'A03': 34.0, 'A04': 33.0, 'A05': 31.0, 'B01': 28.0, 'B02': 36.0, 'B03': 35.0, 'B04': 38.0, 'B05': 25.0, 'B06': 35.0, 'C01': 22.0, 'C02': 30.0, 'C03': 40.0, 'C04': 42.0, 'D01': 0.0, 'D02': 50.0, 'D03': 28.0, 'D04': 32.0, 'E01': 28.0 },
    'D02': { 'DC': 12.0, 'A01': 18.0, 'A02': 20.0, 'A03': 18.0, 'A04': 21.0, 'A05': 19.0, 'B01': 20.0, 'B02': 10.0, 'B03': 15.0, 'B04': 15.0, 'B05': 32.0, 'B06': 30.0, 'C01': 30.0, 'C02': 19.0, 'C03': 18.0, 'C04': 8.0, 'D01': 50.0, 'D02': 0.0, 'D03': 35.0, 'D04': 22.0, 'E01': 20.0 },
    'D03': { 'DC': 30.0, 'A01': 14.0, 'A02': 16.0, 'A03': 17.0, 'A04': 17.0, 'A05': 15.0, 'B01': 12.0, 'B02': 20.0, 'B03': 18.0, 'B04': 22.0, 'B05': 4.0, 'B06': 25.0, 'C01': 6.0, 'C02': 14.0, 'C03': 22.0, 'C04': 28.0, 'D01': 28.0, 'D02': 35.0, 'D03': 0.0, 'D04': 18.0, 'E01': 14.0 },
    'D04': { 'DC': 16.0, 'A01': 6.0, 'A02': 8.0, 'A03': 9.0, 'A04': 9.0, 'A05': 7.0, 'B01': 5.0, 'B02': 12.0, 'B03': 10.0, 'B04': 10.0, 'B05': 15.0, 'B06': 12.0, 'C01': 14.0, 'C02': 6.0, 'C03': 12.0, 'C04': 18.0, 'D01': 32.0, 'D02': 22.0, 'D03': 18.0, 'D04': 0.0, 'E01': 7.0 },
    'E01': { 'DC': 20.0, 'A01': 3.0, 'A02': 4.0, 'A03': 5.0, 'A04': 5.0, 'A05': 2.0, 'B01': 4.0, 'B02': 7.0, 'B03': 6.0, 'B04': 10.0, 'B05': 12.0, 'B06': 18.0, 'C01': 8.0, 'C02': 2.0, 'C03': 12.0, 'C04': 14.0, 'D01': 28.0, 'D02': 20.0, 'D03': 14.0, 'D04': 7.0, 'E01': 0.0 }
};

// 杭州车辆配置
const hangzhouVehicleConfig = {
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

// 杭州速度配置
const hangzhouSpeedConfig = {
    normal: 30,
    slow: 22.5,
    congested: 15,
    severe: 7.5
};

// 导出杭州数据
window.HangzhouData = {
    depot: hangzhouDepot,
    customers: hangzhouCustomers,
    congestionZones: hangzhouCongestionZones,
    restrictedZones: hangzhouRestrictedZones,
    distanceMatrix: hangzhouDistanceMatrix,
    vehicleConfig: hangzhouVehicleConfig,
    speedConfig: hangzhouSpeedConfig,
    mapConfig: {
        center: [30.25, 120.16],
        zoom: 12,
        name: '杭州市'
    }
};
