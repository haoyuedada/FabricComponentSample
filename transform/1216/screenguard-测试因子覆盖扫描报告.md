# react-native-screenguard 测试因子覆盖扫描报告

> 报告日期：2026-12-15
> 库名称：@react-native-ohos/react-native-screenguard（版本：2.0.2-beta.1）
> Demo 路径：https://gitcode.com/CPF-RN/rntpc_react-native-screenguard/tree/master/example
> 文档链接：https://gitcode.com/CPF-RN/rntpc_react-native-screenguard/blob/master/README.md
> 扫描方法：逐测试因子交叉比对库源码 `src/`、README `## 接口说明`（含 OpenHarmony 平台支持属性）、demo 源码三方。

---

## 一、总体结论

| 维度 | 结论 |
| --- | --- |
| 测试因子覆盖数 | 12 / 41（部分及以上覆盖） |
| 已覆盖 ✅ | 0 个 |
| 部分覆盖 ⚠️ | 12 个 |
| 未覆盖 ❌ | 14 个 |
| 不适用 ➖ | 15 个 |
| 枚举取值展开覆盖 | 见第四章 |
| 组合覆盖 | 见第五章 |
| 边界值覆盖 | 见第六章 |

**覆盖明细——逐因子列出具体名称（禁止仅用 F1/F2 代号，必须写因子全称）**：

| 覆盖度 | 因子列表（编号 · 因子名称） |
|--------|---------------------------|
| ✅ 已覆盖 | （无因子达到完全覆盖标准） |
| ⚠️ 部分覆盖 | 5 · 页面生命周期阶段；8 · 反复拉起/关闭弹窗；10 · 多线程架构下，反复创建销毁动画；20 · 保存文件；22 · 文件格式；24 · 资源文件读取路径；25 · 媒体资源-图片；29 · 媒体资源-动画&动图；32 · 接口入参取值；33 · 接口返回值；35 · 字符大小写；36 · 组件边界尺寸 |
| ❌ 未覆盖 | 1 · 连续点击；3 · 滑动返回手势不抬起手指；6 · 页面启动模式；7 · 小窗模式页面隐藏恢复；9 · 多实例切换时触发非测量属性变化；14 · 编译模式；15 · 编译参数；16 · 屏幕解锁状态；17 · 屏幕展开状态；18 · 深色模式状态；23 · 超长路径文件；34 · 特殊字符；37 · 大数据量流式请求消息收发；41 · 消息队列 |
| ➖ 不适用 | 2 · 多指操作（理由：该库为防截屏/录屏库，无多指手势交互能力）；4 · 拖动视频进度条（理由：非播放器库）；11 · 多个动画同时播放（理由：遮盖层为静态颜色/模糊/图片，无动画播放）；12 · 多水印重叠（理由：每次仅注册单一遮盖，不支持多遮盖叠加）；13 · 音视频播放中断继续播放（理由：非播放器库）；19 · 视频通话（理由：非音视频通话库）；21 · 拷贝文件（理由：该库无文件拷贝/粘贴功能）；26 · 媒体资源-视频（理由：非视频处理库）；27 · 视频编解码方式（理由：非视频编解码库）；28 · 媒体资源-音频（理由：非音频处理库）；30 · 媒体资源-json动画的参数不赋值（理由：该库不处理 JSON/Lottie 动画）；31 · 动画资源文件遮罩链首图层td标记状态（理由：该库不处理 Lottie/遮罩动画）；38 · Scheme跳转协议（理由：该库不涉及 Scheme 跳转）；39 · SSL自定义证书/双向认证（理由：网络图片加载由系统 Image 组件处理，库本身不涉及 SSL 配置）；40 · Http/Https报文（理由：该库不直接处理 HTTP 报文） |

> 硬性要求：① 每个因子写出因子全称；② 四档因子合计 = 41（0 + 12 + 14 + 15 = 41 ✓）；③ 不适用者括注一句理由。

---

## 二、测试因子逐项扫描表

> 鸿蒙支持过滤：`registerScreenguardPartially` 文档标注 HarmonyOS Support = no，已直接排除，不出现在本报告任何章节中。

| # | 因子名称 | 适用性 | 覆盖度 | 证据/缺失说明 |
|---|---------|--------|--------|-------------|
| 1 | 连续点击 | 涉及 | ❌ | demo 中按钮均为 onPress 单次点击（index.tsx:96-127, compareDemo.tsx:113-257），无连续/快速多次点击同一元素的用例，未验证防抖/状态竞争 |
| 2 | 多指操作 | 不适用 | ➖ | 该库为防截屏/录屏库，无多指手势交互能力，不涉及捏合缩放/多指滑动等操作 |
| 3 | 滑动返回手势不抬起手指 | 涉及 | ❌ | demo 无半截手势/手势取消场景验证，未验证手势取消时遮盖层/隐私窗口资源正确释放（如 setWindowPrivacyMode 状态恢复） |
| 4 | 拖动视频进度条 | 不适用 | ➖ | 非播放器库，不涉及视频进度条拖动 |
| 5 | 页面生命周期阶段 | 涉及 | ⚠️ | demo 有 mount 时 initSettings（index.tsx:46-58）和 hook useEffect cleanup（useSGScreenShot.ts:45-48, useSGScreenRecord.ts:44-47），TurboModule 有 `__onDestroy__`（ScreenGuardTurboModule.ets:87-89）。但无显式 unmount 前后台切换/页面跳转返回生命周期测试用例 |
| 6 | 页面启动模式 | 涉及 | ❌ | 无单实例/多实例/指定实例启动模式的测试用例 |
| 7 | 小窗模式页面隐藏恢复 | 涉及 | ❌ | 无小窗/分屏隐藏后恢复的测试用例。README 提及多任务卡片防护与"后台卡片呈现差异"（README:316），但 demo 未覆盖小窗模式场景 |
| 8 | 反复拉起/关闭弹窗 | 涉及 | ⚠️ | demo 有多次 register→unregister 循环（compareDemo T03→T04, T06→T07, T09→T10, T11→T12, T13→T14），但为顺序单次操作，非快速反复拉起关闭，未验证动画时序同步与多次状态更新竞争 |
| 9 | 多实例切换时触发非测量属性变化 | 涉及 | ❌ | 无多实例切换+非测量属性（遮盖颜色/图片样式）变化测试用例 |
| 10 | 多线程架构下，反复创建销毁动画 | 涉及 | ⚠️ | demo 有多次 register/unregister 操作（compareDemo T03-T14），涉及遮盖层创建/销毁，但未验证反复快速创建销毁是否无崩溃/内存泄漏，无 DevTools Profiler 验证 |
| 11 | 多个动画同时播放 | 不适用 | ➖ | 遮盖层为静态颜色/模糊/图片，无动画播放能力 |
| 12 | 多水印重叠 | 不适用 | ➖ | 每次仅注册单一遮盖（register/registerWithBlurView/registerWithImage），不支持多遮盖叠加 |
| 13 | 音视频播放中断继续播放 | 不适用 | ➖ | 非播放器库，不涉及音视频播放中断恢复 |
| 14 | 编译模式 | 涉及 | ❌ | demo/构建脚本未区分 debug 与 release 编译模式的验证。tsconfig.build.json 和 babel.config.js 存在但无双模式构建测试 |
| 15 | 编译参数 | 涉及 | ❌ | README CMakeLists 配置含 `-fPIE -pie`/`-fstack-protector-strong`（README:120），但无 --OhosTest/--OhosSdk/-fPIC 等编译参数验证 |
| 16 | 屏幕解锁状态 | 涉及 | ❌ | 无锁屏/解锁状态切换测试用例。库涉及 setWindowPrivacyMode 和 timeAfterResume 回前台遮盖闪现，锁屏解锁可能影响状态 |
| 17 | 屏幕展开状态 | 涉及 | ❌ | 无折叠屏展开/折叠/悬停状态测试用例。图片遮盖使用 width/height/alignment/位置参数，折叠屏可能导致遮盖定位偏移 |
| 18 | 深色模式状态 | 涉及 | ❌ | 无深色/浅色模式切换测试用例。库使用 backgroundColor 遮盖，深色模式下视觉表现可能不同 |
| 19 | 视频通话 | 不适用 | ➖ | 非音视频通话库，不涉及弱网环境音画同步 |
| 20 | 保存文件 | 涉及 | ⚠️ | demo 在 compareDemo T05（line 139）和 T08（line 162）设置 getScreenshotPath: true，README 提及截图文件存于应用沙箱 cache 目录（README:319）。但 demo 未验证截图文件是否成功保存、路径是否沙箱化、未与 iOS 行为对比 |
| 21 | 拷贝文件 | 不适用 | ➖ | 该库无文件拷贝/粘贴功能，不涉及路径×文件名交叉组合 |
| 22 | 文件格式 | 涉及 | ⚠️ | demo 覆盖 svg（index.tsx:118 网络）、gif（compareDemo:186 网络）、jpg（compareDemo:208 本地）三种图片格式。IMAGE_REGEX 支持 jpg/jpeg/png/gif/bmp/webp/svg/tiff/heic（constant.ts:8）。缺失大量格式，详见第四章 |
| 23 | 超长路径文件 | 涉及 | ❌ | 无超长路径文件（>255字节）测试用例。registerWithImage 接受网络 URI，超长 URI 可能导致原生处理异常 |
| 24 | 资源文件读取路径 | 涉及 | ⚠️ | demo 覆盖网络 URI（index.tsx:118, compareDemo:186）和本地 require 资源（compareDemo:27-29 localImgUri）。未覆盖 rawfile 路径和沙箱路径，未验证路径×文件格式组合 |
| 25 | 媒体资源-图片 | 涉及 | ⚠️ | demo 覆盖 jpg/svg/gif(动画)/本地文件路径/网络 URL。缺失 png/bmp/webp/tiff/heic/apng/base64 data URI/blob URL 等多种格式。详见第四章 |
| 26 | 媒体资源-视频 | 不适用 | ➖ | 非视频播放/处理库，不涉及视频容器/编码/流媒体/字幕/清晰度/失效视频 |
| 27 | 视频编解码方式 | 不适用 | ➖ | 非视频编解码库 |
| 28 | 媒体资源-音频 | 不适用 | ➖ | 非音频处理库 |
| 29 | 媒体资源-动画&动图 | 涉及 | ⚠️ | demo 覆盖 GIF 动图（compareDemo:186 网络 GIF）和 SVG 矢量图（index.tsx:118）。该库非动画库，JSON 动画(Lottie/PAG/Rive)、序列帧、代码型动画等均不适用。详见第四章 |
| 30 | 媒体资源-json动画的参数不赋值 | 不适用 | ➖ | 该库不处理 JSON/Lottie 动画，不涉及 json 动画参数缺省/不赋值场景 |
| 31 | 动画资源文件遮罩链首图层td标记状态 | 不适用 | ➖ | 该库不处理 Lottie/遮罩动画，不涉及遮罩链 td 标记 |
| 32 | 接口入参取值 | 涉及 | ⚠️ | demo 覆盖部分入参取值含少量边界值（radius:0 T17, alignment:9 T17, empty uri T17）和非法值，但大量等价类/边界值/枚举值未覆盖（limitCaptureEvtCount 完全未测，Alignment 仅 topCenter，radius 边界值不全，backgroundColor 格式不全等）。详见第六章 |
| 33 | 接口返回值 | 涉及 | ⚠️ | demo 通过 run 函数捕获 Promise resolve/reject（compareDemo:49-57）并显示，hooks 回调有覆盖（compareDemo:35-40）。getScreenGuardLogs 返回数组被读取并显示（index.tsx:70-83, compareDemo:254）。但未对返回值做显式断言验证（如 LogEntry 字段完整性、method 字段） |
| 34 | 特殊字符 | 涉及 | ❌ | 未覆盖控制字符/Unicode/emoji/零宽字符/SQL注入字符/转义字符等特殊字符在 URI 或颜色字符串中的场景 |
| 35 | 字符大小写 | 涉及 | ⚠️ | 颜色正则 REGEX `/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/` 支持大小写不敏感（constant.ts:7），resolveColorString 统一转小写（helper.ts:32）。但 demo 仅使用大写 hex 颜色（#FF0000, #DB4437），未测试小写/混合大小写。该库不涉及 SQL 查询 |
| 36 | 组件边界尺寸 | 涉及 | ⚠️ | demo 测试了多种 width/height 值（100/150/200/400），源码校验 width/height < 1 或 NaN 时报错（index.tsx:43-48）。但未覆盖 0 值、负值、超出屏幕尺寸的边界情况 |
| 37 | 大数据量流式请求消息收发 | 涉及 | ❌ | 未测试 getScreenGuardLogs 返回大量日志（如 1000 条持久化上限）时的数据完整性和性能，未测试 16KB+ 大数据量场景 |
| 38 | Scheme跳转协议 | 不适用 | ➖ | 该库不涉及 Scheme 跳转协议跳转到其他应用页面 |
| 39 | SSL自定义证书/双向认证 | 不适用 | ➖ | 网络图片加载由系统 Image 组件处理，库本身不涉及 SSL 配置 |
| 40 | Http/Https报文 | 不适用 | ➖ | 该库不直接处理 HTTP 报文，网络图片加载由系统 Image 组件处理 |
| 41 | 消息队列 | 涉及 | ❌ | 无高频事件压测用例（如每秒触发 120 次截屏事件），未验证事件监听在高频调用下的数据有序性和完整性 |

---

## 三、源码-文档-Demo 三方交叉比对（文档携带鸿蒙支持属性）

> 以库源码 `src/NativeScreenGuard.ts` 的 Spec 接口及 `src/index.ts`、`src/data.ts`、`src/constant.ts` 为已实现 API 的 ground truth，与文档（README `## 接口说明`，携带鸿蒙支持属性）、demo 三方交叉比对。
> 鸿蒙支持 = 否的接口（`registerScreenguardPartially`）已直接排除，不出现在本报告任何章节中。

### 3.1 已实现但文档未体现且 demo 未覆盖（🔴 重点缺失 / 鸿蒙支持者）

| 组件/模块 | 属性名 | 类型 | 源码位置 | 文档 | Demo | 鸿蒙支持 | 说明 |
|-----------|--------|------|---------|------|------|---------|------|
| ScreenGuardImageDataObject | `defaultSource` | number? | data.ts:23, index.ts:97-113 | ❌未提及 | ❌未使用 | 是(隐含) | 图片加载失败时的兜底图源，已实现且鸿蒙可用，但文档与 demo 均无 |
| ScreenGuardLogEntry | `method` | string | data.ts:284, NativeScreenGuard.ts:51 | ❌未提及 | ❌未验证 | 是 | 日志返回值的 method 字段（blur/image/color），demo 读取了 action/timestamp/isActivated 但未验证 method |
| ScreenGuardConstants | `BLACK_COLOR` | string | constant.ts:6 | ❌未列出 | ❌未引用 | 是(隐含) | 默认黑色 '#000000'，README 常量表未列出，demo 未显式引用 |
| ScreenGuardConstants | `REGEX` | RegExp | constant.ts:7 | ❌未列出 | ❌未引用 | 是(内部) | 颜色校验正则，内部使用 |
| ScreenGuardConstants | `IMAGE_REGEX` | RegExp | constant.ts:8 | ❌未列出 | ❌未引用 | 是(内部) | 图片 URI 校验正则，内部使用 |
| ScreenGuardConstants | `ScreenGuardDefaultSettings` | object | constant.ts:24-34 | ❌未列出 | ⚠️间接使用 | 是(隐含) | 默认配置对象，T02 initSettings() 无参时间接使用 |

### 3.2 已实现、文档有但 demo 未覆盖（⚠️ 缺测试 / 鸿蒙支持者）

| 组件/模块 | 属性名 | 类型 | 源码位置 | 文档 | Demo | 鸿蒙支持 | 说明 |
|-----------|--------|------|---------|------|------|---------|------|
| ScreenGuardSettingsData | `limitCaptureEvtCount` | number? | data.ts:260, index.ts:132 | ✅已提及(yes) | ❌未使用 | 是 | 截屏事件限频参数，文档有且鸿蒙支持，但 demo 完全未传入测试 |
| ScreenGuardImageDataObject | `right` | number? | data.ts:104, index.ts:301 | ✅已提及 | ❌未使用 | 是 | 图片遮盖右侧定位，文档提及"top/left/bottom/right 四边距定位"，demo 仅测试 top/left/bottom |
| ScreenGuardConstants | `RADIUS_DEFAULT` | number(15) | constant.ts:9 | ✅已提及 | ❌未引用 | 是 | 模糊默认半径 15，demo 均显式传入 radius（25/34/0），未测试默认值 |
| ScreenGuardConstants | `TIME_DELAYED` | number(1000) | constant.ts:10 | ✅已提及 | ❌未引用 | 是 | 默认延迟时间 1000，demo 均显式传入 timeAfterResume |
| ScreenGuardConstants.Alignment | `topLeft`(0)/`topRight`(2)/`centerLeft`(3)/`center`(4)/`centerRight`(5)/`bottomLeft`(6)/`bottomCenter`(7)/`bottomRight`(8) | enum | constant.ts:12-22 | ✅已提及 | ❌未使用 | 是 | Alignment 枚举 9 个值中仅 topCenter(1) 被 demo 测试，其余 8 个均未覆盖 |

### 3.3 已实现、demo 有但文档未体现（ℹ️ 文档需补充）

| 组件/模块 | 属性名 | 类型 | 源码位置 | 文档 | Demo | 鸿蒙支持 | 说明 |
|-----------|--------|------|---------|------|------|---------|------|
| ScreenGuardImageDataObject | `width` | number | data.ts:32, index.ts:301 | ❌未详细列出 | ✅已使用(100/200) | 是 | 图片宽度，README registerWithImage 描述未列出 width 参数 |
| ScreenGuardImageDataObject | `height` | number | data.ts:41, index.ts:301 | ❌未详细列出 | ✅已使用(100/150/400) | 是 | 图片高度，README registerWithImage 描述未列出 height 参数 |
| ScreenGuardImageDataObject | `backgroundColor` | string | data.ts:111, index.ts:302 | ❌未详细列出 | ✅已使用('#DB4437') | 是 | 图片遮盖背景色，README registerWithImage 描述未列出 |
| ScreenGuardLogEntry | `timestamp` | number | data.ts:273 | ❌未列出字段 | ✅已读取 | 是 | 日志时间戳，demo 读取并显示 |
| ScreenGuardLogEntry | `action` | string | data.ts:277 | ❌未列出字段 | ✅已读取 | 是 | 日志动作，demo 读取并显示 |
| ScreenGuardLogEntry | `isActivated` | boolean | data.ts:280 | ❌未列出字段 | ✅已读取 | 是 | 日志激活状态，demo 读取并显示 |

### 3.4 文档有但源码未实现（⚠️ 文档过时或未移植）

| 组件/模块 | 属性名 | 文档描述 | 源码搜索结果 | 鸿蒙支持 | 说明 |
|-----------|--------|---------|------------|---------|------|
| — | — | — | — | — | 无此类项。文档中所有鸿蒙支持(是)的 API 均在源码中实现 |

### 3.5 全量 API 覆盖总览

> 仅统计鸿蒙支持（是/部分支持）的接口；标注"否"的接口（`registerScreenguardPartially`）已直接排除，不计入属性总数与覆盖率分母。

| 组件/模块 | 鸿蒙侧属性数 | 源码有 | 文档有 | Demo有 | 鸿蒙侧应覆盖 | 鸿蒙侧实际覆盖 | 鸿蒙侧覆盖率 |
|-----------|------------|--------|--------|--------|-------------|--------------|-------------|
| ScreenGuard（模块方法） | 7 | 7 | 7 | 7 | 7 | 7 | 100% |
| ScreenGuardSettingsData | 9 | 9 | 9 | 8 | 9 | 8 | 88.9% |
| ScreenGuardImageDataObject | 10 | 10 | 6 | 8 | 10 | 8 | 80.0% |
| ScreenGuardBlurDataObject | 1 | 1 | 1 | 1 | 1 | 1 | 100% |
| ScreenGuardColorData | 1 | 1 | 1 | 1 | 1 | 1 | 100% |
| ScreenGuardConstants（公开） | 6 | 6 | 6 | 4 | 6 | 4 | 66.7% |
| Hooks | 2 | 2 | 2 | 2 | 2 | 2 | 100% |
| Events | 3 | 3 | 3 | 3 | 3 | 3 | 100% |
| ScreenGuardLogEntry | 4 | 4 | 0 | 3 | 4 | 3 | 75.0% |
| **合计** | **43** | **43** | **35** | **37** | **43** | **37** | **86.0%** |

> 鸿蒙侧覆盖率 = 鸿蒙侧实际覆盖 / 鸿蒙侧应覆盖（= 鸿蒙支持"是"+"部分支持"的接口数）。含部分覆盖（Alignment 仅 1/9 值覆盖）则精确覆盖率为 32/43 ≈ 74.4%。

---

## 四、枚举取值展开明细

> 按【格式与枚举全量覆盖参考表】中每个因子的全量清单逐取值判定。

### 因子22-文件格式（按格式参考表F22全量）

> 该库仅涉及图片格式（registerWithImage 的 IMAGE_REGEX）和截图文件编码格式（getScreenshotPath）。文档/压缩/音频/视频格式不适用。

| 类别 | 取值 | 覆盖 | 证据/缺失 |
|------|------|------|---------|
| 图片格式 | jpg | ✅ | compareDemo:208 localImgUri（本地 require('./sg_local.jpg')） |
| 图片格式 | jpeg | ❌ | IMAGE_REGEX 支持（constant.ts:8），demo 未测试 jpeg 扩展名 |
| 图片格式 | png | ❌ | IMAGE_REGEX 支持，demo 未测试 |
| 图片格式 | bmp | ❌ | IMAGE_REGEX 支持，demo 未测试 |
| 图片格式 | webp | ❌ | IMAGE_REGEX 支持，demo 未测试 |
| 图片格式 | gif | ✅ | compareDemo:186 网络 GIF |
| 图片格式 | tiff/tif | ❌ | IMAGE_REGEX 支持，demo 未测试 |
| 图片格式 | heic/heif | ❌ | IMAGE_REGEX 支持，demo 未测试 |
| 图片格式 | svg | ✅ | index.tsx:118 网络 SVG |
| 图片格式 | ico | ❌ | IMAGE_REGEX 不含 ico（仅源码 data.ts:6 提及 iOS 支持），demo 未测试 |
| 编码格式 | base64 | ❌ | demo 未测试 base64 data URI 作为图片源 |
| 编码格式 | binary(二进制流) | ⚠️ | getScreenshotPath 截图文件为二进制流（ImagePacker），T05/T08 开启但未验证 |
| 文档格式 | txt/pdf/doc/... | ➖ | 不适用（该库不处理文档格式） |
| 压缩格式 | zip/rar/7z/... | ➖ | 不适用（该库不处理压缩格式） |
| 音频格式 | mp3/wav/... | ➖ | 不适用 |
| 视频格式 | mp4/ts/... | ➖ | 不适用 |

### 因子25-图片格式（按格式参考表F25全量）

| 类别 | 取值 | 覆盖 | 证据/缺失 |
|------|------|------|---------|
| 静态图片 | png | ❌ | IMAGE_REGEX 支持，demo 未测试 |
| 静态图片 | jpg/jpeg | ✅ | compareDemo T11L 本地 jpg |
| 静态图片 | bmp | ❌ | demo 未测试 |
| 静态图片 | webp(静态) | ❌ | demo 未测试 |
| 静态图片 | gif(静态) | ❌ | demo 仅测试动画 GIF，未测试静态 GIF |
| 静态图片 | tiff/tif | ❌ | demo 未测试 |
| 静态图片 | heic/heif | ❌ | demo 未测试 |
| 静态图片 | svg | ✅ | index.tsx:118 网络 SVG |
| 静态图片 | ico | ❌ | demo 未测试 |
| 静态图片 | psd | ❌ | 不支持 |
| 静态图片 | tga | ❌ | 不支持 |
| 动图 | gif(动画) | ✅ | compareDemo:186 网络 GIF |
| 动图 | apng | ❌ | demo 未测试 |
| 动图 | webp(动画) | ❌ | demo 未测试 |
| 动图 | avif(动画) | ❌ | demo 未测试 |
| 动图 | mng | ❌ | 不支持 |
| 编码/传输 | base64 data URI | ❌ | demo 未测试 |
| 编码/传输 | blob URL | ❌ | demo 未测试 |
| 编码/传输 | 本地文件路径 | ✅ | compareDemo T11L localImgUri |
| 编码/传输 | 网络URL(http/https) | ✅ | index.tsx:118, compareDemo:186 |
| 特殊 | SVG矢量(可缩放) | ✅ | index.tsx:118 |
| 特殊 | 多帧序列 | ❌ | 不支持 |
| 特殊 | HDR | ❌ | 不支持 |

### 因子26-视频格式（按格式参考表F26全量5子项）

> 该库非视频处理库，全部不适用。

| 子项 | 结论 |
|------|------|
| ①容器格式 | ➖ 不适用 |
| ②编码格式 | ➖ 不适用 |
| ③流媒体与字幕轨道 | ➖ 不适用 |
| ④清晰度档位 | ➖ 不适用 |
| ⑤失效视频 | ➖ 不适用 |

### 因子27-视频编解码方式（按格式参考表F27全量）

> 该库非视频编解码库，全部不适用。

| 类别 | 结论 |
|------|------|
| 编码方式 | ➖ 不适用 |
| 解码方式 | ➖ 不适用 |
| 硬件加速类型 | ➖ 不适用 |
| 编解码组合 | ➖ 不适用 |

### 因子28-音频格式（按格式参考表F28全量）

> 该库非音频处理库，全部不适用。

| 类别 | 结论 |
|------|------|
| 有损/无损/PCM/流式/录音/编码 | ➖ 不适用 |

### 因子29-动画类型（按格式参考表F29全量）

> 该库非动画库，仅图片遮盖支持 GIF/SVG。其余动画类型不适用。

| 类别 | 取值 | 覆盖 | 证据/缺失 |
|------|------|------|---------|
| 文件型动图 | gif | ✅ | compareDemo:186 网络 GIF |
| 文件型动图 | apng | ❌ | 不支持 |
| 文件型动图 | webp(动画) | ❌ | 不支持 |
| 文件型动图 | avif(动画) | ❌ | 不支持 |
| 文件型动图 | mng | ❌ | 不支持 |
| 文件型动图 | flif | ❌ | 不支持 |
| 矢量动画 | svg(SMIL/CSS动画) | ⚠️ | index.tsx:118 使用 SVG 作为图片源，但未验证 SMIL/CSS 动画播放 |
| 矢量动画 | svga | ❌ | 不支持 |
| JSON动画 | Lottie(json) | ❌ | 不支持 |
| JSON动画 | PAG | ❌ | 不支持 |
| JSON动画 | Rive(riv) | ❌ | 不支持 |
| 序列帧 | sprite sheet | ❌ | 不支持 |
| 序列帧 | PNG序列 | ❌ | 不支持 |
| 代码型动画 | CSS/RN Animated/Reanimated/Skia | ❌ | 不支持 |
| 3D/物理 | 骨骼/物理模拟 | ❌ | 不支持 |

### 因子34-特殊字符（按格式参考表F34全量）

> 该库涉及 URI 字符串和颜色 hex 字符串。

| 类别 | 取值 | 覆盖 | 证据/缺失 |
|------|------|------|---------|
| 控制字符 | \n/\t/\r/\0/\f/\v/\b | ❌ | 未测试 URI 或颜色字符串中含控制字符 |
| Unicode/多语言 | 中文/日文/韩文/阿拉伯文 | ❌ | 未测试 URI 中含多语言字符 |
| Unicode/多语言 | emoji(😀🎉) | ❌ | 未测试 |
| Unicode/多语言 | 组合emoji(🏳️‍🌈) | ❌ | 未测试 |
| 零宽/不可见字符 | \u200b/\u200c/\u200d/\u200e/\u200f/\ufeff | ❌ | 未测试 URI 中含零宽字符 |
| 转义字符 | \\(反斜杠)/\'/\"/\` | ❌ | 未测试 |
| SQL注入/危险字符 | '"/;--/\*xp_UNION_DROP_OR 1=1 | ❌ | 未测试 |
| 空白字符 | 半角/全角空格/不间断空格/连续多空格 | ❌ | 未测试 |
| 特殊符号 | #$%&@*^~|{}[]()<>!?:;,.-+=/\ | ❌ | 未测试 URI 中含特殊符号 |

### 因子40-HTTP报文（按格式参考表F40全量）

> 该库不直接处理 HTTP 报文，全部不适用。

| 类别 | 结论 |
|------|------|
| 请求方法/状态码/请求头/响应头/请求体格式/响应体格式 | ➖ 不适用 |

---

## 五、组合覆盖分析

| 组合维度 | 覆盖 | 说明 |
|---------|------|------|
| initSettings × register 方法 | ⚠️ 部分覆盖 | T05(initSettings full: capture=true) → T06(register color)；T08(initSettings upstream) → T09(blur)。缺失：enableRecord=true → register、displayScreenguardOverlayAndroid=false → register（应降级为 registerWithoutEffect） |
| registerWithImage × alignment 值 | ❌ 未覆盖 | 9 个 alignment 值(0-8)中仅 topCenter(1) 测试，其余 8 个均未覆盖 |
| source 类型 × 图片格式 | ⚠️ 部分覆盖 | 网络 SVG ✅、网络 GIF ✅、本地 JPG ✅。缺失：网络/本地 PNG、base64 data URI、blob URL 等 |
| register × unregister 循环 | ⚠️ 部分覆盖 | T03→T04, T06→T07, T09→T10, T11→T12, T13→T14 共 5 次循环。缺失：快速反复循环、不同遮盖类型间切换 |
| getScreenshotPath × hooks | ⚠️ 部分覆盖 | T05/T08 开启 getScreenshotPath=true，compareDemo useSGScreenShot 有 listener。但分属不同 demo 文件，未在同一流程中验证截图路径数据完整接收 |
| trackingLog × getScreenGuardLogs | ⚠️ 部分覆盖 | smoke demo(trackingLog=true) + getScreenGuardLogs(10)；T05(trackingLog=true) + T16(getScreenGuardLogs)。缺失：trackingLog=false → getScreenGuardLogs 验证空/警告 |
| timeAfterResume × displayScreenGuardOverlay | ⚠️ 部分覆盖 | smoke(1000), T05(2000), T08(3000) 配合 overlay=true。缺失：timeAfterResume=0/负值、overlay=false 配合 |
| register 方法 × backgroundColor | ⚠️ 部分覆盖 | register: #FF0000/#DB4437 ✅；registerWithImage: #DB4437 ✅。缺失：3-digit hex、小写 hex、无效颜色字符串、默认黑色 |
| enableCapture × enableRecord 组合 | ❌ 未覆盖 | 仅测试 (false,false) 和 (true,false)。缺失：(false,true)、(true,true) |
| displayScreenGuardOverlay × displayScreenguardOverlayAndroid 组合 | ❌ 未覆盖 | 仅测试 (true,未设)、(true,true)。缺失：(false,false)、(false,true) |

---

## 六、边界值覆盖分析

| 属性 | 测试值 | 边界评估 |
|------|--------|---------|
| `radius` | 25(smoke), 34(T09), 0(T17 error) | ⚠️ 覆盖正常值和下界错误值(0)。缺失：15(默认)、<15(warn)、50(上界建议)、>50(warn)、负值、NaN |
| `timeAfterResume` | 1000(smoke), 2000(T05), 3000(T08), undefined(T02默认) | ⚠️ 覆盖多个正常值和默认值。缺失：0、负值、极大值 |
| `maxCount` | 10(smoke, T16), 默认10 | ⚠️ 仅测试默认值。缺失：0(应reject)、1、1000(持久化上限)、1000000(代码上限)、>1000000(应reject)、负值 |
| `alignment` | topCenter=1(T11), 9(T17 error) | ⚠️ 覆盖 1 个合法值和 1 个非法值。缺失：0,2,3,4,5,6,7,8（全部未覆盖） |
| `width` | 100(smoke), 200(T11) | ⚠️ 缺失：0(应reject)、负值(应reject)、NaN(应reject)、极大值 |
| `height` | 100(smoke), 150(T11), 400(T11H) | ⚠️ 覆盖多个值。缺失：0、负值、NaN、极大值 |
| `backgroundColor` | #FF0000(smoke), #DB4437(compareDemo) | ⚠️ 仅 6-digit 大写 hex。缺失：3-digit hex(#RGB)、小写 hex、混合大小写、无效颜色字符串、空字符串 |
| `enableCapture` | true(T05), false(smoke), undefined(T02) | ✅ 覆盖 true/false/undefined |
| `enableRecord` | false(smoke, T05), undefined(T02) | ⚠️ 缺失：true |
| `enableContentMultitask` | false(smoke, T05), undefined(T02) | ⚠️ 缺失：true |
| `displayScreenGuardOverlay` | true(smoke, T05, T08), undefined(T02) | ⚠️ 缺失：false(显式设置) |
| `displayScreenguardOverlayAndroid` | true(T08), undefined(smoke默认true) | ⚠️ 缺失：false（关键：false 时 register 应降级为 registerWithoutEffect） |
| `getScreenshotPath` | true(T05, T08), false(smoke), undefined(T02) | ✅ 覆盖 true/false/undefined |
| `trackingLog` | true(smoke, T05, T08), undefined(T02) | ⚠️ 缺失：false(显式设置) |
| `limitCaptureEvtCount` | — | ❌ 完全未测试。缺失：0(null=每次触发)、1、N>1、负值 |
| `source.uri` | 网络 SVG/GIF ✅, 本地 JPG ✅, 空''(T17 error) ✅ | ⚠️ 缺失：非图片 URI(warn)、超长 URI、特殊字符 URI |
| `top` | 0(T11) | ⚠️ 仅 0 值。缺失：其他正值、负值、undefined |
| `left` | 180(T11) | ⚠️ 缺失：0、负值、undefined |
| `bottom` | 120(T11) | ⚠️ 缺失：0、负值、undefined |
| `right` | — | ❌ 完全未测试 |
| `defaultSource` | — | ❌ 完全未测试 |

---

## 七、缺失项汇总（按优先级）

### P0（阻塞性缺失）

| 编号 | 因子 | 缺失内容 |
|------|------|---------|
| P0-1 | F32 · 接口入参取值 | `limitCaptureEvtCount` 完全未测试；`displayScreenguardOverlayAndroid=false` 时 register 降级行为未验证；`enableRecord=true` 未测试 |
| P0-2 | F7 · 小窗模式页面隐藏恢复 | 小窗/分屏隐藏后恢复白屏（僵尸引擎）问题未验证，README 明确涉及多任务卡片防护 |
| P0-3 | F16 · 屏幕解锁状态 | 锁屏/解锁时 setWindowPrivacyMode 状态与遮盖层恢复未验证 |
| P0-4 | F1 · 连续点击 | 快速连续点击 register/unregister 按钮的状态竞争未验证 |

### P1（重要缺失）

| 编号 | 因子 | 缺失内容 |
|------|------|---------|
| P1-1 | F32 · 接口入参取值 | Alignment 枚举 9 值中 8 个未覆盖；radius 边界值(15/50/负值)未覆盖 |
| P1-2 | F25 · 媒体资源-图片 | png/bmp/webp/tiff/heic/base64 data URI/blob URL 等格式未覆盖 |
| P1-3 | F3 · 滑动返回手势不抬起手指 | 半截手势取消时遮盖层/隐私窗口资源释放未验证 |
| P1-4 | F8 · 反复拉起/关闭弹窗 | 快速反复 register/unregister 动画时序与状态竞争未验证 |
| P1-5 | F5 · 页面生命周期阶段 | unmount/前后台切换/页面跳转返回时事件监听注销与恢复未验证 |
| P1-6 | F20 · 保存文件 | getScreenshotPath=true 时截图文件是否成功保存、沙箱路径验证缺失 |
| P1-7 | F34 · 特殊字符 | URI/颜色字符串中特殊字符未覆盖 |
| P1-8 | F23 · 超长路径文件 | 超 255 字节 URI 未测试 |

### P2（一般缺失）

| 编号 | 因子 | 缺失内容 |
|------|------|---------|
| P2-1 | F10 · 多线程架构下反复创建销毁动画 | 快速反复 mount/unmount 带遮盖组件的内存泄漏验证缺失 |
| P2-2 | F17 · 屏幕展开状态 | 折叠屏展开/折叠/悬停时遮盖定位偏移未验证 |
| P2-3 | F18 · 深色模式状态 | 深色/浅色模式切换时遮盖颜色视觉差异未验证 |
| P2-4 | F6 · 页面启动模式 | 单实例/多实例启动模式未验证 |
| P2-5 | F9 · 多实例切换时触发非测量属性变化 | 多实例切换+遮盖属性变化未验证 |
| P2-6 | F14 · 编译模式 | debug/release 双模式构建未验证 |
| P2-7 | F15 · 编译参数 | --OhosTest/--OhosSdk/-fPIC 编译参数未验证 |
| P2-8 | F36 · 组件边界尺寸 | width/height=0/负值/超出屏幕未覆盖 |
| P2-9 | F37 · 大数据量流式请求消息收发 | getScreenGuardLogs 返回 1000 条日志性能未验证 |
| P2-10 | F41 · 消息队列 | 高频截屏事件(120次/秒)压测未验证 |
| P2-11 | F24 · 资源文件读取路径 | rawfile/沙箱路径未覆盖，路径×格式组合未验证 |

### P3（低优先级）

| 编号 | 因子 | 缺失内容 |
|------|------|---------|
| P3-1 | F22 · 文件格式 | jpeg/png/bmp/webp/tiff/heic 作为图片源未测试 |
| P3-2 | F29 · 媒体资源-动画&动图 | apng/webp(动画)/avif(动画)等动图格式未测试（库非动画库，优先级低） |
| P3-3 | F35 · 字符大小写 | 小写/混合大小写 hex 颜色未测试（正则已支持大小写不敏感） |
| P3-4 | F33 · 接口返回值 | 返回值显式断言缺失，method 字段未验证 |

---

## 八、需补充测试场景清单

> 对每个 ⚠️ 部分覆盖 或 ❌ 未覆盖 的适用因子，设计具体可落地的测试场景卡片。

### SC-1: 连续点击防护按钮状态竞争测试
- **对应因子**：F1 连续点击
- **涉及组件**：ScreenGuard（register/unregister/registerWithBlurView/registerWithImage）
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | register/unregister 调用时序 | — | 顺序调用/并发调用 | 顺序单次 | 快速连续3+次交替、并发Promise |
  | backgroundColor | string | hex 颜色 | #FF0000/#DB4437 | 连续切换不同颜色 |
- **前置条件**：已 initSettings，App 处于前台
- **测试步骤**：
  1. 快速连续点击"register (color shield)"按钮 3 次（间隔 <100ms）
  2. 立即快速点击"unregister"按钮 2 次
  3. 观察状态栏输出和遮盖层表现
  4. 快速交替点击 register/unregister 5 次
- **预期结果**：无崩溃；最终状态与最后一次有效操作一致；遮盖层无闪烁残留；Promise 无未捕获 rejection
- **优先级**：P0

### SC-2: 滑动返回半截手势资源释放测试
- **对应因子**：F3 滑动返回手势不抬起手指
- **涉及组件**：ScreenGuard（register/registerWithoutEffect）、窗口隐私模式
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | 手势完成状态 | — | 完成/半截取消 | — | 半截取消(按下不抬起) |
  | 遮盖层状态 | — | 显示/隐藏/残留 | 显示/隐藏 | 手势取消后残留检查 |
- **前置条件**：已 initSettings 并 register（color shield），App 处于防护激活状态
- **测试步骤**：
  1. 从屏幕边缘开始右滑返回手势
  2. 滑动至一半时按住屏幕不抬起（保持 3 秒）
  3. 松开手指取消手势
  4. 检查遮盖层是否正常显示/隐私窗口模式是否正确
  5. 执行 unregister，验证资源正确释放
- **预期结果**：手势取消后遮盖层/隐私窗口状态恢复正常；无 surfacebuffer 残留；unregister 后无异常
- **优先级**：P1

### SC-3: 页面生命周期完整验证
- **对应因子**：F5 页面生命周期阶段
- **涉及组件**：ScreenGuard（initSettings/register/unregister）、useSGScreenShot、useSGScreenRecord
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | 生命周期事件 | — | mount/unmount/前台/后台/返回 | mount | unmount/前后台切换/返回 |
  | hook cleanup | — | 执行/未执行 | 源码有 | 显式验证 |
- **前置条件**：App 启动，demo 页面准备挂载
- **测试步骤**：
  1. 挂载 demo 页面，验证 initSettings 自动执行
  2. 点击 register 激活防护
  3. 按 Home 键切后台，再切回前台
  4. 跳转到其他页面再返回
  5. 卸载 demo 页面（unmount）
  6. 重新挂载 demo 页面
- **预期结果**：切后台再回前台后防护状态正确恢复；页面跳转返回后 hook 事件监听正常；unmount 后事件监听已清理（无内存泄漏）；重新 mount 后 initSettings 正常执行
- **优先级**：P1

### SC-4: 页面启动模式验证
- **对应因子**：F6 页面启动模式
- **涉及组件**：ScreenGuard（initSettings/register）
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | 启动模式 | — | 单实例/多实例/指定实例 | — | 全部 |
- **前置条件**：多页面工程，ScreenGuard 已集成
- **测试步骤**：
  1. 以单实例模式启动包含 ScreenGuard 的页面，register 激活防护
  2. 跳转到其他页面再返回，验证防护状态
  3. 以多实例模式启动同一页面两个实例
  4. 在实例 A register，切换到实例 B 验证防护状态隔离
- **预期结果**：单实例模式防护状态持久；多实例模式各实例防护状态独立，无串扰
- **优先级**：P2

### SC-5: 小窗模式隐藏恢复验证
- **对应因子**：F7 小窗模式页面隐藏恢复
- **涉及组件**：ScreenGuard（register/registerWithoutEffect）、窗口隐私模式
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | 窗口模式 | — | 全屏/小窗/分屏 | 全屏 | 小窗/分屏 |
  | 隐私窗口状态 | — | 激活/恢复/白屏 | 激活/恢复 | 小窗恢复后白屏检查 |
- **前置条件**：已 initSettings 并 register，App 处于防护激活状态
- **测试步骤**：
  1. 激活防护（register color shield）
  2. 将 App 切入小窗模式
  3. 在小窗模式下停留 5 秒
  4. 将 App 恢复为全屏模式
  5. 检查页面是否正常加载渲染，无白屏
  6. 验证防护状态是否仍然激活
  7. 重复步骤 2-6 三次
- **预期结果**：小窗恢复后页面正常渲染无白屏（无僵尸引擎）；防护状态正确恢复；多次切换无累积异常
- **优先级**：P0

### SC-6: 反复拉起关闭遮盖层验证
- **对应因子**：F8 反复拉起/关闭弹窗
- **涉及组件**：ScreenGuard（register/unregister/registerWithBlurView）
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | register/unregister 频率 | — | 慢速/快速 | 慢速(顺序) | 快速反复10+次 |
  | 遮盖类型切换 | — | color/blur/image/no-effect | color/blur | 快速切换不同类型 |
- **前置条件**：已 initSettings，App 处于前台
- **测试步骤**：
  1. 快速反复执行 register → unregister 循环 10 次（每次间隔 <200ms）
  2. 快速切换遮盖类型：register(color) → unregister → registerWithBlurView → unregister → registerWithImage → unregister
  3. 观察遮盖层闪现/消失时序
- **预期结果**：无闪烁、无状态竞争、无残留遮盖层、无崩溃；最终状态与最后一次操作一致
- **优先级**：P1

### SC-7: 多实例切换非测量属性变化
- **对应因子**：F9 多实例切换时触发非测量属性变化
- **涉及组件**：ScreenGuard（register with 不同 backgroundColor）
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | backgroundColor | string | hex 颜色 | #FF0000/#DB4437 | 多实例不同颜色切换 |
  | 实例切换 | — | A→B→A | — | 切回后属性命中 |
- **前置条件**：多实例页面，各实例使用不同遮盖颜色
- **测试步骤**：
  1. 实例 A register({backgroundColor: '#FF0000'})
  2. 切换到实例 B register({backgroundColor: '#00FF00'})
  3. 切回实例 A，验证遮盖颜色是否正确为红色
  4. 修改实例 A 的 backgroundColor 为 '#0000FF'，验证是否命中实例 A
- **预期结果**：切回实例后遮盖属性正确命中对应实例，无串扰
- **优先级**：P2

### SC-8: 反复创建销毁遮盖动画内存验证
- **对应因子**：F10 多线程架构下，反复创建销毁动画
- **涉及组件**：ScreenGuard（registerWithBlurView/registerWithImage/unregister）
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | mount/unmount 频率 | — | 慢速/快速 | 慢速 | 快速100+次 |
  | 内存状态 | — | 稳定/泄漏 | — | Profiler 验证 |
- **前置条件**：DevEco Studio Profiler 已连接
- **测试步骤**：
  1. 记录初始内存基线
  2. 循环 100 次：registerWithBlurView({radius: 25}) → 等待 200ms → unregister()
  3. 循环 100 次：mount demo 组件 → unmount demo 组件
  4. 使用 Profiler 检查内存曲线
- **预期结果**：内存曲线平稳无持续增长趋势；无崩溃；无非法内存访问日志
- **优先级**：P2

### SC-9: Debug/Release 编译模式验证
- **对应因子**：F14 编译模式
- **涉及组件**：构建系统（CMakeLists.txt/oh-package.json5/tsconfig.build.json）
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | 编译模式 | — | debug/release | — | 两者均需 |
- **前置条件**：DevEco Studio 工程
- **测试步骤**：
  1. 以 debug 模式编译并运行 demo，验证全部功能
  2. 以 release 模式编译并运行 demo，验证全部功能
  3. 对比两种模式下截屏/录屏拦截效果
- **预期结果**：两种编译模式下功能一致，防护效果无差异
- **优先级**：P2

### SC-10: 编译参数验证
- **对应因子**：F15 编译参数
- **涉及组件**：CMakeLists.txt（README:108-143）
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | 编译参数 | — | --OhosTest/--OhosSdk/-fPIC/-fPIE | -fPIE(README) | --OhosTest/--OhosSdk/-fPIC |
- **前置条件**：CMake 构建环境
- **测试步骤**：
  1. 分别使用 --OhosTest、--OhosSdk、-fPIC 参数编译
  2. 验证编译通过且功能正常
- **预期结果**：各编译参数下编译成功，功能无异常
- **优先级**：P2

### SC-11: 屏幕解锁状态防护验证
- **对应因子**：F16 屏幕解锁状态
- **涉及组件**：ScreenGuard（register/registerWithoutEffect）、setWindowPrivacyMode
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | 屏幕状态 | — | 亮屏/锁屏/解锁 | 亮屏 | 锁屏/解锁 |
  | timeAfterResume | number | 0~∞ | 1000/2000/3000 | 锁屏解锁后恢复时序 |
- **前置条件**：已 initSettings 并 register，防护激活
- **测试步骤**：
  1. 激活防护（register color shield）
  2. 按电源键锁屏
  3. 解锁屏幕
  4. 验证防护状态是否正确恢复
  5. 验证 timeAfterResume 闪现遮盖层时序
  6. 多任务卡片是否泄露内容
- **预期结果**：锁屏期间多任务卡片不泄露内容；解锁后防护正确恢复；遮盖层闪现时序符合 timeAfterResume
- **优先级**：P0

### SC-12: 折叠屏展开折叠验证
- **对应因子**：F17 屏幕展开状态
- **涉及组件**：ScreenGuard（registerWithImage with alignment/position）
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | 屏幕状态 | — | 展开/折叠/悬停 | — | 全部 |
  | alignment | number | 0-8 | 1(topCenter) | 展开后定位偏移 |
  | width/height | number | >0 | 100-400 | 展开后尺寸适配 |
- **前置条件**：折叠屏设备，已 initSettings 并 registerWithImage
- **测试步骤**：
  1. 展开状态下 registerWithImage（alignment: topCenter）
  2. 折叠屏幕，验证遮盖图片定位是否正确
  3. 展开屏幕，验证遮盖图片恢复
  4. 悬停状态验证
- **预期结果**：折叠/展开/悬停状态下遮盖图片定位正确，无偏移/拉伸异常
- **优先级**：P2

### SC-13: 深色模式遮盖验证
- **对应因子**：F18 深色模式状态
- **涉及组件**：ScreenGuard（register with backgroundColor）
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | 系统模式 | — | 浅色/深色 | 浅色 | 深色/切换 |
  | backgroundColor | string | hex 颜色 | #FF0000/#DB4437 | 深色模式下视觉差异 |
- **前置条件**：系统支持深色模式
- **测试步骤**：
  1. 浅色模式下 register({backgroundColor: '#FF0000'})
  2. 截屏验证遮盖颜色
  3. 切换到深色模式
  4. 截屏验证遮盖颜色是否有差异
  5. 切回浅色模式
- **预期结果**：深色模式下遮盖颜色不受影响（遮盖色为显式设置值），无系统颜色覆盖
- **优先级**：P2

### SC-14: 截图文件保存验证
- **对应因子**：F20 保存文件
- **涉及组件**：ScreenGuard（initSettings with getScreenshotPath）、useSGScreenShot、ScreenGuardSnapshot
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | getScreenshotPath | boolean | true/false | true(T05/T08)/false(smoke) | 文件验证 |
  | 截图路径 | string | 沙箱cache路径 | — | 验证路径格式/文件存在/大小 |
  | 截图类型 | string | 图片格式 | — | 验证 type 字段 |
- **前置条件**：已 initSettings({getScreenshotPath: true, trackingLog: true})
- **测试步骤**：
  1. initSettings({getScreenshotPath: true, trackingLog: true})
  2. register({backgroundColor: '#FF0000'})
  3. 执行系统截屏
  4. 验证 useSGScreenShot 回调收到 {path, name, type}
  5. 验证 path 为沙箱 cache 目录路径
  6. 验证文件实际存在且大小 > 0
  7. 与 iOS 行为对比（README:319 提及隐私模式下白屏）
- **预期结果**：截图文件成功保存到沙箱 cache；path/name/type 字段完整；隐私模式下截图为白屏内容（预期限制）
- **优先级**：P1

### SC-15: 图片格式全量验证
- **对应因子**：F22 文件格式 + F25 媒体资源-图片
- **涉及组件**：ScreenGuard（registerWithImage）
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | source.uri 图片格式 | enum | jpg/jpeg/png/gif/bmp/webp/svg/tiff/heic | jpg/gif/svg | png/bmp/webp/tiff/heic/jpeg |
  | source 类型 | — | 网络/本地/base64/blob | 网络/本地 | base64 data URI/blob URL |
- **前置条件**：准备各格式测试图片文件
- **测试步骤**：
  1. 对每种格式（png/bmp/webp/tiff/heic/jpeg）分别 registerWithImage
  2. 截屏验证遮盖图片正确显示
  3. 测试 base64 data URI 作为 source
  4. 测试 blob URL 作为 source
- **预期结果**：IMAGE_REGEX 支持的格式均能正确显示遮盖；base64/blob URL 正常加载
- **优先级**：P1

### SC-16: 超长路径文件验证
- **对应因子**：F23 超长路径文件
- **涉及组件**：ScreenGuard（registerWithImage）
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | source.uri 长度 | number | 0~∞ | 短URI | >255字节(85中文字符) |
- **前置条件**：准备超长 URI 测试数据
- **测试步骤**：
  1. 构造 >255 字节的图片 URI（含超长路径/超长文件名）
  2. 调用 registerWithImage({source: {uri: longUri}, width: 100, height: 100})
  3. 验证是否正确加载或给出合理错误
- **预期结果**：超长 URI 不导致崩溃；加载成功或返回明确错误信息
- **优先级**：P1

### SC-17: 资源文件读取路径全量验证
- **对应因子**：F24 资源文件读取路径
- **涉及组件**：ScreenGuard（registerWithImage）
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | 读取路径 | — | 网络/本地require/rawfile/沙箱 | 网络/本地require | rawfile/沙箱 |
  | 路径×格式组合 | — | 路径×格式矩阵 | 网络×svg/gif, 本地×jpg | rawfile×各格式, 沙箱×各格式 |
- **前置条件**：准备 rawfile 和沙箱目录测试图片
- **测试步骤**：
  1. 从 rawfile 目录加载图片（$rawfile('test.png')）
  2. 从沙箱目录加载图片（cacheDir + '/test.png'）
  3. 每种路径分别测试 png/jpg/gif/svg 格式
  4. 验证加载正确性
- **预期结果**：rawfile 和沙箱路径均可正确加载图片遮盖
- **优先级**：P2

### SC-18: 图片媒体资源全格式验证
- **对应因子**：F25 媒体资源-图片
- **涉及组件**：ScreenGuard（registerWithImage）、IMAGE_REGEX
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | 静态图片格式 | enum | png/jpg/bmp/webp/gif/tiff/heic/svg/ico | jpg/svg | png/bmp/webp/tiff/heic/ico |
  | 动图格式 | enum | gif/apng/webp(动画)/avif(动画)/mng | gif(动画) | apng/webp(动画)/avif(动画) |
  | 编码传输 | — | base64/blob/本地/网络 | 本地/网络 | base64 data URI/blob URL |
- **前置条件**：准备各格式测试图片
- **测试步骤**：
  1. 逐格式 registerWithImage 测试静态图片（png/bmp/webp/tiff/heic/ico）
  2. 测试动图格式（apng/webp动画/avif动画）
  3. 测试 base64 data URI 和 blob URL
  4. 每次截屏验证遮盖效果
- **预期结果**：IMAGE_REGEX 匹配的格式正常显示；不匹配的格式给出 warn 日志但不崩溃
- **优先级**：P1

### SC-19: 动图类型验证
- **对应因子**：F29 媒体资源-动画&动图
- **涉及组件**：ScreenGuard（registerWithImage）
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | 动图格式 | enum | gif/apng/webp(动画)/avif(动画) | gif(动画) | apng/webp(动画)/avif(动画) |
  | SVG动画 | — | SMIL/CSS动画 | SVG(静态) | SVG SMIL/CSS动画 |
- **前置条件**：准备各格式动图文件
- **测试步骤**：
  1. 测试 apng 格式动图作为遮盖
  2. 测试 webp 动画格式
  3. 测试 SVG 含 SMIL/CSS 动画
  4. 验证动图是否正常播放（遮盖层动图动画效果）
- **预期结果**：支持的动图格式正常显示动画效果
- **优先级**：P3

### SC-20: 接口入参全量取值验证
- **对应因子**：F32 接口入参取值
- **涉及组件**：ScreenGuard（全部方法）
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值（等价类/边界值/非法值/枚举遗漏） |
  |--------|------|-------------|---------|------|
  | limitCaptureEvtCount | number? | null/0/>0/负值 | — | 全部：null/0/1/5/负值 |
  | enableRecord | boolean | true/false | false | true |
  | enableContentMultitask | boolean | true/false | false | true |
  | displayScreenguardOverlayAndroid | boolean | true/false | true | false（降级为 registerWithoutEffect） |
  | displayScreenGuardOverlay | boolean | true/false | true | false（显式设置） |
  | alignment | number | 0-8 | 1(topCenter) | 0,2,3,4,5,6,7,8 |
  | radius | number | ≥1 | 25/34/0(error) | 15(默认)/<15(warn)/50/>50(warn)/负值/NaN |
  | backgroundColor | string | #RGB/#RRGGBB | #FF0000/#DB4437 | 3-digit/#ff0000(小写)/无效/空 |
  | maxCount | number | 1~1000000 | 10 | 0(reject)/1/1000/1000000/>1000000(reject)/负值 |
  | width | number | ≥1 | 100/200 | 0(reject)/负值/NaN/极大值 |
  | height | number | ≥1 | 100/150/400 | 0(reject)/负值/NaN/极大值 |
  | top/left/bottom/right | number? | ≥0 | top=0,left=180,bottom=120 | right/负值/undefined |
  | source.uri | string | 非空图片URI | 多种 | 超长/特殊字符/非图片URI(warn) |
  | defaultSource | number? | 本地资源ID | — | 全部：传入/不传入 |
- **前置条件**：已 initSettings（除 limitCaptureEvtCount 测试外）
- **测试步骤**：
  1. 逐属性测试缺失的等价类/边界值/非法值/枚举值
  2. limitCaptureEvtCount: 分别传入 null/0/1/5/负值，验证截屏事件限频行为
  3. alignment: 逐值传入 0-8，验证图片遮盖对齐效果
  4. radius: 传入 15(默认)/<15/50/>50/负值/NaN，验证模糊效果与 warn/error
  5. backgroundColor: 测试 3-digit/#ff0000(小写)/无效颜色/空字符串
  6. maxCount: 测试 0/1/1000/1000000/>1000000/负值
  7. displayScreenguardOverlayAndroid=false 后调用 register，验证降级为 registerWithoutEffect
  8. width/height: 测试 0/负值/NaN/极大值
  9. defaultSource: 传入本地资源 ID，验证兜底图加载
- **预期结果**：所有合法值正确处理；非法值返回 error/reject；边界值触发 warn 但不崩溃
- **优先级**：P0

### SC-21: 接口返回值与回调验证
- **对应因子**：F33 接口返回值
- **涉及组件**：ScreenGuard（getScreenGuardLogs）、useSGScreenShot、useSGScreenRecord
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | getScreenGuardLogs 返回值 | Array<LogEntry> | {timestamp,action,isActivated,method} | 读取action/timestamp/isActivated | 验证method字段/空数组/字段完整性 |
  | hook 回调数据 | object | {path,name,type}/{isRecording}/{method,isActivated} | 截图/录屏回调 | 验证字段完整性/空payload |
  | Promise resolve/reject | — | resolve/reject | 捕获 | 显式断言 |
- **前置条件**：已 initSettings，有操作日志
- **测试步骤**：
  1. 调用 getScreenGuardLogs(10)，验证返回数组每个对象的 4 个字段完整
  2. 验证 method 字段值为 blur/image/color/no-effect 之一
  3. 在无日志时调用 getScreenGuardLogs，验证返回空数组（非 null）
  4. 截屏后验证 useSGScreenShot 回调数据结构
  5. 验证 getScreenshotPath=false 时回调 payload 为 {path:'',name:'',type:''}
- **预期结果**：返回值字段完整；method 字段正确；空日志返回空数组；hook 回调数据结构符合类型定义
- **优先级**：P3

### SC-22: 特殊字符验证
- **对应因子**：F34 特殊字符
- **涉及组件**：ScreenGuard（registerWithImage with URI、register with backgroundColor）
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | source.uri | string | 图片URI | 正常URI | 含控制字符/Unicode/emoji/零宽/转义/SQL注入/特殊符号 |
  | backgroundColor | string | hex颜色 | 正常hex | 含特殊字符 |
- **前置条件**：准备含特殊字符的 URI 测试数据
- **测试步骤**：
  1. 在 URI 中注入控制字符（\n\t\r）
  2. 在 URI 中注入 Unicode/emoji
  3. 在 URI 中注入零宽字符
  4. 在 URI 中注入 SQL 注入字符
  5. 在 backgroundColor 中注入特殊字符
  6. 验证不崩溃，返回合理错误或 warn
- **预期结果**：特殊字符不导致崩溃；无效输入返回 error；系统对特殊字符有合理处理
- **优先级**：P1

### SC-23: 颜色大小写验证
- **对应因子**：F35 字符大小写
- **涉及组件**：ScreenGuard（register with backgroundColor）、resolveColorString
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | backgroundColor | string | #RGB/#RRGGBB(大小写不敏感) | #FF0000(大写) | #ff0000(小写)/#Ff0000(混合)/#f00(3-digit小写) |
- **前置条件**：已 initSettings
- **测试步骤**：
  1. register({backgroundColor: '#ff0000'})（全小写）
  2. 截屏验证遮盖颜色为红色
  3. register({backgroundColor: '#Ff0000'})（混合大小写）
  4. 截屏验证遮盖颜色为红色
  5. register({backgroundColor: '#f00'})（3-digit 小写）
  6. 截屏验证遮盖颜色为红色
- **预期结果**：resolveColorString 统一转小写，大小写不敏感，遮盖颜色一致
- **优先级**：P3

### SC-24: 组件边界尺寸验证
- **对应因子**：F36 组件边界尺寸
- **涉及组件**：ScreenGuard（registerWithImage with width/height）
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | width | number | ≥1 | 100/200 | 0(reject)/负值(reject)/NaN(reject)/超出屏幕 |
  | height | number | ≥1 | 100/150/400 | 0(reject)/负值(reject)/NaN(reject)/超出屏幕 |
- **前置条件**：已 initSettings
- **测试步骤**：
  1. registerWithImage({source:{uri:...}, width: 0, height: 100})，验证 reject
  2. registerWithImage({source:{uri:...}, width: -1, height: 100})，验证 reject
  3. registerWithImage({source:{uri:...}, width: NaN, height: 100})，验证 reject
  4. registerWithImage({source:{uri:...}, width: 99999, height: 99999})（超出屏幕），验证行为
- **预期结果**：0/负值/NaN 返回 reject；超出屏幕值不崩溃，图片按实际尺寸渲染或裁剪
- **优先级**：P2

### SC-25: 大数据量日志验证
- **对应因子**：F37 大数据量流式请求消息收发
- **涉及组件**：ScreenGuard（getScreenGuardLogs）、ScreenGuardLogger（preferences 1000 条上限）
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | maxCount | number | 1~1000000 | 10 | 1000(持久化上限)/10000/1000000 |
  | 日志条数 | number | 0~1000 | 少量 | 1000(上限)/>1000(溢出) |
- **前置条件**：已 initSettings({trackingLog: true})，产生 1000+ 条日志
- **测试步骤**：
  1. 循环触发 1000 次截屏操作（生成 1000 条日志）
  2. 调用 getScreenGuardLogs(1000)，验证返回 1000 条完整日志
  3. 调用 getScreenGuardLogs(10000)，验证返回不超过 1000 条
  4. 验证日志数据无乱序/丢失
  5. 检查 16KB+ 数据量的传输完整性
- **预期结果**：1000 条日志完整返回无丢失；超过持久化上限正确截断；大数据量传输无乱序
- **优先级**：P2

### SC-26: 高频事件压测
- **对应因子**：F41 消息队列
- **涉及组件**：ScreenGuard（useSGScreenShot/useSGScreenRecord 事件监听）、NativeEventEmitter
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | 事件频率 | — | 正常/高频 | 正常 | 120次/秒 |
  | 事件有序性 | — | 有序/乱序 | — | 高频下验证 |
- **前置条件**：已 initSettings，useSGScreenShot 已注册 listener
- **测试步骤**：
  1. 通过测试工具模拟每秒 120 次截屏事件触发
  2. 在 listener 中记录每条事件的接收时间和数据
  3. 持续 10 秒
  4. 验证事件接收总数、数据完整性、有序性
- **预期结果**：高频事件不导致丢失/乱序/崩溃；listener 正确接收全部事件；无内存泄漏
- **优先级**：P2

---

## 九、完整场景测试用例清单

> 基于库全部公开 API 设计端到端业务流程测试用例，模拟真实用户操作链路，验证功能闭环与状态流转。每条用例含前置条件、编号测试步骤（含入参与预期中间状态）、预期结果、覆盖因子映射。
> 鸿蒙支持=否的接口（registerScreenguardPartially）已排除，不出现在任何 TC 中。

### TC-1: 完整防护流程-纯色遮盖（正常流）

**场景描述**：验证从初始化到纯色遮盖防护、截屏事件检测、日志查询、注销的完整业务闭环。

**涉及 API 清单**：
| API/组件/Hook | 用途 | 参数取值 |
|--------------|------|---------|
| ScreenGuard.initSettings | 初始化配置 | {enableCapture:false, enableRecord:false, trackingLog:true, getScreenshotPath:true} |
| ScreenGuard.register | 纯色遮盖防护 | {backgroundColor:'#FF0000'} |
| useSGScreenShot | 截屏事件监听 | listener callback |
| useSGScreenRecord | 录屏事件监听 | listener callback |
| ScreenGuard.getScreenGuardLogs | 查询操作日志 | maxCount=10 |
| ScreenGuard.unregister | 注销防护 | — |

**前置条件**：
1. 环境前置：App 已启动，处于前台，ScreenGuard TurboModule 已加载
2. 数据前置：无需预备数据
3. 状态前置：ScreenGuard 未初始化（_isInitialized=false）

**测试步骤**：
1. 页面挂载，useSGScreenShot 和 useSGScreenRecord hooks 注册事件监听
   - **入参**：无（hook 自动注册）
   - **预期中间状态**：事件监听已注册，screenshotData=null，recordingData=null
2. 调用 initSettings 初始化
   - **入参**：{enableCapture:false, enableRecord:false, enableContentMultitask:false, displayScreenGuardOverlay:true, timeAfterResume:1000, getScreenshotPath:true, trackingLog:true}
   - **预期中间状态**：_isInitialized=true，status='initialized'，系统截屏/录屏监听已注册
3. 调用 register 激活纯色遮盖
   - **入参**：{backgroundColor:'#FF0000'}
   - **预期中间状态**：遮盖层激活，隐私窗口模式开启，截屏时显示红色遮盖
4. 执行系统截屏操作
   - **入参**：无（系统操作）
   - **预期中间状态**：onScreenShotCaptured 事件触发，screenshotData={path,name,type}
5. 调用 getScreenGuardLogs 查询日志
   - **入参**：maxCount=10
   - **预期中间状态**：返回包含 screenshot_taken 动作的日志数组
6. 调用 unregister 注销防护
   - **入参**：无
   - **预期中间状态**：遮盖层移除，隐私窗口模式关闭，截屏/录屏恢复正常
7. 再次截屏验证防护已解除
   - **入参**：无（系统操作）
   - **预期中间状态**：截屏正常捕获内容，无遮盖

**预期结果**：
1. initSettings 成功 resolve，_isInitialized=true
2. register 后截屏内容被红色遮盖拦截
3. 截屏事件正确触发，screenshotData 含 path/name/type（getScreenshotPath=true）
4. getScreenGuardLogs 返回日志数组，每条含 {timestamp,action,isActivated,method} 四字段
5. unregister 后截屏恢复正常
6. 组件 unmount 后事件监听清理，无内存泄漏

**覆盖因子映射**：
| 因子编号 | 因子名称 | 本场景覆盖情况 |
|---------|---------|--------------|
| F5 | 页面生命周期阶段 | 步骤1 mount → 步骤7 unmount |
| F8 | 反复拉起/关闭弹窗 | 步骤3 register → 步骤6 unregister |
| F20 | 保存文件 | 步骤2 getScreenshotPath=true，步骤4 截图文件保存 |
| F32 | 接口入参取值 | 步骤2-5 各入参取值 |
| F33 | 接口返回值 | 步骤5 验证日志返回值 |
| F35 | 字符大小写 | 步骤3 backgroundColor='#FF0000'(大写) |

**优先级**：P0

### TC-2: 完整防护流程-模糊遮盖与无效果防护（正常流）

**场景描述**：验证模糊遮盖防护、录屏事件检测、无视觉效果防护切换、日志查询的完整流程。

**涉及 API 清单**：
| API/组件/Hook | 用途 | 参数取值 |
|--------------|------|---------|
| ScreenGuard.initSettings | 初始化配置 | {enableCapture:false, enableRecord:false, trackingLog:true, displayScreenguardOverlayAndroid:true} |
| ScreenGuard.registerWithBlurView | 模糊遮盖防护 | {radius:25} |
| ScreenGuard.registerWithoutEffect | 无视觉效果防护 | — |
| ScreenGuardConstants.RADIUS_DEFAULT | 默认半径常量 | 15(引用验证) |
| ScreenGuardConstants.TIME_DELAYED | 默认延迟常量 | 1000(引用验证) |
| ScreenGuard.getScreenGuardLogs | 查询日志 | maxCount=20 |
| ScreenGuard.unregister | 注销防护 | — |

**前置条件**：
1. 环境前置：App 已启动，处于前台
2. 状态前置：ScreenGuard 未初始化

**测试步骤**：
1. 调用 initSettings 初始化
   - **入参**：{enableCapture:false, enableRecord:false, trackingLog:true, displayScreenguardOverlayAndroid:true, timeAfterResume:TIME_DELAYED(1000)}
   - **预期中间状态**：_isInitialized=true
2. 调用 registerWithBlurView 激活模糊遮盖
   - **入参**：{radius:25}
   - **预期中间状态**：模糊遮盖层激活，截屏时显示模糊效果
3. 截屏验证模糊效果
   - **入参**：无
   - **预期中间状态**：截屏内容被模糊遮盖拦截
4. 调用 unregister 注销
   - **入参**：无
   - **预期中间状态**：遮盖移除
5. 调用 registerWithoutEffect 激活无视觉效果防护
   - **入参**：无
   - **预期中间状态**：隐私窗口模式开启（无遮盖闪现），截屏/录屏/多任务卡片一体拦截
6. 截屏验证无效果防护
   - **入参**：无
   - **预期中间状态**：截屏内容为系统灰色"隐私保护中"占位
7. 调用 getScreenGuardLogs 查询日志
   - **入参**：maxCount=20
   - **预期中间状态**：返回包含 blur 和 no-effect 动作的日志
8. 调用 unregister 注销
   - **入参**：无
   - **预期中间状态**：防护完全解除

**预期结果**：
1. registerWithBlurView(radius:25) 模糊效果正确显示
2. registerWithoutEffect 隐私模式一体生效，多任务卡片显示系统灰色占位
3. 日志记录 method 字段为 'blur' 和 'no-effect'
4. RADIUS_DEFAULT 和 TIME_DELAYED 常量值正确引用

**覆盖因子映射**：
| 因子编号 | 因子名称 | 本场景覆盖情况 |
|---------|---------|--------------|
| F5 | 页面生命周期阶段 | 步骤1 init → 步骤8 unregister |
| F8 | 反复拉起/关闭弹窗 | 步骤2 blur → 步骤4 unregister → 步骤5 no-effect → 步骤8 unregister |
| F10 | 多线程架构下反复创建销毁动画 | 步骤2-4 创建销毁模糊遮盖 → 步骤5-8 创建销毁无效果防护 |
| F32 | 接口入参取值 | radius=25, maxCount=20, displayScreenguardOverlayAndroid=true |
| F33 | 接口返回值 | 步骤7 日志返回值 method 字段验证 |

**优先级**：P0

### TC-3: 完整防护流程-图片遮盖（正常流）

**场景描述**：验证图片遮盖防护、Alignment 对齐、本地/网络图片源、截屏路径获取的完整流程。

**涉及 API 清单**：
| API/组件/Hook | 用途 | 参数取值 |
|--------------|------|---------|
| ScreenGuard.initSettings | 初始化 | {enableCapture:false, trackingLog:true, getScreenshotPath:true} |
| ScreenGuard.registerWithImage | 图片遮盖 | {source:{uri:localImgUri}, width:200, height:150, alignment:Alignment.center, top:0, left:0, bottom:0, right:0, backgroundColor:'#DB4437'} |
| ScreenGuardConstants.Alignment | 对齐常量 | center(4) |
| useSGScreenShot | 截屏事件监听 | listener callback |
| ScreenGuard.getScreenGuardLogs | 查询日志 | maxCount=10 |
| ScreenGuard.unregister | 注销防护 | — |

**前置条件**：
1. 环境前置：App 已启动，本地图片 sg_local.jpg 已通过 require 加载
2. 数据前置：localImgUri = Image.resolveAssetSource(require('./sg_local.jpg')).uri
3. 状态前置：ScreenGuard 未初始化

**测试步骤**：
1. 调用 initSettings 初始化
   - **入参**：{enableCapture:false, enableRecord:false, trackingLog:true, getScreenshotPath:true, displayScreenGuardOverlay:true}
   - **预期中间状态**：_isInitialized=true
2. 调用 registerWithImage 激活图片遮盖（本地图片，居中对齐）
   - **入参**：{source:{uri:localImgUri}, width:200, height:150, alignment:Alignment.center(4), top:0, left:0, bottom:0, right:0, backgroundColor:'#DB4437'}
   - **预期中间状态**：图片遮盖层激活，截屏时显示指定图片
3. 截屏验证图片遮盖
   - **入参**：无
   - **预期中间状态**：onScreenShotCaptured 触发，screenshotData={path,name,type}
4. 验证截图文件路径
   - **入参**：无
   - **预期中间状态**：path 为沙箱 cache 目录路径，文件存在
5. 调用 unregister 注销
   - **入参**：无
   - **预期中间状态**：图片遮盖移除
6. 调用 registerWithImage 激活网络图片遮盖（alignment: topLeft）
   - **入参**：{source:{uri:'https://example.com/test.png'}, width:100, height:100, alignment:Alignment.topLeft(0)}
   - **预期中间状态**：网络图片遮盖激活
7. 调用 getScreenGuardLogs 查询日志
   - **入参**：maxCount=10
   - **预期中间状态**：返回含 image 动作的日志
8. 调用 unregister 注销
   - **入参**：无
   - **预期中间状态**：防护解除

**预期结果**：
1. 本地图片遮盖正确显示，alignment=center 居中
2. 网络图片遮盖正确加载显示，alignment=topLeft 左上对齐
3. 截图文件保存到沙箱 cache，path/name/type 字段完整
4. 日志 method 字段为 'image'
5. Alignment.center(4) 和 Alignment.topLeft(0) 对齐效果正确

**覆盖因子映射**：
| 因子编号 | 因子名称 | 本场景覆盖情况 |
|---------|---------|--------------|
| F5 | 页面生命周期阶段 | 步骤1 init → 步骤8 unregister |
| F8 | 反复拉起/关闭弹窗 | 步骤2 image → 步骤5 unregister → 步骤6 image → 步骤8 unregister |
| F20 | 保存文件 | 步骤1 getScreenshotPath=true，步骤3-4 截图文件验证 |
| F22 | 文件格式 | 步骤2 本地 jpg，步骤6 网络 png |
| F24 | 资源文件读取路径 | 步骤2 本地 require，步骤6 网络 URL |
| F25 | 媒体资源-图片 | jpg ✅, png ✅ |
| F32 | 接口入参取值 | alignment: center(4)/topLeft(0), width/height/top/left/bottom/right/backgroundColor |
| F33 | 接口返回值 | 步骤7 日志返回值验证 |
| F36 | 组件边界尺寸 | width=200/100, height=150/100 |

**优先级**：P0

### TC-4: 异常流-未初始化与非法入参（异常流）

**场景描述**：验证未初始化时调用各接口的守卫拦截、非法入参的 reject 处理、边界值错误。

**涉及 API 清单**：
| API/组件/Hook | 用途 | 参数取值 |
|--------------|------|---------|
| ScreenGuard.register | 未初始化时调用 | {backgroundColor:'#FF0000'} |
| ScreenGuard.registerWithBlurView | 非法 radius | {radius:0}, {radius:-1}, {radius:NaN} |
| ScreenGuard.registerWithImage | 非法参数 | {source:{uri:''},width:100,height:100}, {source:{uri:'...'},width:0,height:100}, {alignment:9} |
| ScreenGuard.unregister | 未初始化时调用 | — |
| ScreenGuard.getScreenGuardLogs | 非法 maxCount | maxCount=0, maxCount=-1, maxCount=1000001 |
| ScreenGuard.initSettings | 默认无参 | — |
| ScreenGuardConstants.BLACK_COLOR | 默认黑色常量 | '#000000'(引用验证) |

**前置条件**：
1. 环境前置：App 已启动
2. 状态前置：ScreenGuard 未初始化（_isInitialized=false）

**测试步骤**：
1. 未初始化时调用 register
   - **入参**：{backgroundColor:'#FF0000'}
   - **预期中间状态**：Promise reject，错误信息 'ScreenGuard is not initialized. Please call initSettings() first!'
2. 未初始化时调用 unregister
   - **入参**：无
   - **预期中间状态**：Promise reject，错误信息同上
3. 未初始化时调用 getScreenGuardLogs
   - **入参**：maxCount=10
   - **预期中间状态**：Promise reject，错误信息同上
4. 调用 initSettings() 无参初始化
   - **入参**：无（使用 ScreenGuardDefaultSettings）
   - **预期中间状态**：_isInitialized=true，使用全部默认值
5. 调用 registerWithBlurView({radius:0})
   - **入参**：{radius:0}
   - **预期中间状态**：Promise reject，'radius must bigger than 1!'
6. 调用 registerWithBlurView({radius:-1})
   - **入参**：{radius:-1}
   - **预期中间状态**：Promise reject
7. 调用 registerWithImage({source:{uri:''},width:100,height:100})
   - **入参**：source.uri 为空字符串
   - **预期中间状态**：Promise reject，'uri must not be empty!'
8. 调用 registerWithImage({source:{uri:'https://x.com/i.png'},width:0,height:100})
   - **入参**：width=0
   - **预期中间状态**：Promise reject，'width of image must bigger than 0!'
9. 调用 registerWithImage({source:{uri:'https://x.com/i.png'},width:100,height:100,alignment:9})
   - **入参**：alignment=9（超出 0-8 范围）
   - **预期中间状态**：Promise reject，'alignment must be in range from 0 -> 8 only'
10. 调用 getScreenGuardLogs(0)
    - **入参**：maxCount=0
    - **预期中间状态**：Promise reject，'maxCount must be >= 1!'
11. 调用 getScreenGuardLogs(1000001)
    - **入参**：maxCount=1000001
    - **预期中间状态**：Promise reject，'maxCount must be <= 1000000!'

**预期结果**：
1. 未初始化时所有接口被守卫拦截，返回 reject
2. 非法 radius(0/负值) 正确 reject
3. 空 uri 正确 reject
4. width=0 正确 reject
5. alignment=9 正确 reject
6. maxCount=0/>1000000 正确 reject
7. 所有 reject 不导致崩溃，UI 保持稳定
8. BLACK_COLOR 常量值为 '#000000'

**覆盖因子映射**：
| 因子编号 | 因子名称 | 本场景覆盖情况 |
|---------|---------|--------------|
| F1 | 连续点击 | 步骤1-3 连续调用多个接口 |
| F5 | 页面生命周期阶段 | 步骤1-3 未初始化 → 步骤4 初始化 |
| F32 | 接口入参取值 | 非法值：radius=0/-1, uri='', width=0, alignment=9, maxCount=0/1000001 |
| F33 | 接口返回值 | 验证 reject 返回值与错误信息 |
| F34 | 特殊字符 | 步骤7 空 uri 字符串 |
| F36 | 组件边界尺寸 | width=0 边界值 |

**优先级**：P0

### TC-5: 边界流-生命周期/前后台/高频操作（边界流）

**场景描述**：验证前后台切换、小窗恢复、锁屏解锁、快速操作、高频事件等极端场景下的防护稳定性。

**涉及 API 清单**：
| API/组件/Hook | 用途 | 参数取值 |
|--------------|------|---------|
| ScreenGuard.initSettings | 初始化 | {enableCapture:true, enableRecord:true, trackingLog:true, limitCaptureEvtCount:3, timeAfterResume:0} |
| ScreenGuard.register | 纯色遮盖 | {backgroundColor:'#000'} |
| ScreenGuard.registerWithBlurView | 模糊遮盖 | {radius:50} |
| ScreenGuardConstants.SCREENSHOT_EVT | 截屏事件名 | 'onScreenShotCaptured'(引用验证) |
| ScreenGuardConstants.SCREEN_RECORDING_EVT | 录屏事件名 | 'onScreenRecordingCaptured'(引用验证) |
| ScreenGuardConstants.SCREEN_GUARD_EVT | 防护状态事件名 | 'onScreenGuardEvt'(引用验证) |
| ScreenGuard.getScreenGuardLogs | 大量日志 | maxCount=1000 |
| ScreenGuard.unregister | 注销 | — |
| useSGScreenShot | 高频事件监听 | listener callback |
| useSGScreenRecord | 录屏事件监听 | listener callback |

**前置条件**：
1. 环境前置：App 已启动，处于前台，设备支持锁屏/小窗
2. 状态前置：ScreenGuard 未初始化

**测试步骤**：
1. 调用 initSettings 初始化（含边界配置）
   - **入参**：{enableCapture:true, enableRecord:true, trackingLog:true, limitCaptureEvtCount:3, timeAfterResume:0}
   - **预期中间状态**：_isInitialized=true，enableCapture=true（放行截屏），enableRecord=true（放行录屏），limitCaptureEvtCount=3（忽略前2张）
2. 调用 register 激活纯色遮盖
   - **入参**：{backgroundColor:'#000'}（3-digit hex 边界值）
   - **预期中间状态**：遮盖层激活
3. 按 Home 键切后台
   - **入参**：无
   - **预期中间状态**：多任务卡片不泄露内容（系统灰色占位）
4. 切回前台
   - **入参**：无
   - **预期中间状态**：防护状态恢复，timeAfterResume=0 无闪现
5. 进入小窗模式
   - **入参**：无
   - **预期中间状态**：页面进入小窗
6. 恢复全屏
   - **入参**：无
   - **预期中间状态**：页面正常渲染，无白屏（僵尸引擎），防护状态正确
7. 锁屏
   - **入参**：无
   - **预期中间状态**：防护状态保持
8. 解锁屏幕
   - **入参**：无
   - **预期中间状态**：防护状态恢复
9. 快速交替执行 register/unregister 10 次
   - **入参**：交替 {backgroundColor:'#000'} 和无参
   - **预期中间状态**：无崩溃，最终状态一致
10. 高频触发截屏事件（模拟 120 次/秒，持续 5 秒）
    - **入参**：无
    - **预期中间状态**：useSGScreenShot listener 接收全部事件，无丢失/乱序
11. 调用 getScreenGuardLogs(1000) 查询大量日志
    - **入参**：maxCount=1000
    - **预期中间状态**：返回最多 1000 条日志，数据完整
12. 调用 unregister 注销
    - **入参**：无
    - **预期中间状态**：防护解除，事件监听清理

**预期结果**：
1. enableCapture=true 时截屏放行但事件仍触发
2. limitCaptureEvtCount=3 时忽略前 2 张截屏，第 3 张起每张都发事件
3. timeAfterResume=0 时回前台无遮盖闪现
4. backgroundColor='#000'（3-digit hex）正确解析为黑色
5. 前后台切换/小窗恢复/锁屏解锁后防护状态正确
6. 快速交替 register/unregister 无崩溃/状态竞争
7. 高频事件不丢失/乱序
8. 大量日志查询返回完整
9. SCREENSHOT_EVT/SCREEN_RECORDING_EVT/SCREEN_GUARD_EVT 常量值正确

**覆盖因子映射**：
| 因子编号 | 因子名称 | 本场景覆盖情况 |
|---------|---------|--------------|
| F1 | 连续点击 | 步骤9 快速交替 10 次 |
| F3 | 滑动返回手势不抬起手指 | 步骤3-4 前后台切换（类似手势中断） |
| F5 | 页面生命周期阶段 | 步骤1-12 完整生命周期 |
| F7 | 小窗模式页面隐藏恢复 | 步骤5-6 小窗恢复 |
| F8 | 反复拉起/关闭弹窗 | 步骤9 快速交替 register/unregister |
| F10 | 多线程架构下反复创建销毁动画 | 步骤9 快速创建销毁遮盖 |
| F16 | 屏幕解锁状态 | 步骤7-8 锁屏解锁 |
| F20 | 保存文件 | 步骤1 trackingLog=true |
| F32 | 接口入参取值 | enableCapture=true, enableRecord=true, limitCaptureEvtCount=3, timeAfterResume=0, backgroundColor='#000'(3-digit), radius=50, maxCount=1000 |
| F35 | 字符大小写 | backgroundColor='#000'(3-digit hex 边界) |
| F37 | 大数据量流式请求消息收发 | 步骤11 maxCount=1000 |
| F41 | 消息队列 | 步骤10 高频 120 次/秒 |

**优先级**：P0

---

## 十、改进建议

> **必须回溯前序章节的全部缺失项与场景，确保无遗漏**。每条建议须标注回溯来源（缺失项/SC编号/TC编号）。

### 10.1 按 P0-P3 分级的改进建议

| 优先级 | 改进建议 | 回溯来源 | 涉及因子 | 涉及场景 |
|--------|---------|---------|---------|---------|
| P0 | 新增 limitCaptureEvtCount 参数测试用例，覆盖 null/0/1/N/负值全部取值 | 缺失项P0-1 / SC-20 / TC-5 | F32 接口入参取值 | SC-20, TC-5 |
| P0 | 新增 displayScreenguardOverlayAndroid=false 时 register/registerWithBlurView/registerWithImage 降级为 registerWithoutEffect 的验证 | 缺失项P0-1 / SC-20 | F32 接口入参取值 | SC-20 |
| P0 | 新增 enableRecord=true 时录屏放行但截屏拦截的细粒度行为验证 | 缺失项P0-1 / SC-20 | F32 接口入参取值 | SC-20, TC-5 |
| P0 | 新增小窗模式隐藏恢复测试，验证无白屏（僵尸引擎） | 缺失项P0-2 / SC-5 / TC-5 | F7 小窗模式页面隐藏恢复 | SC-5, TC-5 |
| P0 | 新增锁屏/解锁状态测试，验证 setWindowPrivacyMode 状态与 timeAfterResume 恢复 | 缺失项P0-3 / SC-11 / TC-5 | F16 屏幕解锁状态 | SC-11, TC-5 |
| P0 | 新增连续点击测试，验证快速交替 register/unregister 状态竞争 | 缺失项P0-4 / SC-1 / TC-5 | F1 连续点击 | SC-1, TC-5 |
| P1 | 补全 Alignment 枚举 9 个值(0-8)的逐一测试 | 缺失项P1-1 / SC-20 / TC-3 | F32 接口入参取值 | SC-20, TC-3 |
| P1 | 补全 radius 边界值测试：15(默认)/<15(warn)/50/>50(warn)/负值/NaN | 缺失项P1-1 / SC-20 | F32 接口入参取值 | SC-20 |
| P1 | 补全图片格式测试：png/bmp/webp/tiff/heic/jpeg + base64 data URI + blob URL | 缺失项P1-2 / SC-15 / SC-18 | F25 媒体资源-图片, F22 文件格式 | SC-15, SC-18, TC-3 |
| P1 | 新增滑动返回半截手势取消时资源释放验证 | 缺失项P1-3 / SC-2 | F3 滑动返回手势不抬起手指 | SC-2 |
| P1 | 新增快速反复 register/unregister 动画时序与状态竞争验证 | 缺失项P1-4 / SC-6 / TC-5 | F8 反复拉起/关闭弹窗 | SC-6, TC-5 |
| P1 | 新增 unmount/前后台切换/页面跳转返回时事件监听注销与恢复验证 | 缺失项P1-5 / SC-3 / TC-1 | F5 页面生命周期阶段 | SC-3, TC-1 |
| P1 | 新增 getScreenshotPath=true 时截图文件保存验证（沙箱路径/文件存在/大小） | 缺失项P1-6 / SC-14 / TC-1 | F20 保存文件 | SC-14, TC-1, TC-3 |
| P1 | 新增 URI/颜色字符串特殊字符注入测试 | 缺失项P1-7 / SC-22 | F34 特殊字符 | SC-22 |
| P1 | 新增超长路径文件(>255字节) URI 测试 | 缺失项P1-8 / SC-16 | F23 超长路径文件 | SC-16 |
| P2 | 新增快速反复 mount/unmount 带遮盖组件的内存泄漏 Profiler 验证 | 缺失项P2-1 / SC-8 | F10 多线程架构下反复创建销毁动画 | SC-8 |
| P2 | 新增折叠屏展开/折叠/悬停时遮盖定位验证 | 缺失项P2-2 / SC-12 | F17 屏幕展开状态 | SC-12 |
| P2 | 新增深色/浅色模式切换时遮盖颜色验证 | 缺失项P2-3 / SC-13 | F18 深色模式状态 | SC-13 |
| P2 | 新增单实例/多实例启动模式验证 | 缺失项P2-4 / SC-4 | F6 页面启动模式 | SC-4 |
| P2 | 新增多实例切换+遮盖属性变化验证 | 缺失项P2-5 / SC-7 | F9 多实例切换时触发非测量属性变化 | SC-7 |
| P2 | 新增 debug/release 双模式构建验证 | 缺失项P2-6 / SC-9 | F14 编译模式 | SC-9 |
| P2 | 新增 --OhosTest/--OhosSdk/-fPIC 编译参数验证 | 缺失项P2-7 / SC-10 | F15 编译参数 | SC-10 |
| P2 | 新增 width/height=0/负值/超出屏幕边界验证 | 缺失项P2-8 / SC-24 / TC-4 | F36 组件边界尺寸 | SC-24, TC-4 |
| P2 | 新增 getScreenGuardLogs(1000) 大量日志性能与完整性验证 | 缺失项P2-9 / SC-25 / TC-5 | F37 大数据量流式请求消息收发 | SC-25, TC-5 |
| P2 | 新增高频截屏事件(120次/秒)压测验证 | 缺失项P2-10 / SC-26 / TC-5 | F41 消息队列 | SC-26, TC-5 |
| P2 | 新增 rawfile/沙箱路径×图片格式组合验证 | 缺失项P2-11 / SC-17 | F24 资源文件读取路径 | SC-17 |
| P3 | 补全 jpeg/png/bmp/webp/tiff/heic 格式作为图片源测试 | 缺失项P3-1 / SC-15 | F22 文件格式 | SC-15 |
| P3 | 补全 apng/webp(动画)/avif(动画)动图格式测试 | 缺失项P3-2 / SC-19 | F29 媒体资源-动画&动图 | SC-19 |
| P3 | 补全小写/混合大小写 hex 颜色测试 | 缺失项P3-3 / SC-23 / TC-5 | F35 字符大小写 | SC-23, TC-5 |
| P3 | 新增返回值显式断言与 method 字段验证 | 缺失项P3-4 / SC-21 / TC-1 | F33 接口返回值 | SC-21, TC-1 |

### 10.2 场景回溯核对表

> 逐一核对第八章每张 SC 卡片与第九章每条 TC 用例是否均在本章有对应改进建议或落实结论。

| 场景编号 | 场景名称 | 来源章节 | 本章对应建议 | 状态 |
|---------|---------|---------|------------|------|
| SC-1 | 连续点击防护按钮状态竞争测试 | 八 | P0 改进建议（缺失项P0-4） | 待补充 |
| SC-2 | 滑动返回半截手势资源释放测试 | 八 | P1 改进建议（缺失项P1-3） | 待补充 |
| SC-3 | 页面生命周期完整验证 | 八 | P1 改进建议（缺失项P1-5） | 待补充 |
| SC-4 | 页面启动模式验证 | 八 | P2 改进建议（缺失项P2-4） | 待补充 |
| SC-5 | 小窗模式隐藏恢复验证 | 八 | P0 改进建议（缺失项P0-2） | 待补充 |
| SC-6 | 反复拉起关闭遮盖层验证 | 八 | P1 改进建议（缺失项P1-4） | 待补充 |
| SC-7 | 多实例切换非测量属性变化 | 八 | P2 改进建议（缺失项P2-5） | 待补充 |
| SC-8 | 反复创建销毁遮盖动画内存验证 | 八 | P2 改进建议（缺失项P2-1） | 待补充 |
| SC-9 | Debug/Release 编译模式验证 | 八 | P2 改进建议（缺失项P2-6） | 待补充 |
| SC-10 | 编译参数验证 | 八 | P2 改进建议（缺失项P2-7） | 待补充 |
| SC-11 | 屏幕解锁状态防护验证 | 八 | P0 改进建议（缺失项P0-3） | 待补充 |
| SC-12 | 折叠屏展开折叠验证 | 八 | P2 改进建议（缺失项P2-2） | 待补充 |
| SC-13 | 深色模式遮盖验证 | 八 | P2 改进建议（缺失项P2-3） | 待补充 |
| SC-14 | 截图文件保存验证 | 八 | P1 改进建议（缺失项P1-6） | 待补充 |
| SC-15 | 图片格式全量验证 | 八 | P1/P3 改进建议（缺失项P1-2/P3-1） | 待补充 |
| SC-16 | 超长路径文件验证 | 八 | P1 改进建议（缺失项P1-8） | 待补充 |
| SC-17 | 资源文件读取路径全量验证 | 八 | P2 改进建议（缺失项P2-11） | 待补充 |
| SC-18 | 图片媒体资源全格式验证 | 八 | P1 改进建议（缺失项P1-2） | 待补充 |
| SC-19 | 动图类型验证 | 八 | P3 改进建议（缺失项P3-2） | 待补充 |
| SC-20 | 接口入参全量取值验证 | 八 | P0 改进建议（缺失项P0-1/P1-1） | 待补充 |
| SC-21 | 接口返回值与回调验证 | 八 | P3 改进建议（缺失项P3-4） | 待补充 |
| SC-22 | 特殊字符验证 | 八 | P1 改进建议（缺失项P1-7） | 待补充 |
| SC-23 | 颜色大小写验证 | 八 | P3 改进建议（缺失项P3-3） | 待补充 |
| SC-24 | 组件边界尺寸验证 | 八 | P2 改进建议（缺失项P2-8） | 待补充 |
| SC-25 | 大数据量日志验证 | 八 | P2 改进建议（缺失项P2-9） | 待补充 |
| SC-26 | 高频事件压测 | 八 | P2 改进建议（缺失项P2-10） | 待补充 |
| TC-1 | 完整防护流程-纯色遮盖（正常流） | 九 | P1 改进建议（缺失项P1-5/P1-6） | 待补充 |
| TC-2 | 完整防护流程-模糊遮盖与无效果防护（正常流） | 九 | P0 改进建议（缺失项P0-1） | 待补充 |
| TC-3 | 完整防护流程-图片遮盖（正常流） | 九 | P1 改进建议（缺失项P1-1/P1-2） | 待补充 |
| TC-4 | 异常流-未初始化与非法入参（异常流） | 九 | P2 改进建议（缺失项P2-8） | 待补充 |
| TC-5 | 边界流-生命周期/前后台/高频操作（边界流） | 九 | P0 改进建议（缺失项P0-2/P0-3/P0-4） | 待补充 |

### 10.3 总体改进方向

1. **补全 P0 缺失因子对应场景落地**：优先实现 SC-1(连续点击)、SC-5(小窗恢复)、SC-11(锁屏解锁)、SC-20(limitCaptureEvtCount/displayScreenguardOverlayAndroid=false/enableRecord=true) 五个 P0 级场景卡片，并整合到 TC-5 边界流用例中。
2. **补齐 demo 断言逻辑**：当前 demo 仅通过 run 函数捕获 resolve/reject 并日志显示，缺乏显式断言。建议在 compareDemo 中增加自动化断言（如验证返回值字段完整性、遮盖状态一致性）。
3. **补全 Alignment 枚举与 radius 边界值测试**：在 demo 中新增 Alignment 9 值循环测试和 radius 边界值（15/<15/50/>50/负值/NaN）测试。
4. **补全图片格式覆盖**：准备 png/bmp/webp/tiff/heic 格式测试资源，在 demo 中逐格式测试 registerWithImage。
5. **文档补全**：README `## 接口说明` 应补充 ScreenGuardImageDataObject 属性表（含 width/height/defaultSource/backgroundColor）、ScreenGuardLogEntry 字段说明、BLACK_COLOR 常量，消除 3.1/3.3 中的文档缺失项。
6. **新增 rawfile/沙箱路径测试**：在 demo 中增加从 rawfile 和沙箱目录加载图片遮盖的用例，验证路径×格式组合。
7. **新增生命周期/前后台/小窗/锁屏测试**：在 demo 中增加系统状态变化时的防护状态验证用例。
8. **新增高频事件压测**：在 demo 中增加模拟高频截屏事件的压测用例，验证事件监听稳定性。
