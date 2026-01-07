// 武汉市物流路线规划数据
// 场景：白沙洲农产品批发市场配送至城区各客户

// 武汉配送中心数据
const wuhanDepot = {
    id: 'DC',
    name: '白沙洲农产品物流中心',
    location: '洪山区白沙洲大道',
    coordinates: { x: 380, y: 380 },
    geoCoordinates: { lat: 30.52, lon: 114.28 },
    operatingHours: { start: '04:00', end: '18:00' }
};

// 武汉客户点数据
const wuhanCustomers = [
    {
        id: 'A01',
        name: '中百仓储（武广店）',
        type: '大型超市',
        address: '江汉区解放大道',
        region: '江汉区',
        coordinates: { x: 400, y: 200 },
        geoCoordinates: { lat: 30.59, lon: 114.28 },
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
        address: '江汉区建设大道',
        region: '江汉区',
        coordinates: { x: 420, y: 180 },
        geoCoordinates: { lat: 30.60, lon: 114.27 },
        timeWindow: { start: '05:30', end: '07:30' },
        demand: 15,
        unitWeight: 5.0,
        totalWeight: 75.0,
        cargoType: '高端食材、有机蔬菜、湖北特产',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '走员工通道'
    },
    {
        id: 'A03',
        name: '蔡林记（户部巷店）',
        type: '老字号餐厅',
        address: '武昌区户部巷',
        region: '武昌区',
        coordinates: { x: 440, y: 280 },
        geoCoordinates: { lat: 30.55, lon: 114.30 },
        timeWindow: { start: '05:00', end: '07:00' },
        demand: 10,
        unitWeight: 3.5,
        totalWeight: 35.0,
        cargoType: '面粉、芝麻酱、调料',
        serviceTime: 10,
        priority: '紧急',
        specialRequirements: '早餐备料'
    },
    {
        id: 'B01',
        name: '盒马鲜生（光谷店）',
        type: '新零售超市',
        address: '洪山区光谷广场',
        region: '洪山区',
        coordinates: { x: 540, y: 320 },
        geoCoordinates: { lat: 30.51, lon: 114.40 },
        timeWindow: { start: '05:30', end: '07:00' },
        demand: 24,
        unitWeight: 2.8,
        totalWeight: 67.2,
        cargoType: '蔬菜、水果、海鲜、肉类',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '冷链交接'
    },
    {
        id: 'B02',
        name: '永辉超市（汉口店）',
        type: '生鲜超市',
        address: '江岸区中山大道',
        region: '江岸区',
        coordinates: { x: 460, y: 160 },
        geoCoordinates: { lat: 30.62, lon: 114.30 },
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
        name: '武汉大学食堂',
        type: '高校食堂',
        address: '武昌区珞珈山',
        region: '武昌区',
        coordinates: { x: 500, y: 300 },
        geoCoordinates: { lat: 30.54, lon: 114.36 },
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
        name: '华中科技大学食堂',
        type: '高校食堂',
        address: '洪山区珞喻路',
        region: '洪山区',
        coordinates: { x: 560, y: 280 },
        geoCoordinates: { lat: 30.51, lon: 114.42 },
        timeWindow: { start: '05:00', end: '06:30' },
        demand: 50,
        unitWeight: 4.0,
        totalWeight: 200.0,
        cargoType: '蔬菜、肉类、豆制品、米面',
        serviceTime: 30,
        priority: '最紧急',
        specialRequirements: '须最早送达，多食堂分送'
    },
    {
        id: 'C01',
        name: '美团买菜（汉阳仓）',
        type: '前置仓',
        address: '汉阳区钟家村',
        region: '汉阳区',
        coordinates: { x: 300, y: 240 },
        geoCoordinates: { lat: 30.55, lon: 114.22 },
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
        name: '楚河汉街餐饮区',
        type: '商业综合体',
        address: '武昌区楚河汉街',
        region: '武昌区',
        coordinates: { x: 480, y: 320 },
        geoCoordinates: { lat: 30.55, lon: 114.35 },
        timeWindow: { start: '08:00', end: '10:00' },
        demand: 18,
        unitWeight: 3.5,
        totalWeight: 63.0,
        cargoType: '蔬菜、肉类、调料',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多店分送'
    },
    {
        id: 'D01',
        name: '天河机场员工餐厅',
        type: '企业食堂',
        address: '黄陂区天河机场',
        region: '黄陂区',
        coordinates: { x: 420, y: 40 },
        geoCoordinates: { lat: 30.78, lon: 114.21 },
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
        name: '东风汽车食堂',
        type: '企业食堂',
        address: '经开区东风大道',
        region: '经开区',
        coordinates: { x: 280, y: 320 },
        geoCoordinates: { lat: 30.48, lon: 114.18 },
        timeWindow: { start: '06:00', end: '07:30' },
        demand: 38,
        unitWeight: 3.8,
        totalWeight: 144.4,
        cargoType: '蔬菜、肉类、豆制品',
        serviceTime: 20,
        priority: '紧急',
        specialRequirements: '需预约入园'
    },
    {
        id: 'E01',
        name: '江汉路步行街餐饮',
        type: '餐饮集群',
        address: '江汉区江汉路',
        region: '江汉区',
        coordinates: { x: 420, y: 220 },
        geoCoordinates: { lat: 30.58, lon: 114.29 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 16,
        unitWeight: 3.0,
        totalWeight: 48.0,
        cargoType: '蔬菜、肉类、小吃原料',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多点分送'
    }
];

// 武汉拥堵区域
const wuhanCongestionZones = [
    {
        id: 'CZ01',
        name: '武广商圈',
        region: {
            topLeft: { x: 380, y: 180 },
            bottomRight: { x: 460, y: 240 }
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
        name: '光谷广场',
        region: {
            topLeft: { x: 500, y: 280 },
            bottomRight: { x: 580, y: 360 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '08:00',
                end: '10:00',
                level: '严重拥堵',
                speedFactor: 0.25,
                description: '科技园区+商业区'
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
        reason: '科技商业区'
    },
    {
        id: 'CZ03',
        name: '长江大桥',
        region: {
            topLeft: { x: 380, y: 260 },
            bottomRight: { x: 440, y: 300 }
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
        name: '二七路',
        region: {
            topLeft: { x: 420, y: 160 },
            bottomRight: { x: 480, y: 200 }
        },
        timeSlots: [
            {
                period: '全天',
                start: '09:00',
                end: '21:00',
                level: '缓行',
                speedFactor: 0.6,
                description: '老城区道路'
            }
        ],
        reason: '老城商业区'
    },
    {
        id: 'CZ05',
        name: '珞喻路',
        region: {
            topLeft: { x: 480, y: 280 },
            bottomRight: { x: 580, y: 320 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:30',
                end: '09:00',
                level: '拥堵',
                speedFactor: 0.5,
                description: '高校区上课高峰'
            }
        ],
        reason: '高校密集区'
    }
];

// 武汉限行区域
const wuhanRestrictedZones = [
    {
        id: 'RZ01',
        name: '长江大桥及隧道',
        region: {
            topLeft: { x: 380, y: 260 },
            bottomRight: { x: 440, y: 300 }
        },
        timeSlots: ['07:00-22:00'],
        vehicleType: '外地货车及黄牌货车',
        exception: '绿色通行证除外'
    },
    {
        id: 'RZ02',
        name: '江汉路步行街区',
        region: {
            topLeft: { x: 400, y: 200 },
            bottomRight: { x: 440, y: 240 }
        },
        timeSlots: ['09:00-22:00'],
        vehicleType: '货车禁行',
        exception: '早间配送除外'
    }
];

// 武汉距离矩阵（单位：公里）
const wuhanDistanceMatrix = {
    'DC': { 'DC': 0, 'A01': 10.0, 'A02': 12.0, 'A03': 8.0, 'B01': 15.0, 'B02': 14.0, 'B03': 12.0, 'B04': 18.0, 'C01': 12.0, 'C02': 10.0, 'D01': 35.0, 'D02': 14.0, 'E01': 11.0 },
    'A01': { 'DC': 10.0, 'A01': 0, 'A02': 3.0, 'A03': 6.0, 'B01': 15.0, 'B02': 5.0, 'B03': 10.0, 'B04': 18.0, 'C01': 8.0, 'C02': 12.0, 'D01': 25.0, 'D02': 16.0, 'E01': 2.5 },
    'A02': { 'DC': 12.0, 'A01': 3.0, 'A02': 0, 'A03': 8.0, 'B01': 18.0, 'B02': 4.0, 'B03': 12.0, 'B04': 20.0, 'C01': 10.0, 'C02': 14.0, 'D01': 22.0, 'D02': 18.0, 'E01': 3.5 },
    'A03': { 'DC': 8.0, 'A01': 6.0, 'A02': 8.0, 'A03': 0, 'B01': 12.0, 'B02': 10.0, 'B03': 6.0, 'B04': 14.0, 'C01': 12.0, 'C02': 5.0, 'D01': 30.0, 'D02': 15.0, 'E01': 5.0 },
    'B01': { 'DC': 15.0, 'A01': 15.0, 'A02': 18.0, 'A03': 12.0, 'B01': 0, 'B02': 20.0, 'B03': 8.0, 'B04': 5.0, 'C01': 22.0, 'C02': 6.0, 'D01': 40.0, 'D02': 25.0, 'E01': 16.0 },
    'B02': { 'DC': 14.0, 'A01': 5.0, 'A02': 4.0, 'A03': 10.0, 'B01': 20.0, 'B02': 0, 'B03': 14.0, 'B04': 22.0, 'C01': 12.0, 'C02': 16.0, 'D01': 20.0, 'D02': 20.0, 'E01': 4.0 },
    'B03': { 'DC': 12.0, 'A01': 10.0, 'A02': 12.0, 'A03': 6.0, 'B01': 8.0, 'B02': 14.0, 'B03': 0, 'B04': 10.0, 'C01': 18.0, 'C02': 4.0, 'D01': 35.0, 'D02': 20.0, 'E01': 10.0 },
    'B04': { 'DC': 18.0, 'A01': 18.0, 'A02': 20.0, 'A03': 14.0, 'B01': 5.0, 'B02': 22.0, 'B03': 10.0, 'B04': 0, 'C01': 25.0, 'C02': 8.0, 'D01': 42.0, 'D02': 28.0, 'E01': 18.0 },
    'C01': { 'DC': 12.0, 'A01': 8.0, 'A02': 10.0, 'A03': 12.0, 'B01': 22.0, 'B02': 12.0, 'B03': 18.0, 'B04': 25.0, 'C01': 0, 'C02': 18.0, 'D01': 30.0, 'D02': 10.0, 'E01': 9.0 },
    'C02': { 'DC': 10.0, 'A01': 12.0, 'A02': 14.0, 'A03': 5.0, 'B01': 6.0, 'B02': 16.0, 'B03': 4.0, 'B04': 8.0, 'C01': 18.0, 'C02': 0, 'D01': 38.0, 'D02': 18.0, 'E01': 12.0 },
    'D01': { 'DC': 35.0, 'A01': 25.0, 'A02': 22.0, 'A03': 30.0, 'B01': 40.0, 'B02': 20.0, 'B03': 35.0, 'B04': 42.0, 'C01': 30.0, 'C02': 38.0, 'D01': 0, 'D02': 40.0, 'E01': 24.0 },
    'D02': { 'DC': 14.0, 'A01': 16.0, 'A02': 18.0, 'A03': 15.0, 'B01': 25.0, 'B02': 20.0, 'B03': 20.0, 'B04': 28.0, 'C01': 10.0, 'C02': 18.0, 'D01': 40.0, 'D02': 0, 'E01': 16.0 },
    'E01': { 'DC': 11.0, 'A01': 2.5, 'A02': 3.5, 'A03': 5.0, 'B01': 16.0, 'B02': 4.0, 'B03': 10.0, 'B04': 18.0, 'C01': 9.0, 'C02': 12.0, 'D01': 24.0, 'D02': 16.0, 'E01': 0 }
};

// 武汉车辆配置
const wuhanVehicleConfig = {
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

// 武汉速度配置
const wuhanSpeedConfig = {
    normal: 30,
    slow: 22.5,
    congested: 15,
    severe: 7.5
};

// 导出武汉数据
window.WuhanData = {
    depot: wuhanDepot,
    customers: wuhanCustomers,
    congestionZones: wuhanCongestionZones,
    restrictedZones: wuhanRestrictedZones,
    distanceMatrix: wuhanDistanceMatrix,
    vehicleConfig: wuhanVehicleConfig,
    speedConfig: wuhanSpeedConfig,
    mapConfig: {
        center: [30.59, 114.30],
        zoom: 11,
        name: '武汉市'
    }
};
