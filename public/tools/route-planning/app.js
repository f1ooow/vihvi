// 物流路线规划仿真系统 - 主应用逻辑 (白色主题版)

class LogisticsSimulation {
    constructor() {
        // Canvas相关
        this.canvas = document.getElementById('mapCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.container = document.getElementById('canvasContainer');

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
            selectedCustomer: null,
            hoveredCustomer: null,
            hoveredSegment: null,
            viewTime: 360, // 查看时段（分钟）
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
                simDeliveries: []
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

        // 缩放控制
        document.getElementById('zoomInBtn').addEventListener('click', () => this.zoomIn());
        document.getElementById('zoomOutBtn').addEventListener('click', () => this.zoomOut());
        document.getElementById('zoomResetBtn').addEventListener('click', () => this.zoomReset());

        // 缩放输入框事件
        const zoomInput = document.getElementById('zoomLevel');
        zoomInput.addEventListener('change', (e) => this.setZoomByInput(e.target.value));
        zoomInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.setZoomByInput(e.target.value);
                e.target.blur();
            }
        });

        // 时间视图控制
        document.getElementById('timeViewSelect').addEventListener('change', (e) => this.setTimeView(e.target.value));
        document.getElementById('timeSlider').addEventListener('input', (e) => {
            this.state.viewTime = parseInt(e.target.value);
            document.getElementById('sliderTimeDisplay').textContent = this.minutesToTime(this.state.viewTime);
            this.render();
        });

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
            const priorityClass = this.getPriorityClass(customer.priority);
            const assignedVehicle = this.getAssignedVehicle(customer.id);

            return `
                <div class="order-item ${isAssigned ? 'assigned' : ''}"
                     data-id="${customer.id}"
                     draggable="${!isAssigned}"
                     onclick="app.highlightCustomer('${customer.id}')"
                     ${isAssigned && assignedVehicle ? `style="border-left: 3px solid ${assignedVehicle.color}"` : ''}>
                    <div class="order-header">
                        <span class="order-id">${customer.id}</span>
                        <span class="order-priority ${priorityClass}">${customer.priority}</span>
                    </div>
                    <div class="order-name">${customer.name}</div>
                    <div class="order-details">
                        <span class="order-timewindow">${customer.timeWindow.start}-${customer.timeWindow.end}</span>
                        <span class="order-region">${customer.region}</span>
                    </div>
                    ${isAssigned && assignedVehicle ? `<div style="font-size:10px;color:#666;margin-top:4px;">已分配: ${assignedVehicle.name}</div>` : ''}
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
            endTimeEl.style.color = '#e74c3c';
            this.showToast(`警告: 预计返回时间${this.minutesToTime(endMinutes)}超出工作时段(${vehicleConfig.workEnd})`, 'warning');
        } else {
            endTimeEl.style.color = '#27ae60';
        }
    }

    // 更新路线面板
    updateRoutePanel() {
        const vehicle = this.state.vehicles[this.state.currentVehicle];
        const container = document.getElementById('routeList');

        let html = `<div class="route-start" style="background-color: ${vehicle.color}20; color: ${vehicle.color}">DC (配送中心) - ${vehicle.departureTime}出发</div>`;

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
            html += `<div class="route-start" style="background-color: ${vehicle.color}20; color: ${vehicle.color}">DC (返回) ${returnTime ? '- ' + this.minutesToTime(returnTime) : ''}</div>`;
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

        container.innerHTML = html || '<div style="color:#999;font-size:12px;padding:10px;">暂无已规划路线</div>';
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
                            diagnosisHtml = `<div class="tooltip-row" style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(0,0,0,0.1);"><span style="color:#27ae60;font-weight:600;">✓ ${vehicle.name}配送准时，${this.minutesToTime(arrival.arrivalTime)}到达</span></div>`;
                        } else {
                            diagnosisHtml = `<div class="tooltip-row" style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(0,0,0,0.1);"><span style="color:#e74c3c;font-weight:600;">⚠ ${vehicle.name}配送超时！${this.minutesToTime(arrival.arrivalTime)}到达，时间窗${customer.timeWindow.start}-${customer.timeWindow.end}</span></div>`;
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

                // 检查时间窗冲突
                vehicle.etaList.forEach((eta, index) => {
                    const customer = customers.find(c => c.id === eta.customerId);
                    if (eta.arrivalTime > this.timeToMinutes(customer.timeWindow.end)) {
                        conflicts.push({
                            vehicle: vehicle.name,
                            customer: eta.customerId,
                            eta: this.minutesToTime(eta.arrivalTime),
                            window: customer.timeWindow.end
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
                msg += `${c.vehicle} - ${c.customer}: 预计${c.eta}到达，时间窗截止${c.window}\n`;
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
        this.updateVehiclePanel();
        this.updateRoutePanel();
        this.updateStats();
        this.renderOrderList();
        this.renderVehicleTabs();
        this.updateRouteDetailsPanel();
        this.render();

        this.showToast('已撤销上一步操作', 'success');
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

        this.updateVehiclePanel();
        this.updateRoutePanel();
        this.updateStats();
        this.renderOrderList();
        this.renderVehicleTabs();
        this.updateRouteDetailsPanel();
        this.render();

        this.showToast('已清空当前车辆路线', 'info');
    }

    // 重置所有数据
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

        let speedFactor = 1;
        const midX = (fromPos.x + toPos.x) / 2;
        const midY = (fromPos.y + toPos.y) / 2;

        for (const zone of congestionZones) {
            if (this.isInZone(midX, midY, zone.region)) {
                for (const slot of zone.timeSlots) {
                    const slotStart = this.timeToMinutes(slot.start);
                    const slotEnd = this.timeToMinutes(slot.end);
                    if (this.state.simulationTime >= slotStart && this.state.simulationTime <= slotEnd) {
                        speedFactor = Math.min(speedFactor, slot.speedFactor);
                    }
                }
            }
        }

        const distance = distanceMatrix[fromId][toId];
        const speed = vehicleConfig.normalSpeed * speedFactor;
        const travelTimeMinutes = (distance / speed) * 60;
        const progressIncrement = timeStep / travelTimeMinutes;

        vehicle.simProgress += progressIncrement;

        if (vehicle.simProgress >= 1) {
            vehicle.simProgress = 0;
            vehicle.simCurrentSegment++;

            if (toId !== 'DC') {
                const customer = customers.find(c => c.id === toId);
                const arrivalTime = this.state.simulationTime;
                vehicle.simArrivalTimes.push({
                    customerId: toId,
                    arrivalTime: arrivalTime,
                    inTimeWindow: arrivalTime >= this.timeToMinutes(customer.timeWindow.start) &&
                                  arrivalTime <= this.timeToMinutes(customer.timeWindow.end)
                });

                if (!vehicle.simArrivalTimes[vehicle.simArrivalTimes.length - 1].inTimeWindow) {
                    this.showToast(`${vehicle.name} 到达 ${toId}，超出时间窗！`, 'warning');
                }

                this.state.simulationTime += serviceTime;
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
        let vehiclesUsed = 0;
        let earliestDeparture = Infinity;
        let latestReturn = 0;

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
            for (const arrival of vehicle.simArrivalTimes) {
                totalDelivered++;
                if (arrival.inTimeWindow) {
                    onTimeDeliveries++;
                    vehicleOnTime++;
                }
            }

            vehicleDetails.push({
                vehicle: vehicle,
                onTime: vehicleOnTime,
                total: vehicle.customers.length
            });
        }

        const completionRate = (totalDelivered / customers.length) * 100;
        const timeWindowRate = totalDelivered > 0 ? (onTimeDeliveries / totalDelivered) * 100 : 0;
        const totalDuration = latestReturn - earliestDeparture;
        const avgUtilization = vehiclesUsed > 0 ? (totalLoad / (vehiclesUsed * vehicleConfig.capacity)) * 100 : 0;
        const totalFuelConsumption = totalMileage * vehicleConfig.fuelConsumption;
        const totalCost = totalMileage * this.costPerKm;

        // 里程效率评分：基准里程为每个客户平均5km，总基准里程 = 客户数 * 5
        const baseMileage = totalDelivered * 5;
        const mileageEfficiency = baseMileage > 0 ? Math.min(100, (baseMileage / Math.max(totalMileage, baseMileage * 0.5)) * 100) : 0;

        // 100分制评分
        const score = Math.round(
            completionRate * 0.3 +
            timeWindowRate * 0.4 +
            mileageEfficiency * 0.15 +
            Math.min(avgUtilization, 100) * 0.15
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
        scoreCircle.style.background = `conic-gradient(var(--success-color) ${score}%, rgba(0,0,0,0.1) ${score}%)`;

        // 生成路线规划诊断结果
        let diagnosisHtml = '';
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
                            <span class="diagnosis-text">${vehicle.name} 到达 ${arrival.customerId}（${customer.name}），超出时间窗！预计 ${this.minutesToTime(arrival.arrivalTime)} 到达，时间窗 ${customer.timeWindow.start}-${customer.timeWindow.end}</span>
                        </div>
                    `;
                }
            }
        }

        if (!hasIssues) {
            diagnosisHtml = `
                <div class="diagnosis-item success">
                    <span class="diagnosis-icon">✅</span>
                    <span class="diagnosis-text">所有配送点均在时间窗内完成，路线规划合理！</span>
                </div>
            `;
        }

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

        // 白色背景
        ctx.fillStyle = '#f0f2f5';
        ctx.fillRect(0, 0, width, height);

        ctx.save();
        ctx.translate(this.view.offsetX, this.view.offsetY);
        ctx.scale(this.view.scale, this.view.scale);

        this.drawGrid();
        this.drawRestrictedZones();
        this.drawCongestionZones();
        this.drawRoadNetwork();
        this.drawRoutes();
        this.drawDepot();
        this.drawCustomers();

        if (this.state.mode === 'simulation' || this.state.mode === 'result') {
            this.drawVehicles();
        }

        ctx.restore();
    }

    // 绘制网格
    drawGrid() {
        const ctx = this.ctx;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.05)';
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
            ctx.fillStyle = 'rgba(231, 76, 60, 0.15)';
            ctx.fillRect(x, y, w, h);

            // 虚线边框
            ctx.strokeStyle = 'rgba(231, 76, 60, 0.7)';
            ctx.lineWidth = 2 / this.view.scale;
            ctx.setLineDash([8, 4]);
            ctx.strokeRect(x, y, w, h);
            ctx.setLineDash([]);

            // 标签
            ctx.fillStyle = 'rgba(231, 76, 60, 0.9)';
            ctx.font = `${10 / this.view.scale}px Microsoft YaHei`;
            ctx.fillText('限行区', x + 5, y + 15 / this.view.scale);
        }
    }

    // 绘制拥堵区域
    drawCongestionZones() {
        const ctx = this.ctx;

        for (const zone of congestionZones) {
            let isActive = false;
            let level = '';
            let speedFactor = 1;

            for (const slot of zone.timeSlots) {
                const slotStart = this.timeToMinutes(slot.start);
                const slotEnd = this.timeToMinutes(slot.end);
                if (this.state.viewTime >= slotStart && this.state.viewTime <= slotEnd) {
                    isActive = true;
                    level = slot.level;
                    speedFactor = slot.speedFactor;
                    break;
                }
            }

            let fillColor;
            if (!isActive) {
                fillColor = 'rgba(46, 204, 113, 0.2)';
            } else if (speedFactor <= 0.25) {
                fillColor = 'rgba(231, 76, 60, 0.4)';
            } else if (speedFactor <= 0.5) {
                fillColor = 'rgba(230, 126, 34, 0.35)';
            } else {
                fillColor = 'rgba(241, 196, 15, 0.35)';
            }

            const x = zone.region.topLeft.x;
            const y = zone.region.topLeft.y;
            const w = zone.region.bottomRight.x - zone.region.topLeft.x;
            const h = zone.region.bottomRight.y - zone.region.topLeft.y;

            ctx.fillStyle = fillColor;
            ctx.fillRect(x, y, w, h);

            ctx.strokeStyle = isActive ? 'rgba(231, 76, 60, 0.5)' : 'rgba(0, 0, 0, 0.1)';
            ctx.lineWidth = 1 / this.view.scale;
            ctx.strokeRect(x, y, w, h);

            if (isActive) {
                ctx.fillStyle = 'rgba(100, 100, 100, 0.9)';
                ctx.font = `${10 / this.view.scale}px Microsoft YaHei`;
                ctx.fillText(level, x + 5, y + 15 / this.view.scale);
            }
        }
    }

    // 绘制路网连接
    drawRoadNetwork() {
        const ctx = this.ctx;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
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

    // 绘制配送中心
    drawDepot() {
        const ctx = this.ctx;
        const { x, y } = depot.coordinates;

        const radius = 18 / this.view.scale;
        const innerRadius = 12 / this.view.scale;

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(231, 76, 60, 0.3)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, innerRadius, 0, Math.PI * 2);
        ctx.fillStyle = '#e74c3c';
        ctx.fill();

        ctx.fillStyle = 'white';
        ctx.font = `bold ${10 / this.view.scale}px Microsoft YaHei`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('DC', x, y);

        ctx.fillStyle = 'rgba(50, 50, 50, 0.9)';
        ctx.font = `${11 / this.view.scale}px Microsoft YaHei`;
        ctx.fillText('配送中心', x, y + 28 / this.view.scale);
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
                        ctx.fillStyle = arrival.inTimeWindow ? '#27ae60' : '#e74c3c';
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
            case '灵活': return '#27ae60';
            default: return '#3498db';
        }
    }

    // 绘制车辆
    drawVehicles() {
        const ctx = this.ctx;

        for (const vehicle of this.state.vehicles) {
            if (vehicle.customers.length === 0) continue;
            // 等待中和已完成的车辆不显示
            if (vehicle.status === 'waiting' || vehicle.status === 'completed') continue;

            // 获取车辆位置
            let x, y;
            if (vehicle.simPosition && typeof vehicle.simPosition.x === 'number') {
                x = vehicle.simPosition.x;
                y = vehicle.simPosition.y;
            } else {
                continue; // 如果simPosition未定义，跳过绘制
            }

            ctx.save();
            ctx.translate(x, y);

            // 计算车辆朝向
            if (vehicle.simCurrentSegment < vehicle.customers.length + 1) {
                const fullRoute = ['DC', ...vehicle.customers, 'DC'];
                const nextIndex = vehicle.simCurrentSegment + 1;
                if (nextIndex < fullRoute.length) {
                    const nextId = fullRoute[nextIndex];
                    const nextPos = nextId === 'DC' ? depot.coordinates :
                        customers.find(c => c.id === nextId)?.coordinates;
                    if (nextPos) {
                        const angle = Math.atan2(nextPos.y - y, nextPos.x - x);
                        ctx.rotate(angle + Math.PI / 2);
                    }
                }
            }

            const size = 12 / this.view.scale;

            ctx.fillStyle = vehicle.color;
            ctx.beginPath();
            ctx.moveTo(0, -size);
            ctx.lineTo(-size * 0.7, size * 0.8);
            ctx.lineTo(size * 0.7, size * 0.8);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = 'white';
            ctx.lineWidth = 2 / this.view.scale;
            ctx.stroke();

            ctx.restore();

            // 车辆名称标签
            ctx.fillStyle = '#333';
            ctx.font = `${10 / this.view.scale}px Microsoft YaHei`;
            ctx.textAlign = 'center';
            ctx.fillText(vehicle.name, x, y + 22 / this.view.scale);
        }
    }
}

// 初始化应用
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new LogisticsSimulation();
});
