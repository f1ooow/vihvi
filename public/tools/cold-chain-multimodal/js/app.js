/**
 * 冷链多式联运方案设计仿真系统 - 主应用模块
 */

// 全局变量
let mapManager;
let animationManager;

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    mapManager = new MapManager();
    animationManager = new AnimationManager(mapManager);

    // 初始化快速定位下拉框
    initQuickLocateSelect();

    // 默认定位到广州
    switchToRegion('guangzhou');

    // 初始化汇总信息
    updateSummary();

    // 初始化路线详情
    updateRouteDetails();

    // 监听新节点类型变化
    const newNodeTypeSelect = document.getElementById('newNodeType');
    if (newNodeTypeSelect) {
        newNodeTypeSelect.addEventListener('change', function() {
            const transferTimeGroup = document.getElementById('newNodeTransferTimeGroup');
            if (this.value === 'transfer') {
                transferTimeGroup.style.display = 'block';
            } else {
                transferTimeGroup.style.display = 'none';
            }
        });
    }

    console.log('冷链多式联运方案设计仿真系统已启动');
});

// ========== 地图操作 ==========

async function addNodeToMap() {
    const name = document.getElementById('newNodeName').value.trim();
    const type = document.getElementById('newNodeType').value;
    const address = document.getElementById('newNodeAddress').value.trim();
    const lat = document.getElementById('newNodeLat').value.trim();
    const lon = document.getElementById('newNodeLon').value.trim();
    const transport = document.getElementById('newNodeTransport').value;
    const tempMin = parseFloat(document.getElementById('newNodeTempMin').value) || 0;
    const tempMax = parseFloat(document.getElementById('newNodeTempMax').value) || 4;
    const transferTime = type === 'transfer' ? (parseInt(document.getElementById('newNodeTransferTime').value) || 0) : 0;

    const facilities = [];
    if (document.getElementById('newNodeColdStorage').checked) {
        facilities.push('冷库');
    }
    if (document.getElementById('newNodePreCooling').checked) {
        facilities.push('预冷库');
    }

    if (!name) {
        alert('请输入节点名称');
        return;
    }

    // 检查是否提供了坐标或地址
    if (!lat && !lon && !address) {
        alert('请输入节点位置信息或手动输入坐标');
        return;
    }

    // 获取添加按钮并禁用，防止重复点击
    const addButton = document.querySelector('button[onclick="addNodeToMap()"]');
    if (addButton) {
        addButton.disabled = true;
        addButton.textContent = '添加中...';
    }

    try {
        mapManager.setStatus('正在添加节点...');

        const nodeData = {
            name,
            type,
            address,
            transport,
            tempMin,
            tempMax,
            facilities,
            transferTime
        };

        // 如果提供了坐标，添加到 nodeData
        if (lat && lon) {
            nodeData.lat = parseFloat(lat);
            nodeData.lon = parseFloat(lon);
        }

        const node = await mapManager.addNode(nodeData);

        mapManager.setStatus(`已添加节点"${name}"到地图`);

        // 显示成功提示
        showSuccessToast(`节点"${name}"添加成功！`);

        // 更新汇总信息
        updateSummary();

        // 更新路线详情
        updateRouteDetails();

        // 清空表单
        document.getElementById('newNodeName').value = '';
        document.getElementById('newNodeAddress').value = '';
        document.getElementById('newNodeLat').value = '';
        document.getElementById('newNodeLon').value = '';

    } catch (error) {
        alert('添加节点失败：' + error.message);
        mapManager.setStatus('添加节点失败');
    } finally {
        // 恢复按钮状态
        if (addButton) {
            addButton.disabled = false;
            addButton.textContent = '+ 添加节点';
        }
    }
}


// 编辑节点
function editNode(nodeId) {
    const node = mapManager.nodes.find(n => n.id === nodeId);
    if (!node) return;

    // 创建编辑弹窗
    const modal = document.createElement('div');
    modal.className = 'modal show';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>编辑节点</h2>
                <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
            </div>
            <div class="modal-body">
                <div class="property-form">
                    <div class="form-group">
                        <label>节点名称</label>
                        <input type="text" id="editNodeName" value="${node.name}">
                    </div>
                    <div class="form-group">
                        <label>节点类型</label>
                        <select id="editNodeType">
                            <option value="origin" ${node.type === 'origin' ? 'selected' : ''}>产地</option>
                            <option value="transfer" ${node.type === 'transfer' ? 'selected' : ''}>中转站</option>
                            <option value="destination" ${node.type === 'destination' ? 'selected' : ''}>目的地</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>地址</label>
                        <input type="text" id="editNodeAddress" value="${node.address || ''}">
                    </div>
                    <div class="form-group">
                        <label>运输方式</label>
                        <select id="editNodeTransport">
                            <option value="road" ${node.transport === 'road' ? 'selected' : ''}>公路运输</option>
                            <option value="rail" ${node.transport === 'rail' ? 'selected' : ''}>铁路运输</option>
                            <option value="air" ${node.transport === 'air' ? 'selected' : ''}>航空运输</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>温控要求（℃）</label>
                        <div class="range-input">
                            <input type="number" id="editNodeTempMin" value="${node.tempMin}" style="width:60px"> ～
                            <input type="number" id="editNodeTempMax" value="${node.tempMax}" style="width:60px">
                        </div>
                    </div>
                    <div class="form-group" id="editNodeTransferTimeGroup" style="display:${node.type === 'transfer' ? 'block' : 'none'};">
                        <label>换装时间（分钟）</label>
                        <input type="number" id="editNodeTransferTime" value="${node.transferTime || 0}" placeholder="≤20分钟" max="60" style="width:100%">
                        <small style="color:#FB8C00;font-size:11px;">建议控制在20分钟以内</small>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">取消</button>
                <button class="btn btn-primary" onclick="saveNodeEdit('${nodeId}')">保存</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // 监听编辑弹窗中的节点类型变化
    const editNodeTypeSelect = document.getElementById('editNodeType');
    if (editNodeTypeSelect) {
        editNodeTypeSelect.addEventListener('change', function() {
            const transferTimeGroup = document.getElementById('editNodeTransferTimeGroup');
            if (this.value === 'transfer') {
                transferTimeGroup.style.display = 'block';
            } else {
                transferTimeGroup.style.display = 'none';
            }
        });
    }
}

// 保存节点编辑
function saveNodeEdit(nodeId) {
    const type = document.getElementById('editNodeType').value;
    const updatedData = {
        name: document.getElementById('editNodeName').value.trim(),
        type: type,
        address: document.getElementById('editNodeAddress').value.trim(),
        transport: document.getElementById('editNodeTransport').value,
        tempMin: parseFloat(document.getElementById('editNodeTempMin').value) || 0,
        tempMax: parseFloat(document.getElementById('editNodeTempMax').value) || 4,
        transferTime: type === 'transfer' ? (parseInt(document.getElementById('editNodeTransferTime').value) || 0) : 0
    };

    if (!updatedData.name) {
        alert('请输入节点名称');
        return;
    }

    try {
        mapManager.updateNode(nodeId, updatedData);
        updateSummary();
        updateRouteDetails();
        document.querySelector('.modal.show').remove();
        mapManager.setStatus('节点已更新');
    } catch (error) {
        alert('更新失败：' + error.message);
    }
}

// 从列表删除节点
function deleteNodeFromList(nodeId) {
    if (confirm('确定要删除这个节点吗？相关连线也会被删除。')) {
        mapManager.deleteNode(nodeId);
        updateSummary();
        updateRouteDetails();
        mapManager.setStatus('节点已删除');
    }
}

// 节点上移
function moveNodeUp(index) {
    if (index <= 0) return;
    mapManager.swapNodes(index, index - 1);
    updateSummary();
    updateRouteDetails();
    mapManager.setStatus(`节点"${mapManager.nodes[index - 1].name}"已上移`);
}

// 节点下移
function moveNodeDown(index) {
    if (index >= mapManager.nodes.length - 1) return;
    mapManager.swapNodes(index, index + 1);
    updateSummary();
    updateRouteDetails();
    mapManager.setStatus(`节点"${mapManager.nodes[index + 1].name}"已下移`);
}

function clearMap() {
    if (mapManager.nodes.length === 0) {
        mapManager.setStatus('地图已经是空的');
        return;
    }

    if (confirm('确定要清空地图吗？')) {
        mapManager.clearMap();
        updateSummary();
        updateRouteDetails();
        mapManager.setStatus('地图已清空');
    }
}

// ========== 校验功能 ==========

async function validatePlan() {
    console.log('开始校验方案');

    // 禁用校验按钮，防止重复点击
    const validateBtn = document.querySelector('button[onclick="validatePlan()"]');
    if (validateBtn) {
        validateBtn.disabled = true;
    }

    // 播放通用校验动画（3-5秒）
    const animationDuration = 4000; // 4秒

    // 添加地图点击事件监听器（点击地图跳过动画）
    const mapClickHandler = function() {
        console.log('用户点击地图，跳过动画');
        mapManager.stopValidationAnimation();
        mapManager.map.off('click', mapClickHandler);
    };

    mapManager.map.on('click', mapClickHandler);

    try {
        await mapManager.playValidationAnimation(animationDuration);
    } catch (error) {
        console.error('校验动画播放出错:', error);
    }

    // 移除地图点击事件监听器
    mapManager.map.off('click', mapClickHandler);

    // 启用校验按钮
    if (validateBtn) {
        validateBtn.disabled = false;
    }

    // 执行校验逻辑并显示结果
    performValidation();
}

function performValidation() {
    const results = [];

    // ========== 第一步：硬性约束检查（一票否决） ==========
    let hardConstraintsPassed = true;
    const hardConstraints = [];

    // 检查1：节点数量
    if (mapManager.nodes.length === 0) {
        results.push({
            type: 'error',
            title: '❌ 硬性约束：缺少运输节点',
            desc: '请至少添加起点和终点节点来设计运输方案'
        });
        showValidateResult(results);
        return;
    }

    if (mapManager.nodes.length < 2) {
        results.push({
            type: 'error',
            title: '❌ 硬性约束：节点不完整',
            desc: '运输方案至少需要包含起点和终点两个节点'
        });
        showValidateResult(results);
        return;
    }

    // 检查2：必须有产地节点
    const hasOrigin = mapManager.nodes.some(n => n.type === 'origin');
    if (!hasOrigin) {
        hardConstraintsPassed = false;
        results.push({
            type: 'error',
            title: '❌ 硬性约束：缺少产地节点',
            desc: '运输方案必须包含至少一个产地（起点）节点，这是运输的起始条件'
        });
    } else {
        hardConstraints.push({
            name: '产地节点',
            status: 'pass'
        });
    }

    // 检查3：必须有目的地节点
    const hasDestination = mapManager.nodes.some(n => n.type === 'destination');
    if (!hasDestination) {
        hardConstraintsPassed = false;
        results.push({
            type: 'error',
            title: '❌ 硬性约束：缺少目的地节点',
            desc: '运输方案必须包含至少一个目的地（终点）节点，这是运输的最终目标'
        });
    } else {
        hardConstraints.push({
            name: '目的地节点',
            status: 'pass'
        });
    }

    // 检查4：温控要求（硬性约束）
    const tempControlIssues = mapManager.nodes.filter(n => {
        return n.tempMin !== 0 || n.tempMax !== 4;
    });

    if (tempControlIssues.length > 0) {
        hardConstraintsPassed = false;
        results.push({
            type: 'error',
            title: '❌ 硬性约束：温控要求不达标',
            desc: `有${tempControlIssues.length}个节点的温控设置不是标准的0-4℃，叶菜冷链必须全程保持0-4℃才能确保鲜活度`
        });
    } else {
        hardConstraints.push({
            name: '温控要求（0-4℃）',
            status: 'pass'
        });
    }

    // 检查5：断链时间（硬性约束：≤20分钟）
    const transferNodes = mapManager.nodes.filter(n => n.type === 'transfer');
    let transferTimeViolation = false;

    if (transferNodes.length > 0) {
        transferNodes.forEach(node => {
            const transferTime = node.transferTime || 0;
            if (transferTime > 20) {
                transferTimeViolation = true;
                hardConstraintsPassed = false;
                results.push({
                    type: 'error',
                    title: `❌ 硬性约束：中转站"${node.name}"断链时间超标`,
                    desc: `当前换装时间为${transferTime}分钟，超过20分钟上限。冷链中断超过20分钟将导致叶菜品质严重下降，不符合鲜活度要求`
                });
            }
        });

        if (!transferTimeViolation) {
            hardConstraints.push({
                name: '断链时间（≤20分钟）',
                status: 'pass'
            });
        }
    } else {
        hardConstraints.push({
            name: '断链时间（无中转，无风险）',
            status: 'pass'
        });
    }

    // 获取汇总数据用于后续检查
    const summary = mapManager.calculateSummary();

    // 检查6：损耗率（硬性约束：≤5%）
    if (summary.totalLossRate > AppData.TASK_INFO.maxLossRate) {
        hardConstraintsPassed = false;
        results.push({
            type: 'error',
            title: `❌ 硬性约束：损耗率严重超标`,
            desc: `总损耗率${summary.totalLossRate.toFixed(2)}%，超过${AppData.TASK_INFO.maxLossRate}%上限。叶菜鲜活度要求损耗率必须控制在5%以内，当前方案不符合质量要求`
        });
    } else if (summary.totalLossRate > 0) {
        hardConstraints.push({
            name: `损耗率（≤5%）`,
            status: 'pass',
            value: `${summary.totalLossRate.toFixed(2)}%`
        });
    }

    // === 如果硬性约束未通过，直接判定为不合格 ===
    if (!hardConstraintsPassed) {
        results.unshift({
            type: 'error',
            title: '🚫 方案评定：不合格（未通过硬性约束）',
            desc: '该方案未满足冷链运输的基本要求，无法保证叶菜的鲜活度和安全性，不可实施。请根据上述错误提示调整方案后重新校验。'
        });
        showValidateResult(results);
        return;
    }

    // === 硬性约束全部通过，显示通过信息 ===
    results.push({
        type: 'success',
        title: '✅ 硬性约束：全部通过',
        desc: `所有关键指标达标：${hardConstraints.map(c => c.name + (c.value ? `(${c.value})` : '')).join('、')}。方案符合冷链运输基本要求。`
    });

    // ========== 第二步：综合评分和等级评定 ==========

    // 综合评分
    if (summary.weightedScore > 0) {
        let scoreType = 'success';
        let scoreTitle = '综合评分：优秀⭐';
        let scoreLevel = '优秀';
        let recommendation = '';

        if (summary.weightedScore >= 85) {
            scoreType = 'success';
            scoreTitle = '🏆 综合评定：优秀（强烈推荐）';
            scoreLevel = '优秀';
            recommendation = `该方案性价比极高，在确保鲜活度的前提下实现了成本的有效控制，各项指标均衡优秀。强烈推荐实施此方案！`;
        } else if (summary.weightedScore >= 70) {
            scoreType = 'success';
            scoreTitle = '👍 综合评定：良好（可以接受）';
            scoreLevel = '良好';
            recommendation = `该方案整体表现良好，能够满足运输要求。建议根据实际情况考虑是否有进一步优化空间，如调整运输方式或优化中转流程。`;
        } else if (summary.weightedScore >= 60) {
            scoreType = 'warning';
            scoreTitle = '⚠️ 综合评定：合格（需要优化）';
            scoreLevel = '合格';
            recommendation = `该方案虽然通过了硬性约束，但综合表现一般。建议优化运输方式选择或调整路线设计，以提升性价比。`;
        } else {
            scoreType = 'warning';
            scoreTitle = '⚠️ 综合评定：不够理想';
            scoreLevel = '待改进';
            recommendation = `该方案虽然满足基本要求，但综合得分较低，建议重新设计运输方案，选择更合适的运输方式。`;
        }

        results.push({
            type: scoreType,
            title: scoreTitle,
            desc: `加权综合评分：${summary.weightedScore}分（等级：${scoreLevel}）\n\n【评分构成】时效性评分×25% + 经济性评分×50% + 安全性评分×25%\n\n【决策建议】${recommendation}`
        });
    }

    // ========== 第三步：各维度详细评估 ==========

    // 时效性评估
    if (summary.totalTime === 0) {
        results.push({
            type: 'warning',
            title: '⏱️ 时效性：无法计算',
            desc: '请确保已添加节点并设置运输方式'
        });
    } else if (summary.totalTime <= 8) {
        results.push({
            type: 'success',
            title: '⏱️ 时效性：优秀（≤8小时）',
            desc: `全程总耗时${summary.totalTime.toFixed(1)}小时，时效性极佳，达到航空货运水平，能够最大程度保证叶菜新鲜度`
        });
    } else if (summary.totalTime <= 12) {
        results.push({
            type: 'success',
            title: '⏱️ 时效性：良好（8-12小时）',
            desc: `全程总耗时${summary.totalTime.toFixed(1)}小时，时效性良好，满足高端市场对新鲜度的要求`
        });
    } else if (summary.totalTime <= 18) {
        results.push({
            type: 'success',
            title: '⏱️ 时效性：合格（12-18小时）',
            desc: `全程总耗时${summary.totalTime.toFixed(1)}小时，时效性合格，达到高铁快运水平`
        });
    } else if (summary.totalTime <= 24) {
        results.push({
            type: 'success',
            title: '⏱️ 时效性：及格（18-24小时）',
            desc: `全程总耗时${summary.totalTime.toFixed(1)}小时，时效性及格，在可接受范围内`
        });
    } else {
        results.push({
            type: 'warning',
            title: '⏱️ 时效性：较差（>24小时）',
            desc: `全程总耗时${summary.totalTime.toFixed(1)}小时，时效较长，建议优化运输方式以缩短时间，提升叶菜新鲜度`
        });
    }

    // 经济性评估
    if (summary.totalCostWithDamage > 0) {
        if (summary.totalCostWithDamage <= 15000) {
            results.push({
                type: 'success',
                title: '💰 经济性：优秀（≤15000元）',
                desc: `总成本${summary.totalCostWithDamage.toFixed(0)}元（运输${summary.totalCost.toFixed(0)}元+损耗${summary.damageCost.toFixed(0)}元），成本控制优秀，性价比极高`
            });
        } else if (summary.totalCostWithDamage <= 20000) {
            results.push({
                type: 'success',
                title: '💰 经济性：良好（15000-20000元）',
                desc: `总成本${summary.totalCostWithDamage.toFixed(0)}元（运输${summary.totalCost.toFixed(0)}元+损耗${summary.damageCost.toFixed(0)}元），成本控制良好`
            });
        } else if (summary.totalCostWithDamage <= 30000) {
            results.push({
                type: 'success',
                title: '💰 经济性：合格（20000-30000元）',
                desc: `总成本${summary.totalCostWithDamage.toFixed(0)}元（运输${summary.totalCost.toFixed(0)}元+损耗${summary.damageCost.toFixed(0)}元），成本在可接受范围内`
            });
        } else if (summary.totalCostWithDamage <= 40000) {
            results.push({
                type: 'warning',
                title: '💰 经济性：及格（30000-40000元）',
                desc: `总成本${summary.totalCostWithDamage.toFixed(0)}元（运输${summary.totalCost.toFixed(0)}元+损耗${summary.damageCost.toFixed(0)}元），成本较高，建议评估是否有优化空间`
            });
        } else {
            results.push({
                type: 'warning',
                title: '💰 经济性：较差（>40000元）',
                desc: `总成本${summary.totalCostWithDamage.toFixed(0)}元（运输${summary.totalCost.toFixed(0)}元+损耗${summary.damageCost.toFixed(0)}元），成本过高，建议考虑更经济的运输方式`
            });
        }
    }

    // 安全性评估（损耗率）
    if (summary.totalLossRate > 0 && summary.totalLossRate <= 5) {
        if (summary.totalLossRate <= 2) {
            results.push({
                type: 'success',
                title: '🛡️ 安全性：优秀（≤2%损耗率）',
                desc: `总损耗率${summary.totalLossRate.toFixed(2)}%，货损控制优秀，达到航空货运水平，叶菜鲜活度保障极佳`
            });
        } else if (summary.totalLossRate <= 3) {
            results.push({
                type: 'success',
                title: '🛡️ 安全性：良好（2-3%损耗率）',
                desc: `总损耗率${summary.totalLossRate.toFixed(2)}%，货损控制良好，叶菜品质有保障`
            });
        } else if (summary.totalLossRate <= 4) {
            results.push({
                type: 'success',
                title: '🛡️ 安全性：合格（3-4%损耗率）',
                desc: `总损耗率${summary.totalLossRate.toFixed(2)}%，货损控制合格，达到高铁快运水平`
            });
        } else {
            results.push({
                type: 'warning',
                title: '🛡️ 安全性：及格（4-5%损耗率）',
                desc: `总损耗率${summary.totalLossRate.toFixed(2)}%，虽然达标但接近上限，建议优化以降低货损风险`
            });
        }
    }

    // ========== 第四步：路线完整性和合理性检查 ==========
    const routeValidation = validateRouteCompleteness(mapManager.nodes);
    if (routeValidation.hasIssues) {
        routeValidation.issues.forEach(issue => {
            results.push({
                type: 'warning',
                title: issue.title,
                desc: issue.desc
            });
        });
    } else if (mapManager.nodes.length > 1) {
        results.push({
            type: 'success',
            title: '🛣️ 路线设计：合理规范',
            desc: '运输方式衔接合理，节点设置完整，符合多式联运要求'
        });
    }

    // 运输距离信息
    if (summary.totalDistance > 0) {
        results.push({
            type: 'success',
            title: '📏 运输距离：已规划',
            desc: `运输总里程${summary.totalDistance}公里，路线规划完整`
        });
    }

    // 显示校验结果
    showValidateResult(results);
}

/**
 * 校验运输路线的完整性和合理性
 * @param {Array} nodes - 节点数组
 * @returns {Object} - { hasIssues: boolean, issues: Array }
 */
function validateRouteCompleteness(nodes) {
    const issues = [];

    // 定义运输方式相关的关键词
    const transportKeywords = {
        rail: ['动车站', '火车站', '高铁站', '铁路站', '南站', '北站', '东站', '西站', '中心站', '总站'],
        air: ['机场', '航空港', '空港'],
        sea: ['港口', '码头', '海港']
    };

    // 检查每相邻两个节点
    for (let i = 0; i < nodes.length - 1; i++) {
        const currentNode = nodes[i];
        const nextNode = nodes[i + 1];

        // 检查当前节点名称中是否包含运输设施关键词
        let currentFacilityType = null;
        for (const [transport, keywords] of Object.entries(transportKeywords)) {
            if (keywords.some(keyword => currentNode.name.includes(keyword))) {
                currentFacilityType = transport;
                break;
            }
        }

        // 检查下一个节点名称中是否包含运输设施关键词
        let nextFacilityType = null;
        for (const [transport, keywords] of Object.entries(transportKeywords)) {
            if (keywords.some(keyword => nextNode.name.includes(keyword))) {
                nextFacilityType = transport;
                break;
            }
        }

        // 如果当前节点是运输设施（如动车站），检查运输方式是否匹配
        if (currentFacilityType) {
            const nextTransport = nextNode.transport;

            // 如果运输方式匹配，但下一个节点不是相应的设施或目的地
            if (currentFacilityType === nextTransport) {
                // 检查下一个节点是否是相应设施或目的地
                if (!nextFacilityType && nextNode.type !== 'destination') {
                    // 下一个节点既不是相应设施，也不是目的地
                    const facilityNames = {
                        'rail': '铁路站点',
                        'air': '机场',
                        'sea': '港口'
                    };
                    issues.push({
                        title: `路线${i + 1}→${i + 2}：缺少${facilityNames[currentFacilityType]}`,
                        desc: `从"${currentNode.name}"（${facilityNames[currentFacilityType]}）到"${nextNode.name}"，建议在中间添加目的地的${facilityNames[currentFacilityType]}作为中转站`
                    });
                }
            }

            // 如果当前是铁路/航空设施，但使用的是公路运输
            if (nextTransport === 'road' && currentFacilityType !== 'road') {
                const facilityNames = {
                    'rail': '动车站/火车站',
                    'air': '机场',
                    'sea': '港口'
                };
                // 这种情况是合理的（从设施到目的地的最后一段用公路）
                // 但如果下一个节点不是目的地，可能有问题
                if (nextNode.type !== 'destination' && !nextFacilityType) {
                    issues.push({
                        title: `路线${i + 1}→${i + 2}：运输方式切换提醒`,
                        desc: `从"${currentNode.name}"（${facilityNames[currentFacilityType]}）切换为公路运输到"${nextNode.name}"，请确认是否需要使用${facilityNames[currentFacilityType]}对应的运输方式`
                    });
                }
            }
        }

        // 检查运输方式切换的合理性
        if (i > 0) {
            const prevNode = nodes[i - 1];
            const prevTransport = currentNode.transport;
            const currentTransport = nextNode.transport;

            // 如果运输方式发生改变
            if (prevTransport !== currentTransport) {
                // 检查当前节点是否是合适的中转站
                if (currentNode.type !== 'transfer' && currentNode.type !== 'destination') {
                    issues.push({
                        title: `路线${i}→${i + 1}→${i + 2}：运输方式切换不规范`,
                        desc: `在"${currentNode.name}"处运输方式从${getTransportName(prevTransport)}切换为${getTransportName(currentTransport)}，建议将该节点设置为"中转站"类型`
                    });
                }
            }
        }
    }

    return {
        hasIssues: issues.length > 0,
        issues: issues
    };
}

/**
 * 获取运输方式的中文名称
 * @param {string} transport - 运输方式代码
 * @returns {string} - 中文名称
 */
function getTransportName(transport) {
    const names = {
        road: '公路运输',
        rail: '铁路运输',
        air: '航空运输'
    };
    return names[transport] || transport;
}

function showValidateResult(results) {
    const modal = document.getElementById('validateModal');
    const resultDiv = document.getElementById('validateResult');

    let html = '';

    // 统计
    const successCount = results.filter(r => r.type === 'success').length;
    const warningCount = results.filter(r => r.type === 'warning').length;
    const errorCount = results.filter(r => r.type === 'error').length;

    html += `<div style="margin-bottom:15px;padding:10px;background:#f5f5f5;border-radius:4px;">
        <strong>校验结果：</strong>
        <span style="color:#43A047;">✓ 通过 ${successCount}</span> |
        <span style="color:#FB8C00;">⚠ 警告 ${warningCount}</span> |
        <span style="color:#E53935;">✗ 错误 ${errorCount}</span>
    </div>`;

    results.forEach(result => {
        const icons = {
            success: '✓',
            warning: '⚠',
            error: '✗'
        };

        html += `<div class="validate-item ${result.type}">
            <span class="validate-icon">${icons[result.type]}</span>
            <div class="validate-content">
                <div class="validate-title">${result.title}</div>
                <div class="validate-desc">${result.desc}</div>
            </div>
        </div>`;
    });

    if (errorCount === 0 && warningCount === 0) {
        html += `<div style="margin-top:15px;padding:15px;background:#e8f5e9;border-radius:4px;text-align:center;">
            <strong style="color:#43A047;">✓ 恭喜！方案设计完整规范，所有检查项均已通过。</strong>
        </div>`;
    } else if (errorCount === 0) {
        html += `<div style="margin-top:15px;padding:15px;background:#fff3e0;border-radius:4px;text-align:center;">
            <strong style="color:#FB8C00;">⚠ 方案基本完整，建议处理上述警告项以优化运输方案。</strong>
        </div>`;
    } else {
        html += `<div style="margin-top:15px;padding:15px;background:#ffebee;border-radius:4px;text-align:center;">
            <strong style="color:#E53935;">✗ 方案存在错误，请根据提示修正后重新校验。</strong>
        </div>`;
    }

    resultDiv.innerHTML = html;
    modal.classList.add('show');
}

function closeValidateModal() {
    document.getElementById('validateModal').classList.remove('show');
}

// ========== 保存功能 ==========

function saveDraft() {
    const planData = mapManager.getPlanData();

    try {
        localStorage.setItem('coldChainPlanDraft', JSON.stringify(planData));
        mapManager.setStatus('草稿已保存');
        alert('草稿已保存到本地');
    } catch (error) {
        console.error('保存失败:', error);
        alert('保存失败，请重试');
    }
}

function loadDraft() {
    try {
        const saved = localStorage.getItem('coldChainPlanDraft');
        if (saved) {
            const planData = JSON.parse(saved);
            // 这里可以实现加载保存的草稿
            console.log('草稿数据:', planData);
        }
    } catch (error) {
        console.error('加载失败:', error);
    }
}

// 点击弹窗外部关闭
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('show');
    }
});

// ESC键关闭弹窗
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.show').forEach(modal => {
            modal.classList.remove('show');
        });
    }
});

// ========== 汇总信息更新 ==========

// 更新全程运输汇总
function updateSummary() {
    if (!mapManager) return;

    const summary = mapManager.calculateSummary();

    // 更新距离
    document.getElementById('totalDistance').textContent = `${summary.totalDistance.toFixed(1)} 公里`;

    // 更新运输时间
    const transportHours = Math.floor(summary.totalTransportTime);
    const transportMinutes = Math.round((summary.totalTransportTime - transportHours) * 60);
    let transportTimeText = '';
    if (transportHours > 0) {
        transportTimeText += `${transportHours} 小时`;
    }
    if (transportMinutes > 0) {
        if (transportTimeText) transportTimeText += ' ';
        transportTimeText += `${transportMinutes} 分钟`;
    }
    if (!transportTimeText) transportTimeText = '0 小时';
    document.getElementById('totalTransportTime').textContent = transportTimeText;

    // 更新换装时间
    document.getElementById('totalTransferTime').textContent = `${summary.totalTransferTime} 分钟`;

    // 更新总耗时
    const totalHours = Math.floor(summary.totalTime);
    const totalMinutes = Math.round((summary.totalTime - totalHours) * 60);
    let totalTimeText = '';
    if (totalHours > 0) {
        totalTimeText += `${totalHours} 小时`;
    }
    if (totalMinutes > 0) {
        if (totalTimeText) totalTimeText += ' ';
        totalTimeText += `${totalMinutes} 分钟`;
    }
    if (!totalTimeText) totalTimeText = '0 小时';
    document.getElementById('totalTime').textContent = totalTimeText;

    // 更新总运输成本
    const totalCostEl = document.getElementById('totalCost');
    if (totalCostEl) {
        if (summary.totalCost > 0) {
            totalCostEl.textContent = `${summary.totalCost.toFixed(0)} 元`;
        } else {
            totalCostEl.textContent = '待计算';
        }
    }

    // 更新总损耗率
    const totalLossRateEl = document.getElementById('totalLossRate');
    if (totalLossRateEl) {
        if (summary.totalLossRate > 0) {
            totalLossRateEl.textContent = `${summary.totalLossRate.toFixed(2)}%`;
            // 根据损耗率设置颜色
            if (summary.totalLossRate <= AppData.TASK_INFO.maxLossRate) {
                totalLossRateEl.className = 'summary-value status-success';
            } else {
                totalLossRateEl.className = 'summary-value status-error';
            }
        } else {
            totalLossRateEl.textContent = '待计算';
            totalLossRateEl.className = 'summary-value status-pending';
        }
    }

    // 更新总成本（含损耗）
    const totalCostWithDamageEl = document.getElementById('totalCostWithDamage');
    if (totalCostWithDamageEl) {
        if (summary.totalCostWithDamage > 0) {
            totalCostWithDamageEl.textContent = `${summary.totalCostWithDamage.toFixed(0)} 元`;
        } else {
            totalCostWithDamageEl.textContent = '待计算';
        }
    }

    // 更新综合评分
    const weightedScoreEl = document.getElementById('weightedScore');
    if (weightedScoreEl) {
        if (summary.weightedScore > 0) {
            weightedScoreEl.textContent = `${summary.weightedScore} 分`;
            // 根据评分设置颜色
            if (summary.weightedScore >= 80) {
                weightedScoreEl.className = 'summary-value status-success';
            } else if (summary.weightedScore >= 60) {
                weightedScoreEl.className = 'summary-value status-warning';
            } else {
                weightedScoreEl.className = 'summary-value status-error';
            }
        } else {
            weightedScoreEl.textContent = '待计算';
            weightedScoreEl.className = 'summary-value status-pending';
        }
    }

    // 更新时效评估
    const timeStatusEl = document.getElementById('timeStatus');
    if (summary.totalTime === 0) {
        timeStatusEl.textContent = '待计算';
        timeStatusEl.className = 'summary-value status-pending';
    } else if (summary.totalTime <= 15) {
        timeStatusEl.textContent = '优秀';
        timeStatusEl.className = 'summary-value status-success';
    } else if (summary.totalTime <= 24) {
        timeStatusEl.textContent = '良好';
        timeStatusEl.className = 'summary-value status-warning';
    } else {
        timeStatusEl.textContent = '需优化';
        timeStatusEl.className = 'summary-value status-error';
    }

    // 更新断链达标
    const transferStatusEl = document.getElementById('transferStatus');
    if (summary.totalTransferTime === 0 && mapManager.nodes.length === 0) {
        transferStatusEl.textContent = '待计算';
        transferStatusEl.className = 'summary-value status-pending';
    } else {
        const transferNodes = mapManager.nodes.filter(n => n.type === 'transfer');
        const allCompliant = transferNodes.every(n => (n.transferTime || 0) <= 20);

        if (transferNodes.length === 0) {
            transferStatusEl.textContent = '无中转（达标）';
            transferStatusEl.className = 'summary-value status-success';
        } else if (allCompliant) {
            transferStatusEl.textContent = '达标';
            transferStatusEl.className = 'summary-value status-success';
        } else {
            transferStatusEl.textContent = '超标';
            transferStatusEl.className = 'summary-value status-error';
        }
    }
}

// 更新运输路线详情
function updateRouteDetails() {
    const routeDetailsDiv = document.getElementById('routeDetails');

    if (!mapManager || mapManager.nodes.length === 0) {
        routeDetailsDiv.innerHTML = '<p style="color: #999; text-align: center; padding: 20px; font-size: 12px;">暂无路线信息<br>请在左侧添加节点</p>';
        return;
    }

    const typeNames = {
        origin: '产地',
        transfer: '中转站',
        destination: '目的地'
    };

    const colors = {
        origin: '#43A047',
        transfer: '#1E88E5',
        destination: '#E53935'
    };

    let html = '';

    mapManager.nodes.forEach((node, index) => {
        // 节点卡片
        html += `
            <div class="route-node-item">
                <div class="route-node-item-header">
                    <span class="route-node-item-number">${index + 1}</span>
                    <span class="route-node-item-name" title="${node.name}">${node.name}</span>
                </div>
                <span class="route-node-item-type" style="background: ${colors[node.type]};">${typeNames[node.type]}</span>
                <div class="route-node-item-info">
                    <div class="route-node-item-info-row">
                        <span class="route-node-item-label">📍</span>
                        <span class="route-node-item-value">${node.address || '手动坐标'}</span>
                    </div>
                    <div class="route-node-item-info-row">
                        <span class="route-node-item-label">🚛</span>
                        <span class="route-node-item-value">${mapManager.getTransportName(node.transport)}</span>
                    </div>
                    <div class="route-node-item-info-row">
                        <span class="route-node-item-label">🌡️</span>
                        <span class="route-node-item-value">${node.tempMin}℃～${node.tempMax}℃</span>
                    </div>
                    ${node.type === 'transfer' ? `
                        <div class="route-node-item-info-row">
                            <span class="route-node-item-label">⏱️</span>
                            <span class="route-node-item-value" style="color: ${(node.transferTime || 0) > 20 ? '#E53935' : '#43A047'}; font-weight: bold;">
                                换装${node.transferTime || 0}分钟
                            </span>
                        </div>
                    ` : ''}
                </div>
                <div class="route-node-item-actions">
                    <button class="route-node-action-btn" onclick="moveNodeUp(${index})" title="上移" ${index === 0 ? 'disabled' : ''}>⬆️</button>
                    <button class="route-node-action-btn" onclick="moveNodeDown(${index})" title="下移" ${index === mapManager.nodes.length - 1 ? 'disabled' : ''}>⬇️</button>
                    <button class="route-node-action-btn" onclick="editNode('${node.id}')" title="编辑">✏️</button>
                    <button class="route-node-action-btn danger" onclick="deleteNodeFromList('${node.id}')" title="删除">🗑️</button>
                </div>
            </div>
        `;

        // 如果不是最后一个节点，添加箭头指示
        if (index < mapManager.nodes.length - 1) {
            html += `<div class="route-arrow-indicator">↓</div>`;
        }
    });

    routeDetailsDiv.innerHTML = html;
}

// ========== Toast提示功能 ==========

/**
 * 显示成功提示Toast
 * @param {string} message - 提示消息
 * @param {number} duration - 显示时长（毫秒），默认3000ms
 */
function showSuccessToast(message, duration = 3000) {
    // 移除已存在的toast
    const existingToast = document.getElementById('successToast');
    if (existingToast) {
        existingToast.remove();
    }

    // 创建toast元素
    const toast = document.createElement('div');
    toast.id = 'successToast';
    toast.className = 'success-toast';
    toast.innerHTML = `
        <span class="toast-icon">✓</span>
        <span class="toast-message">${message}</span>
    `;

    document.body.appendChild(toast);

    // 淡入
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);

    // 自动淡出并移除
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, duration);
}

// ========== 区域快速定位 ==========

const MAP_REGIONS = {
    nationwide: { center: [27, 112], zoom: 7, name: '全国' },
    guangzhou: { center: [23.13, 113.26], zoom: 8, name: '广州' },
    beijing: { center: [39.9, 116.4], zoom: 8, name: '北京' },
    shanghai: { center: [31.23, 121.47], zoom: 8, name: '上海' },
    shenzhen: { center: [22.54, 114.06], zoom: 8, name: '深圳' },
    hangzhou: { center: [30.25, 120.16], zoom: 8, name: '杭州' },
    chengdu: { center: [30.66, 104.06], zoom: 8, name: '成都' },
    wuhan: { center: [30.59, 114.30], zoom: 8, name: '武汉' },
    xian: { center: [34.27, 108.94], zoom: 8, name: '西安' },
    chongqing: { center: [29.56, 106.55], zoom: 8, name: '重庆' },
    zhangzhou: { center: [24.51, 117.65], zoom: 8, name: '漳州' }
};

function initQuickLocateSelect() {
    const select = document.getElementById('quickLocateSelect');
    if (!select) return;

    select.innerHTML = '';

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = '选择城市/区域…';
    select.appendChild(placeholder);

    const orderedKeys = [
        'nationwide',
        'guangzhou',
        'beijing',
        'shanghai',
        'shenzhen',
        'hangzhou',
        'chengdu',
        'wuhan',
        'xian',
        'chongqing',
        'zhangzhou'
    ];

    orderedKeys.forEach((key) => {
        const region = MAP_REGIONS[key];
        if (!region) return;
        const option = document.createElement('option');
        option.value = key;
        option.textContent = region.name;
        select.appendChild(option);
    });

    select.value = 'guangzhou';
}

function switchToRegion(regionKey) {
    const region = MAP_REGIONS[regionKey];
    if (region && mapManager && mapManager.map) {
        mapManager.map.setView(region.center, region.zoom);
        mapManager.setStatus(`已定位到${region.name}地区`);

        const select = document.getElementById('quickLocateSelect');
        if (select) select.value = regionKey;
    }
}

function quickLocateToSelected() {
    const select = document.getElementById('quickLocateSelect');
    if (!select) return;
    const key = select.value;
    if (!key) return;
    switchToRegion(key);
}
