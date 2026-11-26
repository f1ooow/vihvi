<template>
  <div class="warehouse-layout">
    <!-- 页面 1：业务参数导入 -->
    <div v-if="currentPage === 'import'" class="import-page">
      <div class="import-card">
        <div class="card-left">
          <div class="brand-text">
            <h2>LAYOUT</h2>
            <h2>ENGINE</h2>
            <h2>PRO</h2>
          </div>
          <p class="desc">请录入详细业务参数。系统将根据包装类型与出入库频率，实时计算并生成功能区色彩分区建议。</p>
          <div class="status-indicator">
            <span class="dot"></span>
            <span>仿真环境就绪</span>
          </div>
        </div>
        <div class="card-right">
          <h3 class="section-title">
            <span class="step-num">1</span>
            配置业务基础参数
          </h3>

          <el-form :model="businessParams" label-position="top" class="params-form">
            <el-row :gutter="16">
              <el-col :span="12">
                <el-form-item label="仓库总面积 (㎡)">
                  <el-input-number v-model="totalArea" :min="100" :max="10000" :step="100" class="w-full" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="存储条件要求">
                  <el-select v-model="businessParams.condition" class="w-full">
                    <el-option label="常温储存" value="常温储存" />
                    <el-option label="冷藏(0-5℃)" value="冷藏" />
                    <el-option label="恒温恒湿" value="恒温恒湿" />
                    <el-option label="遮光处理" value="遮光处理" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="包装类型">
                  <el-select v-model="businessParams.packageType" class="w-full">
                    <el-option label="瓦楞纸箱" value="纸箱" />
                    <el-option label="标准化托盘 (1.2m×1.0m)" value="托盘" />
                    <el-option label="防潮塑封袋" value="袋装" />
                    <el-option label="塑料周转箱" value="周转箱" />
                    <el-option label="出口级加固木箱" value="木箱" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="单箱尺寸 (cm) 长x宽x高">
                  <el-input v-model="businessParams.boxSize" placeholder="示例：60x40x30" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="单箱重量 (kg)">
                  <el-input-number v-model="businessParams.boxWeight" :min="0.1" :max="500" :step="0.5" placeholder="示例：15" class="w-full" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="日均出/入库量 (箱)">
                  <div class="flex gap-2">
                    <el-input-number v-model="businessParams.dailyIn" :min="0" placeholder="入库" class="flex-1" />
                    <el-input-number v-model="businessParams.dailyOut" :min="0" placeholder="出库" class="flex-1" />
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>

          <h3 class="section-title mt-8">
            <span class="step-num">2</span>
            选择布局动线模板
          </h3>
          <div class="layout-templates">
            <div
              class="template-card"
              :class="{ active: selectedLayoutType === 'U' }"
              @click="selectLayout('U')"
            >
              <div class="template-icon">
                <el-icon :size="32"><RefreshRight /></el-icon>
              </div>
              <span>U型布局</span>
              <span class="template-desc">进出同侧</span>
            </div>
            <div
              class="template-card"
              :class="{ active: selectedLayoutType === 'I' }"
              @click="selectLayout('I')"
            >
              <div class="template-icon">
                <el-icon :size="32"><Sort /></el-icon>
              </div>
              <span>I型布局</span>
              <span class="template-desc">直线对穿</span>
            </div>
            <div
              class="template-card"
              :class="{ active: selectedLayoutType === 'L' }"
              @click="selectLayout('L')"
            >
              <div class="template-icon">
                <el-icon :size="32"><TopRight /></el-icon>
              </div>
              <span>L型布局</span>
              <span class="template-desc">转折贯通</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- All templates share the original editor; the reference follows the selected card. -->
    <LayoutEditorPane v-else :type="selectedLayoutType" :total-area="totalArea" :business="businessParams" @back="goBack" />
  </div>
</template>

<script setup>
import { h, reactive, ref } from 'vue'
import { RefreshRight, Sort, TopRight } from '@element-plus/icons-vue'
import { createLayoutEditorPane } from './layoutEditorPane.js'

const LayoutEditorPane = createLayoutEditorPane(h)
const currentPage = ref('import')
// 业务参数
const totalArea = ref(1000)
const selectedLayoutType = ref(null)
const businessParams = reactive({
  condition: '常温储存',
  packageType: '纸箱',
  boxSize: '60x40x30',
  boxWeight: 15,
  dailyIn: 500,
  dailyOut: 480
})

function selectLayout(type) {
  selectedLayoutType.value = type
  currentPage.value = 'canvas'
}
function goBack() {
  currentPage.value = 'import'
}
</script>

<style scoped>
.warehouse-layout {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #f8fafc;
}

/* 导入页面 */
.import-page {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.import-card {
  background: white;
  width: 100%;
  max-width: 900px;
  border-radius: 24px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  display: flex;
  min-height: 520px;
}

.card-left {
  width: 280px;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  padding: 40px;
  color: white;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.brand-text h2 {
  font-size: 32px;
  font-weight: 900;
  font-style: italic;
  line-height: 1.1;
  margin: 0;
}

.card-left .desc {
  font-size: 13px;
  color: #94a3b8;
  line-height: 1.6;
  margin-top: 24px;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #10b981;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.status-indicator .dot {
  width: 8px;
  height: 8px;
  background: currentColor;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.card-right {
  flex: 1;
  padding: 32px 40px;
  overflow-y: auto;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 20px;
}

.step-num {
  width: 28px;
  height: 28px;
  background: #eef2ff;
  color: #4f46e5;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
}

.params-form :deep(.el-form-item__label) {
  font-size: 11px;
  font-weight: 600;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.layout-templates {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.template-card {
  padding: 16px;
  border: 2px solid #e2e8f0;
  border-radius: 16px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.template-card:hover {
  border-color: #a5b4fc;
  background: #eef2ff;
}

.template-card.active {
  border-color: #4f46e5;
  background: #eef2ff;
}

.template-icon {
  margin-bottom: 8px;
  color: #64748b;
}

.template-card span {
  display: block;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #334155;
}

.template-desc {
  color: #94a3b8 !important;
  font-weight: 400 !important;
  margin-top: 2px;
}

/* 画布页面 */
.canvas-page {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.property-sidebar {
  width: 300px;
  background: white;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 12px 16px;
  border-bottom: 1px solid #f1f5f9;
}

.property-content {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
}

.empty-state {
  text-align: center;
  color: #cbd5e1;
  padding-top: 80px;
}

.empty-state p {
  margin-top: 12px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.6;
}

.zone-editor .zone-header {
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 20px;
  border-bottom: 4px solid #4f46e5;
}

.zone-header .label {
  display: block;
  font-size: 10px;
  font-weight: 700;
  color: rgba(79, 70, 229, 0.8);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.zone-header .name {
  display: block;
  font-size: 14px;
  font-weight: 700;
  color: #1e293b;
  margin-top: 4px;
}

.size-section h5,
.attrs-section h5 {
  font-size: 10px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 12px;
}

.size-input {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 8px 12px;
}

.size-label {
  display: block;
  font-size: 9px;
  color: #94a3b8;
  font-weight: 600;
  margin-bottom: 4px;
}

.size-input :deep(.el-input-number) {
  width: 100%;
}

.attrs-section {
  margin-top: 20px;
}

.attr-list {
  max-height: 280px;
  overflow-y: auto;
}

.attr-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.15s;
  border: 1px solid #f1f5f9;
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
}

.attr-item:hover {
  border-color: #c7d2fe;
}

.attr-item.active {
  background: #4f46e5;
  border-color: #4f46e5;
  color: white;
}

/* 主画布 */
.canvas-main {
  flex: 1;
  background: #f1f5f9;
  padding: 16px;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.canvas-wrapper {
  flex: 1;
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.canvas-toolbar {
  height: 56px;
  border-bottom: 1px solid #f1f5f9;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-item {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 9px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-value {
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
}

.stat-value.highlight {
  color: #4f46e5;
}

.toolbar-right {
  display: flex;
  gap: 8px;
}

.svg-canvas-container {
  flex: 1;
  background:
    radial-gradient(#cbd5e1 1px, transparent 1px);
  background-size: 20px 20px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.svg-canvas {
  width: 100%;
  height: 100%;
}

.zone-group {
  cursor: move;
  transition: filter 0.15s;
}

.zone-group:hover {
  filter: brightness(0.97);
}

.zone-group.active rect {
  outline: 3px solid #3b82f6;
  outline-offset: 3px;
}

.zone-label {
  font-size: 12px;
  font-weight: 700;
  fill: #334155;
  pointer-events: none;
}

.zone-attrs {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
}

.attr-tag {
  font-size: 9px;
  background: #4f46e5;
  color: white;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 700;
}

/* 校验弹窗 */
.validate-content {
  text-align: center;
  padding: 20px 0;
}

.rank-display {
  margin-bottom: 24px;
}

.rank-symbol {
  display: block;
  font-size: 96px;
  font-weight: 900;
  font-style: italic;
  line-height: 1;
}

.rank-summary {
  display: block;
  font-size: 16px;
  font-weight: 700;
  margin-top: 8px;
}

.rank-a .rank-symbol { color: #10b981; }
.rank-b .rank-symbol { color: #f59e0b; }
.rank-c .rank-symbol { color: #3b82f6; }
.rank-d .rank-symbol { color: #ef4444; }

.suggestions-section {
  background: #f8fafc;
  border-radius: 16px;
  padding: 20px;
  text-align: left;
}

.suggestions-section h5 {
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.suggestions-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.suggestions-list li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 0;
  font-size: 13px;
  color: #475569;
  line-height: 1.5;
}

.suggestions-list li .el-icon {
  flex-shrink: 0;
  margin-top: 2px;
  color: #94a3b8;
}

/* 工具类 */
.w-full { width: 100%; }
.flex { display: flex; }
.flex-1 { flex: 1; }
.gap-2 { gap: 8px; }
.mt-8 { margin-top: 32px; }
</style>
