# DiaryMemo 项目开发报告

> 课程：《uni-app 移动应用开发》期末综合项目
> 项目：DiaryMemo · 日记备忘录（天气联动）
> 仓库：GitHub（分支开发 + Conventional Commits）

## 1. 选题说明

### 1.1 选题背景

日常记事类应用的核心诉求是「快速记录」与「日后回看」。单纯记录文字，时间一长容易失去场景感；
而天气恰好是那一天最直观的环境记忆。因此本项目在日记基础上叠加**定位实时天气**，
把「那天的天空」一并存进日记。

### 1.2 选题定位

- 轻量实用：5 个页面，聚焦「记录—浏览—回顾」闭环。
- 自主设计：界面与数据结构均为本期自主实现，不照搬网络成品项目。
- 技术覆盖：完整覆盖课程要求的页面路由、Vue3 语法、数据 CRUD、组件封装、表单校验与 Git 协同。

### 1.3 与考核要求的对应

| 考核项 | 本项目落点 |
| --- | --- |
| 至少 4 个独立页面 | 5 个：首页 / 列表 / 详情 / 写日记 / 我的 |
| 页面跳转与传参 | 列表 → 详情（`?id=`）→ 编辑（`?id=`），返回用 `navigateBack` |
| 数据渲染与交互 | `v-for`（绑定 key）、`v-if`、`v-model`、点击交互、弹窗提示 |
| 数据 CRUD | 新增 / 查询 / 更新 / 删除全部实现 |
| 操作反馈 | `uni.showLoading` + `uni.hideLoading` + `uni.showToast` / `uni.showModal` |
| 拓展加分 | 关键词搜索、条件筛选、分页加载、下拉刷新、自定义组件复用、表单校验、uni-ui 组件 |
| Git 协同 | 按功能分支开发，逐逻辑单元提交，提交信息规范 |

## 2. 功能介绍

### 2.1 首页

- **天气卡片**：显示定位城市、当前温度、体感温度、湿度、风速、三日预报。
  - 支持点击城市名切换城市（城市搜索弹层）。
  - 支持手动刷新；刷新时图标旋转。
  - 定位被拒绝或失败时，自动降级展示备选城市天气，并在卡片底部提示原因。
- **问候语**：按时段显示「早上好 / 中午好 / 下午好 / 晚上好」与当天日期、星期。
- **最近日记**：展示最近 5 条日记，点击进入详情。
- **快捷入口**：右上角圆形按钮直接写日记。

### 2.2 日记列表

- 关键词搜索（标题 + 正文，忽略大小写，正则元字符按字面量处理）。
- 心情筛选（开心 / 平静 / 疲惫 / 难过 / 烦躁）+ 仅看收藏。
- 筛选条件以中文摘要展示，可一键清除。
- 分页加载（每页 10 条）+ 上拉加载更多 + 下拉刷新。
- 点击条目进入详情；点击星标快速切换收藏。
- 空态区分「没有数据」与「筛选无结果」，分别给出对应操作。

### 2.3 日记详情

- 展示心情标签、标题、创建/更新时间、天气快照、正文（保留换行）。
- 顶部星标可收藏/取消收藏。
- 底部「删除」「编辑日记」：删除有二次确认弹窗，删除后自动返回。

### 2.4 写日记 / 编辑

- 标题（≤ 40 字，实时字数计数）、正文（≤ 2000 字，多行文本域）。
- 心情单选（5 种）+ 收藏开关。
- **新增**时展示实时天气卡片，并把当前天气作为快照写入日记。
- **编辑**时只读展示「创建时天气」，天气快照不被覆盖，保证历史记录准确。
- 提交前校验：标题必填、正文必填、长度上限；非法输入即时 toast 拦截。

### 2.5 我的

- 统计卡片：日记总数、收藏数、近 7 天数量。
- 快捷入口：全部日记、写日记、数据存储说明。
- 应用信息：版本、数据存储方式、天气数据源、技术栈。

## 3. 技术清单

| 分类 | 技术 / API |
| --- | --- |
| 框架 | uni-app（Vue3 + Vite，编译器 5.34） |
| 语法 | `<script setup>`、`ref`、`reactive`、`computed`、`defineProps`、`defineEmits` |
| 生命周期 | `onLoad`、`onShow`、`onReachBottom`、`onPullDownRefresh`（来自 `@dcloudio/uni-app`） |
| 路由 | `pages.json`、`uni.navigateTo`、`uni.switchTab`、`uni.navigateBack`、`onLoad(options)` 接参 |
| 渲染 | `v-for`（绑定 `key`）、`v-if` / `v-else-if`、`v-model`、动态 `:class`、`:style` |
| 数据层 | `services/diary.js`（统一入口）、`services/localDiaryStore.js`、`services/weather.js` |
| 存储 | `uni.setStorageSync` / `uni.getStorageSync`（默认）；uniCloud 云数据库（可切换） |
| 网络 | `uni.request`（Open-Meteo、BigDataCloud） |
| 定位 | `uni.getLocation`（`gcj02`） |
| 反馈 | `uni.showLoading` / `uni.hideLoading` / `uni.showToast` / `uni.showModal` |
| 组件库 | uni-ui：`uni-search-bar`、`uni-icons`、`uni-load-more`、`uni-card`、`uni-tag` |
| 样式 | SCSS（BEM 命名）、`rpx`、flex、`uni.scss` 全局变量 |
| 测试 | Node.js 内置 `node --test`（53 个用例） |

### 3.1 架构分层

```
pages/           页面：只负责渲染与交互编排
components/      可复用视图组件（props 传入、emit 上报）
composables/     组合式函数：useWeather 统一天气状态
services/        数据访问：diary（双数据源）/ weather（定位+API+缓存）
utils/           纯函数：格式化、校验、查询、天气码映射、本地存储算法
constants/       常量：心情枚举、分页参数、数据源开关
```

分层的意义：页面不直接接触存储或接口；所有算法逻辑下沉为纯函数，可被单元测试直接覆盖。

### 3.2 关键设计

**（1）双数据源可切换**

`constants/config.js` 的 `DATA_SOURCE` 控制数据来源：

- `local`（默认）：`uni.setStorageSync` 持久化，零配置即可运行，自带示例数据。
- `cloud`：uniCloud 云数据库，需在 HBuilderX 关联服务空间并上传 schema。

对上层的接口完全一致（`createDiary` / `listDiaries` / `getDiaryById` / `updateDiary` / `removeDiary` / `getDiaryStats`），
页面代码无需关心数据来源。

**（2）天气模块的三级降级**

```
定位成功 → 逆地理编码取城市名 → 请求天气
   ↓失败            ↓失败                 ↓失败
使用缓存城市    显示「当前位置」      展示错误态 + 重试，不影响日记功能
   ↓缓存也没有
使用默认城市并提示
```

天气结果缓存 10 分钟（`localStorage`），避免频繁请求与流量浪费。

**（3）查询条件合并**

云数据库的 `where()` 只能调用一次，多次链式调用会互相覆盖。因此把关键词、心情、收藏
合并为单个条件对象（隐式 AND），关键词用转义后的正则做 `$or` 匹配标题与正文。

**（4）纯函数 + 单元测试**

`utils/` 下的映射、校验、格式化、查询与本地存储算法全部为纯函数，由 53 个 `node --test`
用例覆盖，包括边界与异常输入（非法天气码、正则元字符、超长标题、空数据等）。

## 4. Git 协同方案

### 4.1 分支模型

```
main（始终可运行）
 ├── feature/core-utils      常量与纯函数 + 单元测试
 ├── feature/weather-module  定位 + 天气 API + 天气卡片
 ├── feature/diary-crud      数据层 + 5 个页面 + 组件
 └── feature/docs-delivery   README 与项目文档
```

功能分支完成后合并回 `main`；合并前必须通过测试与构建。

### 4.2 提交规范

采用 Conventional Commits：

| type | 用途 |
| --- | --- |
| `feat` | 新功能 |
| `fix` | 缺陷修复 |
| `docs` | 工作流文档 / README / 报告 |
| `refactor` | 不改变行为的重构 |
| `test` | 测试相关 |
| `chore` | 脚手架、依赖、构建配置 |

示例：

```
feat: add located weather module with open-meteo api and city fallback
feat: add diary crud pages with dual local/cloud data source
docs: add initial plan based on readme analysis
```

### 4.3 质量门禁

每个逻辑单元提交前执行：

1. `npm test`（53 个用例必须全绿）
2. `npm run build:h5`（H5 构建通过）
3. `npm run build:mp-weixin`（小程序构建通过）
4. 文档同步（计划、目录、决策日志）
5. 敏感信息检查（无 Key / Token / 密码）

## 5. 分工明细

| 角色 | 具体任务 | 对应产出 |
| --- | --- | --- |
| 页面开发 | `pages.json` 配置、5 个页面结构与样式、TabBar 图标 | `pages/`、`pages.json`、`static/` |
| 交互逻辑 | 搜索/筛选/分页/下拉刷新、表单校验、路由传参、条件渲染 | `pages/list`、`pages/edit` |
| 天气模块 | 定位、天气 API 接入、缓存与降级、天气卡片 | `services/weather.js`、`components/weather-card` |
| 数据层 | 数据访问封装、本地存储实现、云数据库 schema | `services/`、`utils/`、`uniCloud-aliyun/` |
| Git 与文档 | 分支管理、提交规范、README、报告、截图 | `README.md`、`docs/` |

> 组队时可按实际成员姓名替换上表角色；个人独立完成时由一人承担全部角色，但提交记录仍需
> 按逻辑单元拆分，保持可追溯。

## 6. 开发难点与解决方案

### 难点 1：定位权限与失败场景

**问题**：H5 与小程序都需要用户授权定位；用户拒绝、设备不支持、超时都会失败，直接报错会让
首屏「空掉」。

**解决**：把定位、逆地理编码、天气请求分别 try/catch，失败时按「缓存城市 → 默认城市」降级，
并把降级原因写进 `weather.degradedReason`，由卡片底部提示；同时提供手动选城市入口。

### 难点 2：天气 API 的密钥问题

**问题**：多数商用天气 API 需要 Key，把 Key 写进前端仓库属于敏感信息泄露，课程也明确禁止。

**解决**：选择三个免 Key 的公开接口（Open-Meteo 天气、Open-Meteo 地理编码、BigDataCloud
逆地理编码），无需任何密钥即可运行。

### 难点 3：云数据库在命令行环境不可用

**问题**：`uniCloud` 只在 HBuilderX 运行环境注入；命令行构建的 H5 中 `uniCloud.database()`
返回 `undefined`，页面直接报错。

**解决**：数据层抽象为双数据源，默认走本地存储保证零配置可运行；云实现完整保留，
改一行配置 + 关联服务空间即可切换，兼顾「能直接演示」与「满足云开发考核」。

### 难点 4：查询条件互相覆盖

**问题**：最初对 `where()` 连续调用三次（关键词、心情、收藏），云数据库只保留最后一次条件，
导致筛选结果错误。

**解决**：合并为单个条件对象；同时把「条件组装」与「数据过滤」都下沉为纯函数，用单元测试
锁定行为，避免回归。

### 难点 5：`Number(null) === 0` 导致的静默错误

**问题**：天气码与经纬度用 `Number()` 转换时，`null` 会变成 `0`，被误判为「晴」或有效坐标。

**解决**：转换前先排除 `null` / `undefined` / 空串；这些边界都由单元测试覆盖（测试先行暴露了该缺陷）。

### 难点 6：`v-for` 与列表刷新的状态一致性

**问题**：下拉刷新、筛选、分页同时存在，容易出现「旧数据未清空」「重复追加」「页码错乱」。

**解决**：用 `reset` 语义统一入口 —— 重置时页码归零并替换列表，加载更多时按 `page * pageSize`
追加；`loading` 期间加锁防止重复请求。

## 7. 运行与验证记录

### 7.1 运行环境

使用 **HBuilderX 5.24**（`D:\HBuilderX.4.75.2025071105\HBuilderX\HBuilderX.exe`）导入项目根目录，
通过「运行 → 运行到浏览器」启动，编译结果：

```
项目 uniappEnd 开始编译
编译器版本：5.24（vue3）
vite v5.2.8 dev server running at http://localhost:5173/
项目 uniappEnd 编译成功。
[DiaryMemo] App launched
```

### 7.2 自动化验证结果

| 验证项 | 命令 / 方式 | 结果 |
| --- | --- | --- |
| 单元测试 | `npm test` | 53 / 53 通过 |
| H5 构建 | `npm run build:h5` | DONE Build complete |
| 小程序构建 | `npm run build:mp-weixin` | DONE Build complete |
| HBuilderX 编译运行 | HBuilderX CLI `launch web` | 编译成功，5173 端口运行 |
| 端到端功能验证 | Playwright 真实浏览器（390×844） | **24 / 24 通过** |

端到端覆盖的 24 项：

1. 首页问候语渲染
2. 首页天气卡片温度与体感
3. 首页最近日记列表
4. 列表页条目加载
5. 列表页搜索栏与心情筛选存在
6. 心情筛选生效（仅显示匹配项）
7. 关键词搜索命中正文
8. 筛选摘要展示关键词
9. 列表 → 详情页跳转并传参
10. 详情页正文与天气快照
11. 详情 → 编辑页跳转并带 id
12. 编辑页表单回填
13. 编辑页只读展示创建时天气
14. 空标题表单校验拦截
15. 编辑保存后返回详情并显示更新时间
16. 新增日记进入列表
17. 删除后条目消失并返回列表
18. 我的页统计展示
19. 我的页标注本地存储
20. 点击星标不触发跳转（事件隔离）
21. 星标切换有 toast 反馈
22. 刷新后数据持久化
23. 城市弹层不被 TabBar 遮挡且可切换城市
24. 无 JS 运行时报错
25. 全部测试

### 7.3 验证中发现并修复的缺陷

| # | 缺陷 | 原因 | 修复 |
| --- | --- | --- | --- |
| 1 | `null` 天气码被判定为「晴」 | `Number(null) === 0` | 转换前排除 `null`/`undefined`/空串，并补单元测试 |
| 2 | 非法经纬度被当作有效坐标 | 同上 | `parseGeocodeResults` 增加坐标合法性校验 |
| 3 | 城市选择弹层底部无法点击 | `z-index: 90` 低于内置 TabBar | 提升至 `1000`，并用 `var(--window-bottom)` 避开 TabBar |
| 4 | 列表星标点击会跳转详情 | 事件冒泡未隔离 | 星标包一层 `view` + `@click.stop` |
| 5 | 写日记页收藏开关被点击两次 | 外层 `@click` 与 `switch @change` 同时触发 | 移除外层点击处理，仅由 `switch` 控制 |
| 6 | 编辑页可能用当前天气覆盖历史快照 | 快照来源混用 | 编辑态改用独立的 `savedWeather` 只读展示 |
| 7 | `favicon.ico` 404 控制台报错 | 未提供站点图标 | 生成 `static/favicon.png` 并在 `index.html` 声明 |
| 8 | 天气失败时直接暴露 `request:fail timeout` 英文技术信息，且城市仍显示「定位中…」 | `uni.request` 的 `errMsg` 未归一化；卡片城市文案只区分有/无数据 | 新增 `toReadableNetworkError()` 归一为中文提示；卡片新增 `cityText` 区分「定位中 / 天气不可用」 |

> 第 8 项由真实弱网（Open-Meteo 短时不可达）触发后修复，并补 `tests/weatherError.test.mjs`（5 个用例）锁定行为。

## 8. 截图清单

截图位于 `docs/screenshots/`，均为 390×844 移动端视口（2x）实际运行截图：

| 文件 | 内容 |
| --- | --- |
| `01-home.png` | 首页：定位天气卡片 + 三日预报 + 最近日记 |
| `02-list.png` | 日记列表：搜索栏、心情/收藏筛选、条目卡片 |
| `03-list-filter.png` | 列表页心情筛选（仅「难过」） |
| `04-list-search.png` | 列表页关键词搜索（「咖啡」命中正文） |
| `05-mine.png` | 我的：日记总数/收藏/近 7 天统计 |
| `06-detail.png` | 日记详情：心情、时间、天气快照、正文 |
| `07-edit.png` | 编辑日记：回填表单 + 只读「创建时天气」 |
| `08-create.png` | 写日记：实时天气卡片 + 表单 + 心情选择 |
| `09-home-city-switch.png` | 切换城市后天气更新（广州） |
| `10-city-search.png` | 城市搜索弹层（Open-Meteo Geocoding） |
| `11-weather-error-fallback.png` | 天气接口失败时的降级错误态（中文提示 + 重试，日记功能不受影响） |

> 另需补充 GitHub 仓库提交记录截图（分支与提交信息），用于证明 Git 协同过程。

## 9. 后续可扩展方向

- 日记配图（`uni.chooseImage` + 云存储）
- 日历视图与按月归档
- 数据导出（Markdown / JSON）
- 多用户与云端同步（切换 `DATA_SOURCE = 'cloud'` 后接入 `uni-id`）
