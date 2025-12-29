<template>
  <div class="savings-page">
    <!-- 面包屑导航 -->
    <div class="breadcrumb">
      物流运输 / <span class="current">节约里程法计算工具</span>
    </div>

    <div class="main-container">
      <!-- 左侧导航 -->
      <aside class="left-nav">
        <div class="nav-menu">
          <div
            v-for="item in navItems"
            :key="item.id"
            :class="['nav-item', { active: activeNav === item.id }]"
            @click="activeNav = item.id"
          >
            <el-icon><component :is="item.icon" /></el-icon>
            <span>{{ item.label }}</span>
          </div>
        </div>
      </aside>

      <!-- 主内容区 -->
      <main class="main-content">
        <!-- 配送中心设置 -->
        <div v-if="activeNav === 'depot'" class="content-section">
          <el-card>
            <template #header>
              <div class="card-header">
                <span>配送中心设置</span>
              </div>
            </template>
            <el-form label-width="120px" :model="depot" style="max-width: 500px;">
              <el-form-item label="配送中心名称">
                <el-input v-model="depot.name" placeholder="请输入配送中心名称" />
              </el-form-item>
              <el-form-item label="详细地址">
                <el-input v-model="depot.address" placeholder="请输入详细地址" />
              </el-form-item>
              <el-form-item label="经度">
                <el-input-number v-model="depot.lng" :precision="6" :step="0.001" style="width: 100%;" />
              </el-form-item>
              <el-form-item label="纬度">
                <el-input-number v-model="depot.lat" :precision="6" :step="0.001" style="width: 100%;" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="saveDepot">
                  <el-icon><Check /></el-icon> 保存配置
                </el-button>
              </el-form-item>
            </el-form>

            <el-divider />

            <div class="depot-info">
              <h4>当前配送中心信息</h4>
              <el-descriptions :column="2" border size="small">
                <el-descriptions-item label="名称">{{ depot.name }}</el-descriptions-item>
                <el-descriptions-item label="地址">{{ depot.address }}</el-descriptions-item>
                <el-descriptions-item label="经度">{{ depot.lng }}</el-descriptions-item>
                <el-descriptions-item label="纬度">{{ depot.lat }}</el-descriptions-item>
              </el-descriptions>
            </div>
          </el-card>
        </div>

        <!-- 客户管理 -->
        <div v-if="activeNav === 'customers'" class="content-section">
          <el-card>
            <template #header>
              <div class="card-header">
                <span>客户管理</span>
                <div class="header-actions">
                  <el-button size="small" @click="downloadTemplate">
                    <el-icon><Download /></el-icon> 下载模板
                  </el-button>
                  <el-button size="small" type="primary" @click="loadPresetData">
                    <el-icon><Upload /></el-icon> 加载预设数据
                  </el-button>
                </div>
              </div>
            </template>

            <div class="customer-stats" v-if="customers.length > 0">
              <el-tag type="success">已加载 {{ customers.length }} 个客户</el-tag>
              <el-tag type="info">{{ regions.length }} 个区域</el-tag>
            </div>

            <el-table :data="customers" border stripe max-height="400" style="margin-top: 12px;">
              <el-table-column prop="id" label="编号" width="80" />
              <el-table-column prop="name" label="客户名称" min-width="180" show-overflow-tooltip />
              <el-table-column prop="type" label="类型" width="100" />
              <el-table-column prop="region" label="区域" width="80">
                <template #default="{ row }">
                  <el-tag :color="getRegionColor(row.region)" size="small" style="color: #fff;">
                    {{ getRegionName(row.region) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="timeWindow" label="时间窗" width="120">
                <template #default="{ row }">
                  {{ row.timeStart }}-{{ row.timeEnd }}
                </template>
              </el-table-column>
              <el-table-column prop="lng" label="经度" width="100">
                <template #default="{ row }">{{ row.lng.toFixed(4) }}</template>
              </el-table-column>
              <el-table-column prop="lat" label="纬度" width="100">
                <template #default="{ row }">{{ row.lat.toFixed(4) }}</template>
              </el-table-column>
            </el-table>
          </el-card>
        </div>

        <!-- 节约矩阵 -->
        <div v-if="activeNav === 'matrix'" class="content-section">
          <el-card>
            <template #header>
              <div class="card-header">
                <span>节约里程矩阵</span>
                <div class="header-actions">
                  <el-button size="small" @click="calculateMatrix" :disabled="customers.length < 2">
                    <el-icon><Operation /></el-icon> 计算矩阵
                  </el-button>
                  <el-button size="small" type="success" @click="exportExcel" :disabled="!matrixCalculated">
                    <el-icon><Download /></el-icon> 导出Excel
                  </el-button>
                </div>
              </div>
            </template>

            <div v-if="!matrixCalculated" class="empty-state">
              <el-empty description='请先加载客户数据并点击"计算矩阵"'>
                <el-button type="primary" @click="activeNav = 'customers'">去加载数据</el-button>
              </el-empty>
            </div>

            <div v-else>
              <!-- 统计卡片 -->
              <div class="matrix-stats">
                <div class="stat-card">
                  <div class="stat-value">{{ savingsPairs.length }}</div>
                  <div class="stat-label">客户对总数</div>
                </div>
                <div class="stat-card">
                  <div class="stat-value">{{ maxSaving.toFixed(2) }}</div>
                  <div class="stat-label">最大节约值(km)</div>
                </div>
                <div class="stat-card">
                  <div class="stat-value">{{ minSaving.toFixed(2) }}</div>
                  <div class="stat-label">最小节约值(km)</div>
                </div>
                <div class="stat-card">
                  <div class="stat-value">{{ avgSaving.toFixed(2) }}</div>
                  <div class="stat-label">平均节约值(km)</div>
                </div>
              </div>

              <!-- 热力图 -->
              <div class="heatmap-section">
                <h4>节约矩阵热力图</h4>
                <div class="heatmap-container" ref="heatmapContainer"></div>
                <div class="heatmap-legend">
                  <span class="legend-label">低</span>
                  <div class="legend-gradient"></div>
                  <span class="legend-label">高</span>
                </div>
              </div>

              <!-- 节约值排序列表 -->
              <div class="savings-list-section">
                <h4>节约值排序列表（Top 20）</h4>
                <el-table :data="topSavingsPairs" border stripe size="small">
                  <el-table-column prop="rank" label="排名" width="60" />
                  <el-table-column label="客户对" width="150">
                    <template #default="{ row }">
                      {{ row.i }} - {{ row.j }}
                    </template>
                  </el-table-column>
                  <el-table-column prop="saving" label="节约值(km)" width="120">
                    <template #default="{ row }">
                      <span :style="{ color: getSavingColor(row.saving) }">
                        {{ row.saving.toFixed(2) }}
                      </span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="d0i" label="d(0,i)" width="100">
                    <template #default="{ row }">{{ row.d0i.toFixed(2) }}</template>
                  </el-table-column>
                  <el-table-column prop="d0j" label="d(0,j)" width="100">
                    <template #default="{ row }">{{ row.d0j.toFixed(2) }}</template>
                  </el-table-column>
                  <el-table-column prop="dij" label="d(i,j)" width="100">
                    <template #default="{ row }">{{ row.dij.toFixed(2) }}</template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </el-card>
        </div>

        <!-- 地图展示 -->
        <div v-if="activeNav === 'map'" class="content-section">
          <el-card class="map-card">
            <template #header>
              <div class="card-header">
                <span>客户分布地图</span>
                <div class="header-actions">
                  <el-button-group>
                    <el-button size="small" @click="mapZoomIn">
                      <el-icon><Plus /></el-icon>
                    </el-button>
                    <el-button size="small" @click="mapZoomOut">
                      <el-icon><Minus /></el-icon>
                    </el-button>
                    <el-button size="small" @click="mapReset">
                      <el-icon><Aim /></el-icon>
                    </el-button>
                  </el-button-group>
                </div>
              </div>
            </template>
            <div id="savings-map" ref="mapContainer" class="map-view"></div>
            <div class="map-legend">
              <div class="legend-item">
                <span class="legend-marker depot"></span>
                <span>配送中心</span>
              </div>
              <div class="legend-item">
                <span class="legend-marker region-a"></span>
                <span>芗城北</span>
              </div>
              <div class="legend-item">
                <span class="legend-marker region-b"></span>
                <span>芗城南</span>
              </div>
              <div class="legend-item">
                <span class="legend-marker region-c"></span>
                <span>龙文西</span>
              </div>
              <div class="legend-item">
                <span class="legend-marker region-d"></span>
                <span>龙文东</span>
              </div>
            </div>
          </el-card>
        </div>
      </main>
    </div>

    <!-- 底部操作栏 -->
    <div class="footer-bar">
      <div class="footer-left">
        <el-button @click="saveDraft">
          <el-icon><FolderChecked /></el-icon> 保存草稿
        </el-button>
      </div>
      <div class="footer-center">
        <el-button type="primary" @click="showResults" :disabled="!matrixCalculated">
          <el-icon><DataAnalysis /></el-icon> 查看分析结果
        </el-button>
      </div>
      <div class="footer-right">
        <el-button @click="showHelp">
          <el-icon><QuestionFilled /></el-icon> 帮助
        </el-button>
      </div>
    </div>

    <!-- 帮助弹窗 -->
    <el-dialog v-model="helpDialogVisible" title="使用帮助" width="600px">
      <h4>节约里程法原理：</h4>
      <p>节约里程法是一种经典的车辆路径优化方法，通过计算任意两个客户合并到同一路线后可节约的里程来优化配送路线。</p>
      <p><strong>节约值公式：</strong> S(i,j) = d(0,i) + d(0,j) - d(i,j)</p>
      <ul>
        <li>d(0,i)：配送中心到客户i的距离</li>
        <li>d(0,j)：配送中心到客户j的距离</li>
        <li>d(i,j)：客户i到客户j的距离</li>
      </ul>

      <h4>操作步骤：</h4>
      <ol>
        <li><strong>配送中心：</strong>设置配送中心的名称和坐标</li>
        <li><strong>客户管理：</strong>加载客户数据（支持预设数据或导入Excel）</li>
        <li><strong>节约矩阵：</strong>点击"计算矩阵"生成节约里程矩阵和热力图</li>
        <li><strong>地图展示：</strong>查看客户在地图上的分布情况</li>
      </ol>

      <h4>热力图说明：</h4>
      <p>热力图颜色越深表示节约值越大，优先合并节约值大的客户对可获得更优的路线方案。</p>

      <template #footer>
        <el-button type="primary" @click="helpDialogVisible = false">知道了</el-button>
      </template>
    </el-dialog>

    <!-- 分析结果弹窗 -->
    <el-dialog v-model="resultsDialogVisible" title="节约里程分析结果" width="700px">
      <div class="results-content">
        <h4>距离矩阵统计</h4>
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="客户总数">{{ customers.length }}</el-descriptions-item>
          <el-descriptions-item label="客户对总数">{{ savingsPairs.length }}</el-descriptions-item>
          <el-descriptions-item label="平均到配送中心距离">{{ avgDepotDistance.toFixed(2) }} km</el-descriptions-item>
          <el-descriptions-item label="最远客户距离">{{ maxDepotDistance.toFixed(2) }} km</el-descriptions-item>
        </el-descriptions>

        <h4 style="margin-top: 20px;">节约值分析</h4>
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="最大节约值">{{ maxSaving.toFixed(2) }} km</el-descriptions-item>
          <el-descriptions-item label="最小节约值">{{ minSaving.toFixed(2) }} km</el-descriptions-item>
          <el-descriptions-item label="平均节约值">{{ avgSaving.toFixed(2) }} km</el-descriptions-item>
          <el-descriptions-item label="节约值中位数">{{ medianSaving.toFixed(2) }} km</el-descriptions-item>
        </el-descriptions>

        <h4 style="margin-top: 20px;">推荐合并方案（Top 5）</h4>
        <el-table :data="topSavingsPairs.slice(0, 5)" border size="small">
          <el-table-column prop="rank" label="优先级" width="80" />
          <el-table-column label="客户对">
            <template #default="{ row }">
              {{ getCustomerName(row.i) }} - {{ getCustomerName(row.j) }}
            </template>
          </el-table-column>
          <el-table-column prop="saving" label="节约里程(km)" width="120">
            <template #default="{ row }">{{ row.saving.toFixed(2) }}</template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <el-button @click="resultsDialogVisible = false">关闭</el-button>
        <el-button type="success" @click="exportExcel">导出Excel</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Location, User, Grid, MapLocation,
  Check, Download, Upload, Operation, Plus, Minus, Aim,
  FolderChecked, DataAnalysis, QuestionFilled
} from '@element-plus/icons-vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import * as echarts from 'echarts'
import * as XLSX from 'xlsx'

// 导航项
const navItems = [
  { id: 'depot', label: '配送中心', icon: Location },
  { id: 'customers', label: '客户管理', icon: User },
  { id: 'matrix', label: '节约矩阵', icon: Grid },
  { id: 'map', label: '地图展示', icon: MapLocation }
]

// 区域配置
const regions = [
  { id: 'A', name: '芗城北', color: '#E53935' },
  { id: 'B', name: '芗城南', color: '#FB8C00' },
  { id: 'C', name: '龙文西', color: '#43A047' },
  { id: 'D', name: '龙文东', color: '#1E88E5' }
]

// 预设客户数据
const presetCustomers = [
  { id: 'A01', name: '鲜美生活超市（新华店）', type: '生鲜超市', address: '新华西路126号', region: 'A', lat: 24.521, lng: 117.614, timeStart: '06:00', timeEnd: '08:00', dailyOrders: 15 },
  { id: 'A02', name: '闽南人家酒楼', type: '高端餐厅', address: '延安北路88号', region: 'A', lat: 24.513, lng: 117.620, timeStart: '09:00', timeEnd: '11:00', dailyOrders: 12 },
  { id: 'A03', name: '绿叶菜馆', type: '餐饮店', address: '胜利东路256号', region: 'A', lat: 24.524, lng: 117.633, timeStart: '07:00', timeEnd: '09:00', dailyOrders: 8 },
  { id: 'A04', name: '佳乐福超市（丹霞店）', type: '生鲜超市', address: '丹霞路45号', region: 'A', lat: 24.527, lng: 117.616, timeStart: '06:30', timeEnd: '08:30', dailyOrders: 20 },
  { id: 'A05', name: '漳州宾馆', type: '星级酒店', address: '胜利西路1号', region: 'A', lat: 24.516, lng: 117.614, timeStart: '08:00', timeEnd: '10:00', dailyOrders: 18 },
  { id: 'B01', name: '永辉超市（南昌路店）', type: '生鲜超市', address: '南昌路168号', region: 'B', lat: 24.498, lng: 117.635, timeStart: '06:00', timeEnd: '07:30', dailyOrders: 25 },
  { id: 'B02', name: '海鲜坊', type: '餐饮店', address: '九龙大道56号', region: 'B', lat: 24.494, lng: 117.626, timeStart: '10:00', timeEnd: '12:00', dailyOrders: 10 },
  { id: 'B03', name: '学府餐厅', type: '高校食堂', address: '漳州师院内', region: 'B', lat: 24.509, lng: 117.636, timeStart: '06:00', timeEnd: '07:00', dailyOrders: 30 },
  { id: 'B04', name: '万达广场餐饮区', type: '餐饮连锁', address: '南昌路万达广场B1', region: 'B', lat: 24.498, lng: 117.638, timeStart: '09:00', timeEnd: '11:00', dailyOrders: 22 },
  { id: 'B05', name: '金海岸大酒店', type: '星级酒店', address: '瑞京路99号', region: 'B', lat: 24.512, lng: 117.620, timeStart: '08:00', timeEnd: '10:00', dailyOrders: 15 },
  { id: 'B06', name: '农贸市场批发商（老陈）', type: '批发商', address: '漳华路农贸市场', region: 'B', lat: 24.512, lng: 117.641, timeStart: '05:30', timeEnd: '06:30', dailyOrders: 50 },
  { id: 'C01', name: '蓝田社区生鲜店', type: '社区店', address: '蓝田镇迎宾路12号', region: 'C', lat: 24.508, lng: 117.655, timeStart: '07:00', timeEnd: '09:00', dailyOrders: 8 },
  { id: 'C02', name: '龙文实验小学食堂', type: '学校食堂', address: '龙文大道156号', region: 'C', lat: 24.523, lng: 117.660, timeStart: '06:30', timeEnd: '07:30', dailyOrders: 20 },
  { id: 'C03', name: '朝阳社区便利店', type: '社区店', address: '朝阳路78号', region: 'C', lat: 24.502, lng: 117.653, timeStart: '08:00', timeEnd: '10:00', dailyOrders: 6 },
  { id: 'C04', name: '龙文区政府食堂', type: '机关食堂', address: '龙文大道1号', region: 'C', lat: 24.520, lng: 117.668, timeStart: '07:00', timeEnd: '08:00', dailyOrders: 25 },
  { id: 'C05', name: '东方明珠酒店', type: '商务酒店', address: '腾飞路188号', region: 'C', lat: 24.519, lng: 117.672, timeStart: '09:00', timeEnd: '11:00', dailyOrders: 12 },
  { id: 'D01', name: '工业园区员工食堂A', type: '企业食堂', address: '蓝田工业园A区', region: 'D', lat: 24.509, lng: 117.709, timeStart: '06:00', timeEnd: '07:00', dailyOrders: 35 },
  { id: 'D02', name: '工业园区员工食堂B', type: '企业食堂', address: '蓝田工业园B区', region: 'D', lat: 24.505, lng: 117.697, timeStart: '06:30', timeEnd: '07:30', dailyOrders: 30 },
  { id: 'D03', name: '正新鸡排（龙文店）', type: '餐饮连锁', address: '水仙大街66号', region: 'D', lat: 24.516, lng: 117.699, timeStart: '10:00', timeEnd: '14:00', dailyOrders: 5 },
  { id: 'D04', name: '沃尔玛（龙文店）', type: '大型超市', address: '水仙大街128号', region: 'D', lat: 24.517, lng: 117.697, timeStart: '07:00', timeEnd: '09:00', dailyOrders: 28 }
]

// 状态
const activeNav = ref('depot')
const mapContainer = ref(null)
const heatmapContainer = ref(null)
let map = null
let heatmapChart = null

const depot = ref({
  name: '绿鲜源物流中心',
  address: '龙文区蓝田工业园区',
  lng: 117.6723,
  lat: 24.5094
})

const customers = ref([])
const distanceMatrix = ref({})
const savingsMatrix = ref({})
const savingsPairs = ref([])
const matrixCalculated = ref(false)

// 弹窗
const helpDialogVisible = ref(false)
const resultsDialogVisible = ref(false)

// 计算属性
const topSavingsPairs = computed(() => {
  return savingsPairs.value.slice(0, 20).map((pair, index) => ({
    ...pair,
    rank: index + 1
  }))
})

const maxSaving = computed(() => {
  if (savingsPairs.value.length === 0) return 0
  return Math.max(...savingsPairs.value.map(p => p.saving))
})

const minSaving = computed(() => {
  if (savingsPairs.value.length === 0) return 0
  return Math.min(...savingsPairs.value.map(p => p.saving))
})

const avgSaving = computed(() => {
  if (savingsPairs.value.length === 0) return 0
  const sum = savingsPairs.value.reduce((acc, p) => acc + p.saving, 0)
  return sum / savingsPairs.value.length
})

const medianSaving = computed(() => {
  if (savingsPairs.value.length === 0) return 0
  const sorted = [...savingsPairs.value].sort((a, b) => a.saving - b.saving)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid].saving : (sorted[mid - 1].saving + sorted[mid].saving) / 2
})

const avgDepotDistance = computed(() => {
  if (customers.value.length === 0) return 0
  const sum = customers.value.reduce((acc, c) => acc + (distanceMatrix.value[`0-${c.id}`] || 0), 0)
  return sum / customers.value.length
})

const maxDepotDistance = computed(() => {
  if (customers.value.length === 0) return 0
  return Math.max(...customers.value.map(c => distanceMatrix.value[`0-${c.id}`] || 0))
})

// 方法
const getRegionColor = (regionId) => {
  return regions.find(r => r.id === regionId)?.color || '#666'
}

const getRegionName = (regionId) => {
  return regions.find(r => r.id === regionId)?.name || regionId
}

const getCustomerName = (id) => {
  return customers.value.find(c => c.id === id)?.name || id
}

const getSavingColor = (saving) => {
  const ratio = (saving - minSaving.value) / (maxSaving.value - minSaving.value || 1)
  if (ratio > 0.7) return '#E53935'
  if (ratio > 0.4) return '#FB8C00'
  return '#43A047'
}

// Haversine公式计算两点间距离（km）
const haversineDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371 // 地球半径(km)
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

// 保存配送中心
const saveDepot = () => {
  ElMessage.success('配送中心信息已保存')
  if (matrixCalculated.value) {
    calculateMatrix()
  }
}

// 下载模板
const downloadTemplate = () => {
  try {
    const wb = XLSX.utils.book_new()

    // 模板数据（含示例和说明）
    const templateData = [
      {
        '客户编号': 'A01',
        '客户名称': '鲜美生活超市',
        '详细地址': '新华西路126号',
        '客户类型': '生鲜超市',
        '所属区域': '芗城北',
        '收货时间窗': '6:00-8:00',
        '日均订单量': 15,
        '经度': 117.614,
        '纬度': 24.521
      },
      {
        '客户编号': 'A02',
        '客户名称': '闽南人家酒楼',
        '详细地址': '延安北路88号',
        '客户类型': '高端餐厅',
        '所属区域': '芗城北',
        '收货时间窗': '9:00-11:00',
        '日均订单量': 12,
        '经度': 117.620,
        '纬度': 24.513
      },
      {
        '客户编号': '(必填，唯一)',
        '客户名称': '(必填)',
        '详细地址': '(必填)',
        '客户类型': '(选填)',
        '所属区域': '(选填：芗城北/芗城南/龙文西/龙文东)',
        '收货时间窗': '(选填，格式HH:MM-HH:MM)',
        '日均订单量': '(选填，整数)',
        '经度': '(必填，如117.614)',
        '纬度': '(必填，如24.521)'
      }
    ]

    const ws = XLSX.utils.json_to_sheet(templateData)

    // 设置列宽
    ws['!cols'] = [
      { wch: 12 },  // 客户编号
      { wch: 20 },  // 客户名称
      { wch: 25 },  // 详细地址
      { wch: 12 },  // 客户类型
      { wch: 30 },  // 所属区域
      { wch: 25 },  // 收货时间窗
      { wch: 12 },  // 日均订单量
      { wch: 15 },  // 经度
      { wch: 15 }   // 纬度
    ]

    XLSX.utils.book_append_sheet(wb, ws, '客户数据模板')

    XLSX.writeFile(wb, '客户数据导入模板.xlsx')
    ElMessage.success('模板下载成功')
  } catch (error) {
    console.error('模板下载失败:', error)
    ElMessage.error('模板下载失败')
  }
}

// 加载预设数据
const loadPresetData = () => {
  customers.value = [...presetCustomers]
  matrixCalculated.value = false
  ElMessage.success(`已加载 ${customers.value.length} 个客户数据`)
}

// 计算距离和节约矩阵
const calculateMatrix = () => {
  if (customers.value.length < 2) {
    ElMessage.warning('至少需要2个客户才能计算')
    return
  }

  // 计算距离矩阵
  const dm = {}
  const depotLat = depot.value.lat
  const depotLng = depot.value.lng

  // 配送中心到各客户的距离
  customers.value.forEach(c => {
    const d = haversineDistance(depotLat, depotLng, c.lat, c.lng)
    dm[`0-${c.id}`] = d
    dm[`${c.id}-0`] = d
  })

  // 客户间距离
  for (let i = 0; i < customers.value.length; i++) {
    for (let j = i + 1; j < customers.value.length; j++) {
      const ci = customers.value[i]
      const cj = customers.value[j]
      const d = haversineDistance(ci.lat, ci.lng, cj.lat, cj.lng)
      dm[`${ci.id}-${cj.id}`] = d
      dm[`${cj.id}-${ci.id}`] = d
    }
  }

  distanceMatrix.value = dm

  // 计算节约矩阵
  const sm = {}
  const pairs = []

  for (let i = 0; i < customers.value.length; i++) {
    for (let j = i + 1; j < customers.value.length; j++) {
      const ci = customers.value[i]
      const cj = customers.value[j]
      const d0i = dm[`0-${ci.id}`]
      const d0j = dm[`0-${cj.id}`]
      const dij = dm[`${ci.id}-${cj.id}`]
      const saving = d0i + d0j - dij

      sm[`${ci.id}-${cj.id}`] = saving
      sm[`${cj.id}-${ci.id}`] = saving

      pairs.push({
        i: ci.id,
        j: cj.id,
        saving,
        d0i,
        d0j,
        dij
      })
    }
  }

  savingsMatrix.value = sm
  savingsPairs.value = pairs.sort((a, b) => b.saving - a.saving)
  matrixCalculated.value = true

  ElMessage.success('节约矩阵计算完成')

  // 渲染热力图
  nextTick(() => {
    renderHeatmap()
  })
}

// 渲染热力图
const renderHeatmap = () => {
  if (!heatmapContainer.value) return

  if (heatmapChart) {
    heatmapChart.dispose()
  }

  heatmapChart = echarts.init(heatmapContainer.value)

  const customerIds = customers.value.map(c => c.id)
  const data = []

  for (let i = 0; i < customerIds.length; i++) {
    for (let j = 0; j < customerIds.length; j++) {
      if (i === j) {
        data.push([i, j, 0])
      } else {
        const key = `${customerIds[i]}-${customerIds[j]}`
        data.push([i, j, savingsMatrix.value[key] || 0])
      }
    }
  }

  const option = {
    tooltip: {
      position: 'top',
      formatter: (params) => {
        const i = customerIds[params.data[0]]
        const j = customerIds[params.data[1]]
        return `${i} - ${j}<br/>节约值: ${params.data[2].toFixed(2)} km`
      }
    },
    grid: {
      top: 10,
      left: 50,
      right: 10,
      bottom: 50
    },
    xAxis: {
      type: 'category',
      data: customerIds,
      axisLabel: { rotate: 45, fontSize: 10 }
    },
    yAxis: {
      type: 'category',
      data: customerIds,
      axisLabel: { fontSize: 10 }
    },
    visualMap: {
      min: 0,
      max: maxSaving.value,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: 0,
      inRange: {
        color: ['#e8f5e9', '#a5d6a7', '#66bb6a', '#fb8c00', '#e53935']
      }
    },
    series: [{
      type: 'heatmap',
      data,
      label: { show: false },
      emphasis: {
        itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0, 0, 0, 0.5)' }
      }
    }]
  }

  heatmapChart.setOption(option)
}

// 导出Excel
const exportExcel = () => {
  if (!matrixCalculated.value) {
    ElMessage.warning('请先计算节约矩阵')
    return
  }

  try {
    const wb = XLSX.utils.book_new()

    // Sheet1: 客户数据
    const customerData = customers.value.map(c => ({
      '编号': c.id,
      '客户名称': c.name,
      '类型': c.type,
      '区域': getRegionName(c.region),
      '地址': c.address,
      '经度': c.lng,
      '纬度': c.lat,
      '时间窗': `${c.timeStart}-${c.timeEnd}`,
      '日均订单': c.dailyOrders
    }))
    const ws1 = XLSX.utils.json_to_sheet(customerData)
    XLSX.utils.book_append_sheet(wb, ws1, '客户数据')

    // Sheet2: 距离矩阵
    const customerIds = ['配送中心', ...customers.value.map(c => c.id)]
    const distanceData = []
    for (let i = 0; i < customerIds.length; i++) {
      const row = { '': customerIds[i] }
      for (let j = 0; j < customerIds.length; j++) {
        if (i === j) {
          row[customerIds[j]] = 0
        } else {
          const fromId = i === 0 ? '0' : customerIds[i]
          const toId = j === 0 ? '0' : customerIds[j]
          const key = `${fromId}-${toId}`
          row[customerIds[j]] = distanceMatrix.value[key]?.toFixed(2) || '-'
        }
      }
      distanceData.push(row)
    }
    const ws2 = XLSX.utils.json_to_sheet(distanceData)
    XLSX.utils.book_append_sheet(wb, ws2, '距离矩阵')

    // Sheet3: 节约矩阵
    const savingsData = []
    const ids = customers.value.map(c => c.id)
    for (let i = 0; i < ids.length; i++) {
      const row = { '': ids[i] }
      for (let j = 0; j < ids.length; j++) {
        if (i === j) {
          row[ids[j]] = '-'
        } else {
          const key = `${ids[i]}-${ids[j]}`
          row[ids[j]] = savingsMatrix.value[key]?.toFixed(2) || '-'
        }
      }
      savingsData.push(row)
    }
    const ws3 = XLSX.utils.json_to_sheet(savingsData)
    XLSX.utils.book_append_sheet(wb, ws3, '节约矩阵')

    // Sheet4: 节约值排序
    const rankData = savingsPairs.value.map((pair, index) => ({
      '排名': index + 1,
      '客户i': pair.i,
      '客户j': pair.j,
      '节约值(km)': pair.saving.toFixed(2),
      'd(0,i)': pair.d0i.toFixed(2),
      'd(0,j)': pair.d0j.toFixed(2),
      'd(i,j)': pair.dij.toFixed(2)
    }))
    const ws4 = XLSX.utils.json_to_sheet(rankData)
    XLSX.utils.book_append_sheet(wb, ws4, '节约值排序')

    // 导出文件
    const fileName = `节约里程计算结果_${new Date().toLocaleDateString().replace(/\//g, '-')}.xlsx`
    XLSX.writeFile(wb, fileName)
    ElMessage.success('Excel导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败，请重试')
  }
}

// 初始化地图
const initMap = () => {
  if (!mapContainer.value) return

  // 确保销毁旧的地图实例
  if (map) {
    map.remove()
    map = null
  }

  map = L.map(mapContainer.value, {
    center: [depot.value.lat, depot.value.lng],
    zoom: 12,
    zoomControl: false
  })

  // 使用本地离线瓦片（动态路径适配开发/生产环境）
  const tileUrl = import.meta.env.BASE_URL + 'tiles/{z}/{x}/{y}.png'
  L.tileLayer(tileUrl, {
    attribution: '&copy; OpenStreetMap (离线)',
    maxZoom: 16,
    minZoom: 12,
    errorTileUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN88P9/PQAJrwN7kzaWbwAAAABJRU5ErkJggg=='
  }).addTo(map)

  renderMapMarkers()
}

// 渲染地图标记
const renderMapMarkers = () => {
  if (!map) return

  // 清除现有标记
  map.eachLayer(layer => {
    if (layer instanceof L.Marker) map.removeLayer(layer)
  })

  // 配送中心标记
  const depotIcon = L.divIcon({
    className: 'depot-icon',
    html: `<div style="
      width: 40px; height: 40px;
      background: #1E88E5;
      border: 3px solid #fff;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      color: #fff; font-weight: bold;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    ">DC</div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20]
  })

  L.marker([depot.value.lat, depot.value.lng], { icon: depotIcon })
    .addTo(map)
    .bindPopup(`<strong>${depot.value.name}</strong><br/>${depot.value.address}`)

  // 客户标记
  customers.value.forEach(customer => {
    const color = getRegionColor(customer.region)
    const icon = L.divIcon({
      className: 'customer-icon',
      html: `<div style="
        width: 28px; height: 28px;
        background: ${color};
        border: 2px solid #fff;
        border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        color: #fff; font-size: 10px; font-weight: bold;
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
      ">${customer.id.slice(-2)}</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    })

    L.marker([customer.lat, customer.lng], { icon })
      .addTo(map)
      .bindPopup(`
        <strong>${customer.id} - ${customer.name}</strong><br/>
        类型: ${customer.type}<br/>
        区域: ${getRegionName(customer.region)}<br/>
        时间窗: ${customer.timeStart}-${customer.timeEnd}
      `)
  })
}

// 地图控制
const mapZoomIn = () => map?.zoomIn()
const mapZoomOut = () => map?.zoomOut()
const mapReset = () => map?.setView([depot.value.lat, depot.value.lng], 12)

// 保存草稿
const saveDraft = () => {
  try {
    const draft = { depot: depot.value, customers: customers.value }
    localStorage.setItem('savingsMethodDraft', JSON.stringify(draft))
    ElMessage.success('草稿已保存')
  } catch (e) {
    ElMessage.error('保存失败')
  }
}

// 显示结果
const showResults = () => {
  resultsDialogVisible.value = true
}

// 帮助
const showHelp = () => {
  helpDialogVisible.value = true
}

// 监听导航切换
watch(activeNav, (newVal, oldVal) => {
  // 离开地图页时销毁地图实例（因为v-if会移除DOM）
  if (oldVal === 'map' && map) {
    map.remove()
    map = null
  }

  // 进入地图页时初始化
  if (newVal === 'map') {
    nextTick(() => {
      initMap()
    })
  }
})

// 生命周期
onMounted(() => {
  // 尝试加载草稿
  try {
    const draft = localStorage.getItem('savingsMethodDraft')
    if (draft) {
      const data = JSON.parse(draft)
      if (data.depot) depot.value = data.depot
    }
  } catch (e) {}
})

onUnmounted(() => {
  if (map) map.remove()
  if (heatmapChart) heatmapChart.dispose()
})
</script>

<style scoped>
.savings-page {
  min-height: 100%;
  background: #f5f7fa;
}

.breadcrumb {
  font-size: 14px;
  color: #666;
  margin-bottom: 16px;
}

.breadcrumb .current {
  color: #1890ff;
}

.main-container {
  height: calc(100vh - 200px);
  display: flex;
  overflow: hidden;
}

/* 左侧导航 */
.left-nav {
  width: 180px;
  background: #fff;
  border-right: 1px solid #e0e0e0;
  padding: 16px 0;
}

.nav-menu {
  display: flex;
  flex-direction: column;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 20px;
  cursor: pointer;
  color: #666;
  font-size: 14px;
  transition: all 0.2s;
  border-left: 3px solid transparent;
}

.nav-item:hover {
  background: #f5f7fa;
  color: #1890ff;
}

.nav-item.active {
  background: #e6f7ff;
  color: #1890ff;
  border-left-color: #1890ff;
}

/* 主内容 */
.main-content {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
}

.content-section {
  height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.depot-info {
  margin-top: 16px;
}

.depot-info h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #333;
}

.customer-stats {
  display: flex;
  gap: 12px;
}

.empty-state {
  padding: 60px 0;
}

/* 统计卡片 */
.matrix-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #1890ff;
}

.stat-label {
  font-size: 12px;
  color: #666;
  margin-top: 4px;
}

/* 热力图 */
.heatmap-section {
  margin-bottom: 24px;
}

.heatmap-section h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #333;
}

.heatmap-container {
  height: 400px;
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
}

.heatmap-legend {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 8px;
}

.legend-label {
  font-size: 12px;
  color: #666;
}

.legend-gradient {
  width: 200px;
  height: 12px;
  background: linear-gradient(to right, #e8f5e9, #a5d6a7, #66bb6a, #fb8c00, #e53935);
  border-radius: 2px;
}

/* 节约值列表 */
.savings-list-section h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #333;
}

/* 地图 */
.map-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.map-card :deep(.el-card__body) {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0;
}

.map-view {
  flex: 1;
  min-height: 400px;
}

.map-legend {
  display: flex;
  justify-content: center;
  gap: 20px;
  padding: 12px;
  background: #f8f9fa;
  border-top: 1px solid #e0e0e0;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
}

.legend-marker {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid #fff;
  box-shadow: 0 1px 2px rgba(0,0,0,0.2);
}

.legend-marker.depot { background: #1E88E5; }
.legend-marker.region-a { background: #E53935; }
.legend-marker.region-b { background: #FB8C00; }
.legend-marker.region-c { background: #43A047; }
.legend-marker.region-d { background: #1E88E5; }

/* 底部操作栏 */
.footer-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 24px;
  background: #fff;
  border-top: 1px solid #e0e0e0;
}

.footer-center {
  display: flex;
  gap: 12px;
}

/* 结果内容 */
.results-content h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #333;
}
</style>
