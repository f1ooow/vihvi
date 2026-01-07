// 广州市物流路线规划数据
// 场景：江南果菜批发市场配送至城区各客户

// 广州配送中心数据
const guangzhouDepot = {
    id: 'DC',
    name: '江南果菜物流中心',
    location: '白云区增槎路',
    coordinates: { x: 300, y: 200 },
    geoCoordinates: { lat: 23.15, lon: 113.22 },
    operatingHours: { start: '03:00', end: '17:00' }
};

// 广州客户点数据
const guangzhouCustomers = [
    {
        id: 'A01',
        name: '广州酒家（文昌总店）',
        type: '老字号餐厅',
        address: '荔湾区文昌南路',
        region: '荔湾区',
        coordinates: { x: 340, y: 280 },
        geoCoordinates: { lat: 23.12, lon: 113.25 },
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
        coordinates: { x: 320, y: 320 },
        geoCoordinates: { lat: 23.11, lon: 113.24 },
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
        coordinates: { x: 360, y: 300 },
        geoCoordinates: { lat: 23.12, lon: 113.26 },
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
        coordinates: { x: 480, y: 260 },
        geoCoordinates: { lat: 23.13, lon: 113.33 },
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
        coordinates: { x: 520, y: 300 },
        geoCoordinates: { lat: 23.12, lon: 113.32 },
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
        coordinates: { x: 400, y: 380 },
        geoCoordinates: { lat: 23.09, lon: 113.29 },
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
        coordinates: { x: 440, y: 200 },
        geoCoordinates: { lat: 23.16, lon: 113.30 },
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
        coordinates: { x: 420, y: 460 },
        geoCoordinates: { lat: 22.94, lon: 113.36 },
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
        coordinates: { x: 500, y: 280 },
        geoCoordinates: { lat: 23.13, lon: 113.33 },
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
        coordinates: { x: 380, y: 60 },
        geoCoordinates: { lat: 23.39, lon: 113.30 },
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
        coordinates: { x: 620, y: 240 },
        geoCoordinates: { lat: 23.18, lon: 113.48 },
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
        coordinates: { x: 400, y: 280 },
        geoCoordinates: { lat: 23.12, lon: 113.27 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 18,
        unitWeight: 3.0,
        totalWeight: 54.0,
        cargoType: '蔬菜、肉类、小吃原料',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多点分送'
    }
];

// 广州拥堵区域
const guangzhouCongestionZones = [
    {
        id: 'CZ01',
        name: '珠江新城CBD',
        region: {
            topLeft: { x: 480, y: 280 },
            bottomRight: { x: 560, y: 360 }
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
            topLeft: { x: 440, y: 240 },
            bottomRight: { x: 520, y: 300 }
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
            topLeft: { x: 420, y: 200 },
            bottomRight: { x: 460, y: 400 }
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
            topLeft: { x: 320, y: 280 },
            bottomRight: { x: 380, y: 340 }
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
            topLeft: { x: 280, y: 220 },
            bottomRight: { x: 500, y: 260 }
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
    }
];

// 广州限行区域
const guangzhouRestrictedZones = [
    {
        id: 'RZ01',
        name: '环城高速内货车限行区',
        region: {
            topLeft: { x: 280, y: 180 },
            bottomRight: { x: 560, y: 420 }
        },
        timeSlots: ['07:00-22:00'],
        vehicleType: '外地货车及部分货车',
        exception: '市区通行证车辆可通行'
    },
    {
        id: 'RZ02',
        name: '北京路步行街区',
        region: {
            topLeft: { x: 380, y: 260 },
            bottomRight: { x: 420, y: 300 }
        },
        timeSlots: ['09:00-22:00'],
        vehicleType: '货车禁行',
        exception: '早间配送除外'
    }
];

// 广州距离矩阵（单位：公里）
const guangzhouDistanceMatrix = {
    'DC': { 'DC': 0, 'A01': 8.0, 'A02': 10.0, 'A03': 9.0, 'B01': 15.0, 'B02': 18.0, 'B03': 16.0, 'B04': 12.0, 'C01': 25.0, 'C02': 16.0, 'D01': 30.0, 'D02': 35.0, 'E01': 10.0 },
    'A01': { 'DC': 8.0, 'A01': 0, 'A02': 3.0, 'A03': 2.0, 'B01': 10.0, 'B02': 12.0, 'B03': 10.0, 'B04': 8.0, 'C01': 20.0, 'C02': 11.0, 'D01': 35.0, 'D02': 30.0, 'E01': 3.0 },
    'A02': { 'DC': 10.0, 'A01': 3.0, 'A02': 0, 'A03': 2.5, 'B01': 12.0, 'B02': 14.0, 'B03': 8.0, 'B04': 10.0, 'C01': 18.0, 'C02': 13.0, 'D01': 38.0, 'D02': 32.0, 'E01': 4.0 },
    'A03': { 'DC': 9.0, 'A01': 2.0, 'A02': 2.5, 'A03': 0, 'B01': 11.0, 'B02': 13.0, 'B03': 9.0, 'B04': 9.0, 'C01': 19.0, 'C02': 12.0, 'D01': 36.0, 'D02': 31.0, 'E01': 2.5 },
    'B01': { 'DC': 15.0, 'A01': 10.0, 'A02': 12.0, 'A03': 11.0, 'B01': 0, 'B02': 4.0, 'B03': 12.0, 'B04': 6.0, 'C01': 18.0, 'C02': 2.0, 'D01': 32.0, 'D02': 20.0, 'E01': 8.0 },
    'B02': { 'DC': 18.0, 'A01': 12.0, 'A02': 14.0, 'A03': 13.0, 'B01': 4.0, 'B02': 0, 'B03': 10.0, 'B04': 8.0, 'C01': 16.0, 'C02': 3.0, 'D01': 35.0, 'D02': 18.0, 'E01': 10.0 },
    'B03': { 'DC': 16.0, 'A01': 10.0, 'A02': 8.0, 'A03': 9.0, 'B01': 12.0, 'B02': 10.0, 'B03': 0, 'B04': 14.0, 'C01': 12.0, 'C02': 11.0, 'D01': 40.0, 'D02': 28.0, 'E01': 8.0 },
    'B04': { 'DC': 12.0, 'A01': 8.0, 'A02': 10.0, 'A03': 9.0, 'B01': 6.0, 'B02': 8.0, 'B03': 14.0, 'B04': 0, 'C01': 22.0, 'C02': 7.0, 'D01': 28.0, 'D02': 22.0, 'E01': 6.0 },
    'C01': { 'DC': 25.0, 'A01': 20.0, 'A02': 18.0, 'A03': 19.0, 'B01': 18.0, 'B02': 16.0, 'B03': 12.0, 'B04': 22.0, 'C01': 0, 'C02': 17.0, 'D01': 50.0, 'D02': 35.0, 'E01': 18.0 },
    'C02': { 'DC': 16.0, 'A01': 11.0, 'A02': 13.0, 'A03': 12.0, 'B01': 2.0, 'B02': 3.0, 'B03': 11.0, 'B04': 7.0, 'C01': 17.0, 'C02': 0, 'D01': 33.0, 'D02': 19.0, 'E01': 9.0 },
    'D01': { 'DC': 30.0, 'A01': 35.0, 'A02': 38.0, 'A03': 36.0, 'B01': 32.0, 'B02': 35.0, 'B03': 40.0, 'B04': 28.0, 'C01': 50.0, 'C02': 33.0, 'D01': 0, 'D02': 45.0, 'E01': 32.0 },
    'D02': { 'DC': 35.0, 'A01': 30.0, 'A02': 32.0, 'A03': 31.0, 'B01': 20.0, 'B02': 18.0, 'B03': 28.0, 'B04': 22.0, 'C01': 35.0, 'C02': 19.0, 'D01': 45.0, 'D02': 0, 'E01': 28.0 },
    'E01': { 'DC': 10.0, 'A01': 3.0, 'A02': 4.0, 'A03': 2.5, 'B01': 8.0, 'B02': 10.0, 'B03': 8.0, 'B04': 6.0, 'C01': 18.0, 'C02': 9.0, 'D01': 32.0, 'D02': 28.0, 'E01': 0 }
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
