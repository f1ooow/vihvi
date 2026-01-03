<template>
  <div class="home-container">
    <!-- 左侧导航面板 -->
    <aside class="nav-panel">
      <div class="nav-header">
        <div class="logo-area">
          <div class="logo-icon">
            <el-icon :size="20"><Van /></el-icon>
          </div>
          <span class="logo-text">智慧物流与供应链仿真平台</span>
        </div>
      </div>

      <el-tree
        ref="treeRef"
        :data="filteredNavigationTree"
        :props="treeProps"
        node-key="id"
        highlight-current
        accordion
        :expand-on-click-node="true"
        :default-expanded-keys="defaultExpandedKeys"
        @node-click="handleNodeClick"
        @node-expand="handleNodeExpand"
        class="nav-tree"
        icon-class="el-icon-arrow-right"
      >
        <template #default="{ node, data }">
          <div class="tree-node-content">
            <div class="node-indicator" :class="data.type"></div>
            <span class="node-label">{{ node.label }}</span>
          </div>
        </template>
      </el-tree>

      <div class="nav-footer">
        <button class="entry-btn" @click="enterPlatform">
          <span class="btn-text">进入仿真平台</span>
          <div class="btn-icon">
            <el-icon><Right /></el-icon>
          </div>
        </button>
      </div>
    </aside>

    <!-- 右侧详情面板 -->
    <main ref="detailPanelRef" class="detail-panel">
      <!-- 欢迎页 -->
      <div v-if="!currentProject" class="welcome-page">
        <div class="welcome-hero">
          <div class="hero-badge">智慧物流与供应链</div>
          <h1 class="hero-title">仿真教学系统</h1>
          <p class="hero-desc">选择左侧项目开始学习，或直接进入仿真平台进行实操练习</p>
          <div class="hero-stats">
            <div class="hero-stat">
              <span class="stat-value">{{ stats.projects }}</span>
              <span class="stat-name">个项目</span>
            </div>
            <div class="stat-divider"></div>
            <div class="hero-stat">
              <span class="stat-value">{{ stats.tasks }}</span>
              <span class="stat-name">个任务</span>
            </div>
            <div class="stat-divider"></div>
            <div class="hero-stat">
              <span class="stat-value">{{ stats.activities }}</span>
              <span class="stat-name">个活动</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 项目文档视图 -->
      <div v-else class="doc-view">
        <div class="project-section">
          <div class="project-card">
            <div class="project-icon">
              <el-icon :size="24"><Notebook /></el-icon>
            </div>
            <div class="project-info">
              <h1 class="project-title">{{ currentProject.label }}</h1>
              <p class="project-desc">{{ currentProject.description }}</p>
            </div>
          </div>
        </div>

        <!-- 任务轮播区域 - 自定义实现 -->
        <div class="task-carousel-wrapper">
          <!-- 当前任务内容 -->
          <div
            v-for="(task, taskIndex) in currentProject.children"
            :key="task.id"
            v-show="taskIndex === activeTaskIndex"
            class="task-slide"
          >
            <div class="task-section">
              <div class="task-header">
                <span class="task-number">{{ String(taskIndex + 1).padStart(2, '0') }}</span>
                <div class="task-info">
                  <h2 class="task-title">{{ task.label }}</h2>
                  <p class="task-desc">{{ task.description }}</p>
                </div>
              </div>

              <div class="activities-list">
                <div
                  v-for="(activity, actIndex) in task.children"
                  :key="activity.id"
                  :id="activity.id"
                  class="activity-item"
                  :class="{ clickable: activity.simulation }"
                  @click="activity.simulation && jumpToSimulation(activity)"
                >
                  <div class="activity-index">{{ actIndex + 1 }}</div>
                  <div class="activity-content">
                    <div class="activity-header">
                      <h3 class="activity-title">{{ activity.label }}</h3>
                      <span v-if="activity.simulation" class="activity-link">
                        进入平台 <el-icon><Right /></el-icon>
                      </span>
                    </div>
                    <p class="activity-desc">{{ activity.content }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 分页控制器 -->
          <div v-if="currentProject.children?.length > 1" class="carousel-pagination">
            <button
              class="pagination-btn"
              :disabled="activeTaskIndex === 0"
              @click="activeTaskIndex--"
            >
              <el-icon><ArrowLeft /></el-icon>
            </button>
            <div class="pagination-dots">
              <button
                v-for="(task, index) in currentProject.children"
                :key="task.id"
                class="pagination-dot"
                :class="{ active: index === activeTaskIndex }"
                @click="activeTaskIndex = index"
              />
            </div>
            <span class="pagination-text">{{ activeTaskIndex + 1 }} / {{ currentProject.children.length }}</span>
            <button
              class="pagination-btn"
              :disabled="activeTaskIndex === currentProject.children.length - 1"
              @click="activeTaskIndex++"
            >
              <el-icon><ArrowRight /></el-icon>
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { Van, Right, Notebook, ArrowLeft, ArrowRight } from '@element-plus/icons-vue'
import { navigationTree, activityRouteMap } from '@/data/homeNavigation.js'

const router = useRouter()
const treeRef = ref(null)
const detailPanelRef = ref(null)
const currentProject = ref(null)
const activeTaskIndex = ref(0)

const treeProps = {
  children: 'children',
  label: 'label'
}

// 过滤导航树，只保留 Project 和 Task 层级
// Project 节点保留，Task 节点保留但清空其 children (Activity)
const filteredNavigationTree = computed(() => {
  return navigationTree.map(project => ({
    ...project,
    children: project.children?.map(task => ({
      ...task,
      children: [] // 清空 Task 的 children，即不显示 Activity
    }))
  }))
})

const defaultExpandedKeys = computed(() => {
  if (filteredNavigationTree.value.length > 0) {
    return [filteredNavigationTree.value[0].id]
  }
  return []
})

const stats = computed(() => {
  let projects = 0, tasks = 0, activities = 0
  navigationTree.forEach(project => {
    projects++
    project.children?.forEach(task => {
      tasks++
      activities += task.children?.length || 0
    })
  })
  return { projects, tasks, activities }
})

const findProjectByNode = (nodeId) => {
  for (const project of navigationTree) {
    if (project.id === nodeId) return project
    for (const task of project.children || []) {
      if (task.id === nodeId) return project
      for (const activity of task.children || []) {
        if (activity.id === nodeId) return project
      }
    }
  }
  return null
}

// 处理节点展开事件：自动选中第一个任务
const handleNodeExpand = (data) => {
  if (data.type === 'project' && data.children && data.children.length > 0) {
    // 自动选中第一个任务
    const firstTask = data.children[0]
    nextTick(() => {
      if (treeRef.value) {
        treeRef.value.setCurrentKey(firstTask.id)
        // 触发选中逻辑
        handleNodeClick(firstTask)
      }
    })
  }
}

const handleNodeClick = async (data) => {
  const project = findProjectByNode(data.id)
  if (!project) return

  // 切换项目时重置轮播索引
  if (!currentProject.value || currentProject.value.id !== project.id) {
    currentProject.value = project
    activeTaskIndex.value = 0
    
    // 切换项目时，滚动条复位
    if (detailPanelRef.value) {
      detailPanelRef.value.scrollTop = 0
    }
    
    await nextTick()
  }

  // 根据节点类型处理
  if (data.type === 'project') {
    // 点击项目：不进行滚动跳转，只是确保选中状态
    // 如果项目被折叠，el-tree 会自动展开，触发 handleNodeExpand 自动选任务
    // 如果项目已展开，点击项目标题也尝试选中第一个任务
    if (data.children && data.children.length > 0) {
       // 选中第一个任务
       // 更新 activeTaskIndex
       activeTaskIndex.value = 0
       const firstTask = data.children[0]
       // 如果需要，稍微延迟更新 tree 的选中状态
       nextTick(() => {
         if(treeRef.value) treeRef.value.setCurrentKey(firstTask.id)
       })
    }

  } else if (data.type === 'task') {
    // 点击任务：切换到对应任务
    const taskIndex = currentProject.value.children?.findIndex(t => t.id === data.id)
    if (taskIndex >= 0) {
      activeTaskIndex.value = taskIndex
      // 切换任务也不需要整页滚动，因为是在轮播里切换
    }
  }
}

const enterPlatform = () => {
  if (currentProject.value) {
     const firstSimActivity = currentProject.value.children?.[0]?.children?.find(a => a.simulation);
     if (firstSimActivity) {
       jumpToSimulation(firstSimActivity);
       return;
     }
  }
  router.push('/data-center/sales')
}

const jumpToSimulation = (activity) => {
  const route = activityRouteMap[activity.id]
  if (route) {
    router.push(route)
  } else {
    router.push('/data-center/sales')
  }
}
</script>

<style scoped>
.home-container {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: #f8fafc;
}

/* 左侧导航面板 */
.nav-panel {
  width: 320px;
  min-width: 320px;
  background: #1e1e24; /* 深色背景 */
  display: flex;
  flex-direction: column;
  border-right: 1px solid rgba(255,255,255,0.05);
  box-shadow: 4px 0 24px rgba(0,0,0,0.2);
  z-index: 10;
  position: relative;
}

/* 顶部Logo区域 */
.nav-header {
  padding: 16px 20px 0; /* 减少底部 padding */
  margin-bottom: 8px;
}

.logo-area {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.05);
  border-radius: 12px;
}

.logo-icon {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.logo-text {
  font-size: 16px;
  font-weight: 700;
  color: rgba(255,255,255,0.95);
  letter-spacing: 0.5px;
  white-space: nowrap; /* 不换行 */
}

/* 树形导航 */
.nav-tree {
  flex: 1;
  overflow-y: auto;
  padding: 0 16px;
  background: transparent;
  --el-tree-node-hover-bg-color: rgba(255, 255, 255, 0.04);
  --el-tree-text-color: rgba(255, 255, 255, 0.65);
  --el-tree-expand-icon-color: rgba(255, 255, 255, 0.3);
}

.nav-tree :deep(.el-tree-node__content) {
  height: 52px; /* 增加高度 */
  border-radius: 8px;
  margin-bottom: 8px; /* 增加间距 */
  transition: all 0.2s ease;
  border: 1px solid transparent;
}

.nav-tree :deep(.el-tree-node__content:hover) {
  background: rgba(255, 255, 255, 0.04);
}

.nav-tree :deep(.el-tree-node.is-current > .el-tree-node__content) {
  background: linear-gradient(90deg, rgba(59, 130, 246, 0.15), rgba(59, 130, 246, 0.05));
  border-color: rgba(59, 130, 246, 0.3);
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
}

.nav-tree :deep(.el-tree-node.is-current .node-label) {
  color: #fff;
  font-weight: 600;
}

.nav-tree :deep(.el-tree-node__expand-icon) {
  font-size: 14px;
  padding: 6px;
}

.nav-tree :deep(.el-tree-node__expand-icon.is-leaf) {
  color: transparent;
}

.tree-node-content {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  width: 100%;
  overflow: hidden;
}

.node-indicator {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: rgba(255,255,255,0.2);
  transition: all 0.3s ease;
  flex-shrink: 0;
}

/* 激活状态下的指示点 */
.nav-tree :deep(.el-tree-node.is-current .node-indicator) {
  transform: scale(1.2);
}

.node-indicator.project {
  background: #3b82f6; /* 蓝色 */
  box-shadow: 0 0 8px rgba(59, 130, 246, 0.4);
}

.node-indicator.task {
  background: #a8a29e; /* 灰色 */
}

/* 任务激活时变色 */
.nav-tree :deep(.el-tree-node.is-current .node-indicator.task) {
  background: #22c55e; /* 绿色 */
  box-shadow: 0 0 8px rgba(34, 197, 94, 0.4);
}

.node-label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: 'Inter', system-ui, sans-serif;
  letter-spacing: 0.2px;
}

/* 底部按钮 */
.nav-footer {
  padding: 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  background: rgba(0,0,0,0.1);
}

.entry-btn {
  width: 100%;
  height: 48px;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  border: none;
  border-radius: 12px;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
  position: relative;
  overflow: hidden;
}

.entry-btn::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to right, transparent, rgba(255,255,255,0.2), transparent);
  transform: translateX(-100%);
  transition: transform 0.5s;
}

.entry-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.4);
}

.entry-btn:hover::after {
  transform: translateX(100%);
}

.entry-btn:active {
  transform: translateY(0);
}

.btn-icon {
  width: 24px;
  height: 24px;
  background: rgba(255,255,255,0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

/* 滚动条美化 */
.nav-tree::-webkit-scrollbar {
  width: 4px;
}

.nav-tree::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
}

.nav-tree::-webkit-scrollbar-track {
  background: transparent;
}

/* 右侧内容区适配 */
.detail-panel {
  flex: 1;
  overflow-y: auto;
  background: #fff;
  position: relative;
}

/* 欢迎页 */
.welcome-page {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, #f8fafc 0%, #fff 100%);
}

.welcome-hero {
  text-align: center;
  max-width: 500px;
}

.hero-badge {
  display: inline-block;
  padding: 6px 12px;
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  border-radius: 20px;
  color: #fff;
  font-size: 12px;
  font-weight: 500;
  margin-bottom: 16px;
}

.hero-title {
  font-size: 42px;
  font-weight: 700;
  color: #0f0f0f;
  margin: 0 0 16px;
  letter-spacing: -1px;
}

.hero-desc {
  font-size: 16px;
  color: #64748b;
  line-height: 1.6;
  margin-bottom: 40px;
}

.hero-stats {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
}

.hero-stat {
  text-align: center;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #0f0f0f;
  letter-spacing: -1px;
}

.stat-name {
  font-size: 14px;
  color: #94a3b8;
  margin-left: 2px;
}

.stat-divider {
  width: 1px;
  height: 32px;
  background: #e2e8f0;
}

/* 文档视图 */
.doc-view {
  padding: 32px 48px; /* 减少内边距 */
  max-width: 1080px;
  margin: 0 auto;
  height: 100%; /* 占满高度 */
  display: flex;
  flex-direction: column;
}

.project-section {
  margin-bottom: 32px; /* 减少间距 */
  flex-shrink: 0; /* 防止被压缩 */
}

.project-card {
  display: flex;
  gap: 20px;
  padding: 24px; /* 减少内边距 */
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 14px;
  border: 1px solid #e2e8f0;
}

.project-icon {
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  flex-shrink: 0;
}

.project-info {
  flex: 1;
  min-width: 0;
}

.project-title {
  font-size: 24px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 8px; /* 减少间距 */
  letter-spacing: -0.3px;
}

.project-desc {
  font-size: 14px; /* 稍微减小字体 */
  line-height: 1.6;
  color: #475569;
  margin: 0;
}

.task-section {
  margin-bottom: 0;
  padding: 0;
  border-left: none;
}

.task-header {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f1f5f9;
}

.task-number {
  font-size: 28px;
  font-weight: 700;
  color: #cbd5e1;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.task-info {
  flex: 1;
}

.task-title {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 8px;
}

.task-desc {
  font-size: 14px;
  line-height: 1.7;
  color: #64748b;
  margin: 0;
}

/* 活动列表 */
.activities-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.activity-item {
  display: flex;
  gap: 14px;
  padding: 16px;
  background: #fafbfc;
  border-radius: 10px;
  transition: all 0.15s ease;
}

.activity-item.clickable {
  cursor: pointer;
  background: linear-gradient(135deg, #f5f9ff 0%, #fafbfc 100%);
}

.activity-item.clickable:hover {
  background: linear-gradient(135deg, #ebf3ff 0%, #f5f9ff 100%);
}

.activity-index {
  width: 28px;
  height: 28px;
  background: #e2e8f0;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
  flex-shrink: 0;
}

.activity-item.clickable .activity-index {
  background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%);
  color: #fff;
}

.activity-content {
  flex: 1;
  min-width: 0;
}

.activity-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 6px;
}

.activity-title {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
  line-height: 1.4;
}

.activity-link {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 12px;
  font-weight: 500;
  color: #3b82f6;
  white-space: nowrap;
  flex-shrink: 0;
}

.activity-link .el-icon {
  font-size: 12px;
  transition: transform 0.15s ease;
}

.activity-item.clickable:hover .activity-link .el-icon {
  transform: translateX(2px);
}

.activity-desc {
  font-size: 13px;
  line-height: 1.65;
  color: #64748b;
  margin: 0;
}

/* 任务轮播样式 */
.task-carousel-wrapper {
  position: relative;
  flex: 1; /* 占据剩余空间 */
  display: flex;
  flex-direction: column;
}

.task-slide {
  /* 任务内容容器 */
  flex: 1; /* 让内容区也尝试占满 */
}

/* 自定义分页指示器 */
.carousel-pagination {
  margin-top: auto; /* 推到底部 */
  padding-top: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #f1f5f9;
}

.pagination-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #fff;
  color: #64748b;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
}

.pagination-btn:hover:not(:disabled) {
  background: #f8fafc;
  color: #1e293b;
  border-color: #cbd5e1;
}

.pagination-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.pagination-dots {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pagination-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: none;
  background: #e2e8f0;
  cursor: pointer;
  padding: 0;
  transition: all 0.15s ease;
}

.pagination-dot:hover {
  background: #cbd5e1;
}

.pagination-dot.active {
  background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%);
  width: 20px;
  border-radius: 4px;
}

.pagination-text {
  font-size: 14px;
  font-weight: 500;
  color: #64748b;
  min-width: 40px;
  text-align: center;
}
</style>
