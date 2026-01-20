# Electron 数据管理功能实施计划

> 创建时间：2026-01-19
> 状态：待执行

## 1. 背景

当前"数据管理"功能（导出/导入/备份）依赖 FastAPI 后端，但 Electron 打包版不携带 Python 后端，导致这些功能在打包后的 exe 中**无法使用**。

本计划在 Electron 主进程中实现完整的数据管理功能，使用原生文件对话框提升桌面体验。

## 2. 目标

- 打包后的 exe 能正常使用数据导出/导入/备份功能
- 导出时弹出原生"保存"对话框，用户可选择保存位置
- 导入时弹出原生"打开"对话框，用户可选择文件
- 复用已有的 `xlsx` 库和表元数据定义

## 3. 技术方案

### 3.1 架构设计

```
┌─────────────────────────────────────────────────────────┐
│                    前端 (Renderer)                        │
│  DataManagement.vue                                      │
│    └─ 检测 Electron 环境                                  │
│        ├─ Electron: 调用 window.electronAPI.xxx          │
│        └─ 浏览器: 走原有 HTTP API                          │
└───────────────────────────┬─────────────────────────────┘
                            │ IPC
┌───────────────────────────▼─────────────────────────────┐
│                  Electron 主进程                          │
│  electron/main.js                                        │
│    ├─ showSaveDialog / showOpenDialog                    │
│    ├─ exportToFile (db 读取 → xlsx 生成 → 写入)           │
│    ├─ importFromFile (读取 → xlsx 解析 → 校验 → db 写入)   │
│    └─ 备份/恢复 (复制 db 文件)                             │
└───────────────────────────┬─────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────┐
│                   SQLite (better-sqlite3)                │
│  electron/db.js                                          │
│    └─ 已有：数据 CRUD                                     │
│    └─ 新增：批量导出/导入/统计                             │
└─────────────────────────────────────────────────────────┘
```

### 3.2 复用资源

| 资源 | 位置 | 用途 |
|------|------|------|
| xlsx 库 | package.json 已有 | Excel 读写 |
| 表元数据 | backend/services/excel_meta.py | 表定义、列映射（需迁移到 JS） |
| 表顺序 | excel_meta.py:EXPORT_TABLES | 外键依赖顺序 |

## 4. 实施步骤

### Phase 1: 元数据迁移 (electron/excel-meta.js)

**新建文件**：`electron/excel-meta.js`

从 `backend/services/excel_meta.py` 迁移：
- `EXPORT_TABLES` - 14张表的导出顺序
- `TABLE_DEFS` - 每张表的列定义（英文key、中文label、类型）
- `getDeleteOrder()` - 删除顺序（逆序）
- `getLabelToKeyMap()` - 中文→英文映射（导入用）

预计行数：~200行

### Phase 2: 数据库函数 (electron/db.js)

**新增函数**：

```javascript
// 1. 系统统计
function getSystemStats()
  返回：{ products: 数量, suppliers: 数量, customers: 数量, ... }

// 2. 批量导出
function exportAllTables()
  返回：{ tableName: [rows], ... }

// 3. 批量导入（事务）
function importAllTables(data)
  流程：BEGIN → DELETE(逆序) → INSERT(正序) → COMMIT
  返回：{ success, total, details }

// 4. 备份列表
function getBackupList()
  扫描 backups/ 目录

// 5. 创建备份
function createBackup()
  复制 simulation.db 到 backups/backup_时间戳.db

// 6. 恢复备份
function restoreBackup(backupId)
  用备份文件覆盖 simulation.db

// 7. 删除备份
function deleteBackup(backupId)
```

预计行数：~250行

### Phase 3: 主进程 IPC (electron/main.js)

**新增 IPC Handlers**：

```javascript
// 1. 获取系统统计
ipcMain.handle('system:getStats', () => db.getSystemStats())

// 2. 导出数据（带文件对话框）
ipcMain.handle('system:export', async () => {
  // 弹出保存对话框
  const { filePath, canceled } = await dialog.showSaveDialog({
    title: '导出数据',
    defaultPath: `数据导出_${日期}.xlsx`,
    filters: [{ name: 'Excel', extensions: ['xlsx'] }]
  })
  if (canceled) return { success: false, canceled: true }

  // 导出数据
  const data = db.exportAllTables()

  // 生成 Excel
  const workbook = xlsx.utils.book_new()
  for (const [table, rows] of Object.entries(data)) {
    const sheet = xlsx.utils.json_to_sheet(rows, { header: ... })
    xlsx.utils.book_append_sheet(workbook, sheet, 中文表名)
  }

  // 写入文件
  xlsx.writeFile(workbook, filePath)
  return { success: true, path: filePath }
})

// 3. 导入数据（带文件对话框）
ipcMain.handle('system:import', async () => {
  // 弹出打开对话框
  const { filePaths, canceled } = await dialog.showOpenDialog({
    title: '导入数据',
    filters: [{ name: 'Excel', extensions: ['xlsx'] }],
    properties: ['openFile']
  })
  if (canceled) return { success: false, canceled: true }

  // 读取 Excel
  const workbook = xlsx.readFile(filePaths[0])

  // 解析数据
  const data = parseWorkbook(workbook)

  // 校验
  const validation = validateData(data)
  if (!validation.ok) return { success: false, validation }

  // 导入
  return db.importAllTables(data)
})

// 4. 校验文件（不导入，只返回校验结果）
ipcMain.handle('system:validate', async (event, filePath) => { ... })

// 5. 备份管理
ipcMain.handle('system:getBackups', () => db.getBackupList())
ipcMain.handle('system:createBackup', () => db.createBackup())
ipcMain.handle('system:restoreBackup', (e, id) => db.restoreBackup(id))
ipcMain.handle('system:deleteBackup', (e, id) => db.deleteBackup(id))
ipcMain.handle('system:downloadBackup', async (e, id) => {
  // 弹出保存对话框，复制备份到用户选择的位置
})

// 6. 重置数据库
ipcMain.handle('system:reset', () => db.resetDatabase())
```

预计行数：~200行

### Phase 4: Preload 暴露 (electron/preload.js)

**新增暴露方法**：

```javascript
contextBridge.exposeInMainWorld('electronAPI', {
  // 已有...

  // 数据管理
  system: {
    getStats: () => ipcRenderer.invoke('system:getStats'),
    export: () => ipcRenderer.invoke('system:export'),
    import: () => ipcRenderer.invoke('system:import'),
    validate: (filePath) => ipcRenderer.invoke('system:validate', filePath),
    getBackups: () => ipcRenderer.invoke('system:getBackups'),
    createBackup: () => ipcRenderer.invoke('system:createBackup'),
    restoreBackup: (id) => ipcRenderer.invoke('system:restoreBackup', id),
    deleteBackup: (id) => ipcRenderer.invoke('system:deleteBackup', id),
    downloadBackup: (id) => ipcRenderer.invoke('system:downloadBackup', id),
    reset: () => ipcRenderer.invoke('system:reset')
  }
})
```

预计行数：~20行

### Phase 5: 前端适配 (src/views/System/DataManagement.vue)

**修改策略**：检测环境，调用不同 API

```javascript
// 环境检测
const isElectron = !!window.electronAPI?.system

// 导出
async function handleExport() {
  if (isElectron) {
    const res = await window.electronAPI.system.export()
    if (res.success) ElMessage.success(`已保存到 ${res.path}`)
    else if (!res.canceled) ElMessage.error('导出失败')
  } else {
    // 原有浏览器逻辑
    window.open(API_BASE + '/system/export')
  }
}

// 导入
async function handleImport() {
  if (isElectron) {
    const res = await window.electronAPI.system.import()
    // 处理结果
  } else {
    // 原有 el-upload 逻辑
  }
}
```

**UI 调整**：
- Electron 环境下隐藏 `el-upload` 组件
- 显示"选择文件"按钮（触发原生对话框）
- 导出成功后显示文件保存路径

预计行数：修改 ~50行

### Phase 6: 移除 el-upload 依赖（Electron 环境）

在 Electron 环境下：
- "导入"按钮直接触发原生文件对话框
- 不需要 `el-upload` 组件
- 简化 UI，减少步骤

## 5. 文件清单

| 文件 | 操作 | 说明 |
|------|------|------|
| `electron/excel-meta.js` | 新建 | 表元数据（从 Python 迁移） |
| `electron/db.js` | 修改 | 新增 7 个函数 |
| `electron/main.js` | 修改 | 新增 10 个 IPC handlers |
| `electron/preload.js` | 修改 | 新增 system 命名空间 |
| `src/views/System/DataManagement.vue` | 修改 | 环境检测 + 调用适配 |

## 6. 风险与注意事项

| 风险 | 等级 | 缓解措施 |
|------|------|---------|
| 元数据迁移遗漏 | 中 | 对照 Python 版本逐一核对 |
| Excel 格式兼容 | 低 | 使用 xlsx 库标准格式 |
| 大文件内存 | 低 | 限制单次导入大小 |
| 事务失败回滚 | 中 | better-sqlite3 支持事务 |
| 备份目录权限 | 低 | 使用 userData 目录 |

## 7. 验收标准

- [ ] 打包后 exe 能正常导出数据到用户选择的位置
- [ ] 打包后 exe 能正常导入用户选择的 Excel 文件
- [ ] 导入前显示校验结果，有错误时阻止导入
- [ ] 备份/恢复功能正常工作
- [ ] 浏览器开发模式下保持原有行为不变

## 8. 预计工作量

| 阶段 | 预计行数 | 复杂度 |
|------|---------|--------|
| Phase 1 元数据迁移 | ~200行 | 低（翻译） |
| Phase 2 数据库函数 | ~250行 | 中 |
| Phase 3 主进程 IPC | ~200行 | 中 |
| Phase 4 Preload | ~20行 | 低 |
| Phase 5 前端适配 | ~50行 | 低 |
| **总计** | **~720行** | 中等 |

---

SESSION_IDs（来自构思阶段）:
- Codex: 019bd549-807b-7171-a457-af24fe0fcd1e
- Gemini: 5b44e2e3-db77-4580-9594-f2a369f04abe
