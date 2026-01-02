/**
 * 冷链多式联运方案设计仿真系统 - 动画模块（地图版）
 */

class AnimationManager {
    constructor(mapManager) {
        this.mapManager = mapManager;
        this.isAnimating = false;
        this.animationMarkers = [];
        this.currentStep = 0;
        this.totalSteps = 0;
        this.animationData = null;
    }

    async startSimulation() {
        if (this.isAnimating) {
            alert('动画正在播放中');
            return;
        }

        const planData = this.mapManager.getPlanData();

        // 验证方案完整性
        if (!this.validatePlan(planData)) {
            return;
        }

        // 准备动画数据
        this.prepareAnimationData(planData);

        // 创建统计面板
        this.createStatsPanel();

        // 开始播放动画
        this.isAnimating = true;
        this.currentStep = 0;

        await this.playAnimation();

        // 动画结束后生成报告
        this.generateAcceptanceReport(planData);
    }

    validatePlan(planData) {
        const hasOrigin = planData.nodes.some(n => n.type === 'origin');
        const hasDestination = planData.nodes.some(n => n.type === 'destination');

        if (!hasOrigin || !hasDestination) {
            alert('请先添加产地节点和目的地节点');
            return false;
        }

        if (planData.lines.length === 0) {
            alert('请先添加至少两个节点以创建运输路线');
            return false;
        }

        return true;
    }

    prepareAnimationData(planData) {
        this.animationData = {
            routes: [],
            totalDistance: 0,
            totalTime: 0,
            totalCost: 0,
            transferTime: 0
        };

        // 计算总距离、时间和成本
        planData.lines.forEach(line => {
            const fromNode = planData.nodes.find(n => n.id === line.from);
            const toNode = planData.nodes.find(n => n.id === line.to);

            // 使用实际计算的距离
            const distance = this.mapManager.calculateDistance(fromNode, toNode);

            // 根据运输方式估算时间
            const params = AppData.TRANSPORT_PARAMS[line.transport];
            const timeInMinutes = (distance / params.avgSpeed) * 60;

            // 计算成本
            const cost = distance * params.unitPrice * AppData.TASK_INFO.cargoWeight;

            this.animationData.routes.push({
                line: line,
                fromNode: fromNode,
                toNode: toNode,
                distance: distance,
                time: timeInMinutes,
                cost: cost,
                transport: line.transport
            });

            this.animationData.totalDistance += distance;
            this.animationData.totalTime += timeInMinutes;
            this.animationData.totalCost += cost;
        });

        // 添加换装时间（中转站）
        const transferNodes = planData.nodes.filter(n => n.type === 'transfer');
        transferNodes.forEach(node => {
            this.animationData.transferTime += 15; // 默认15分钟
        });

        this.animationData.totalTime += this.animationData.transferTime;

        // 计算耗损率
        const totalHours = this.animationData.totalTime / 60;
        this.animationData.lossRate = Math.min(totalHours * 0.5 + this.animationData.transferTime * 0.1, 15);

        this.totalSteps = this.animationData.routes.length;
    }

    createStatsPanel() {
        const panel = document.createElement('div');
        panel.id = 'animationStatsPanel';
        panel.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: rgba(255, 255, 255, 0.95);
            border: 2px solid #1E88E5;
            border-radius: 8px;
            padding: 20px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 1000;
            min-width: 250px;
        `;

        panel.innerHTML = `
            <h3 style="margin: 0 0 15px 0; color: #1E88E5; font-size: 16px;">运输模拟进度</h3>
            <div style="margin-bottom: 10px;">
                <div style="color: #666; font-size: 12px;">当前路段</div>
                <div id="animCurrentRoute" style="font-size: 14px; font-weight: bold; color: #333;">准备中...</div>
            </div>
            <div style="margin-bottom: 10px;">
                <div style="color: #666; font-size: 12px;">累计距离</div>
                <div id="animDistance" style="font-size: 20px; font-weight: bold; color: #43A047;">0 km</div>
            </div>
            <div style="margin-bottom: 10px;">
                <div style="color: #666; font-size: 12px;">累计时间</div>
                <div id="animTime" style="font-size: 20px; font-weight: bold; color: #FB8C00;">0 小时</div>
            </div>
            <div style="margin-bottom: 10px;">
                <div style="color: #666; font-size: 12px;">累计成本</div>
                <div id="animCost" style="font-size: 20px; font-weight: bold; color: #E53935;">¥0</div>
            </div>
            <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #ddd;">
                <div style="background: #e3f2fd; padding: 8px; border-radius: 4px; text-align: center;">
                    <span id="animProgress" style="font-size: 14px; color: #1E88E5;">0%</span>
                </div>
            </div>
        `;

        document.body.appendChild(panel);
    }

    async playAnimation() {
        let accumulatedDistance = 0;
        let accumulatedTime = 0;
        let accumulatedCost = 0;

        for (let i = 0; i < this.animationData.routes.length; i++) {
            const route = this.animationData.routes[i];

            // 更新当前路段信息
            document.getElementById('animCurrentRoute').textContent =
                `${route.fromNode.name} → ${route.toNode.name}`;

            // 创建运输工具动画
            await this.animateVehicle(route, accumulatedDistance, accumulatedTime, accumulatedCost);

            accumulatedDistance += route.distance;
            accumulatedTime += route.time;
            accumulatedCost += route.cost;

            // 更新进度
            const progress = Math.round(((i + 1) / this.totalSteps) * 100);
            document.getElementById('animProgress').textContent = `${progress}%`;
        }

        // 动画完成
        this.isAnimating = false;

        // 移除统计面板
        setTimeout(() => {
            const panel = document.getElementById('animationStatsPanel');
            if (panel) panel.remove();
        }, 2000);
    }

    async animateVehicle(route, startDistance, startTime, startCost) {
        return new Promise((resolve) => {
            const duration = 3000; // 每段动画3秒
            const startTimestamp = Date.now();

            // 创建运输工具图标
            const icons = {
                road: '🚚',
                rail: '🚂',
                air: '✈️'
            };

            const iconHtml = `
                <div style="
                    font-size: 32px;
                    text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
                ">
                    ${icons[route.transport] || '🚚'}
                </div>
            `;

            const icon = L.divIcon({
                html: iconHtml,
                className: 'vehicle-marker',
                iconSize: [40, 40],
                iconAnchor: [20, 20]
            });

            const marker = L.marker([route.fromNode.lat, route.fromNode.lon], { icon }).addTo(this.mapManager.map);
            this.animationMarkers.push(marker);

            const animate = () => {
                const elapsed = Date.now() - startTimestamp;
                const progress = Math.min(elapsed / duration, 1);

                // 计算当前位置（线性插值）
                const lat = route.fromNode.lat + (route.toNode.lat - route.fromNode.lat) * progress;
                const lon = route.fromNode.lon + (route.toNode.lon - route.fromNode.lon) * progress;

                marker.setLatLng([lat, lon]);

                // 更新统计数据（数字跳动效果）
                const currentDistance = startDistance + route.distance * progress;
                const currentTime = startTime + route.time * progress;
                const currentCost = startCost + route.cost * progress;

                document.getElementById('animDistance').textContent =
                    `${Math.round(currentDistance)} km`;
                document.getElementById('animTime').textContent =
                    `${(currentTime / 60).toFixed(1)} 小时`;
                document.getElementById('animCost').textContent =
                    `¥${Math.round(currentCost)}`;

                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    setTimeout(() => {
                        this.mapManager.map.removeLayer(marker);
                        resolve();
                    }, 500);
                }
            };

            animate();
        });
    }

    generateAcceptanceReport(planData) {
        const modal = document.getElementById('reportModal');
        const content = document.getElementById('reportContent');

        const formatTime = (mins) => {
            const h = Math.floor(mins / 60);
            const m = Math.round(mins % 60);
            if (h > 0 && m > 0) return `${h}小时${m}分钟`;
            if (h > 0) return `${h}小时`;
            if (m > 0) return `${m}分钟`;
            return '0';
        };

        const originNode = planData.nodes.find(n => n.type === 'origin');
        const destNode = planData.nodes.find(n => n.type === 'destination');

        const today = new Date();
        const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`;

        // 评估等级
        const timelinessScore = this.animationData.totalTime / 60 <= 15 ? '优秀' :
                               this.animationData.totalTime / 60 <= 24 ? '良好' : '需优化';
        const lossRateScore = this.animationData.lossRate <= 3 ? '优秀' :
                             this.animationData.lossRate <= 8 ? '良好' : '需优化';
        const costScore = this.animationData.totalCost <= 3000 ? '优秀' :
                         this.animationData.totalCost <= 5000 ? '良好' : '偏高';

        const html = `
        <div style="text-align: center; margin-bottom: 30px;">
            <h2 style="color: #1E88E5; margin: 0;">绿鲜源物流方案验收报告</h2>
            <p style="color: #666; margin: 10px 0 0 0;">Cold Chain Multimodal Transport Acceptance Report</p>
        </div>

        <div class="report-section">
            <h3>一、方案基本信息</h3>
            <table class="report-table">
                <tr><th style="width:120px;">项目</th><th>内容</th></tr>
                <tr><td>客户名称</td><td>绿鲜源有限公司</td></tr>
                <tr><td>货物信息</td><td>有机叶菜（菜心、芥蓝等），5吨</td></tr>
                <tr><td>运输路线</td><td>${originNode?.name || '产地'} → ${destNode?.name || '目的地'}</td></tr>
                <tr><td>验收日期</td><td>${dateStr}</td></tr>
            </table>
        </div>

        <div class="report-section">
            <h3>二、模拟运输结果</h3>
            <table class="report-table">
                <tr><th style="width:120px;">指标</th><th>数值</th><th>评估</th></tr>
                <tr>
                    <td>总运输距离</td>
                    <td>${Math.round(this.animationData.totalDistance)} km</td>
                    <td>-</td>
                </tr>
                <tr>
                    <td>总运输时间</td>
                    <td>${formatTime(this.animationData.totalTime)}</td>
                    <td style="color: ${timelinessScore === '优秀' ? '#43A047' : timelinessScore === '良好' ? '#FB8C00' : '#E53935'}">${timelinessScore}</td>
                </tr>
                <tr>
                    <td>总运输成本</td>
                    <td>¥${Math.round(this.animationData.totalCost)}</td>
                    <td style="color: ${costScore === '优秀' ? '#43A047' : costScore === '良好' ? '#FB8C00' : '#E53935'}">${costScore}</td>
                </tr>
                <tr>
                    <td>货物耗损率</td>
                    <td>${this.animationData.lossRate.toFixed(2)}%</td>
                    <td style="color: ${lossRateScore === '优秀' ? '#43A047' : lossRateScore === '良好' ? '#FB8C00' : '#E53935'}">${lossRateScore}</td>
                </tr>
            </table>
        </div>

        <div class="report-section">
            <h3>三、详细运输路径</h3>
            <table class="report-table">
                <tr>
                    <th>段次</th>
                    <th>起止地点</th>
                    <th>运输方式</th>
                    <th>距离</th>
                    <th>时间</th>
                    <th>成本</th>
                </tr>
                ${this.animationData.routes.map((route, index) => {
                    const params = AppData.TRANSPORT_PARAMS[route.transport];
                    return `
                    <tr>
                        <td>第${index + 1}段</td>
                        <td>${route.fromNode.name} → ${route.toNode.name}</td>
                        <td>${params?.name || '-'}</td>
                        <td>${Math.round(route.distance)} km</td>
                        <td>${formatTime(route.time)}</td>
                        <td>¥${Math.round(route.cost)}</td>
                    </tr>
                    `;
                }).join('')}
                <tr style="font-weight:bold;background:#f5f5f5;">
                    <td>合计</td>
                    <td>-</td>
                    <td>-</td>
                    <td>${Math.round(this.animationData.totalDistance)} km</td>
                    <td>${formatTime(this.animationData.totalTime - this.animationData.transferTime)}</td>
                    <td>¥${Math.round(this.animationData.totalCost)}</td>
                </tr>
            </table>
        </div>

        <div class="report-section">
            <h3>四、综合评估</h3>
            <table class="report-table">
                <tr><th>评估维度</th><th>得分</th><th>说明</th></tr>
                <tr>
                    <td>时效性</td>
                    <td style="font-weight:bold;color:${timelinessScore === '优秀' ? '#43A047' : timelinessScore === '良好' ? '#FB8C00' : '#E53935'}">${timelinessScore}</td>
                    <td>全程${formatTime(this.animationData.totalTime)}，${timelinessScore === '优秀' ? '满足时效要求' : timelinessScore === '良好' ? '基本满足要求' : '建议优化路线'}</td>
                </tr>
                <tr>
                    <td>成本控制</td>
                    <td style="font-weight:bold;color:${costScore === '优秀' ? '#43A047' : costScore === '良好' ? '#FB8C00' : '#E53935'}">${costScore}</td>
                    <td>总成本¥${Math.round(this.animationData.totalCost)}，${costScore === '优秀' ? '成本控制良好' : costScore === '良好' ? '成本合理' : '建议优化运输方式'}</td>
                </tr>
                <tr>
                    <td>货物完好率</td>
                    <td style="font-weight:bold;color:${lossRateScore === '优秀' ? '#43A047' : lossRateScore === '良好' ? '#FB8C00' : '#E53935'}">${lossRateScore}</td>
                    <td>预计耗损率${this.animationData.lossRate.toFixed(2)}%，${lossRateScore === '优秀' ? '货物保鲜效果优秀' : lossRateScore === '良好' ? '货物保鲜效果良好' : '建议缩短运输时间'}</td>
                </tr>
            </table>
        </div>

        <div class="report-section">
            <h3>五、验收结论</h3>
            <div style="background: ${timelinessScore === '优秀' && lossRateScore === '优秀' ? '#e8f5e9' : '#fff3e0'}; padding: 20px; border-radius: 8px; border-left: 4px solid ${timelinessScore === '优秀' && lossRateScore === '优秀' ? '#43A047' : '#FB8C00'};">
                <p style="margin: 0; font-size: 16px; font-weight: bold; color: #333;">
                    ${timelinessScore === '优秀' && lossRateScore === '优秀' ?
                      '✓ 方案验收通过！该冷链多式联运方案设计合理，时效性和货物完好率均达到优秀标准，建议采纳实施。' :
                      '⚠ 方案基本可行，但建议在时效性或成本方面进一步优化后再实施。'}
                </p>
            </div>
        </div>

        <div style="margin-top: 30px; padding-top: 20px; border-top: 2px solid #ddd; text-align: center; color: #999;">
            <p style="margin: 5px 0;">验收单位：冷链多式联运方案设计仿真系统</p>
            <p style="margin: 5px 0;">生成时间：${new Date().toLocaleString('zh-CN')}</p>
        </div>
        `;

        content.innerHTML = html;
        modal.classList.add('show');
    }
}
