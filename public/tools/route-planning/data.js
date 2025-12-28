// 物流路线规划仿真系统 - 数据文件

// 配送中心数据
const depot = {
    id: 'DC',
    name: '绿鲜源物流中心',
    location: '龙文区蓝田工业园区',
    coordinates: { x: 180, y: 350 },
    operatingHours: { start: '05:30', end: '20:00' }
};

// 客户点数据 - 坐标已优化适配Canvas显示
const customers = [
    {
        id: 'A01',
        name: '鲜美生活超市（新华店）',
        type: '生鲜超市',
        address: '新华西路126号',
        region: '芗城北',
        coordinates: { x: 380, y: 80 },
        timeWindow: { start: '06:00', end: '08:00' },
        demand: 15,
        serviceTime: 10,
        priority: '紧急',
        specialRequirements: '须在早市前送达'
    },
    {
        id: 'A02',
        name: '闽南人家酒楼',
        type: '高端餐厅',
        address: '延安北路88号',
        region: '芗城北',
        coordinates: { x: 480, y: 100 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 12,
        serviceTime: 10,
        priority: '一般',
        specialRequirements: '需验收签字'
    },
    {
        id: 'A03',
        name: '绿叶菜馆',
        type: '餐饮店',
        address: '胜利东路256号',
        region: '芗城北',
        coordinates: { x: 580, y: 70 },
        timeWindow: { start: '07:00', end: '09:00' },
        demand: 8,
        serviceTime: 10,
        priority: '紧急',
        specialRequirements: '避开上学高峰'
    },
    {
        id: 'A04',
        name: '佳乐福超市（丹霞店）',
        type: '生鲜超市',
        address: '丹霞路45号',
        region: '芗城北',
        coordinates: { x: 660, y: 100 },
        timeWindow: { start: '06:30', end: '08:30' },
        demand: 20,
        serviceTime: 10,
        priority: '紧急',
        specialRequirements: '有专用卸货区'
    },
    {
        id: 'A05',
        name: '漳州宾馆',
        type: '星级酒店',
        address: '胜利西路1号',
        region: '芗城北',
        coordinates: { x: 340, y: 130 },
        timeWindow: { start: '08:00', end: '10:00' },
        demand: 18,
        serviceTime: 10,
        priority: '一般',
        specialRequirements: '走员工通道'
    },
    {
        id: 'B01',
        name: '永辉超市（南昌路店）',
        type: '生鲜超市',
        address: '南昌路168号',
        region: '芗城南',
        coordinates: { x: 420, y: 200 },
        timeWindow: { start: '06:00', end: '07:30' },
        demand: 25,
        serviceTime: 10,
        priority: '最紧急',
        specialRequirements: '最早送达'
    },
    {
        id: 'B02',
        name: '海鲜坊',
        type: '餐饮店',
        address: '九龙大道56号',
        region: '芗城南',
        coordinates: { x: 620, y: 230 },
        timeWindow: { start: '10:00', end: '12:00' },
        demand: 10,
        serviceTime: 10,
        priority: '一般',
        specialRequirements: '需冰鲜品'
    },
    {
        id: 'B03',
        name: '学府餐厅',
        type: '高校食堂',
        address: '漳州师院内',
        region: '芗城南',
        coordinates: { x: 520, y: 280 },
        timeWindow: { start: '06:00', end: '07:00' },
        demand: 30,
        serviceTime: 10,
        priority: '最紧急',
        specialRequirements: '须最早送达'
    },
    {
        id: 'B04',
        name: '万达广场餐饮区',
        type: '餐饮连锁',
        address: '南昌路万达广场B1',
        region: '芗城南',
        coordinates: { x: 460, y: 220 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 22,
        serviceTime: 10,
        priority: '一般',
        specialRequirements: '地下卸货口'
    },
    {
        id: 'B05',
        name: '金海岸大酒店',
        type: '星级酒店',
        address: '瑞京路99号',
        region: '芗城南',
        coordinates: { x: 560, y: 180 },
        timeWindow: { start: '08:00', end: '10:00' },
        demand: 15,
        serviceTime: 10,
        priority: '一般',
        specialRequirements: '需验收称重'
    },
    {
        id: 'B06',
        name: '农贸市场批发商（老陈）',
        type: '批发商',
        address: '漳华路农贸市场',
        region: '芗城南',
        coordinates: { x: 360, y: 300 },
        timeWindow: { start: '05:30', end: '06:30' },
        demand: 50,
        serviceTime: 10,
        priority: '最紧急',
        specialRequirements: '须最早送达'
    },
    {
        id: 'C01',
        name: '蓝田社区生鲜店',
        type: '社区店',
        address: '蓝田镇迎宾路12号',
        region: '龙文西',
        coordinates: { x: 240, y: 280 },
        timeWindow: { start: '07:00', end: '09:00' },
        demand: 8,
        serviceTime: 10,
        priority: '紧急',
        specialRequirements: ''
    },
    {
        id: 'C02',
        name: '龙文实验小学食堂',
        type: '学校食堂',
        address: '龙文大道156号',
        region: '龙文西',
        coordinates: { x: 320, y: 220 },
        timeWindow: { start: '06:30', end: '07:30' },
        demand: 20,
        serviceTime: 10,
        priority: '最紧急',
        specialRequirements: '须7:30前'
    },
    {
        id: 'C03',
        name: '朝阳社区便利店',
        type: '社区店',
        address: '朝阳路78号',
        region: '龙文西',
        coordinates: { x: 380, y: 170 },
        timeWindow: { start: '08:00', end: '10:00' },
        demand: 6,
        serviceTime: 10,
        priority: '灵活',
        specialRequirements: ''
    },
    {
        id: 'C04',
        name: '龙文区政府食堂',
        type: '机关食堂',
        address: '龙文大道1号',
        region: '龙文西',
        coordinates: { x: 300, y: 160 },
        timeWindow: { start: '07:00', end: '08:00' },
        demand: 25,
        serviceTime: 10,
        priority: '紧急',
        specialRequirements: '需提前预约'
    },
    {
        id: 'C05',
        name: '东方明珠酒店',
        type: '商务酒店',
        address: '腾飞路188号',
        region: '龙文西',
        coordinates: { x: 260, y: 230 },
        timeWindow: { start: '09:00', end: '11:00' },
        demand: 12,
        serviceTime: 10,
        priority: '一般',
        specialRequirements: ''
    },
    {
        id: 'D01',
        name: '工业园区员工食堂A',
        type: '企业食堂',
        address: '蓝田工业园A区',
        region: '龙文东',
        coordinates: { x: 120, y: 400 },
        timeWindow: { start: '06:00', end: '07:00' },
        demand: 35,
        serviceTime: 10,
        priority: '最紧急',
        specialRequirements: '须最早送达'
    },
    {
        id: 'D02',
        name: '工业园区员工食堂B',
        type: '企业食堂',
        address: '蓝田工业园B区',
        region: '龙文东',
        coordinates: { x: 200, y: 430 },
        timeWindow: { start: '06:30', end: '07:30' },
        demand: 30,
        serviceTime: 10,
        priority: '最紧急',
        specialRequirements: '须早送'
    },
    {
        id: 'D03',
        name: '正新鸡排（龙文店）',
        type: '餐饮连锁',
        address: '水仙大街66号',
        region: '龙文东',
        coordinates: { x: 400, y: 380 },
        timeWindow: { start: '10:00', end: '14:00' },
        demand: 5,
        serviceTime: 10,
        priority: '灵活',
        specialRequirements: '时间灵活'
    },
    {
        id: 'D04',
        name: '沃尔玛（龙文店）',
        type: '大型超市',
        address: '水仙大街128号',
        region: '龙文东',
        coordinates: { x: 480, y: 400 },
        timeWindow: { start: '07:00', end: '09:00' },
        demand: 28,
        serviceTime: 10,
        priority: '紧急',
        specialRequirements: '有预约系统'
    }
];

// 拥堵区域数据 - 坐标已优化适配Canvas显示
const congestionZones = [
    {
        id: 'CZ01',
        name: '胜利东路拥堵区',
        region: {
            topLeft: { x: 520, y: 50 },
            bottomRight: { x: 680, y: 130 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:00',
                end: '09:00',
                level: '严重拥堵',
                speedFactor: 0.25
            },
            {
                period: '晚高峰',
                start: '17:00',
                end: '19:00',
                level: '拥堵',
                speedFactor: 0.5
            }
        ],
        reason: '学校密集区'
    },
    {
        id: 'CZ02',
        name: '新华西路拥堵区',
        region: {
            topLeft: { x: 330, y: 60 },
            bottomRight: { x: 440, y: 150 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:00',
                end: '09:00',
                level: '拥堵',
                speedFactor: 0.5
            },
            {
                period: '晚高峰',
                start: '17:00',
                end: '19:00',
                level: '严重拥堵',
                speedFactor: 0.25
            }
        ],
        reason: '政务办公区'
    },
    {
        id: 'CZ03',
        name: '腾飞路拥堵区',
        region: {
            topLeft: { x: 220, y: 210 },
            bottomRight: { x: 320, y: 310 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:00',
                end: '09:00',
                level: '拥堵',
                speedFactor: 0.5
            }
        ],
        reason: '工业区上班高峰'
    },
    {
        id: 'CZ04',
        name: '延安南路拥堵区',
        region: {
            topLeft: { x: 450, y: 250 },
            bottomRight: { x: 550, y: 340 }
        },
        timeSlots: [
            {
                period: '早高峰',
                start: '07:00',
                end: '09:00',
                level: '严重拥堵',
                speedFactor: 0.25
            },
            {
                period: '晚高峰',
                start: '17:00',
                end: '19:00',
                level: '拥堵',
                speedFactor: 0.5
            }
        ],
        reason: '主干道+学校'
    }
];

// 限行区域数据 - 坐标已优化
const restrictedZones = [
    {
        id: 'RZ01',
        name: '芗城区老城核心区',
        region: {
            topLeft: { x: 360, y: 100 },
            bottomRight: { x: 500, y: 180 }
        },
        timeSlots: ['07:00-09:00', '17:00-19:00'],
        vehicleType: '1.5吨以上货车',
        exception: '冷藏车可申请通行证'
    }
];

// 距离矩阵（单位：公里）
const distanceMatrix = {
    'DC': { 'DC': 0, 'A01': 8.5, 'A02': 7.2, 'A03': 9.0, 'A04': 8.8, 'A05': 9.5, 'B01': 6.5, 'B02': 7.0, 'B03': 8.0, 'B04': 6.8, 'B05': 5.5, 'B06': 7.5, 'C01': 2.0, 'C02': 3.5, 'C03': 4.0, 'C04': 4.5, 'C05': 3.0, 'D01': 1.5, 'D02': 2.0, 'D03': 5.0, 'D04': 5.5 },
    'A01': { 'DC': 8.5, 'A01': 0, 'A02': 2.5, 'A03': 3.2, 'A04': 2.8, 'A05': 2.0, 'B01': 4.5, 'B02': 5.0, 'B03': 5.5, 'B04': 4.2, 'B05': 4.8, 'B06': 5.2, 'C01': 7.5, 'C02': 6.0, 'C03': 5.5, 'C04': 5.0, 'C05': 6.5, 'D01': 8.0, 'D02': 8.2, 'D03': 5.0, 'D04': 4.5 },
    'A02': { 'DC': 7.2, 'A01': 2.5, 'A02': 0, 'A03': 2.8, 'A04': 3.0, 'A05': 2.2, 'B01': 3.0, 'B02': 3.5, 'B03': 4.0, 'B04': 2.8, 'B05': 3.2, 'B06': 4.0, 'C01': 6.0, 'C02': 4.8, 'C03': 4.5, 'C04': 4.2, 'C05': 5.2, 'D01': 6.5, 'D02': 6.8, 'D03': 4.2, 'D04': 3.8 },
    'A03': { 'DC': 9.0, 'A01': 3.2, 'A02': 2.8, 'A03': 0, 'A04': 1.5, 'A05': 2.5, 'B01': 4.8, 'B02': 5.2, 'B03': 5.8, 'B04': 4.5, 'B05': 5.0, 'B06': 5.5, 'C01': 8.0, 'C02': 6.5, 'C03': 6.0, 'C04': 5.5, 'C05': 7.0, 'D01': 8.5, 'D02': 8.8, 'D03': 5.5, 'D04': 5.0 },
    'A04': { 'DC': 8.8, 'A01': 2.8, 'A02': 3.0, 'A03': 1.5, 'A04': 0, 'A05': 2.8, 'B01': 4.5, 'B02': 5.0, 'B03': 5.5, 'B04': 4.2, 'B05': 4.8, 'B06': 5.2, 'C01': 7.8, 'C02': 6.2, 'C03': 5.8, 'C04': 5.2, 'C05': 6.8, 'D01': 8.2, 'D02': 8.5, 'D03': 5.2, 'D04': 4.8 },
    'A05': { 'DC': 9.5, 'A01': 2.0, 'A02': 2.2, 'A03': 2.5, 'A04': 2.8, 'A05': 0, 'B01': 4.0, 'B02': 4.5, 'B03': 5.0, 'B04': 3.8, 'B05': 4.2, 'B06': 4.8, 'C01': 8.2, 'C02': 6.8, 'C03': 6.2, 'C04': 5.8, 'C05': 7.2, 'D01': 9.0, 'D02': 9.2, 'D03': 5.8, 'D04': 5.2 },
    'B01': { 'DC': 6.5, 'A01': 4.5, 'A02': 3.0, 'A03': 4.8, 'A04': 4.5, 'A05': 4.0, 'B01': 0, 'B02': 2.5, 'B03': 3.0, 'B04': 1.8, 'B05': 2.2, 'B06': 2.8, 'C01': 5.5, 'C02': 4.0, 'C03': 3.5, 'C04': 3.2, 'C05': 4.5, 'D01': 6.0, 'D02': 6.2, 'D03': 3.2, 'D04': 2.8 },
    'B02': { 'DC': 7.0, 'A01': 5.0, 'A02': 3.5, 'A03': 5.2, 'A04': 5.0, 'A05': 4.5, 'B01': 2.5, 'B02': 0, 'B03': 2.5, 'B04': 2.0, 'B05': 2.5, 'B06': 3.0, 'C01': 6.0, 'C02': 4.5, 'C03': 4.0, 'C04': 3.8, 'C05': 5.0, 'D01': 6.5, 'D02': 6.8, 'D03': 3.5, 'D04': 3.0 },
    'B03': { 'DC': 8.0, 'A01': 5.5, 'A02': 4.0, 'A03': 5.8, 'A04': 5.5, 'A05': 5.0, 'B01': 3.0, 'B02': 2.5, 'B03': 0, 'B04': 2.8, 'B05': 3.2, 'B06': 3.5, 'C01': 6.8, 'C02': 5.2, 'C03': 4.8, 'C04': 4.5, 'C05': 5.8, 'D01': 7.2, 'D02': 7.5, 'D03': 4.2, 'D04': 3.8 },
    'B04': { 'DC': 6.8, 'A01': 4.2, 'A02': 2.8, 'A03': 4.5, 'A04': 4.2, 'A05': 3.8, 'B01': 1.8, 'B02': 2.0, 'B03': 2.8, 'B04': 0, 'B05': 1.5, 'B06': 2.2, 'C01': 5.8, 'C02': 4.2, 'C03': 3.8, 'C04': 3.5, 'C05': 4.8, 'D01': 6.2, 'D02': 6.5, 'D03': 3.2, 'D04': 2.8 },
    'B05': { 'DC': 5.5, 'A01': 4.8, 'A02': 3.2, 'A03': 5.0, 'A04': 4.8, 'A05': 4.2, 'B01': 2.2, 'B02': 2.5, 'B03': 3.2, 'B04': 1.5, 'B05': 0, 'B06': 2.5, 'C01': 4.5, 'C02': 3.2, 'C03': 2.8, 'C04': 2.5, 'C05': 3.8, 'D01': 5.0, 'D02': 5.2, 'D03': 2.5, 'D04': 2.2 },
    'B06': { 'DC': 7.5, 'A01': 5.2, 'A02': 4.0, 'A03': 5.5, 'A04': 5.2, 'A05': 4.8, 'B01': 2.8, 'B02': 3.0, 'B03': 3.5, 'B04': 2.2, 'B05': 2.5, 'B06': 0, 'C01': 6.2, 'C02': 4.8, 'C03': 4.2, 'C04': 4.0, 'C05': 5.2, 'D01': 6.8, 'D02': 7.0, 'D03': 3.8, 'D04': 3.5 },
    'C01': { 'DC': 2.0, 'A01': 7.5, 'A02': 6.0, 'A03': 8.0, 'A04': 7.8, 'A05': 8.2, 'B01': 5.5, 'B02': 6.0, 'B03': 6.8, 'B04': 5.8, 'B05': 4.5, 'B06': 6.2, 'C01': 0, 'C02': 2.0, 'C03': 2.5, 'C04': 3.0, 'C05': 1.5, 'D01': 1.8, 'D02': 2.2, 'D03': 4.0, 'D04': 4.5 },
    'C02': { 'DC': 3.5, 'A01': 6.0, 'A02': 4.8, 'A03': 6.5, 'A04': 6.2, 'A05': 6.8, 'B01': 4.0, 'B02': 4.5, 'B03': 5.2, 'B04': 4.2, 'B05': 3.2, 'B06': 4.8, 'C01': 2.0, 'C02': 0, 'C03': 1.5, 'C04': 1.8, 'C05': 2.0, 'D01': 3.0, 'D02': 3.2, 'D03': 3.5, 'D04': 4.0 },
    'C03': { 'DC': 4.0, 'A01': 5.5, 'A02': 4.5, 'A03': 6.0, 'A04': 5.8, 'A05': 6.2, 'B01': 3.5, 'B02': 4.0, 'B03': 4.8, 'B04': 3.8, 'B05': 2.8, 'B06': 4.2, 'C01': 2.5, 'C02': 1.5, 'C03': 0, 'C04': 1.2, 'C05': 2.2, 'D01': 3.5, 'D02': 3.8, 'D03': 2.5, 'D04': 3.0 },
    'C04': { 'DC': 4.5, 'A01': 5.0, 'A02': 4.2, 'A03': 5.5, 'A04': 5.2, 'A05': 5.8, 'B01': 3.2, 'B02': 3.8, 'B03': 4.5, 'B04': 3.5, 'B05': 2.5, 'B06': 4.0, 'C01': 3.0, 'C02': 1.8, 'C03': 1.2, 'C04': 0, 'C05': 2.5, 'D01': 4.0, 'D02': 4.2, 'D03': 2.8, 'D04': 3.2 },
    'C05': { 'DC': 3.0, 'A01': 6.5, 'A02': 5.2, 'A03': 7.0, 'A04': 6.8, 'A05': 7.2, 'B01': 4.5, 'B02': 5.0, 'B03': 5.8, 'B04': 4.8, 'B05': 3.8, 'B06': 5.2, 'C01': 1.5, 'C02': 2.0, 'C03': 2.2, 'C04': 2.5, 'C05': 0, 'D01': 2.5, 'D02': 2.8, 'D03': 3.8, 'D04': 4.2 },
    'D01': { 'DC': 1.5, 'A01': 8.0, 'A02': 6.5, 'A03': 8.5, 'A04': 8.2, 'A05': 9.0, 'B01': 6.0, 'B02': 6.5, 'B03': 7.2, 'B04': 6.2, 'B05': 5.0, 'B06': 6.8, 'C01': 1.8, 'C02': 3.0, 'C03': 3.5, 'C04': 4.0, 'C05': 2.5, 'D01': 0, 'D02': 0.8, 'D03': 4.5, 'D04': 5.0 },
    'D02': { 'DC': 2.0, 'A01': 8.2, 'A02': 6.8, 'A03': 8.8, 'A04': 8.5, 'A05': 9.2, 'B01': 6.2, 'B02': 6.8, 'B03': 7.5, 'B04': 6.5, 'B05': 5.2, 'B06': 7.0, 'C01': 2.2, 'C02': 3.2, 'C03': 3.8, 'C04': 4.2, 'C05': 2.8, 'D01': 0.8, 'D02': 0, 'D03': 4.8, 'D04': 5.2 },
    'D03': { 'DC': 5.0, 'A01': 5.0, 'A02': 4.2, 'A03': 5.5, 'A04': 5.2, 'A05': 5.8, 'B01': 3.2, 'B02': 3.5, 'B03': 4.2, 'B04': 3.2, 'B05': 2.5, 'B06': 3.8, 'C01': 4.0, 'C02': 3.5, 'C03': 2.5, 'C04': 2.8, 'C05': 3.8, 'D01': 4.5, 'D02': 4.8, 'D03': 0, 'D04': 1.2 },
    'D04': { 'DC': 5.5, 'A01': 4.5, 'A02': 3.8, 'A03': 5.0, 'A04': 4.8, 'A05': 5.2, 'B01': 2.8, 'B02': 3.0, 'B03': 3.8, 'B04': 2.8, 'B05': 2.2, 'B06': 3.5, 'C01': 4.5, 'C02': 4.0, 'C03': 3.0, 'C04': 3.2, 'C05': 4.2, 'D01': 5.0, 'D02': 5.2, 'D03': 1.2, 'D04': 0 }
};

// 车辆配置
const vehicleConfig = {
    type: '冷藏面包车',
    capacity: 20,           // 单车最大配送件数
    maxWeight: 1000,        // 载重上限：1吨（1000kg）
    normalSpeed: 25,        // 城市道路平均车速：25km/h
    availableCount: 5,
    colors: ['#3498db', '#2ecc71', '#9b59b6', '#e67e22', '#1abc9c'],
    // 成本参数
    fuelConsumption: 0.12,  // 燃油消耗：0.12升/公里
    fuelPrice: 7.5,         // 油价：7.5元/升
    costPerKm: 0.9,         // 每公里成本：0.9元
    // 工作时间
    workStart: '06:00',     // 每日开始时间
    workEnd: '16:00',       // 每日结束时间（10小时工作时长）
    maxWorkHours: 10        // 最大工作时长：10小时
};

// 速度配置（基于25km/h平均车速）
const speedConfig = {
    normal: 25,      // km/h - 正常速度
    slow: 18.75,     // 缓行 75% (25 * 0.75)
    congested: 12.5, // 拥堵 50% (25 * 0.5)
    severe: 6.25     // 严重拥堵 25% (25 * 0.25)
};

// 服务时间（分钟）- 单次停靠时间，含卸货、签收
const serviceTime = 15;

// AI参考方案（基于节约里程法的近优解）
const aiSolution = [
    {
        vehicle: 1,
        departureTime: '05:30',
        route: ['DC', 'B06', 'B03', 'B01', 'DC'],
        totalDemand: 105, // 需要多车
        note: '最紧急订单优先，需要拆分'
    },
    {
        vehicle: 2,
        departureTime: '05:30',
        route: ['DC', 'D01', 'D02', 'DC'],
        totalDemand: 65, // 需要多车
        note: '工业园区最紧急订单'
    },
    {
        vehicle: 3,
        departureTime: '06:00',
        route: ['DC', 'C02', 'C04', 'DC'],
        totalDemand: 45, // 需要多车
        note: '龙文区紧急订单'
    },
    {
        vehicle: 4,
        departureTime: '06:30',
        route: ['DC', 'A01', 'A04', 'A03', 'DC'],
        totalDemand: 43, // 需要多车
        note: '芗城北区紧急订单'
    },
    {
        vehicle: 5,
        departureTime: '08:00',
        route: ['DC', 'D04', 'C01', 'C05', 'DC'],
        totalDemand: 48, // 需要多车
        note: '龙文区一般订单'
    }
];

// 更新后的AI参考方案（考虑载重限制）
const optimizedAiSolution = [
    {
        vehicle: 1,
        departureTime: '05:30',
        route: ['B06'],
        customers: ['B06'],
        totalDemand: 50,
        note: '农贸市场批发商单独配送（超载需特批或分批）'
    },
    {
        vehicle: 2,
        departureTime: '05:45',
        route: ['D01', 'D02'],
        customers: ['D01', 'D02'],
        totalDemand: 65, // 需分批
        note: '工业园区食堂（超载需分批）'
    },
    {
        vehicle: 3,
        departureTime: '06:00',
        route: ['B03', 'C02'],
        customers: ['B03', 'C02'],
        totalDemand: 50, // 需分批
        note: '学校食堂优先'
    },
    {
        vehicle: 4,
        departureTime: '06:00',
        route: ['B01', 'C04'],
        customers: ['B01', 'C04'],
        totalDemand: 50, // 需分批
        note: '超市和政府食堂'
    },
    {
        vehicle: 5,
        departureTime: '06:30',
        route: ['A01', 'A04'],
        customers: ['A01', 'A04'],
        totalDemand: 35, // 需分批
        note: '芗城北区超市'
    }
];
