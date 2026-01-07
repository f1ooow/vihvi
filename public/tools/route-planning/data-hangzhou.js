// 杭州市物流路线规划数据
// 场景：勾庄农产品批发市场配送至城区各客户

// 杭州配送中心数据
const hangzhouDepot = {
    id: 'DC',
    name: '勾庄农产品物流中心',
    location: '余杭区勾庄街道',
    coordinates: { x: 350, y: 100 },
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
        coordinates: { x: 380, y: 280 },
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
        coordinates: { x: 340, y: 320 },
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
        coordinates: { x: 320, y: 260 },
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
        coordinates: { x: 420, y: 260 },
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
        coordinates: { x: 280, y: 220 },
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
        coordinates: { x: 260, y: 280 },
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
        coordinates: { x: 360, y: 180 },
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
        coordinates: { x: 420, y: 380 },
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
        coordinates: { x: 360, y: 300 },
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
        coordinates: { x: 540, y: 420 },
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
        coordinates: { x: 220, y: 160 },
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
        coordinates: { x: 400, y: 320 },
        geoCoordinates: { lat: 30.24, lon: 120.17 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 16,
        unitWeight: 3.0,
        totalWeight: 48.0,
        cargoType: '蔬菜、肉类、杭帮菜原料',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多点分送'
    }
];

// 杭州拥堵区域
const hangzhouCongestionZones = [
    {
        id: 'CZ01',
        name: '武林商圈',
        region: {
            topLeft: { x: 340, y: 200 },
            bottomRight: { x: 420, y: 280 }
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
            topLeft: { x: 280, y: 260 },
            bottomRight: { x: 380, y: 360 }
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
            topLeft: { x: 240, y: 200 },
            bottomRight: { x: 320, y: 260 }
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
            topLeft: { x: 440, y: 300 },
            bottomRight: { x: 520, y: 380 }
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
            topLeft: { x: 380, y: 180 },
            bottomRight: { x: 420, y: 380 }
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

// 杭州限行区域
const hangzhouRestrictedZones = [
    {
        id: 'RZ01',
        name: '西湖景区限行区',
        region: {
            topLeft: { x: 280, y: 260 },
            bottomRight: { x: 380, y: 360 }
        },
        timeSlots: ['08:30-17:00'],
        vehicleType: '外地小客车及货车',
        exception: '通行证车辆除外'
    },
    {
        id: 'RZ02',
        name: '主城区货车限行',
        region: {
            topLeft: { x: 240, y: 160 },
            bottomRight: { x: 480, y: 400 }
        },
        timeSlots: ['07:00-09:00', '16:30-18:30'],
        vehicleType: '货车高峰限行',
        exception: '绿色通行证除外'
    }
];

// 杭州距离矩阵（单位：公里）
const hangzhouDistanceMatrix = {
    'DC': { 'DC': 0, 'A01': 18.0, 'A02': 20.0, 'A03': 19.0, 'B01': 16.0, 'B02': 15.0, 'B03': 17.0, 'B04': 10.0, 'C01': 25.0, 'C02': 19.0, 'D01': 45.0, 'D02': 12.0, 'E01': 20.0 },
    'A01': { 'DC': 18.0, 'A01': 0, 'A02': 3.0, 'A03': 4.0, 'B01': 3.0, 'B02': 6.0, 'B03': 5.0, 'B04': 8.0, 'C01': 10.0, 'C02': 2.0, 'D01': 30.0, 'D02': 18.0, 'E01': 3.0 },
    'A02': { 'DC': 20.0, 'A01': 3.0, 'A02': 0, 'A03': 2.5, 'B01': 5.0, 'B02': 5.0, 'B03': 3.0, 'B04': 10.0, 'C01': 12.0, 'C02': 2.5, 'D01': 32.0, 'D02': 20.0, 'E01': 4.0 },
    'A03': { 'DC': 19.0, 'A01': 4.0, 'A02': 2.5, 'A03': 0, 'B01': 6.0, 'B02': 4.0, 'B03': 2.0, 'B04': 9.0, 'C01': 14.0, 'C02': 4.0, 'D01': 34.0, 'D02': 18.0, 'E01': 5.0 },
    'B01': { 'DC': 16.0, 'A01': 3.0, 'A02': 5.0, 'A03': 6.0, 'B01': 0, 'B02': 8.0, 'B03': 7.0, 'B04': 6.0, 'C01': 12.0, 'C02': 4.0, 'D01': 28.0, 'D02': 20.0, 'E01': 4.0 },
    'B02': { 'DC': 15.0, 'A01': 6.0, 'A02': 5.0, 'A03': 4.0, 'B01': 8.0, 'B02': 0, 'B03': 3.0, 'B04': 8.0, 'C01': 16.0, 'C02': 6.0, 'D01': 36.0, 'D02': 10.0, 'E01': 7.0 },
    'B03': { 'DC': 17.0, 'A01': 5.0, 'A02': 3.0, 'A03': 2.0, 'B01': 7.0, 'B02': 3.0, 'B03': 0, 'B04': 10.0, 'C01': 15.0, 'C02': 5.0, 'D01': 35.0, 'D02': 15.0, 'E01': 6.0 },
    'B04': { 'DC': 10.0, 'A01': 8.0, 'A02': 10.0, 'A03': 9.0, 'B01': 6.0, 'B02': 8.0, 'B03': 10.0, 'B04': 0, 'C01': 18.0, 'C02': 9.0, 'D01': 38.0, 'D02': 15.0, 'E01': 10.0 },
    'C01': { 'DC': 25.0, 'A01': 10.0, 'A02': 12.0, 'A03': 14.0, 'B01': 12.0, 'B02': 16.0, 'B03': 15.0, 'B04': 18.0, 'C01': 0, 'C02': 10.0, 'D01': 22.0, 'D02': 30.0, 'E01': 8.0 },
    'C02': { 'DC': 19.0, 'A01': 2.0, 'A02': 2.5, 'A03': 4.0, 'B01': 4.0, 'B02': 6.0, 'B03': 5.0, 'B04': 9.0, 'C01': 10.0, 'C02': 0, 'D01': 30.0, 'D02': 19.0, 'E01': 2.0 },
    'D01': { 'DC': 45.0, 'A01': 30.0, 'A02': 32.0, 'A03': 34.0, 'B01': 28.0, 'B02': 36.0, 'B03': 35.0, 'B04': 38.0, 'C01': 22.0, 'C02': 30.0, 'D01': 0, 'D02': 50.0, 'E01': 28.0 },
    'D02': { 'DC': 12.0, 'A01': 18.0, 'A02': 20.0, 'A03': 18.0, 'B01': 20.0, 'B02': 10.0, 'B03': 15.0, 'B04': 15.0, 'C01': 30.0, 'C02': 19.0, 'D01': 50.0, 'D02': 0, 'E01': 20.0 },
    'E01': { 'DC': 20.0, 'A01': 3.0, 'A02': 4.0, 'A03': 5.0, 'B01': 4.0, 'B02': 7.0, 'B03': 6.0, 'B04': 10.0, 'C01': 8.0, 'C02': 2.0, 'D01': 28.0, 'D02': 20.0, 'E01': 0 }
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
