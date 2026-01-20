# 数据导入导出功能实施计划

> 创建时间：2026-01-17
> 状态：已完成（2026-01-17）

## 1. 目标概述

完善数据导入导出功能，实现教学场景「导出 -> Excel编辑 -> 导入」闭环。

**核心能力**：
- 14张业务表完整导出（含空表）
- 中文表头 + 隐藏ID列
- 导入前校验 + 事务化导入
- 备份/恢复机制

## 2. 已确认决策

| 决策项 | 结论 |
|--------|------|
| 表范围 | 14张表（补全 sales_order_items/purchase_order_items） |
| ID字段 | 保留（隐藏列），支持导入导出可逆 |
| 导入语义 | 全量覆盖（14张表替换） |
| 备份格式 | Excel（与导出格式一致） |

## 3. 技术架构

### 3.1 表顺序（外键依赖）

```
INSERT_ORDER（导出/导入顺序，父表在前）：
1.  products
2.  suppliers
3.  customers
4.  warehouses
5.  materials
6.  product_forecasts
7.  transport_modes
8.  sales_orders
9.  purchase_orders
10. sales_order_items
11. purchase_order_items
12. inventory
13. deliveries
14. expenses

DELETE_ORDER = reversed(INSERT_ORDER)
```

### 3.2 Excel 模板格式

- Row 1: 英文字段名（隐藏行）
- Row 2: 中文列名（可见表头）
- Row 3+: 数据区
- ID 列: 隐藏列（不删除）
- 冻结窗格: A3

### 3.3 前端组件结构

```
src/views/System/DataManagement.vue（主页面）
src/components/DataManagement/
├── StatisticsCardGrid.vue    # 数据统计
├── ImportUploader.vue        # 文件上传
├── BackupTable.vue           # 备份列表
└── ImportConfirmDialog.vue   # 导入确认弹窗
```

## 4. 实施任务清单

### Phase 1: 后端基础设施

#### 1.1 更新 EXPORT_TABLES
- 文件: `backend/api/system.py`
- 改动: 更新表列表为14张，按外键顺序排列
- 预计行数: ~30行

#### 1.2 创建元数据模块
- 文件: `backend/services/excel_meta.py`（新建）
- 内容:
  - `TableDef` / `ColumnDef` 数据类
  - `TABLE_DEFS` 字典（14张表的完整映射）
  - 中英文列名映射
- 预计行数: ~400行

#### 1.3 完善导出 API
- 文件: `backend/api/system.py`
- 改动:
  - 使用 `TABLE_DEFS` 生成中文表头
  - 空表也导出（仅表头）
  - 隐藏英文行 + ID列
- 预计行数: ~80行

### Phase 2: 后端校验与导入

#### 2.1 模板下载 API
- 端点: `GET /api/v1/system/template`
- 返回: 空白Excel模板（含表头格式）

#### 2.2 导入前校验 API
- 端点: `POST /api/v1/system/validate`
- 校验规则:
  - 结构校验（Sheet存在、表头匹配）
  - 字段校验（类型、必填、唯一性）
  - 外键引用校验
- 返回: 校验报告（errors/warnings/stats）

#### 2.3 事务化导入 API
- 端点: `POST /api/v1/system/import`
- 流程:
  1. 复用校验逻辑
  2. BEGIN 事务
  3. DELETE（逆序）
  4. INSERT（正序）
  5. COMMIT / ROLLBACK

### Phase 3: 后端备份恢复

#### 3.1 备份目录配置
- 环境变量: `USER_DATA_DIR` / `BACKUP_DIR`
- 回退: `DB_PATH.parent`
- 目录: `{root}/backups/`

#### 3.2 备份 API
- `GET /api/v1/system/backup`: 创建备份
- `GET /api/v1/system/backups`: 备份列表
- `POST /api/v1/system/restore/{id}`: 恢复

#### 3.3 备份清理
- 保留最近10个
- 命名: `backup_YYYYMMDD_HHmmss.xlsx`

### Phase 4: 前端页面

#### 4.1 API 封装
- 文件: `src/api/db.js`
- 新增函数:
  - `getSystemTemplate()`
  - `exportSystemData()`
  - `validateImportFile(formData)`
  - `importSystemData()`
  - `getBackupList()`
  - `restoreFromBackup(id)`

#### 4.2 数据管理页面
- 文件: `src/views/System/DataManagement.vue`
- 布局:
  - 数据统计卡片
  - 导出功能（下拉：模板/数据）
  - 导入区域（拖放上传）
  - 重置按钮（二次确认）
  - 备份管理表格

#### 4.3 子组件开发
- `StatisticsCardGrid.vue`: props stats
- `ImportUploader.vue`: emit @file-validated
- `BackupTable.vue`: emit @restore/@download/@delete
- `ImportConfirmDialog.vue`: props validationData, emit @confirm-import

#### 4.4 导入确认弹窗
- 分Tab显示每个Sheet校验结果
- 显示条数、警告、错误
- 确认复选框 + 确认按钮

### Phase 5: 路由与导航

#### 5.1 路由配置
- 文件: `src/router/index.js`
- 路径: `/system/data-management`

#### 5.2 导航菜单
- 文件: `src/App.vue` 或导航组件
- 入口: 系统设置 -> 数据管理

## 5. 风险与注意事项

| 风险 | 缓解措施 |
|------|---------|
| SQL注入 | 字段名白名单，禁止Excel直接拼接 |
| 事务失败 | 单事务 + 完整回滚 |
| Excel类型转换 | 日期统一字符串格式，金额round(2) |
| 大文件内存 | 设置上传大小限制 |
| 并发导入 | 进程内互斥锁（后续） |

## 6. 测试要点

- [ ] 导出后立即导入，数据无变化
- [ ] 修改数据后导入，正确更新
- [ ] 缺失Sheet的Excel，校验报错
- [ ] 外键引用错误，校验报错
- [ ] 导入中断，数据回滚
- [ ] 备份恢复，数据正确

## 7. 交付物

- `backend/services/excel_meta.py` - 元数据模块
- `backend/api/system.py` - 完善的API
- `src/views/System/DataManagement.vue` - 主页面
- `src/components/DataManagement/*.vue` - 4个子组件
- 路由和导航配置

---

SESSION_IDs:
- Codex: 019bc9c7-1e97-7161-b50e-4db20384ae98
- Gemini: 224ff44c-90a7-438b-b733-cac745a5557f
