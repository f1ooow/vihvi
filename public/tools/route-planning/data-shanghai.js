// 上海市物流路线规划数据
// 场景：江杨农产品批发市场配送至城区各客户

// 上海配送中心数据
const shanghaiDepot = {
    id: 'DC',
    name: '江杨农产品物流中心',
    location: '宝山区江杨北路',
    coordinates: { x: 400, y: 80 },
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
        coordinates: { x: 380, y: 280 },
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
        coordinates: { x: 480, y: 300 },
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
        coordinates: { x: 460, y: 340 },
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
        coordinates: { x: 580, y: 320 },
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
        coordinates: { x: 540, y: 280 },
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
        coordinates: { x: 520, y: 140 },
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
        coordinates: { x: 320, y: 440 },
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
        coordinates: { x: 340, y: 360 },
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
        coordinates: { x: 280, y: 260 },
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
        coordinates: { x: 700, y: 380 },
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
        coordinates: { x: 620, y: 400 },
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
        coordinates: { x: 440, y: 320 },
        geoCoordinates: { lat: 31.22, lon: 121.47 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 18,
        unitWeight: 3.0,
        totalWeight: 54.0,
        cargoType: '蔬菜、肉类、进口食材',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多点分送'
    }
];

// 上海拥堵区域
const shanghaiCongestionZones = [
    {
        id: 'CZ01',
        name: '陆家嘴金融区',
        region: {
            topLeft: { x: 500, y: 260 },
            bottomRight: { x: 580, y: 340 }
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
            topLeft: { x: 380, y: 280 },
            bottomRight: { x: 460, y: 340 }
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
            topLeft: { x: 300, y: 340 },
            bottomRight: { x: 380, y: 400 }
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
            topLeft: { x: 480, y: 100 },
            bottomRight: { x: 560, y: 180 }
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
            topLeft: { x: 260, y: 260 },
            bottomRight: { x: 480, y: 300 }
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

// 上海限行区域
const shanghaiRestrictedZones = [
    {
        id: 'RZ01',
        name: '内环内货车限行区',
        region: {
            topLeft: { x: 320, y: 240 },
            bottomRight: { x: 520, y: 380 }
        },
        timeSlots: ['07:00-20:00'],
        vehicleType: '外牌货车及部分货车',
        exception: '市区通行证车辆可通行'
    },
    {
        id: 'RZ02',
        name: '外滩核心区',
        region: {
            topLeft: { x: 460, y: 280 },
            bottomRight: { x: 500, y: 340 }
        },
        timeSlots: ['00:00-24:00'],
        vehicleType: '大型货车全天禁行',
        exception: '需绕行'
    }
];

// 上海距离矩阵（单位：公里）
const shanghaiDistanceMatrix = {
    'DC': { 'DC': 0, 'A01': 18.0, 'A02': 20.0, 'A03': 21.0, 'B01': 25.0, 'B02': 22.0, 'B03': 12.0, 'B04': 40.0, 'C01': 25.0, 'C02': 20.0, 'D01': 55.0, 'D02': 35.0, 'E01': 20.0 },
    'A01': { 'DC': 18.0, 'A01': 0, 'A02': 3.5, 'A03': 4.0, 'B01': 8.0, 'B02': 6.0, 'B03': 10.0, 'B04': 22.0, 'C01': 8.0, 'C02': 4.0, 'D01': 40.0, 'D02': 20.0, 'E01': 3.0 },
    'A02': { 'DC': 20.0, 'A01': 3.5, 'A02': 0, 'A03': 2.0, 'B01': 5.0, 'B02': 4.0, 'B03': 12.0, 'B04': 24.0, 'C01': 10.0, 'C02': 6.0, 'D01': 38.0, 'D02': 18.0, 'E01': 2.5 },
    'A03': { 'DC': 21.0, 'A01': 4.0, 'A02': 2.0, 'A03': 0, 'B01': 6.0, 'B02': 5.0, 'B03': 13.0, 'B04': 23.0, 'C01': 9.0, 'C02': 7.0, 'D01': 40.0, 'D02': 20.0, 'E01': 1.5 },
    'B01': { 'DC': 25.0, 'A01': 8.0, 'A02': 5.0, 'A03': 6.0, 'B01': 0, 'B02': 3.0, 'B03': 15.0, 'B04': 28.0, 'C01': 14.0, 'C02': 12.0, 'D01': 35.0, 'D02': 12.0, 'E01': 5.0 },
    'B02': { 'DC': 22.0, 'A01': 6.0, 'A02': 4.0, 'A03': 5.0, 'B01': 3.0, 'B02': 0, 'B03': 14.0, 'B04': 26.0, 'C01': 12.0, 'C02': 10.0, 'D01': 38.0, 'D02': 15.0, 'E01': 4.0 },
    'B03': { 'DC': 12.0, 'A01': 10.0, 'A02': 12.0, 'A03': 13.0, 'B01': 15.0, 'B02': 14.0, 'B03': 0, 'B04': 35.0, 'C01': 18.0, 'C02': 14.0, 'D01': 50.0, 'D02': 25.0, 'E01': 12.0 },
    'B04': { 'DC': 40.0, 'A01': 22.0, 'A02': 24.0, 'A03': 23.0, 'B01': 28.0, 'B02': 26.0, 'B03': 35.0, 'B04': 0, 'C01': 15.0, 'C02': 18.0, 'D01': 55.0, 'D02': 30.0, 'E01': 22.0 },
    'C01': { 'DC': 25.0, 'A01': 8.0, 'A02': 10.0, 'A03': 9.0, 'B01': 14.0, 'B02': 12.0, 'B03': 18.0, 'B04': 15.0, 'C01': 0, 'C02': 8.0, 'D01': 45.0, 'D02': 25.0, 'E01': 8.0 },
    'C02': { 'DC': 20.0, 'A01': 4.0, 'A02': 6.0, 'A03': 7.0, 'B01': 12.0, 'B02': 10.0, 'B03': 14.0, 'B04': 18.0, 'C01': 8.0, 'C02': 0, 'D01': 48.0, 'D02': 28.0, 'E01': 6.0 },
    'D01': { 'DC': 55.0, 'A01': 40.0, 'A02': 38.0, 'A03': 40.0, 'B01': 35.0, 'B02': 38.0, 'B03': 50.0, 'B04': 55.0, 'C01': 45.0, 'C02': 48.0, 'D01': 0, 'D02': 25.0, 'E01': 38.0 },
    'D02': { 'DC': 35.0, 'A01': 20.0, 'A02': 18.0, 'A03': 20.0, 'B01': 12.0, 'B02': 15.0, 'B03': 25.0, 'B04': 30.0, 'C01': 25.0, 'C02': 28.0, 'D01': 25.0, 'D02': 0, 'E01': 18.0 },
    'E01': { 'DC': 20.0, 'A01': 3.0, 'A02': 2.5, 'A03': 1.5, 'B01': 5.0, 'B02': 4.0, 'B03': 12.0, 'B04': 22.0, 'C01': 8.0, 'C02': 6.0, 'D01': 38.0, 'D02': 18.0, 'E01': 0 }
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
