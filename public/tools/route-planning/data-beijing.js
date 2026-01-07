// 北京市物流路线规划数据
// 场景：新发地农产品批发市场配送至城区各客户

// 北京配送中心数据
const beijingDepot = {
    id: 'DC',
    name: '新发地农产品物流中心',
    location: '丰台区新发地批发市场',
    coordinates: { x: 350, y: 420 },
    geoCoordinates: { lat: 39.80, lon: 116.30 },
    operatingHours: { start: '04:00', end: '18:00' }
};

// 北京客户点数据
const beijingCustomers = [
    {
        id: 'A01',
        name: '物美超市（西单店）',
        type: '大型超市',
        address: '西城区西单北大街',
        region: '西城区',
        coordinates: { x: 380, y: 180 },
        geoCoordinates: { lat: 39.91, lon: 116.37 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 18,
        unitWeight: 3.0,
        totalWeight: 54.0,
        cargoType: '蔬菜、水果、肉类',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '须在开门前送达'
    },
    {
        id: 'A02',
        name: '北京饭店',
        type: '星级酒店',
        address: '东城区东长安街33号',
        region: '东城区',
        coordinates: { x: 480, y: 200 },
        geoCoordinates: { lat: 39.91, lon: 116.42 },
        timeWindow: { start: '07:00', end: '09:00' },
        demand: 12,
        unitWeight: 5.0,
        totalWeight: 60.0,
        cargoType: '高端海鲜、有机蔬菜、进口水果',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '走员工通道，需验收签字'
    },
    {
        id: 'A03',
        name: '全聚德（前门店）',
        type: '高端餐厅',
        address: '东城区前门大街',
        region: '东城区',
        coordinates: { x: 440, y: 260 },
        geoCoordinates: { lat: 39.90, lon: 116.40 },
        timeWindow: { start: '08:00', end: '10:00' },
        demand: 10,
        unitWeight: 4.5,
        totalWeight: 45.0,
        cargoType: '鲜鸭、蔬菜、调料',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '需验收称重'
    },
    {
        id: 'B01',
        name: '盒马鲜生（望京店）',
        type: '新零售超市',
        address: '朝阳区望京SOHO',
        region: '朝阳区',
        coordinates: { x: 620, y: 120 },
        geoCoordinates: { lat: 40.00, lon: 116.48 },
        timeWindow: { start: '05:30', end: '07:00' },
        demand: 22,
        unitWeight: 2.8,
        totalWeight: 61.6,
        cargoType: '蔬菜、水果、海鲜、肉类',
        serviceTime: 15,
        priority: '最紧急',
        specialRequirements: '须最早送达，有冷链交接要求'
    },
    {
        id: 'B02',
        name: '永辉超市（国贸店）',
        type: '生鲜超市',
        address: '朝阳区国贸商城B1',
        region: '朝阳区',
        coordinates: { x: 580, y: 220 },
        geoCoordinates: { lat: 39.91, lon: 116.46 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 16,
        unitWeight: 3.2,
        totalWeight: 51.2,
        cargoType: '蔬菜、水果、肉类、水产',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: '地下卸货口'
    },
    {
        id: 'B03',
        name: '清华大学食堂',
        type: '高校食堂',
        address: '海淀区清华园',
        region: '海淀区',
        coordinates: { x: 380, y: 60 },
        geoCoordinates: { lat: 40.00, lon: 116.33 },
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
        name: '北大食堂',
        type: '高校食堂',
        address: '海淀区颐和园路',
        region: '海淀区',
        coordinates: { x: 320, y: 80 },
        geoCoordinates: { lat: 39.99, lon: 116.31 },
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
        name: '京东七鲜超市（丰台店）',
        type: '新零售超市',
        address: '丰台区丽泽商务区',
        region: '丰台区',
        coordinates: { x: 280, y: 320 },
        geoCoordinates: { lat: 39.87, lon: 116.32 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 14,
        unitWeight: 2.5,
        totalWeight: 35.0,
        cargoType: '蔬菜、水果、海鲜',
        serviceTime: 15,
        priority: '紧急',
        specialRequirements: ''
    },
    {
        id: 'C02',
        name: '便宜坊（方庄店）',
        type: '老字号餐厅',
        address: '丰台区方庄路',
        region: '丰台区',
        coordinates: { x: 480, y: 380 },
        geoCoordinates: { lat: 39.85, lon: 116.43 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 8,
        unitWeight: 4.8,
        totalWeight: 38.4,
        cargoType: '鲜鸭、蔬菜、调料',
        serviceTime: 10,
        priority: '一般',
        specialRequirements: ''
    },
    {
        id: 'D01',
        name: '首都机场员工餐厅',
        type: '企业食堂',
        address: '顺义区首都机场T3',
        region: '顺义区',
        coordinates: { x: 700, y: 50 },
        geoCoordinates: { lat: 40.08, lon: 116.60 },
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
        name: '华为北研所食堂',
        type: '企业食堂',
        address: '海淀区上地信息路',
        region: '海淀区',
        coordinates: { x: 280, y: 40 },
        geoCoordinates: { lat: 40.04, lon: 116.30 },
        timeWindow: { start: '06:00', end: '07:30' },
        demand: 28,
        unitWeight: 3.8,
        totalWeight: 106.4,
        cargoType: '蔬菜、肉类、豆制品',
        serviceTime: 20,
        priority: '紧急',
        specialRequirements: '需预约入园'
    },
    {
        id: 'E01',
        name: '三里屯太古里餐饮区',
        type: '餐饮集群',
        address: '朝阳区三里屯路',
        region: '朝阳区',
        coordinates: { x: 540, y: 180 },
        geoCoordinates: { lat: 39.94, lon: 116.45 },
        timeWindow: { start: '10:00', end: '12:00' },
        demand: 15,
        unitWeight: 3.0,
        totalWeight: 45.0,
        cargoType: '蔬菜、肉类、进口食材',
        serviceTime: 15,
        priority: '一般',
        specialRequirements: '多点分送'
    }
];

// 北京拥堵区域
const beijingCongestionZones = [
    {
        id: 'CZ01',
        name: '国贸CBD拥堵区',
        region: {
            topLeft: { x: 540, y: 180 },
            bottomRight: { x: 620, y: 260 }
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
        name: '西直门立交拥堵区',
        region: {
            topLeft: { x: 300, y: 120 },
            bottomRight: { x: 380, y: 180 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:00',
                end: '09:00',
                level: '拥堵',
                speedFactor: 0.5,
                description: '交通枢纽，车速10-20km/h'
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
        reason: '交通枢纽'
    },
    {
        id: 'CZ03',
        name: '望京拥堵区',
        region: {
            topLeft: { x: 580, y: 80 },
            bottomRight: { x: 660, y: 160 }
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
        reason: '科技园区'
    },
    {
        id: 'CZ04',
        name: '中关村拥堵区',
        region: {
            topLeft: { x: 280, y: 60 },
            bottomRight: { x: 380, y: 140 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '08:00',
                end: '10:00',
                level: '拥堵',
                speedFactor: 0.5,
                description: '高校+科技园区'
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
        reason: '高校科技区'
    },
    {
        id: 'CZ05',
        name: '长安街沿线',
        region: {
            topLeft: { x: 380, y: 190 },
            bottomRight: { x: 520, y: 230 }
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

// 北京限行区域
const beijingRestrictedZones = [
    {
        id: 'RZ01',
        name: '五环内货车限行区',
        region: {
            topLeft: { x: 200, y: 40 },
            bottomRight: { x: 650, y: 400 }
        },
        timeSlots: ['06:00-23:00'],
        vehicleType: '黄标车及部分货车',
        exception: '绿色通行证车辆可通行'
    },
    {
        id: 'RZ02',
        name: '长安街禁行区',
        region: {
            topLeft: { x: 380, y: 195 },
            bottomRight: { x: 520, y: 225 }
        },
        timeSlots: ['00:00-24:00'],
        vehicleType: '货车全天禁行',
        exception: '需绕行二环或三环'
    }
];

// 北京距离矩阵（单位：公里）
const beijingDistanceMatrix = {
    'DC': { 'DC': 0, 'A01': 12.5, 'A02': 15.0, 'A03': 13.0, 'B01': 25.0, 'B02': 18.0, 'B03': 22.0, 'B04': 20.0, 'C01': 8.0, 'C02': 10.0, 'D01': 45.0, 'D02': 25.0, 'E01': 16.0 },
    'A01': { 'DC': 12.5, 'A01': 0, 'A02': 4.0, 'A03': 3.5, 'B01': 18.0, 'B02': 8.0, 'B03': 12.0, 'B04': 10.0, 'C01': 8.0, 'C02': 12.0, 'D01': 38.0, 'D02': 15.0, 'E01': 6.0 },
    'A02': { 'DC': 15.0, 'A01': 4.0, 'A02': 0, 'A03': 2.5, 'B01': 15.0, 'B02': 5.0, 'B03': 14.0, 'B04': 12.0, 'C01': 10.0, 'C02': 8.0, 'D01': 35.0, 'D02': 18.0, 'E01': 4.0 },
    'A03': { 'DC': 13.0, 'A01': 3.5, 'A02': 2.5, 'A03': 0, 'B01': 16.0, 'B02': 6.0, 'B03': 13.0, 'B04': 11.0, 'C01': 9.0, 'C02': 6.0, 'D01': 36.0, 'D02': 17.0, 'E01': 5.0 },
    'B01': { 'DC': 25.0, 'A01': 18.0, 'A02': 15.0, 'A03': 16.0, 'B01': 0, 'B02': 10.0, 'B03': 15.0, 'B04': 18.0, 'C01': 20.0, 'C02': 18.0, 'D01': 22.0, 'D02': 20.0, 'E01': 8.0 },
    'B02': { 'DC': 18.0, 'A01': 8.0, 'A02': 5.0, 'A03': 6.0, 'B01': 10.0, 'B02': 0, 'B03': 16.0, 'B04': 14.0, 'C01': 12.0, 'C02': 10.0, 'D01': 30.0, 'D02': 20.0, 'E01': 3.0 },
    'B03': { 'DC': 22.0, 'A01': 12.0, 'A02': 14.0, 'A03': 13.0, 'B01': 15.0, 'B02': 16.0, 'B03': 0, 'B04': 3.0, 'C01': 18.0, 'C02': 22.0, 'D01': 42.0, 'D02': 8.0, 'E01': 14.0 },
    'B04': { 'DC': 20.0, 'A01': 10.0, 'A02': 12.0, 'A03': 11.0, 'B01': 18.0, 'B02': 14.0, 'B03': 3.0, 'B04': 0, 'C01': 16.0, 'C02': 20.0, 'D01': 44.0, 'D02': 6.0, 'E01': 12.0 },
    'C01': { 'DC': 8.0, 'A01': 8.0, 'A02': 10.0, 'A03': 9.0, 'B01': 20.0, 'B02': 12.0, 'B03': 18.0, 'B04': 16.0, 'C01': 0, 'C02': 12.0, 'D01': 40.0, 'D02': 22.0, 'E01': 10.0 },
    'C02': { 'DC': 10.0, 'A01': 12.0, 'A02': 8.0, 'A03': 6.0, 'B01': 18.0, 'B02': 10.0, 'B03': 22.0, 'B04': 20.0, 'C01': 12.0, 'C02': 0, 'D01': 38.0, 'D02': 24.0, 'E01': 8.0 },
    'D01': { 'DC': 45.0, 'A01': 38.0, 'A02': 35.0, 'A03': 36.0, 'B01': 22.0, 'B02': 30.0, 'B03': 42.0, 'B04': 44.0, 'C01': 40.0, 'C02': 38.0, 'D01': 0, 'D02': 45.0, 'E01': 28.0 },
    'D02': { 'DC': 25.0, 'A01': 15.0, 'A02': 18.0, 'A03': 17.0, 'B01': 20.0, 'B02': 20.0, 'B03': 8.0, 'B04': 6.0, 'C01': 22.0, 'C02': 24.0, 'D01': 45.0, 'D02': 0, 'E01': 18.0 },
    'E01': { 'DC': 16.0, 'A01': 6.0, 'A02': 4.0, 'A03': 5.0, 'B01': 8.0, 'B02': 3.0, 'B03': 14.0, 'B04': 12.0, 'C01': 10.0, 'C02': 8.0, 'D01': 28.0, 'D02': 18.0, 'E01': 0 }
};

// 北京车辆配置
const beijingVehicleConfig = {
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

// 北京速度配置
const beijingSpeedConfig = {
    normal: 30,
    slow: 22.5,
    congested: 15,
    severe: 7.5
};

// 导出北京数据
window.BeijingData = {
    depot: beijingDepot,
    customers: beijingCustomers,
    congestionZones: beijingCongestionZones,
    restrictedZones: beijingRestrictedZones,
    distanceMatrix: beijingDistanceMatrix,
    vehicleConfig: beijingVehicleConfig,
    speedConfig: beijingSpeedConfig,
    mapConfig: {
        center: [39.9, 116.4],
        zoom: 11,
        name: '北京市'
    }
};
