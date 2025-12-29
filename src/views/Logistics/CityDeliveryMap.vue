<template>
  <div class="city-delivery-system">
    <div class="main-content">
      <!-- 左侧面板 - 客户列表 -->
      <aside class="left-panel">
        <!-- 数据导入区 -->
        <div class="panel-section import-section">
          <div class="section-header">
            <h3>客户数据导入</h3>
            <div class="import-status" :class="{ success: customers.length > 0 }">
              <span v-if="customers.length > 0">已导入 {{ customers.length }} 个</span>
              <span v-else>尚未导入</span>
            </div>
          </div>
          <div class="import-actions">
            <button class="action-btn" @click="downloadTemplate">
              下载模板
            </button>
            <label class="action-btn upload-btn">
              上传数据
              <input type="file" accept=".xlsx,.xls,.csv" @change="handleFileUpload" style="display: none;">
            </label>
          </div>
          <div class="import-actions">
            <button class="action-btn" @click="openManualEntryModal">
              手动录入
            </button>
            <button class="action-btn danger-text" @click="clearAllCustomers" v-if="customers.length > 0">
              清空全部
            </button>
          </div>
          <div class="import-hint">
            <p>操作提示：</p>
            <ol>
              <li>下载模板 → 填写 → 上传数据</li>
              <li>或点击"手动录入"逐个添加</li>
            </ol>
          </div>
        </div>

        <!-- 筛选区 -->
        <div class="panel-section filter-section">
          <div class="section-header">
            <h3>区域筛选</h3>
            <span class="selected-count">已选: {{ selectedCustomerIds.size }}</span>
          </div>
          <div class="filter-buttons">
            <button
              v-for="region in regions"
              :key="region.id"
              class="filter-btn"
              :class="{ active: activeRegion === region.id || activeRegion === 'all' }"
              :data-region="region.id"
              @click="filterByRegion(region.id)"
            >
              {{ region.name }}
            </button>
            <button class="filter-btn" :class="{ active: activeRegion === 'all' }" @click="filterByRegion('all')">全部</button>
          </div>
          <div class="search-box">
            <input
              type="text"
              v-model="searchText"
              placeholder="搜索客户编号/名称..."
              @input="filterCustomers"
            >
          </div>
        </div>

        <!-- 全选控制 -->
        <div class="select-all-row">
          <label class="checkbox-label">
            <input
              type="checkbox"
              :checked="isAllSelected"
              :indeterminate.prop="isPartialSelected"
              @change="toggleSelectAll"
            >
            <span>全选</span>
          </label>
          <button class="action-btn small" @click="markSelectedCustomers" :disabled="selectedCustomerIds.size === 0">
            标注选中 ({{ selectedCustomerIds.size }})
          </button>
        </div>

        <!-- 客户列表 -->
        <div class="customer-list" ref="customerListEl">
          <div
            v-for="customer in filteredCustomers"
            :key="customer.id"
            class="customer-item"
            :class="{
              marked: markedCustomers.includes(customer.id),
              selected: selectedCustomerIds.has(customer.id)
            }"
            @click="toggleCustomerSelection(customer)"
          >
            <div class="customer-header">
              <label class="customer-select-label" @click.stop>
                <input
                  type="checkbox"
                  class="customer-checkbox"
                  :checked="selectedCustomerIds.has(customer.id)"
                  @change="toggleCustomerSelection(customer)"
                >
              </label>
              <span class="customer-id">{{ customer.id }}</span>
              <div class="customer-actions">
                <span :class="['urgency-badge', getUrgencyClass(customer.urgency)]">{{ customer.urgency }}</span>
                <button class="edit-customer-btn" @click.stop="openEditCustomerModal(customer)" title="编辑客户">&#10000;</button>
                <button class="delete-customer-btn" @click.stop="deleteCustomer(customer.id)" title="删除客户">&times;</button>
              </div>
            </div>
            <div class="customer-name">{{ customer.name }}</div>
            <div class="customer-info">
              <span>{{ customer.region }}</span>
              <span v-if="customer.timeWindow?.start">&#9200; {{ customer.timeWindow.start }}-{{ customer.timeWindow.end }}</span>
              <span v-else class="no-time-window">&#9888; 未设时间窗</span>
              <span>&#128230; {{ customer.dailyOrders }}件</span>
            </div>
            <div v-if="markedCustomers.includes(customer.id)" class="customer-marked-badge">已标注</div>
          </div>
        </div>

        <!-- 客户操作按钮 -->
        <div class="customer-actions-bar">
          <button class="action-btn" @click="clearCustomerMarks" :disabled="markedCustomers.length === 0">
            清除标注
          </button>
        </div>

        <!-- 图层控制 -->
        <div class="panel-section layers-section">
          <h3>图层控制</h3>
          <div class="layer-list">
            <label class="layer-item">
              <input type="checkbox" checked disabled>
              <span>底图图层</span>
            </label>
            <label class="layer-item">
              <input type="checkbox" v-model="layers.heatmap" @change="toggleLayer('heatmap')">
              <span>城市拥堵热力图</span>
            </label>
            <label class="layer-item">
              <input type="checkbox" v-model="layers.restriction" @change="toggleLayer('restriction')">
              <span>限行区图层</span>
            </label>
            <label class="layer-item">
              <input type="checkbox" v-model="layers.poi" @change="toggleLayer('poi')">
              <span>POI兴趣点</span>
            </label>
            <label class="layer-item">
              <input type="checkbox" v-model="layers.annotations" @change="toggleLayer('annotations')">
              <span>用户标注图层</span>
            </label>
            <label class="layer-item">
              <input type="checkbox" v-model="layers.answer" @change="toggleLayer('answer')">
              <span>标准答案图层</span>
            </label>
          </div>
        </div>

        <!-- 拥堵等级图例 -->
        <div class="panel-section legend-section">
          <h3>拥堵等级图例</h3>
          <div class="legend-list">
            <div class="legend-row">
              <span class="legend-color-bar" style="background: #CC0000;"></span>
              <span>严重拥堵 &lt;10km/h</span>
            </div>
            <div class="legend-row">
              <span class="legend-color-bar" style="background: #FF8C00;"></span>
              <span>拥堵 10-20km/h</span>
            </div>
            <div class="legend-row">
              <span class="legend-color-bar" style="background: #FFCC00;"></span>
              <span>缓行 20-30km/h</span>
            </div>
            <div class="legend-row">
              <span class="legend-color-bar" style="background: #00AA00;"></span>
              <span>畅通 &gt;30km/h</span>
            </div>
          </div>
        </div>

        <!-- 区域图例 -->
        <div class="panel-section legend-section">
          <h3>区域图例</h3>
          <div class="legend-list">
            <div class="legend-row">
              <span class="legend-color-bar" style="background: #9933FF; opacity: 0.6;"></span>
              <span>预设限行区（参考）</span>
            </div>
            <div class="legend-row">
              <span class="legend-color-bar" style="background: #FF0000;"></span>
              <span>用户标注禁行区</span>
            </div>
            <div class="legend-row">
              <span class="legend-color-bar" style="background: #FF8C00;"></span>
              <span>用户标注拥堵路段</span>
            </div>
          </div>
        </div>

        <!-- 紧迫等级图例 -->
        <div class="panel-section legend-section">
          <h3>紧迫等级图例</h3>
          <div class="legend-list">
            <div class="legend-row">
              <span class="legend-color-bar" style="background: #C62828;"></span>
              <span>最紧急 - 须最早送达</span>
            </div>
            <div class="legend-row">
              <span class="legend-color-bar" style="background: #EF6C00;"></span>
              <span>紧急 - 限时送达</span>
            </div>
            <div class="legend-row">
              <span class="legend-color-bar" style="background: #1976D2;"></span>
              <span>一般 - 正常时间窗</span>
            </div>
            <div class="legend-row">
              <span class="legend-color-bar" style="background: #388E3C;"></span>
              <span>灵活 - 时间弹性大</span>
            </div>
            <div class="legend-row">
              <span class="legend-color-bar" style="background: #D0CECE;"></span>
              <span>灰色 - 缺少时间窗信息</span>
            </div>
          </div>
        </div>
      </aside>

      <!-- 中央地图区 - 严格按原项目结构 -->
      <section class="map-container">
        <!-- 缩放控制器 -->
        <div class="zoom-control-panel">
          <button class="zoom-btn" @click="zoomIn" title="放大">+</button>
          <input type="number" class="zoom-input" :value="currentZoom" min="12" max="18" @change="setZoomLevel($event.target.value)" title="缩放级别">
          <button class="zoom-btn" @click="zoomOut" title="缩小">−</button>
          <button class="zoom-btn fit-btn" @click="resetView" title="适应全区域">⊡</button>
        </div>

        <!-- 地图 -->
        <div id="map" ref="mapContainer"></div>

        <!-- 时间轴控制器 - 在地图下方 -->
        <div class="timeline-container">
          <div class="timeline-header">
            <span class="time-label">当前时间: <strong>{{ formatTime(currentHour) }}</strong></span>
            <div class="timeline-controls">
              <button class="timeline-btn" @click="stepTime(-1)">◀◀</button>
              <button class="timeline-btn" :class="{ playing: isPlaying }" @click="togglePlay">{{ isPlaying ? '⏸ 暂停' : '▶ 播放' }}</button>
              <button class="timeline-btn" @click="stepTime(1)">▶▶</button>
              <select v-model.number="playSpeed" class="speed-select">
                <option :value="1">1x</option>
                <option :value="2">2x</option>
                <option :value="4">4x</option>
              </select>
            </div>
          </div>
          <div class="timeline-track">
            <div class="peak-zone morning" style="left: 13.3%; width: 13.3%;">早高峰</div>
            <div class="peak-zone evening" style="left: 80%; width: 13.3%;">晚高峰</div>
            <input
              type="range"
              v-model.number="currentHour"
              min="5"
              max="20"
              step="0.25"
              @input="updateHeatmap"
            >
            <div class="time-marks">
              <span>05:00</span>
              <span>08:00</span>
              <span>12:00</span>
              <span>16:00</span>
              <span>20:00</span>
            </div>
          </div>
        </div>
      </section>

      <!-- 右侧面板 - 工具和统计 -->
      <aside class="right-panel">
        <!-- 标注工具 -->
        <div class="panel-section tools-section">
          <h3>标注工具</h3>
          <div class="tool-grid">
            <button
              class="tool-btn"
              :class="{ active: currentTool === 'restriction' }"
              @click="selectTool('restriction')"
            >
              <span class="tool-icon">🚫</span>
              <span class="tool-name">绘制禁行区</span>
            </button>
            <button
              class="tool-btn"
              :class="{ active: currentTool === 'congestion' }"
              @click="selectTool('congestion')"
            >
              <span class="tool-icon">🚗</span>
              <span class="tool-name">绘制拥堵路段</span>
            </button>
          </div>
          <div class="tool-hint" v-if="currentTool">
            <div class="tool-hint-text">
              <span v-if="currentTool === 'restriction'">
                绘制禁行区：已添加 {{ drawingPointCount }} 个顶点
                <span v-if="drawingPointCount < 3">（至少3个）</span>
              </span>
              <span v-else>
                绘制拥堵路段：已添加 {{ drawingPointCount }} 个点
                <span v-if="drawingPointCount < 2">（需要2个）</span>
              </span>
            </div>
            <div class="tool-hint-actions">
              <button
                class="hint-btn finish"
                @click="finishDrawing"
                :disabled="(currentTool === 'restriction' && drawingPointCount < 3) || (currentTool === 'congestion' && drawingPointCount < 2)"
              >
                完成
              </button>
              <button class="hint-btn delete" @click="removeLastPoint" :disabled="drawingPointCount === 0">
                删除
              </button>
              <button class="hint-btn cancel" @click="cancelDrawing">取消</button>
            </div>
          </div>
        </div>

        <!-- 任务进度 -->
        <div class="panel-section progress-section">
          <h3>任务进度</h3>
          <div class="progress-list">
            <div class="progress-item" :class="{ completed: taskProgress.zones >= 4 }">
              <span class="progress-icon">{{ taskProgress.zones >= 4 ? '✓' : '○' }}</span>
              <span class="progress-label">标注禁行区</span>
              <span class="progress-value">{{ taskProgress.zones }}/4</span>
            </div>
            <div class="progress-item" :class="{ completed: taskProgress.segments >= 10 }">
              <span class="progress-icon">{{ taskProgress.segments >= 10 ? '✓' : '○' }}</span>
              <span class="progress-label">标注拥堵路段</span>
              <span class="progress-value">{{ taskProgress.segments }}/10</span>
            </div>
            <div class="progress-item" :class="{ completed: taskProgress.customers >= 20 }">
              <span class="progress-icon">{{ taskProgress.customers >= 20 ? '✓' : '○' }}</span>
              <span class="progress-label">录入客户数据</span>
              <span class="progress-value">{{ taskProgress.customers }}/20</span>
            </div>
            <div class="progress-item" :class="{ completed: taskProgress.timeWindows >= 20 }">
              <span class="progress-icon">{{ taskProgress.timeWindows >= 20 ? '✓' : '○' }}</span>
              <span class="progress-label">设置时间窗</span>
              <span class="progress-value">{{ taskProgress.timeWindows }}/20</span>
            </div>
          </div>
          <div class="progress-bar-container">
            <div class="progress-bar" :style="{ width: overallProgress + '%' }"></div>
          </div>
          <div class="progress-percentage">{{ overallProgress }}%</div>
        </div>

        <!-- 预设禁行区参考 -->
        <div class="panel-section preset-section">
          <h3>预设限行区 <span class="count">({{ restrictionZones.length }})</span></h3>
          <div class="preset-list">
            <div
              v-for="zone in restrictionZones"
              :key="zone.id"
              class="preset-item"
              @click="locateZone(zone)"
            >
              <span class="preset-code">{{ zone.id }}</span>
              <span class="preset-name">{{ zone.name }}</span>
            </div>
          </div>
        </div>

        <!-- 我的标注统计 -->
        <div class="panel-section annotation-section">
          <h3>我的标注</h3>
          <div class="annotation-stats">
            <div class="stat-row">
              <span>禁行区域:</span>
              <span class="stat-num">{{ annotations.restrictionZones.length }}</span>
            </div>
            <div class="stat-row">
              <span>拥堵路段:</span>
              <span class="stat-num">{{ annotations.congestionSegments.length }}</span>
            </div>
          </div>
          <div class="annotation-actions">
            <button class="action-btn small" @click="undoAnnotation" :disabled="annotationHistory.length === 0">
              撤销
            </button>
            <button class="action-btn small danger" @click="clearAllAnnotations" :disabled="annotations.restrictionZones.length === 0 && annotations.congestionSegments.length === 0">
              清空
            </button>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="panel-section action-section">
          <button class="action-btn primary large" @click="runValidation">
            校验标注
          </button>
          <button class="action-btn success large" @click="saveWork">
            保存进度
          </button>
        </div>
      </aside>
    </div>

    <!-- 帮助弹窗 -->
    <div class="modal" :class="{ show: helpModalVisible }" @click.self="helpModalVisible = false">
      <div class="modal-content">
        <div class="modal-header">
          <h3>使用帮助</h3>
          <button class="close-btn" @click="helpModalVisible = false">&times;</button>
        </div>
        <div class="modal-body">
          <h4>操作步骤</h4>
          <ol>
            <li><strong>导入数据：</strong>点击"加载预设数据"导入20个客户</li>
            <li><strong>查看路况：</strong>拖动时间轴查看不同时段的交通热力图</li>
            <li><strong>标注禁行区：</strong>点击"绘制禁行区"，在地图上点击多边形顶点，双击完成</li>
            <li><strong>标注拥堵路段：</strong>点击"绘制拥堵路段"，点击起点和终点</li>
            <li><strong>标注客户点：</strong>勾选客户后点击"标注选中"</li>
            <li><strong>校验标注：</strong>完成后点击"校验标注"检查完成情况</li>
          </ol>
          <h4>快捷键</h4>
          <ul>
            <li><code>1</code> - 禁行区绘制工具</li>
            <li><code>2</code> - 拥堵路段绘制工具</li>
            <li><code>Ctrl+Z</code> - 撤销</li>
            <li><code>ESC</code> - 取消绘制</li>
          </ul>
          <h4>限行区域参考</h4>
          <table class="help-table">
            <thead>
              <tr><th>编号</th><th>名称</th><th>限行时段</th><th>限制车型</th></tr>
            </thead>
            <tbody>
              <tr v-for="zone in restrictionZones" :key="zone.id">
                <td>{{ zone.id }}</td>
                <td>{{ zone.name }}</td>
                <td>{{ zone.timeRestriction }}</td>
                <td>{{ zone.vehicleRestriction }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- 校验结果弹窗 -->
    <div class="modal" :class="{ show: validationModalVisible }" @click.self="validationModalVisible = false">
      <div class="modal-content validation-modal">
        <div class="modal-header">
          <h3>标注校验结果</h3>
          <button class="close-btn" @click="validationModalVisible = false">&times;</button>
        </div>
        <div class="modal-body">
          <div class="score-display">
            <div class="total-score">
              <span class="score-number">{{ validationScore }}</span>
              <span class="score-label">总分</span>
            </div>
            <div class="score-rating" :style="{ color: scoreRatingColor }">{{ scoreRating }}</div>
          </div>
          <div class="score-breakdown">
            <div class="score-item">
              <span class="score-item-label">禁行区标注</span>
              <div class="score-bar-wrapper">
                <div class="score-bar" :style="{ width: (Math.min(taskProgress.zones, 4) / 4 * 100) + '%' }"></div>
              </div>
              <span class="score-item-value">{{ Math.round(Math.min(taskProgress.zones, 4) / 4 * 25) }}/25</span>
            </div>
            <div class="score-item">
              <span class="score-item-label">拥堵路段标注</span>
              <div class="score-bar-wrapper">
                <div class="score-bar" :style="{ width: (Math.min(taskProgress.segments, 10) / 10 * 100) + '%' }"></div>
              </div>
              <span class="score-item-value">{{ Math.round(Math.min(taskProgress.segments, 10) / 10 * 25) }}/25</span>
            </div>
            <div class="score-item">
              <span class="score-item-label">客户数据录入</span>
              <div class="score-bar-wrapper">
                <div class="score-bar" :style="{ width: (Math.min(taskProgress.customers, 20) / 20 * 100) + '%' }"></div>
              </div>
              <span class="score-item-value">{{ Math.round(Math.min(taskProgress.customers, 20) / 20 * 25) }}/25</span>
            </div>
            <div class="score-item">
              <span class="score-item-label">时间窗设置</span>
              <div class="score-bar-wrapper">
                <div class="score-bar" :style="{ width: (Math.min(taskProgress.timeWindows, 20) / 20 * 100) + '%' }"></div>
              </div>
              <span class="score-item-value">{{ Math.round(Math.min(taskProgress.timeWindows, 20) / 20 * 25) }}/25</span>
            </div>
          </div>
          <div class="validation-feedback">
            <h4>详细反馈:</h4>
            <div v-for="(feedback, index) in validationFeedback" :key="index" :class="['feedback-item', feedback.type]">
              {{ feedback.icon }} {{ feedback.text }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 手动录入弹窗 -->
    <div class="modal" :class="{ show: manualEntryModalVisible }" @click.self="closeManualEntryModal">
      <div class="modal-content entry-modal">
        <div class="modal-header">
          <h3>{{ editingCustomerId ? '编辑客户信息' : '手动录入客户' }}</h3>
          <button class="close-btn" @click="closeManualEntryModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-grid">
            <div class="form-row">
              <div class="form-group">
                <label>客户编号 <span class="required">*</span></label>
                <input type="text" v-model="manualEntryForm.id" placeholder="如: A01, B02" :disabled="editingCustomerId !== null">
              </div>
              <div class="form-group">
                <label>客户名称 <span class="required">*</span></label>
                <input type="text" v-model="manualEntryForm.name" placeholder="客户全称">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>客户类型</label>
                <select v-model="manualEntryForm.type">
                  <option value="生鲜超市">生鲜超市</option>
                  <option value="餐饮店">餐饮店</option>
                  <option value="星级酒店">星级酒店</option>
                  <option value="学校食堂">学校食堂</option>
                  <option value="企业食堂">企业食堂</option>
                  <option value="社区店">社区店</option>
                  <option value="批发商">批发商</option>
                  <option value="高端餐厅">高端餐厅</option>
                  <option value="高校食堂">高校食堂</option>
                  <option value="机关食堂">机关食堂</option>
                  <option value="商务酒店">商务酒店</option>
                  <option value="餐饮连锁">餐饮连锁</option>
                  <option value="大型超市">大型超市</option>
                </select>
              </div>
              <div class="form-group">
                <label>所属区域</label>
                <select v-model="manualEntryForm.region">
                  <option value="芗城北">芗城北</option>
                  <option value="芗城南">芗城南</option>
                  <option value="龙文西">龙文西</option>
                  <option value="龙文东">龙文东</option>
                </select>
              </div>
            </div>
            <div class="form-row full-width">
              <div class="form-group">
                <label>详细地址 <span class="required">*</span></label>
                <input type="text" v-model="manualEntryForm.address" placeholder="输入地址后自动识别坐标" @input="onAddressInput">
              </div>
            </div>
            <div class="geo-status" :class="geoStatusClass">
              {{ geoStatusText }}
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>纬度</label>
                <input type="text" v-model="manualEntryForm.lat" placeholder="24.5xxx">
              </div>
              <div class="form-group">
                <label>经度</label>
                <input type="text" v-model="manualEntryForm.lng" placeholder="117.6xxx">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>收货开始时间</label>
                <input type="time" v-model="manualEntryForm.timeStart">
              </div>
              <div class="form-group">
                <label>收货结束时间</label>
                <input type="time" v-model="manualEntryForm.timeEnd">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>紧迫等级</label>
                <select v-model="manualEntryForm.urgency">
                  <option value="最紧急">最紧急</option>
                  <option value="紧急">紧急</option>
                  <option value="一般">一般</option>
                  <option value="灵活">灵活</option>
                </select>
              </div>
              <div class="form-group">
                <label>日均订单</label>
                <input type="number" v-model.number="manualEntryForm.dailyOrders" min="1" max="100">
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="action-btn" @click="closeManualEntryModal">取消</button>
          <button class="action-btn primary" @click="addManualCustomer">{{ editingCustomerId ? '保存修改' : '添加客户' }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Location } from '@element-plus/icons-vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet.heat'
import * as XLSX from 'xlsx'

// ============ 配置数据 ============

// 配送中心
const DEPOT = {
  name: '绿鲜源物流中心',
  address: '龙文区蓝田工业园区',
  position: [24.5094, 117.6723]
}

// 地图配置
const MAP_CONFIG = {
  center: [24.5100, 117.6500],
  zoom: 14,
  minZoom: 12,
  maxZoom: 16  // 离线瓦片最大支持 zoom 16
}

// 区域配置
const regions = [
  { id: '芗城北', name: '芗城北' },
  { id: '芗城南', name: '芗城南' },
  { id: '龙文西', name: '龙文西' },
  { id: '龙文东', name: '龙文东' }
]

// ============ 地址识别数据库 ============
const ADDRESS_DATABASE = {
  // 芗城北区域
  '新华西路': { lat: 24.5180, lng: 117.6280, region: '芗城北' },
  '新华东路': { lat: 24.5180, lng: 117.6550, region: '芗城北' },
  '新华路': { lat: 24.5180, lng: 117.6400, region: '芗城北' },
  '延安北路': { lat: 24.5200, lng: 117.6380, region: '芗城北' },
  '胜利东路': { lat: 24.5220, lng: 117.6450, region: '芗城北' },
  '胜利西路': { lat: 24.5190, lng: 117.6150, region: '芗城北' },
  '胜利路': { lat: 24.5200, lng: 117.6300, region: '芗城北' },
  '丹霞路': { lat: 24.5200, lng: 117.6550, region: '芗城北' },
  '元光北路': { lat: 24.5150, lng: 117.6450, region: '芗城北' },
  '漳州宾馆': { lat: 24.5190, lng: 117.6180, region: '芗城北' },
  '芗城区政府': { lat: 24.5180, lng: 117.6280, region: '芗城北' },
  // 芗城南区域
  '南昌路': { lat: 24.5050, lng: 117.6350, region: '芗城南' },
  '延安南路': { lat: 24.5050, lng: 117.6380, region: '芗城南' },
  '九龙大道': { lat: 24.5000, lng: 117.6500, region: '芗城南' },
  '瑞京路': { lat: 24.5010, lng: 117.6550, region: '芗城南' },
  '漳华路': { lat: 24.4920, lng: 117.6480, region: '芗城南' },
  '漳州师院': { lat: 24.4980, lng: 117.6350, region: '芗城南' },
  '漳州一中': { lat: 24.5060, lng: 117.6400, region: '芗城南' },
  '万达广场': { lat: 24.5030, lng: 117.6380, region: '芗城南' },
  '农贸市场': { lat: 24.4920, lng: 117.6450, region: '芗城南' },
  '金海岸': { lat: 24.5000, lng: 117.6550, region: '芗城南' },
  // 龙文西区域
  '龙文大道': { lat: 24.5100, lng: 117.6750, region: '龙文西' },
  '蓝田镇': { lat: 24.4980, lng: 117.6700, region: '龙文西' },
  '蓝田': { lat: 24.4950, lng: 117.6750, region: '龙文西' },
  '迎宾路': { lat: 24.4980, lng: 117.6700, region: '龙文西' },
  '腾飞路': { lat: 24.4950, lng: 117.6750, region: '龙文西' },
  '朝阳路': { lat: 24.5020, lng: 117.6850, region: '龙文西' },
  '龙文区政府': { lat: 24.5120, lng: 117.6680, region: '龙文西' },
  '龙文实验小学': { lat: 24.5080, lng: 117.6750, region: '龙文西' },
  // 龙文东区域
  '蓝田工业园': { lat: 24.4900, lng: 117.6850, region: '龙文东' },
  '工业园': { lat: 24.4880, lng: 117.6880, region: '龙文东' },
  '水仙大街': { lat: 24.4850, lng: 117.7000, region: '龙文东' },
  '水仙路': { lat: 24.4840, lng: 117.6980, region: '龙文东' },
  '蓝田开发区': { lat: 24.4900, lng: 117.6900, region: '龙文东' },
  // 通用地标
  '火车站': { lat: 24.5200, lng: 117.6080, region: '芗城北' },
  '漳州市医院': { lat: 24.5150, lng: 117.6320, region: '芗城北' },
  '市医院': { lat: 24.5150, lng: 117.6320, region: '芗城北' }
}

// 区域中心坐标
const REGION_CENTERS = {
  '芗城北': { lat: 24.5180, lng: 117.6350 },
  '芗城南': { lat: 24.5000, lng: 117.6450 },
  '龙文西': { lat: 24.5050, lng: 117.6750 },
  '龙文东': { lat: 24.4880, lng: 117.6950 }
}

// Excel模板配置
const TEMPLATE_HEADERS = [
  '客户编号', '客户名称', '客户类型', '地址', '区域',
  '纬度', '经度', '收货开始时间', '收货结束时间',
  '紧迫等级', '日均订单', '特殊要求'
]

const TEMPLATE_EXAMPLE = [
  ['A01', '鲜美生活超市（新华店）', '生鲜超市', '新华西路126号', '芗城北',
   '24.5180', '117.6280', '06:00', '08:00', '紧急', '15', '须在早市前送达'],
  ['B01', '永辉超市（南昌路店）', '生鲜超市', '南昌路168号', '芗城南',
   '24.5050', '117.6280', '06:00', '07:30', '紧急', '25', '最早送达']
]

// 预设禁行区域 - 完全照搬原项目
const restrictionZones = [
  {
    id: 'RZ01',
    name: '芗城区老城核心区',
    timeRestriction: '7:00-9:00, 17:00-19:00',
    vehicleRestriction: '1.5吨以上货车',
    note: '冷藏车可申请通行证',
    polygon: [[24.5220, 117.6220], [24.5220, 117.6420], [24.5120, 117.6420], [24.5120, 117.6220]]
  },
  {
    id: 'RZ02',
    name: '新华路全段',
    timeRestriction: '7:00-22:00',
    vehicleRestriction: '2吨以上货车',
    note: '严格限行',
    polygon: [[24.5200, 117.6150], [24.5200, 117.6600], [24.5160, 117.6600], [24.5160, 117.6150]]
  },
  {
    id: 'RZ03',
    name: '胜利路步行街段',
    timeRestriction: '6:00-22:00',
    vehicleRestriction: '所有货车',
    note: '步行街区域',
    polygon: [[24.5250, 117.6300], [24.5250, 117.6500], [24.5210, 117.6500], [24.5210, 117.6300]]
  },
  {
    id: 'RZ04',
    name: '漳州一中周边500米',
    timeRestriction: '6:30-8:30, 16:30-18:30',
    vehicleRestriction: '所有货车',
    note: '学校区域',
    polygon: [[24.5100, 117.6350], [24.5100, 117.6450], [24.5020, 117.6450], [24.5020, 117.6350]]
  }
]

// 主要道路数据 - 完全照搬原项目
const ROADS = [
  { name: '新华路', coordinates: [[24.5180, 117.6100], [24.5180, 117.6700]] },
  { name: '胜利路', coordinates: [[24.5220, 117.6100], [24.5220, 117.6600]] },
  { name: '延安路', coordinates: [[24.5250, 117.6380], [24.4950, 117.6380]] },
  { name: '南昌路', coordinates: [[24.5050, 117.6200], [24.5050, 117.6550]] },
  { name: '龙文大道', coordinates: [[24.5150, 117.6650], [24.5150, 117.7100]] },
  { name: '腾飞路', coordinates: [[24.5100, 117.6700], [24.4850, 117.6800]] },
  { name: '瑞京路', coordinates: [[24.5050, 117.6450], [24.4950, 117.6650]] },
  { name: '漳华路', coordinates: [[24.4950, 117.6350], [24.4850, 117.6600]] },
  { name: '水仙大街', coordinates: [[24.4850, 117.6900], [24.4850, 117.7100]] },
  { name: '九龙大道', coordinates: [[24.5100, 117.6500], [24.4900, 117.6500]] }
]

// 预设客户数据
const PRESET_CUSTOMERS = [
  { id: 'A01', name: '鲜美生活超市（新华店）', type: '生鲜超市', address: '新华西路126号', region: '芗城北', position: [24.5180, 117.6280], timeWindow: { start: '06:00', end: '08:00' }, urgency: '紧急', dailyOrders: 15 },
  { id: 'A02', name: '闽南人家酒楼', type: '高端餐厅', address: '延安北路88号', region: '芗城北', position: [24.5130, 117.6200], timeWindow: { start: '09:00', end: '11:00' }, urgency: '一般', dailyOrders: 12 },
  { id: 'A03', name: '绿叶菜馆', type: '餐饮店', address: '胜利东路256号', region: '芗城北', position: [24.5240, 117.6330], timeWindow: { start: '07:00', end: '09:00' }, urgency: '紧急', dailyOrders: 8 },
  { id: 'A04', name: '佳乐福超市（丹霞店）', type: '生鲜超市', address: '丹霞路45号', region: '芗城北', position: [24.5270, 117.6160], timeWindow: { start: '06:30', end: '08:30' }, urgency: '紧急', dailyOrders: 20 },
  { id: 'A05', name: '漳州宾馆', type: '星级酒店', address: '胜利西路1号', region: '芗城北', position: [24.5160, 117.6140], timeWindow: { start: '08:00', end: '10:00' }, urgency: '一般', dailyOrders: 18 },
  { id: 'B01', name: '永辉超市（南昌路店）', type: '生鲜超市', address: '南昌路168号', region: '芗城南', position: [24.4980, 117.6350], timeWindow: { start: '06:00', end: '07:30' }, urgency: '紧急', dailyOrders: 25 },
  { id: 'B02', name: '海鲜坊', type: '餐饮店', address: '九龙大道56号', region: '芗城南', position: [24.4940, 117.6260], timeWindow: { start: '10:00', end: '12:00' }, urgency: '一般', dailyOrders: 10 },
  { id: 'B03', name: '学府餐厅', type: '高校食堂', address: '漳州师院内', region: '芗城南', position: [24.5090, 117.6360], timeWindow: { start: '06:00', end: '07:00' }, urgency: '最紧急', dailyOrders: 30 },
  { id: 'B04', name: '万达广场餐饮区', type: '餐饮连锁', address: '南昌路万达广场B1', region: '芗城南', position: [24.4980, 117.6380], timeWindow: { start: '09:00', end: '11:00' }, urgency: '一般', dailyOrders: 22 },
  { id: 'B05', name: '金海岸大酒店', type: '星级酒店', address: '瑞京路99号', region: '芗城南', position: [24.5120, 117.6200], timeWindow: { start: '08:00', end: '10:00' }, urgency: '一般', dailyOrders: 15 },
  { id: 'B06', name: '农贸市场批发商（老陈）', type: '批发商', address: '漳华路农贸市场', region: '芗城南', position: [24.5120, 117.6410], timeWindow: { start: '05:30', end: '06:30' }, urgency: '最紧急', dailyOrders: 50 },
  { id: 'C01', name: '蓝田社区生鲜店', type: '社区店', address: '蓝田镇迎宾路12号', region: '龙文西', position: [24.5080, 117.6550], timeWindow: { start: '07:00', end: '09:00' }, urgency: '紧急', dailyOrders: 8 },
  { id: 'C02', name: '龙文实验小学食堂', type: '学校食堂', address: '龙文大道156号', region: '龙文西', position: [24.5230, 117.6600], timeWindow: { start: '06:30', end: '07:30' }, urgency: '最紧急', dailyOrders: 20 },
  { id: 'C03', name: '朝阳社区便利店', type: '社区店', address: '朝阳路78号', region: '龙文西', position: [24.5020, 117.6530], timeWindow: { start: '08:00', end: '10:00' }, urgency: '灵活', dailyOrders: 6 },
  { id: 'C04', name: '龙文区政府食堂', type: '机关食堂', address: '龙文大道1号', region: '龙文西', position: [24.5200, 117.6680], timeWindow: { start: '07:00', end: '08:00' }, urgency: '紧急', dailyOrders: 25 },
  { id: 'C05', name: '东方明珠酒店', type: '商务酒店', address: '腾飞路188号', region: '龙文西', position: [24.5190, 117.6720], timeWindow: { start: '09:00', end: '11:00' }, urgency: '一般', dailyOrders: 12 },
  { id: 'D01', name: '工业园区员工食堂A', type: '企业食堂', address: '蓝田工业园A区', region: '龙文东', position: [24.5090, 117.7090], timeWindow: { start: '06:00', end: '07:00' }, urgency: '最紧急', dailyOrders: 35 },
  { id: 'D02', name: '工业园区员工食堂B', type: '企业食堂', address: '蓝田工业园B区', region: '龙文东', position: [24.5050, 117.6970], timeWindow: { start: '06:30', end: '07:30' }, urgency: '最紧急', dailyOrders: 30 },
  { id: 'D03', name: '正新鸡排（龙文店）', type: '餐饮连锁', address: '水仙大街66号', region: '龙文东', position: [24.5160, 117.6990], timeWindow: { start: '10:00', end: '14:00' }, urgency: '灵活', dailyOrders: 5 },
  { id: 'D04', name: '沃尔玛（龙文店）', type: '大型超市', address: '水仙大街128号', region: '龙文东', position: [24.5170, 117.6970], timeWindow: { start: '07:00', end: '09:00' }, urgency: '紧急', dailyOrders: 28 }
]

// POI兴趣点数据 - 照搬原项目
const POI_DATA = [
  { type: 'school', name: '漳州一中', position: [24.5060, 117.6400], icon: '🏫' },
  { type: 'school', name: '漳州师院', position: [24.4980, 117.6350], icon: '🏫' },
  { type: 'school', name: '龙文实验小学', position: [24.5080, 117.6750], icon: '🏫' },
  { type: 'government', name: '芗城区政府', position: [24.5180, 117.6280], icon: '🏛️' },
  { type: 'government', name: '龙文区政府', position: [24.5120, 117.6680], icon: '🏛️' },
  { type: 'hospital', name: '漳州市医院', position: [24.5150, 117.6320], icon: '🏥' },
  { type: 'mall', name: '万达广场', position: [24.5030, 117.6380], icon: '🏬' },
  { type: 'station', name: '漳州火车站', position: [24.5200, 117.6080], icon: '🚉' },
  { type: 'market', name: '漳华路农贸市场', position: [24.4920, 117.6450], icon: '🏪' }
]

// 标准答案拥堵路段数据 - 完全照搬原项目 data.js
const ANSWER_CONGESTION_SEGMENTS = {
  morning: [
    { id: 'CS01', name: '胜利东路', coordinates: [[24.5220, 117.6380], [24.5220, 117.6550]] },
    { id: 'CS02', name: '新华西路', coordinates: [[24.5180, 117.6200], [24.5180, 117.6350]] },
    { id: 'CS03', name: '腾飞路', coordinates: [[24.5050, 117.6700], [24.4900, 117.6800]] },
    { id: 'CS04', name: '延安南路', coordinates: [[24.5100, 117.6380], [24.5020, 117.6380]] },
    { id: 'CS05', name: '瑞京路', coordinates: [[24.5020, 117.6500], [24.5020, 117.6600]] }
  ],
  evening: [
    { id: 'CS06', name: '胜利西路', coordinates: [[24.5190, 117.6100], [24.5190, 117.6200]] },
    { id: 'CS07', name: '新华东路', coordinates: [[24.5180, 117.6550], [24.5180, 117.6700]] },
    { id: 'CS08', name: '龙文大道', coordinates: [[24.5080, 117.6700], [24.5080, 117.6900]] },
    { id: 'CS09', name: '南昌路', coordinates: [[24.5050, 117.6280], [24.5050, 117.6500]] },
    { id: 'CS10', name: '漳华路', coordinates: [[24.4920, 117.6400], [24.4920, 117.6550]] }
  ]
}

// ============ 热力图数据生成 - 根据文档真实数据 ============

// 路段数据定义
const CONGESTION_ROADS = {
  // 早高峰路段（7:00-9:00）
  morning: [
    { name: '胜利东路', start: [24.5130, 117.6450], end: [24.5130, 117.6550], level: 'severe' }, // 严重拥堵
    { name: '新华西路', start: [24.5150, 117.6250], end: [24.5150, 117.6400], level: 'moderate' }, // 拥堵
    { name: '腾飞路', start: [24.5050, 117.6650], end: [24.5050, 117.6800], level: 'moderate' }, // 拥堵
    { name: '延安南路', start: [24.5050, 117.6400], end: [24.4950, 117.6400], level: 'severe' }, // 严重拥堵
    { name: '瑞京路', start: [24.4980, 117.6500], end: [24.4980, 117.6650], level: 'light' } // 缓行
  ],
  // 晚高峰路段（17:00-19:00）
  evening: [
    { name: '胜利西路', start: [24.5130, 117.6200], end: [24.5130, 117.6350], level: 'severe' }, // 严重拥堵
    { name: '新华东路', start: [24.5150, 117.6450], end: [24.5150, 117.6600], level: 'moderate' }, // 拥堵
    { name: '龙文大道', start: [24.5080, 117.6700], end: [24.5080, 117.6900], level: 'moderate' }, // 拥堵
    { name: '南昌路', start: [24.5000, 117.6400], end: [24.5000, 117.6550], level: 'light' }, // 缓行
    { name: '漳华路', start: [24.4900, 117.6650], end: [24.4900, 117.6850], level: 'moderate' } // 拥堵
  ]
}

// 拥堵等级权重
const CONGESTION_WEIGHTS = {
  severe: 1.0,    // 严重拥堵 - 红色
  moderate: 0.7,  // 拥堵 - 橙色
  light: 0.4      // 缓行 - 黄色
}

const generatePointsAlongLine = (start, end, numPoints, weight) => {
  const points = []
  for (let i = 0; i <= numPoints; i++) {
    const t = i / numPoints
    const lat = start[0] + (end[0] - start[0]) * t
    const lng = start[1] + (end[1] - start[1]) * t
    // 添加一些随机偏移使热力图更自然
    const offsetLat = (Math.random() - 0.5) * 0.0008
    const offsetLng = (Math.random() - 0.5) * 0.0008
    points.push([lat + offsetLat, lng + offsetLng, weight])
  }
  return points
}

// 根据时间生成拥堵路段数据
const generateCongestionPoints = (hour) => {
  let points = []

  // 计算早高峰和晚高峰的强度系数
  let morningFactor = 0
  let eveningFactor = 0

  // 早高峰 7:00-9:00，峰值在 8:00
  if (hour >= 6 && hour <= 10) {
    if (hour < 7) morningFactor = (hour - 6) * 0.3  // 6-7点逐渐上升
    else if (hour < 8) morningFactor = 0.3 + (hour - 7) * 0.7  // 7-8点快速上升到峰值
    else if (hour < 9) morningFactor = 1.0 - (hour - 8) * 0.3  // 8-9点开始下降
    else morningFactor = 0.7 - (hour - 9) * 0.7  // 9-10点逐渐恢复
  }

  // 晚高峰 17:00-19:00，峰值在 18:00
  if (hour >= 16 && hour <= 20) {
    if (hour < 17) eveningFactor = (hour - 16) * 0.3  // 16-17点逐渐上升
    else if (hour < 18) eveningFactor = 0.3 + (hour - 17) * 0.7  // 17-18点快速上升到峰值
    else if (hour < 19) eveningFactor = 1.0 - (hour - 18) * 0.3  // 18-19点开始下降
    else eveningFactor = 0.7 - (hour - 19) * 0.7  // 19-20点逐渐恢复
  }

  // 生成早高峰路段热力点
  if (morningFactor > 0.05) {
    CONGESTION_ROADS.morning.forEach(road => {
      const weight = CONGESTION_WEIGHTS[road.level] * morningFactor
      const numPoints = Math.ceil(20 * morningFactor)
      points = points.concat(generatePointsAlongLine(road.start, road.end, numPoints, weight))
      // 添加路段周围的扩散点
      const offset = 0.002
      points = points.concat(generatePointsAlongLine(
        [road.start[0] + offset, road.start[1]],
        [road.end[0] + offset, road.end[1]],
        Math.ceil(numPoints * 0.6),
        weight * 0.6
      ))
      points = points.concat(generatePointsAlongLine(
        [road.start[0] - offset, road.start[1]],
        [road.end[0] - offset, road.end[1]],
        Math.ceil(numPoints * 0.6),
        weight * 0.6
      ))
    })
  }

  // 生成晚高峰路段热力点
  if (eveningFactor > 0.05) {
    CONGESTION_ROADS.evening.forEach(road => {
      const weight = CONGESTION_WEIGHTS[road.level] * eveningFactor
      const numPoints = Math.ceil(20 * eveningFactor)
      points = points.concat(generatePointsAlongLine(road.start, road.end, numPoints, weight))
      // 添加路段周围的扩散点
      const offset = 0.002
      points = points.concat(generatePointsAlongLine(
        [road.start[0] + offset, road.start[1]],
        [road.end[0] + offset, road.end[1]],
        Math.ceil(numPoints * 0.6),
        weight * 0.6
      ))
      points = points.concat(generatePointsAlongLine(
        [road.start[0] - offset, road.start[1]],
        [road.end[0] - offset, road.end[1]],
        Math.ceil(numPoints * 0.6),
        weight * 0.6
      ))
    })
  }

  // 添加一些基础背景拥堵（模拟正常交通流）
  const baseFactor = 0.1
  const baseRoads = [
    { start: [24.5100, 117.6350], end: [24.5100, 117.6500] },
    { start: [24.5050, 117.6550], end: [24.5050, 117.6700] },
    { start: [24.4950, 117.6450], end: [24.4950, 117.6600] }
  ]
  baseRoads.forEach(road => {
    points = points.concat(generatePointsAlongLine(road.start, road.end, 8, baseFactor))
  })

  return points
}

// 获取当前时段的拥堵信息（用于状态栏显示）
const getCongestionStatus = (hour) => {
  if (hour >= 7 && hour < 9) return { period: '早高峰', level: '拥堵' }
  if (hour >= 17 && hour < 19) return { period: '晚高峰', level: '拥堵' }
  if ((hour >= 6 && hour < 7) || (hour >= 9 && hour < 10)) return { period: '高峰过渡', level: '缓行' }
  if ((hour >= 16 && hour < 17) || (hour >= 19 && hour < 20)) return { period: '高峰过渡', level: '缓行' }
  return { period: '平峰时段', level: '畅通' }
}

// ============ 响应式状态 ============

const mapContainer = ref(null)
const customerListEl = ref(null)
let map = null
let heatmapLayer = null
let depotMarker = null
let customerMarkersLayer = null
let restrictionPolygonsLayer = null
let annotationsLayer = null
let answerLayer = null
let poiLayer = null

// 客户数据
const customers = ref([])
const selectedCustomerIds = ref(new Set())
const markedCustomers = ref([])
const activeRegion = ref('all')
const searchText = ref('')

// 时间控制
const currentHour = ref(8)
const isPlaying = ref(false)
const playSpeed = ref(1)
let playInterval = null
const startTime = ref(Date.now())

// 工具状态
const currentTool = ref(null)
let drawingPoints = []
let tempLayer = null
let pointMarkers = [] // 存储绘制点的标记

// 绘制点数量（响应式）
const drawingPointCount = ref(0)

// 绘图操作浮窗
const drawingPopup = ref({
  visible: false,
  x: 0,
  y: 0
})

// 图层控制
const layerControlExpanded = ref(true)
const layers = ref({
  heatmap: true,
  restriction: true,
  poi: false,
  annotations: true,
  answer: false
})

// 标注数据
const annotations = ref({
  restrictionZones: [],
  congestionSegments: []
})
const annotationHistory = ref([])

// UI状态
const statusText = ref('就绪 - 点击"加载预设数据"开始')
const mouseCoord = ref(null)
const helpModalVisible = ref(false)
const validationModalVisible = ref(false)
const validationFeedback = ref([])

// ============ 计算属性 ============

const filteredCustomers = computed(() => {
  let result = customers.value
  if (activeRegion.value !== 'all') {
    result = result.filter(c => c.region === activeRegion.value)
  }
  if (searchText.value) {
    const search = searchText.value.toLowerCase()
    result = result.filter(c =>
      c.id.toLowerCase().includes(search) ||
      c.name.toLowerCase().includes(search)
    )
  }
  return result
})

const isAllSelected = computed(() => {
  return filteredCustomers.value.length > 0 &&
    filteredCustomers.value.every(c => selectedCustomerIds.value.has(c.id))
})

const isPartialSelected = computed(() => {
  const selected = filteredCustomers.value.filter(c => selectedCustomerIds.value.has(c.id))
  return selected.length > 0 && selected.length < filteredCustomers.value.length
})

const taskProgress = computed(() => ({
  zones: annotations.value.restrictionZones.length,
  segments: annotations.value.congestionSegments.length,
  customers: customers.value.length,
  timeWindows: customers.value.filter(c => c.timeWindow?.start && c.timeWindow?.end).length
}))

const overallProgress = computed(() => {
  const total = 4 + 10 + 20 + 20
  const done = Math.min(taskProgress.value.zones, 4) +
               Math.min(taskProgress.value.segments, 10) +
               Math.min(taskProgress.value.customers, 20) +
               Math.min(taskProgress.value.timeWindows, 20)
  return Math.round(done / total * 100)
})

const validationScore = computed(() => {
  return Math.round(
    Math.min(taskProgress.value.zones, 4) / 4 * 25 +
    Math.min(taskProgress.value.segments, 10) / 10 * 25 +
    Math.min(taskProgress.value.customers, 20) / 20 * 25 +
    Math.min(taskProgress.value.timeWindows, 20) / 20 * 25
  )
})

const scoreRating = computed(() => {
  if (validationScore.value >= 90) return '优秀'
  if (validationScore.value >= 80) return '良好'
  if (validationScore.value >= 60) return '及格'
  return '需改进'
})

const scoreRatingColor = computed(() => {
  if (validationScore.value >= 90) return '#00AA00'
  if (validationScore.value >= 80) return '#66CC66'
  if (validationScore.value >= 60) return '#FFCC00'
  return '#FF6B6B'
})

const formatElapsedTime = computed(() => {
  const elapsed = Math.floor((Date.now() - startTime.value) / 1000)
  const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0')
  const seconds = (elapsed % 60).toString().padStart(2, '0')
  return `${minutes}:${seconds}`
})

// ============ 方法 ============

const formatTime = (hour) => {
  const h = Math.floor(hour)
  const m = Math.round((hour % 1) * 60)
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
}

const getUrgencyClass = (urgency) => {
  const map = { '最紧急': 'critical', '紧急': 'urgent', '一般': 'normal', '灵活': 'flexible' }
  return map[urgency] || 'normal'
}

const getUrgencyColor = (urgency) => {
  const colors = { '最紧急': '#E53935', '紧急': '#FB8C00', '一般': '#43A047', '灵活': '#1E88E5' }
  return colors[urgency] || '#666'
}

// 初始化地图
const initMap = () => {
  map = L.map(mapContainer.value, {
    center: MAP_CONFIG.center,
    zoom: MAP_CONFIG.zoom,
    minZoom: MAP_CONFIG.minZoom,
    maxZoom: MAP_CONFIG.maxZoom,
    zoomControl: false
  })

  // 使用本地离线瓦片（动态路径适配开发/生产环境）
  const tileUrl = import.meta.env.BASE_URL + 'tiles/{z}/{x}/{y}.png'
  L.tileLayer(tileUrl, {
    attribution: '&copy; OpenStreetMap (离线)',
    maxZoom: 16,
    minZoom: 12,
    // 当瓦片加载失败时显示灰色背景
    errorTileUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN88P9/PQAJrwN7kzaWbwAAAABJRU5ErkJggg=='
  }).addTo(map)

  // 初始化图层组
  customerMarkersLayer = L.layerGroup().addTo(map)
  restrictionPolygonsLayer = L.layerGroup().addTo(map)
  annotationsLayer = L.layerGroup().addTo(map)

  // 鼠标事件
  map.on('mousemove', (e) => {
    mouseCoord.value = e.latlng
  })

  map.on('click', handleMapClick)
  map.on('dblclick', handleMapDblClick)

  // 初始化各图层
  initHeatmap()
  initRestrictionZones()
  initDepot()
}

// 初始化热力图
const initHeatmap = () => {
  updateHeatmap()
}

const updateHeatmap = () => {
  if (heatmapLayer) {
    map.removeLayer(heatmapLayer)
  }

  if (!layers.value.heatmap) return

  // 使用正确的时间相关拥堵数据生成函数
  const heatData = generateCongestionPoints(currentHour.value)

  heatmapLayer = L.heatLayer(heatData, {
    radius: 25,
    blur: 15,
    maxZoom: 17,
    minOpacity: 0.4,
    gradient: {
      0.0: '#00AA00',
      0.3: '#66CC66',
      0.5: '#FFCC00',
      0.7: '#FF8C00',
      0.85: '#FF4500',
      1.0: '#CC0000'
    }
  }).addTo(map)
}

// 初始化禁行区
const initRestrictionZones = () => {
  if (!layers.value.restriction) return

  restrictionPolygonsLayer.clearLayers()

  restrictionZones.forEach(zone => {
    const polygon = L.polygon(zone.polygon, {
      color: '#9933FF',
      weight: 2,
      dashArray: '8, 4',
      fillColor: '#9933FF',
      fillOpacity: 0.15
    })

    polygon.bindPopup(`
      <div style="min-width: 200px;">
        <h4 style="margin: 0 0 8px 0; color: #9933FF;">${zone.id} - ${zone.name}</h4>
        <p style="margin: 4px 0;"><strong>限行时段：</strong>${zone.timeRestriction}</p>
        <p style="margin: 4px 0;"><strong>限制车型：</strong>${zone.vehicleRestriction}</p>
        <p style="margin: 4px 0; color: #666;">${zone.note}</p>
      </div>
    `)

    restrictionPolygonsLayer.addLayer(polygon)
  })
}

// 初始化配送中心
const initDepot = () => {
  if (!layers.value.depot) return

  if (depotMarker) {
    map.removeLayer(depotMarker)
  }

  const depotIcon = L.divIcon({
    className: 'depot-marker',
    html: `<div style="
      width: 40px; height: 40px;
      background: linear-gradient(135deg, #1a73e8, #0d47a1);
      border: 3px solid #fff;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      color: #fff; font-weight: bold; font-size: 12px;
      box-shadow: 0 3px 10px rgba(0,0,0,0.4);
    ">DC</div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20]
  })

  depotMarker = L.marker(DEPOT.position, { icon: depotIcon })
    .addTo(map)
    .bindPopup(`
      <div style="min-width: 180px;">
        <h4 style="margin: 0 0 8px 0; color: #1a73e8;">${DEPOT.name}</h4>
        <p style="margin: 4px 0;">${DEPOT.address}</p>
        <p style="margin: 4px 0;">运营时间：05:30-20:00</p>
      </div>
    `)
}

// ============ 地址识别函数 ============

// 根据地址识别经纬度和区域
const geocodeAddress = (address) => {
  if (!address || address.trim() === '') {
    return null
  }

  const addr = address.trim()
  let bestMatch = null
  let bestMatchLength = 0

  // 遍历地址数据库查找最佳匹配
  for (const [keyword, data] of Object.entries(ADDRESS_DATABASE)) {
    if (addr.includes(keyword) && keyword.length > bestMatchLength) {
      bestMatch = data
      bestMatchLength = keyword.length
    }
  }

  if (bestMatch) {
    // 根据门牌号微调坐标
    const numberMatch = addr.match(/(\d+)号?/)
    let latOffset = 0
    let lngOffset = 0

    if (numberMatch) {
      const num = parseInt(numberMatch[1])
      // 门牌号影响坐标微调（模拟沿街道分布）
      latOffset = (num % 100) * 0.00005 - 0.0025
      lngOffset = (num % 50) * 0.0001 - 0.0025
    }

    return {
      lat: bestMatch.lat + latOffset + (Math.random() - 0.5) * 0.002,
      lng: bestMatch.lng + lngOffset + (Math.random() - 0.5) * 0.002,
      region: bestMatch.region,
      confidence: 'high'
    }
  }

  // 尝试通过区域关键词识别
  for (const [region, center] of Object.entries(REGION_CENTERS)) {
    if (addr.includes(region.substring(0, 2))) {
      return {
        lat: center.lat + (Math.random() - 0.5) * 0.01,
        lng: center.lng + (Math.random() - 0.5) * 0.01,
        region: region,
        confidence: 'medium'
      }
    }
  }

  // 无法识别，返回null
  return null
}

// ============ 数据导入函数 ============

// 下载Excel模板
const downloadTemplate = () => {
  try {
    // 创建工作簿
    const wb = XLSX.utils.book_new()

    // 创建数据（表头 + 示例数据）
    const wsData = [
      TEMPLATE_HEADERS,
      ...TEMPLATE_EXAMPLE,
      // 空行供学生填写
      [], [], [], [], [], [], [], [], [], [],
      [], [], [], [], [], [], [], [], [], []
    ]

    // 创建工作表
    const ws = XLSX.utils.aoa_to_sheet(wsData)

    // 设置列宽
    ws['!cols'] = [
      { wch: 10 },  // 客户编号
      { wch: 25 },  // 客户名称
      { wch: 12 },  // 客户类型
      { wch: 20 },  // 地址
      { wch: 10 },  // 区域
      { wch: 10 },  // 纬度
      { wch: 10 },  // 经度
      { wch: 12 },  // 收货开始时间
      { wch: 12 },  // 收货结束时间
      { wch: 10 },  // 紧迫等级
      { wch: 10 },  // 日均订单
      { wch: 20 }   // 特殊要求
    ]

    // 添加说明工作表
    const instructionData = [
      ['客户分布表填写说明'],
      [],
      ['字段名', '说明', '示例', '是否必填'],
      ['客户编号', '唯一标识，建议用字母+数字组合', 'A01, B02, C03', '是'],
      ['客户名称', '客户全称', '鲜美生活超市（新华店）', '是'],
      ['客户类型', '生鲜超市/餐饮店/星级酒店/学校食堂/企业食堂/社区店/批发商等', '生鲜超市', '是'],
      ['地址', '详细地址', '新华西路126号', '是'],
      ['区域', '芗城北/芗城南/龙文西/龙文东', '芗城北', '是'],
      ['纬度', '地理坐标纬度，范围24.45-24.58', '24.5180', '是'],
      ['经度', '地理坐标经度，范围117.58-117.75', '117.6280', '是'],
      ['收货开始时间', '格式HH:MM', '06:00', '是'],
      ['收货结束时间', '格式HH:MM', '08:00', '是'],
      ['紧迫等级', '最紧急/紧急/一般/灵活', '紧急', '是'],
      ['日均订单', '每日平均订单数量', '15', '是'],
      ['特殊要求', '配送特殊要求说明', '须在早市前送达', '否'],
      [],
      ['注意事项：'],
      ['1. 请勿修改表头行'],
      ['2. 示例数据可以删除或修改'],
      ['3. 经纬度可通过百度/高德地图坐标拾取器获取'],
      ['4. 至少填写10个客户数据'],
      ['5. 区域必须是：芗城北、芗城南、龙文西、龙文东 之一']
    ]

    const wsInstruction = XLSX.utils.aoa_to_sheet(instructionData)
    wsInstruction['!cols'] = [
      { wch: 15 }, { wch: 45 }, { wch: 25 }, { wch: 10 }
    ]

    // 添加工作表到工作簿
    XLSX.utils.book_append_sheet(wb, ws, '客户数据')
    XLSX.utils.book_append_sheet(wb, wsInstruction, '填写说明')

    // 下载文件
    XLSX.writeFile(wb, '客户分布表模板.xlsx')

    ElMessage.success('模板已下载，请按说明填写后上传')
  } catch (error) {
    console.error('下载模板失败:', error)
    ElMessage.error('模板下载失败，请重试')
  }
}

// 处理文件上传
const handleFileUpload = (event) => {
  const file = event.target.files[0]
  if (!file) return

  // 检查文件类型
  const validTypes = ['.xlsx', '.xls', '.csv']
  const fileExt = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()
  if (!validTypes.includes(fileExt)) {
    ElMessage.error('请上传Excel文件（.xlsx/.xls）或CSV文件')
    return
  }

  ElMessage.info('正在解析文件...')

  const reader = new FileReader()
  reader.onload = function(e) {
    try {
      const data = new Uint8Array(e.target.result)
      const workbook = XLSX.read(data, { type: 'array' })

      // 获取第一个工作表
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
      const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 })

      // 解析并验证数据
      const result = parseCustomerData(jsonData)

      if (result.success) {
        // 更新客户数据
        customers.value = result.customers
        statusText.value = `已导入 ${result.customers.length} 个客户`
        ElMessage.success(`成功导入 ${result.customers.length} 个客户`)
      } else {
        ElMessage.error(`导入失败: ${result.error}`)
      }
    } catch (error) {
      console.error('解析文件失败:', error)
      ElMessage.error('文件解析失败，请检查文件格式')
    }
  }

  reader.readAsArrayBuffer(file)

  // 重置文件输入，允许再次选择同一文件
  event.target.value = ''
}

// 解析客户数据
const parseCustomerData = (jsonData) => {
  if (!jsonData || jsonData.length < 2) {
    return { success: false, error: '文件为空或格式不正确' }
  }

  // 检查表头
  const headers = jsonData[0]
  const requiredHeaders = ['客户编号', '客户名称', '地址']
  for (const h of requiredHeaders) {
    if (!headers.includes(h)) {
      return { success: false, error: `缺少必要列: ${h}` }
    }
  }

  // 创建列索引映射
  const colIndex = {}
  TEMPLATE_HEADERS.forEach((h) => {
    const idx = headers.indexOf(h)
    if (idx !== -1) colIndex[h] = idx
  })

  const parsedCustomers = []
  const errors = []

  // 解析每行数据（跳过表头）
  for (let i = 1; i < jsonData.length; i++) {
    const row = jsonData[i]

    // 跳过空行
    if (!row || row.length === 0 || !row[colIndex['客户编号']]) {
      continue
    }

    // 提取基础数据
    const id = String(row[colIndex['客户编号']] || '').trim()
    const name = String(row[colIndex['客户名称']] || '').trim()
    const address = String(row[colIndex['地址']] || '').trim()

    // 验证必填字段
    if (!id) {
      errors.push(`第${i + 1}行: 客户编号不能为空`)
      continue
    }
    if (!name) {
      errors.push(`第${i + 1}行: 客户名称不能为空`)
      continue
    }

    // 获取坐标和区域
    let lat = parseFloat(row[colIndex['纬度']])
    let lng = parseFloat(row[colIndex['经度']])
    let region = String(row[colIndex['区域']] || '').trim()

    // 如果坐标为空或无效，尝试从地址识别
    if (!lat || !lng || isNaN(lat) || isNaN(lng)) {
      const geoResult = geocodeAddress(address)
      if (geoResult) {
        lat = geoResult.lat
        lng = geoResult.lng
        if (!region) region = geoResult.region
      } else {
        // 使用区域中心作为默认值
        const validRegion = region || '芗城北'
        const center = REGION_CENTERS[validRegion] || REGION_CENTERS['芗城北']
        lat = center.lat + (Math.random() - 0.5) * 0.01
        lng = center.lng + (Math.random() - 0.5) * 0.01
        if (!region) region = validRegion
      }
    }

    // 验证坐标范围
    if (lat < 24.45 || lat > 24.58 || lng < 117.58 || lng > 117.75) {
      errors.push(`第${i + 1}行: 坐标超出漳州市范围`)
      continue
    }

    // 验证区域
    const validRegions = ['芗城北', '芗城南', '龙文西', '龙文东']
    if (!validRegions.includes(region)) {
      region = '芗城北'
    }

    // 验证紧迫等级
    let urgency = String(row[colIndex['紧迫等级']] || '一般').trim()
    const validUrgency = ['最紧急', '紧急', '一般', '灵活']
    if (!validUrgency.includes(urgency)) {
      urgency = '一般'
    }

    const customer = {
      id: id,
      name: name,
      type: String(row[colIndex['客户类型']] || '生鲜超市').trim(),
      address: address,
      region: region,
      position: [lat, lng],
      timeWindow: {
        start: row[colIndex['收货开始时间']] ? String(row[colIndex['收货开始时间']]).trim() : '',
        end: row[colIndex['收货结束时间']] ? String(row[colIndex['收货结束时间']]).trim() : ''
      },
      urgency: urgency,
      dailyOrders: parseInt(row[colIndex['日均订单']]) || 10
    }

    // 检查重复ID
    const existingCustomer = parsedCustomers.find(c => c.id === id)
    if (existingCustomer) {
      errors.push(`第${i + 1}行: 客户编号 "${id}" 重复，已跳过`)
      continue
    }

    parsedCustomers.push(customer)
  }

  if (parsedCustomers.length === 0) {
    return { success: false, error: '没有有效的客户数据' }
  }

  if (errors.length > 0) {
    console.warn('导入警告:', errors)
    // 显示重复ID警告
    const duplicateWarnings = errors.filter(e => e.includes('重复'))
    if (duplicateWarnings.length > 0) {
      ElMessage.warning(`发现 ${duplicateWarnings.length} 个重复的客户编号已被跳过`)
    }
  }

  return { success: true, customers: parsedCustomers, warnings: errors }
}

// 清空所有客户
const clearAllCustomers = () => {
  if (customers.value.length === 0) {
    ElMessage.warning('没有客户数据可清空')
    return
  }

  if (!confirm(`确定要清空全部 ${customers.value.length} 个客户数据吗？此操作不可恢复！`)) {
    return
  }

  // 清空客户数据
  customers.value = []

  // 清空标注数据
  markedCustomers.value = []
  selectedCustomerIds.value = new Set()

  // 清空地图上的客户标记
  if (customerMarkersLayer) {
    customerMarkersLayer.clearLayers()
  }

  statusText.value = '已清空所有客户数据'
  ElMessage.success('已清空所有客户数据')
}

// ============ 手动录入功能 ============

// 手动录入弹窗状态
const manualEntryModalVisible = ref(false)
const editingCustomerId = ref(null) // 正在编辑的客户ID
const manualEntryForm = ref({
  id: '',
  name: '',
  type: '生鲜超市',
  address: '',
  region: '芗城北',
  lat: '',
  lng: '',
  timeStart: '',
  timeEnd: '',
  urgency: '一般',
  dailyOrders: 10
})
const geoStatusText = ref('')
const geoStatusClass = ref('')

// 打开手动录入弹窗
const openManualEntryModal = () => {
  // 重置表单
  editingCustomerId.value = null
  manualEntryForm.value = {
    id: '',
    name: '',
    type: '生鲜超市',
    address: '',
    region: '芗城北',
    lat: '',
    lng: '',
    timeStart: '',
    timeEnd: '',
    urgency: '一般',
    dailyOrders: 10
  }
  geoStatusText.value = '输入地址后自动识别坐标和区域'
  geoStatusClass.value = ''
  manualEntryModalVisible.value = true
}

// 打开编辑客户弹窗
const openEditCustomerModal = (customer) => {
  editingCustomerId.value = customer.id
  manualEntryForm.value = {
    id: customer.id,
    name: customer.name,
    type: customer.type || '生鲜超市',
    address: customer.address || '',
    region: customer.region || '芗城北',
    lat: customer.position ? customer.position[0].toFixed(4) : '',
    lng: customer.position ? customer.position[1].toFixed(4) : '',
    timeStart: customer.timeWindow?.start || '',
    timeEnd: customer.timeWindow?.end || '',
    urgency: customer.urgency || '一般',
    dailyOrders: customer.dailyOrders || 10
  }
  geoStatusText.value = `当前位置: ${customer.region}`
  geoStatusClass.value = 'success'
  manualEntryModalVisible.value = true
}

// 关闭手动录入/编辑弹窗
const closeManualEntryModal = () => {
  manualEntryModalVisible.value = false
  editingCustomerId.value = null
}

// 删除客户
const deleteCustomer = (customerId) => {
  if (!confirm(`确定要删除客户 ${customerId} 吗？`)) return

  const index = customers.value.findIndex(c => c.id === customerId)
  if (index !== -1) {
    customers.value.splice(index, 1)
    selectedCustomerIds.value.delete(customerId)
    // 如果已标注，也要移除标注
    const markIndex = markedCustomers.value.indexOf(customerId)
    if (markIndex !== -1) {
      markedCustomers.value.splice(markIndex, 1)
      // TODO: 移除地图上的标记
    }
    ElMessage.success(`已删除客户 ${customerId}`)
  }
}

// 地址输入时自动识别
const onAddressInput = () => {
  const address = manualEntryForm.value.address.trim()
  if (address.length < 3) return

  const result = geocodeAddress(address)

  if (result) {
    manualEntryForm.value.lat = result.lat.toFixed(4)
    manualEntryForm.value.lng = result.lng.toFixed(4)
    manualEntryForm.value.region = result.region
    geoStatusText.value = `已识别: ${result.region} (${result.confidence === 'high' ? '精确' : '估算'})`
    geoStatusClass.value = 'success'
  } else {
    geoStatusText.value = '无法识别地址，请手动填写坐标'
    geoStatusClass.value = 'warning'
  }
}

// 添加单个客户
const addManualCustomer = () => {
  const form = manualEntryForm.value
  const isEditing = editingCustomerId.value !== null

  // 验证必填字段
  if (!form.id.trim()) {
    ElMessage.warning('请输入客户编号')
    return
  }
  if (!form.name.trim()) {
    ElMessage.warning('请输入客户名称')
    return
  }
  if (!form.address.trim()) {
    ElMessage.warning('请输入详细地址')
    return
  }

  // 检查编号是否重复（仅新增时检查）
  if (!isEditing) {
    const exists = customers.value.find(c => c.id === form.id.trim())
    if (exists) {
      ElMessage.warning('客户编号已存在')
      return
    }
  }

  // 获取坐标
  let lat = parseFloat(form.lat)
  let lng = parseFloat(form.lng)
  let region = form.region

  // 如果坐标为空或无效，尝试从地址识别
  if (!lat || !lng || isNaN(lat) || isNaN(lng)) {
    const geoResult = geocodeAddress(form.address)
    if (geoResult) {
      lat = geoResult.lat
      lng = geoResult.lng
      region = geoResult.region
    } else {
      // 使用区域中心作为默认值
      const center = REGION_CENTERS[region] || REGION_CENTERS['芗城北']
      lat = center.lat + (Math.random() - 0.5) * 0.01
      lng = center.lng + (Math.random() - 0.5) * 0.01
      ElMessage.warning('地址无法精确定位，已使用区域中心坐标')
    }
  }

  // 验证坐标范围
  if (lat < 24.45 || lat > 24.58 || lng < 117.58 || lng > 117.75) {
    ElMessage.warning('坐标超出漳州市范围，请检查')
    return
  }

  const customer = {
    id: form.id.trim(),
    name: form.name.trim(),
    type: form.type,
    address: form.address.trim(),
    region: region,
    position: [lat, lng],
    timeWindow: {
      start: form.timeStart || '',
      end: form.timeEnd || ''
    },
    urgency: form.urgency,
    dailyOrders: parseInt(form.dailyOrders) || 10
  }

  if (isEditing) {
    // 编辑模式：更新现有客户
    const index = customers.value.findIndex(c => c.id === editingCustomerId.value)
    if (index !== -1) {
      customers.value[index] = customer
      ElMessage.success(`已更新客户: ${customer.id} ${customer.name}`)
    }
    editingCustomerId.value = null
    manualEntryModalVisible.value = false
  } else {
    // 新增模式
    customers.value.push(customer)
    ElMessage.success(`已添加客户: ${customer.id} ${customer.name}`)

    // 重置表单继续录入
    manualEntryForm.value = {
      id: '',
      name: '',
      type: '生鲜超市',
      address: '',
      region: '芗城北',
      lat: '',
      lng: '',
      timeStart: '',
      timeEnd: '',
      urgency: '一般',
      dailyOrders: 10
    }
    geoStatusText.value = '输入地址后自动识别坐标和区域'
    geoStatusClass.value = ''
  }
}

// 筛选
const filterByRegion = (region) => {
  activeRegion.value = region
}

const filterCustomers = () => {
  // 由计算属性自动处理
}

// 选择客户
const toggleCustomerSelection = (customer) => {
  if (selectedCustomerIds.value.has(customer.id)) {
    selectedCustomerIds.value.delete(customer.id)
  } else {
    selectedCustomerIds.value.add(customer.id)
  }
  selectedCustomerIds.value = new Set(selectedCustomerIds.value)
}

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    filteredCustomers.value.forEach(c => selectedCustomerIds.value.delete(c.id))
  } else {
    filteredCustomers.value.forEach(c => selectedCustomerIds.value.add(c.id))
  }
  selectedCustomerIds.value = new Set(selectedCustomerIds.value)
}

// 标注选中客户
const markSelectedCustomers = () => {
  if (selectedCustomerIds.value.size === 0) {
    ElMessage.warning('请先勾选需要标注的客户')
    return
  }

  customerMarkersLayer.clearLayers()
  markedCustomers.value = []

  selectedCustomerIds.value.forEach(id => {
    const customer = customers.value.find(c => c.id === id)
    if (customer) {
      addCustomerMarker(customer)
      markedCustomers.value.push(id)
    }
  })

  const bounds = L.latLngBounds(
    markedCustomers.value.map(id => {
      const c = customers.value.find(c => c.id === id)
      return c ? c.position : null
    }).filter(p => p)
  )
  if (bounds.isValid()) {
    map.fitBounds(bounds, { padding: [50, 50] })
  }

  statusText.value = `已标注 ${markedCustomers.value.length} 个客户点`
  ElMessage.success(`已标注 ${markedCustomers.value.length} 个客户点`)
}

const addCustomerMarker = (customer) => {
  const color = getUrgencyColor(customer.urgency)
  const icon = L.divIcon({
    className: 'customer-marker',
    html: `<div style="
      width: 32px; height: 32px;
      background: ${color};
      border: 3px solid #fff;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      color: #fff; font-weight: bold; font-size: 11px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    ">${customer.id.slice(-2)}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  })

  const marker = L.marker(customer.position, { icon })
    .bindPopup(`
      <div style="min-width: 220px;">
        <h4 style="margin: 0 0 8px 0;">${customer.id} - ${customer.name}</h4>
        <p style="margin: 4px 0;"><strong>类型：</strong>${customer.type}</p>
        <p style="margin: 4px 0;"><strong>地址：</strong>${customer.address}</p>
        <p style="margin: 4px 0;"><strong>时间窗：</strong>${customer.timeWindow?.start || '未设置'}-${customer.timeWindow?.end || '未设置'}</p>
        <p style="margin: 4px 0;"><strong>紧急程度：</strong><span style="color: ${color};">${customer.urgency}</span></p>
        <p style="margin: 4px 0;"><strong>日均订单：</strong>${customer.dailyOrders}</p>
      </div>
    `)

  customerMarkersLayer.addLayer(marker)
}

const clearCustomerMarks = () => {
  customerMarkersLayer.clearLayers()
  markedCustomers.value = []
  statusText.value = '已清除客户标注'
}

// 工具选择
const selectTool = (tool) => {
  if (currentTool.value === tool) {
    cancelDrawing()
  } else {
    currentTool.value = tool
    drawingPoints = []
    // 绘制模式下禁用预设限行区的弹窗
    setRestrictionZonesInteractive(false)
    if (tool === 'restriction') {
      statusText.value = '绘制禁行区：点击添加顶点，双击完成'
    } else {
      statusText.value = '绘制拥堵路段：点击起点，再点击终点'
    }
  }
}

const cancelDrawing = () => {
  currentTool.value = null
  drawingPoints = []
  drawingPointCount.value = 0
  if (tempLayer) {
    map.removeLayer(tempLayer)
    tempLayer = null
  }
  // 清除点标记
  pointMarkers.forEach(m => map.removeLayer(m))
  pointMarkers = []
  // 隐藏浮窗
  drawingPopup.value.visible = false
  // 恢复预设限行区的交互
  setRestrictionZonesInteractive(true)
  statusText.value = '已取消绘制'
}

// 删除最后一个绘制点
const removeLastPoint = () => {
  if (drawingPoints.length === 0) return

  drawingPoints.pop()
  drawingPointCount.value = drawingPoints.length
  const lastMarker = pointMarkers.pop()
  if (lastMarker) map.removeLayer(lastMarker)

  // 重绘临时图层
  if (tempLayer) {
    map.removeLayer(tempLayer)
    tempLayer = null
  }

  if (drawingPoints.length === 0) {
    drawingPopup.value.visible = false
    statusText.value = currentTool.value === 'restriction' ? '绘制禁行区：点击添加顶点' : '绘制拥堵路段：点击起点'
    return
  }

  if (currentTool.value === 'restriction' && drawingPoints.length >= 2) {
    tempLayer = L.polygon(drawingPoints, {
      color: '#E53935',
      weight: 2,
      fillColor: '#E53935',
      fillOpacity: 0.2
    }).addTo(map)
  } else if (currentTool.value === 'congestion') {
    tempLayer = L.polyline(drawingPoints, {
      color: '#FF8C00',
      weight: 5
    }).addTo(map)
  }

  // 更新浮窗位置到最后一个点
  const lastPoint = drawingPoints[drawingPoints.length - 1]
  const containerPoint = map.latLngToContainerPoint(L.latLng(lastPoint[0], lastPoint[1]))
  drawingPopup.value.x = containerPoint.x
  drawingPopup.value.y = containerPoint.y

  statusText.value = `已添加 ${drawingPoints.length} 个顶点`
}

// 完成绘制（从浮窗触发）
const finishDrawing = () => {
  drawingPopup.value.visible = false
  if (currentTool.value === 'restriction') {
    if (drawingPoints.length >= 3) {
      finishRestrictionZone()
    } else {
      ElMessage.warning('禁行区至少需要3个顶点')
    }
  } else if (currentTool.value === 'congestion') {
    if (drawingPoints.length >= 2) {
      finishCongestionSegment()
    } else {
      ElMessage.warning('拥堵路段需要起点和终点')
    }
  }
}

// 设置预设限行区的交互状态
const setRestrictionZonesInteractive = (interactive) => {
  if (!restrictionPolygonsLayer) return
  restrictionPolygonsLayer.eachLayer(layer => {
    if (interactive) {
      layer.options.interactive = true
      if (layer._path) layer._path.style.pointerEvents = 'auto'
    } else {
      layer.closePopup()
      layer.options.interactive = false
      if (layer._path) layer._path.style.pointerEvents = 'none'
    }
  })
}

// 地图点击
const handleMapClick = (e) => {
  if (!currentTool.value) return

  const point = [e.latlng.lat, e.latlng.lng]
  drawingPoints.push(point)
  drawingPointCount.value = drawingPoints.length

  // 添加点标记
  const pointMarker = L.circleMarker(point, {
    radius: 6,
    color: currentTool.value === 'restriction' ? '#E53935' : '#FF8C00',
    fillColor: '#fff',
    fillOpacity: 1,
    weight: 2
  }).addTo(map)
  pointMarkers.push(pointMarker)

  if (currentTool.value === 'restriction') {
    if (tempLayer) map.removeLayer(tempLayer)
    if (drawingPoints.length >= 2) {
      tempLayer = L.polygon(drawingPoints, {
        color: '#E53935',
        weight: 2,
        fillColor: '#E53935',
        fillOpacity: 0.2
      }).addTo(map)
    }
    statusText.value = `已添加 ${drawingPoints.length} 个顶点`
  } else if (currentTool.value === 'congestion') {
    if (tempLayer) map.removeLayer(tempLayer)
    tempLayer = L.polyline(drawingPoints, {
      color: '#FF8C00',
      weight: 5
    }).addTo(map)
    statusText.value = drawingPoints.length === 1 ? '请点击终点' : '已添加终点'
  }

  // 显示操作浮窗
  const containerPoint = map.latLngToContainerPoint(e.latlng)
  drawingPopup.value = {
    visible: true,
    x: containerPoint.x,
    y: containerPoint.y
  }
}

const handleMapDblClick = (e) => {
  if (currentTool.value === 'restriction' && drawingPoints.length >= 3) {
    finishRestrictionZone()
  }
}

const finishRestrictionZone = () => {
  if (drawingPoints.length < 3) return

  const zone = {
    id: `UZ${annotations.value.restrictionZones.length + 1}`,
    coords: [...drawingPoints]
  }

  const polygon = L.polygon(zone.coords, {
    color: '#E53935',
    weight: 2,
    fillColor: '#E53935',
    fillOpacity: 0.3
  })
  polygon.bindPopup(`<strong>用户标注禁行区 ${zone.id}</strong>`)
  annotationsLayer.addLayer(polygon)

  annotations.value.restrictionZones.push({ ...zone, layer: polygon })
  annotationHistory.value.push({ type: 'restriction', data: zone })

  if (tempLayer) {
    map.removeLayer(tempLayer)
    tempLayer = null
  }
  // 清除绘制点标记
  pointMarkers.forEach(marker => map.removeLayer(marker))
  pointMarkers = []
  drawingPoints = []
  drawingPointCount.value = 0
  currentTool.value = null
  // 恢复预设限行区的交互
  setRestrictionZonesInteractive(true)
  statusText.value = `禁行区 ${zone.id} 标注完成`
  ElMessage.success('禁行区标注完成')
}

const finishCongestionSegment = () => {
  const segment = {
    id: `US${annotations.value.congestionSegments.length + 1}`,
    coords: [...drawingPoints]
  }

  const polyline = L.polyline(segment.coords, {
    color: '#FF8C00',
    weight: 6
  })
  polyline.bindPopup(`<strong>用户标注拥堵路段 ${segment.id}</strong>`)
  annotationsLayer.addLayer(polyline)

  annotations.value.congestionSegments.push({ ...segment, layer: polyline })
  annotationHistory.value.push({ type: 'congestion', data: segment })

  if (tempLayer) {
    map.removeLayer(tempLayer)
    tempLayer = null
  }
  // 清除绘制点标记
  pointMarkers.forEach(marker => map.removeLayer(marker))
  pointMarkers = []
  drawingPoints = []
  drawingPointCount.value = 0
  currentTool.value = null
  // 恢复预设限行区的交互
  setRestrictionZonesInteractive(true)
  statusText.value = `拥堵路段 ${segment.id} 标注完成`
  ElMessage.success('拥堵路段标注完成')
}

// 撤销
const undoAnnotation = () => {
  if (annotationHistory.value.length === 0) return

  const last = annotationHistory.value.pop()
  if (last.type === 'restriction') {
    const idx = annotations.value.restrictionZones.findIndex(z => z.id === last.data.id)
    if (idx > -1) {
      const zone = annotations.value.restrictionZones[idx]
      if (zone.layer) annotationsLayer.removeLayer(zone.layer)
      annotations.value.restrictionZones.splice(idx, 1)
    }
  } else {
    const idx = annotations.value.congestionSegments.findIndex(s => s.id === last.data.id)
    if (idx > -1) {
      const seg = annotations.value.congestionSegments[idx]
      if (seg.layer) annotationsLayer.removeLayer(seg.layer)
      annotations.value.congestionSegments.splice(idx, 1)
    }
  }
  statusText.value = '已撤销'
}

// 清空标注
const clearAllAnnotations = () => {
  if (!confirm('确定要清空所有标注吗？')) return

  annotationsLayer.clearLayers()
  annotations.value = { restrictionZones: [], congestionSegments: [] }
  annotationHistory.value = []
  statusText.value = '已清空所有标注'
}

// 图层切换
const toggleLayer = (layer) => {
  switch (layer) {
    case 'heatmap':
      updateHeatmap()
      break
    case 'restriction':
      if (layers.value.restriction) {
        initRestrictionZones()
      } else {
        restrictionPolygonsLayer.clearLayers()
      }
      break
    case 'customers':
      if (!layers.value.customers) {
        customerMarkersLayer.clearLayers()
      } else {
        markedCustomers.value.forEach(id => {
          const c = customers.value.find(c => c.id === id)
          if (c) addCustomerMarker(c)
        })
      }
      break
    case 'depot':
      initDepot()
      break
    case 'annotations':
      if (layers.value.annotations) {
        annotationsLayer.addTo(map)
      } else {
        map.removeLayer(annotationsLayer)
      }
      break
    case 'answer':
      if (layers.value.answer) {
        showAnswerLayer()
      } else {
        hideAnswerLayer()
      }
      break
    case 'poi':
      if (layers.value.poi) {
        showPOILayer()
      } else {
        hidePOILayer()
      }
      break
  }
}

// 显示标准答案图层
const showAnswerLayer = () => {
  if (!answerLayer) {
    answerLayer = L.layerGroup()
  }
  answerLayer.clearLayers()

  // 添加所有禁行区（蓝色虚线边框）
  restrictionZones.forEach(zone => {
    const polygon = L.polygon(zone.polygon, {
      color: '#1890ff',
      fillColor: '#1890ff',
      fillOpacity: 0.2,
      weight: 2,
      dashArray: '5, 5'
    })
    polygon.bindTooltip(`[答案] ${zone.name}`, { permanent: false })
    answerLayer.addLayer(polygon)
  })

  // 添加所有拥堵路段（蓝色虚线）- 使用标准答案数据
  const allSegments = [...ANSWER_CONGESTION_SEGMENTS.morning, ...ANSWER_CONGESTION_SEGMENTS.evening]
  allSegments.forEach(segment => {
    const polyline = L.polyline(segment.coordinates, {
      color: '#1890ff',
      weight: 4,
      opacity: 0.7,
      dashArray: '8, 4'
    })
    polyline.bindTooltip(`[答案] ${segment.name}`, { permanent: false })
    answerLayer.addLayer(polyline)
  })

  // 添加所有客户点（蓝色标记）- 使用预设数据
  PRESET_CUSTOMERS.forEach(c => {
    const marker = L.circleMarker(c.position, {
      radius: 6,
      fillColor: '#1890ff',
      color: '#fff',
      weight: 2,
      opacity: 1,
      fillOpacity: 0.8
    })
    marker.bindTooltip(`[答案] ${c.name}`, { permanent: false })
    answerLayer.addLayer(marker)
  })

  answerLayer.addTo(map)
  statusText.value = '已显示标准答案图层'
}

// 隐藏标准答案图层
const hideAnswerLayer = () => {
  if (answerLayer) {
    map.removeLayer(answerLayer)
  }
  statusText.value = '已隐藏标准答案图层'
}

// 显示POI兴趣点图层
const showPOILayer = () => {
  if (!poiLayer) {
    poiLayer = L.layerGroup()
  }
  poiLayer.clearLayers()

  POI_DATA.forEach(poi => {
    const icon = L.divIcon({
      className: 'poi-icon',
      html: `<span style="font-size: 20px; filter: drop-shadow(1px 1px 1px rgba(0,0,0,0.3));">${poi.icon}</span>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    })
    const marker = L.marker(poi.position, { icon })
    marker.bindTooltip(poi.name, { permanent: false, direction: 'top' })
    poiLayer.addLayer(marker)
  })

  poiLayer.addTo(map)
  statusText.value = '已显示POI兴趣点图层'
}

// 隐藏POI兴趣点图层
const hidePOILayer = () => {
  if (poiLayer) {
    map.removeLayer(poiLayer)
  }
  statusText.value = '已隐藏POI兴趣点图层'
}

// 定位禁行区
const locateZone = (zone) => {
  const bounds = L.latLngBounds(zone.polygon)
  map.fitBounds(bounds, { padding: [50, 50] })
  statusText.value = `已定位到 ${zone.name}`
}

// 缩放控制
const currentZoom = ref(MAP_CONFIG.zoom)
const zoomIn = () => {
  map.zoomIn()
  currentZoom.value = map.getZoom()
}
const zoomOut = () => {
  map.zoomOut()
  currentZoom.value = map.getZoom()
}
const resetView = () => {
  map.setView(MAP_CONFIG.center, MAP_CONFIG.zoom)
  currentZoom.value = MAP_CONFIG.zoom
}
const setZoomLevel = (level) => {
  const zoom = parseInt(level) || MAP_CONFIG.zoom
  map.setZoom(Math.min(Math.max(zoom, MAP_CONFIG.minZoom), MAP_CONFIG.maxZoom))
  currentZoom.value = map.getZoom()
}

// 时间轴步进
const stepTime = (direction) => {
  currentHour.value = Math.min(20, Math.max(5, currentHour.value + direction * 0.5))
  updateHeatmap()
}

// 播放控制
const togglePlay = () => {
  if (isPlaying.value) {
    clearInterval(playInterval)
    playInterval = null
    isPlaying.value = false
  } else {
    isPlaying.value = true
    playInterval = setInterval(() => {
      if (currentHour.value >= 20) {
        currentHour.value = 5
      } else {
        currentHour.value = Math.min(20, currentHour.value + 0.5)
      }
      updateHeatmap()
    }, 1000 / playSpeed.value)
  }
}

// 校验
const runValidation = () => {
  validationFeedback.value = []

  if (taskProgress.value.zones >= 4) {
    validationFeedback.value.push({ type: 'success', icon: '✓', text: '禁行区标注完整' })
  } else {
    validationFeedback.value.push({ type: 'error', icon: '✗', text: `禁行区标注不完整，还需标注 ${4 - taskProgress.value.zones} 个` })
  }

  if (taskProgress.value.segments >= 10) {
    validationFeedback.value.push({ type: 'success', icon: '✓', text: '拥堵路段标注完整' })
  } else {
    validationFeedback.value.push({ type: 'error', icon: '✗', text: `拥堵路段标注不完整，还需标注 ${10 - taskProgress.value.segments} 条` })
  }

  if (taskProgress.value.customers >= 20) {
    validationFeedback.value.push({ type: 'success', icon: '✓', text: `客户数据已录入 ${taskProgress.value.customers} 个` })
  } else {
    validationFeedback.value.push({ type: 'error', icon: '✗', text: `客户数据不完整，还需录入 ${20 - taskProgress.value.customers} 个` })
  }

  if (taskProgress.value.timeWindows >= 20) {
    validationFeedback.value.push({ type: 'success', icon: '✓', text: '所有客户的时间窗信息已完善' })
  } else {
    validationFeedback.value.push({ type: 'warning', icon: '⚠', text: `时间窗信息不完整，还有 ${20 - taskProgress.value.timeWindows} 个客户未设置` })
  }

  validationModalVisible.value = true
}

// 保存
const saveWork = () => {
  try {
    const data = {
      customers: customers.value,
      annotations: {
        restrictionZones: annotations.value.restrictionZones.map(z => ({ id: z.id, coords: z.coords })),
        congestionSegments: annotations.value.congestionSegments.map(s => ({ id: s.id, coords: s.coords }))
      },
      markedCustomers: markedCustomers.value
    }
    localStorage.setItem('cityDeliveryMapDraft', JSON.stringify(data))
    ElMessage.success('进度已保存')
  } catch (e) {
    ElMessage.error('保存失败')
  }
}

// 帮助
const showHelp = () => {
  helpModalVisible.value = true
}

// 键盘事件
const handleKeyDown = (e) => {
  if (e.target.matches('input, textarea, select')) return

  if (e.key === '1') selectTool('restriction')
  if (e.key === '2') selectTool('congestion')
  if (e.key === 'Escape') cancelDrawing()
  if (e.ctrlKey && e.key === 'z') {
    e.preventDefault()
    undoAnnotation()
  }
}

// 更新计时器
let timerInterval = null

// 生命周期
onMounted(() => {
  nextTick(() => {
    initMap()
  })
  document.addEventListener('keydown', handleKeyDown)
  timerInterval = setInterval(() => {
    // 触发计时器更新
  }, 1000)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeyDown)
  if (playInterval) clearInterval(playInterval)
  if (timerInterval) clearInterval(timerInterval)
  if (map) map.remove()
})
</script>

<style scoped>
/* ============ 白色主题样式（与系统整体一致）============ */

/* CSS变量 */
.city-delivery-system {
  --bg-page: #f5f7fa;
  --bg-panel: #ffffff;
  --bg-card: #fafafa;
  --bg-hover: #f0f2f5;
  --text-primary: #333333;
  --text-secondary: #666666;
  --text-muted: #999999;
  --border-color: #e0e0e0;
  --accent-blue: #1890ff;
  --accent-green: #52c41a;
  --accent-orange: #faad14;
  --accent-red: #ff4d4f;
  --accent-purple: #722ed1;

  height: calc(100vh - 60px);
  display: flex;
  flex-direction: column;
  background: var(--bg-page);
  color: var(--text-primary);
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  overflow: hidden;
}

/* 顶部标题栏 - 照搬原项目样式 */
.page-header {
  height: 50px;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-text {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 1px;
}

.header-center {
  flex: 1;
  text-align: center;
}

.task-title {
  font-size: 14px;
  opacity: 0.9;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-info {
  font-size: 13px;
  opacity: 0.85;
}

/* 面包屑导航 */
.breadcrumb {
  font-size: 14px;
  color: #666;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.breadcrumb .current {
  color: #1890ff;
}

.breadcrumb-meta {
  margin-left: auto;
  font-size: 12px;
  color: #999;
}

/* 主内容区 */
.main-content {
  flex: 1;
  display: flex;
  min-height: 0;
  gap: 0;
  overflow: hidden;
}

/* 左侧面板 */
.left-panel {
  width: 280px;
  background: var(--bg-panel);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  flex-shrink: 0;
}

.panel-section {
  padding: 10px 14px;
  border-bottom: 1px solid var(--border-color);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.section-header h3 {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.import-status {
  font-size: 11px;
  color: var(--text-muted);
}

.import-status.success {
  color: var(--accent-green);
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 16px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  background: #ffffff;
  color: var(--text-primary);
  width: 100%;
}

.action-btn:hover:not(:disabled) {
  border-color: var(--accent-blue);
  color: var(--accent-blue);
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-btn.primary {
  background: var(--accent-blue);
  border-color: var(--accent-blue);
  color: #fff;
}

.action-btn.primary:hover:not(:disabled) {
  background: #1577cc;
  border-color: #1577cc;
}

.action-btn.success {
  background: var(--accent-green);
  color: #fff;
}

.action-btn.danger {
  background: var(--accent-red);
  color: #fff;
}

.action-btn.small {
  padding: 6px 12px;
  font-size: 12px;
  width: auto;
}

.action-btn.large {
  padding: 12px 20px;
  font-size: 14px;
}

.btn-icon {
  font-size: 16px;
}

/* 筛选区 */
.filter-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}

.filter-btn {
  padding: 4px 10px;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  background: transparent;
  color: var(--text-secondary);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-btn:hover {
  border-color: var(--accent-blue);
  color: var(--accent-blue);
}

.filter-btn.active {
  background: var(--accent-blue);
  border-color: var(--accent-blue);
  color: #fff;
}

.search-box input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--bg-card);
  color: var(--text-primary);
  font-size: 13px;
}

.search-box input::placeholder {
  color: var(--text-muted);
}

.selected-count {
  font-size: 11px;
  color: var(--accent-blue);
}

/* 全选行 */
.select-all-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  background: var(--bg-card);
  border-bottom: 1px solid var(--border-color);
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  cursor: pointer;
}

.checkbox-label input {
  width: 16px;
  height: 16px;
}

/* 客户列表 */
.customer-list {
  flex: 1;
  overflow-y: auto;
  min-height: 100px;
}

.customer-item {
  padding: 10px 16px;
  border-bottom: 1px solid var(--border-color);
  cursor: pointer;
  transition: background 0.2s;
  position: relative;
}

.customer-item:hover {
  background: var(--bg-hover);
}

.customer-item.selected {
  background: rgba(24, 144, 255, 0.08);
}

.customer-item.marked {
  background: rgba(82, 196, 26, 0.08);
}

.customer-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.customer-select-label {
  display: flex;
  align-items: center;
}

.customer-checkbox {
  width: 16px;
  height: 16px;
}

.customer-id {
  font-weight: 600;
  color: var(--accent-blue);
  font-size: 12px;
}

.customer-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 6px;
}

.edit-customer-btn,
.delete-customer-btn {
  width: 20px;
  height: 20px;
  border: none;
  border-radius: 3px;
  cursor: pointer;
  font-size: 12px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: all 0.2s;
}

.customer-item:hover .edit-customer-btn,
.customer-item:hover .delete-customer-btn {
  opacity: 1;
}

.edit-customer-btn {
  background: rgba(24, 144, 255, 0.1);
  color: #1890ff;
}

.edit-customer-btn:hover {
  background: rgba(24, 144, 255, 0.2);
}

.delete-customer-btn {
  background: rgba(255, 77, 79, 0.1);
  color: #ff4d4f;
  font-size: 14px;
}

.delete-customer-btn:hover {
  background: rgba(255, 77, 79, 0.2);
}

.urgency-badge {
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 10px;
  font-weight: 500;
}

.urgency-badge.critical { background: rgba(229, 57, 53, 0.2); color: #E53935; }
.urgency-badge.urgent { background: rgba(251, 140, 0, 0.2); color: #FB8C00; }
.urgency-badge.normal { background: rgba(67, 160, 71, 0.2); color: #43A047; }
.urgency-badge.flexible { background: rgba(30, 136, 229, 0.2); color: #1E88E5; }

.customer-name {
  font-size: 13px;
  color: var(--text-primary);
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.customer-info {
  display: flex;
  gap: 12px;
  font-size: 11px;
  color: var(--text-muted);
}

.no-time-window {
  color: var(--accent-orange);
}

.customer-marked-badge {
  position: absolute;
  top: 10px;
  right: 16px;
  padding: 2px 6px;
  background: var(--accent-green);
  color: #fff;
  font-size: 10px;
  border-radius: 3px;
}

.customer-actions-bar {
  padding: 12px 16px;
  border-top: 1px solid var(--border-color);
}

/* ============ 中央地图区 - 完全照搬原项目 ============ */
.map-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  position: relative;
  min-height: 0;
}

#map {
  flex: 1;
  min-height: 0;
  background: #e0e0e0;
}

/* 缩放控制面板 */
.zoom-control-panel {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  gap: 4px;
  background: #ffffff;
  padding: 8px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  border: 1px solid var(--border-color);
}

.zoom-btn {
  width: 32px;
  height: 32px;
  background: #ffffff;
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  border-radius: 4px;
  font-size: 18px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.zoom-btn:hover {
  background: var(--accent-blue);
  border-color: var(--accent-blue);
  color: #fff;
}

.zoom-btn.fit-btn {
  font-size: 14px;
  margin-top: 4px;
}

.zoom-input {
  width: 32px;
  height: 28px;
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  text-align: center;
  -moz-appearance: textfield;
}

.zoom-input::-webkit-outer-spin-button,
.zoom-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.zoom-input:focus {
  outline: none;
  border-color: var(--accent-blue);
}

/* 时间轴 */
.timeline-container {
  background: #ffffff;
  padding: 8px 20px;
  border-top: 1px solid var(--border-color);
  flex-shrink: 0;
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.time-label {
  font-size: 14px;
  color: var(--text-secondary);
}

.time-label strong {
  color: var(--text-primary);
  font-size: 16px;
}

.timeline-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.timeline-btn {
  padding: 6px 12px;
  background: #ffffff;
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
}

.timeline-btn:hover {
  background: var(--accent-blue);
  border-color: var(--accent-blue);
  color: #fff;
}

.timeline-btn.playing {
  background: var(--accent-red);
  border-color: var(--accent-red);
  color: #fff;
}

.speed-select {
  padding: 6px 10px;
  background: #ffffff;
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  border-radius: 4px;
  font-size: 12px;
}

.timeline-track {
  position: relative;
  padding: 16px 0 6px;
}

.peak-zone {
  position: absolute;
  top: 0;
  height: 16px;
  background: rgba(255, 0, 0, 0.3);
  border-radius: 8px;
  font-size: 10px;
  color: #ff6b6b;
  display: flex;
  align-items: center;
  justify-content: center;
}

.timeline-track input[type="range"] {
  width: 100%;
  height: 8px;
  -webkit-appearance: none;
  background: linear-gradient(to right,
    #00AA00 0%, #00AA00 13%,
    #FFCC00 13%, #CC0000 27%,
    #00AA00 27%, #00AA00 80%,
    #FFCC00 80%, #CC0000 93%,
    #00AA00 93%, #00AA00 100%
  );
  border-radius: 4px;
  cursor: pointer;
}

.timeline-track input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  background: white;
  border-radius: 50%;
  border: 3px solid var(--accent-blue);
  cursor: grab;
  box-shadow: 0 2px 6px rgba(0,0,0,0.3);
}

.timeline-track input[type="range"]::-moz-range-thumb {
  width: 20px;
  height: 20px;
  background: white;
  border-radius: 50%;
  border: 3px solid var(--accent-blue);
  cursor: grab;
  box-shadow: 0 2px 6px rgba(0,0,0,0.3);
}

.time-marks {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  font-size: 11px;
  color: var(--text-secondary);
}

.layer-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.2s;
}

.layer-item:hover {
  background: var(--bg-hover);
}

.layer-item input {
  width: 14px;
  height: 14px;
}

/* 图例 */
.map-legend {
  position: absolute;
  bottom: 20px;
  left: 20px;
  background: #ffffff;
  border-radius: 8px;
  padding: 12px 16px;
  z-index: 1000;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
  border: 1px solid var(--border-color);
}

.legend-title {
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 10px;
  color: var(--text-primary);
}

.legend-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 11px;
  color: var(--text-secondary);
}

.legend-color {
  width: 24px;
  height: 12px;
  border-radius: 2px;
}

.legend-color.restriction {
  background: var(--accent-purple);
  opacity: 0.6;
  border: 1px dashed var(--accent-purple);
}

.legend-color.depot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--accent-blue);
  border: 2px solid #fff;
}

.legend-color.customer {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--accent-green);
  border: 2px solid #fff;
}

/* 状态栏 */
.status-bar {
  display: flex;
  justify-content: space-between;
  padding: 8px 16px;
  background: var(--bg-panel);
  border-top: 1px solid var(--border-color);
  font-size: 12px;
}

.status-text {
  color: var(--text-secondary);
}

.coord-display {
  color: var(--text-muted);
  font-family: monospace;
}

/* 右侧面板 */
.right-panel {
  width: 260px;
  background: var(--bg-panel);
  border-left: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  flex-shrink: 0;
  min-height: 0;
}

.right-panel h3 {
  margin: 0 0 8px 0;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-primary);
}

.right-panel h3 .count {
  font-weight: normal;
  color: var(--text-muted);
}

/* 标注工具 */
.tool-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.tool-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 12px 8px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: #ffffff;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
}

.tool-btn:hover {
  border-color: var(--accent-blue);
  color: var(--accent-blue);
}

.tool-btn.active {
  background: var(--accent-blue);
  border-color: var(--accent-blue);
  color: #fff;
}

.tool-icon {
  font-size: 20px;
}

.tool-name {
  font-size: 11px;
}

.tool-hint {
  margin-top: 10px;
  padding: 12px;
  background: linear-gradient(135deg, #f0f7ff 0%, #e6f0fa 100%);
  border: 1px solid rgba(24, 144, 255, 0.2);
  border-radius: 8px;
  font-size: 12px;
  color: var(--text-primary);
}

.tool-hint-text {
  margin-bottom: 10px;
  padding-bottom: 10px;
  border-bottom: 1px dashed rgba(24, 144, 255, 0.3);
  line-height: 1.5;
}

.tool-hint-text span span {
  color: var(--text-secondary);
  font-size: 11px;
}

.tool-hint-actions {
  display: flex;
  gap: 8px;
}

.hint-btn {
  flex: 1;
  padding: 8px 12px;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.hint-btn.finish {
  background: linear-gradient(135deg, #52c41a 0%, #389e0d 100%);
  color: #fff;
  box-shadow: 0 2px 6px rgba(82, 196, 26, 0.3);
}

.hint-btn.finish:hover:not(:disabled) {
  background: linear-gradient(135deg, #73d13d 0%, #52c41a 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(82, 196, 26, 0.4);
}

.hint-btn.finish:disabled {
  background: #d9d9d9;
  color: #999;
  box-shadow: none;
  cursor: not-allowed;
}

.hint-btn.delete {
  background: linear-gradient(135deg, #ff7875 0%, #ff4d4f 100%);
  color: #fff;
  box-shadow: 0 2px 6px rgba(255, 77, 79, 0.3);
}

.hint-btn.delete:hover:not(:disabled) {
  background: linear-gradient(135deg, #ff9c9a 0%, #ff7875 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(255, 77, 79, 0.4);
}

.hint-btn.delete:disabled {
  background: #d9d9d9;
  color: #999;
  box-shadow: none;
  cursor: not-allowed;
}

.hint-btn.cancel {
  background: #fff;
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.hint-btn.cancel:hover {
  background: #fafafa;
  color: var(--text-primary);
  border-color: #d9d9d9;
}

.cancel-btn {
  padding: 4px 8px;
  border: 1px solid var(--accent-red);
  border-radius: 4px;
  background: transparent;
  color: var(--accent-red);
  font-size: 11px;
  cursor: pointer;
}

/* 进度 */
.progress-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.progress-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  color: var(--text-secondary);
}

.progress-item.completed {
  color: var(--accent-green);
}

.progress-icon {
  font-size: 14px;
}

.progress-label {
  flex: 1;
}

.progress-value {
  font-family: monospace;
  color: var(--text-muted);
}

.progress-bar-container {
  height: 8px;
  background: var(--bg-card);
  border-radius: 4px;
  overflow: hidden;
  margin-top: 12px;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, var(--accent-blue), var(--accent-green));
  border-radius: 4px;
  transition: width 0.3s;
}

.progress-percentage {
  text-align: center;
  font-size: 12px;
  color: var(--accent-blue);
  margin-top: 6px;
}

/* 预设列表 */
.preset-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.preset-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  background: var(--bg-card);
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
}

.preset-item:hover {
  background: var(--bg-hover);
}

.preset-code {
  font-weight: 600;
  color: var(--accent-purple);
  font-size: 11px;
}

.preset-name {
  flex: 1;
  font-size: 12px;
  color: var(--text-secondary);
}

/* 标注统计 */
.annotation-stats {
  background: var(--bg-card);
  padding: 10px 12px;
  border-radius: 6px;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 6px;
}

.stat-row:last-child {
  margin-bottom: 0;
}

.stat-num {
  color: var(--accent-blue);
  font-weight: 600;
}

.annotation-actions {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}

/* 操作区 */
.action-section {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* 弹窗 */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  opacity: 0;
  visibility: hidden;
  transition: all 0.3s;
}

.modal.show {
  opacity: 1;
  visibility: visible;
}

.modal-content {
  background: var(--bg-card);
  border-radius: 12px;
  max-width: 600px;
  max-height: 80vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
}

.modal-header h3 {
  margin: 0;
  font-size: 16px;
}

.close-btn {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--text-secondary);
  font-size: 20px;
  cursor: pointer;
  transition: all 0.2s;
}

.close-btn:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.modal-body {
  padding: 20px;
  overflow-y: auto;
}

.modal-body h4 {
  margin: 16px 0 10px;
  font-size: 14px;
  color: var(--text-primary);
}

.modal-body h4:first-child {
  margin-top: 0;
}

.modal-body ol, .modal-body ul {
  padding-left: 20px;
  margin: 0;
}

.modal-body li {
  margin-bottom: 8px;
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.5;
}

.modal-body code {
  padding: 2px 6px;
  background: var(--bg-panel);
  border-radius: 4px;
  font-family: monospace;
  font-size: 12px;
}

.help-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
  font-size: 12px;
}

.help-table th, .help-table td {
  border: 1px solid var(--border-color);
  padding: 8px 10px;
  text-align: left;
}

.help-table th {
  background: var(--bg-panel);
  font-weight: 500;
}

.help-table td {
  color: var(--text-secondary);
}

/* 校验结果弹窗 */
.validation-modal {
  min-width: 400px;
}

.score-display {
  text-align: center;
  padding: 20px;
  background: var(--bg-panel);
  border-radius: 8px;
  margin-bottom: 20px;
}

.total-score {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.score-number {
  font-size: 48px;
  font-weight: bold;
  color: var(--accent-blue);
}

.score-label {
  font-size: 14px;
  color: var(--text-muted);
}

.score-rating {
  font-size: 18px;
  font-weight: 600;
  margin-top: 8px;
}

.score-breakdown {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.score-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.score-item-label {
  width: 100px;
  font-size: 12px;
  color: var(--text-secondary);
}

.score-bar-wrapper {
  flex: 1;
  height: 8px;
  background: var(--bg-panel);
  border-radius: 4px;
  overflow: hidden;
}

.score-bar {
  height: 100%;
  background: var(--accent-blue);
  border-radius: 4px;
  transition: width 0.5s;
}

.score-item-value {
  width: 50px;
  font-size: 12px;
  color: var(--text-muted);
  text-align: right;
}

.validation-feedback {
  background: var(--bg-panel);
  border-radius: 8px;
  padding: 16px;
}

.validation-feedback h4 {
  margin: 0 0 12px 0;
}

.feedback-item {
  padding: 8px 12px;
  border-radius: 6px;
  margin-bottom: 8px;
  font-size: 13px;
}

.feedback-item:last-child {
  margin-bottom: 0;
}

.feedback-item.success {
  background: rgba(0, 170, 0, 0.15);
  color: var(--accent-green);
}

.feedback-item.error {
  background: rgba(229, 57, 53, 0.15);
  color: var(--accent-red);
}

.feedback-item.warning {
  background: rgba(255, 140, 0, 0.15);
  color: var(--accent-orange);
}

/* 图层控制 */
.layers-section .layer-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.layers-section .layer-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  color: var(--text-secondary);
  transition: background 0.2s;
}

.layers-section .layer-item:hover {
  background: var(--bg-hover);
}

.layers-section .layer-item input {
  width: 14px;
  height: 14px;
  cursor: pointer;
}

.layers-section .layer-item.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.layers-section .layer-item.disabled input {
  cursor: not-allowed;
}

.layers-section .layer-item .lock-icon {
  margin-left: auto;
  font-size: 12px;
  color: #999;
}

.layer-color {
  width: 16px;
  height: 16px;
  border-radius: 4px;
}

.layer-color.heatmap {
  background: linear-gradient(90deg, #52c41a, #faad14, #ff4d4f);
}

.layer-color.restriction {
  background: var(--accent-purple);
  opacity: 0.6;
}

.layer-color.customer {
  background: var(--accent-green);
  border-radius: 50%;
}

.layer-color.annotation {
  background: var(--accent-red);
  opacity: 0.6;
}

.layer-color.depot {
  background: var(--accent-blue);
  border-radius: 50%;
}

/* 图例样式 */
.legend-section .legend-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.legend-row {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  color: var(--text-secondary);
}

.legend-color-bar {
  width: 32px;
  height: 10px;
  border-radius: 2px;
}

.legend-color-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.legend-tag {
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 10px;
  font-weight: 500;
  min-width: 50px;
  text-align: center;
}

.legend-tag.critical {
  background: rgba(255, 77, 79, 0.15);
  color: #ff4d4f;
}

.legend-tag.urgent {
  background: rgba(250, 173, 20, 0.15);
  color: #fa8c16;
}

.legend-tag.normal {
  background: rgba(82, 196, 26, 0.15);
  color: #52c41a;
}

.legend-tag.flexible {
  background: rgba(24, 144, 255, 0.15);
  color: #1890ff;
}

/* 手动录入弹窗样式 */
.entry-modal {
  min-width: 500px;
  max-width: 600px;
}

.form-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.form-row {
  display: flex;
  gap: 16px;
}

.form-row.full-width {
  display: block;
}

.form-row.full-width .form-group {
  width: 100%;
}

.form-group {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 13px;
  color: var(--text-secondary);
  font-weight: 500;
}

.form-group .required {
  color: var(--accent-red);
  margin-left: 2px;
}

.form-group input,
.form-group select {
  padding: 8px 12px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  font-size: 13px;
  background: var(--bg-card);
  color: var(--text-primary);
  transition: border-color 0.2s;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: var(--accent-blue);
}

.form-group input::placeholder {
  color: var(--text-muted);
}

.geo-status {
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--bg-card);
  color: var(--text-muted);
}

.geo-status.success {
  background: rgba(82, 196, 26, 0.1);
  color: var(--accent-green);
}

.geo-status.warning {
  background: rgba(250, 173, 20, 0.1);
  color: var(--accent-orange);
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid var(--border-color);
}

/* 导入区域样式 */
.import-section .import-actions {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.import-section .import-actions .action-btn {
  flex: 1;
}

.import-section .upload-btn {
  cursor: pointer;
}

.import-section .danger-text {
  color: var(--accent-red);
  border-color: var(--accent-red);
}

.import-section .danger-text:hover {
  background: rgba(255, 77, 79, 0.1);
}

.import-hint {
  margin-top: 8px;
  padding: 10px;
  background: var(--bg-card);
  border-radius: 6px;
  font-size: 11px;
  color: var(--text-muted);
}

.import-hint p {
  margin: 0 0 6px 0;
  font-weight: 500;
  color: var(--text-secondary);
}

.import-hint ol {
  margin: 0;
  padding-left: 16px;
}

.import-hint li {
  margin-bottom: 4px;
}
</style>
