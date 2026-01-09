/**
 * 冷链多式联运方案设计仿真系统 - 地图管理模块
 */

class MapManager {
    constructor() {
        this.map = null;
        this.nodes = [];
        this.lines = [];
        this.markers = {};
        this.polylines = {};
        this.nodeIdCounter = 1;
        this.lineIdCounter = 1;
        this.validationRunning = false;  // 校验是否正在运行
        this.originalLineStyles = [];     // 保存原始路线样式

        this.initMap();
    }

    initMap() {
        // 初始化地图，中心点设在湖南（避免显示台湾）
        this.map = L.map('map', { attributionControl: false }).setView([27, 112], 7);

        // 使用本地离线瓦片
        // 获取当前页面的基础路径（兼容有无 index.html 的情况）
        let basePath = window.location.pathname;
        if (basePath.endsWith('.html')) {
            basePath = basePath.replace(/\/[^/]*$/, '');
        } else if (basePath.endsWith('/')) {
            basePath = basePath.slice(0, -1);
        }
        const tilesPath = basePath + '/tiles/{z}/{x}/{y}.png';
        const missingTileSvg = encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256">
                <rect width="100%" height="100%" fill="#f4f5f7"/>
                <path d="M0 0 L256 256 M256 0 L0 256" stroke="#d0d7de" stroke-width="2"/>
                <text x="50%" y="45%" text-anchor="middle" font-family="Microsoft YaHei, Arial" font-size="16" fill="#57606a">离线瓦片缺失</text>
                <text x="50%" y="58%" text-anchor="middle" font-family="Microsoft YaHei, Arial" font-size="12" fill="#6e7781">请补充下载 tiles</text>
            </svg>`
        );

        const tileLayer = L.tileLayer(tilesPath, {
            attribution: '© 高德地图 (离线)',
            maxZoom: 10,
            minZoom: 3,
            errorTileUrl: `data:image/svg+xml;charset=UTF-8,${missingTileSvg}`
        }).addTo(this.map);

        // 绝对离线：瓦片缺失时不做在线回退
        tileLayer.on('tileerror', () => {
            this.setStatus('检测到离线瓦片缺失：地图可能出现空白，请补充下载 tiles');
        });

        console.log('地图初始化完成（离线模式）');
    }

    // 离线地址解析（优先使用）
    offlineGeocode(address) {
        // 参数校验：确保 address 是有效字符串
        if (!address || typeof address !== 'string') {
            return null;
        }

        // 尝试精确匹配
        if (AppData.OFFLINE_GEOCODING[address]) {
            return {
                lat: AppData.OFFLINE_GEOCODING[address].lat,
                lon: AppData.OFFLINE_GEOCODING[address].lon,
                displayName: address,
                source: 'offline'
            };
        }

        // 尝试模糊匹配（包含关键词）
        for (const [key, value] of Object.entries(AppData.OFFLINE_GEOCODING)) {
            if (address.includes(key) || key.includes(address)) {
                return {
                    lat: value.lat,
                    lon: value.lon,
                    displayName: key,
                    source: 'offline'
                };
            }
        }

        return null;
    }

    // 纯离线地址解析
    async geocodeAddress(address) {
        // 参数校验：确保 address 是有效字符串
        if (!address || typeof address !== 'string') {
            throw new Error('地址不能为空，请输入有效的地址或使用手动输入坐标功能。');
        }

        // 使用离线数据库解析
        const offlineResult = this.offlineGeocode(address);
        if (offlineResult) {
            console.log('离线解析成功:', address);
            return offlineResult;
        }

        // 离线模式下找不到地址，提示用户
        console.warn('离线数据库中未找到地址:', address);
        throw new Error(`未找到地址"${address}"，请使用手动输入坐标功能，或检查地址名称是否正确。\n\n提示：支持的地址包括省会城市、主要机场、高铁站等，详见坐标参考文档。`);
    }

    // 添加节点到地图
    async addNode(nodeData) {
        try {
            let location;

            // 如果提供了手动坐标，直接使用
            if (nodeData.lat && nodeData.lon) {
                location = {
                    lat: parseFloat(nodeData.lat),
                    lon: parseFloat(nodeData.lon),
                    displayName: nodeData.address || `${nodeData.lat}, ${nodeData.lon}`
                };
            } else {
                // 否则解析地址获取经纬度
                location = await this.geocodeAddress(nodeData.address);
            }

            const id = `node_${this.nodeIdCounter++}`;

            const node = {
                id,
                name: nodeData.name,
                type: nodeData.type,
                address: nodeData.address,
                lat: location.lat,
                lon: location.lon,
                displayName: location.displayName,
                transport: nodeData.transport,
                tempMin: nodeData.tempMin,
                tempMax: nodeData.tempMax,
                facilities: nodeData.facilities,
                transferTime: nodeData.transferTime || 0
            };

            this.nodes.push(node);

            // 在地图上添加标记
            this.addMarker(node);

            // 如果有上一个节点，自动连线
            if (this.nodes.length > 1) {
                const prevNode = this.nodes[this.nodes.length - 2];
                this.addLine(prevNode, node, node.transport);
            }

            // 调整地图视图以显示所有节点
            if (this.nodes.length > 0) {
                const bounds = L.latLngBounds(this.nodes.map(n => [n.lat, n.lon]));
                this.map.fitBounds(bounds, { padding: [50, 50], maxZoom: 9 });
            }

            this.updateStatus();
            return node;

        } catch (error) {
            throw error;
        }
    }

    // 添加标记
    addMarker(node) {
        // 根据节点类型选择图标颜色
        const colors = {
            origin: '#43A047',
            transfer: '#1E88E5',
            destination: '#E53935'
        };

        const iconHtml = `
            <div style="
                background: ${colors[node.type]};
                width: 30px;
                height: 30px;
                border-radius: 50%;
                border: 3px solid white;
                box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-weight: bold;
                font-size: 14px;
            ">
                ${node.type === 'origin' ? '起' : node.type === 'transfer' ? '转' : '终'}
            </div>
        `;

        const icon = L.divIcon({
            html: iconHtml,
            className: 'custom-marker',
            iconSize: [30, 30],
            iconAnchor: [15, 15]
        });

        const marker = L.marker([node.lat, node.lon], { icon })
            .addTo(this.map)
            .bindPopup(`
                <div style="min-width: 200px;">
                    <h4 style="margin: 0 0 10px 0; color: ${colors[node.type]};">${node.name}</h4>
                    <p style="margin: 5px 0; font-size: 12px;"><strong>类型：</strong>${node.type === 'origin' ? '产地' : node.type === 'transfer' ? '中转站' : '目的地'}</p>
                    <p style="margin: 5px 0; font-size: 12px;"><strong>地址：</strong>${node.address}</p>
                    <p style="margin: 5px 0; font-size: 12px;"><strong>运输方式：</strong>${this.getTransportName(node.transport)}</p>
                    <p style="margin: 5px 0; font-size: 12px;"><strong>温控：</strong>${node.tempMin}℃～${node.tempMax}℃</p>
                    ${node.facilities.length > 0 ? `<p style="margin: 5px 0; font-size: 12px;"><strong>设施：</strong>${node.facilities.join('、')}</p>` : ''}
                </div>
            `);

        this.markers[node.id] = marker;
    }

    // 添加连线
    addLine(fromNode, toNode, transport) {
        const id = `line_${this.lineIdCounter++}`;

        const line = {
            id,
            from: fromNode.id,
            to: toNode.id,
            transport,
            fromLat: fromNode.lat,
            fromLon: fromNode.lon,
            toLat: toNode.lat,
            toLon: toNode.lon
        };

        this.lines.push(line);

        // 根据运输方式设置线条样式
        const styles = this.getLineStyle(transport);

        const polyline = L.polyline(
            [[fromNode.lat, fromNode.lon], [toNode.lat, toNode.lon]],
            styles
        ).addTo(this.map);

        // 添加箭头装饰
        const decorator = L.polylineDecorator(polyline, {
            patterns: [
                {
                    offset: '100%',
                    repeat: 0,
                    symbol: L.Symbol.arrowHead({
                        pixelSize: 12,
                        polygon: false,
                        pathOptions: {
                            stroke: true,
                            color: styles.color,
                            weight: 2
                        }
                    })
                }
            ]
        }).addTo(this.map);

        polyline.bindPopup(`
            <div style="min-width: 250px;">
                <h4 style="margin: 0 0 10px 0;">${fromNode.name} → ${toNode.name}</h4>
                <p style="margin: 5px 0; font-size: 12px;"><strong>运输方式：</strong>${this.getTransportName(transport)}</p>
                <p style="margin: 5px 0; font-size: 12px;"><strong>距离：</strong>${this.calculateDistance(fromNode, toNode)} km</p>
                <p style="margin: 5px 0; font-size: 12px;"><strong>预计耗时：</strong>${this.calculateSegmentTime(fromNode, toNode, transport)} 小时</p>
                <p style="margin: 5px 0; font-size: 12px;"><strong>预计成本：</strong>${this.calculateSegmentCost(this.calculateDistance(fromNode, toNode), this.calculateSegmentTime(fromNode, toNode, transport), transport, AppData.TASK_INFO.cargoWeight).toFixed(0)} 元</p>
                <p style="margin: 5px 0; font-size: 12px;"><strong>预计损耗率：</strong>${this.calculateSegmentLossRate(this.calculateSegmentTime(fromNode, toNode, transport), transport, (toNode.tempMin !== 0 || toNode.tempMax !== 4), 0).toFixed(2)}%</p>
            </div>
        `);

        this.polylines[id] = { polyline, decorator };
    }

    // 获取线条样式
    getLineStyle(transport) {
        const styles = {
            road: {
                color: '#43A047',
                weight: 4,
                opacity: 0.8,
                dashArray: null  // 实线
            },
            rail: {
                color: '#FB8C00',
                weight: 4,
                opacity: 0.8,
                dashArray: '10, 10'  // 虚线
            },
            air: {
                color: '#1E88E5',
                weight: 4,
                opacity: 0.8,
                dashArray: '10, 10'  // 虚线
            }
        };

        return styles[transport] || styles.road;
    }

    // 获取运输方式名称
    getTransportName(transport) {
        const names = {
            road: '公路运输',
            rail: '铁路运输',
            air: '航空运输'
        };
        return names[transport] || transport;
    }

    // 计算两点之间的距离（简化计算）
    calculateDistance(node1, node2) {
        const R = 6371; // 地球半径（公里）
        const dLat = this.toRad(node2.lat - node1.lat);
        const dLon = this.toRad(node2.lon - node1.lon);
        const lat1 = this.toRad(node1.lat);
        const lat2 = this.toRad(node2.lat);

        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.sin(dLon / 2) * Math.sin(dLon / 2) *
                  Math.cos(lat1) * Math.cos(lat2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = R * c;

        return Math.round(distance);
    }

    toRad(degrees) {
        return degrees * Math.PI / 180;
    }

    // 计算运输段时间
    calculateSegmentTime(node1, node2, transport) {
        const distance = this.calculateDistance(node1, node2);
        const transportParams = AppData.TRANSPORT_PARAMS[transport];
        if (transportParams && transportParams.avgSpeed) {
            return (distance / transportParams.avgSpeed).toFixed(1);
        }
        return 0;
    }

    // 清空地图
    clearMap() {
        // 移除所有标记
        Object.values(this.markers).forEach(marker => {
            this.map.removeLayer(marker);
        });

        // 移除所有连线
        Object.values(this.polylines).forEach(({ polyline, decorator }) => {
            this.map.removeLayer(polyline);
            this.map.removeLayer(decorator);
        });

        this.nodes = [];
        this.lines = [];
        this.markers = {};
        this.polylines = {};
        this.nodeIdCounter = 1;
        this.lineIdCounter = 1;

        this.updateStatus();
    }

    // 更新状态
    updateStatus() {
        document.getElementById('mapInfo').textContent = `已添加 ${this.nodes.length} 个节点`;
    }

    // 获取方案数据
    getPlanData() {
        return {
            nodes: this.nodes,
            lines: this.lines,
            tempControl: {
                min: 0,
                max: 4
            }
        };
    }

    // 更新节点
    updateNode(nodeId, updatedData) {
        const nodeIndex = this.nodes.findIndex(n => n.id === nodeId);
        if (nodeIndex === -1) {
            throw new Error('节点不存在');
        }

        const node = this.nodes[nodeIndex];

        // 明确更新每个字段
        if (updatedData.name !== undefined) node.name = updatedData.name;
        if (updatedData.type !== undefined) node.type = updatedData.type;
        if (updatedData.address !== undefined) node.address = updatedData.address;
        if (updatedData.transport !== undefined) node.transport = updatedData.transport;
        if (updatedData.tempMin !== undefined) node.tempMin = updatedData.tempMin;
        if (updatedData.tempMax !== undefined) node.tempMax = updatedData.tempMax;
        if (updatedData.transferTime !== undefined) node.transferTime = updatedData.transferTime;

        // 刷新标记
        this.refreshMarker(node);

        // 刷新相关连线
        this.refreshLines(nodeId);

        this.updateStatus();
    }

    // 刷新标记
    refreshMarker(node) {
        // 移除旧标记
        if (this.markers[node.id]) {
            this.map.removeLayer(this.markers[node.id]);
        }

        // 添加新标记
        this.addMarker(node);
    }

    // 刷新连线
    refreshLines(nodeId) {
        // 找到所有与该节点相关的连线
        const relatedLines = this.lines.filter(line =>
            line.from === nodeId || line.to === nodeId
        );

        relatedLines.forEach(line => {
            // 移除旧连线
            if (this.polylines[line.id]) {
                this.map.removeLayer(this.polylines[line.id].polyline);
                this.map.removeLayer(this.polylines[line.id].decorator);
            }

            // 获取节点数据
            const fromNode = this.nodes.find(n => n.id === line.from);
            const toNode = this.nodes.find(n => n.id === line.to);

            if (fromNode && toNode) {
                // 更新连线坐标和运输方式
                line.fromLat = fromNode.lat;
                line.fromLon = fromNode.lon;
                line.toLat = toNode.lat;
                line.toLon = toNode.lon;
                line.transport = toNode.transport;  // 更新运输方式为目标节点的运输方式

                // 重新绘制连线
                const styles = this.getLineStyle(line.transport);
                const polyline = L.polyline(
                    [[fromNode.lat, fromNode.lon], [toNode.lat, toNode.lon]],
                    styles
                ).addTo(this.map);

                const decorator = L.polylineDecorator(polyline, {
                    patterns: [{
                        offset: '100%',
                        repeat: 0,
                        symbol: L.Symbol.arrowHead({
                            pixelSize: 12,
                            polygon: false,
                            pathOptions: {
                                stroke: true,
                                color: styles.color,
                                weight: 2
                            }
                        })
                    }]
                }).addTo(this.map);

                polyline.bindPopup(`
                    <div style="min-width: 250px;">
                        <h4 style="margin: 0 0 10px 0;">${fromNode.name} → ${toNode.name}</h4>
                        <p style="margin: 5px 0; font-size: 12px;"><strong>运输方式：</strong>${this.getTransportName(line.transport)}</p>
                        <p style="margin: 5px 0; font-size: 12px;"><strong>距离：</strong>${this.calculateDistance(fromNode, toNode)} km</p>
                        <p style="margin: 5px 0; font-size: 12px;"><strong>预计耗时：</strong>${this.calculateSegmentTime(fromNode, toNode, line.transport)} 小时</p>
                        <p style="margin: 5px 0; font-size: 12px;"><strong>预计成本：</strong>${this.calculateSegmentCost(this.calculateDistance(fromNode, toNode), this.calculateSegmentTime(fromNode, toNode, line.transport), line.transport, AppData.TASK_INFO.cargoWeight).toFixed(0)} 元</p>
                        <p style="margin: 5px 0; font-size: 12px;"><strong>预计损耗率：</strong>${this.calculateSegmentLossRate(this.calculateSegmentTime(fromNode, toNode, line.transport), line.transport, (toNode.tempMin !== 0 || toNode.tempMax !== 4), 0).toFixed(2)}%</p>
                    </div>
                `);

                this.polylines[line.id] = { polyline, decorator };
            }
        });
    }

    // 删除节点
    deleteNode(nodeId) {
        const nodeIndex = this.nodes.findIndex(n => n.id === nodeId);
        if (nodeIndex === -1) return;

        // 移除标记
        if (this.markers[nodeId]) {
            this.map.removeLayer(this.markers[nodeId]);
            delete this.markers[nodeId];
        }

        // 从数组中移除节点
        this.nodes.splice(nodeIndex, 1);

        // 重新绘制所有连线（根据剩余节点的顺序自动连接）
        this.redrawAllLines();

        this.updateStatus();
    }

    // 设置状态文本
    setStatus(text) {
        document.getElementById('statusText').textContent = text;
    }

    // 交换两个节点的位置
    swapNodes(index1, index2) {
        if (index1 < 0 || index1 >= this.nodes.length ||
            index2 < 0 || index2 >= this.nodes.length) {
            return;
        }

        // 交换节点
        const temp = this.nodes[index1];
        this.nodes[index1] = this.nodes[index2];
        this.nodes[index2] = temp;

        // 重新绘制所有连线
        this.redrawAllLines();
    }

    // 重新绘制所有连线（根据当前节点顺序）
    redrawAllLines() {
        // 移除所有旧连线
        Object.values(this.polylines).forEach(({ polyline, decorator }) => {
            this.map.removeLayer(polyline);
            this.map.removeLayer(decorator);
        });

        // 清空连线数据
        this.lines = [];
        this.polylines = {};
        this.lineIdCounter = 1;

        // 根据节点顺序重新创建连线
        for (let i = 0; i < this.nodes.length - 1; i++) {
            const fromNode = this.nodes[i];
            const toNode = this.nodes[i + 1];
            this.addLine(fromNode, toNode, toNode.transport);
        }
    }

    // 计算运输汇总信息
    calculateSummary() {
        let totalDistance = 0;  // 总距离（公里）
        let totalTransportTime = 0;  // 总运输时间（小时）
        let totalTransferTime = 0;  // 总换装时间（分钟）
        let totalCost = 0;  // 总成本（元）
        let totalLossRate = 0;  // 总损耗率（%）
        let segmentDetails = [];  // 运输段详细信息

        // 计算所有连线的距离、时间、成本和损耗率
        this.lines.forEach(line => {
            const fromNode = this.nodes.find(n => n.id === line.from);
            const toNode = this.nodes.find(n => n.id === line.to);

            if (fromNode && toNode) {
                // 计算距离
                const distance = this.calculateDistance(fromNode, toNode);
                totalDistance += distance;

                // 根据运输方式计算时间
                const transportParams = AppData.TRANSPORT_PARAMS[line.transport];
                let time = 0;
                if (transportParams && transportParams.avgSpeed) {
                    time = distance / transportParams.avgSpeed;  // 小时
                    totalTransportTime += time;
                }

                // 计算该段的成本
                const segmentCost = this.calculateSegmentCost(
                    distance,
                    time,
                    line.transport,
                    AppData.TASK_INFO.cargoWeight
                );
                totalCost += segmentCost;

                // 计算该段的损耗率
                const tempDeviation = (toNode.tempMin !== 0 || toNode.tempMax !== 4);
                const segmentLossRate = this.calculateSegmentLossRate(
                    time,
                    line.transport,
                    tempDeviation,
                    0  // 运输段没有换装时间
                );

                // 存储该段的详细信息
                segmentDetails.push({
                    from: fromNode.name,
                    to: toNode.name,
                    transport: line.transport,
                    distance,
                    time,
                    cost: segmentCost,
                    lossRate: segmentLossRate
                });

                // 累加损耗率（采用累乘后再转换为百分比的方式更准确）
                totalLossRate += segmentLossRate;
            }
        });

        // 计算换装时间和换装成本
        this.nodes.forEach((node, index) => {
            if (node.type === 'transfer' && node.transferTime) {
                totalTransferTime += node.transferTime;

                // 计算换装成本
                const transferCost = this.calculateTransferCost(node, index);
                totalCost += transferCost;

                // 计算换装时间导致的额外损耗
                const transferLoss = this.calculateTransferLoss(node.transferTime);
                totalLossRate += transferLoss;
            }
        });

        // 应用易损货物系数
        totalLossRate = totalLossRate * AppData.TASK_INFO.cargoFragilityFactor;

        // 确保损耗率不超过100%
        totalLossRate = Math.min(totalLossRate, 100);

        // 计算损耗成本
        const damageCost = AppData.TASK_INFO.cargoValue * (totalLossRate / 100);
        const totalCostWithDamage = totalCost + damageCost;

        // 总耗时 = 运输时间（小时）+ 换装时间（分钟转小时）
        const totalTime = totalTransportTime + (totalTransferTime / 60);

        // 计算加权评分
        const weightedScore = this.calculateWeightedScore(
            totalTime,
            totalCost,
            totalLossRate
        );

        return {
            totalDistance,              // 公里
            totalTransportTime,         // 小时
            totalTransferTime,          // 分钟
            totalTime,                  // 小时
            totalCost,                  // 运输成本（元）
            damageCost,                 // 损耗成本（元）
            totalCostWithDamage,        // 总成本（含损耗）（元）
            totalLossRate,              // 总损耗率（%）
            weightedScore,              // 加权评分（0-100）
            segmentDetails              // 运输段详细信息
        };
    }

    /**
     * 计算运输段成本
     * @param {number} distance - 距离（公里）
     * @param {number} time - 时间（小时）
     * @param {string} transport - 运输方式
     * @param {number} cargoWeight - 货物重量（吨）
     * @returns {number} 成本（元）
     */
    calculateSegmentCost(distance, time, transport, cargoWeight) {
        const params = AppData.TRANSPORT_PARAMS[transport];
        if (!params) return 0;

        // 基础运费 = 距离 × 吨数 × 单价
        const basicFreight = distance * cargoWeight * params.costPerKm;

        // 固定成本（每段都有）
        const fixedCost = params.fixedCost || 0;

        // 时间成本 = 时间 × 时间单价
        const timeCost = time * params.costPerHour;

        return basicFreight + fixedCost + timeCost;
    }

    /**
     * 计算运输段损耗率
     * @param {number} time - 运输时间（小时）
     * @param {string} transport - 运输方式
     * @param {boolean} tempDeviation - 是否温度偏离
     * @param {number} transferTime - 换装时间（分钟）
     * @returns {number} 损耗率（%）
     */
    calculateSegmentLossRate(time, transport, tempDeviation, transferTime) {
        const params = AppData.TRANSPORT_PARAMS[transport];
        if (!params) return 0;

        // 基础损耗 = 基础损耗率 × 时间
        let lossRate = params.baseLossRatePerHr * time;

        // 温度偏离额外损耗
        if (tempDeviation) {
            lossRate += lossRate * (params.tempExcursionLossFactor - 1);
        }

        // 应用速度因子和损耗因子
        lossRate = lossRate * params.speedFactor * params.lossFactor;

        return lossRate;
    }

    /**
     * 计算换装成本
     * @param {object} node - 中转节点
     * @param {number} index - 节点索引
     * @returns {number} 换装成本（元）
     */
    calculateTransferCost(node, index) {
        // 获取前后运输方式
        const prevTransport = index > 0 ? this.nodes[index - 1].transport : null;
        const nextTransport = index < this.nodes.length - 1 ? this.nodes[index + 1].transport : null;

        if (!prevTransport || !nextTransport) {
            return AppData.TRANSFER_COSTS.default;
        }

        // 根据运输方式组合获取换装成本
        const key = `${prevTransport}_to_${nextTransport}`;
        return AppData.TRANSFER_COSTS[key] || AppData.TRANSFER_COSTS.default;
    }

    /**
     * 计算换装时间导致的损耗
     * @param {number} transferTime - 换装时间（分钟）
     * @returns {number} 额外损耗率（%）
     */
    calculateTransferLoss(transferTime) {
        const config = AppData.TRANSFER_TIME_LOSS_CONFIG;

        // 如果在标准时间内，损耗很小
        if (transferTime <= config.standardTime) {
            return 0.1;  // 基础换装损耗 0.1%
        }

        // 超标部分的损耗
        const excessTime = transferTime - config.standardTime;
        const excessLoss = excessTime * config.lossFactorPerMinute;

        return 0.1 + excessLoss;
    }

    /**
     * 计算加权评分（V2.4优化版本）
     * 基于学习任务情境：在确保鲜活度前提下，严格控制成本
     * @param {number} time - 总时间（小时）
     * @param {number} cost - 总成本（含损耗，元）
     * @param {number} lossRate - 总损耗率（%）
     * @returns {number} 加权评分（0-100）
     */
    calculateWeightedScore(time, cost, lossRate) {
        const weights = AppData.SCORING_WEIGHTS;

        // === 1. 时效性评分（25%） ===
        // 基准：≤8h优秀(100), 8-12h良好(90), 12-18h合格(75), 18-24h及格(60), >24h较差(40)
        let timeScore = 100;
        if (time <= 8) {
            timeScore = 100;
        } else if (time <= 12) {
            // 8-12小时：90-100分
            timeScore = 90 + ((12 - time) / 4) * 10;
        } else if (time <= 18) {
            // 12-18小时：75-90分
            timeScore = 75 + ((18 - time) / 6) * 15;
        } else if (time <= 24) {
            // 18-24小时：60-75分
            timeScore = 60 + ((24 - time) / 6) * 15;
        } else {
            // >24小时：40-60分，每超1小时扣2分
            timeScore = Math.max(40, 60 - (time - 24) * 2);
        }

        // === 2. 经济性评分（50%） ===
        // 基准：≤15000优秀(100), 15000-20000良好(85), 20000-30000合格(70), 30000-40000及格(55), >40000较差(40)
        let costScore = 100;
        if (cost <= 15000) {
            costScore = 100;
        } else if (cost <= 20000) {
            // 15000-20000元：85-100分
            costScore = 85 + ((20000 - cost) / 5000) * 15;
        } else if (cost <= 30000) {
            // 20000-30000元：70-85分
            costScore = 70 + ((30000 - cost) / 10000) * 15;
        } else if (cost <= 40000) {
            // 30000-40000元：55-70分
            costScore = 55 + ((40000 - cost) / 10000) * 15;
        } else {
            // >40000元：40-55分，每超5000元扣5分
            costScore = Math.max(40, 55 - ((cost - 40000) / 5000) * 5);
        }

        // === 3. 安全性评分（25%） ===
        // 基准：≤2%优秀(100), 2-3%良好(90), 3-4%合格(80), 4-5%及格(70), >5%不合格(0)
        let lossScore = 100;
        if (lossRate > 5) {
            // 超过5%硬性约束，应该在校验阶段就判定为不合格
            lossScore = 0;
        } else if (lossRate <= 2) {
            lossScore = 100;
        } else if (lossRate <= 3) {
            // 2-3%：90-100分
            lossScore = 90 + ((3 - lossRate) * 10);
        } else if (lossRate <= 4) {
            // 3-4%：80-90分
            lossScore = 80 + ((4 - lossRate) * 10);
        } else {
            // 4-5%：70-80分
            lossScore = 70 + ((5 - lossRate) * 10);
        }

        // === 4. 加权总分 ===
        const totalScore =
            timeScore * weights.time +
            costScore * weights.cost +
            lossScore * weights.lossRate;

        return Math.round(totalScore);
    }

    /**
     * 播放校验过程指示
     * 显示加载指示器并点亮规划路线
     * @param {number} duration - 指示持续时间（毫秒），默认4000ms
     * @returns {Promise} 完成后resolve
     */
    async playValidationAnimation(duration = 4000) {
        console.log('开始显示校验指示');

        this.validationRunning = true;

        try {
            // 显示加载指示器
            this.showLoadingIndicator();

            // 点亮所有规划的路线
            this.highlightAllRoutes();

            // 等待指定时间
            await this.sleep(duration);

        } catch (error) {
            console.error('校验指示显示出错:', error);
        } finally {
            // 清理
            this.stopValidationAnimation();
        }

        return Promise.resolve();
    }

    /**
     * 显示加载指示器
     */
    showLoadingIndicator() {
        // 先移除旧的指示器（如果存在）
        const oldIndicator = document.getElementById('validationIndicator');
        if (oldIndicator) {
            oldIndicator.remove();
        }

        const indicatorHtml = `
            <div id="validationIndicator" class="validation-indicator">
                <div class="indicator-spinner"></div>
                <div class="indicator-text">方案校验中...</div>
            </div>
        `;

        // 添加到canvas-container
        const canvasContainer = document.querySelector('.canvas-container');
        if (canvasContainer) {
            canvasContainer.insertAdjacentHTML('beforeend', indicatorHtml);
            console.log('加载指示器已显示');
        } else {
            console.error('找不到canvas-container元素');
        }
    }

    /**
     * 隐藏加载指示器
     */
    hideLoadingIndicator() {
        const indicator = document.getElementById('validationIndicator');
        if (indicator) {
            indicator.remove();
            console.log('加载指示器已隐藏');
        }
    }

    /**
     * 点亮所有规划的路线
     */
    highlightAllRoutes() {
        console.log('点亮所有路线');

        // 保存原始样式
        this.originalLineStyles = [];

        this.lines.forEach((line, index) => {
            const polylineData = this.polylines[line.id];
            if (!polylineData) return;

            const { polyline } = polylineData;

            // 保存原始样式
            this.originalLineStyles.push({
                id: line.id,
                weight: polyline.options.weight,
                opacity: polyline.options.opacity
            });

            // 应用高亮样式（加粗、提高透明度）
            polyline.setStyle({
                weight: 6,      // 加粗
                opacity: 1.0    // 完全不透明
            });
        });
    }

    /**
     * 恢复所有路线的原始样式
     */
    restoreAllRoutes() {
        console.log('恢复路线原始样式');

        this.originalLineStyles.forEach(styleInfo => {
            const polylineData = this.polylines[styleInfo.id];
            if (!polylineData) return;

            const { polyline } = polylineData;
            polyline.setStyle({
                weight: styleInfo.weight,
                opacity: styleInfo.opacity
            });
        });

        this.originalLineStyles = [];
    }

    /**
     * 停止校验指示
     */
    stopValidationAnimation() {
        console.log('停止校验指示');

        this.validationRunning = false;

        // 隐藏加载指示器
        this.hideLoadingIndicator();

        // 恢复路线样式
        this.restoreAllRoutes();
    }

    /**
     * 睡眠函数
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// 导出供其他模块使用
window.MapManager = MapManager;
