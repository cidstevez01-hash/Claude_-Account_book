# 交接说明：PigBang 重写版

**最新交付 · 2026-11-29 · 1.0.0-20261129-dev.1**：用户在报版本后明确确认推送，源码d5134135c0d63bb8518e037e877f6159bca03a01已推至pigbang_20261031并核对远端；IPA130首轮成功，run46216468392，artifact15291679399（25326340字节），下载：https://github.com/cidstevez01-hash/Claude_-Account_book/actions/runs/46216468392/artifacts/15291679399 。内容为确认稿04的六主题日历配色/热力/祝日标识，保留原布局/字号/间距/42格和收支描边，语义色仅日历启用。24项生产/确认稿比对及构建/lint通过；iPhone真机待验证，无Worker/数据库修改。版本表与design-assets/calendar-page/final发布信息已同步，证据存releases/20261129-dev.1.json。下文未推送为历史准备记录，不要重复dispatch；无关个人/配置文件未提交。

**最新本地接入 · 2026-11-29 · 1.0.0-20261129-dev.1（待推送）**：用户在六主题04预览后说“推吧”，已按确认稿接入日历。原布局/字号/间距/42格/金额描边及数据/交互保持；六主题独立配色、热力感知色阶与祝日折角旗标，夏秋沿用裸图标光效。EntryCard语义色仅日历启用，其他页面原主/辅色保持。六主题320/390px生产与确认稿24项比对及构建/lint通过（6条既有提示）。资产final为当前源码/截图，原final存history/20261129-01/before-integration，04确认稿不覆盖。package/lock实际1.0.0-20261129-dev.1，fetch远端cec8c62未推进；尚未提交/推送/跑新IPA，无Worker或数据库更改。AGENTS规定首次报具体版本后还需一次明确推送确认，随后连续fetch/push/dispatch，不再拆问。

**最新日历预览 · 2026-11-29 · 未接入**：当前候选design-assets/calendar-page/history/20261128-04/index.html，六主题完整覆盖；保留原布局/字号/间距/42格及收入支出原有描边。用户不喜欢03字色和热力颜色，04分别重配PigBang灰玫瑰、怀旧茶褐、花火夜蓝、红叶杏棕、暖雪藕粉、银雪浅紫灰。热力单调log1p12%–77%仅改展示，金额不变；祝日折角+旗标名称行，花火/红叶复用裸图标光效。320/390px六主题原版与候选共24项实际React检查通过，几何/原描边核对一致，原模式交换及切月逻辑验证。正式源码/版本/Worker/账目未改，未提交、推送或跑新IPA；04尚待视觉确认，勿复用此前发布授权。01/02按用户要求删除；03为被否决历史，final只记录当前原App。

**最新交付 · 2026-11-28**：1.0.0-20261128-dev.2已按用户“推呀”指令推送至pigbang_20261031，源码e71ec493ce3fab0a2f93dd8e55862db74fb1c0f8。Worker已deploy --keep-vars成功，版本4e405101-deb9-4c52-973b-f29f51ad714c，无凭据POST401；未调用真实模型。IPA129成功（run46131746928），下载artifact15258112907：https://github.com/cidstevez01-hash/Claude_-Account_book/actions/runs/46131746928/artifacts/15258112907 。R-60回填已处理/1.0.0-20261128-dev.2，真机测试结果留空。实际代码含单价、可编辑完整备注、净额抵扣与小票积分叠加付款规则；124项Node及38项页面隔离测试通过。设计历史不覆盖，交付JSON单独存receipt-review/releases。下方“未发布”均为当时状态，不应重复部署/dispatch或要求重新配置密钥。

**最新本地工作 · 2026-11-28 · R-60（未发布）**：用户确认小票单价/数量/行金额保留、完整备注可编辑、金额/日期/积分可修改；本次小票获得积分加付款规则积分，使用积分按实际货币抵扣一次，已净额不再扣，广告/キャンペーン/余额排除。App与Worker实现已完成，124项Node与38项真实React页面隔离场景通过，构建/lint/Worker类型检查及dry-run通过；未调用真实模型/写真实账目。需求R-60已写入当前共享表“需求”A60:H60，处理中，版本与真机结果未回填。package/lock准备为1.0.0-20261128-dev.2，尚未提交、推送、部署或调度新IPA，须先报告版本后获明确推送授权；一次连续完成远端核对/推送/Worker同步与IPA，不重新询问已有密钥。按张净额/积分/自动备注标记保存在现有receipt_path文本JSON元数据，旧路径字符串仍兼容，旧版重存会丢元数据。图稿与实际源码在design-assets/receipt-review/history/20261128-02和final；01历史截图保留。具体规则见RECEIPT_OCR.md。下方dev.1/IPA128为此前日历/图标版，不含此项。

<!-- CALENDAR RELEASE -->

**最新发版结果 · 2026-11-28**：1.0.0-20261128-dev.1已推送，代码b77fdf1。测试IPA128构建成功（run46107956998），artifact15247559879，https://github.com/cidstevez01-hash/Claude_-Account_book/actions/runs/46107956998/artifacts/15247559879。源码为六主题16px纸币/硬币与自然日语名称、三页日历快捷入口。真机待验证；下文“未推送”为当时状态。
<!-- END CALENDAR RELEASE -->


**发版准备 · 2026-11-28**：当前package与锁文件改为1.0.0-20261128-dev.1，准备打包本轮日历入口/六主题16px图标与纸币光泽/日语名称。用户已要求推送IPA；按规则待报此版本后的一次明确推送确认。此前“未改版本”为当时状态；尚未推送或调度，后续同版本连续fetch/push/dispatch，不重复询问。


**最新本地接入 · 2026-11-28**：用户确认02后，已接入16px硬币、六主题成对纸币光泽/浅阴影及自然日语名称（PigBang、レトロ、夏の花火、秋のもみじ、雪あかり・金/銀）。原中心/现金尺寸/300ms与主题光效保持，CalendarPage源码不变。8项实际页面检查、构建/lint通过；实际截图/源码/资产见history/20261128-03，final同步当前实现，旧final归档至03/before-final-refresh。前文“未确认/18px实际”为历史记录。远端核对bf9f68d未推进，未改版本、提交/推送或启动IPA。


**最新大小预览 · 2026-11-28**：用户已确认先将硬币18px缩到16px，纸币/中心/动画不变。产出calendar-mode-button/history/20261128-02/index.html，18/16比较与六主题共8项检查通过。本稿未接入App；生产组件仍为06的18px实现，纸币光泽、其他硬币配色及日语名称仍待整体验收。


**纸币质感最新预览 · 2026-11-28**：用户已确认纸币保留原镂空，加与硬币搭配的高光/明暗/浅阴影，先看预览。产出calendar-mode-button/history/20261128-01/index.html，8项检查通过；六主题、平面/光泽比较及原交换俱全。生产组件/字典未改，本稿未获视觉接入确认；实际App仍为06实现。07四版硬币配色与六项日语名称仍待确认。


**最新预览 · 2026-11-28**：calendar-mode-button/history/20261127-07/index.html展示其余四版积分币配色和六项自然日语名称提案，冬雪PNG保留确认稿。8项检查通过，生产组件/字典未改，实际仍是06的18px实现。用户随后提出纸币也匹配硬币高光/阴影，需保留原镂空、坐标、大小及交换，只调整质感；该追加项尚未开始修改，需按改前确认规则确认后制作下一新稿。


> 这份文档记录 PigBang 重写版的背景、架构决策与历史进度。项目开发期间曾使用内部名称 Washi Ledger，历史路径和分支名暂时保留；当前产品名称统一为 PigBang。新会话接手这条线之前请先读完，不要凭记忆/凭猜测重新出发——尤其是"已完成页面"和"已确认的设计原则"两节，里面很多结论是跟用户来回试错、被纠正过才定下来的，不用再重新问一遍。

## 背景

现有旧App是单文件`index.html`(Capacitor包成iOS原生App，Sideloadly/AltStore侧载分发)，功能已经很多（记账、分类/细分二级选择、支付方式、标签、积分自动计算、多币种汇率换算、统计图表、云同步、双语zh/ja——闹钟功能已暂时封存，见`ALARM_FEATURE_ENABLED`）。

用户委托Stitch设计了一套新视觉方向"Washi Ledger & Liquid Glass"（日式和纸质感），要求整体翻新。最初尝试"渐进式改造现有单文件"效果一直不理想（用户反馈"看起来一模一样"），根本原因是渐进式改造会不断被现有共享CSS类/sheet容器结构束缚，做不出设计稿要求的"完全不同的布局"。

**最终决定：不新建仓库（新仓库在这个会话环境里有session授权范围的限制，没法可靠接入），改成在同一个仓库里另开`washi-ledger-rewrite`分支，子目录`washi-ledger/`起一个真正组件化的新项目，数据库继续用现有Supabase项目（不迁移数据）。**

## 技术方案（已落地，不是计划）

- **框架**：Vite + React + TypeScript（用户在多个选项里明确选定）
- **样式**：Tailwind CSS v4（CSS-first `@theme`配置），关键原因是Stitch导出的设计稿本身就是Tailwind写的，能把设计稿HTML结构近似直接转成JSX，不用像旧仓库那样手工翻译成自定义CSS
- **路由**：React Router，`BrowserRouter`+`Routes`，见`washi-ledger/src/App.tsx`
- **后端**：复用现有Supabase项目，同一个URL+anon key（`washi-ledger/.env`），不迁移/不改数据库schema
- **i18n**：`washi-ledger/src/lib/i18n.tsx`，React Context+zh/ja两个字典，跟旧App一样"用到哪个key才补哪个"，不是一次性搬空

## 目录结构

```
washi-ledger/
  src/
    App.tsx                 路由入口
    lib/                    supabase client、i18n、图标映射(iconMap.ts)、appIcons.ts(全局chrome图标注册表)
    data/                   catalog.ts(分类/支付方式/标签/记账CRUD)、summary.ts(统计聚合函数)、settings.ts、rate.ts
    hooks/                  useCatalog/useEntries/useSettings，每个都是"拉数据+loading+reload"的薄封装
    types/                  跟数据库表结构对齐的TS类型
    design-system/components/  跨页面复用的纯UI组件：AppLayout/BottomNav/NavDrawer/ConfirmDialog/DonutRing/TrendBarChart
    features/                按页面/业务域分文件夹：ledger(仪表盘)/history/stats/add-entry/rate/settings/account/auth/about/transactions
    assets/                  自托管Material Symbols字体、支付方式品牌logo(从旧App提取)
```

新分类/标签/支付方式加一个字段、图标要换一批，理论上只需要动`lib/iconMap.ts`或`lib/appIcons.ts`这一两个文件，不用满仓库找字符串——这是当初特意问过用户"图标以后会不会常变"之后设计的。

## 已完成页面（十个，全部路由落地，`App.tsx`里没有占位路由）

| 路由 | 页面 | 主要设计稿源 | 备注 |
|---|---|---|---|
| `/` | 仪表盘 | `_44` | 月度结余+分类环状图(点图例钻取明细)+最近记录列表 |
| `/history` | 明细 | `_13` | 搜索+全部/支出/收入筛选+月份范围+按日分组 |
| `/stats` | 统计 | `_38`/`_39`/`_41` | 收支/积分双栏；积分维度按**支付方式**(不是设计稿里虚构的"Shopping Rewards"分类)；两栏各带横向滚动趋势柱状图 |
| `/add` | 记一笔 | `_21` | 两级分类+支付方式+标签+积分自动计算，独立整屏(不套AppLayout的tab shell) |
| `/rate` | 汇率换算 | `_6`/`_35` | 多货币(11种)自由切换，默认JPY↔CNY |
| `/settings` | 设置 | `_18` | 语言(真实生效)/货币/主题，接`user_settings`云同步 |
| `/account` | 我的账户 | `_30`/`_31`/`_32` | 未登录态引导登录/注册，已登录显示真实数据(加入天数/记录数) |
| `/signin` | 登录 | `_1` | 独立整屏页面，不嵌在设置弹层里 |
| `/register` | 注册 | `_14` | 独立整屏页面，含邮箱验证码步骤 |
| `/about` | 关于 | `_19` | 去掉了版本号/条款/评分这几个没有真实内容支撑的项 |

设计稿源目录：`design-assets/prototypes/washi-ledger-stitch-source-v2/`（**这是第二版，比第一版`washi-ledger-stitch-source/`新且权威，之前有过读错版本的教训**），每屏一个`_N/`文件夹，`code.html`是权威Tailwind实现，`screen.png`是预览图——**优先读code.html**，部分`screen.png`本身就是坏文件(导出失败，内容是纯文本报错)，且个别screen图和code.html对不上。

## 已确认的设计原则（不用再问，直接照做）

1. **底部导航**：悬浮胶囊(floating capsule)，3个tab：仪表盘/明细/统计。汇率换算/设置/我的账户/关于放左侧抽屉导航(`NavDrawer`)，不占底部tab位。
2. **记一笔**：分类+细分+支付方式+标签+积分全部合并在同一个页面，不拆成多个独立设计页面——照旧App的信息架构，只是视觉换皮。
3. **设计稿跟真实数据模型冲突时，以真实逻辑为准，不照搬设计稿字面内容**——这是整个项目里被反复验证、每次踩到都要遵守的原则，具体案例：
   - 统计页积分维度：设计稿`_39`/`_42`画的是"Shopping Rewards/Travel Redemptions"这种虚构分类，数据库里根本没有这个维度；真实逻辑(旧App`renderPointsDonut`)是按**支付方式**分组，已经照真实逻辑做
   - 我的账户页：设计稿有"Pro"会员徽章、"Premium Subscription"、"Change Password"，数据模型/旧App都没有这些功能，一律不做，换成真实能算出来的数据(加入天数/记录数)
   - 关于页：设计稿的版本号/条款/隐私政策/应用商店评分，这个重写项目还没有对应真实内容，不展示假数据/死链接
4. **图标**：真正的Google Material Symbols字体（自托管`src/assets/fonts/material-symbols-outlined.woff2`），分类图标/颜色、支付方式图标全部复用旧App`index.html`里的真实数据（`lib/iconMap.ts`里有旧图标编号→Material Symbols名的映射表），支付方式品牌logo(Amazon/Rakuten/Merpay/Paidy/Suica)从旧App的`BRAND_LOGO_COLORS`/`BRAND_LOGO_RASTER`常量原样提取成独立文件，不是重新画的。
5. **数据校验优先用真实数据，不用编的假数据**——之前有一次用记忆里的假分类数据做演示截图被用户发现，之后建立的规矩：改动前先说清楚读了哪个文件；Supabase域名加入代理白名单后，所有涉及真实字段结构的假设都要拿真实查询结果核对（已经靠这个流程抓出过`subcategories`表没有`sort_order`列这种真实的字段假设错误）。
6. **新增任何icon/按钮前先读`washi-ledger/ICON_EFFECTS_SPEC.md`**——summer主题下所有icon都要带呼吸发光特效，分"有圈"(`RingIconEffect`)/"裸"(`BareIconEffect`)两种，选哪种由这个位置本来有没有常驻圆形背景容器决定，不是审美选择。2026-10-04这轮日历页現金/積分切换按钮一次性踩了缺特效(B-54)/光晕溢出视口(B-55)/光晕可见边界跟相邻按钮对不齐(B-56)三个坑，才把规范和checklist整理成独立文档，以后新增icon直接照着过一遍，不要重新摸索。
7. **所有用户可见文字都必须走i18n(zh/ja分开放在`lib/i18n/dict.ts`)，没有例外**——包括错误提示/toast这类容易图省事直接写死一种语言的文字。2026-09-13踩过一次真实bug：R-32レシート扫描功能里`lib/receiptEdgeDetect.ts`/`receiptEdgeDetectWorker.ts`几个`throw new Error('...')`直接写了中文字符串，被用户发现"App语言设成日语，扫描超时报错还是显示中文"。这条规则对**非React组件的普通模块也适用**——`useI18n()`的Context只有组件树里能用，普通模块(比如`lib/`下这类工具函数)要用`lib/i18nSync.ts`里的`tSync(key)`同步查字典(读`localStorage`缓存的当前语言，不经过React)。**Worker线程是唯一的例外**：Web Storage API(`localStorage`)只挂在`Window`接口上，Worker全局作用域访问不到`tSync`，Worker内只能抛语言无关的错误码(比如`ERR_OFFSCREEN_CANVAS_CONTEXT`这种全大写英文标识符)，把翻译成zh/ja文字的活交给收到消息的主线程模块做。

## 已知的简化/缺口（不是漏做，是明确的取舍，commit message里都有说明）

- **趋势图纵轴刻度**按可见范围最大值固定算一次，不像旧App那样跟随横向滚动视口实时重算(那套逻辑接近200行，涉及scroll事件监听+DOM属性动态改写)
- **汇率换算**只接了frankfurter.dev一个数据源，旧App真实逻辑是4源兜底取最新日期，多源容错没做
- **累计残高自定义区间选择器**（旧App页面级的跨月份区间选择）简化成了各图表各自的单月/单年导航
- **自定义细分/标签**支持内联新增改名删除了，但没有拖拽排序等更高级的管理功能
- **原生iOS打包**(`.github/workflows/washi-ledger-ios-test-build.yml`)配置已经搭好(`washi-ledger/capacitor.config.json`，独立于旧App的appId)，但还没有真实的washi-ledger App图标(design-assets里只有`icon_specification_document.md`规格文档，没有生成的图标文件)，目前用Capacitor默认占位图标
- Playwright端到端可视化验证在这个开发沙箱里一直受阻——Chromium连不上代理(curl能连，浏览器连不上，是这个特定沙箱环境的兼容性问题，不是代码/数据问题)，功能正确性靠"真实数据curl核对+typecheck+build"把关，没有截图逐屏验证过

## 版本号/分支/CI

### 日历快捷入口与切换按钮 · 2026-11-26 本地未发布

**最终选稿与当前本地实现 · 2026-11-27**：用户已确认05的23号主题配色/柔和光泽，并要求缩小一点；现已接入18px（原20px），每种模式中心不动。冬雪warm/silver PNG取05已确认原字节，其他四主题保留原23号配色。CashPointToggle现金字形、40px圆钮、原轨迹/层级/透明度/灰度/300ms和光效保持。六主题实际组件与独立大小预览共7项检查、构建/lint通过（6条既有提示），06/index.html可看20/18对照及动态。final当前即此实现，旧final在06/before-final-refresh。未改版本、未推送或跑新IPA；当前云端同步基线bf9f68d。下方“当前状态/候选”为历史阶段描述，不可反向覆盖18px与已确认配色。

**2026-11-27当前状态（取代下方早期候选）**：云端3提交已同步到bf9f68d，DEVLOG/HANDOFF冲突合并完成，双方记录及原本地7改动/172设计文件完整保留。用户否定四叶草镂空轮廓后指定“直接用23吧”，本地CashPointToggle已接入point-gift-23.png原素材，积分20px，中心轨迹/现金字形/背景/300ms动画及现有光效保持。六主题实际组件页面检查、构建/lint通过（6条既有提示），小票AI定向16测试通过。随后用户确认试做配色/光泽：当前独立预览为history/20261127-05/index.html，使用原PNG的SVG颜色与亮暗映射，礼物/币沿/比例不重画；alpha逐点差异0，三项预览检查通过。App仍为23号原图配色，05试稿尚未接入。final只记录实际本地组件和截图；前一份final归档到05/before-final-refresh。未改发版号、未推送或启动新IPA。同步备份在tmp/cloud-sync-20261127-before-bf9f68d，恢复stash保留。

**2026-11-27最新候选**：用户选择联网原素材37号四叶草金币并明确确认配合现用现金图标改造，先看稿。当前预览为design-assets/calendar-mode-button/history/20261127-01/index.html，原37素材/生成原图/透明256px暖金与银灰PNG/提示词均同目录保存。现金仍为App实际CASH_PATH，不是04草稿；两主题只替换积分图片，原现金SVG、按钮底色、两套坐标/大小/层级/透明度/灰度及300ms动画保持。三项隔离检查通过，源文件SHA256未变，尚未视觉确认或接入App。以下03描述为早期记录，不能当作当前选稿。

用户确认首页、出入金、统计页的展开快捷菜单增加现有日历入口，三个调用方已增加calendar动作，复用现有路由/图标/中日词条，12项页面场景及构建/lint通过，未推送。右上角现金/积分按钮只改外观，用户明确“逻辑不改”包含两个图标同时保留、斜向前后换位、左下置前高亮、右上变淡，以及原300ms过渡；不是仅保留页面模式切换。01/02单图标/拨片方案已被否定。当前design-assets/calendar-mode-button/history/20261126-03/index.html为P币/星章币两种动态预览，实际坐标、大小、层级、透明度、灰度和中间帧已核对。CashPointToggle和CalendarPage源码未改；最终新式样尚待用户选择，不能把旧方案接入或直接推版本。日历模式和业务数据计算保持原样。

### 2026-11-27 AI识别修复 · 已推送，待部署

基于cd0612e准备1.0.0-20261127-dev.1。用户要求首次扫描自动使用OpenAI、按整票语义而非固定字符解析；支付额差异不再拒绝明确总额，预收/找零/积分/折扣分开；AI空字段保留已确认金额/日期。金额、日期、备注按新规则分别回填。补原始/最终金额和处理原因数值日志。106项Node测试、11项AI与8项原有页面场景最终通过；首次冷加载超时的场景复查通过。构建/lint、Worker类型检查与dry-run通过。必须同时更新Worker和App；950cf34已推送，云端has_push_permission=true并实际push成功。IPA127构建成功（run46005579448，artifact15200868373），构建来源02b82f7。新Worker未部署，真实模型与iOS真机效果未验证。详见worker/OPENAI_RECEIPTS_SETUP.md。


### OpenAI 可选识别 · 2026-11-26 已部署并交付IPA126

用户已确认实现及推送。`1.0.0-20261126-dev.1`已从本机推送到pigbang_20261031，功能提交d2fe249。默认本地OCR不变，预览按钮手动请求现有Worker的`/receipts/recognize`，带费用/图片发送说明；后端Key、模型及授权User UUID必须配置。独立副本不改PDF保存画质。101项Node测试、9项新增及8项原有页面隔离测试及前后端构建检查已在本机复核通过；没有真实API、Key或生产部署，当前不宣称真实识别已改善。Cloudflare已有登录，Worker密钥列表为空；本机tmp/configure-openai-receipts.ps1等待用户安全输入Key，先核对模型访问，再设置三个Secret、保留现有vars部署、最后启动IPA。不能让用户把Key发到聊天。原免费路径FamilyMart258误拒绝未修改。完整恢复文件与校验记录在tmp/cloud-handoff-20261126/，用户原本未提交的.gitignore和SMARTSHEET-STATUS-FLOW.md未纳入提交。上版dev.2的IPA125已成功，run45640015052/artifact15034384176。

最新交付状态取代上段待配置阶段：用户已在本机Git Bash逐条配置OPENAI_API_KEY、OPENAI_RECEIPT_MODEL、OPENAI_RECEIPT_USER_IDS，并执行wrangler deploy --keep-vars成功。三个Secret名称已核对，密钥值没有进入聊天或代码。接口https://washi-ledger-api.pigbang.workers.dev/receipts/recognize无凭据访问返回401。测试IPA126成功，源码3a32cd2cf6b7f97e6e0ed583ed6727375045d44f，run45821535703，下载artifact15116799261。尚未使用真实小票调用模型，R-59仍处理中；待用户安装后点击AI重新识别验证效果与费用。用户要求终端指导使用Git Bash，一次只发一条命令，等回报再继续；不要再让用户执行整套配置脚本。


### 冬雪主题 · 2026-11-25 最新确认

- **用户明确：本项目不要再用“其他任务占用”解释零步骤、无runner的排队。** 持续不启动按异常主动恢复，先取消无runner排队并重跑；运行中保留，连续重跑仍不分配机器时改为同提交全新dispatch。只有实际证据才能说明原因；全局状态页正常也不能证明单个调度请求没有问题。
- **最新发包结果**：1.0.0-20261125-dev.1已推送，提交2373acda3cc80e0d6349393bfff5c285f6458c53；IPA构建122第2次尝试成功（run45611895849，artifact15020588245），B-94验证中。异常Queued且零步骤、无runner时先复用同提交重跑，运行中不取消；11/9构建115第3次重跑成功是已验证先例，不要再未经核对就推测任务占用或先改机器池。本次没有修改打包配置，具体平台分配原因未知。
- **R-58本地完成、未发版**：用户已确认选月填整月起止日期，再点确定生效。RangeCalendarPicker选月份时更新整月草稿；浏览年份、滑动月份不改变区间，R-56日期点击规则不变。5项新页面回归及原R-56四项通过，构建/lint通过（6条既有提示）。版本尚未调整，未提交/推送；共享表当前处理中，发版后再填完成版本。
- **R-59最新决定：放弃Azure，确认ML Kit本地日文识别**。默认走ML Kit，无法确认或出错才对同图回退Vision，各引擎单独解析。扫描界面保留，等待由5秒改为30秒并增加重扫/关闭取消与旧结果隔离。三种记账入口、手填优先、编辑原额、PDF失败重试均已回归。GoogleMLKit日文8.0.0要求iOS15.5/Xcode16，通过同步前钩子在首次Pods前调整目标；原生框架仍是Capacitor7。
- **1.0.0-20261125-dev.2已获用户确认推送**：包含R-58与R-59，初次提交dbbad9f已推送并启动构建123。Pods和Swift源码编译通过，但原生链接缺少MLKTextRecognizer等SDK类；用户要求先重跑，已启动同提交第2次尝试，运行中保留。当前给插件补static_framework，沿用本次已确认版本继续修复和构建，不重复征求推送许可。本地83项Node测试、8项扫票页面回归、构建/lint通过；补丁重应用与真实Capacitor模板配置通过。真机识别效果未验证，不能把模拟OCR响应当作准确率证据。Azure未创建资源或接入App。说明见washi-ledger/RECEIPT_OCR.md，追踪表在发包后回填。

- 1.0.0-20261124-dev.1已推送，提交ca41759460aca25ce22b6f99b290697f5e26d9d9，IPA构建121成功（run45411137994，artifact14926254907）。B-93及补录的飘雪B-95均已回填验证中，真机结果未填passed。
- 用户新增并确认优先修B-94：支付方式补已确认的墨染，标签只加纹理、原底色和字色保留。已完成两套主题新建/编辑/复制及共用固定收支表单的修复，8项隔离浏览器功能场景通过；多层背景改用兼容的两值位置写法后，最终CSS的2项整框纹理复核通过，历史37和final已同步。构建及lint通过（6条既有提示），原雪花和墨染素材哈希不变。版本1.0.0-20261125-dev.1已向用户报告，用户明确确认“先推把，推完把两个需求看下”；连续fetch、push和启动IPA，不重复确认。共享表格按用户要求放在发版之后回填，随后查看R-58/R-59。
- R-58和R-59仍待后续处理。R-59用户明确倾向替换识别控件，取不到金额次数增多，要求调研替代方案；目前只读过现有扫描/OCR/金额提取链路和官方候选资料，尚未更换控件或上传小票到第三方。B-94优先，勿误把R-58/R-59记为完成。

- 用户已授权修复并交付飘雪卡顿，取代此前“先排查、暂不改代码”。1.0.0-20261124-dev.1准备包含：冬雪主题根节点不参与View Transition整页快照，只捕获RouteFade的页面内容；常驻背景和雪花继续原进度。禁止通过重新挂载/清空飘雪掩盖切页停顿。
- 生命周期统一加入Capacitor原生前台事件和状态核对；页面可见、focus、pageshow可恢复漏掉通知的暂停，后台与减少动态仍暂停。ResizeObserver观察固定背景而不是可能display:none的下落层，避免减少动态开关导致尺寸归零并重建雪花。回归入口为tests/winterNavigation.browser.cjs（保留真实过渡）及winterRuntime.browser.cjs。
- 浅冰蓝背景试稿仍未接入。B-93修复已完成，最终8项主题/语言/入口回归、R-56四项回归及构建/lint通过。用户指示将B-93与飘雪修复合为1.0.0-20261124-dev.1推送并跑IPA，再补表格，最后处理R-58；设计与本版推送已明确授权，连续完成，不重复问许可。后续确认用普通聊天，不使用问答弹窗。
- 分类最终采用用户确认的历史36：将34原墨染放大，保留真实颜料纹理和既定配色，已接入分类/细分，final同步。33白底、35整框渐变填色均被拒绝，不能恢复。源图1024×1536不改，墨染显示340×510，手机3倍屏约1:1；两版实际墨染下文字像素检查通过。功能文字、选中标记与装饰色独立管理于winter-controls.css，类别图标原色保持。

- **最新配色试稿仍仅预览**：用户认为银灰墨团偏黑，已确认先看浅冰蓝方案再决定是否接入。历史31（`20261123-31-light-blue-ink-preview`）保留首页/统计页当前与浅蓝对照、原图层和换色结果；仅墨团/散点换色，原 Alpha、范围、纹理、雪花和避让均不变。App 与 `final/` 仍用既有银灰晕染，暖金不动；未经后续确认不要接入此试稿。

- 用户要求直接将随机避让与主题名称、R-56修复一起交付IPA，已取代此前仅预览的阶段。当前代码接入60px、最多3颗、不同速度、顶部外侧生成、动态随机空位与完全出屏后释放占用路径；采用原生动画，JS只处理生成/释放/暂停。实际页面与运行源码归档历史30，final已同步；历史27–29仅作设计过程追溯。
- 设置页与主题选择页共用 `THEME_NAME_KEYS`，新增主题必须补齐此映射。R-56最新规则：完整区间内点选保留结束日期、只改开始日期；区间外仍扩展对应端点。

- 缩略图已按用户确认去掉中间卡片和底部胶囊两个空框，两版只展示原雪花与晕染；历史26存实际页面，final同步。历史27–29分别保留80px、14颗60px和三颗不同速度的中间预览；它们的“仅预览”状态已由上述历史30实际接入取代。

- 用户已确认**暖金与银灰两版全部接入**，此前“冷色仅保留预览”已被取代。主题键为 `winter` / `winter-silver`，通过同一 `isWinterTheme` 判断共享持久背景和生命周期；两套配色与导航图标分别注册，不更改其它主题。
- 暖金雪花必须逐字节使用 `approved-snowflake.json` 中锁定的 PNG（SHA256 `d44afcfff7dd032ded8822841d2c5816e91757be1974ba222b6a7cd3da3420b1`）。银灰保留原冷色 PNG（SHA256 `8a5263338bc586cd18227b843459c89d6d4d9cd7be444eced455eef6b3cbbb67`）。不可再加 CSS 换色滤镜、再生成或替换素材。
- 晕染及散点必须绕开固定雪花完整外轮廓与周边留白；遮罩只施于墨染层，不能只用雪花盖住墨团。两版共用独立 `snowflake-clearance.svg`；墨染 `center/100% auto` 保留源图比例，不能拉伸到 `100% 100%`。
- 设计历史完整保留于 `design-assets/themes/pigbang-winter-snow/history/`。22/23 是最终确认的两版设计；25 是 App 实际接入页面及图层，`final/` 与实际使用内容同步。页面为隔离空账本截图，展示状态栏和安全区经过模拟，不是真机截图。
- 发布状态以本节最上方最新记录和 `washi-ledger/package.json` 实际值为准；下次推送前按日本日期和版本规则重新核对，不能照抄较早的“待推送”历史描述。

- 版本号：main 的 PigBang 基础版本为`1.0.0`；测试版本写入`washi-ledger/package.json`，规则为`{origin/main版本}-{YYYYMMDD}-dev.{N}`。同一天每次推送 N 加 1，新一天从 1 开始；日期按日本时间。已推送记录见`VERSIONS.md`「PigBang 重写版」一节，本地工作版本以package.json实际值为准。「红叶 · 丹枫金秋」独立主题及落叶飘摆、翻面、卡片覆盖和后台暂停继续保留，原Image2素材及设计历史在`design-assets/themes/pigbang-autumn-maple/`，运行图层来源见`final/manifest.json`。
- 分支：main 保存基线，当前测试分支为`pigbang_20261031`；历史`washi-ledger-rewrite`分支名只作追溯。
- CI：`.github/workflows/washi-ledger-ci.yml`(push/PR改到`washi-ledger/**`时自动typecheck+build)、`.github/workflows/washi-ledger-ios-test-build.yml`(workflow_dispatch，出未签名 IPA；用户明确要求时可由 Codex 触发)。完整测试版本用于 App 显示和 IPA 文件名，原生短版本取数字基础版本，构建号取 Actions 运行号。
- 每次改动的详细记录见`DEVLOG.md`里`washi-ledger-rewrite`分支那几行（跟`accountbook-YYYYMMDD`那条主线分开记录，见`DEVLOG.md`顶部的说明）

## 关于旧仓库/旧分支

旧App`index.html`及其`accountbook-YYYYMMDD`开发分支线不受这次重写影响，继续独立维护。`accountbook-20260817`分支上有第一轮"渐进式改造旧单文件"的尝试代码(已放弃，仅供历史参考)。
