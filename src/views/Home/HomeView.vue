<template>
  <div class="home-container">
    <!-- 左侧导航面板 -->
    <aside class="nav-panel">
      <div class="nav-header">
        <div class="logo-area">
          <div class="logo-icon">
            <el-icon :size="18"><Van /></el-icon>
          </div>
          <span class="logo-text">智慧物流与供应链仿真系统</span>
        </div>
      </div>

      <el-tree
        ref="treeRef"
        :data="navigationTree"
        :props="treeProps"
        node-key="id"
        highlight-current
        :expand-on-click-node="false"
        :default-expanded-keys="defaultExpandedKeys"
        @node-click="handleNodeClick"
        class="nav-tree"
      >
        <template #default="{ node, data }">
          <span class="tree-node">
            <span class="node-dot" :class="{ simulation: data.simulation, project: data.type === 'project', task: data.type === 'task' }"></span>
            <span class="node-label">{{ node.label }}</span>
          </span>
        </template>
      </el-tree>

      <div class="nav-footer">
        <button class="entry-btn" @click="enterPlatform">
          进入仿真平台
          <el-icon><Right /></el-icon>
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
        <div :id="currentProject.id" class="project-section">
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
            <div :id="task.id" class="task-section">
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

const defaultExpandedKeys = computed(() => {
  if (navigationTree.length > 0) {
    return [navigationTree[0].id]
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

const handleNodeClick = async (data) => {
  const project = findProjectByNode(data.id)
  if (!project) return

  // 切换项目时重置轮播索引
  if (!currentProject.value || currentProject.value.id !== project.id) {
    currentProject.value = project
    activeTaskIndex.value = 0
    await nextTick()
  }

  // 根据节点类型处理
  if (data.type === 'project') {
    // 点击项目：滚动到项目卡片
    const element = document.getElementById(data.id)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  } else if (data.type === 'task') {
    // 点击任务：切换到对应任务
    const taskIndex = currentProject.value.children?.findIndex(t => t.id === data.id)
    if (taskIndex >= 0) {
      activeTaskIndex.value = taskIndex
    }
  } else if (data.type === 'activity') {
    // 点击活动：先切换到所属任务，再滚动到活动
    const parentTaskIndex = currentProject.value.children?.findIndex(
      task => task.children?.some(a => a.id === data.id)
    )
    if (parentTaskIndex >= 0) {
      activeTaskIndex.value = parentTaskIndex
      await nextTick()
      const element = document.getElementById(data.id)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }
  }
}

const enterPlatform = () => {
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
  background: #0f0f0f;
}

/* 左侧导航 */
.nav-panel {
  width: 280px;
  min-width: 280px;
  background: #0f0f0f;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #1f1f1f;
}

.nav-header {
  padding: 20px 16px;
}

.logo-area {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-icon {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.logo-text {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  letter-spacing: -0.3px;
}

.nav-tree {
  flex: 1;
  overflow-y: auto;
  padding: 0 8px;
  background: transparent;
  --el-tree-node-hover-bg-color: rgba(255, 255, 255, 0.05);
  --el-tree-text-color: rgba(255, 255, 255, 0.7);
  --el-tree-expand-icon-color: rgba(255, 255, 255, 0.3);
}

.nav-tree :deep(.el-tree-node__content) {
  height: 32px;
  border-radius: 6px;
  margin-bottom: 1px;
}

.nav-tree :deep(.el-tree-node.is-current > .el-tree-node__content) {
  background: rgba(255, 255, 255, 0.1);
}

.tree-node {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.node-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
}

.node-dot.project {
  background: #3b82f6;
}

.node-dot.task {
  background: #22c55e;
}

.node-dot.simulation {
  background: #f59e0b;
}

.node-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-footer {
  padding: 16px;
  border-top: 1px solid #1f1f1f;
}

.entry-btn {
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

.entry-btn:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}

/* 右侧内容区 */
.detail-panel {
  flex: 1;
  overflow-y: auto;
  background: #fff;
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
  padding: 48px 64px 80px;
  max-width: 1080px;
  margin: 0 auto;
}

.project-section {
  margin-bottom: 48px;
}

.project-card {
  display: flex;
  gap: 20px;
  padding: 28px;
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
  margin: 0 0 12px;
  letter-spacing: -0.3px;
}

.project-desc {
  font-size: 15px;
  line-height: 1.75;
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
}

.task-slide {
  /* 任务内容容器 */
}

/* 自定义分页指示器 */
.carousel-pagination {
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
