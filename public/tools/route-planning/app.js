// 物流路线规划仿真系统 - 主应用逻辑 (优化版)

// 保存漳州原始数据的备份（防止城市切换时全局变量被覆盖）
const ZHANGZHOU_ORIGINAL_DATA = {
    depot: JSON.parse(JSON.stringify(depot)),
    customers: JSON.parse(JSON.stringify(customers)),
    congestionZones: JSON.parse(JSON.stringify(congestionZones)),
    restrictedZones: JSON.parse(JSON.stringify(restrictedZones)),
    distanceMatrix: JSON.parse(JSON.stringify(distanceMatrix)),
    vehicleConfig: JSON.parse(JSON.stringify(vehicleConfig)),
    speedConfig: JSON.parse(JSON.stringify(speedConfig))
};

// 城市配置映射（广州为默认）
const CITY_DATA_MAP = {
    guangzhou: {
        name: '广州市',
        getData: () => window.GuangzhouData,
        mapConfig: { center: [23.13, 113.26], zoom: 10 },
        regions: ['天河区', '越秀区', '海珠区', '白云区', '番禺区', '荔湾区']
    },
    beijing: {
        name: '北京市',
        getData: () => window.BeijingData,
        mapConfig: { center: [39.9, 116.4], zoom: 10 },
        regions: ['东城区', '西城区', '朝阳区', '海淀区', '丰台区', '顺义区']
    },
    shanghai: {
        name: '上海市',
        getData: () => window.ShanghaiData,
        mapConfig: { center: [31.23, 121.47], zoom: 10 },
        regions: ['浦东新区', '黄浦区', '静安区', '徐汇区', '长宁区', '闵行区']
    },
    shenzhen: {
        name: '深圳市',
        getData: () => window.ShenzhenData,
        mapConfig: { center: [22.54, 114.06], zoom: 10 },
        regions: ['福田区', '南山区', '罗湖区', '宝安区', '龙岗区', '龙华区']
    },
    hangzhou: {
        name: '杭州市',
        getData: () => window.HangzhouData,
        mapConfig: { center: [30.25, 120.16], zoom: 10 },
        regions: ['西湖区', '上城区', '拱墅区', '滨江区', '萧山区', '余杭区']
    },
    chengdu: {
        name: '成都市',
        getData: () => window.ChengduData,
        mapConfig: { center: [30.66, 104.06], zoom: 10 },
        regions: ['锦江区', '青羊区', '武侯区', '成华区', '金牛区', '高新区']
    },
    wuhan: {
        name: '武汉市',
        getData: () => window.WuhanData,
        mapConfig: { center: [30.59, 114.30], zoom: 10 },
        regions: ['武昌区', '洪山区', '江汉区', '汉阳区', '硚口区', '江夏区']
    },
    xian: {
        name: '西安市',
        getData: () => window.XianData,
        mapConfig: { center: [34.27, 108.94], zoom: 10 },
        regions: ['雁塔区', '碑林区', '新城区', '莲湖区', '未央区', '高新区']
    },
    chongqing: {
        name: '重庆市',
        getData: () => window.ChongqingData,
        mapConfig: { center: [29.56, 106.55], zoom: 10 },
        regions: ['渝中区', '江北区', '南岸区', '沙坪坝区', '九龙坡区', '渝北区']
    },
    zhangzhou: {
        name: '漳州市',
        getData: () => ZHANGZHOU_ORIGINAL_DATA,
        mapConfig: { center: [24.51, 117.65], zoom: 10 },
        regions: ['芗城北', '芗城南', '龙文西', '龙文东']
    }
};

class LogisticsSimulation {
    constructor() {
        // 当前城市（默认广州）
        this.currentCity = 'guangzhou';
        this.cityData = CITY_DATA_MAP[this.currentCity].getData();

        // 更新全局变量以兼容现有代码（与switchCity保持一致）
        if (this.cityData && this.cityData.depot) {
            window.depot = this.cityData.depot;
            window.customers = this.cityData.customers;
            window.congestionZones = this.cityData.congestionZones;
            window.restrictedZones = this.cityData.restrictedZones;
            window.distanceMatrix = this.cityData.distanceMatrix;
            window.vehicleConfig = this.cityData.vehicleConfig;
            window.speedConfig = this.cityData.speedConfig;

            // 更新区域筛选器为当前城市的区域
            const cityConfig = CITY_DATA_MAP[this.currentCity];
            const regionSelect = document.getElementById('regionFilter');
            if (regionSelect && cityConfig.regions) {
                regionSelect.innerHTML = '<option value="all">全部区域</option>';
                cityConfig.regions.forEach(region => {
                    const option = document.createElement('option');
                    option.value = region;
                    option.textContent = region;
                    regionSelect.appendChild(option);
                });
            }
        }

        // Leaflet地图相关
        this.mapContainer = document.getElementById('mapContainer');

        // 初始化Leaflet地图，使用当前城市配置
        const initConfig = CITY_DATA_MAP[this.currentCity].mapConfig;
        this.map = L.map('mapContainer', { attributionControl: false }).setView(initConfig.center, initConfig.zoom);

        // 使用本地离线瓦片
        // 获取当前页面的基础路径（兼容有无 index.html 的情况）
        let basePath = window.location.pathname;
        if (basePath.endsWith('.html')) {
            basePath = basePath.replace(/\/[^/]*$/, '');
        } else if (basePath.endsWith('/')) {
            basePath = basePath.slice(0, -1);
        }
        // 本地离线瓦片（与冷链多式联运保持一致）
        const tilesPath = basePath + '/tiles/{z}/{x}/{y}.png';
        const missingTileSvg = encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256">
                <rect width="100%" height="100%" fill="#f4f5f7"/>
                <path d="M0 0 L256 256 M256 0 L0 256" stroke="#d0d7de" stroke-width="2"/>
                <text x="50%" y="50%" text-anchor="middle" font-family="Arial" font-size="12" fill="#6e7781">离线瓦片缺失</text>
            </svg>`
        );
        L.tileLayer(tilesPath, {
            maxZoom: 11,
            minZoom: 3,
            errorTileUrl: `data:image/svg+xml;charset=UTF-8,${missingTileSvg}`
        }).addTo(this.map);

        // 创建自定义图层面板，控制z-index层级
        this.map.createPane('congestionPane');
        this.map.getPane('congestionPane').style.zIndex = 400;

        this.map.createPane('restrictedPane');
        this.map.getPane('restrictedPane').style.zIndex = 410;

        this.map.createPane('routesPane');
        this.map.getPane('routesPane').style.zIndex = 420;

        this.map.createPane('depotPane');
        this.map.getPane('depotPane').style.zIndex = 430;

        this.map.createPane('customersPane');
        this.map.getPane('customersPane').style.zIndex = 440;

        this.map.createPane('highlightedCustomersPane');
        this.map.getPane('highlightedCustomersPane').style.zIndex = 450;

        this.map.createPane('vehiclesPane');
        this.map.getPane('vehiclesPane').style.zIndex = 460;

        // 图层组
        this.layers = {
            depot: L.layerGroup({ pane: 'depotPane' }).addTo(this.map),
            customers: L.layerGroup({ pane: 'customersPane' }).addTo(this.map),
            highlightedCustomers: L.layerGroup({ pane: 'highlightedCustomersPane' }).addTo(this.map),
            routes: L.layerGroup({ pane: 'routesPane' }).addTo(this.map),
            vehicles: L.layerGroup({ pane: 'vehiclesPane' }).addTo(this.map),
            congestionZones: L.layerGroup({ pane: 'congestionPane' }).addTo(this.map),
            restrictedZones: L.layerGroup({ pane: 'restrictedPane' }).addTo(this.map)
        };

        // Canvas相关（用于绘制车辆动画）
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.container = this.mapContainer;

        // 将Canvas添加到地图容器中，用于显示车辆动画
        this.canvas.style.position = 'absolute';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.canvas.style.pointerEvents = 'none'; // 不阻止地图交互
        this.canvas.style.zIndex = '500'; // 在地图上方，但在UI控件下方
        this.mapContainer.appendChild(this.canvas);

        // 视图变换
        this.view = {
            scale: 1,
            offsetX: 0,
            offsetY: 0,
            isDragging: false,
            dragStart: { x: 0, y: 0 }
        };

        // 状态管理
        this.state = {
            mode: 'planning', // planning, simulation, result
            currentVehicle: 0,
            vehicleCount: 5,
            vehicles: [],
            assignedCustomers: new Set(),
            highlightedCustomers: new Set(), // 地图上高亮显示的客户
            selectedCustomer: null,
            hoveredCustomer: null,
            hoveredSegment: null,
            viewTime: 360, // 查看时段（分钟），默认6:00非高峰
            simulationTime: 360,
            simulationSpeed: 1,
            isPaused: false,
            operationHistory: [],
            routeCalculated: false,
            detailsPanelCollapsed: true
        };

        // 成本配置（从vehicleConfig读取）
        this.costPerKm = vehicleConfig.costPerKm;

        // 初始化
        this.initVehicles();
        this.bindEvents();
        this.initUI();
        this.render();
    }

    // 初始化车辆数据
    initVehicles() {
        this.state.vehicles = [];
        for (let i = 0; i < this.state.vehicleCount; i++) {
            this.state.vehicles.push({
                id: i,
                name: `车辆${i + 1}`,
                color: vehicleConfig.colors[i % vehicleConfig.colors.length],
                route: [],
                customers: [],
                departureTime: '06:00',
                currentLoad: 0,
                totalDistance: 0,
                estimatedDuration: 0,
                status: 'idle',
                etaList: [], // 每个客户点的预计到达时间
                simPosition: { ...depot.coordinates },
                simProgress: 0,
                simCurrentSegment: 0,
                simArrivalTimes: [],
                simDeliveries: [],
                simCurrentTime: undefined, // 车辆独立的仿真时间
                simSegmentStartTime: undefined // 路段开始时间
            });
        }
    }

    // 绑定事件
    bindEvents() {
        // Canvas事件
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        this.canvas.addEventListener('contextmenu', (e) => this.handleRightClick(e));
        this.canvas.addEventListener('wheel', (e) => this.handleWheel(e));
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        this.canvas.addEventListener('mouseleave', (e) => this.handleMouseUp(e));

        // 窗口大小变化
        window.addEventListener('resize', () => this.resizeCanvas());
        this.resizeCanvas();

        // 缩放控制已移除，使用Leaflet内置缩放控件

        // 时间视图控制
        document.getElementById('timeViewSelect').addEventListener('change', (e) => this.setTimeView(e.target.value));

        // 滑动条事件：同时监听 input（拖动）和 change（点击轨道）
        const timeSlider = document.getElementById('timeSlider');
        const handleTimeSliderChange = (e) => {
            this.state.viewTime = parseInt(e.target.value);
            document.getElementById('sliderTimeDisplay').textContent = this.minutesToTime(this.state.viewTime);

            // 同步更新时段选择框
            const viewTime = this.state.viewTime;
            if (viewTime >= 420 && viewTime <= 540) {
                document.getElementById('timeViewSelect').value = 'morning';
            } else if (viewTime >= 1020 && viewTime <= 1140) {
                document.getElementById('timeViewSelect').value = 'evening';
            } else if (viewTime >= 600 && viewTime <= 960) {
                document.getElementById('timeViewSelect').value = 'normal';
            } else {
                document.getElementById('timeViewSelect').value = 'current';
            }

            this.renderMapMarkers(); // 更新热力图
            this.render();
        };
        timeSlider.addEventListener('input', handleTimeSliderChange);
        timeSlider.addEventListener('change', handleTimeSliderChange);

        // 车辆数量设置
        document.getElementById('vehicleCountSelect').addEventListener('change', (e) => {
            this.setVehicleCount(parseInt(e.target.value));
        });

        // 控制按钮
        document.getElementById('calculateRouteBtn').addEventListener('click', () => this.calculateAllRoutes());
        document.getElementById('confirmRouteBtn').addEventListener('click', () => this.confirmRoute());
        document.getElementById('undoBtn').addEventListener('click', () => this.undoLastAction());
        document.getElementById('startSimBtn').addEventListener('click', () => this.startSimulation());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetAll());
        document.getElementById('clearRouteBtn').addEventListener('click', () => this.clearCurrentRoute());

        // 出发时间设置
        document.getElementById('departureTime').addEventListener('change', (e) => {
            const vehicle = this.state.vehicles[this.state.currentVehicle];
            vehicle.departureTime = e.target.value;
            this.calculateVehicleETA(vehicle);
            this.updateVehiclePanel();
            this.updateRoutePanel();
            this.updateRouteDetailsPanel();
        });

        // 筛选和排序
        document.getElementById('regionFilter').addEventListener('change', () => this.renderOrderList());
        document.getElementById('sortBy').addEventListener('change', () => this.renderOrderList());

        // 城市切换
        document.getElementById('citySelect').addEventListener('change', (e) => this.switchCity(e.target.value));

        // 仿真控制
        document.getElementById('pauseBtn').addEventListener('click', () => this.pauseSimulation());
        document.getElementById('resumeBtn').addEventListener('click', () => this.resumeSimulation());
        document.getElementById('simSpeed').addEventListener('change', (e) => {
            this.state.simulationSpeed = parseFloat(e.target.value);
        });

        // 路线详情面板
        document.getElementById('panelToggle').addEventListener('click', () => this.toggleDetailsPanel());

        // 模态框
        document.getElementById('closeResultModal').addEventListener('click', () => this.hideResultModal());
        document.getElementById('retryBtn').addEventListener('click', () => {
            this.hideResultModal();
            this.resetAll();
        });
        document.getElementById('viewRouteBtn').addEventListener('click', () => this.hideResultModal());

        // 限行提示弹窗
        document.getElementById('closeRestrictionModal').addEventListener('click', () => this.hideRestrictionModal());
        document.getElementById('confirmRestrictionBtn').addEventListener('click', () => this.hideRestrictionModal());
        document.getElementById('cancelRestrictionBtn').addEventListener('click', () => this.hideRestrictionModal());

        // 客户上传功能
        document.getElementById('uploadToggleBtn').addEventListener('click', () => this.toggleUploadOptions());
        document.getElementById('downloadTemplateBtn').addEventListener('click', () => this.downloadTemplate());
        document.getElementById('uploadFileBtn').addEventListener('click', () => document.getElementById('fileInput').click());
        document.getElementById('fileInput').addEventListener('change', (e) => this.handleFileUpload(e));
        document.getElementById('manualAddBtn').addEventListener('click', () => this.showAddCustomerModal());
        document.getElementById('closeAddCustomerModal').addEventListener('click', () => this.hideAddCustomerModal());
        document.getElementById('cancelAddCustomer').addEventListener('click', () => this.hideAddCustomerModal());
        document.getElementById('confirmAddCustomer').addEventListener('click', () => this.confirmAddCustomer());

        // 拖拽功能
        this.setupDragAndDrop();
    }

    // 设置拖拽功能
    setupDragAndDrop() {
        const orderList = document.getElementById('orderList');
        const dropZone = document.getElementById('routeDropZone');
        const mapCanvas = this.canvas;

        // 使订单可拖拽
        orderList.addEventListener('dragstart', (e) => {
            if (e.target.classList.contains('order-item') && !e.target.classList.contains('assigned')) {
                e.target.classList.add('dragging');
                e.dataTransfer.setData('text/plain', e.target.dataset.id);
                e.dataTransfer.effectAllowed = 'move';
            }
        });

        orderList.addEventListener('dragend', (e) => {
            if (e.target.classList.contains('order-item')) {
                e.target.classList.remove('dragging');
            }
        });

        // 路线面板放置区
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            dropZone.classList.add('drag-over');
        });

        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('drag-over');
        });

        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('drag-over');
            const customerId = e.dataTransfer.getData('text/plain');
            if (customerId) {
                this.addToRoute(customerId);
            }
        });

        // 地图放置
        mapCanvas.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
        });

        mapCanvas.addEventListener('drop', (e) => {
            e.preventDefault();
            const customerId = e.dataTransfer.getData('text/plain');
            if (customerId) {
                this.addToRoute(customerId);
            }
        });
    }

    // 缩放相关
    zoomIn() {
        this.view.scale = Math.min(this.view.scale * 1.2, 3);
        this.updateZoomDisplay();
        this.render();
    }

    zoomOut() {
        this.view.scale = Math.max(this.view.scale / 1.2, 0.5);
        this.updateZoomDisplay();
        this.render();
    }

    zoomReset() {
        this.view.scale = 1;
        this.view.offsetX = 0;
        this.view.offsetY = 0;
        this.updateZoomDisplay();
        this.render();
    }

    // 通过输入框设置缩放
    setZoomByInput(value) {
        let zoomPercent = parseInt(value);
        if (isNaN(zoomPercent)) {
            zoomPercent = 100;
        }
        // 限制范围在 50% - 300%
        zoomPercent = Math.min(Math.max(zoomPercent, 50), 300);
        this.view.scale = zoomPercent / 100;
        this.updateZoomDisplay();
        this.render();
    }

    updateZoomDisplay() {
        document.getElementById('zoomLevel').value = Math.round(this.view.scale * 100);
    }

    handleWheel(e) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? 0.9 : 1.1;
        const newScale = Math.min(Math.max(this.view.scale * delta, 0.5), 3);

        // 以鼠标位置为中心缩放
        const rect = this.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const scaleDiff = newScale - this.view.scale;
        this.view.offsetX -= mouseX * scaleDiff / this.view.scale;
        this.view.offsetY -= mouseY * scaleDiff / this.view.scale;

        this.view.scale = newScale;
        this.updateZoomDisplay();
        this.render();
    }

    handleMouseDown(e) {
        if (e.button === 0 && !this.getCustomerAtPosition(e)) {
            this.view.isDragging = true;
            this.view.dragStart = { x: e.clientX, y: e.clientY };
            this.container.classList.add('dragging');
        }
    }

    handleMouseUp(e) {
        this.view.isDragging = false;
        this.container.classList.remove('dragging');
    }

    // 调整Canvas大小
    resizeCanvas() {
        const rect = this.container.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
        this.render();
    }

    // 设置时间视图
    setTimeView(value) {
        switch (value) {
            case 'morning':
                this.state.viewTime = 480; // 8:00
                break;
            case 'evening':
                this.state.viewTime = 1080; // 18:00
                break;
            case 'normal':
                this.state.viewTime = 600; // 10:00
                break;
            default:
                this.state.viewTime = this.state.simulationTime;
        }
        document.getElementById('timeSlider').value = this.state.viewTime;
        document.getElementById('sliderTimeDisplay').textContent = this.minutesToTime(this.state.viewTime);
        this.renderMapMarkers(); // 更新热力图
        this.render();
    }

    // 设置车辆数量
    setVehicleCount(count) {
        if (this.state.assignedCustomers.size > 0) {
            this.showToast('请先重置数据再修改车辆数量', 'warning');
            document.getElementById('vehicleCountSelect').value = this.state.vehicleCount;
            return;
        }
        this.state.vehicleCount = count;
        this.state.currentVehicle = 0;
        this.initVehicles();
        this.renderVehicleTabs();
        this.updateVehiclePanel();
        this.updateRoutePanel();
        this.updateRouteDetailsPanel();
    }

    // 初始化UI
    initUI() {
        this.renderOrderList();
        this.renderVehicleTabs();
        this.updateVehiclePanel();
        this.updateRoutePanel();
        this.updateStats();
        this.updateRouteDetailsPanel();
        this.renderMapMarkers(); // 添加地图标记渲染

        // 调整地图视图以显示所有客户点和配送中心
        this.fitMapToMarkers();
    }

    // 调整地图边界以显示所有标记
    fitMapToMarkers() {
        const bounds = [];
        const cityConfig = CITY_DATA_MAP[this.currentCity];
        const mapCenter = cityConfig.mapConfig.center;

        // 添加配送中心
        let depotLat, depotLng;
        if (depot.geoCoordinates) {
            depotLat = depot.geoCoordinates.lat;
            depotLng = depot.geoCoordinates.lon;
        } else {
            depotLat = mapCenter[0] + (depot.coordinates.y - 300) * 0.001;
            depotLng = mapCenter[1] + (depot.coordinates.x - 400) * 0.001;
        }
        bounds.push([depotLat, depotLng]);

        // 添加所有客户点
        customers.forEach(customer => {
            let lat, lng;
            if (customer.geoCoordinates) {
                lat = customer.geoCoordinates.lat;
                lng = customer.geoCoordinates.lon;
            } else {
                lat = mapCenter[0] + (customer.coordinates.y - 300) * 0.001;
                lng = mapCenter[1] + (customer.coordinates.x - 400) * 0.001;
            }
            bounds.push([lat, lng]);
        });

        // 自动调整地图边界，添加一些padding
        if (bounds.length > 0) {
            this.map.fitBounds(bounds, {
                padding: [50, 50],
                maxZoom: 11
            });
        }
    }

    // 渲染地图标记
    renderMapMarkers() {
        // 清除现有标记
        this.layers.depot.clearLayers();
        this.layers.customers.clearLayers();
        this.layers.highlightedCustomers.clearLayers();
        this.layers.congestionZones.clearLayers();
        this.layers.restrictedZones.clearLayers();

        // 获取当前城市的地图配置
        const cityConfig = CITY_DATA_MAP[this.currentCity];
        const mapCenter = cityConfig.mapConfig.center;

        // 添加配送中心标记
        // 优先使用 geoCoordinates，否则使用坐标转换
        let depotLat, depotLng;
        if (depot.geoCoordinates) {
            depotLat = depot.geoCoordinates.lat;
            depotLng = depot.geoCoordinates.lon;
        } else {
            depotLat = mapCenter[0] + (depot.coordinates.y - 300) * 0.001;
            depotLng = mapCenter[1] + (depot.coordinates.x - 400) * 0.001;
        }

        const depotIcon = L.divIcon({
            className: 'custom-div-icon',
            html: `<div style='position:relative;width:36px;height:40px;'>
                <svg width='36' height='40' viewBox='0 0 36 40' xmlns='http://www.w3.org/2000/svg'>
                    <!-- 建筑主体 -->
                    <rect x='3' y='10' width='30' height='25' fill='#e74c3c' stroke='white' stroke-width='1.5'/>
                    <!-- 屋顶 -->
                    <path d='M 0 10 L 18 2 L 36 10 Z' fill='#c0392b' stroke='white' stroke-width='1.5'/>
                    <!-- 门 -->
                    <rect x='13' y='22' width='10' height='13' fill='rgba(255,255,255,0.9)'/>
                    <!-- 左窗 -->
                    <rect x='8' y='13' width='6' height='6' fill='rgba(255,255,255,0.8)'/>
                    <!-- 右窗 -->
                    <rect x='22' y='13' width='6' height='6' fill='rgba(255,255,255,0.8)'/>
                    <!-- DC文字 -->
                    <text x='18' y='18' text-anchor='middle' font-family='Microsoft YaHei' font-size='9' font-weight='bold' fill='#c0392b'>DC</text>
                </svg>
                <div style='position:absolute;top:40px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:10px;font-weight:600;color:#2c3e50;text-shadow:0 0 3px white,0 0 3px white;'>配送中心</div>
            </div>`,
            iconSize: [36, 55],
            iconAnchor: [18, 40]
        });

        const depotMarker = L.marker([depotLat, depotLng], { icon: depotIcon })
            .bindPopup(`<b>${depot.name}</b><br>${depot.location}`)
            .addTo(this.layers.depot);

        // 获取当前车辆的客户列表
        const currentVehicle = this.state.vehicles[this.state.currentVehicle];
        const currentVehicleCustomers = new Set(currentVehicle?.customers || []);

        // 添加客户点标记
        customers.forEach(customer => {
            // 优先使用 geoCoordinates，否则使用坐标转换
            let lat, lng;
            if (customer.geoCoordinates) {
                lat = customer.geoCoordinates.lat;
                lng = customer.geoCoordinates.lon;
            } else {
                lat = mapCenter[0] + (customer.coordinates.y - 300) * 0.001;
                lng = mapCenter[1] + (customer.coordinates.x - 400) * 0.001;
            }

            const isAssigned = this.state.assignedCustomers.has(customer.id);
            const isHighlighted = this.state.highlightedCustomers.has(customer.id);
            const isInCurrentVehicle = currentVehicleCustomers.has(customer.id);

            let iconColor = isAssigned ? '#27ae60' : this.getPriorityColor(customer.priority);

            // 如果是当前车辆的客户，使用车辆颜色
            if (isInCurrentVehicle && currentVehicle) {
                iconColor = currentVehicle.color;
            }

            // 为当前车辆的客户或高亮的客户添加特殊样式
            const isEnhanced = isInCurrentVehicle || isHighlighted;
            const borderStyle = isEnhanced
                ? `border:3px solid ${isInCurrentVehicle ? currentVehicle.color : '#ffd700'};box-shadow:0 0 20px ${isInCurrentVehicle ? currentVehicle.color + '80' : 'rgba(255,215,0,0.8)'},0 2px 6px rgba(0,0,0,0.3);${isInCurrentVehicle ? '' : 'animation:pulse-border 1.5s infinite;'}`
                : 'border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.2);';
            const size = isEnhanced ? 32 : 24;

            const customerIcon = L.divIcon({
                className: 'custom-div-icon',
                html: `<div style='background-color:${iconColor};width:${size}px;height:${size}px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-weight:bold;font-size:${isEnhanced ? 11 : 10}px;${borderStyle}'>${customer.id}</div>`,
                iconSize: [size, size],
                iconAnchor: [size / 2, size / 2]
            });

            const popupContent = `
                <div style="min-width:200px;">
                    <h4 style="margin:0 0 8px 0;color:#3498db;">${customer.id} - ${customer.name}</h4>
                    <p style="margin:4px 0;font-size:12px;"><b>类型:</b> ${customer.type}</p>
                    <p style="margin:4px 0;font-size:12px;"><b>地址:</b> ${customer.address}</p>
                    <p style="margin:4px 0;font-size:12px;"><b>需求:</b> ${customer.demand}箱 (${customer.totalWeight}kg)</p>
                    <p style="margin:4px 0;font-size:12px;"><b>货物:</b> ${customer.cargoType}</p>
                    <p style="margin:4px 0;font-size:12px;"><b>时间窗:</b> ${customer.timeWindow.start}-${customer.timeWindow.end}</p>
                    <p style="margin:4px 0;font-size:12px;"><b>优先级:</b> ${customer.priority}</p>
                    ${customer.specialRequirements ? `<p style="margin:4px 0;font-size:12px;color:#e67e22;"><b>备注:</b> ${customer.specialRequirements}</p>` : ''}
                    ${isHighlighted ? '<p style="margin:8px 0 0 0;font-size:11px;color:#ffd700;font-weight:bold;">⭐ 已在地图上标注</p>' : ''}
                    ${isInCurrentVehicle ? `<p style="margin:8px 0 0 0;font-size:11px;color:${currentVehicle.color};font-weight:bold;">🚚 ${currentVehicle.name}正在规划</p>` : ''}
                </div>
            `;

            // 将当前车辆的客户添加到高亮图层，其他客户添加到普通图层
            const targetLayer = isInCurrentVehicle ? this.layers.highlightedCustomers : this.layers.customers;

            const marker = L.marker([lat, lng], { icon: customerIcon })
                .bindPopup(popupContent)
                .addTo(targetLayer);

            // 添加点击事件
            marker.on('click', () => {
                if (!isAssigned && this.state.mode === 'planning') {
                    this.addToRoute(customer.id);
                }
            });
        });

        // 添加拥堵区域热力图（光晕渐变效果）
        congestionZones.forEach(zone => {
            let isActive = false;
            let level = '';
            let speedFactor = 1;
            let description = '';

            // 检查当前时间是否在拥堵时段内
            for (const slot of zone.timeSlots) {
                const slotStart = this.timeToMinutes(slot.start);
                const slotEnd = this.timeToMinutes(slot.end);
                if (this.state.viewTime >= slotStart && this.state.viewTime <= slotEnd) {
                    isActive = true;
                    level = slot.level;
                    speedFactor = slot.speedFactor;
                    description = slot.description || '';
                    break;
                }
            }

            // 畅通时不显示热力图
            if (!isActive) {
                return;
            }

            // 根据速度因子确定渐变颜色（光晕效果）
            let centerColor, midColor, edgeColor;
            let opacity = 0.7;

            if (speedFactor >= 0.75) {
                // 缓行 - 黄色光晕 (20-30km/h)
                centerColor = 'rgba(241, 196, 15, 0.8)';
                midColor = 'rgba(243, 156, 18, 0.5)';
                edgeColor = 'rgba(241, 196, 15, 0)';
                opacity = 0.6;
            } else if (speedFactor >= 0.5) {
                // 拥堵 - 橙色光晕 (10-20km/h)
                centerColor = 'rgba(230, 126, 34, 0.9)';
                midColor = 'rgba(241, 196, 15, 0.6)';
                edgeColor = 'rgba(230, 126, 34, 0)';
                opacity = 0.7;
            } else {
                // 严重拥堵 - 红色光晕 (<10km/h)
                centerColor = 'rgba(231, 76, 60, 1.0)';
                midColor = 'rgba(230, 126, 34, 0.7)';
                edgeColor = 'rgba(231, 76, 60, 0)';
                opacity = 0.8;
            }

            // 计算区域中心点
            let centerLat, centerLng;
            if (zone.geoCoordinates) {
                // 使用真实经纬度
                centerLat = (zone.geoCoordinates.topLeft.lat + zone.geoCoordinates.bottomRight.lat) / 2;
                centerLng = (zone.geoCoordinates.topLeft.lon + zone.geoCoordinates.bottomRight.lon) / 2;
            } else {
                // 原始逻辑：使用 Canvas 坐标转换
                centerLat = mapCenter[0] + ((zone.region.topLeft.y + zone.region.bottomRight.y) / 2 - 300) * 0.001;
                centerLng = mapCenter[1] + ((zone.region.topLeft.x + zone.region.bottomRight.x) / 2 - 400) * 0.001;
            }

            // 计算半径（取宽高的较大值）- 完全按照漳州原版实现
            const width = Math.abs(zone.region.bottomRight.x - zone.region.topLeft.x);
            const height = Math.abs(zone.region.bottomRight.y - zone.region.topLeft.y);
            const radiusPixels = Math.max(width, height) / 2;

            // 创建SVG径向渐变的光晕圆圈 - 原版实现
            const svgGradientId = `gradient-${zone.id}`;
            const svgContent = `
                <svg width="${radiusPixels * 2}" height="${radiusPixels * 2}" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <radialGradient id="${svgGradientId}">
                            <stop offset="0%" style="stop-color:${centerColor};stop-opacity:${opacity}" />
                            <stop offset="50%" style="stop-color:${midColor};stop-opacity:${opacity * 0.6}" />
                            <stop offset="100%" style="stop-color:${edgeColor};stop-opacity:0" />
                        </radialGradient>
                    </defs>
                    <circle cx="${radiusPixels}" cy="${radiusPixels}" r="${radiusPixels}" fill="url(#${svgGradientId})" />
                </svg>
            `;

            const haloIcon = L.divIcon({
                html: svgContent,
                className: 'heatmap-halo-icon',
                iconSize: [radiusPixels * 2, radiusPixels * 2],
                iconAnchor: [radiusPixels, radiusPixels]
            });

            const haloMarker = L.marker([centerLat, centerLng], {
                icon: haloIcon,
                pane: 'congestionPane',
                interactive: true
            });

            // 添加提示信息
            const tooltipText = isActive
                ? `<b>${zone.name}</b><br>${level}<br>${description}`
                : `<b>${zone.name}</b><br>当前畅通`;

            haloMarker.bindTooltip(tooltipText, {
                sticky: true,
                className: 'congestion-tooltip'
            });

            this.layers.congestionZones.addLayer(haloMarker);
        });

        // 添加限行区域
        restrictedZones.forEach(zone => {
            let topLeft, bottomRight;
            if (zone.geoCoordinates) {
                // 优先使用真实经纬度
                topLeft = [zone.geoCoordinates.topLeft.lat, zone.geoCoordinates.topLeft.lon];
                bottomRight = [zone.geoCoordinates.bottomRight.lat, zone.geoCoordinates.bottomRight.lon];
            } else {
                // 向后兼容：使用 Canvas 坐标转换
                topLeft = [
                    mapCenter[0] + (zone.region.topLeft.y - 300) * 0.001,
                    mapCenter[1] + (zone.region.topLeft.x - 400) * 0.001
                ];
                bottomRight = [
                    mapCenter[0] + (zone.region.bottomRight.y - 300) * 0.001,
                    mapCenter[1] + (zone.region.bottomRight.x - 400) * 0.001
                ];
            }

            const rectangle = L.rectangle([topLeft, bottomRight], {
                color: 'rgba(255, 107, 107, 0.6)',
                weight: 2,
                dashArray: '8, 4',
                fillColor: 'rgba(255, 107, 107, 0.1)',
                fillOpacity: 1,
                pane: 'restrictedPane'
            });

            rectangle.bindTooltip(
                `<b>⚠️ ${zone.name}</b><br>限行时段: ${zone.timeSlots.join(', ')}<br>限行车型: ${zone.vehicleType}<br>备注: ${zone.exception}`,
                { sticky: true, className: 'restriction-tooltip' }
            );

            this.layers.restrictedZones.addLayer(rectangle);
        });
    }

    // 渲染车辆选择标签
    renderVehicleTabs() {
        const container = document.getElementById('vehicleTabs');
        container.innerHTML = this.state.vehicles.map((vehicle, index) => {
            const isActive = index === this.state.currentVehicle;
            const hasRoute = vehicle.customers.length > 0;
            return `
                <div class="vehicle-tab ${isActive ? 'active' : ''} ${hasRoute ? 'has-route' : ''}"
                     onclick="app.selectVehicle(${index})"
                     style="background-color: ${hasRoute ? vehicle.color + '30' : ''}">
                    <div class="tab-dot" style="background-color: ${vehicle.color}"></div>
                    <span>${vehicle.name}</span>
                    ${hasRoute ? `<span class="tab-info">(${vehicle.customers.length}点)</span>` : ''}
                </div>
            `;
        }).join('');
    }

    // 选择车辆
    selectVehicle(index) {
        this.state.currentVehicle = index;
        this.renderVehicleTabs();
        this.updateVehiclePanel();
        this.updateRoutePanel();
        this.render();
    }

    // 渲染订单列表
    renderOrderList() {
        const container = document.getElementById('orderList');
        const regionFilter = document.getElementById('regionFilter').value;
        const sortBy = document.getElementById('sortBy').value;

        let filteredCustomers = [...customers];

        if (regionFilter !== 'all') {
            filteredCustomers = filteredCustomers.filter(c => c.region === regionFilter);
        }

        filteredCustomers.sort((a, b) => {
            switch (sortBy) {
                case 'timeWindow':
                    return this.timeToMinutes(a.timeWindow.start) - this.timeToMinutes(b.timeWindow.start);
                case 'demand':
                    return b.demand - a.demand;
                case 'priority':
                    const priorityOrder = { '最紧急': 0, '紧急': 1, '一般': 2, '灵活': 3 };
                    return priorityOrder[a.priority] - priorityOrder[b.priority];
                default:
                    return 0;
            }
        });

        container.innerHTML = filteredCustomers.map(customer => {
            const isAssigned = this.state.assignedCustomers.has(customer.id);
            const isHighlighted = this.state.highlightedCustomers.has(customer.id);
            const priorityClass = this.getPriorityClass(customer.priority);
            const assignedVehicle = this.getAssignedVehicle(customer.id);

            return `
                <div class="order-item ${isAssigned ? 'assigned' : ''} ${isHighlighted ? 'highlighted-map' : ''}"
                     data-id="${customer.id}"
                     draggable="${!isAssigned}"
                     ${isAssigned && assignedVehicle ? `style="border-left: 3px solid ${assignedVehicle.color}"` : ''}>
                    <div class="order-checkbox">
                        <input type="checkbox"
                               id="checkbox-${customer.id}"
                               class="customer-checkbox"
                               ${isHighlighted ? 'checked' : ''}
                               onchange="app.toggleCustomerHighlight('${customer.id}', this.checked)"
                               onclick="event.stopPropagation()">
                        <label for="checkbox-${customer.id}"></label>
                    </div>
                    <div class="order-content" onclick="app.highlightCustomer('${customer.id}')">
                        <div class="order-header">
                            <span class="order-id">${customer.id}</span>
                            <span class="order-priority ${priorityClass}">${customer.priority}</span>
                            ${!isAssigned ? `<button class="delete-customer-btn" onclick="event.stopPropagation(); app.deleteCustomer('${customer.id}')" title="删除客户点">×</button>` : ''}
                        </div>
                        <div class="order-name">${customer.name}</div>
                        <div class="order-details">
                            <span class="order-timewindow">${customer.timeWindow.start}-${customer.timeWindow.end}</span>
                            <span class="order-region">${customer.region}</span>
                        </div>
                        ${isAssigned && assignedVehicle ? `<div style="font-size:10px;color:#a0a0a0;margin-top:4px;">已分配: ${assignedVehicle.name}</div>` : ''}
                    </div>
                </div>
            `;
        }).join('');
    }

    // 获取分配给的车辆
    getAssignedVehicle(customerId) {
        for (const vehicle of this.state.vehicles) {
            if (vehicle.customers.includes(customerId)) {
                return vehicle;
            }
        }
        return null;
    }

    // 获取优先级样式类
    getPriorityClass(priority) {
        switch (priority) {
            case '最紧急': return 'most-urgent';
            case '紧急': return 'urgent';
            case '一般': return 'normal';
            case '灵活': return 'flexible';
            default: return 'normal';
        }
    }

    // 更新车辆配置面板
    updateVehiclePanel() {
        const vehicle = this.state.vehicles[this.state.currentVehicle];

        document.getElementById('currentVehicleName').textContent = vehicle.name;
        document.getElementById('vehicleColorIndicator').style.backgroundColor = vehicle.color;
        document.getElementById('estimatedDistance').textContent = vehicle.totalDistance.toFixed(1);
        document.getElementById('departureTime').value = vehicle.departureTime;

        // 预计耗时
        document.getElementById('estimatedDuration').textContent = `${Math.round(vehicle.estimatedDuration)} 分钟`;

        // 预计成本
        const cost = vehicle.totalDistance * this.costPerKm;
        document.getElementById('estimatedCost').textContent = `¥${cost.toFixed(2)}`;

        this.updateEstimatedEndTime();
    }

    // 更新预计结束时间
    updateEstimatedEndTime() {
        const vehicle = this.state.vehicles[this.state.currentVehicle];
        const endTimeEl = document.getElementById('estimatedEndTime');

        if (vehicle.customers.length === 0) {
            endTimeEl.textContent = '--:--';
            endTimeEl.style.color = '';
            return;
        }

        const departureMinutes = this.timeToMinutes(vehicle.departureTime);
        const endMinutes = departureMinutes + vehicle.estimatedDuration;
        const workEndMinutes = this.timeToMinutes(vehicleConfig.workEnd);

        endTimeEl.textContent = this.minutesToTime(endMinutes);

        // 检查是否超出工作时间
        if (endMinutes > workEndMinutes) {
            endTimeEl.style.color = '#ff6b6b';
            this.showToast(`警告: 预计返回时间${this.minutesToTime(endMinutes)}超出工作时段(${vehicleConfig.workEnd})`, 'warning');
        } else {
            endTimeEl.style.color = '#4ecdc4';
        }
    }

    // 更新路线面板
    updateRoutePanel() {
        const vehicle = this.state.vehicles[this.state.currentVehicle];
        const container = document.getElementById('routeList');

        let html = `<div class="route-start" style="background-color: ${vehicle.color}30; color: ${vehicle.color}">DC (配送中心) - ${vehicle.departureTime}出发</div>`;

        vehicle.customers.forEach((customerId, index) => {
            const customer = customers.find(c => c.id === customerId);
            const eta = vehicle.etaList[index];
            const isConflict = eta && (eta.arrivalTime > this.timeToMinutes(customer.timeWindow.end));

            html += `
                <div class="route-arrow">↓</div>
                <div class="route-point ${isConflict ? 'time-conflict' : ''}" draggable="true" data-index="${index}">
                    <span>
                        <span class="route-index">${index + 1}.</span>
                        ${customerId}
                    </span>
                    ${eta ? `<span class="eta-info ${isConflict ? 'warning' : ''}">${this.minutesToTime(eta.arrivalTime)}</span>` : ''}
                    <button class="remove-btn" onclick="app.removeFromRoute(${index})">&times;</button>
                </div>
            `;
        });

        if (vehicle.customers.length > 0) {
            const lastEta = vehicle.etaList[vehicle.etaList.length - 1];
            const returnTime = lastEta ? lastEta.leaveTime + (distanceMatrix[vehicle.customers[vehicle.customers.length - 1]]['DC'] / vehicleConfig.normalSpeed) * 60 : 0;
            html += '<div class="route-arrow">↓</div>';
            html += `<div class="route-start" style="background-color: ${vehicle.color}30; color: ${vehicle.color}">DC (返回) ${returnTime ? '- ' + this.minutesToTime(returnTime) : ''}</div>`;
        }

        container.innerHTML = html;
    }

    // 更新统计数据
    updateStats() {
        document.getElementById('totalOrders').textContent = customers.length;
        document.getElementById('assignedOrders').textContent = this.state.assignedCustomers.size;
    }

    // 更新路线详情面板
    updateRouteDetailsPanel() {
        const container = document.getElementById('routeDetailsList');

        // 生成每辆车的信息和路线
        let html = '';
        this.state.vehicles.forEach(vehicle => {
            if (vehicle.customers.length === 0) return;

            const cost = (vehicle.totalDistance * this.costPerKm).toFixed(2);

            html += `
                <div class="vehicle-route-detail" style="border-left: 3px solid ${vehicle.color}">
                    <div class="vehicle-info-row">
                        <div class="vehicle-info-header">
                            <div class="vehicle-dot" style="background-color: ${vehicle.color}"></div>
                            <span class="vehicle-title">${vehicle.name}</span>
                        </div>
                        <div class="vehicle-stats">
                            <span>出发: <strong>${vehicle.departureTime}</strong></span>
                            <span>里程: <strong>${vehicle.totalDistance.toFixed(1)}km</strong></span>
                            <span>耗时: <strong>${Math.round(vehicle.estimatedDuration)}分钟</strong></span>
                            <span>成本: <strong>¥${cost}</strong></span>
                        </div>
                    </div>
                    <div class="vehicle-route-row">
                        <span class="route-label">路线:</span>
                        <div class="route-flow">
                            <span class="route-node start">DC</span>
            `;

            vehicle.customers.forEach((customerId, index) => {
                const customer = customers.find(c => c.id === customerId);
                const eta = vehicle.etaList[index];
                const isConflict = eta && (eta.arrivalTime > this.timeToMinutes(customer.timeWindow.end));

                html += `
                    <span class="route-arrow">→</span>
                    <span class="route-node ${isConflict ? 'conflict' : ''}" title="${customer.name} [${customer.timeWindow.start}-${customer.timeWindow.end}]">
                        ${customerId}
                        <small>${eta ? this.minutesToTime(eta.arrivalTime) : '--:--'}</small>
                    </span>
                `;
            });

            html += `
                            <span class="route-arrow">→</span>
                            <span class="route-node end">DC</span>
                        </div>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html || '<div style="color:#a0a0a0;font-size:12px;padding:10px;">暂无已规划路线</div>';
    }

    // 切换详情面板
    toggleDetailsPanel() {
        const panel = document.getElementById('routeDetailsPanel');
        this.state.detailsPanelCollapsed = !this.state.detailsPanelCollapsed;
        panel.classList.toggle('collapsed', this.state.detailsPanelCollapsed);
    }

    // 时间转换工具
    timeToMinutes(timeStr) {
        const [hours, minutes] = timeStr.split(':').map(Number);
        return hours * 60 + minutes;
    }

    minutesToTime(minutes) {
        const hours = Math.floor(minutes / 60);
        const mins = Math.floor(minutes % 60);
        return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
    }

    // 坐标转换（考虑视图变换）
    screenToWorld(x, y) {
        return {
            x: (x - this.view.offsetX) / this.view.scale,
            y: (y - this.view.offsetY) / this.view.scale
        };
    }

    worldToScreen(x, y) {
        return {
            x: x * this.view.scale + this.view.offsetX,
            y: y * this.view.scale + this.view.offsetY
        };
    }

    // 获取位置处的客户
    getCustomerAtPosition(e) {
        const rect = this.canvas.getBoundingClientRect();
        const screenX = e.clientX - rect.left;
        const screenY = e.clientY - rect.top;
        const world = this.screenToWorld(screenX, screenY);

        for (const customer of customers) {
            const dx = world.x - customer.coordinates.x;
            const dy = world.y - customer.coordinates.y;
            if (Math.sqrt(dx * dx + dy * dy) < 15 / this.view.scale) {
                return customer;
            }
        }
        return null;
    }

    // 鼠标移动处理
    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        const screenX = e.clientX - rect.left;
        const screenY = e.clientY - rect.top;

        // 处理地图拖拽
        if (this.view.isDragging) {
            const dx = e.clientX - this.view.dragStart.x;
            const dy = e.clientY - this.view.dragStart.y;
            this.view.offsetX += dx;
            this.view.offsetY += dy;
            this.view.dragStart = { x: e.clientX, y: e.clientY };
            this.render();
            return;
        }

        const world = this.screenToWorld(screenX, screenY);

        // 检测悬停的客户点
        let hovered = null;
        for (const customer of customers) {
            const dx = world.x - customer.coordinates.x;
            const dy = world.y - customer.coordinates.y;
            if (Math.sqrt(dx * dx + dy * dy) < 15 / this.view.scale) {
                hovered = customer;
                break;
            }
        }

        // 检测配送中心
        if (!hovered) {
            const dx = world.x - depot.coordinates.x;
            const dy = world.y - depot.coordinates.y;
            if (Math.sqrt(dx * dx + dy * dy) < 20 / this.view.scale) {
                hovered = depot;
            }
        }

        // 检测路段悬停
        let hoveredSeg = null;
        if (!hovered) {
            hoveredSeg = this.getSegmentAtPosition(world.x, world.y);
        }

        if (hovered !== this.state.hoveredCustomer || hoveredSeg !== this.state.hoveredSegment) {
            this.state.hoveredCustomer = hovered;
            this.state.hoveredSegment = hoveredSeg;
            this.updateTooltip(hovered, e.clientX, e.clientY);
            this.updateSegmentTooltip(hoveredSeg, e.clientX, e.clientY);
            this.render();
        }
    }

    // 获取路段
    getSegmentAtPosition(x, y) {
        for (const vehicle of this.state.vehicles) {
            if (vehicle.customers.length === 0) continue;

            const fullRoute = ['DC', ...vehicle.customers, 'DC'];
            for (let i = 0; i < fullRoute.length - 1; i++) {
                const fromId = fullRoute[i];
                const toId = fullRoute[i + 1];
                const from = fromId === 'DC' ? depot.coordinates : customers.find(c => c.id === fromId).coordinates;
                const to = toId === 'DC' ? depot.coordinates : customers.find(c => c.id === toId).coordinates;

                if (this.pointNearSegment(x, y, from, to, 10 / this.view.scale)) {
                    return {
                        vehicle: vehicle,
                        fromId: fromId,
                        toId: toId,
                        distance: distanceMatrix[fromId][toId]
                    };
                }
            }
        }
        return null;
    }

    // 判断点是否靠近线段
    pointNearSegment(px, py, from, to, threshold) {
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const lengthSq = dx * dx + dy * dy;
        if (lengthSq === 0) return false;

        let t = Math.max(0, Math.min(1, ((px - from.x) * dx + (py - from.y) * dy) / lengthSq));
        const nearX = from.x + t * dx;
        const nearY = from.y + t * dy;
        const dist = Math.sqrt((px - nearX) ** 2 + (py - nearY) ** 2);

        return dist < threshold;
    }

    // 更新客户提示框
    updateTooltip(customer, x, y) {
        const tooltip = document.getElementById('customerTooltip');

        if (!customer) {
            tooltip.style.display = 'none';
            return;
        }

        tooltip.style.display = 'block';
        tooltip.style.left = `${x + 15}px`;
        tooltip.style.top = `${y + 15}px`;

        if (customer.id === 'DC') {
            document.getElementById('tooltipHeader').textContent = '配送中心';
            document.getElementById('tooltipContent').innerHTML = `
                <div class="tooltip-row"><span class="tooltip-label">名称:</span><span class="tooltip-value">${depot.name}</span></div>
                <div class="tooltip-row"><span class="tooltip-label">位置:</span><span class="tooltip-value">${depot.location}</span></div>
                <div class="tooltip-row"><span class="tooltip-label">运营时间:</span><span class="tooltip-value">${depot.operatingHours.start}-${depot.operatingHours.end}</span></div>
            `;
        } else {
            document.getElementById('tooltipHeader').textContent = `${customer.id} - ${customer.name}`;

            // 查找该客户的配送诊断信息
            let diagnosisHtml = '';
            if (this.state.mode === 'simulation' || this.state.mode === 'result') {
                for (const vehicle of this.state.vehicles) {
                    const arrival = vehicle.simArrivalTimes.find(a => a.customerId === customer.id);
                    if (arrival) {
                        if (arrival.inTimeWindow) {
                            diagnosisHtml = `<div class="tooltip-row" style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.2);"><span style="color:#2ecc71;font-weight:600;">✓ ${vehicle.name}配送准时，${this.minutesToTime(arrival.arrivalTime)}到达</span></div>`;
                        } else {
                            diagnosisHtml = `<div class="tooltip-row" style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.2);"><span style="color:#ff6b6b;font-weight:600;">⚠ ${vehicle.name}配送超时！${this.minutesToTime(arrival.arrivalTime)}到达，时间窗${customer.timeWindow.start}-${customer.timeWindow.end}</span></div>`;
                        }
                        break;
                    }
                }
            }

            document.getElementById('tooltipContent').innerHTML = `
                <div class="tooltip-row"><span class="tooltip-label">类型:</span><span class="tooltip-value">${customer.type}</span></div>
                <div class="tooltip-row"><span class="tooltip-label">地址:</span><span class="tooltip-value">${customer.address}</span></div>
                <div class="tooltip-row"><span class="tooltip-label">需求量:</span><span class="tooltip-value">${customer.demand}件</span></div>
                <div class="tooltip-row"><span class="tooltip-label">时间窗:</span><span class="tooltip-value">${customer.timeWindow.start}-${customer.timeWindow.end}</span></div>
                <div class="tooltip-row"><span class="tooltip-label">优先级:</span><span class="tooltip-value">${customer.priority}</span></div>
                <div class="tooltip-row"><span class="tooltip-label">区域:</span><span class="tooltip-value">${customer.region}</span></div>
                ${customer.specialRequirements ? `<div class="tooltip-row"><span class="tooltip-label">备注:</span><span class="tooltip-value">${customer.specialRequirements}</span></div>` : ''}
                ${diagnosisHtml}
            `;
        }
    }

    // 更新路段提示框
    updateSegmentTooltip(segment, x, y) {
        const tooltip = document.getElementById('segmentTooltip');

        if (!segment) {
            tooltip.style.display = 'none';
            return;
        }

        tooltip.style.display = 'block';
        tooltip.style.left = `${x + 15}px`;
        tooltip.style.top = `${y + 15}px`;

        const speed = this.getSpeedOnSegment(segment);
        const time = (segment.distance / speed) * 60;

        document.getElementById('segmentTooltipHeader').textContent = `路段: ${segment.fromId} → ${segment.toId}`;
        document.getElementById('segmentTooltipContent').innerHTML = `
            <div class="tooltip-row"><span class="tooltip-label">车辆:</span><span class="tooltip-value">${segment.vehicle.name}</span></div>
            <div class="tooltip-row"><span class="tooltip-label">距离:</span><span class="tooltip-value">${segment.distance.toFixed(1)} km</span></div>
            <div class="tooltip-row"><span class="tooltip-label">预计速度:</span><span class="tooltip-value">${speed} km/h</span></div>
            <div class="tooltip-row"><span class="tooltip-label">预计耗时:</span><span class="tooltip-value">${Math.round(time)} 分钟</span></div>
        `;
    }

    // 获取路段速度
    getSpeedOnSegment(segment) {
        const from = segment.fromId === 'DC' ? depot.coordinates : customers.find(c => c.id === segment.fromId).coordinates;
        const to = segment.toId === 'DC' ? depot.coordinates : customers.find(c => c.id === segment.toId).coordinates;
        const midX = (from.x + to.x) / 2;
        const midY = (from.y + to.y) / 2;

        let speedFactor = 1;
        for (const zone of congestionZones) {
            if (this.isInZone(midX, midY, zone.region)) {
                for (const slot of zone.timeSlots) {
                    const slotStart = this.timeToMinutes(slot.start);
                    const slotEnd = this.timeToMinutes(slot.end);
                    if (this.state.viewTime >= slotStart && this.state.viewTime <= slotEnd) {
                        speedFactor = Math.min(speedFactor, slot.speedFactor);
                    }
                }
            }
        }

        return Math.round(vehicleConfig.normalSpeed * speedFactor);
    }

    // 点击处理
    handleClick(e) {
        if (this.state.mode !== 'planning') return;
        if (this.view.isDragging) return;

        const customer = this.getCustomerAtPosition(e);
        if (customer && customer.id !== 'DC') {
            this.addToRoute(customer.id);
        }
    }

    // 右键点击处理
    handleRightClick(e) {
        e.preventDefault();
        if (this.state.mode !== 'planning') return;

        const customer = this.getCustomerAtPosition(e);
        if (customer && customer.id !== 'DC') {
            this.removeCustomerFromRoute(customer.id);
        }
    }

    // 添加客户到路线
    addToRoute(customerId) {
        const vehicle = this.state.vehicles[this.state.currentVehicle];
        const customer = customers.find(c => c.id === customerId);

        if (this.state.assignedCustomers.has(customerId)) {
            this.showToast('该客户已被分配到其他车辆', 'warning');
            return;
        }


        // 检查限行区域
        this.checkRestrictionZone(customer);

        // 保存操作历史
        this.state.operationHistory.push({
            type: 'add',
            vehicleId: this.state.currentVehicle,
            customerId: customerId
        });

        // 添加到路线
        vehicle.customers.push(customerId);
        vehicle.currentLoad += customer.demand;
        this.state.assignedCustomers.add(customerId);

        // 计算距离和ETA
        this.calculateVehicleDistance(vehicle);
        this.calculateVehicleETA(vehicle);

        // 清空仿真状态（路线修改后需重新仿真）
        this.clearVehicleSimulationState(vehicle);

        // 更新UI
        this.updateVehiclePanel();
        this.updateRoutePanel();
        this.updateStats();
        this.renderOrderList();
        this.renderVehicleTabs();
        this.updateRouteDetailsPanel();
        this.render();

        this.showToast(`已添加 ${customerId} 到 ${vehicle.name}`, 'success');
    }

    // 检查限行区域
    checkRestrictionZone(customer) {
        for (const zone of restrictedZones) {
            if (this.isInZone(customer.coordinates.x, customer.coordinates.y, zone.region)) {
                document.getElementById('restrictionInfo').innerHTML = `
                    <h3>${zone.name}</h3>
                    <p><strong>限行时段:</strong> ${zone.timeSlots.join(', ')}</p>
                    <p><strong>限行车型:</strong> ${zone.vehicleType}</p>
                    <p class="note">注意: ${zone.exception}</p>
                    <p>您选择的客户点 ${customer.id} 位于限行区域内，请合理安排配送时间。</p>
                `;
                document.getElementById('restrictionModal').style.display = 'flex';
                break;
            }
        }
    }

    // 隐藏限行提示
    hideRestrictionModal() {
        document.getElementById('restrictionModal').style.display = 'none';
    }

    // 从路线移除客户
    removeFromRoute(index) {
        const vehicle = this.state.vehicles[this.state.currentVehicle];
        const customerId = vehicle.customers[index];
        const customer = customers.find(c => c.id === customerId);

        this.state.operationHistory.push({
            type: 'remove',
            vehicleId: this.state.currentVehicle,
            customerId: customerId,
            index: index
        });

        vehicle.customers.splice(index, 1);
        vehicle.currentLoad -= customer.demand;
        this.state.assignedCustomers.delete(customerId);

        this.calculateVehicleDistance(vehicle);
        this.calculateVehicleETA(vehicle);

        // 清空仿真状态（路线修改后需重新仿真）
        this.clearVehicleSimulationState(vehicle);

        this.updateVehiclePanel();
        this.updateRoutePanel();
        this.updateStats();
        this.renderOrderList();
        this.renderVehicleTabs();
        this.updateRouteDetailsPanel();
        this.render();
    }

    // 从路线移除指定客户
    removeCustomerFromRoute(customerId) {
        const vehicle = this.state.vehicles[this.state.currentVehicle];
        const index = vehicle.customers.indexOf(customerId);
        if (index !== -1) {
            this.removeFromRoute(index);
        }
    }

    // 计算车辆总距离
    calculateVehicleDistance(vehicle) {
        let totalDistance = 0;
        let prevPoint = 'DC';

        for (const customerId of vehicle.customers) {
            totalDistance += distanceMatrix[prevPoint][customerId];
            prevPoint = customerId;
        }

        if (vehicle.customers.length > 0) {
            totalDistance += distanceMatrix[prevPoint]['DC'];
        }

        vehicle.totalDistance = totalDistance;
    }

    // 计算车辆预计到达时间
    calculateVehicleETA(vehicle) {
        vehicle.etaList = [];
        if (vehicle.customers.length === 0) {
            vehicle.estimatedDuration = 0;
            return;
        }

        const departureMinutes = this.timeToMinutes(vehicle.departureTime);
        let currentTime = departureMinutes;
        let prevPoint = 'DC';

        for (const customerId of vehicle.customers) {
            const distance = distanceMatrix[prevPoint][customerId];

            // 计算速度（考虑拥堵）
            const speed = this.getSegmentSpeed(prevPoint, customerId, currentTime);
            const travelTime = (distance / speed) * 60;

            currentTime += travelTime;

            const customer = customers.find(c => c.id === customerId);
            const windowStart = this.timeToMinutes(customer.timeWindow.start);

            // 如果提前到达，等待到时间窗开始
            if (currentTime < windowStart) {
                currentTime = windowStart;
            }

            vehicle.etaList.push({
                customerId: customerId,
                arrivalTime: currentTime,
                serviceStart: currentTime,
                leaveTime: currentTime + serviceTime
            });

            currentTime += serviceTime;
            prevPoint = customerId;
        }

        // 返回时间
        const returnDistance = distanceMatrix[prevPoint]['DC'];
        const returnSpeed = this.getSegmentSpeed(prevPoint, 'DC', currentTime);
        currentTime += (returnDistance / returnSpeed) * 60;

        vehicle.estimatedDuration = currentTime - departureMinutes;
    }

    // 获取路段速度
    getSegmentSpeed(fromId, toId, time) {
        const from = fromId === 'DC' ? depot.coordinates : customers.find(c => c.id === fromId).coordinates;
        const to = toId === 'DC' ? depot.coordinates : customers.find(c => c.id === toId).coordinates;
        const midX = (from.x + to.x) / 2;
        const midY = (from.y + to.y) / 2;

        let speedFactor = 1;
        for (const zone of congestionZones) {
            if (this.isInZone(midX, midY, zone.region)) {
                for (const slot of zone.timeSlots) {
                    const slotStart = this.timeToMinutes(slot.start);
                    const slotEnd = this.timeToMinutes(slot.end);
                    if (time >= slotStart && time <= slotEnd) {
                        speedFactor = Math.min(speedFactor, slot.speedFactor);
                    }
                }
            }
        }

        return vehicleConfig.normalSpeed * speedFactor;
    }

    // 计算所有路线
    calculateAllRoutes() {
        let hasRoutes = false;
        let conflicts = [];

        for (const vehicle of this.state.vehicles) {
            if (vehicle.customers.length > 0) {
                hasRoutes = true;
                this.calculateVehicleDistance(vehicle);
                this.calculateVehicleETA(vehicle);

                // 检查时间窗冲突（检查是否在时间窗范围内）
                vehicle.etaList.forEach((eta, index) => {
                    const customer = customers.find(c => c.id === eta.customerId);
                    const windowStart = this.timeToMinutes(customer.timeWindow.start);
                    const windowEnd = this.timeToMinutes(customer.timeWindow.end);

                    // 检查是否超出时间窗结束时间
                    if (eta.arrivalTime > windowEnd) {
                        conflicts.push({
                            vehicle: vehicle.name,
                            customer: eta.customerId,
                            eta: this.minutesToTime(eta.arrivalTime),
                            window: customer.timeWindow.end,
                            type: 'late'
                        });
                    }
                    // 理论上不会提前到达（因为calculateVehicleETA已经处理），但为了健壮性还是检查
                    else if (eta.arrivalTime < windowStart) {
                        conflicts.push({
                            vehicle: vehicle.name,
                            customer: eta.customerId,
                            eta: this.minutesToTime(eta.arrivalTime),
                            window: customer.timeWindow.start,
                            type: 'early'
                        });
                    }
                });
            }
        }

        if (!hasRoutes) {
            this.showToast('请先规划至少一辆车的配送路线', 'warning');
            return;
        }

        this.state.routeCalculated = true;

        // 更新所有UI
        this.updateVehiclePanel();
        this.updateRoutePanel();
        this.renderVehicleTabs();
        this.updateRouteDetailsPanel();
        this.render();

        if (conflicts.length > 0) {
            let msg = `发现 ${conflicts.length} 个时间窗冲突:\n`;
            conflicts.slice(0, 3).forEach(c => {
                if (c.type === 'late') {
                    msg += `${c.vehicle} - ${c.customer}: 预计${c.eta}到达，超过时间窗截止${c.window}\n`;
                } else if (c.type === 'early') {
                    msg += `${c.vehicle} - ${c.customer}: 预计${c.eta}到达，早于时间窗开始${c.window}\n`;
                }
            });
            this.showToast(msg, 'warning');
        } else {
            this.showToast('路线计算完成，无时间窗冲突', 'success');
        }
    }

    // 确认当前车辆路线
    confirmRoute() {
        const vehicle = this.state.vehicles[this.state.currentVehicle];

        if (vehicle.customers.length === 0) {
            this.showToast('当前车辆没有配送任务', 'warning');
            return;
        }

        vehicle.status = 'ready';

        // 切换到下一辆未规划的车
        let nextVehicle = -1;
        for (let i = 0; i < this.state.vehicles.length; i++) {
            if (this.state.vehicles[i].customers.length === 0) {
                nextVehicle = i;
                break;
            }
        }

        if (nextVehicle !== -1) {
            this.state.currentVehicle = nextVehicle;
            this.showToast(`${vehicle.name} 路线已确认，切换到 ${this.state.vehicles[nextVehicle].name}`, 'success');
        } else {
            this.showToast(`${vehicle.name} 路线已确认，所有车辆已规划完成`, 'info');
        }

        this.renderVehicleTabs();
        this.updateVehiclePanel();
        this.updateRoutePanel();
        this.updateRouteDetailsPanel();
        this.render();
    }

    // 撤销上一步操作
    undoLastAction() {
        if (this.state.operationHistory.length === 0) {
            this.showToast('没有可撤销的操作', 'info');
            return;
        }

        const action = this.state.operationHistory.pop();
        const vehicle = this.state.vehicles[action.vehicleId];
        const customer = customers.find(c => c.id === action.customerId);

        if (action.type === 'add') {
            const index = vehicle.customers.indexOf(action.customerId);
            if (index !== -1) {
                vehicle.customers.splice(index, 1);
                vehicle.currentLoad -= customer.demand;
                this.state.assignedCustomers.delete(action.customerId);
            }
        } else if (action.type === 'remove') {
            vehicle.customers.splice(action.index, 0, action.customerId);
            vehicle.currentLoad += customer.demand;
            this.state.assignedCustomers.add(action.customerId);
        }

        this.calculateVehicleDistance(vehicle);
        this.calculateVehicleETA(vehicle);

        // 清空仿真状态（路线修改后需重新仿真）
        this.clearVehicleSimulationState(vehicle);

        this.updateVehiclePanel();
        this.updateRoutePanel();
        this.updateStats();
        this.renderOrderList();
        this.renderVehicleTabs();
        this.updateRouteDetailsPanel();
        this.render();

        this.showToast('已撤销上一步操作', 'success');
    }

    // 清空车辆仿真状态
    clearVehicleSimulationState(vehicle) {
        vehicle.simPosition = { ...depot.coordinates };
        vehicle.simProgress = 0;
        vehicle.simCurrentSegment = 0;
        vehicle.simArrivalTimes = [];
        vehicle.simDeliveries = [];
        vehicle.simCurrentTime = undefined;
        vehicle.simSegmentStartTime = undefined;
    }

    // 清空当前路线
    clearCurrentRoute() {
        const vehicle = this.state.vehicles[this.state.currentVehicle];

        for (const customerId of vehicle.customers) {
            this.state.assignedCustomers.delete(customerId);
        }

        vehicle.customers = [];
        vehicle.currentLoad = 0;
        vehicle.totalDistance = 0;
        vehicle.estimatedDuration = 0;
        vehicle.etaList = [];
        vehicle.status = 'idle';

        // 清空仿真状态（修复路线修改后仿真时间错误的bug）
        this.clearVehicleSimulationState(vehicle);

        this.updateVehiclePanel();
        this.updateRoutePanel();
        this.updateStats();
        this.renderOrderList();
        this.renderVehicleTabs();
        this.updateRouteDetailsPanel();
        this.render();

        this.showToast('已清空当前车辆路线', 'info');
    }

    // 切换城市
    switchCity(cityKey) {
        if (cityKey === this.currentCity) return;

        const cityConfig = CITY_DATA_MAP[cityKey];
        if (!cityConfig) {
            this.showToast('城市数据不存在', 'error');
            return;
        }

        // 检查城市数据是否已加载
        const cityData = cityConfig.getData();
        if (!cityData || !cityData.depot) {
            this.showToast(`${cityConfig.name}数据加载失败`, 'error');
            document.getElementById('citySelect').value = this.currentCity;
            return;
        }

        // 更新当前城市
        this.currentCity = cityKey;
        this.cityData = cityData;

        // 更新全局变量以兼容现有代码
        window.depot = cityData.depot;
        window.customers = cityData.customers;
        window.congestionZones = cityData.congestionZones;
        window.restrictedZones = cityData.restrictedZones;
        window.distanceMatrix = cityData.distanceMatrix;
        window.vehicleConfig = cityData.vehicleConfig;
        window.speedConfig = cityData.speedConfig;

        // 更新地图视图
        const mapConfig = cityConfig.mapConfig;
        this.map.setView(mapConfig.center, mapConfig.zoom);

        // 更新区域筛选器
        this.updateRegionFilter(cityConfig.regions);

        // 重置状态（保留 viewTime，继承用户选择的时段）
        this.state.mode = 'planning';
        this.state.currentVehicle = 0;
        this.state.assignedCustomers.clear();
        this.state.selectedCustomer = null;
        this.state.hoveredCustomer = null;
        this.state.simulationTime = 360;
        // viewTime 保持不变，继承用户当前选择的时段
        this.state.isPaused = false;
        this.state.operationHistory = [];
        this.state.routeCalculated = false;

        // 重新初始化车辆
        this.initVehiclesWithData(cityData);

        // 重新渲染
        document.getElementById('simControlSection').style.display = 'none';
        document.getElementById('calculateRouteBtn').disabled = false;
        document.getElementById('confirmRouteBtn').disabled = false;
        document.getElementById('startSimBtn').disabled = false;

        this.initUI();
        this.render();

        this.showToast(`已切换到${cityConfig.name}`, 'success');
    }

    // 更新区域筛选器
    updateRegionFilter(regions) {
        const select = document.getElementById('regionFilter');
        select.innerHTML = '<option value="all">全部区域</option>';
        regions.forEach(region => {
            const option = document.createElement('option');
            option.value = region;
            option.textContent = region;
            select.appendChild(option);
        });
    }

    // 使用指定城市数据初始化车辆
    initVehiclesWithData(cityData) {
        const vConfig = cityData.vehicleConfig || vehicleConfig;
        this.state.vehicles = [];
        for (let i = 0; i < this.state.vehicleCount; i++) {
            this.state.vehicles.push({
                id: i,
                name: `车辆${i + 1}`,
                color: vConfig.colors[i % vConfig.colors.length],
                route: [],
                customers: [],
                departureTime: '06:00',
                currentLoad: 0,
                totalDistance: 0,
                estimatedDuration: 0,
                status: 'idle',
                etaList: [],
                simPosition: { ...cityData.depot.coordinates },
                simProgress: 0,
                simCurrentSegment: 0,
                simArrivalTimes: [],
                simDeliveries: [],
                simCurrentTime: undefined,
                simSegmentStartTime: undefined
            });
        }
    }

    resetAll() {
        this.state.mode = 'planning';
        this.state.currentVehicle = 0;
        this.state.assignedCustomers.clear();
        this.state.selectedCustomer = null;
        this.state.hoveredCustomer = null;
        this.state.simulationTime = 360;
        this.state.viewTime = 360;
        this.state.isPaused = false;
        this.state.operationHistory = [];
        this.state.routeCalculated = false;

        this.initVehicles();

        document.getElementById('simControlSection').style.display = 'none';
        document.getElementById('calculateRouteBtn').disabled = false;
        document.getElementById('confirmRouteBtn').disabled = false;
        document.getElementById('startSimBtn').disabled = false;

        this.initUI();
        this.render();

        this.showToast('已重置所有数据', 'info');
    }

    // 高亮客户点
    highlightCustomer(customerId) {
        this.state.selectedCustomer = customerId;
        this.render();

        document.querySelectorAll('.order-item').forEach(item => {
            item.classList.remove('highlighted');
            if (item.dataset.id === customerId) {
                item.classList.add('highlighted');
            }
        });
    }

    // 开始仿真
    startSimulation() {
        const hasRoutes = this.state.vehicles.some(v => v.customers.length > 0);
        if (!hasRoutes) {
            this.showToast('请先规划至少一辆车的配送路线', 'warning');
            return;
        }

        const unassigned = customers.filter(c => !this.state.assignedCustomers.has(c.id));
        if (unassigned.length > 0) {
            this.showToast(`还有 ${unassigned.length} 个订单未分配`, 'warning');
        }

        this.state.mode = 'simulation';
        this.state.isPaused = false;

        for (const vehicle of this.state.vehicles) {
            if (vehicle.customers.length > 0) {
                vehicle.status = 'waiting';
                vehicle.simPosition = { ...depot.coordinates };
                vehicle.simProgress = 0;
                vehicle.simCurrentSegment = 0;
                vehicle.simArrivalTimes = [];
                vehicle.simDeliveries = [];
                // 重置仿真时间变量（修复多次仿真时间计算错误的bug）
                vehicle.simCurrentTime = undefined;
                vehicle.simSegmentStartTime = undefined;
            }
        }

        const earliestDeparture = Math.min(...this.state.vehicles
            .filter(v => v.customers.length > 0)
            .map(v => this.timeToMinutes(v.departureTime)));
        this.state.simulationTime = earliestDeparture;
        this.state.viewTime = earliestDeparture;

        document.getElementById('simControlSection').style.display = 'block';
        document.getElementById('startSimBtn').disabled = true;
        document.getElementById('pauseBtn').style.display = 'block';
        document.getElementById('resumeBtn').style.display = 'none';

        this.showToast('仿真试运行开始', 'info');
        this.simulationLoop();
    }

    // 仿真循环
    simulationLoop() {
        if (this.state.mode !== 'simulation') return;
        if (this.state.isPaused) {
            requestAnimationFrame(() => this.simulationLoop());
            return;
        }

        const timeStep = this.state.simulationSpeed * 0.25;
        this.state.simulationTime += timeStep;
        this.state.viewTime = this.state.simulationTime;

        document.getElementById('simTime').textContent = `当前时间: ${this.minutesToTime(this.state.simulationTime)}`;
        document.getElementById('timeSlider').value = this.state.simulationTime;
        document.getElementById('sliderTimeDisplay').textContent = this.minutesToTime(this.state.simulationTime);

        let allCompleted = true;

        for (const vehicle of this.state.vehicles) {
            if (vehicle.customers.length === 0) continue;

            const departureMinutes = this.timeToMinutes(vehicle.departureTime);

            if (this.state.simulationTime < departureMinutes) {
                vehicle.status = 'waiting';
                allCompleted = false;
                continue;
            }

            this.updateVehiclePosition(vehicle, timeStep);

            if (vehicle.status !== 'completed') {
                allCompleted = false;
            }
        }

        this.render();

        if (allCompleted) {
            this.endSimulation();
            return;
        }

        requestAnimationFrame(() => this.simulationLoop());
    }

    // 更新车辆位置
    updateVehiclePosition(vehicle, timeStep) {
        if (vehicle.status === 'completed') return;

        vehicle.status = 'running';

        const fullRoute = ['DC', ...vehicle.customers, 'DC'];

        if (vehicle.simCurrentSegment >= fullRoute.length - 1) {
            vehicle.status = 'completed';
            vehicle.simPosition = { ...depot.coordinates };
            return;
        }

        const fromId = fullRoute[vehicle.simCurrentSegment];
        const toId = fullRoute[vehicle.simCurrentSegment + 1];

        const fromPos = fromId === 'DC' ? depot.coordinates : customers.find(c => c.id === fromId).coordinates;
        const toPos = toId === 'DC' ? depot.coordinates : customers.find(c => c.id === toId).coordinates;

        // 初始化车辆自己的时间（如果还没有）
        if (!vehicle.simCurrentTime) {
            vehicle.simCurrentTime = this.timeToMinutes(vehicle.departureTime);
        }

        // 如果是新路段的开始（progress为0），记录开始时间
        if (vehicle.simProgress === 0) {
            vehicle.simSegmentStartTime = vehicle.simCurrentTime;
        }

        // 使用路段开始时的时间计算速度（与calculateVehicleETA保持一致）
        const segmentSpeed = this.getSegmentSpeed(fromId, toId, vehicle.simSegmentStartTime);

        const distance = distanceMatrix[fromId][toId];
        const travelTimeMinutes = (distance / segmentSpeed) * 60;
        const progressIncrement = timeStep / travelTimeMinutes;

        vehicle.simProgress += progressIncrement;

        // 同步更新车辆的时间（行驶时间）
        vehicle.simCurrentTime += timeStep;

        if (vehicle.simProgress >= 1) {
            vehicle.simProgress = 0;
            vehicle.simCurrentSegment++;

            if (toId !== 'DC') {
                const customer = customers.find(c => c.id === toId);
                // 使用车辆自己的时间，而不是全局simulationTime
                let arrivalTime = vehicle.simCurrentTime || this.state.simulationTime;
                const windowStart = this.timeToMinutes(customer.timeWindow.start);
                const windowEnd = this.timeToMinutes(customer.timeWindow.end);

                // 如果提前到达，等待到时间窗开始（与calculateVehicleETA逻辑一致）
                if (arrivalTime < windowStart) {
                    arrivalTime = windowStart;
                    vehicle.simCurrentTime = windowStart; // 只更新车辆自己的时间
                }

                vehicle.simArrivalTimes.push({
                    customerId: toId,
                    arrivalTime: arrivalTime,
                    inTimeWindow: arrivalTime >= windowStart && arrivalTime <= windowEnd
                });

                if (!vehicle.simArrivalTimes[vehicle.simArrivalTimes.length - 1].inTimeWindow) {
                    this.showToast(`${vehicle.name} 到达 ${toId}，超出时间窗！`, 'warning');
                }

                // 增加服务时间到车辆自己的时间
                vehicle.simCurrentTime = arrivalTime + serviceTime;
            }

            vehicle.simPosition = { ...toPos };
        } else {
            vehicle.simPosition = {
                x: fromPos.x + (toPos.x - fromPos.x) * vehicle.simProgress,
                y: fromPos.y + (toPos.y - fromPos.y) * vehicle.simProgress
            };
        }
    }

    // 判断点是否在区域内
    isInZone(x, y, region) {
        return x >= region.topLeft.x && x <= region.bottomRight.x &&
               y >= region.topLeft.y && y <= region.bottomRight.y;
    }

    // 暂停仿真
    pauseSimulation() {
        this.state.isPaused = true;
        document.getElementById('pauseBtn').style.display = 'none';
        document.getElementById('resumeBtn').style.display = 'block';
    }

    // 继续仿真
    resumeSimulation() {
        this.state.isPaused = false;
        document.getElementById('pauseBtn').style.display = 'block';
        document.getElementById('resumeBtn').style.display = 'none';
    }

    // 结束仿真
    endSimulation() {
        this.state.mode = 'result';

        // 恢复按钮状态，允许重复运行仿真
        document.getElementById('startSimBtn').disabled = false;
        document.getElementById('simControlSection').style.display = 'none';

        this.showToast('仿真试运行完成！', 'success');
        this.calculateAndShowResults();
    }

    // 计算并显示结果
    calculateAndShowResults() {
        let totalDelivered = 0;
        let onTimeDeliveries = 0;
        let totalMileage = 0;
        let totalLoad = 0;
        let totalBoxes = 0;        // 新增：总箱数
        let totalWeight = 0;       // 新增：总重量(kg)
        let vehiclesUsed = 0;
        let earliestDeparture = Infinity;
        let latestReturn = 0;
        let cargoTypes = {};       // 新增：货物类型统计

        const vehicleDetails = [];

        for (const vehicle of this.state.vehicles) {
            if (vehicle.customers.length === 0) continue;

            vehiclesUsed++;
            totalMileage += vehicle.totalDistance;
            totalLoad += vehicle.currentLoad;

            const departure = this.timeToMinutes(vehicle.departureTime);
            earliestDeparture = Math.min(earliestDeparture, departure);

            let returnTime = departure + vehicle.estimatedDuration;
            latestReturn = Math.max(latestReturn, returnTime);

            let vehicleOnTime = 0;
            let vehicleBoxes = 0;
            let vehicleWeight = 0;

            for (const arrival of vehicle.simArrivalTimes) {
                totalDelivered++;
                const customer = customers.find(c => c.id === arrival.customerId);

                // 统计箱数和重量
                vehicleBoxes += customer.demand;
                vehicleWeight += customer.totalWeight;
                totalBoxes += customer.demand;
                totalWeight += customer.totalWeight;

                // 统计货物类型
                if (customer.cargoType) {
                    const types = customer.cargoType.split('、');
                    types.forEach(type => {
                        cargoTypes[type] = (cargoTypes[type] || 0) + 1;
                    });
                }

                if (arrival.inTimeWindow) {
                    onTimeDeliveries++;
                    vehicleOnTime++;
                }
            }

            vehicleDetails.push({
                vehicle: vehicle,
                onTime: vehicleOnTime,
                total: vehicle.customers.length,
                boxes: vehicleBoxes,
                weight: vehicleWeight
            });
        }

        const completionRate = (totalDelivered / customers.length) * 100;
        const timeWindowRate = totalDelivered > 0 ? (onTimeDeliveries / totalDelivered) * 100 : 0;
        const totalDuration = latestReturn - earliestDeparture;
        const avgUtilization = vehiclesUsed > 0 ? (totalLoad / (vehiclesUsed * vehicleConfig.capacity)) * 100 : 0;

        // 新增：重量利用率（基于1吨载重限制）
        const weightUtilization = vehiclesUsed > 0 ? (totalWeight / (vehiclesUsed * vehicleConfig.maxWeight)) * 100 : 0;

        const totalFuelConsumption = totalMileage * vehicleConfig.fuelConsumption;
        const totalCost = totalMileage * this.costPerKm;

        // 里程效率评分：基准里程为每个客户平均5km，总基准里程 = 客户数 * 5
        const baseMileage = totalDelivered * 5;
        const mileageEfficiency = baseMileage > 0 ? Math.min(100, (baseMileage / Math.max(totalMileage, baseMileage * 0.5)) * 100) : 0;

        // 100分制评分（增加重量利用率权重）
        const score = Math.round(
            completionRate * 0.25 +
            timeWindowRate * 0.35 +
            mileageEfficiency * 0.15 +
            Math.min(avgUtilization, 100) * 0.1 +
            Math.min(weightUtilization, 100) * 0.15
        );

        let grade, gradeClass;
        if (score >= 90) { grade = '优秀'; gradeClass = 'excellent'; }
        else if (score >= 80) { grade = '良好'; gradeClass = 'good'; }
        else if (score >= 70) { grade = '中等'; gradeClass = 'medium'; }
        else if (score >= 60) { grade = '及格'; gradeClass = 'pass'; }
        else { grade = '不及格'; gradeClass = 'fail'; }

        document.getElementById('finalScore').textContent = score;
        document.getElementById('scoreGrade').textContent = grade;
        document.getElementById('scoreGrade').className = `score-grade ${gradeClass}`;
        document.getElementById('completionRate').textContent = `${completionRate.toFixed(1)}%`;
        document.getElementById('timeWindowRate').textContent = `${timeWindowRate.toFixed(1)}%`;
        document.getElementById('totalMileage').textContent = `${totalMileage.toFixed(1)} km`;
        document.getElementById('totalDuration').textContent = `${Math.round(totalDuration)} 分钟`;
        document.getElementById('vehicleUtilization').textContent = `${avgUtilization.toFixed(1)}%`;
        document.getElementById('totalFuel').textContent = `${totalFuelConsumption.toFixed(2)} 升`;
        document.getElementById('totalCost').textContent = `¥${totalCost.toFixed(2)}`;

        const scoreCircle = document.getElementById('scoreCircle');
        scoreCircle.style.background = `conic-gradient(var(--success-color) ${score}%, rgba(255,255,255,0.1) ${score}%)`;

        // 生成路线规划诊断结果（增强版）
        let diagnosisHtml = '';

        // 1. 基础配送统计
        diagnosisHtml += `
            <div class="diagnosis-item info" style="background: rgba(52, 152, 219, 0.15); border-left-color: #3498db;">
                <span class="diagnosis-icon">📊</span>
                <span class="diagnosis-text"><strong>配送统计：</strong>共配送 ${totalDelivered} 个客户点，总计 ${totalBoxes} 箱货物（${totalWeight.toFixed(1)} kg），使用 ${vehiclesUsed} 辆车</span>
            </div>
        `;

        // 2. 载重分析
        if (weightUtilization > 90) {
            diagnosisHtml += `
                <div class="diagnosis-item warning">
                    <span class="diagnosis-icon">⚠️</span>
                    <span class="diagnosis-text"><strong>载重警告：</strong>平均重量利用率达 ${weightUtilization.toFixed(1)}%，接近满载！建议检查是否超载</span>
                </div>
            `;
        } else if (weightUtilization < 50) {
            diagnosisHtml += `
                <div class="diagnosis-item info" style="background: rgba(241, 196, 15, 0.15); border-left-color: #f1c40f;">
                    <span class="diagnosis-icon">💡</span>
                    <span class="diagnosis-text"><strong>优化建议：</strong>重量利用率仅 ${weightUtilization.toFixed(1)}%，可合并更多订单提高效率</span>
                </div>
            `;
        } else {
            diagnosisHtml += `
                <div class="diagnosis-item success">
                    <span class="diagnosis-icon">✅</span>
                    <span class="diagnosis-text"><strong>载重合理：</strong>重量利用率 ${weightUtilization.toFixed(1)}%，装载合理</span>
                </div>
            `;
        }

        // 3. 货物类型分析与温控风险
        const hasSeafood = cargoTypes['东山海鲜'] || cargoTypes['冰鲜水产'] || 0;
        const hasFreshProduce = cargoTypes['时令蔬菜'] || cargoTypes['蔬菜'] || 0;
        if (hasSeafood > 0) {
            diagnosisHtml += `
                <div class="diagnosis-item warning">
                    <span class="diagnosis-icon">🧊</span>
                    <span class="diagnosis-text"><strong>温控提醒：</strong>配送 ${hasSeafood} 单海鲜冷鲜品，需保持0-2℃，避开拥堵路段以防温度上升</span>
                </div>
            `;
        }

        // 4. 时间窗冲突详情
        let hasIssues = false;
        for (const detail of vehicleDetails) {
            const vehicle = detail.vehicle;
            for (const arrival of vehicle.simArrivalTimes) {
                if (!arrival.inTimeWindow) {
                    hasIssues = true;
                    const customer = customers.find(c => c.id === arrival.customerId);
                    diagnosisHtml += `
                        <div class="diagnosis-item warning">
                            <span class="diagnosis-icon">⚠️</span>
                            <span class="diagnosis-text">${vehicle.name} 到达 ${arrival.customerId}（${customer.name}），超时！预计 ${this.minutesToTime(arrival.arrivalTime)} 到达，时间窗 ${customer.timeWindow.start}-${customer.timeWindow.end}</span>
                        </div>
                    `;
                }
            }
        }

        if (!hasIssues && timeWindowRate === 100) {
            diagnosisHtml += `
                <div class="diagnosis-item success">
                    <span class="diagnosis-icon">✅</span>
                    <span class="diagnosis-text"><strong>时间窗完美：</strong>所有配送点均在时间窗内完成，路线规划优秀！</span>
                </div>
            `;
        }

        // 5. 车辆分配详情
        diagnosisHtml += '<div style="margin-top:12px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.1);"><strong style="font-size:13px;color:var(--accent-color);">各车辆详情：</strong></div>';
        vehicleDetails.forEach(detail => {
            const efficiency = detail.total > 0 ? (detail.onTime / detail.total) * 100 : 0;
            const icon = efficiency === 100 ? '✅' : efficiency >= 80 ? '⚠️' : '❌';
            diagnosisHtml += `
                <div class="diagnosis-item info" style="background: rgba(255, 255, 255, 0.03); border-left-color: ${detail.vehicle.color};">
                    <span class="diagnosis-icon">${icon}</span>
                    <span class="diagnosis-text">${detail.vehicle.name}：${detail.total}点 | ${detail.boxes}箱 | ${detail.weight.toFixed(1)}kg | 准时率 ${efficiency.toFixed(0)}%</span>
                </div>
            `;
        });

        document.getElementById('diagnosisList').innerHTML = diagnosisHtml;
        document.getElementById('resultModal').style.display = 'flex';
    }

    // 隐藏结果弹窗
    hideResultModal() {
        document.getElementById('resultModal').style.display = 'none';
    }

    // 显示提示消息
    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        container.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    // 渲染主函数
    render() {
        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;

        // 清空画布（透明背景，让Leaflet地图显示）
        ctx.clearRect(0, 0, width, height);

        ctx.save();
        ctx.translate(this.view.offsetX, this.view.offsetY);
        ctx.scale(this.view.scale, this.view.scale);

        // 注释掉Canvas绘制，使用Leaflet渲染（地图、标记、路线等）
        // this.drawGrid();
        // this.drawRestrictedZones();
        // this.drawCongestionZones();
        // this.drawRoadNetwork();
        // this.drawRoutes();
        // this.drawDepot();
        // this.drawCustomers();

        // 仅在仿真时绘制车辆动画（Canvas独有功能）
        if (this.state.mode === 'simulation' || this.state.mode === 'result') {
            this.drawVehicles();
        }

        ctx.restore();
    }

    // 绘制网格
    drawGrid() {
        const ctx = this.ctx;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        ctx.lineWidth = 1 / this.view.scale;

        const gridSize = 50;

        for (let x = 0; x < 800; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, 600);
            ctx.stroke();
        }

        for (let y = 0; y < 600; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(800, y);
            ctx.stroke();
        }
    }

    // 绘制限行区域
    drawRestrictedZones() {
        const ctx = this.ctx;

        for (const zone of restrictedZones) {
            const x = zone.region.topLeft.x;
            const y = zone.region.topLeft.y;
            const w = zone.region.bottomRight.x - zone.region.topLeft.x;
            const h = zone.region.bottomRight.y - zone.region.topLeft.y;

            // 半透明填充
            ctx.fillStyle = 'rgba(255, 107, 107, 0.1)';
            ctx.fillRect(x, y, w, h);

            // 虚线边框
            ctx.strokeStyle = 'rgba(255, 107, 107, 0.6)';
            ctx.lineWidth = 2 / this.view.scale;
            ctx.setLineDash([8, 4]);
            ctx.strokeRect(x, y, w, h);
            ctx.setLineDash([]);

            // 标签
            ctx.fillStyle = 'rgba(255, 107, 107, 0.8)';
            ctx.font = `${10 / this.view.scale}px Microsoft YaHei`;
            ctx.fillText('限行区', x + 5, y + 15 / this.view.scale);
        }
    }

    // 绘制拥堵区域（优化版 - 符合热力图规范）
    drawCongestionZones() {
        const ctx = this.ctx;

        for (const zone of congestionZones) {
            let isActive = false;
            let level = '';
            let speedFactor = 1;
            let description = '';

            for (const slot of zone.timeSlots) {
                const slotStart = this.timeToMinutes(slot.start);
                const slotEnd = this.timeToMinutes(slot.end);
                if (this.state.viewTime >= slotStart && this.state.viewTime <= slotEnd) {
                    isActive = true;
                    level = slot.level;
                    speedFactor = slot.speedFactor;
                    description = slot.description || '';
                    break;
                }
            }

            // 畅通时不显示热力图
            if (!isActive) {
                continue;
            }

            // 根据速度因子确定颜色（完全符合热力图规范）
            let fillColor, borderColor, labelColor;
            if (speedFactor >= 0.75) {
                // 缓行 - 黄色 (20-30km/h)
                fillColor = 'rgba(241, 196, 15, 0.4)';
                borderColor = 'rgba(241, 196, 15, 0.7)';
                labelColor = 'rgba(243, 156, 18, 1)';
            } else if (speedFactor >= 0.5) {
                // 拥堵 - 橙色 (10-20km/h)
                fillColor = 'rgba(230, 126, 34, 0.5)';
                borderColor = 'rgba(230, 126, 34, 0.8)';
                labelColor = 'rgba(230, 126, 34, 1)';
            } else {
                // 严重拥堵 - 红色 (<10km/h)
                fillColor = 'rgba(231, 76, 60, 0.6)';
                borderColor = 'rgba(231, 76, 60, 0.9)';
                labelColor = 'rgba(231, 76, 60, 1)';
            }

            const x = zone.region.topLeft.x;
            const y = zone.region.topLeft.y;
            const w = zone.region.bottomRight.x - zone.region.topLeft.x;
            const h = zone.region.bottomRight.y - zone.region.topLeft.y;

            // 绘制填充
            ctx.fillStyle = fillColor;
            ctx.fillRect(x, y, w, h);

            // 绘制边框
            ctx.strokeStyle = borderColor;
            ctx.lineWidth = isActive ? 2 / this.view.scale : 1 / this.view.scale;
            if (isActive && speedFactor <= 0.25) {
                // 严重拥堵使用虚线边框
                ctx.setLineDash([6 / this.view.scale, 3 / this.view.scale]);
            }
            ctx.strokeRect(x, y, w, h);
            ctx.setLineDash([]);

            // 绘制标签
            if (isActive) {
                ctx.save();

                // 拥堵等级标签
                ctx.fillStyle = labelColor;
                ctx.font = `bold ${11 / this.view.scale}px Microsoft YaHei`;
                ctx.fillText(level, x + 8 / this.view.scale, y + 18 / this.view.scale);

                // 区域名称（小字）
                ctx.fillStyle = 'rgba(44, 62, 80, 0.9)';
                ctx.font = `${9 / this.view.scale}px Microsoft YaHei`;
                ctx.fillText(zone.name, x + 8 / this.view.scale, y + 32 / this.view.scale);

                // 速度信息（如果区域足够大）
                if (h > 50 && description) {
                    ctx.fillStyle = 'rgba(44, 62, 80, 0.8)';
                    ctx.font = `${8 / this.view.scale}px Microsoft YaHei`;
                    ctx.fillText(description, x + 8 / this.view.scale, y + 44 / this.view.scale);
                }

                ctx.restore();
            } else {
                // 非活跃时段显示区域名称（淡化）
                ctx.fillStyle = 'rgba(120, 120, 120, 0.6)';
                ctx.font = `${9 / this.view.scale}px Microsoft YaHei`;
                ctx.fillText(zone.name, x + 8 / this.view.scale, y + 18 / this.view.scale);
            }
        }
    }

    // 绘制路网连接
    drawRoadNetwork() {
        const ctx = this.ctx;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1 / this.view.scale;

        for (const customer of customers) {
            ctx.beginPath();
            ctx.moveTo(depot.coordinates.x, depot.coordinates.y);
            ctx.lineTo(customer.coordinates.x, customer.coordinates.y);
            ctx.stroke();
        }
    }

    // 绘制已规划路线
    drawRoutes() {
        const ctx = this.ctx;

        for (const vehicle of this.state.vehicles) {
            if (vehicle.customers.length === 0) continue;

            ctx.strokeStyle = vehicle.color;
            ctx.lineWidth = 3 / this.view.scale;
            ctx.setLineDash([]);

            ctx.beginPath();
            ctx.moveTo(depot.coordinates.x, depot.coordinates.y);

            for (const customerId of vehicle.customers) {
                const customer = customers.find(c => c.id === customerId);
                ctx.lineTo(customer.coordinates.x, customer.coordinates.y);
            }

            ctx.lineTo(depot.coordinates.x, depot.coordinates.y);
            ctx.stroke();

            this.drawRouteArrows(vehicle);
        }
    }

    // 绘制路线箭头
    drawRouteArrows(vehicle) {
        const ctx = this.ctx;
        const fullRoute = [depot, ...vehicle.customers.map(id => customers.find(c => c.id === id)), depot];

        ctx.fillStyle = vehicle.color;

        for (let i = 0; i < fullRoute.length - 1; i++) {
            const from = fullRoute[i].coordinates || fullRoute[i];
            const to = fullRoute[i + 1].coordinates || fullRoute[i + 1];

            const midX = (from.x + to.x) / 2;
            const midY = (from.y + to.y) / 2;
            const angle = Math.atan2(to.y - from.y, to.x - from.x);

            ctx.save();
            ctx.translate(midX, midY);
            ctx.rotate(angle);

            const size = 8 / this.view.scale;
            ctx.beginPath();
            ctx.moveTo(size, 0);
            ctx.lineTo(-size/2, -size/2);
            ctx.lineTo(-size/2, size/2);
            ctx.closePath();
            ctx.fill();

            ctx.restore();
        }
    }

    // 绘制配送中心（建筑图标）
    drawDepot() {
        const ctx = this.ctx;
        const { x, y } = depot.coordinates;

        const scale = 1 / this.view.scale;
        const baseWidth = 30 * scale;
        const baseHeight = 35 * scale;

        ctx.save();
        ctx.translate(x, y);

        // 绘制建筑主体
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(-baseWidth/2, -baseHeight/2, baseWidth, baseHeight * 0.7);

        // 绘制屋顶
        ctx.beginPath();
        ctx.moveTo(-baseWidth/2 - 3*scale, -baseHeight/2);
        ctx.lineTo(0, -baseHeight/2 - 8*scale);
        ctx.lineTo(baseWidth/2 + 3*scale, -baseHeight/2);
        ctx.closePath();
        ctx.fillStyle = '#c0392b';
        ctx.fill();

        // 绘制门
        const doorWidth = 10 * scale;
        const doorHeight = 15 * scale;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.fillRect(-doorWidth/2, baseHeight/2 - doorHeight - 3*scale, doorWidth, doorHeight);

        // 绘制窗户
        const windowSize = 5 * scale;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        // 左窗
        ctx.fillRect(-baseWidth/2 + 5*scale, -baseHeight/2 + 8*scale, windowSize, windowSize);
        // 右窗
        ctx.fillRect(baseWidth/2 - 10*scale, -baseHeight/2 + 8*scale, windowSize, windowSize);

        // 绘制DC标识
        ctx.fillStyle = '#c0392b';
        ctx.font = `bold ${9 / this.view.scale}px Microsoft YaHei`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('DC', 0, -2*scale);

        ctx.restore();

        // 绘制标签
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.font = `${11 / this.view.scale}px Microsoft YaHei`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText('配送中心', x, y + 22 / this.view.scale);
    }

    // 绘制客户点
    drawCustomers() {
        const ctx = this.ctx;

        for (const customer of customers) {
            const { x, y } = customer.coordinates;
            const isAssigned = this.state.assignedCustomers.has(customer.id);
            const isHovered = this.state.hoveredCustomer?.id === customer.id;
            const isSelected = this.state.selectedCustomer === customer.id;

            let color;
            if (isAssigned) {
                for (const vehicle of this.state.vehicles) {
                    if (vehicle.customers.includes(customer.id)) {
                        color = vehicle.color;
                        break;
                    }
                }
            } else {
                color = this.getPriorityColor(customer.priority);
            }

            const radius = 12 / this.view.scale;
            const hoverRadius = 18 / this.view.scale;

            if (isHovered || isSelected) {
                ctx.beginPath();
                ctx.arc(x, y, hoverRadius, 0, Math.PI * 2);
                ctx.fillStyle = `${color}40`;
                ctx.fill();
                ctx.strokeStyle = color;
                ctx.lineWidth = 2 / this.view.scale;
                ctx.stroke();
            }

            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fillStyle = isAssigned ? color : `${color}cc`;
            ctx.fill();

            // 仿真状态 - 根据配送结果改变颜色，保留客户编号
            let deliveryStatus = null;
            if (this.state.mode === 'simulation' || this.state.mode === 'result') {
                for (const vehicle of this.state.vehicles) {
                    const arrival = vehicle.simArrivalTimes.find(a => a.customerId === customer.id);
                    if (arrival) {
                        deliveryStatus = arrival;
                        // 改变客户点颜色：准时绿色，超时红色
                        ctx.fillStyle = arrival.inTimeWindow ? '#2ecc71' : '#e74c3c';
                        ctx.beginPath();
                        ctx.arc(x, y, radius, 0, Math.PI * 2);
                        ctx.fill();
                        break;
                    }
                }
            }

            // ID标签 - 始终显示客户编号
            ctx.fillStyle = 'white';
            ctx.font = `bold ${9 / this.view.scale}px Microsoft YaHei`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(customer.id, x, y);
        }
    }

    // 获取优先级颜色
    getPriorityColor(priority) {
        switch (priority) {
            case '最紧急': return '#e74c3c';
            case '紧急': return '#e67e22';
            case '一般': return '#3498db';
            case '灵活': return '#2ecc71';
            default: return '#3498db';
        }
    }

    // 绘制车辆
    drawVehicles() {
        const ctx = this.ctx;
        const cityConfig = CITY_DATA_MAP[this.currentCity];
        const mapCenter = cityConfig.mapConfig.center;

        for (const vehicle of this.state.vehicles) {
            if (vehicle.customers.length === 0) continue;
            // 等待中和已完成的车辆不显示
            if (vehicle.status === 'waiting' || vehicle.status === 'completed') continue;

            // 获取车辆位置（Canvas坐标）
            let canvasX, canvasY;
            if (vehicle.simPosition && typeof vehicle.simPosition.x === 'number') {
                canvasX = vehicle.simPosition.x;
                canvasY = vehicle.simPosition.y;
            } else {
                continue; // 如果simPosition未定义，跳过绘制
            }

            // 将Canvas坐标转换为Leaflet经纬度（使用当前城市配置）
            const lat = mapCenter[0] + (canvasY - 300) * 0.001;
            const lng = mapCenter[1] + (canvasX - 400) * 0.001;

            // 将经纬度转换为屏幕像素坐标
            const point = this.map.latLngToContainerPoint([lat, lng]);
            const x = point.x;
            const y = point.y;

            ctx.save();
            ctx.translate(x, y);

            // 计算车辆朝向（指向正在前往的目标点）
            const fullRoute = ['DC', ...vehicle.customers, 'DC'];
            // 车辆正在从 simCurrentSegment 前往 simCurrentSegment + 1
            const targetIndex = vehicle.simCurrentSegment + 1;
            if (targetIndex < fullRoute.length) {
                const targetId = fullRoute[targetIndex];
                const targetPosCanvas = targetId === 'DC' ? depot.coordinates :
                    customers.find(c => c.id === targetId)?.coordinates;
                if (targetPosCanvas) {
                    // 将目标位置转换为屏幕坐标
                    const targetLat = 24.51 + (targetPosCanvas.y - 300) * 0.001;
                    const targetLng = 117.65 + (targetPosCanvas.x - 400) * 0.001;
                    const targetPoint = this.map.latLngToContainerPoint([targetLat, targetLng]);
                    // 计算朝向角度
                    const angle = Math.atan2(targetPoint.y - y, targetPoint.x - x);
                    ctx.rotate(angle + Math.PI / 2);
                }
            }

            // 绘制车辆🚚图标
            ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
            ctx.shadowBlur = 10;
            ctx.shadowOffsetX = 3;
            ctx.shadowOffsetY = 3;

            // 绘制卡车emoji
            ctx.font = '32px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('🚚', 0, 0);

            // 重置阴影
            ctx.shadowColor = 'transparent';

            // 绘制车辆编号标签（在车辆下方）
            ctx.fillStyle = vehicle.color;
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 3;
            ctx.font = 'bold 12px Arial';

            const label = `车${vehicle.id + 1}`;
            const labelY = 24;

            // 绘制标签背景
            const metrics = ctx.measureText(label);
            const padding = 4;
            ctx.fillRect(-metrics.width/2 - padding, labelY - 8, metrics.width + padding*2, 16);

            // 绘制标签边框
            ctx.strokeRect(-metrics.width/2 - padding, labelY - 8, metrics.width + padding*2, 16);

            // 绘制标签文字
            ctx.fillStyle = 'white';
            ctx.fillText(label, 0, labelY);

            ctx.restore();

            // 车辆名称标签
            ctx.fillStyle = 'white';
            ctx.font = `${10 / this.view.scale}px Microsoft YaHei`;
            ctx.textAlign = 'center';
            ctx.fillText(vehicle.name, x, y + 22 / this.view.scale);
        }
    }

    // 客户上传管理功能
    toggleUploadOptions() {
        const btn = document.getElementById('uploadToggleBtn');
        const options = document.getElementById('uploadOptions');

        if (options.style.display === 'none') {
            options.style.display = 'flex';
            btn.classList.add('active');
        } else {
            options.style.display = 'none';
            btn.classList.remove('active');
        }
    }

    // 下载CSV模板
    downloadTemplate() {
        const headers = [
            '客户编号*', '客户名称*', '客户类型*', '地址*', '所属区域*',
            '纬度*', '经度*', '时间窗开始*', '时间窗结束*',
            '订单量(箱)*', '单箱重量(kg)*', '货物类型*', '优先级*', '特殊要求'
        ];

        const example = [
            'E01', '示例超市', '生鲜超市', '示例路123号', '芗城北',
            '24.5100', '117.6500', '08:00', '10:00',
            '10', '3.0', '蔬菜、水果', '一般', '无'
        ];

        let csvContent = '\ufeff'; // UTF-8 BOM
        csvContent += headers.join(',') + '\n';
        csvContent += example.join(',') + '\n';

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = '客户点导入模板.csv';
        link.click();

        this.showToast('模板下载成功', 'success');
    }

    // 处理文件上传
    handleFileUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const csvData = event.target.result;
                const newCustomers = this.parseCSV(csvData);

                if (newCustomers.length === 0) {
                    this.showToast('未找到有效的客户数据', 'warning');
                    return;
                }

                // 添加所有新客户
                let successCount = 0;
                newCustomers.forEach(customer => {
                    if (this.addNewCustomer(customer)) {
                        successCount++;
                    }
                });

                this.showToast(`成功导入${successCount}个客户点`, 'success');
                e.target.value = ''; // 重置文件输入
            } catch (error) {
                this.showToast('文件解析失败: ' + error.message, 'error');
            }
        };

        reader.readAsText(file, 'UTF-8');
    }

    // 解析CSV文件
    parseCSV(csvData) {
        const lines = csvData.split('\n').filter(line => line.trim());
        if (lines.length < 2) {
            throw new Error('CSV文件格式错误');
        }

        const customers = [];

        // 跳过标题行,从第2行开始解析
        for (let i = 1; i < lines.length; i++) {
            const fields = lines[i].split(',').map(f => f.trim());

            if (fields.length < 13) continue; // 至少需要13个必填字段

            try {
                const customer = {
                    id: fields[0],
                    name: fields[1],
                    type: fields[2],
                    address: fields[3],
                    region: fields[4] || '未分类', // 允许空值，默认为"未分类"
                    lat: parseFloat(fields[5]),
                    lng: parseFloat(fields[6]),
                    timeWindowStart: fields[7],
                    timeWindowEnd: fields[8],
                    demand: parseInt(fields[9]),
                    unitWeight: parseFloat(fields[10]),
                    cargoType: fields[11],
                    priority: fields[12],
                    specialRequirements: fields[13] || ''
                };

                // 验证必填字段（区域不再是必填项）
                if (!customer.id || !customer.name || !customer.type ||
                    !customer.address ||
                    isNaN(customer.lat) || isNaN(customer.lng) ||
                    !customer.timeWindowStart || !customer.timeWindowEnd ||
                    isNaN(customer.demand) || isNaN(customer.unitWeight) ||
                    !customer.cargoType || !customer.priority) {
                    console.warn(`第${i + 1}行数据不完整，已跳过`);
                    continue;
                }

                customers.push(customer);
            } catch (error) {
                console.warn(`第${i + 1}行解析失败:`, error);
            }
        }

        return customers;
    }

    // 显示手动添加客户弹窗
    showAddCustomerModal() {
        document.getElementById('addCustomerModal').style.display = 'flex';
        // 重置表单
        document.getElementById('addCustomerForm').reset();
    }

    // 隐藏手动添加客户弹窗
    hideAddCustomerModal() {
        document.getElementById('addCustomerModal').style.display = 'none';
    }

    // 确认添加客户
    confirmAddCustomer() {
        const form = document.getElementById('addCustomerForm');

        // 表单验证
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const customer = {
            id: document.getElementById('customerId').value.trim(),
            name: document.getElementById('customerName').value.trim(),
            type: document.getElementById('customerType').value,
            address: document.getElementById('customerAddress').value.trim(),
            region: document.getElementById('customerRegion').value.trim() || '未分类', // 允许空值，默认为"未分类"
            lat: parseFloat(document.getElementById('customerLat').value),
            lng: parseFloat(document.getElementById('customerLng').value),
            timeWindowStart: document.getElementById('timeWindowStart').value,
            timeWindowEnd: document.getElementById('timeWindowEnd').value,
            demand: parseInt(document.getElementById('customerDemand').value),
            unitWeight: parseFloat(document.getElementById('customerUnitWeight').value),
            cargoType: document.getElementById('customerCargoType').value.trim(),
            priority: document.getElementById('customerPriority').value,
            specialRequirements: document.getElementById('customerSpecial').value.trim()
        };

        if (this.addNewCustomer(customer)) {
            this.hideAddCustomerModal();
            this.showToast(`成功添加客户: ${customer.name}`, 'success');
        }
    }

    // 添加新客户到系统
    addNewCustomer(customerData) {
        // 检查客户ID是否已存在
        if (customers.find(c => c.id === customerData.id)) {
            this.showToast(`客户编号 ${customerData.id} 已存在`, 'warning');
            return false;
        }

        // 创建新客户对象
        const newCustomer = {
            id: customerData.id,
            name: customerData.name,
            type: customerData.type,
            address: customerData.address,
            region: customerData.region,
            coordinates: {
                x: 400 + (customerData.lng - 117.65) * 1000, // 简单坐标映射
                y: 300 - (customerData.lat - 24.51) * 1000
            },
            timeWindow: {
                start: customerData.timeWindowStart,
                end: customerData.timeWindowEnd
            },
            demand: customerData.demand,
            unitWeight: customerData.unitWeight,
            totalWeight: customerData.demand * customerData.unitWeight,
            cargoType: customerData.cargoType,
            serviceTime: 10,
            priority: customerData.priority,
            specialRequirements: customerData.specialRequirements
        };

        // 添加到customers数组
        customers.push(newCustomer);

        // 更新距离矩阵
        this.updateDistanceMatrix(newCustomer, customerData.lat, customerData.lng);

        // 更新UI
        this.renderOrderList();
        this.renderMapMarkers();
        this.updateStats();

        return true;
    }

    // 更新距离矩阵
    updateDistanceMatrix(newCustomer, lat, lng) {
        // 初始化新客户的距离条目
        distanceMatrix[newCustomer.id] = {};

        // 计算到配送中心的距离
        const dcLat = 24.51;
        const dcLng = 117.65;
        const dcDist = this.calculateDistanceBetweenCoordinates(lat, lng, dcLat, dcLng);
        distanceMatrix[newCustomer.id]['DC'] = dcDist;
        distanceMatrix['DC'][newCustomer.id] = dcDist;

        // 计算到所有现有客户的距离
        customers.forEach(customer => {
            if (customer.id === newCustomer.id) {
                distanceMatrix[newCustomer.id][newCustomer.id] = 0;
                return;
            }

            // 从坐标估算经纬度(简单反向映射)
            const customerLat = 24.51 - (customer.coordinates.y - 300) * 0.001;
            const customerLng = 117.65 + (customer.coordinates.x - 400) * 0.001;

            const dist = this.calculateDistanceBetweenCoordinates(lat, lng, customerLat, customerLng);
            distanceMatrix[newCustomer.id][customer.id] = dist;
            distanceMatrix[customer.id][newCustomer.id] = dist;
        });
    }

    // 使用Haversine公式计算两个经纬度坐标之间的距离(km)
    calculateDistanceBetweenCoordinates(lat1, lon1, lat2, lon2) {
        const R = 6371; // 地球半径，单位km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;

        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon / 2) * Math.sin(dLon / 2);

        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = R * c;

        return Math.round(distance * 10) / 10; // 保留一位小数
    }

    // 切换客户点在地图上的高亮显示
    toggleCustomerHighlight(customerId, isChecked) {
        if (isChecked) {
            this.state.highlightedCustomers.add(customerId);
        } else {
            this.state.highlightedCustomers.delete(customerId);
        }

        // 更新地图标记
        this.updateCustomerMarkerHighlight(customerId, isChecked);
    }

    // 更新单个客户标记的高亮状态
    updateCustomerMarkerHighlight(customerId, isHighlighted) {
        const customer = customers.find(c => c.id === customerId);
        if (!customer) return;

        // 清除并重新渲染该客户的标记
        this.renderMapMarkers();
    }

    // 删除客户点
    deleteCustomer(customerId) {
        // 检查客户是否已分配
        if (this.state.assignedCustomers.has(customerId)) {
            this.showToast('该客户已被分配到车辆路线，无法删除。请先从路线中移除。', 'warning');
            return;
        }

        const customer = customers.find(c => c.id === customerId);
        if (!customer) {
            this.showToast('客户点不存在', 'error');
            return;
        }

        // 确认删除
        if (!confirm(`确定要删除客户点 ${customerId} - ${customer.name} 吗？\n\n删除后将无法恢复，且会从距离矩阵中移除相关数据。`)) {
            return;
        }

        // 从customers数组中移除
        const index = customers.findIndex(c => c.id === customerId);
        if (index !== -1) {
            customers.splice(index, 1);
        }

        // 从距离矩阵中移除该客户的所有条目
        delete distanceMatrix[customerId];
        Object.keys(distanceMatrix).forEach(key => {
            if (distanceMatrix[key] && distanceMatrix[key][customerId]) {
                delete distanceMatrix[key][customerId];
            }
        });

        // 从高亮列表中移除
        this.state.highlightedCustomers.delete(customerId);

        // 更新UI
        this.renderOrderList();
        this.renderMapMarkers();
        this.updateStats();

        this.showToast(`已删除客户点: ${customerId} - ${customer.name}`, 'success');
    }
}

// 初始化应用
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new LogisticsSimulation();
});
