/**
 * 冷链多式联运方案设计仿真系统 - 画布操作模块
 */

class CanvasManager {
    constructor() {
        this.svg = document.getElementById('mainCanvas');
        this.nodesLayer = document.getElementById('nodesLayer');
        this.linesLayer = document.getElementById('linesLayer');
        this.labelsLayer = document.getElementById('labelsLayer');

        this.nodes = [];
        this.lines = [];
        this.labels = [];

        this.selectedElement = null;
        this.selectedType = null;  // 'node', 'line', 'label'

        this.currentTool = null;  // 当前选中的工具
        this.currentTransport = null;  // 当前选中的运输方式
        this.isDrawingLine = false;
        this.lineStartNode = null;

        this.zoom = 1;
        this.nodeIdCounter = 1;
        this.lineIdCounter = 1;
        this.labelIdCounter = 1;

        this.history = [];
        this.historyIndex = -1;

        this.isDragging = false;  // 标记是否正在拖拽

        this.initEventListeners();
    }

    initEventListeners() {
        // SVG画布事件
        this.svg.addEventListener('click', this.handleCanvasClick.bind(this));

        // 拖拽相关
        const canvasWrapper = document.getElementById('canvasWrapper');
        canvasWrapper.addEventListener('dragover', this.handleDragOver.bind(this));
        canvasWrapper.addEventListener('drop', this.handleDrop.bind(this));

        // 工具选择
        document.querySelectorAll('.node-tool').forEach(tool => {
            tool.addEventListener('dragstart', this.handleToolDragStart.bind(this));
        });

        document.querySelectorAll('.line-tool').forEach(tool => {
            tool.addEventListener('click', this.handleLineToolClick.bind(this));
        });

        document.querySelectorAll('.label-tool').forEach(tool => {
            tool.addEventListener('click', this.handleLabelToolClick.bind(this));
        });

        // 键盘事件
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
    }

    // ========== 节点操作 ==========

    createNode(type, x, y, name = '') {
        const id = `node_${this.nodeIdCounter++}`;
        const defaultNames = {
            origin: '产地节点',
            transfer: '中转站',
            destination: '目的地'
        };

        const node = {
            id,
            type,
            name: name || defaultNames[type],
            location: '',
            x,
            y,
            facilities: [],
            transferTime: type === 'transfer' ? 15 : 0
        };

        this.nodes.push(node);
        this.renderNode(node);
        this.saveHistory();
        this.updateSummary();

        return node;
    }

    renderNode(node) {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', 'node');
        g.setAttribute('id', node.id);
        g.setAttribute('transform', `translate(${node.x}, ${node.y})`);
        g.setAttribute('data-type', node.type);

        // 节点形状
        let shape;
        const colors = {
            origin: '#43A047',
            transfer: '#1E88E5',
            destination: '#E53935'
        };

        if (node.type === 'transfer') {
            shape = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            shape.setAttribute('x', '-25');
            shape.setAttribute('y', '-25');
            shape.setAttribute('width', '50');
            shape.setAttribute('height', '50');
            shape.setAttribute('rx', '5');
        } else {
            shape = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            shape.setAttribute('r', '28');
        }

        shape.setAttribute('class', 'node-shape');
        shape.setAttribute('fill', colors[node.type]);
        shape.setAttribute('stroke', '#fff');
        shape.setAttribute('stroke-width', '2');

        // 节点名称
        const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        label.setAttribute('class', 'node-label');
        label.setAttribute('y', '45');
        label.setAttribute('fill', '#333');
        label.textContent = node.name;

        // 设施信息（如果有）
        if (node.facilities && node.facilities.length > 0) {
            const subLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            subLabel.setAttribute('class', 'node-sublabel');
            subLabel.setAttribute('y', '60');
            subLabel.textContent = `(${node.facilities.join('、')})`;
            g.appendChild(subLabel);
        }

        // 换装时间标签（仅中转站）
        if (node.type === 'transfer' && node.transferTime > 0) {
            const timeLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            timeLabel.setAttribute('class', 'transfer-time-label');
            timeLabel.setAttribute('y', '-35');
            timeLabel.setAttribute('text-anchor', 'middle');
            const isOverTime = node.transferTime > 20;
            timeLabel.setAttribute('fill', isOverTime ? '#E53935' : '#FB8C00');
            timeLabel.textContent = `换装:${node.transferTime}分钟`;
            g.appendChild(timeLabel);
        }

        g.appendChild(shape);
        g.appendChild(label);

        // 绑定事件 - 使用单一的 mousedown 事件处理拖拽和点击
        g.addEventListener('mousedown', (e) => this.onNodeMouseDown(e, node));

        this.nodesLayer.appendChild(g);
    }

    // 节点鼠标按下事件
    onNodeMouseDown(e, node) {
        e.preventDefault();
        e.stopPropagation();

        // 如果在连线模式，处理连线逻辑
        if (this.isDrawingLine) {
            this.handleLineNodeClick(node);
            return;
        }

        const nodeEl = document.getElementById(node.id);
        const startX = e.clientX;
        const startY = e.clientY;
        const origX = node.x;
        const origY = node.y;
        let moved = false;

        const onMouseMove = (moveEvent) => {
            const dx = (moveEvent.clientX - startX) / this.zoom;
            const dy = (moveEvent.clientY - startY) / this.zoom;

            if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
                moved = true;
                this.isDragging = true;

                node.x = Math.max(30, Math.min(970, origX + dx));
                node.y = Math.max(30, Math.min(570, origY + dy));

                this.updateNodeRender(node);

                // 更新相关连线
                this.lines.filter(l => l.from === node.id || l.to === node.id).forEach(line => {
                    this.updateLineRender(line);
                });
            }
        };

        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);

            if (moved) {
                this.saveHistory();
                this.isDragging = false;
            } else {
                // 没有移动 = 点击，选中节点并显示属性
                this.selectNode(node);
            }
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    }

    // 选中节点
    selectNode(node) {
        this.clearSelection();

        this.selectedElement = node;
        this.selectedType = 'node';

        const el = document.getElementById(node.id);
        if (el) {
            el.classList.add('selected');
        }

        this.showNodeProperties(node);
        this.setStatus(`已选中节点"${node.name}"，在右侧面板编辑属性`);
    }

    // 处理连线模式下的节点点击
    handleLineNodeClick(node) {
        const nodeEl = document.getElementById(node.id);

        if (!this.lineStartNode) {
            this.lineStartNode = node.id;
            nodeEl.querySelector('.node-shape').setAttribute('stroke', '#FFD700');
            nodeEl.querySelector('.node-shape').setAttribute('stroke-width', '4');
            this.setStatus(`已选择起点"${node.name}"，请点击终点节点`);
        } else if (this.lineStartNode !== node.id) {
            // 创建连线
            this.createLine(this.lineStartNode, node.id, this.currentTransport);

            // 重置起点节点样式
            const startEl = document.getElementById(this.lineStartNode);
            if (startEl) {
                startEl.querySelector('.node-shape').setAttribute('stroke', '#fff');
                startEl.querySelector('.node-shape').setAttribute('stroke-width', '2');
            }

            this.lineStartNode = null;
            this.setStatus('连线创建成功，继续点击节点创建新连线，或点击其他工具退出');
        }
    }

    updateNodeRender(node) {
        const g = document.getElementById(node.id);
        if (!g) return;

        // 更新位置
        g.setAttribute('transform', `translate(${node.x}, ${node.y})`);

        // 更新名称
        const label = g.querySelector('.node-label');
        if (label) {
            label.textContent = node.name;
        }

        // 更新设施信息
        let subLabel = g.querySelector('.node-sublabel');
        if (node.facilities && node.facilities.length > 0) {
            if (!subLabel) {
                subLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                subLabel.setAttribute('class', 'node-sublabel');
                subLabel.setAttribute('y', '60');
                g.appendChild(subLabel);
            }
            subLabel.textContent = `(${node.facilities.join('、')})`;
        } else if (subLabel) {
            subLabel.remove();
        }

        // 更新换装时间
        let timeLabel = g.querySelector('.transfer-time-label');
        if (node.type === 'transfer' && node.transferTime > 0) {
            if (!timeLabel) {
                timeLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                timeLabel.setAttribute('class', 'transfer-time-label');
                timeLabel.setAttribute('y', '-35');
                timeLabel.setAttribute('text-anchor', 'middle');
                g.appendChild(timeLabel);
            }
            const isOverTime = node.transferTime > 20;
            timeLabel.setAttribute('fill', isOverTime ? '#E53935' : '#FB8C00');
            timeLabel.textContent = `换装:${node.transferTime}分钟`;
        } else if (timeLabel) {
            timeLabel.remove();
        }
    }

    // ========== 连线操作 ==========

    createLine(fromNodeId, toNodeId, transport) {
        const fromNode = this.nodes.find(n => n.id === fromNodeId);
        const toNode = this.nodes.find(n => n.id === toNodeId);

        if (!fromNode || !toNode) return null;

        const id = `line_${this.lineIdCounter++}`;

        const line = {
            id,
            from: fromNodeId,
            to: toNodeId,
            transport
        };

        this.lines.push(line);
        this.renderLine(line);
        this.saveHistory();

        return line;
    }

    renderLine(line) {
        const fromNode = this.nodes.find(n => n.id === line.from);
        const toNode = this.nodes.find(n => n.id === line.to);

        if (!fromNode || !toNode) return;

        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('id', line.id);
        g.setAttribute('class', 'line-group');

        // 创建路径
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const d = `M ${fromNode.x} ${fromNode.y} L ${toNode.x} ${toNode.y}`;
        path.setAttribute('d', d);
        path.setAttribute('class', `transport-line ${line.transport}`);
        path.setAttribute('marker-end', `url(#arrowhead-${line.transport})`);

        g.appendChild(path);

        // 添加运输方式标签
        const midX = (fromNode.x + toNode.x) / 2;
        const midY = (fromNode.y + toNode.y) / 2 - 10;
        const params = AppData.TRANSPORT_PARAMS[line.transport];

        const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        bg.setAttribute('class', 'line-label-bg');
        bg.setAttribute('x', midX - 30);
        bg.setAttribute('y', midY - 10);
        bg.setAttribute('width', '60');
        bg.setAttribute('height', '20');
        bg.setAttribute('rx', '3');

        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('class', 'line-label');
        text.setAttribute('x', midX);
        text.setAttribute('y', midY + 5);
        text.setAttribute('text-anchor', 'middle');
        text.textContent = params.nameShort;

        g.appendChild(bg);
        g.appendChild(text);

        // 绑定点击事件
        g.addEventListener('click', (e) => {
            e.stopPropagation();
            this.selectLine(line);
        });

        this.linesLayer.appendChild(g);
    }

    selectLine(line) {
        this.clearSelection();

        this.selectedElement = line;
        this.selectedType = 'line';

        const el = document.getElementById(line.id);
        if (el) {
            el.querySelector('path')?.classList.add('selected');
        }

        this.showLineProperties(line);
    }

    updateLineRender(line) {
        const g = document.getElementById(line.id);
        if (!g) return;

        const fromNode = this.nodes.find(n => n.id === line.from);
        const toNode = this.nodes.find(n => n.id === line.to);

        if (!fromNode || !toNode) return;

        // 更新路径
        const path = g.querySelector('path');
        if (path) {
            const d = `M ${fromNode.x} ${fromNode.y} L ${toNode.x} ${toNode.y}`;
            path.setAttribute('d', d);
        }

        // 更新标签位置
        const midX = (fromNode.x + toNode.x) / 2;
        const midY = (fromNode.y + toNode.y) / 2 - 10;

        const bg = g.querySelector('rect');
        if (bg) {
            bg.setAttribute('x', midX - 30);
            bg.setAttribute('y', midY - 10);
        }

        const text = g.querySelector('text');
        if (text) {
            text.setAttribute('x', midX);
            text.setAttribute('y', midY + 5);
        }
    }

    // ========== 标签操作 ==========

    createLabel(type, x, y, value = 0) {
        const id = `label_${this.labelIdCounter++}`;

        const label = {
            id,
            type,  // 'distance', 'time', 'temp'
            x,
            y,
            value: value,  // 数值（距离用km，时间用分钟存储）
            hours: 0,      // 时间标签专用：小时
            minutes: 0,    // 时间标签专用：分钟
            text: this.formatLabelText(type, value, 0, 0)
        };

        this.labels.push(label);
        this.renderLabel(label);
        this.saveHistory();
        this.updateSummary();

        return label;
    }

    formatLabelText(type, value, hours = 0, minutes = 0) {
        switch(type) {
            case 'distance':
                return value > 0 ? `${value} km` : '双击输入距离';
            case 'time':
                if (hours > 0 || minutes > 0) {
                    if (hours > 0 && minutes > 0) {
                        return `${hours}小时${minutes}分钟`;
                    } else if (hours > 0) {
                        return `${hours}小时`;
                    } else {
                        return `${minutes}分钟`;
                    }
                }
                return '双击输入时间';
            case 'temp':
                return '0-4℃';
            default:
                return '';
        }
    }

    renderLabel(label) {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('id', label.id);
        g.setAttribute('class', 'label-group');
        g.setAttribute('data-type', label.type);
        g.setAttribute('transform', `translate(${label.x}, ${label.y})`);

        // 根据类型设置不同样式
        const styles = {
            distance: { bg: '#e8f5e9', border: '#43A047', icon: '📏' },
            time: { bg: '#fff3e0', border: '#FB8C00', icon: '⏱' },
            temp: { bg: '#e3f2fd', border: '#1E88E5', icon: '🌡' }
        };
        const style = styles[label.type] || styles.temp;

        // 背景
        const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        bg.setAttribute('x', '-5');
        bg.setAttribute('y', '-18');
        bg.setAttribute('rx', '4');
        bg.setAttribute('fill', style.bg);
        bg.setAttribute('stroke', style.border);
        bg.setAttribute('stroke-width', '2');

        // 图标
        const icon = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        icon.setAttribute('x', '5');
        icon.setAttribute('y', '0');
        icon.setAttribute('font-size', '14');
        icon.textContent = style.icon;

        // 文本
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('class', 'label-text');
        text.setAttribute('x', '25');
        text.setAttribute('y', '0');
        text.setAttribute('fill', '#333');
        text.setAttribute('font-size', '13');
        text.textContent = label.text;

        // 计算背景宽度
        const textWidth = label.text.length * 10 + 40;
        bg.setAttribute('width', textWidth);
        bg.setAttribute('height', '26');

        g.appendChild(bg);
        g.appendChild(icon);
        g.appendChild(text);

        // 绑定事件
        g.addEventListener('mousedown', (e) => this.onLabelMouseDown(e, label));
        g.addEventListener('dblclick', (e) => this.onLabelDblClick(e, label));

        this.labelsLayer.appendChild(g);
    }

    onLabelMouseDown(e, label) {
        e.preventDefault();
        e.stopPropagation();

        const labelEl = document.getElementById(label.id);
        const startX = e.clientX;
        const startY = e.clientY;
        const origX = label.x;
        const origY = label.y;
        let moved = false;

        const onMouseMove = (moveEvent) => {
            const dx = (moveEvent.clientX - startX) / this.zoom;
            const dy = (moveEvent.clientY - startY) / this.zoom;

            if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
                moved = true;
                label.x = origX + dx;
                label.y = origY + dy;
                labelEl.setAttribute('transform', `translate(${label.x}, ${label.y})`);
            }
        };

        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);

            if (moved) {
                this.saveHistory();
            } else {
                this.selectLabel(label);
            }
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    }

    onLabelDblClick(e, label) {
        e.preventDefault();
        e.stopPropagation();

        if (label.type === 'temp') {
            const newText = prompt('请输入温度控制要求：', label.text);
            if (newText !== null) {
                label.text = newText;
                this.updateLabelRender(label);
                this.saveHistory();
            }
        } else if (label.type === 'distance') {
            const newValue = prompt('请输入距离（公里）：', label.value || '');
            if (newValue !== null) {
                label.value = parseFloat(newValue) || 0;
                label.text = this.formatLabelText(label.type, label.value);
                this.updateLabelRender(label);
                this.saveHistory();
                this.updateSummary();
            }
        } else if (label.type === 'time') {
            // 时间标签：显示自定义输入弹窗
            this.showTimeInputDialog(label);
        }
    }

    // 显示时间输入弹窗
    showTimeInputDialog(label) {
        // 创建弹窗
        const overlay = document.createElement('div');
        overlay.className = 'time-input-overlay';
        overlay.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:10000;';

        const dialog = document.createElement('div');
        dialog.style.cssText = 'background:white;padding:20px;border-radius:8px;box-shadow:0 4px 20px rgba(0,0,0,0.3);min-width:280px;';

        dialog.innerHTML = `
            <h3 style="margin:0 0 15px 0;color:#1E88E5;font-size:16px;">设置运输时间</h3>
            <div style="display:flex;gap:15px;margin-bottom:15px;">
                <div style="flex:1;">
                    <label style="display:block;margin-bottom:5px;font-size:13px;color:#666;">小时</label>
                    <input type="number" id="timeHoursInput" min="0" max="99" value="${label.hours || 0}"
                           style="width:100%;padding:8px;border:1px solid #ddd;border-radius:4px;font-size:14px;box-sizing:border-box;">
                </div>
                <div style="flex:1;">
                    <label style="display:block;margin-bottom:5px;font-size:13px;color:#666;">分钟</label>
                    <input type="number" id="timeMinutesInput" min="0" max="59" value="${label.minutes || 0}"
                           style="width:100%;padding:8px;border:1px solid #ddd;border-radius:4px;font-size:14px;box-sizing:border-box;">
                </div>
            </div>
            <div style="display:flex;gap:10px;justify-content:flex-end;">
                <button id="timeCancelBtn" style="padding:8px 16px;border:1px solid #ddd;background:#fff;border-radius:4px;cursor:pointer;">取消</button>
                <button id="timeConfirmBtn" style="padding:8px 16px;border:none;background:#1E88E5;color:white;border-radius:4px;cursor:pointer;">确定</button>
            </div>
        `;

        overlay.appendChild(dialog);
        document.body.appendChild(overlay);

        // 聚焦到小时输入框
        const hoursInput = document.getElementById('timeHoursInput');
        const minutesInput = document.getElementById('timeMinutesInput');
        hoursInput.focus();
        hoursInput.select();

        // 确定按钮
        document.getElementById('timeConfirmBtn').onclick = () => {
            const hours = parseInt(hoursInput.value) || 0;
            const minutes = parseInt(minutesInput.value) || 0;

            label.hours = hours;
            label.minutes = minutes;
            label.value = hours * 60 + minutes;  // 总分钟数
            label.text = this.formatLabelText('time', label.value, hours, minutes);

            this.updateLabelRender(label);
            this.saveHistory();
            this.updateSummary();

            document.body.removeChild(overlay);
        };

        // 取消按钮
        document.getElementById('timeCancelBtn').onclick = () => {
            document.body.removeChild(overlay);
        };

        // 点击遮罩关闭
        overlay.onclick = (e) => {
            if (e.target === overlay) {
                document.body.removeChild(overlay);
            }
        };

        // 回车确认
        dialog.onkeydown = (e) => {
            if (e.key === 'Enter') {
                document.getElementById('timeConfirmBtn').click();
            } else if (e.key === 'Escape') {
                document.body.removeChild(overlay);
            }
        };
    }

    selectLabel(label) {
        this.clearSelection();

        this.selectedElement = label;
        this.selectedType = 'label';

        this.setStatus(`已选中${label.type === 'distance' ? '距离' : label.type === 'time' ? '时间' : '温度'}标签，双击可编辑`);
    }

    updateLabelRender(label) {
        const g = document.getElementById(label.id);
        if (!g) return;

        const text = g.querySelector('.label-text');
        if (text) {
            text.textContent = label.text;
        }

        const bg = g.querySelector('rect');
        if (bg) {
            const textWidth = label.text.length * 10 + 40;
            bg.setAttribute('width', textWidth);
        }
    }

    // ========== 事件处理 ==========

    handleToolDragStart(e) {
        const type = e.target.closest('.node-tool').dataset.type;
        e.dataTransfer.setData('nodeType', type);
        e.target.closest('.node-tool').classList.add('dragging');
    }

    handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
    }

    handleDrop(e) {
        e.preventDefault();
        const nodeType = e.dataTransfer.getData('nodeType');
        if (!nodeType) return;

        const rect = this.svg.getBoundingClientRect();
        const x = (e.clientX - rect.left) / this.zoom;
        const y = (e.clientY - rect.top) / this.zoom;

        this.createNode(nodeType, x, y);

        document.querySelectorAll('.dragging').forEach(el => el.classList.remove('dragging'));
        this.setStatus('已添加节点，点击节点可编辑属性');
    }

    handleLineToolClick(e) {
        const tool = e.target.closest('.line-tool');
        const transport = tool.dataset.transport;

        // 切换选中状态
        document.querySelectorAll('.line-tool').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.label-tool').forEach(t => t.classList.remove('active'));
        this.currentTool = null;

        if (this.currentTransport === transport) {
            this.currentTransport = null;
            this.isDrawingLine = false;
            this.lineStartNode = null;
            this.setStatus('已取消连线模式');
        } else {
            tool.classList.add('active');
            this.currentTransport = transport;
            this.isDrawingLine = true;
            this.lineStartNode = null;
            const params = AppData.TRANSPORT_PARAMS[transport];
            this.setStatus(`已选择${params.name}，请依次点击起点和终点节点`);
        }
    }

    handleLabelToolClick(e) {
        const tool = e.target.closest('.label-tool');
        const labelType = tool.dataset.label;

        document.querySelectorAll('.label-tool').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.line-tool').forEach(t => t.classList.remove('active'));
        tool.classList.add('active');

        // 退出连线模式
        this.isDrawingLine = false;
        this.currentTransport = null;
        this.lineStartNode = null;

        this.currentTool = 'label';
        this.currentLabelType = labelType;

        const labelNames = { distance: '距离', time: '时间', temp: '温度' };
        this.setStatus(`已选择${labelNames[labelType]}标签，请在画布上点击添加`);
    }

    handleCanvasClick(e) {
        // 检查是否点击了空白区域
        if (e.target === this.svg || (e.target.tagName === 'rect' && e.target.getAttribute('fill') === 'url(#grid)')) {
            if (this.currentTool === 'label') {
                const rect = this.svg.getBoundingClientRect();
                const x = (e.clientX - rect.left) / this.zoom;
                const y = (e.clientY - rect.top) / this.zoom;

                // 创建标签
                this.createLabel(this.currentLabelType, x, y, 0);

                document.querySelectorAll('.label-tool').forEach(t => t.classList.remove('active'));
                this.currentTool = null;

                const labelNames = { distance: '距离', time: '时间', temp: '温度' };
                this.setStatus(`已添加${labelNames[this.currentLabelType]}标签，双击可编辑数值`);
            } else {
                this.clearSelection();
            }
        }
    }

    handleKeyDown(e) {
        if (e.key === 'Delete' || e.key === 'Backspace') {
            if (this.selectedElement && !e.target.matches('input, textarea, select')) {
                e.preventDefault();
                this.deleteSelected();
            }
        }

        if (e.ctrlKey && e.key === 'z') {
            e.preventDefault();
            this.undo();
        }

        if (e.ctrlKey && e.key === 'y') {
            e.preventDefault();
            this.redo();
        }

        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            window.saveDraft();
        }

        // ESC 退出当前模式
        if (e.key === 'Escape') {
            this.isDrawingLine = false;
            this.currentTransport = null;
            this.currentTool = null;
            this.lineStartNode = null;
            document.querySelectorAll('.line-tool, .label-tool').forEach(t => t.classList.remove('active'));
            this.setStatus('已退出当前模式');
        }
    }

    // ========== 选择操作 ==========

    clearSelection() {
        document.querySelectorAll('.node.selected').forEach(n => n.classList.remove('selected'));
        document.querySelectorAll('.transport-line.selected').forEach(l => l.classList.remove('selected'));

        this.selectedElement = null;
        this.selectedType = null;

        // 隐藏属性面板
        document.getElementById('nodePropertiesPanel').style.display = 'none';
        document.getElementById('linePropertiesPanel').style.display = 'none';
        document.getElementById('transferTimePanel').style.display = 'none';
    }

    deleteSelected() {
        if (!this.selectedElement) return;

        if (this.selectedType === 'node') {
            const nodeId = this.selectedElement.id;
            // 删除相关连线
            this.lines = this.lines.filter(l => {
                if (l.from === nodeId || l.to === nodeId) {
                    document.getElementById(l.id)?.remove();
                    return false;
                }
                return true;
            });
            // 删除节点
            this.nodes = this.nodes.filter(n => n.id !== nodeId);
            document.getElementById(nodeId)?.remove();
        } else if (this.selectedType === 'line') {
            const lineId = this.selectedElement.id;
            this.lines = this.lines.filter(l => l.id !== lineId);
            document.getElementById(lineId)?.remove();
        } else if (this.selectedType === 'label') {
            const labelId = this.selectedElement.id;
            this.labels = this.labels.filter(l => l.id !== labelId);
            document.getElementById(labelId)?.remove();
        }

        this.clearSelection();
        this.saveHistory();
        this.updateSummary();
        this.setStatus('已删除选中元素');
    }

    // ========== 属性面板 ==========

    showNodeProperties(node) {
        const panel = document.getElementById('nodePropertiesPanel');
        panel.style.display = 'block';
        panel.setAttribute('data-node-id', node.id);

        document.getElementById('nodeName').value = node.name;
        document.getElementById('nodeType').value = node.type;
        document.getElementById('nodeLocation').value = node.location || '';
        document.getElementById('nodeTransportMode').value = node.transportMode || '';
        document.getElementById('nodeTempMin').value = node.tempMin || 0;
        document.getElementById('nodeTempMax').value = node.tempMax || 4;
        document.getElementById('hasColdStorage').checked = node.facilities?.includes('冷库');
        document.getElementById('hasPreCooling').checked = node.facilities?.includes('预冷库');

        // 如果是中转站，显示换装时间面板
        if (node.type === 'transfer') {
            const transferPanel = document.getElementById('transferTimePanel');
            transferPanel.style.display = 'block';
            transferPanel.setAttribute('data-node-id', node.id);
            document.getElementById('transferNodeName').value = node.name;
            document.getElementById('transferTime').value = node.transferTime || 15;

            const warning = document.getElementById('transferWarning');
            warning.style.display = node.transferTime > 20 ? 'flex' : 'none';
        } else {
            document.getElementById('transferTimePanel').style.display = 'none';
        }

        document.getElementById('linePropertiesPanel').style.display = 'none';
    }

    showLineProperties(line) {
        const panel = document.getElementById('linePropertiesPanel');
        panel.style.display = 'block';
        panel.setAttribute('data-line-id', line.id);

        const fromNode = this.nodes.find(n => n.id === line.from);
        const toNode = this.nodes.find(n => n.id === line.to);
        const params = AppData.TRANSPORT_PARAMS[line.transport];

        document.getElementById('lineFrom').value = fromNode?.name || '';
        document.getElementById('lineTo').value = toNode?.name || '';
        document.getElementById('lineTransport').value = params?.name || line.transport;

        document.getElementById('nodePropertiesPanel').style.display = 'none';
        document.getElementById('transferTimePanel').style.display = 'none';
    }

    // ========== 历史记录 ==========

    saveHistory() {
        const state = {
            nodes: JSON.parse(JSON.stringify(this.nodes)),
            lines: JSON.parse(JSON.stringify(this.lines)),
            labels: JSON.parse(JSON.stringify(this.labels))
        };

        this.history = this.history.slice(0, this.historyIndex + 1);
        this.history.push(state);
        this.historyIndex = this.history.length - 1;

        if (this.history.length > 50) {
            this.history.shift();
            this.historyIndex--;
        }
    }

    undo() {
        if (this.historyIndex <= 0) return;
        this.historyIndex--;
        this.loadState(this.history[this.historyIndex]);
        this.setStatus('已撤销');
    }

    redo() {
        if (this.historyIndex >= this.history.length - 1) return;
        this.historyIndex++;
        this.loadState(this.history[this.historyIndex]);
        this.setStatus('已重做');
    }

    loadState(state) {
        this.nodesLayer.innerHTML = '';
        this.linesLayer.innerHTML = '';
        this.labelsLayer.innerHTML = '';

        this.nodes = JSON.parse(JSON.stringify(state.nodes));
        this.lines = JSON.parse(JSON.stringify(state.lines));
        this.labels = JSON.parse(JSON.stringify(state.labels));

        this.lines.forEach(line => this.renderLine(line));
        this.nodes.forEach(node => this.renderNode(node));
        this.labels.forEach(label => this.renderLabel(label));

        this.clearSelection();
        this.updateSummary();
    }

    // ========== 辅助方法 ==========

    setStatus(text) {
        document.getElementById('statusText').textContent = text;
    }

    updateSummary() {
        // 从距离标签统计总距离（单位：公里）
        const totalDistance = this.labels
            .filter(l => l.type === 'distance')
            .reduce((sum, l) => sum + (l.value || 0), 0);
        document.getElementById('totalDistance').textContent = `${totalDistance} 公里`;

        // 从时间标签统计运输时间（value存储的是总分钟数）
        const totalTransportMinutes = this.labels
            .filter(l => l.type === 'time')
            .reduce((sum, l) => sum + (l.value || 0), 0);

        // 显示运输时间合计（转换为小时和分钟）
        const transportHours = Math.floor(totalTransportMinutes / 60);
        const transportMins = totalTransportMinutes % 60;
        if (transportHours > 0 && transportMins > 0) {
            document.getElementById('totalTransportTime').textContent = `${transportHours}小时${transportMins}分钟`;
        } else if (transportHours > 0) {
            document.getElementById('totalTransportTime').textContent = `${transportHours}小时`;
        } else if (transportMins > 0) {
            document.getElementById('totalTransportTime').textContent = `${transportMins}分钟`;
        } else {
            document.getElementById('totalTransportTime').textContent = '0';
        }

        // 计算换装时间合计（单位：分钟）
        const transferNodes = this.nodes.filter(n => n.type === 'transfer');
        const totalTransferTime = transferNodes.reduce((sum, node) => sum + (node.transferTime || 0), 0);
        document.getElementById('totalTransferTime').textContent = `${totalTransferTime} 分钟`;

        // 计算全程总耗时 = 运输时间 + 换装时间（单位：分钟）
        const totalMinutes = totalTransportMinutes + totalTransferTime;
        const totalHours = Math.floor(totalMinutes / 60);
        const totalMins = totalMinutes % 60;

        if (totalHours > 0 && totalMins > 0) {
            document.getElementById('totalTime').textContent = `${totalHours}小时${totalMins}分钟`;
        } else if (totalHours > 0) {
            document.getElementById('totalTime').textContent = `${totalHours}小时`;
        } else if (totalMins > 0) {
            document.getElementById('totalTime').textContent = `${totalMins}分钟`;
        } else {
            document.getElementById('totalTime').textContent = '0';
        }

        // 检查时效评估（以小时为单位评估）
        const totalHoursDecimal = totalMinutes / 60;
        const timeStatusEl = document.getElementById('timeStatus');
        if (totalMinutes === 0) {
            timeStatusEl.textContent = '待计算';
            timeStatusEl.className = 'summary-value status-pending';
        } else if (totalHoursDecimal <= 15) {
            timeStatusEl.textContent = '✅ 优秀';
            timeStatusEl.className = 'summary-value status-success';
        } else if (totalHoursDecimal <= 24) {
            timeStatusEl.textContent = '⚠️ 一般';
            timeStatusEl.className = 'summary-value status-warning';
        } else {
            timeStatusEl.textContent = '❌ 较差';
            timeStatusEl.className = 'summary-value status-error';
        }

        // 检查断链达标
        const overTimeNodes = transferNodes.filter(n => n.transferTime > 20);
        const transferStatusEl = document.getElementById('transferStatus');
        if (transferNodes.length === 0) {
            transferStatusEl.textContent = '待计算';
            transferStatusEl.className = 'summary-value status-pending';
        } else if (overTimeNodes.length > 0) {
            transferStatusEl.textContent = `⚠️ ${overTimeNodes.map(n => n.name).join('、')}超时`;
            transferStatusEl.className = 'summary-value status-warning';
        } else {
            transferStatusEl.textContent = '✅ 全部达标';
            transferStatusEl.className = 'summary-value status-success';
        }
    }

    clear() {
        this.nodesLayer.innerHTML = '';
        this.linesLayer.innerHTML = '';
        this.labelsLayer.innerHTML = '';

        this.nodes = [];
        this.lines = [];
        this.labels = [];
        this.nodeIdCounter = 1;
        this.lineIdCounter = 1;
        this.labelIdCounter = 1;

        this.clearSelection();
        this.saveHistory();
        this.updateSummary();
    }

    loadTemplate(template) {
        this.clear();

        template.nodes.forEach(nodeData => {
            const node = {
                ...nodeData,
                id: `node_${this.nodeIdCounter++}`
            };
            this.nodes.push(node);
            this.renderNode(node);
        });

        const nodeIdMap = {};
        template.nodes.forEach((oldNode, index) => {
            nodeIdMap[oldNode.id] = this.nodes[index].id;
        });

        template.lines.forEach(lineData => {
            const line = {
                ...lineData,
                id: `line_${this.lineIdCounter++}`,
                from: nodeIdMap[lineData.from],
                to: nodeIdMap[lineData.to]
            };
            this.lines.push(line);
            this.renderLine(line);
        });

        if (template.tempControl) {
            this.createLabel('temp', 500, 50, 0);
        }

        this.saveHistory();
        this.updateSummary();
    }

    exportToImage(scale = 2) {
        return new Promise((resolve) => {
            // 创建一个临时的SVG副本
            const svgClone = this.svg.cloneNode(true);
            const originalWidth = 1000;
            const originalHeight = 600;

            // 内联所有必要的样式到SVG元素
            this.inlineStylesToSvg(svgClone);

            // 设置SVG的viewBox以保持原始比例
            svgClone.setAttribute('width', originalWidth * scale);
            svgClone.setAttribute('height', originalHeight * scale);
            svgClone.setAttribute('viewBox', `0 0 ${originalWidth} ${originalHeight}`);
            svgClone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

            const svgData = new XMLSerializer().serializeToString(svgClone);
            const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
            const url = URL.createObjectURL(svgBlob);

            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = originalWidth * scale;
                canvas.height = originalHeight * scale;
                const ctx = canvas.getContext('2d');

                // 启用图像平滑
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';

                ctx.fillStyle = 'white';
                ctx.fillRect(0, 0, canvas.width, canvas.height);

                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                URL.revokeObjectURL(url);

                resolve(canvas.toDataURL('image/png', 1.0));
            };
            img.onerror = () => {
                URL.revokeObjectURL(url);
                resolve(null);
            };
            img.src = url;
        });
    }

    // 将CSS样式内联到SVG元素（使用setAttribute确保序列化正确）
    inlineStylesToSvg(svgClone) {
        // 定义颜色常量（对应CSS变量）
        const colors = {
            primary: '#1E88E5',
            success: '#43A047',
            warning: '#FB8C00',
            error: '#E53935'
        };

        // 处理运输线条 - 使用setAttribute确保SVG属性正确序列化
        svgClone.querySelectorAll('.transport-line').forEach(line => {
            line.setAttribute('fill', 'none');
            line.setAttribute('stroke-width', '3');

            if (line.classList.contains('road')) {
                line.setAttribute('stroke', colors.success);
            } else if (line.classList.contains('rail')) {
                line.setAttribute('stroke', colors.primary);
                line.setAttribute('stroke-dasharray', '10, 5');
            } else if (line.classList.contains('air')) {
                line.setAttribute('stroke', colors.warning);
                line.setAttribute('stroke-dasharray', '5, 3, 1, 3');
            }
        });

        // 处理连线标签背景 - 设置白色填充防止黑色块
        svgClone.querySelectorAll('.line-label-bg').forEach(bg => {
            bg.setAttribute('fill', '#ffffff');
            bg.setAttribute('fill-opacity', '0.95');
            bg.setAttribute('stroke', '#e0e0e0');
            bg.setAttribute('stroke-width', '1');
        });

        // 处理连线标签文字
        svgClone.querySelectorAll('.line-label').forEach(label => {
            label.setAttribute('font-size', '11px');
            label.setAttribute('font-family', 'Microsoft YaHei, sans-serif');
            label.setAttribute('fill', '#333');
        });

        // 处理节点形状
        svgClone.querySelectorAll('.node-shape').forEach(shape => {
            // 确保填充色已设置
            if (!shape.getAttribute('fill')) {
                shape.setAttribute('fill', '#1E88E5');
            }
            // 确保边框正确
            if (!shape.getAttribute('stroke')) {
                shape.setAttribute('stroke', '#fff');
                shape.setAttribute('stroke-width', '2');
            }
        });

        // 处理节点标签
        svgClone.querySelectorAll('.node-label').forEach(label => {
            label.setAttribute('font-size', '13px');
            label.setAttribute('font-family', 'Microsoft YaHei, sans-serif');
            label.setAttribute('text-anchor', 'middle');
            if (!label.getAttribute('fill')) {
                label.setAttribute('fill', '#333');
            }
        });

        // 处理节点子标签
        svgClone.querySelectorAll('.node-sublabel').forEach(label => {
            label.setAttribute('font-size', '11px');
            label.setAttribute('font-family', 'Microsoft YaHei, sans-serif');
            label.setAttribute('text-anchor', 'middle');
            label.setAttribute('fill', '#666');
        });

        // 处理换装时间标签
        svgClone.querySelectorAll('.transfer-time-label').forEach(label => {
            label.setAttribute('font-size', '11px');
            label.setAttribute('font-family', 'Microsoft YaHei, sans-serif');
            label.setAttribute('text-anchor', 'middle');
        });

        // 处理标签组中的图标文字
        svgClone.querySelectorAll('.label-group text').forEach(text => {
            if (!text.classList.contains('label-text')) {
                text.setAttribute('font-size', '14px');
            }
        });

        // 处理标签文字
        svgClone.querySelectorAll('.label-text').forEach(text => {
            text.setAttribute('font-size', '13px');
            text.setAttribute('font-family', 'Microsoft YaHei, sans-serif');
            text.setAttribute('fill', '#333');
        });

        // 处理标签背景矩形 - 确保有正确的填充色
        svgClone.querySelectorAll('.label-group rect').forEach(rect => {
            // 如果没有fill属性或者是none，设置默认背景色
            const currentFill = rect.getAttribute('fill');
            if (!currentFill || currentFill === 'none') {
                rect.setAttribute('fill', '#e8f5e9');
            }
            // 确保边框可见
            const currentStroke = rect.getAttribute('stroke');
            if (currentStroke) {
                rect.setAttribute('stroke-width', '2');
            }
        });

        // 确保marker箭头正确显示
        const defs = svgClone.querySelector('defs');
        if (defs) {
            defs.querySelectorAll('marker').forEach(marker => {
                const polygon = marker.querySelector('polygon');
                if (polygon) {
                    // 确保polygon有正确的fill
                    const markerId = marker.getAttribute('id');
                    if (markerId === 'arrowhead-road') {
                        polygon.setAttribute('fill', colors.success);
                    } else if (markerId === 'arrowhead-rail') {
                        polygon.setAttribute('fill', colors.primary);
                    } else if (markerId === 'arrowhead-air') {
                        polygon.setAttribute('fill', colors.warning);
                    }
                }
            });
        }
    }

    // 根据标签位置匹配最近的连线
    matchLabelToLine(label) {
        if (!this.lines || this.lines.length === 0) return null;

        let nearestLine = null;
        let minDistance = Infinity;

        this.lines.forEach(line => {
            const fromNode = this.nodes.find(n => n.id === line.from);
            const toNode = this.nodes.find(n => n.id === line.to);
            if (!fromNode || !toNode) return;

            // 计算标签到连线中点的距离
            const midX = (fromNode.x + toNode.x) / 2;
            const midY = (fromNode.y + toNode.y) / 2;

            const distance = Math.sqrt(
                Math.pow(label.x - midX, 2) + Math.pow(label.y - midY, 2)
            );

            if (distance < minDistance) {
                minDistance = distance;
                nearestLine = line;
            }
        });

        // 只有距离在合理范围内才返回匹配结果（200像素内）
        return minDistance < 200 ? nearestLine : null;
    }

    // 获取每条连线关联的标签数据
    getLineLabelsMap() {
        const lineLabelsMap = {};

        // 初始化每条线的标签数据
        this.lines.forEach(line => {
            lineLabelsMap[line.id] = {
                distance: null,
                time: null
            };
        });

        // 匹配距离标签
        this.labels.filter(l => l.type === 'distance').forEach(label => {
            const matchedLine = this.matchLabelToLine(label);
            if (matchedLine && lineLabelsMap[matchedLine.id]) {
                lineLabelsMap[matchedLine.id].distance = label.value || 0;
            }
        });

        // 匹配时间标签
        this.labels.filter(l => l.type === 'time').forEach(label => {
            const matchedLine = this.matchLabelToLine(label);
            if (matchedLine && lineLabelsMap[matchedLine.id]) {
                lineLabelsMap[matchedLine.id].time = {
                    hours: label.hours || 0,
                    minutes: label.minutes || 0,
                    totalMinutes: label.value || 0
                };
            }
        });

        return lineLabelsMap;
    }

    getPlanData() {
        return {
            nodes: this.nodes,
            lines: this.lines,
            labels: this.labels,
            lineLabelsMap: this.getLineLabelsMap(),
            tempControl: {
                min: parseInt(document.getElementById('tempMin').value) || 0,
                max: parseInt(document.getElementById('tempMax').value) || 4
            }
        };
    }
}

window.CanvasManager = CanvasManager;
