# 智慧物流与供应链仿真平台 - 开发文档

> **每次新对话必读此文档**，了解项目当前状态后再开始工作

---

## 最近修改记录

| 日期 | 修改内容 | 状态 |
|------|----------|------|
| 2026-01-04 | **出库管理省市区数据修复**：将出库管理的REGION_DATA从28个省份扩展到完整的34个省级行政区，每个省下的地级市和区县数据全部补充完整（如福建省从4个城市扩展到9个城市） | 已完成 |
| 2025-12-29 | **数据中心模块迁移至Electron IPC**：移除Python后端依赖，5个数据中心Vue组件(销售/采购/库存/配送/费用)全部改用Electron IPC + better-sqlite3直接访问数据库，新增CRUD函数到electron/db.js，更新main.js IPC handlers和preload.js API暴露 | 已完成 |
| 2025-12-28 | **修复配送数据为空问题**：在init_data.py中新增generate_deliveries函数，基于销售订单生成500条配送记录，包含16名司机、3种车辆类型、3个仓库智能分配、Haversine距离计算、90%准时率模拟 | 已完成 |
| 2025-12-28 | **完成项目1仿真沙盘**：需求波动决策沙盘，5种场景(正常/春节/网红爆单/台风/食品安全)、5个A类产品策略设置、3种补货策略、14天模拟动画、ECharts库存趋势图、实时KPI(服务水平/周转率/缺货/积压)、成本构成、100分评分系统 | 已完成 |
| 2025-12-28 | **项目5三个页面重构完成**：冷链多式联运、城市配送地图、路线规划三个页面均添加页面顶部标题栏(照搬原项目样式)，全屏显示，侧边栏自动收起+悬浮 | 已完成 |
| 2025-12-28 | **冷链多式联运页面重构完成**：添加页面顶部标题栏(照搬原项目样式)、引入TASK_INFO任务配置、使用动态maxBreakTime替代硬编码、完善报告生成逻辑、更新方案评估显示 | 已完成 |
| 2025-12-27 | **项目5重构决策**：冷链多式联运、城市配送地图、路线规划三个页面改为全屏模式，侧边栏自动收起+悬浮显示，直接照搬原项目代码，仅做主题色适配 | 待重构 |
| 2025-12-27 | 完成项目6配送管理模块：订单列表(3条预设)、3步流程(装车环节/配送环节/签收环节)、SVG路线可视化(网格背景+虚线路径+起终点标记)、装车照片上传、正常签收(送达+截图)、异常签收(外观异议+备注)、手动导入订单弹窗、修改目的地功能、路程/耗时显示 | 已完成 |
| 2025-12-27 | 完成项目6拣货管理模块：5个预设任务、任务池列表(领取/开始)、拣货执行界面(进度条每6秒+1%/计时器/商品详情)、凭证上传(进度截图+小车照片)、异常上报(4种类型)、WMS系统同步、确认完成弹窗 | 已完成 |
| 2025-12-27 | 完成项目6订单管理模块：8个预设订单、5步处理流程(订单解析/合规审核/拆分合并/库存分配/拣货同步)、4项合规审核、订单拆分子单、相同地址订单合并、3仓库库存分配、异常处理弹窗(5种异常类型+凭证上传)、拣货单查看(货位信息)、侧边栏新增配送管理菜单 | 已完成 |
| 2025-12-27 | 完成项目5物流路线规划仿真系统：Canvas画布(多车辆路线可视化)、5辆冷藏车管理(1000kg/辆)、拖拽订单分配、最近邻路线算法、拥堵区速度因子(0.5/0.75)、仿真播放(0.5x-10x)、100分评估(完成率30%+时间窗40%+里程15%+利用率15%)、时间线详情、报告导出 | 已完成 |
| 2025-12-27 | 完成项目5节约里程法计算工具：4步导航(配送中心/客户管理/节约矩阵/地图展示)、20个预设客户、Haversine距离公式、节约矩阵计算S(i,j)=d(0,i)+d(0,j)-d(i,j)、ECharts热力图、Top20节约值排序、Leaflet地图客户分布、导出Excel | 已完成 |
| 2025-12-27 | 完成项目5城市配送地图标注系统：Leaflet地图(OSM底图)、动态热力图(时间滑块5:00-20:00)、4个预设禁行区、20个客户点(4区域+4紧急程度)、绘制工具(禁行区多边形+拥堵路段折线)、任务清单、图层控制、标注校验 | 已完成 |
| 2025-12-27 | 完成项目5冷链多式联运仿真系统：SVG画布(节点拖拽+连线绘制)、3种运输方式(公路/铁路/航空)、3类标签(距离/时间/温度)、节点属性编辑、方案校验、报告生成、流程图导出PNG | 已完成 |
| 2025-12-27 | 完成项目4仓储管理全部5个模块：布局规划(拖拽调整+利用率计算)、设备配置(3方案匹配+ECharts仿真曲线)、入库管理(订单列表+入库单创建)、在库管理(库存预警+补货单+账实核对)、出库管理(拣选作业+照片上传) | 已完成 |
| 2025-12-27 | 完善生产计划预警模块：新增库存预警分析(13物料+4项统计)、生产进度调整(10产品偏差+调整建议)、预警报告导出(表单配置+报告预览)共4个子标签页 | 已完成 |
| 2025-12-27 | 统一项目2页面布局：4个子页面均使用page-header标题、修复卡片标题右对齐问题、合并筛选区为单卡片 | 已完成 |
| 2025-12-27 | 完成项目2生产计划全部4个模块：生产计划管理(BOM/生产报表)、生产计划评估(排产方案评估)、生产计划监控(T+1~T+10时间轴监控)、生产计划预警(阈值设置/供应链预警) | 已完成 |
| 2025-12-27 | 完成绩效看板构建模块：设置向导(仅阳光生态农场可选)、数据中心面板(配送/质检/小结)、QCDS评分表单、ECharts可视化(雷达图+折线图)、上帝模式 | 已完成 |
| 2025-12-27 | 完成供应商配额调整模块：任务列表(3条,1待调整)、供应商画像卡片(A/B/C三级+雷达图)、配额策略表(Q1→Q2)、校验逻辑(A增B稳C减+改进方向)、上帝模式 | 已完成 |
| 2025-12-27 | 完成履约异常处理模块：监控列表(10订单3异常)、SVG动态地图(4种路径)、物流追踪时间线、定责表单(风险类型+责任归属)、上帝模式 | 已完成 |
| 2025-12-27 | 完成商业索赔处理模块：订单档案列表(18条5异常)、详情页(合同条款)、索赔函编辑器(条款选择+事实陈述+金额+附件)、校验逻辑(关键词匹配)、上帝模式 | 已完成 |
| 2025-12-27 | 修正菜单命名：严格按原项目HTML侧边栏命名（详见"模块命名规范"章节） | 已完成 |
| 2025-12-27 | 系统日期从2026-09-15改为2026-01-22：适配项目三春节采购场景，更新init_data.py、App.vue、DataCenter、Performance、Supplier组件日期 | 已完成 |
| 2025-12-27 | 完成三单匹配模块：待审核列表(3条预设数据)、三单对比详情页(PO/DN/INV)、风控拦截弹窗、沟通模拟(仓库/供应商)、绩效奖惩、上帝模式 | 已完成 |
| 2025-12-27 | 完成订单履约跟踪模块：风险预警情景、事件监控流(4条消息)、策略决策(A/B选项+反馈)、邮件编辑器(语义分析)、上帝模式 | 已完成 |
| 2025-12-27 | 完成电子签约模块：待办/历史合同列表、签署室(合同预览+印章动画)、CA身份验证、4步签署流程、上帝模式 | 已完成 |
| 2025-12-27 | 完成发布采购需求模块：新建订单(表头+明细+条款)、订单列表(状态筛选)、PO单据预览(印章)、上帝模式 | 已完成 |
| 2025-12-27 | 完成AVL名录管理模块：列表页(15供应商)、状态变更下拉框、筛选搜索、档案详情弹窗(QCDS绩效条)、上帝模式彩蛋 | 已完成 |
| 2025-12-27 | 重构供应商管理菜单：按项目三任务结构分为4组（准入管理/采购执行/绩效管理/风险与合规）；采购管理合并到供应商管理 | 已完成 |
| 2025-12-27 | 供应商打分模块改为前端数据（与准入审核共用10个供应商） | 已完成 |
| 2025-12-27 | 完成供应商打分与评级模块：QCDS四维评分、单据核对、风控一票否决、上帝模式；扩充数据库供应商至25个 | 已完成 |
| 2025-12-27 | 完成RFI信息邀请模块：列表页、新建RFI、模板配置、文档预览、上帝模式彩蛋 | 已完成 |
| 2025-12-27 | 完成供应商准入审核模块：列表页、详情页、资质预览（营业执照+有机证书）、陷阱识别（过期/范围不符） | 已完成 |
| 2025-12-26 | 修复销售订单详情API错误：p.category改为p.category_l1（sales.py:177） | 已完成 |
| 2025-12-26 | 项目6需求确认：订单管理(5步流程)、拣货管理(任务池+凭证)、配送管理(3步流程+地图) | 需求已明确 |
| 2025-12-26 | 完成绩效管理模块：KPI仪表盘(6项SCOR指标、区间评分法)、绩效报表(趋势图表、月度明细) | 已完成 |
| 2025-12-26 | 修复数据中心表格列宽问题：改用min-width自适应填满表格宽度 | 已完成 |
| 2025-12-26 | 完成数据中心全部模块：采购数据、库存台账、物流配送、费用明细 | 已完成 |
| 2025-12-26 | 固定系统日期为2026-09-15，解决软件分发后数据过期问题；移除实时时钟 | 已完成 |
| 2025-12-26 | 数据库数据日期顺延至2026年（订单日期范围2026-06-17~2026-09-15） | 已完成 |
| 2025-12-26 | 销售数据优化：简化为二级类目、可折叠字段选择器、修复表格标签样式 | 已完成 |
| 2025-12-26 | 合并侧边栏菜单：供应商绩效并入供应商管理，索赔函改名为质量索赔处理 | 已完成 |
| 2025-12-26 | 完成销售数据模块(SalesData.vue)，修复init_data.py订单表结构，修复sales.py API适配主表+明细表 | 已完成 |
| 2025-12-26 | 完成后端数据库初始化（752产品、500销售订单、300采购订单、1500+订单明细）| 已完成 |
| 2025-12-26 | 安装前后端依赖，修复Python 3.14兼容性问题 | 已完成 |
| 2024-12-26 | 创建项目结构、CLAUDE.md、DEVELOPMENT.md | 初始化 |

---

## 模块开发状态

| 模块 | 状态 | 备注 |
|------|------|------|
| 项目框架 | 已完成 | Electron + Vue3 + FastAPI |
| 数据库 | 已完成 | SQLite schema + 初始数据(752产品) |
| 系统日期固定 | 已完成 | 固定为2026-01-22，数据日期2025-10~2026-01 |
| 项目1+7 数据中心 - 销售数据 | 已完成 | 二级类目、可折叠字段、统计卡片、导出Excel |
| 项目1+7 数据中心 - 采购数据 | 已完成 | 采购明细、订单管理、供应商筛选、验收结果 |
| 项目1+7 数据中心 - 库存台账 | 已完成 | 期初/入库/出库/损耗/期末、库存状态预警 |
| 项目1+7 数据中心 - 物流配送 | 已完成 | 配送记录、准时率统计、车辆类型筛选 |
| 项目1+7 数据中心 - 费用明细 | 已完成 | 费用分类、审批状态、部门统计 |
| 项目1+7 绩效管理 - 绩效仪表盘 | 已完成 | 6项SCOR指标、仪表盘可视化、区间评分、问题指标分析 |
| 项目1+7 绩效管理 - 绩效报表 | 已完成 | 月度趋势图、维度对比、KPI趋势分析、导出Excel |
| 项目3 供应商管理 - 供应商准入审核 | 已完成 | 10个供应商数据、2个陷阱(证书过期+范围不符)、资质预览、审核流程 |
| 项目3 供应商管理 - RFI信息邀请 | 已完成 | 列表、新建、模板配置、文档预览、上帝模式 |
| 项目3 供应商管理 - 供应商打分与评级 | 已完成 | QCDS四维评分(50%+15%+25%+10%)、单据核对、风控一票否决(fraud/unqualified)、上帝模式 |
| 项目3 供应商管理 - AVL名录管理 | 已完成 | 15供应商(10任务组+5背景组)、状态变更(A/B→核准,C→冻结,D→淘汰)、档案详情、上帝模式 |
| 项目3 采购执行 - 采购订单创建 | 已完成 | 新建订单(表头+明细+条款)、订单列表(状态筛选)、PO单据预览(印章)、上帝模式 |
| 项目3 采购执行 - 电子合同签约 | 已完成 | 待办/历史列表、签署室、CA身份验证(李明/CG007/123456)、印章动画、4步流程 |
| 项目3 采购执行 - 协同沟通日志 | 已完成 | 风险预警情景、事件监控流、策略决策(A/B)、邮件编辑器+语义分析、上帝模式 |
| 项目3 采购执行 - 三单匹配校验 | 已完成 | 列表页(3单据)、详情页(PO/DN/INV对比)、风控拦截、沟通模拟、绩效奖惩(+2/-5)、上帝模式 |
| 项目3 供应商绩效管理 - 绩效看板构建 | 已完成 | 设置向导、数据中心面板、QCDS评分、雷达图+折线图、上帝模式(Ctrl+Shift+G) |
| 项目3 供应商绩效管理 - 供应商配额调整 | 已完成 | 任务列表、供应商画像(A/B/C+雷达图)、配额策略表、校验(A增B稳C减)、上帝模式 |
| 项目3 风险与合规 - 履约异常处理 | 已完成 | 监控列表(10订单)、SVG动态地图、物流追踪、定责表单、上帝模式 |
| 项目3 风险与合规 - 商业索赔处理 | 已完成 | 订单档案(18条)、合同条款、索赔函编辑器、关键词校验、上帝模式 |
| 项目2 生产计划 - 生产计划管理 | 已完成 | 物料BOM表(20种物料)、生产报表(10产品T+1~T+10)、需求计算 |
| 项目2 生产计划 - 生产计划评估 | 已完成 | 5套排产方案、雷达图对比、评估优缺点、方案选择 |
| 项目2 生产计划 - 生产计划监控 | 已完成 | T+1~T+10时间轴、监控表(10产品)、异常指标弹窗、动态调整决策 |
| 项目2 生产计划 - 生产计划预警 | 已完成 | 物资消耗表(20物料)、阈值设置弹窗、供应链预警模型、参数说明 |
| 项目4 仓储管理 - 布局规划 | 已完成 | 5功能区拖拽调整(入库/存储/分拣/出库/缓冲)、空间利用率计算(85%阈值)、SVG仪表盘、产品参数导入(蜜柚干35×25×18cm)、方案导出JSON |
| 项目4 仓储管理 - 设备配置 | 已完成 | 3步配置向导、设备库(5类设备)、3方案匹配(全自动化/半自动化/数字化精益)、ECharts24H负载仿真曲线、瓶颈分析 |
| 项目4 仓储管理 - 入库管理 | 已完成 | 待处理订单列表(2待验收+2已入库)、创建入库单(验收数量/批次号/生产日期/保质期)、入库单详情预览 |
| 项目4 仓储管理 - 在库管理 | 已完成 | 库存信息列表(5条)、库存预警(<10箱)、创建补货单(存储区→拣选区)、录入实际库存(账实核对)、补货单详情 |
| 项目4 仓储管理 - 出库管理 | 已完成 | 出库订单列表(5条)、拣选作业流程、拣选小车照片上传、出库单详情(含照片预览) |
| 项目5 物流运输 - 冷链多式联运 | **已完成(重构)** | 全屏模式、页面顶部标题栏、TASK_INFO配置、报告生成 |
| 项目5 物流运输 - 城市配送地图 | **已完成(重构)** | 全屏模式、页面顶部标题栏、侧边栏悬浮 |
| 项目5 物流运输 - 节约里程法 | 已完成 | 4步导航、20客户、节约矩阵、热力图、Leaflet地图 |
| 项目5 物流运输 - 路线规划 | **已完成(重构)** | 全屏模式、页面顶部标题栏、侧边栏悬浮 |
| 项目6 配送管理 - 订单管理 | 已完成 | 8订单、5步流程(解析/审核/拆分合并/库存分配/拣货同步)、异常处理、拣货单 |
| 项目6 配送管理 - 拣货管理 | 已完成 | 5任务、任务池(领取/开始)、执行界面(进度条+计时器)、凭证上传(2张)、异常上报(4类)、WMS同步 |
| 项目6 配送管理 - 配送管理 | 已完成 | 3步流程：装车环节(照片)、配送环节(SVG路线)、签收环节(正常/异常) |
| **仿真沙盘 - 需求波动决策沙盘** | **已完成** | 5场景、5产品策略、3补货策略、14天模拟、ECharts可视化、KPI评分系统 |

---

## 重要设计决策

### 系统日期固定（2026-01-22）
**问题**：软件分发给学生后，如果使用真实时间，"近3个月"查询会找不到数据。

**解决方案**：
- `App.vue`：移除实时时钟，显示固定日期"2026年01月22日"
- `SalesData.vue`：`SYSTEM_DATE = new Date('2026-01-22')`
- `init_data.py`：所有业务数据基于2026-01-22生成
- 数据日期范围：2025-10-22 ~ 2026-01-22（90天）

**变更原因**：项目三部分任务背景设定在春节前采购场景，原9月日期不符合教学情境。

### 产品类目结构（二级）
- **一级类目**：生鲜食品、粮油调味、干货特产、加工食品
- **二级类目**：水产海鲜、新鲜蔬菜、米面杂粮等

### 供应商管理数据架构
**设计原则**：项目三原有教学数据不变，其他模块与采购数据打通

| 模块 | 数据来源 | 说明 |
|------|----------|------|
| 供应商准入审核 | 前端独立数据（10个） | 教学用陷阱识别，含2个不合格供应商(4号、7号) |
| 供应商打分与评级 | 前端独立数据（10个） | 与准入审核共用同一批供应商，QCDS评分+风控陷阱 |
| RFI/AVL/绩效等 | 数据库 suppliers 表 | 与采购数据共用同一批供应商(25个) |

**准入管理10个供应商**：阳光生态农场、优质农产品合作社、绿野家庭农场、丰收农业(陷阱-证书过期)、鲜美农庄、大地之子农业科技、田园乐生态(陷阱-范围不符)、四季青农场、绿谷有机合作社、新希望种植基地

**导航菜单分组**（按项目三任务结构）：
```
供应商管理
├── 供应商准入管理（任务一）
│   ├── 供应商准入审核
│   ├── RFI信息邀请
│   ├── 供应商打分与评级
│   └── AVL管理
├── 采购执行（任务二）
│   ├── 发布采购需求
│   ├── 电子签约
│   ├── 订单履约跟踪
│   └── 三单匹配
├── 供应商绩效管理（任务三前半）
│   ├── 绩效看板
│   └── 配额调整
└── 风险与合规（任务三后半）
    ├── 履约异常处理
    └── 商业索赔处理
```

**原因**：准入审核和打分模块的目的是让学生识别"证书过期""范围不符""诚信问题"等陷阱，这些是模拟的教学场景，不应与正式采购流程混淆。

---

## 项目5全屏页面重构方案

### 背景问题

项目5的三个复杂页面（冷链多式联运、城市配送地图、路线规划）原本就是为全屏设计的，强行压缩到有侧边栏的布局会导致：
1. 地图/画布区域太小，交互困难
2. 左右面板被挤压，布局错乱
3. 需要大量改写原有布局逻辑

### 解决方案

**侧边栏自动收起 + 悬浮显示**

1. **自动收起**：当路由匹配到这三个页面时，侧边栏自动折叠为窄条（约40px）
2. **悬浮展开**：鼠标移入侧边栏区域时，侧边栏悬浮展开（不影响主内容区域）
3. **鼠标移出收回**：鼠标离开侧边栏区域后自动收回

### 技术实现

**App.vue 修改**：
```vue
// 需要全屏的路由列表
const fullscreenRoutes = [
  '/logistics/multimodal',      // 冷链多式联运
  '/logistics/city-delivery',   // 城市配送地图
  '/logistics/route-simulation' // 路线规划
]

// 计算属性：当前是否为全屏页面
const isFullscreenPage = computed(() => {
  return fullscreenRoutes.includes(route.path)
})

// 侧边栏状态
const sidebarCollapsed = ref(false)
const sidebarHovering = ref(false)

// 侧边栏样式
const sidebarClass = computed(() => ({
  collapsed: isFullscreenPage.value && !sidebarHovering.value,
  hovering: isFullscreenPage.value && sidebarHovering.value
}))
```

**CSS 样式**：
```css
.sidebar.collapsed {
  width: 40px;
  position: fixed;
  z-index: 1000;
}

.sidebar.hovering {
  width: 220px;
  position: fixed;
  z-index: 1000;
  box-shadow: 2px 0 8px rgba(0,0,0,0.15);
}

.main-content.fullscreen {
  margin-left: 40px; /* 只留出收起状态的宽度 */
}
```

### 开发步骤

1. **[ ] 实现侧边栏折叠/悬浮功能**
   - 修改 App.vue 添加全屏路由检测
   - 添加侧边栏悬浮样式

2. **[ ] 重构冷链多式联运页面**
   - 照搬 `../项目工具/项目5/任务1.冷链多式联运仿真系统/` 代码
   - 改为浅色主题
   - 测试所有功能

3. **[ ] 重构城市配送地图页面**
   - 照搬 `../项目工具/项目5/任务2活动1.城市配送地图标注系统/` 代码
   - 改为浅色主题
   - 测试所有功能

4. **[ ] 重构路线规划页面**
   - 照搬 `../项目工具/项目5/任务2活动3.物流路线规划仿真系统/` 代码
   - 改为浅色主题
   - 测试所有功能

### 原项目文件清单

| 页面 | 原项目路径 | 关键文件 |
|-----|-----------|---------|
| 冷链多式联运 | `项目5/任务1.冷链多式联运仿真系统/` | index.html, css/, js/ |
| 城市配送地图 | `项目5/任务2活动1.城市配送地图标注系统/` | index.html, css/, js/data.js |
| 路线规划 | `项目5/任务2活动3.物流路线规划仿真系统/` | index.html, css/, js/ |

### 数据库供应商扩充（25个）
**变更**：原15个供应商扩充至25个，新增10个供应商覆盖更多品类。

**新增供应商**：
- VEN-016 ~ VEN-025：涵盖干货、有机蔬菜、水产、粮油等多种类型
- 含2个风控陷阱：
  - VEN-024（丰盛农业集团）：trap_type='fraud'，伪造有机认证
  - VEN-025（东方农贸公司）：trap_type='unqualified'，营业执照范围不含食品经营

---

## 模块命名规范

**重要原则：所有模块名称必须严格按照原项目HTML侧边栏菜单命名，不得自行修改！**

查找原命名的方法：打开原项目HTML文件，搜索 `submenu-item` 类名，查看侧边栏菜单文本。

### 项目三命名对照表

| 任务 | 原HTML菜单名称 | 对应目录/文件 | Vue组件文件名 |
|------|---------------|--------------|--------------|
| 任务一-1 | 供应商准入审核 | 任务一/1.供应商准入审核/ | SupplierAudit.vue |
| 任务一-2 | RFI信息邀请 | 任务一/2.RFI信息邀请/ | SupplierRFI.vue |
| 任务一-3 | 供应商打分与评级 | 任务一/3.供应商打分与评级/ | SupplierRating.vue |
| 任务一-4 | AVL名录管理 | 任务一/4.AVL管理/ | SupplierAVL.vue |
| 任务二-1 | **采购订单创建** | 任务二/1.发布采购需求/ | PurchaseOrder.vue |
| 任务二-2 | **电子合同签约** | 任务二/2.电子签约/ | ElectronicContract.vue |
| 任务二-3 | **协同沟通日志** | 任务二/3.跟踪订单履约进度/ | OrderTracking.vue |
| 任务二-4 | **三单匹配校验** | 任务二/4.三单匹配/ | ThreeWayMatch.vue |
| 任务三-1 | **绩效看板构建** | 任务三/1.构建绩效看板/ | SupplierPerformance.vue |
| 任务三-2 | **供应商配额调整** | 任务三/2.配额调整/ | SupplierQuota.vue |
| 任务三-3 | 履约异常处理 | 任务三/3.责任判定/ | SupplierLiability.vue |
| 任务三-4 | 商业索赔处理 | 任务三/4.索赔函/ | SupplierClaim.vue |

**注意**：目录名和HTML菜单名可能不一致，应以**HTML侧边栏菜单名称**为准。

---

## 项目架构

```
platform/
├── package.json              # 项目配置
├── vite.config.js           # Vite配置
├── electron/
│   ├── main.js              # Electron主进程
│   └── preload.js           # 预加载脚本
├── src/
│   ├── main.js              # Vue入口
│   ├── App.vue              # 根组件
│   ├── router/index.js      # 路由配置
│   ├── store/index.js       # 状态管理
│   ├── api/                 # API调用封装
│   ├── components/          # 通用组件
│   ├── assets/              # 静态资源
│   └── views/               # 页面组件
│       ├── DataCenter/      # 数据中心(项目1+7)
│       ├── Performance/     # 绩效管理(项目7)
│       ├── Supplier/        # 供应商管理(项目3)
│       ├── Production/      # 生产计划(项目2)
│       ├── Warehouse/       # 仓储管理(项目4)
│       ├── Logistics/       # 物流运输(项目5)
│       ├── Delivery/        # 配送管理(项目6-待定)
│       └── Sandbox/         # 沙盘模块
├── backend/
│   ├── main.py              # FastAPI入口
│   ├── database.py          # 数据库连接
│   ├── models/              # SQLAlchemy模型
│   ├── api/                 # API路由
│   └── services/            # 业务逻辑
├── database/
│   ├── schema.sql           # 数据库结构
│   ├── init_data.py         # 初始化脚本(500+产品)
│   └── simulation.db        # SQLite数据库文件
└── docs/
    └── DEVELOPMENT.md       # 本文档
```

---

## 导入导出功能说明

### 1. 系统级导入导出（数据同步用）

**目的**：老师修改数据后，一键导出整个数据库，学生一键导入同步

**实现方式**：
- 导出：将所有表数据导出为一个xlsx文件（多sheet）
- 导入：读取xlsx覆盖本地数据库

**位置**：系统设置菜单

### 2. 平台内导出（仿真功能）

**目的**：学生在仿真系统中操作"导出Excel"按钮，真实下载数据文件

**实现方式**：
- 前端调用API获取数据
- 使用xlsx库生成Excel文件
- 触发浏览器下载

**位置**：各数据页面（销售数据、采购数据、库存台账等）

---

## 沙盘模块设计

### 市场需求波动应对决策沙盘

**教学目标**：让学生理解市场波动对供应链的影响，学会制定应对策略

**游戏流程**：
1. 选择场景（正常波动/需求激增/需求骤降/季节波动）
2. 设置参数：
   - 安全库存系数（1.0x - 2.0x）
   - 补货响应时间（1-5天）
   - 采购批量策略（小批量多频次/大批量少频次）
3. 运行模拟（14天周期）
4. 查看结果：
   - 库存周转率
   - 缺货率
   - 总成本（持有成本+缺货损失+采购成本）
   - 服务水平

**特点**：
- 单机可玩，无需联网
- 即时反馈，可重复尝试
- 结合项目一教材中的需求波动知识

---

## 数据库设计

### 核心表结构

#### products（产品表 - 500+条）
```sql
CREATE TABLE products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,           -- 产品编码 SKU001
    name TEXT NOT NULL,                  -- 产品名称
    category TEXT NOT NULL,              -- 主品类：海产干货/禽蛋制品/粮油调味/果蔬生鲜/水产品/茶叶特产
    subcategory TEXT,                    -- 子品类
    unit TEXT DEFAULT '件',              -- 单位
    price REAL NOT NULL,                 -- 销售单价
    cost REAL,                           -- 成本价
    shelf_life_days INTEGER,             -- 保质期(天)
    storage_temp TEXT,                   -- 存储温度要求
    origin TEXT DEFAULT '漳州',           -- 产地
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### suppliers（供应商表 - 15条固定）
```sql
CREATE TABLE suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,           -- VEN-001格式
    name TEXT NOT NULL,
    category TEXT,                       -- 蔬菜种植/禽肉养殖/水产海鲜等
    legal_rep TEXT,                      -- 法人代表
    registered_capital TEXT,             -- 注册资本
    established_date TEXT,               -- 成立日期
    address TEXT,
    region TEXT,                         -- 福建厦门/福建漳州等
    contact_phone TEXT,
    main_products TEXT,                  -- 主营产品
    rating TEXT DEFAULT 'B',             -- A/B/C/D
    status TEXT DEFAULT 'pending',       -- pending/approved/frozen/rejected
    q_score INTEGER DEFAULT 80,          -- 质量分
    c_score INTEGER DEFAULT 80,          -- 成本分
    d_score INTEGER DEFAULT 80,          -- 交付分
    s_score INTEGER DEFAULT 80,          -- 服务分
    certifications TEXT,                 -- 资质证书JSON
    risk_notes TEXT,                     -- 风险备注
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### customers（客户表 - 20条固定）
```sql
CREATE TABLE customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,           -- A01格式
    name TEXT NOT NULL,
    type TEXT,                           -- 生鲜超市/高端餐厅/批发商等
    address TEXT,
    region TEXT,                         -- 芗城北/芗城南/龙文西/龙文东
    longitude REAL,
    latitude REAL,
    time_window TEXT,                    -- 收货时间窗 6:00-8:00
    daily_orders INTEGER DEFAULT 10,     -- 日均订单量
    special_requirements TEXT,
    contact_phone TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### sales_orders（销售订单表）
```sql
CREATE TABLE sales_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_no TEXT UNIQUE NOT NULL,       -- OD20241216001
    customer_id INTEGER,
    order_date DATE NOT NULL,
    delivery_date DATE,
    actual_delivery_date DATE,
    status TEXT DEFAULT '待处理',         -- 待处理/配送中/已签收/延迟签收
    customer_type TEXT,                  -- 零售/批发/团购
    total_amount REAL DEFAULT 0,
    freight_cost REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id)
);
```

#### sales_order_items（销售订单明细）
```sql
CREATE TABLE sales_order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price REAL NOT NULL,
    amount REAL NOT NULL,
    FOREIGN KEY (order_id) REFERENCES sales_orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);
```

#### purchase_orders（采购订单表）
```sql
CREATE TABLE purchase_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_no TEXT UNIQUE NOT NULL,       -- PO-2024121501
    supplier_id INTEGER,
    order_date DATE NOT NULL,
    arrival_date DATE,
    total_amount REAL DEFAULT 0,
    status TEXT DEFAULT '待到货',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
);
```

#### purchase_order_items（采购订单明细+验收）
```sql
CREATE TABLE purchase_order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price REAL NOT NULL,
    qualified_qty INTEGER DEFAULT 0,      -- 合格数量
    unqualified_qty INTEGER DEFAULT 0,    -- 不合格数量
    inspection_result TEXT,               -- 合格/部分合格/不合格
    unqualified_reason TEXT,              -- 不合格原因
    FOREIGN KEY (order_id) REFERENCES purchase_orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);
```

#### inventory（库存台账）
```sql
CREATE TABLE inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    warehouse_id INTEGER DEFAULT 1,
    period_start DATE,
    period_end DATE,
    opening_stock INTEGER DEFAULT 0,      -- 期初库存
    period_in INTEGER DEFAULT 0,          -- 本期入库
    period_out INTEGER DEFAULT 0,         -- 本期出库
    damage_qty INTEGER DEFAULT 0,         -- 损耗数量
    closing_stock INTEGER DEFAULT 0,      -- 期末库存
    safety_stock INTEGER DEFAULT 100,     -- 安全库存
    FOREIGN KEY (product_id) REFERENCES products(id)
);
```

#### expenses（费用明细）
```sql
CREATE TABLE expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    expense_no TEXT UNIQUE NOT NULL,     -- FY20241215001
    expense_type TEXT NOT NULL,          -- 物流费用/仓储费用/人工费用
    expense_category TEXT NOT NULL,      -- 运输费/冷链费/包装费/仓库租金等
    amount REAL NOT NULL,
    expense_date DATE NOT NULL,
    description TEXT,
    department TEXT,                     -- 物流部/仓储部/人事部
    approval_status TEXT DEFAULT '待审批', -- 待审批/审批中/已审批
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### deliveries（配送记录）
```sql
CREATE TABLE deliveries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    from_warehouse TEXT DEFAULT '漳州配送中心',
    to_address TEXT,
    vehicle_type TEXT,
    driver_name TEXT,
    departure_time DATETIME,
    promised_time DATETIME,
    actual_arrival_time DATETIME,
    freight_cost REAL DEFAULT 0,
    route_distance REAL,                 -- 公里
    status TEXT DEFAULT '待发货',
    FOREIGN KEY (order_id) REFERENCES sales_orders(id)
);
```

### 项目专用表

#### materials（物料BOM - 项目2，20条固定）
```sql
CREATE TABLE materials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,           -- WL001
    name TEXT NOT NULL,
    spec TEXT,                           -- 规格
    unit TEXT,
    unit_price REAL,
    daily_consumption INTEGER,           -- 日均消耗
    safety_stock INTEGER,
    max_capacity INTEGER,                -- 仓库最大容量
    production_capacity INTEGER,         -- 生产线容量
    lead_time_days INTEGER               -- 采购提前期
);
```

#### transport_modes（运输方式 - 项目5，3条）
```sql
CREATE TABLE transport_modes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,                  -- 公路/铁路/航空
    unit_price REAL,                     -- 单价(元/吨公里)
    avg_speed REAL,                      -- 平均速度(km/h)
    damage_rate REAL,                    -- 损耗率
    frequency TEXT,                      -- 发车频率
    advantages TEXT
);
```

#### restriction_zones（禁行区域 - 项目5，4条固定）
```sql
CREATE TABLE restriction_zones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,           -- RZ01
    name TEXT NOT NULL,
    time_restriction TEXT,               -- 7:00-9:00, 17:00-19:00
    vehicle_restriction TEXT,            -- 1.5吨以上货车
    polygon_coords TEXT,                 -- JSON格式多边形坐标
    color TEXT DEFAULT '#ff0000',
    note TEXT
);
```

#### congestion_segments（拥堵路段 - 项目5，10条固定）
```sql
CREATE TABLE congestion_segments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    period TEXT,                         -- morning/evening
    start_point TEXT,
    end_point TEXT,
    level TEXT,                          -- 严重/中度/轻度
    congestion_index REAL,               -- 拥堵指数
    cause TEXT,
    coordinates TEXT                     -- JSON格式路线坐标
);
```

---

## 固定数据清单

**以下数据已被老师用于出题，必须原样保留：**

### 项目5 - 20个客户分布
源文件：`项目工具/项目5/任务2活动2.节约里程法计算工具/数据-20个客户分布数据.xlsx`

| 区域 | 客户编号 | 客户名称 |
|------|----------|----------|
| 芗城北(A) | A01-A05 | 鲜美生活超市、闽南人家酒楼、绿叶菜馆、佳乐福超市、漳州宾馆 |
| 芗城南(B) | B01-B06 | 永辉超市、海鲜坊、学府餐厅、万达广场餐饮区、金海岸大酒店、农贸市场批发商 |
| 龙文西(C) | C01-C05 | 蓝田社区生鲜店、龙文实验小学食堂、朝阳社区便利店、龙文区政府食堂、东方明珠酒店 |
| 龙文东(D) | D01-D04 | 工业园区员工食堂A、工业园区员工食堂B、正新鸡排、沃尔玛 |

### 项目5 - 4个禁行区域
源文件：`项目工具/项目5/任务2活动1.城市配送地图标注系统/js/data.js`

| 编号 | 名称 | 时段 | 限行 |
|------|------|------|------|
| RZ01 | 芗城区老城核心区 | 7:00-9:00, 17:00-19:00 | 1.5吨以上货车 |
| RZ02 | 新华路全段 | 7:00-22:00 | 2吨以上货车 |
| RZ03 | 胜利路步行街段 | 6:00-22:00 | 所有货车 |
| RZ04 | 漳州一中周边500米 | 6:30-8:30, 16:30-18:30 | 所有货车 |

### 项目3 - 15个供应商
源文件：HTML内嵌于`项目工具/智慧物流与供应链仿真系统（项目三）/任务一/`各模块

包含陷阱数据：
- VEN-004 丰收农业：认证证书过期
- VEN-007 田园乐生态农业：经营范围无蔬菜种植

### 项目2 - 10个产品 + 20个物料
源文件：`项目工具/智慧物流与供应链仿真系统（项目二）/任务一/活动1数据表.docx`

产品编号：Ct95221 - Ct95230
物料编号：WL001 - WL020

### 项目6 - 配送管理模块结构
源文件：`项目工具/项目6软件/`

#### 任务1：订单管理（订单管理.html）
5步订单处理流程：
1. **订单解析** - 从ERP系统抓取待处理订单，显示客户、产品、数量、金额
2. **合规审核** - 检查信用额度、账期、经营资质、敏感商品，支持手动审核
3. **拆分/合并** - 大订单拆分、小订单合并，设置门槛金额和份数
4. **库存分配** - ABC分类法分配库存，显示锁定数量、可用数量
5. **拣货同步** - 生成拣货单、打印发货单，同步至WMS系统

示例数据：8条订单（ORD-2024-0001 ~ ORD-2024-0008）

#### 任务2-1：拣货管理（拣货管理.html）
- **任务池** - 待执行的拣货任务列表，显示订单号、客户、商品数、状态
- **执行进度** - 进度条显示（每60秒+10%），实时更新拣货状态
- **凭证上传** - 支持上传进度截图、推车照片
- **异常上报** - 异常类型：包装破损、规格不符、批次错误、实物缺失
- **WMS同步** - 标记任务完成，同步数据至仓库管理系统

#### 任务2-2：配送管理（配送管理.html）
3步配送流程：
1. **装车环节** - 核对装车清单，拍照上传车辆/货物照片
2. **配送环节** - 地图显示配送路线（百度地图API），实时位置追踪
3. **签收环节** - 正常签收（客户签字）或异常签收（部分拒收、破损、延迟）

特殊功能：
- 手动导入订单（JSON格式）
- 路线规划可视化
- 签收凭证上传

---

## 视觉规范

### 颜色
```css
--primary: #1890ff;       /* 主色-蓝 */
--success: #52c41a;       /* 成功-绿 */
--warning: #faad14;       /* 警告-橙 */
--error: #ff4d4f;         /* 错误-红 */
--header-bg: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
--sidebar-bg: #001529;
--card-bg: #ffffff;
--body-bg: #f0f2f5;
--border: #f0f0f0;
--text-primary: #333333;
--text-secondary: #666666;
```

### 布局
- 头部高度：60px
- 侧边栏宽度：220px
- 卡片圆角：8px
- 卡片阴影：`0 1px 3px rgba(0,0,0,0.1)`

### 字体
```css
font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
```

---

## API设计

### 基础路径
`http://localhost:8000/api/v1/`

### 通用响应格式
```json
{
  "code": 200,
  "message": "success",
  "data": {}
}
```

### 主要接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /products | 产品列表（分页、筛选） |
| GET | /products/{id} | 产品详情 |
| GET | /suppliers | 供应商列表 |
| PUT | /suppliers/{id} | 更新供应商 |
| GET | /customers | 客户列表 |
| GET | /sales/orders | 销售订单列表 |
| GET | /sales/orders/{id} | 销售订单详情 |
| GET | /sales/items | 销售商品明细 |
| GET | /sales/items/summary | 销售商品统计 |
| GET | /sales/statistics | 销售统计数据 |
| GET | /purchases/orders | 采购订单列表 |
| GET | /purchases/orders/{id} | 采购订单详情 |
| GET | /purchases/items | 采购商品明细 |
| GET | /purchases/items/summary | 采购商品统计 |
| GET | /purchases/by-supplier | 按供应商统计采购 |
| GET | /inventory | 库存台账列表 |
| GET | /inventory/summary | 库存汇总统计 |
| GET | /inventory/by-category | 按品类统计库存 |
| GET | /deliveries | 配送记录列表 |
| GET | /deliveries/summary | 配送汇总统计 |
| GET | /deliveries/{id} | 配送详情 |
| GET | /expenses | 费用明细列表 |
| GET | /expenses/summary | 费用汇总统计 |
| GET | /expenses/by-type | 按类型统计费用 |
| GET | /expenses/by-department | 按部门统计费用 |
| GET | /kpi/dashboard | 绩效仪表盘数据 |
| POST | /system/export | 系统级导出（整库） |
| POST | /system/import | 系统级导入（整库） |

---

## 开发命令

```bash
# 安装依赖
cd platform && npm install
cd backend && pip install -r requirements.txt

# 开发模式
npm run dev              # Vue开发服务器
python backend/main.py   # FastAPI后端

# 构建
npm run build

# Electron开发
npm run electron:dev

# Electron打包
npm run electron:build
```

---

## 待办事项

- [x] 初始化Electron + Vue3项目
- [x] 创建数据库schema.sql
- [x] 创建init_data.py（752产品数据）
- [x] 搭建统一布局框架
- [x] 销售数据模块（商品明细+订单管理）
- [x] 固定系统日期（2026-09-15）
- [ ] 实现系统级导入导出
- [ ] 数据中心其他模块（采购、库存、物流、费用）
- [ ] 集成项目1+7（绩效管理）
- [ ] 集成项目3（供应商管理）
- [x] 集成项目2（生产计划）- 4个模块全部完成
- [x] 集成项目4（仓储管理）- 5个模块全部完成(布局规划/设备配置/入库管理/在库管理/出库管理)
- [ ] 集成项目5（物流运输）
- [ ] 集成项目6（配送管理：订单管理、拣货管理、配送管理）
- [ ] Windows打包测试
