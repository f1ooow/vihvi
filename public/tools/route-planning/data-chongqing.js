// 重庆市物流路线规划数据
// 场景：双福农产品批发市场配送至城区各客户

// 重庆配送中心数据
const chongqingDepot = {
    id: 'DC',
    name: '双福农产品物流中心',
    location: '江津区双福街道',
    coordinates: { x: 200, y: 340 },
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
        coordinates: { x: 400, y: 280 },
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
        coordinates: { x: 420, y: 260 },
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
        coordinates: { x: 380, y: 300 },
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
        coordinates: { x: 440, y: 200 },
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
        coordinates: { x: 460, y: 340 },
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
        coordinates: { x: 280, y: 200 },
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
        coordinates: { x: 320, y: 80 },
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
        coordinates: { x: 300, y: 280 },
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
        coordinates: { x: 420, y: 280 },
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
        coordinates: { x: 500, y: 100 },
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
        coordinates: { x: 560, y: 180 },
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
        coordinates: { x: 260, y: 220 },
        geoCoordinates: { lat: 29.58, lon: 106.45 },
        timeWindow: { start: '08:00', end: '10:00' },
        demand: 16,
        unitWeight: 3.0,
        totalWeight: 48.0,
        cargoType: '蔬菜、肉类、麻花原料',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多点分送'
    }
];

// 重庆拥堵区域
const chongqingCongestionZones = [
    {
        id: 'CZ01',
        name: '解放碑商圈',
        region: {
            topLeft: { x: 360, y: 260 },
            bottomRight: { x: 440, y: 320 }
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
            topLeft: { x: 400, y: 180 },
            bottomRight: { x: 480, y: 240 }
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
            topLeft: { x: 340, y: 220 },
            bottomRight: { x: 400, y: 260 }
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
            topLeft: { x: 280, y: 260 },
            bottomRight: { x: 340, y: 320 }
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
            topLeft: { x: 260, y: 200 },
            bottomRight: { x: 480, y: 360 }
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
    }
];

// 重庆限行区域
const chongqingRestrictedZones = [
    {
        id: 'RZ01',
        name: '内环以内货车限行',
        region: {
            topLeft: { x: 260, y: 180 },
            bottomRight: { x: 500, y: 380 }
        },
        timeSlots: ['07:00-22:00'],
        vehicleType: '黄牌货车及外地货车',
        exception: '通行证车辆除外'
    },
    {
        id: 'RZ02',
        name: '洪崖洞景区',
        region: {
            topLeft: { x: 400, y: 260 },
            bottomRight: { x: 440, y: 300 }
        },
        timeSlots: ['10:00-22:00'],
        vehicleType: '货车禁行',
        exception: '早间配送除外'
    }
];

// 重庆距离矩阵（单位：公里）
const chongqingDistanceMatrix = {
    'DC': { 'DC': 0, 'A01': 25.0, 'A02': 26.0, 'A03': 24.0, 'B01': 28.0, 'B02': 30.0, 'B03': 18.0, 'B04': 40.0, 'C01': 12.0, 'C02': 26.0, 'D01': 45.0, 'D02': 50.0, 'E01': 16.0 },
    'A01': { 'DC': 25.0, 'A01': 0, 'A02': 2.0, 'A03': 2.5, 'B01': 5.0, 'B02': 8.0, 'B03': 15.0, 'B04': 30.0, 'C01': 14.0, 'C02': 1.0, 'D01': 25.0, 'D02': 28.0, 'E01': 12.0 },
    'A02': { 'DC': 26.0, 'A01': 2.0, 'A02': 0, 'A03': 3.0, 'B01': 4.0, 'B02': 10.0, 'B03': 16.0, 'B04': 32.0, 'C01': 15.0, 'C02': 2.0, 'D01': 24.0, 'D02': 26.0, 'E01': 13.0 },
    'A03': { 'DC': 24.0, 'A01': 2.5, 'A02': 3.0, 'A03': 0, 'B01': 6.0, 'B02': 7.0, 'B03': 14.0, 'B04': 28.0, 'C01': 13.0, 'C02': 2.5, 'D01': 26.0, 'D02': 30.0, 'E01': 11.0 },
    'B01': { 'DC': 28.0, 'A01': 5.0, 'A02': 4.0, 'A03': 6.0, 'B01': 0, 'B02': 12.0, 'B03': 18.0, 'B04': 28.0, 'C01': 18.0, 'C02': 5.0, 'D01': 20.0, 'D02': 22.0, 'E01': 15.0 },
    'B02': { 'DC': 30.0, 'A01': 8.0, 'A02': 10.0, 'A03': 7.0, 'B01': 12.0, 'B02': 0, 'B03': 22.0, 'B04': 38.0, 'C01': 18.0, 'C02': 8.0, 'D01': 32.0, 'D02': 35.0, 'E01': 18.0 },
    'B03': { 'DC': 18.0, 'A01': 15.0, 'A02': 16.0, 'A03': 14.0, 'B01': 18.0, 'B02': 22.0, 'B03': 0, 'B04': 25.0, 'C01': 10.0, 'C02': 15.0, 'D01': 35.0, 'D02': 40.0, 'E01': 4.0 },
    'B04': { 'DC': 40.0, 'A01': 30.0, 'A02': 32.0, 'A03': 28.0, 'B01': 28.0, 'B02': 38.0, 'B03': 25.0, 'B04': 0, 'C01': 32.0, 'C02': 30.0, 'D01': 35.0, 'D02': 40.0, 'E01': 22.0 },
    'C01': { 'DC': 12.0, 'A01': 14.0, 'A02': 15.0, 'A03': 13.0, 'B01': 18.0, 'B02': 18.0, 'B03': 10.0, 'B04': 32.0, 'C01': 0, 'C02': 14.0, 'D01': 38.0, 'D02': 42.0, 'E01': 8.0 },
    'C02': { 'DC': 26.0, 'A01': 1.0, 'A02': 2.0, 'A03': 2.5, 'B01': 5.0, 'B02': 8.0, 'B03': 15.0, 'B04': 30.0, 'C01': 14.0, 'C02': 0, 'D01': 25.0, 'D02': 28.0, 'E01': 12.0 },
    'D01': { 'DC': 45.0, 'A01': 25.0, 'A02': 24.0, 'A03': 26.0, 'B01': 20.0, 'B02': 32.0, 'B03': 35.0, 'B04': 35.0, 'C01': 38.0, 'C02': 25.0, 'D01': 0, 'D02': 15.0, 'E01': 32.0 },
    'D02': { 'DC': 50.0, 'A01': 28.0, 'A02': 26.0, 'A03': 30.0, 'B01': 22.0, 'B02': 35.0, 'B03': 40.0, 'B04': 40.0, 'C01': 42.0, 'C02': 28.0, 'D01': 15.0, 'D02': 0, 'E01': 38.0 },
    'E01': { 'DC': 16.0, 'A01': 12.0, 'A02': 13.0, 'A03': 11.0, 'B01': 15.0, 'B02': 18.0, 'B03': 4.0, 'B04': 22.0, 'C01': 8.0, 'C02': 12.0, 'D01': 32.0, 'D02': 38.0, 'E01': 0 }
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
