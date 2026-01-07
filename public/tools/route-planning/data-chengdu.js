// 成都市物流路线规划数据
// 场景：白家农产品批发市场配送至城区各客户

// 成都配送中心数据
const chengduDepot = {
    id: 'DC',
    name: '白家农产品物流中心',
    location: '双流区白家镇',
    coordinates: { x: 380, y: 420 },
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
        coordinates: { x: 420, y: 260 },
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
        coordinates: { x: 460, y: 280 },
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
        coordinates: { x: 400, y: 250 },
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
        coordinates: { x: 400, y: 340 },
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
        coordinates: { x: 320, y: 300 },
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
        coordinates: { x: 480, y: 320 },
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
        coordinates: { x: 480, y: 180 },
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
        coordinates: { x: 360, y: 380 },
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
        coordinates: { x: 340, y: 220 },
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
        coordinates: { x: 280, y: 460 },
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
        coordinates: { x: 420, y: 400 },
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
        coordinates: { x: 440, y: 260 },
        geoCoordinates: { lat: 30.66, lon: 104.08 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 16,
        unitWeight: 3.0,
        totalWeight: 48.0,
        cargoType: '蔬菜、肉类、高端食材',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多点分送'
    }
];

// 成都拥堵区域
const chengduCongestionZones = [
    {
        id: 'CZ01',
        name: '春熙路商圈',
        region: {
            topLeft: { x: 380, y: 240 },
            bottomRight: { x: 460, y: 300 }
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
            topLeft: { x: 340, y: 240 },
            bottomRight: { x: 400, y: 300 }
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
            topLeft: { x: 360, y: 360 },
            bottomRight: { x: 440, y: 420 }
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
            topLeft: { x: 300, y: 200 },
            bottomRight: { x: 500, y: 340 }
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
            topLeft: { x: 440, y: 160 },
            bottomRight: { x: 520, y: 220 }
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
    }
];

// 成都限行区域
const chengduRestrictedZones = [
    {
        id: 'RZ01',
        name: '三环内货车限行',
        region: {
            topLeft: { x: 280, y: 160 },
            bottomRight: { x: 520, y: 400 }
        },
        timeSlots: ['07:00-22:00'],
        vehicleType: '货车限行',
        exception: '通行证车辆除外'
    },
    {
        id: 'RZ02',
        name: '春熙路步行街区',
        region: {
            topLeft: { x: 400, y: 240 },
            bottomRight: { x: 440, y: 280 }
        },
        timeSlots: ['09:00-22:00'],
        vehicleType: '货车禁行',
        exception: '早间配送除外'
    }
];

// 成都距离矩阵（单位：公里）
const chengduDistanceMatrix = {
    'DC': { 'DC': 0, 'A01': 15.0, 'A02': 16.0, 'A03': 14.0, 'B01': 10.0, 'B02': 14.0, 'B03': 18.0, 'B04': 25.0, 'C01': 6.0, 'C02': 18.0, 'D01': 12.0, 'D02': 8.0, 'E01': 16.0 },
    'A01': { 'DC': 15.0, 'A01': 0, 'A02': 2.5, 'A03': 1.5, 'B01': 8.0, 'B02': 10.0, 'B03': 6.0, 'B04': 12.0, 'C01': 12.0, 'C02': 5.0, 'D01': 22.0, 'D02': 10.0, 'E01': 1.5 },
    'A02': { 'DC': 16.0, 'A01': 2.5, 'A02': 0, 'A03': 3.0, 'B01': 7.0, 'B02': 12.0, 'B03': 5.0, 'B04': 14.0, 'C01': 13.0, 'C02': 6.0, 'D01': 24.0, 'D02': 11.0, 'E01': 2.0 },
    'A03': { 'DC': 14.0, 'A01': 1.5, 'A02': 3.0, 'A03': 0, 'B01': 9.0, 'B02': 9.0, 'B03': 7.0, 'B04': 11.0, 'C01': 11.0, 'C02': 4.0, 'D01': 21.0, 'D02': 9.0, 'E01': 2.0 },
    'B01': { 'DC': 10.0, 'A01': 8.0, 'A02': 7.0, 'A03': 9.0, 'B01': 0, 'B02': 8.0, 'B03': 8.0, 'B04': 18.0, 'C01': 6.0, 'C02': 10.0, 'D01': 16.0, 'D02': 5.0, 'E01': 8.0 },
    'B02': { 'DC': 14.0, 'A01': 10.0, 'A02': 12.0, 'A03': 9.0, 'B01': 8.0, 'B02': 0, 'B03': 14.0, 'B04': 16.0, 'C01': 10.0, 'C02': 6.0, 'D01': 18.0, 'D02': 12.0, 'E01': 11.0 },
    'B03': { 'DC': 18.0, 'A01': 6.0, 'A02': 5.0, 'A03': 7.0, 'B01': 8.0, 'B02': 14.0, 'B03': 0, 'B04': 16.0, 'C01': 15.0, 'C02': 10.0, 'D01': 26.0, 'D02': 12.0, 'E01': 5.0 },
    'B04': { 'DC': 25.0, 'A01': 12.0, 'A02': 14.0, 'A03': 11.0, 'B01': 18.0, 'B02': 16.0, 'B03': 16.0, 'B04': 0, 'C01': 22.0, 'C02': 10.0, 'D01': 32.0, 'D02': 20.0, 'E01': 12.0 },
    'C01': { 'DC': 6.0, 'A01': 12.0, 'A02': 13.0, 'A03': 11.0, 'B01': 6.0, 'B02': 10.0, 'B03': 15.0, 'B04': 22.0, 'C01': 0, 'C02': 14.0, 'D01': 14.0, 'D02': 4.0, 'E01': 13.0 },
    'C02': { 'DC': 18.0, 'A01': 5.0, 'A02': 6.0, 'A03': 4.0, 'B01': 10.0, 'B02': 6.0, 'B03': 10.0, 'B04': 10.0, 'C01': 14.0, 'C02': 0, 'D01': 25.0, 'D02': 13.0, 'E01': 5.0 },
    'D01': { 'DC': 12.0, 'A01': 22.0, 'A02': 24.0, 'A03': 21.0, 'B01': 16.0, 'B02': 18.0, 'B03': 26.0, 'B04': 32.0, 'C01': 14.0, 'C02': 25.0, 'D01': 0, 'D02': 15.0, 'E01': 23.0 },
    'D02': { 'DC': 8.0, 'A01': 10.0, 'A02': 11.0, 'A03': 9.0, 'B01': 5.0, 'B02': 12.0, 'B03': 12.0, 'B04': 20.0, 'C01': 4.0, 'C02': 13.0, 'D01': 15.0, 'D02': 0, 'E01': 11.0 },
    'E01': { 'DC': 16.0, 'A01': 1.5, 'A02': 2.0, 'A03': 2.0, 'B01': 8.0, 'B02': 11.0, 'B03': 5.0, 'B04': 12.0, 'C01': 13.0, 'C02': 5.0, 'D01': 23.0, 'D02': 11.0, 'E01': 0 }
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
