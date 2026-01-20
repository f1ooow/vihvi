<template>
  <el-config-provider :locale="zhCn">
    <!-- 首页布局：全屏显示首页组件 -->
    <router-view v-if="isHomePage" />

    <!-- 仿真平台布局：header + sidebar + content -->
    <div v-else class="app-container">
      <!-- 头部 -->
      <header class="app-header">
        <div class="logo">
          <div class="logo-icon">
            <el-icon :size="22"><Van /></el-icon>
          </div>
          <span>智慧物流与供应链仿真系统</span>
        </div>
        <div class="header-right">
          <el-popover placement="bottom" :width="140" trigger="click">
            <template #reference>
              <span class="header-time clickable">{{ systemStore.formattedDate }}</span>
            </template>
            <div class="year-list">
              <div
                v-for="year in availableYears"
                :key="year"
                class="year-item"
                :class="{ active: year === currentYear }"
                @click="onYearChange(year)"
              >
                {{ year }}年
              </div>
            </div>
          </el-popover>
          <el-dropdown trigger="click" @command="handleUserCommand">
            <div class="user-info" tabindex="0" role="button" aria-label="用户菜单">
              <el-icon :size="32" class="avatar"><Avatar /></el-icon>
              <span>供应链管理专员</span>
              <el-icon class="dropdown-arrow"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="data-management">
                  <el-icon><Coin /></el-icon>
                  数据管理
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <!-- 主体 -->
      <div class="main-container">
        <!-- 侧边栏 -->
        <aside
          class="sidebar"
          :class="sidebarClass"
          @mouseenter="onSidebarEnter"
          @mouseleave="onSidebarLeave"
        >
          <!-- 收起状态的触发区域 -->
          <div v-if="isFullscreenPage && !sidebarHovering" class="sidebar-trigger">
            <el-icon :size="20"><Menu /></el-icon>
          </div>
          <el-menu
            :default-active="activeMenu"
            class="sidebar-menu"
            background-color="#001529"
            text-color="rgba(255,255,255,0.75)"
            active-text-color="#ffffff"
            router
          >
            <!-- 数据中心 -->
            <el-sub-menu index="data-center">
              <template #title>
                <el-icon><DataAnalysis /></el-icon>
                <span>数据中心</span>
              </template>
              <el-menu-item index="/data-center/sales">销售数据</el-menu-item>
              <el-menu-item index="/data-center/purchase">采购数据</el-menu-item>
              <el-menu-item index="/data-center/inventory">库存台账</el-menu-item>
              <el-menu-item index="/data-center/logistics">物流配送</el-menu-item>
              <el-menu-item index="/data-center/expenses">费用明细</el-menu-item>
              <el-menu-item index="/data-center/sandbox">需求波动决策</el-menu-item>
            </el-sub-menu>

            <!-- 生产计划 -->
            <el-sub-menu index="production">
              <template #title>
                <el-icon><SetUp /></el-icon>
                <span>生产计划</span>
              </template>
              <el-menu-item index="/production/requirement">生产计划需求</el-menu-item>
              <el-menu-item index="/production/formulation">生产计划制定</el-menu-item>
              <el-menu-item index="/production/work-order">填写生产工单</el-menu-item>
              <el-menu-item index="/production/dashboard">生产计划看板</el-menu-item>
            </el-sub-menu>

            <!-- 供应商管理（项目三全部内容） -->
            <el-sub-menu index="supplier">
              <template #title>
                <el-icon><OfficeBuilding /></el-icon>
                <span>供应商管理</span>
              </template>
              <el-menu-item-group title="供应商准入管理">
                <el-menu-item index="/supplier/audit">供应商准入审核</el-menu-item>
                <el-menu-item index="/supplier/rfi">RFI信息邀请</el-menu-item>
                <el-menu-item index="/supplier/rating">供应商打分与评级</el-menu-item>
                <el-menu-item index="/supplier/avl">AVL名录管理</el-menu-item>
              </el-menu-item-group>
              <el-menu-item-group title="采购执行">
                <el-menu-item index="/supplier/demand">采购订单创建</el-menu-item>
                <el-menu-item index="/supplier/contract">电子合同签约</el-menu-item>
                <el-menu-item index="/supplier/tracking">跟踪订单履约进度</el-menu-item>
                <el-menu-item index="/supplier/matching">三单匹配校验</el-menu-item>
              </el-menu-item-group>
              <el-menu-item-group title="供应商绩效管理">
                <el-menu-item index="/supplier/dashboard">绩效看板构建</el-menu-item>
                <el-menu-item index="/supplier/quota">供应商配额调整</el-menu-item>
              </el-menu-item-group>
              <el-menu-item-group title="风险与合规">
                <el-menu-item index="/supplier/liability">履约异常处理</el-menu-item>
                <el-menu-item index="/supplier/claim">商业索赔处理</el-menu-item>
              </el-menu-item-group>
            </el-sub-menu>

            <!-- 仓储管理 -->
            <el-sub-menu index="warehouse">
              <template #title>
                <el-icon><Box /></el-icon>
                <span>仓储管理</span>
              </template>
              <el-menu-item index="/warehouse/layout">布局规划</el-menu-item>
              <el-menu-item index="/warehouse/equipment">设备配置</el-menu-item>
              <el-menu-item index="/warehouse/inbound">入库管理</el-menu-item>
              <el-menu-item index="/warehouse/stock">在库管理</el-menu-item>
              <el-menu-item index="/warehouse/outbound">出库管理</el-menu-item>
            </el-sub-menu>

            <!-- 物流运输 -->
            <el-sub-menu index="logistics">
              <template #title>
                <el-icon><Van /></el-icon>
                <span>物流运输</span>
              </template>
              <el-menu-item index="/logistics/multimodal">冷链多式联运</el-menu-item>
              <el-menu-item index="/logistics/routing">路线规划</el-menu-item>
            </el-sub-menu>

            <!-- 配送管理 -->
            <el-sub-menu index="delivery">
              <template #title>
                <el-icon><Promotion /></el-icon>
                <span>配送管理</span>
              </template>
              <el-menu-item index="/delivery/order">订单管理</el-menu-item>
              <el-menu-item index="/delivery/picking">拣货管理</el-menu-item>
              <el-menu-item index="/delivery/dispatch">配送管理</el-menu-item>
            </el-sub-menu>

            <!-- 绩效管理 -->
            <el-sub-menu index="performance">
              <template #title>
                <el-icon><TrendCharts /></el-icon>
                <span>绩效管理</span>
              </template>
              <el-menu-item index="/performance/dashboard">绩效仪表盘</el-menu-item>
              <el-menu-item index="/performance/report">绩效报表</el-menu-item>
            </el-sub-menu>
          </el-menu>

          <!-- 底部返回首页按钮 -->
          <div class="sidebar-footer">
            <button class="home-btn" @click="goHome">
              <el-icon><HomeFilled /></el-icon>
              返回首页
            </button>
          </div>
        </aside>

        <!-- 内容区 -->
        <main class="content" :class="{ fullscreen: isFullscreenPage }">
          <router-view />
        </main>
      </div>
    </div>

    <!-- 数据管理弹窗 -->
    <DataManagementDialog v-model="showDataManagement" />
  </el-config-provider>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import { Menu, HomeFilled, Coin, ArrowDown } from '@element-plus/icons-vue'
import { useSystemStore } from '@/stores/system'
import DataManagementDialog from '@/components/DataManagementDialog.vue'

const route = useRoute()
const router = useRouter()
const systemStore = useSystemStore()

// 可选年份列表（2026-2035）
const availableYears = [2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035]

// 当前选中的年份
const currentYear = ref(systemStore.systemYear)

// 年份变更处理
const onYearChange = (year) => {
  currentYear.value = year
  systemStore.setYear(year)
}

const activeMenu = computed(() => route.path)

// 当前是否为首页
const isHomePage = computed(() => {
  return route.meta.layout === 'home'
})

// 需要全屏显示的路由（项目5的页面 + 决策沙盘）
const fullscreenRoutes = [
  '/logistics/multimodal',  // 冷链多式联运
  '/logistics/routing',     // 路线规划
  '/data-center/sandbox'    // 需求波动决策沙盘
]

// 当前是否为全屏页面
const isFullscreenPage = computed(() => {
  return fullscreenRoutes.includes(route.path)
})

// 侧边栏悬浮状态
const sidebarHovering = ref(false)

// 数据管理弹窗
const showDataManagement = ref(false)

// 侧边栏样式类
const sidebarClass = computed(() => ({
  collapsed: isFullscreenPage.value && !sidebarHovering.value,
  hovering: isFullscreenPage.value && sidebarHovering.value
}))

// 鼠标进入侧边栏
const onSidebarEnter = () => {
  if (isFullscreenPage.value) {
    sidebarHovering.value = true
  }
}

// 鼠标离开侧边栏
const onSidebarLeave = () => {
  if (isFullscreenPage.value) {
    sidebarHovering.value = false
  }
}

// 返回首页
const goHome = () => {
  router.push('/')
}

// 用户下拉菜单命令处理
const handleUserCommand = (command) => {
  if (command === 'data-management') {
    showDataManagement.value = true
  }
}

</script>

<style scoped>
.app-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.app-header {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
  padding: 0 24px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
  flex-shrink: 0;
  position: relative;
  z-index: 2000;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 20px;
  font-weight: 600;
}

.logo-icon {
  width: 36px;
  height: 36px;
  background: white;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1e3c72;
  font-weight: bold;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.header-time {
  font-size: 14px;
  opacity: 0.9;
}

.header-time.clickable {
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background 0.2s;
}

.header-time.clickable:hover {
  background: rgba(255, 255, 255, 0.15);
}

.year-list {
  max-height: 240px;
  overflow-y: auto;
}

.year-item {
  padding: 8px 12px;
  cursor: pointer;
  border-radius: 4px;
  font-size: 14px;
  color: #333;
  transition: background 0.15s;
}

.year-item:hover {
  background: #f5f5f5;
}

.year-item.active {
  color: #409eff;
  font-weight: 500;
  background: #ecf5ff;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 6px;
  color: white;
}

.user-info:hover {
  background: rgba(255,255,255,0.1);
}

.dropdown-arrow {
  font-size: 12px;
  margin-left: 4px;
  opacity: 0.8;
}

.avatar {
  background: #4CAF50;
}

.main-container {
  display: flex;
  flex: 1;
  overflow: hidden;
  position: relative;
}

.sidebar {
  width: 220px;
  background: #001529;
  overflow-x: hidden;
  flex-shrink: 0;
  transition: width 0.3s ease;
  display: flex;
  flex-direction: column;
}

/* 侧边栏收起状态 */
.sidebar.collapsed {
  width: 48px;
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  z-index: 999;
  overflow: hidden;
}

.sidebar.collapsed .sidebar-menu {
  display: none;
}

/* 侧边栏悬浮状态 */
.sidebar.hovering {
  width: 220px;
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  z-index: 999;
  box-shadow: 4px 0 12px rgba(0, 0, 0, 0.25);
  overflow-y: auto;
  overflow-x: hidden;
}

.sidebar.hovering .sidebar-trigger {
  display: none;
}

/* 收起状态的触发区域 */
.sidebar-trigger {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.65);
  cursor: pointer;
}

.sidebar-trigger:hover {
  color: #fff;
}

.sidebar-menu {
  flex: 1;
  border-right: none;
  overflow-y: auto;
}

.sidebar-footer {
  padding: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  flex-shrink: 0;
}

.sidebar.collapsed .sidebar-footer {
  display: none;
}

.sidebar-footer .home-btn {
  width: 100%;
  height: 40px;
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  border: none;
  border-radius: 8px;
  color: #fff;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: opacity 0.2s, transform 0.2s;
}

.sidebar-footer .home-btn:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}

.sidebar-menu :deep(.el-sub-menu__title) {
  height: 48px;
}

.sidebar-menu :deep(.el-menu-item) {
  height: 44px;
}

.sidebar-menu :deep(.el-menu-item.is-active) {
  background: #1890ff !important;
}

.sidebar-menu :deep(.el-menu-item-group__title) {
  padding-left: 20px !important;
  color: rgba(255,255,255,0.45);
  font-size: 12px;
  line-height: 30px;
}

.content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  background: white;
  display: flex;
  flex-direction: column;
}

/* 全屏模式下的内容区 */
.content.fullscreen {
  margin-left: 48px;
  padding: 0;
}
</style>
