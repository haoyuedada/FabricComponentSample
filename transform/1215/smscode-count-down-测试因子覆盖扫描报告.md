# react-native-smscode-count-down 测试因子覆盖扫描报告

> 报告日期：2026-12-15
> 库名称：react-native-smscode-count-down（@react-native-ohos/react-native-smscode-count-down，版本：0.1.19-alpha.1）
> Demo 路径：D:\download\rntdemo\react-native-smscode-count-down\example\cptf\demo
> 文档链接：https://gitcode.com/CPF-RN/rntpc_react-native-smscode-count-down/tree/master
> 扫描方法：以库源码 `src/`（含 `types.ts` / `CountDownButton.harmony.tsx` / `CountDownButton.js`）为 API ground truth，结合 README 文档与 demo 源码（11 个场景页）+ 仓库配套 CPTF 自动化用例（16 个用例）逐因子交叉比对。

---

## 〇、库定位说明（影响大量因子的适用性判定）

本库为 **纯 JS/TS UI 组件库**（README 明确："js-only 组件库（零原生代码、零鸿蒙系统 API 调用）"，`package.json` `dependencies: {}`，无任何原生依赖 / CMakeLists / PackageProvider）。

- 公开 API 仅 1 个组件 `CountDownButton` + 1 个控制函数 `shouldStartCountting(boolean)`，共 **10 个 props**、**3 个回调**，无静态方法、无原生命令、无常量/枚举导出。
- 组件本质：一个可点击按钮，点击后启动基于绝对时间戳的 `setInterval` 每秒递减倒计时，结束恢复。
- 因此：所有涉及 **媒体（图片/视频/音频/动画资源）、文件读写、网络协议（SSL/HTTP/Scheme）、消息队列、视频通话、多指手势、弹窗、折叠屏** 等因子均**不适用**，下文逐一注明理由，绝不跳过。

---

## 一、总体结论

| 维度 | 结论 |
| --- | --- |
| 测试因子覆盖数 | 10 / 41（其余 31 项不适用） |
| 已覆盖（✅） | 2（F5 页面生命周期、F9 多实例非测量属性） |
| 部分覆盖（⚠️） | 6（F1 连续点击、F14 编译模式、F15 编译参数、F32 入参取值、F33 返回值/回调、F34 特殊字符） |
| 未覆盖（❌） | 2（F18 深色模式、F36 组件边界尺寸） |
| 不适用（➖） | 31 |
| 枚举取值展开覆盖 | 仅 F34 适用；当前仅覆盖 emoji/组合 emoji 子集，其余全量缺失 |
| 组合覆盖 | 关键组合 enable×倒计时态、textStyle×倒计时中切换、timerCount×timerActiveTitle 多数覆盖；enable 倒计时中动态翻转、shouldStartCountting 重复调用幂等未显式覆盖 |
| 边界值覆盖 | timerCount 覆盖 1/-5/3600/默认60；缺 0/NaN/Infinity/浮点；enable 覆盖 true/false/undefined/1/0；缺其他数字/字符串；尺寸边界 0/负/超屏全缺 |
| props 级覆盖（源码∩文档∩demo） | **10/10（100%）** —— 10 个 props 在 demo 中均有实际使用 |

---

## 二、测试因子逐项扫描表（41 行，一行不漏）

| # | 因子名称 | 适用性 | 覆盖度 | 证据/缺失说明 |
|---|---------|--------|--------|-------------|
| 1 | 连续点击 | 涉及 | ⚠️ 部分 | CPTF 用例 `003-disabled-while-counting`（追加点击验证）+ `helpers/sms-countdown-base.ts` 的 `observeCountdownCycle(elementForExtraClick)` 在倒计时中对按钮追加点击，验证被锁定无重复 onClick；但**无「空闲态快速连点双击」防抖/状态竞争**显式用例。源码 `CountDownButton.harmony.tsx:170-175` 通过 `counting/selfEnable` 双重门控。 |
| 2 | 多指操作 | 不适用 | ➖ | 纯按钮组件，无捏合/多指滑动/缩放能力。 |
| 3 | 滑动返回手势不抬起手指 | 不适用 | ➖ | 无 WebView/surfacebuffer 等需在手势取消时释放的原生资源。 |
| 4 | 拖动视频进度条 | 不适用 | ➖ | 无视频/播放器能力。 |
| 5 | 页面生命周期阶段 | 涉及 | ✅ 已覆盖 | CPTF `011-page-exit-during-countdown`（倒计时中 unmount→重进无残留/timerEnd 不泄漏）、`012-repeated-nav-stress`（5 轮反复 mount/unmount）、`017-background-foreground`（后台/前台切换倒计时自愈）；demo shell `index.tsx` 经 `demo_list`→`countdown_demo_root` 导航。 |
| 6 | 页面启动模式 | 不适用 | ➖ | 组件库不控制页面路由/启动模式；demo 宿主为单实例 RNTester 式列表，无单/多/指定实例启动配置。 |
| 7 | 小窗模式页面隐藏恢复 | 不适用 | ➖ | 纯 JS UI，无 NativeSurface/引擎释放导致的僵尸引擎风险；小窗恢复属宿主容器行为，非本库测试范围。 |
| 8 | 反复拉起/关闭弹窗 | 不适用 | ➖ | 本库不提供 Modal/弹窗能力。 |
| 9 | 多实例切换时触发非测量属性变化 | 涉及 | ✅ 已覆盖 | demo `009_multi_instance_page.tsx:64-80` 实例 B 倒计时中切换 `textStyle`（非测量属性 16号↔28号），验证属性变化命中实例、不重启、实例 A 不受影响；CPTF `013-multi-instance-nonmeasured` 固化。 |
| 10 | 多线程架构下反复创建销毁动画 | 不适用 | ➖ | 组件无动画对象；mount/unmount 稳定性已在 F5（012 反复进出压力）覆盖，非动画析构场景。 |
| 11 | 多个动画同时播放 | 不适用 | ➖ | 无动画能力（仅 Pressable 按压 opacity 反馈，非并发动效）。 |
| 12 | 多水印重叠 | 不适用 | ➖ | 无水印/叠加层。 |
| 13 | 音视频播放中断继续播放 | 不适用 | ➖ | 无音视频播放。 |
| 14 | 编译模式 | 涉及 | ⚠️ 部分 | 仓库存在 `buildEnv.sh`（`BUILD_PKG_DIR=example`、`BUILD_SAMPLE_DIR=example/harmony`）与 harmony 宿主工程，具备 debug/release 构建基础；但 demo 未提供**debug 与 release 两模式均验证**的显式用例/脚本区分。 |
| 15 | 编译参数 | 涉及 | ⚠️ 部分 | 同上，构建基础设施存在；未见 `--OhosTest`/`--OhosSdk`/`-fPIC` 等关键编译参数的显式覆盖说明。 |
| 16 | 屏幕解锁状态 | 不适用 | ➖ | 纯 JS UI，无锁屏专属资源；锁屏/解锁对倒计时的等价影响（时间推进自愈）已由 `017` 后台/前台用例间接覆盖。 |
| 17 | 屏幕展开状态 | 不适用 | ➖ | 组件无折叠/展开/悬停专属逻辑，布局由 RN 响应式处理。 |
| 18 | 深色模式状态 | 涉及 | ❌ 未覆盖 | 组件颜色来源为 `textStyle.color`（缺省 blue）/ `disableColor`（缺省 gray），**未使用 useColorScheme/Appearance**；demo 无深色/浅色切换用例（无 useColorScheme、无主题切换）。 |
| 19 | 视频通话 | 不适用 | ➖ | 无音视频通话。 |
| 20 | 保存文件 | 不适用 | ➖ | 无文件读写/保存能力。 |
| 21 | 拷贝文件 | 不适用 | ➖ | 无文件操作。 |
| 22 | 文件格式 | 不适用 | ➖ | 无文件读写。 |
| 23 | 超长路径文件 | 不适用 | ➖ | 无文件系统访问。 |
| 24 | 资源文件读取路径 | 不适用 | ➖ | 无 rawfile/沙箱资源读取。 |
| 25 | 媒体资源-图片 | 不适用 | ➖ | 无图片渲染。 |
| 26 | 媒体资源-视频 | 不适用 | ➖ | 无视频。 |
| 27 | 视频编解码方式 | 不适用 | ➖ | 无视频编解码。 |
| 28 | 媒体资源-音频 | 不适用 | ➖ | 无音频。 |
| 29 | 媒体资源-动画&动图 | 不适用 | ➖ | 无文件型/矢量/JSON/序列帧动画资源。 |
| 30 | json 动画的参数不赋值 | 不适用 | ➖ | 无 lottie/json 动画。 |
| 31 | 动画资源遮罩链首图层 td 标记 | 不适用 | ➖ | 无 lottie/遮罩动画。 |
| 32 | 接口入参取值 | 涉及 | ⚠️ 部分 | 已覆盖：timerCount(60默认/6/10/8/5/1/-5/3600)、enable(undefined/1/0/true/false)、timerActiveTitle([a,b]/[a]/[])、timerTitle(默认/自定义/emoji)、disableColor、style、textStyle、timerEnd、executeFunc、onClick；**缺失**：timerCount=0(显式)/NaN/Infinity/浮点/负零、timerTitle=""空串、timerActiveTitle=[a,b,c]三段/非数组、enable=其他数字(2,-1)/truthy字符串。详见第六、七章。 |
| 33 | 接口返回值 | 涉及 | ⚠️ 部分 | 回调覆盖良好：onClick、timerEnd、executeFunc 三回调在 demo 全有使用，timerEnd「恰一次」由 CPTF 004/011/014/017 计数验证；但 `shouldStartCountting` 返回值为 void，"返回值检查"维度 N/A；**缺失**：onClick 内同步/异步抛错、executeFunc 传非函数病态输入（README 遗留问题）、重复调用 shouldStartCountting(true) 幂等显式用例。 |
| 34 | 特殊字符 | 涉及 | ⚠️ 部分 | demo `011_special_chars_page.tsx` 覆盖 emoji（📧😀🎉）与组合 emoji（👨‍👩‍👧‍👦 ZWJ 序列）；**缺失**：控制字符(\n\t\r\0)、零宽字符(\u200b 等)、RTL(阿拉伯文)、CJK(中/日/韩)、SQL 注入字符、全角/不间断空格、特殊符号集。详见第四章 F34 展开。 |
| 35 | 字符大小写 | 不适用 | ➖ | 无 SQL/查询能力。 |
| 36 | 组件边界尺寸 | 涉及 | ❌ 未覆盖 | demo 仅用默认 120×44 与自定义 200×56（`shared.tsx:183-188` customContainer）；**无** width/height=0、负值、超出屏幕、超大尺寸用例。 |
| 37 | 大数据量流式请求消息收发 | 不适用 | ➖ | 无网络/消息切片能力。 |
| 38 | Scheme 跳转协议 | 不适用 | ➖ | 无跳转/链接能力。 |
| 39 | SSL 自定义证书/双向认证 | 不适用 | ➖ | 无网络请求。 |
| 40 | Http/Https 报文 | 不适用 | ➖ | 无 HTTP 能力（demo 006 的"异步请求"为 `setTimeout` 模拟，非真实 HTTP）。 |
| 41 | 消息队列 | 不适用 | ➖ | 无消息/事件队列（120次/秒压测不适用；高频点击归入 F1）。 |

---

## 三、源码-文档-Demo 三方交叉比对

> 以 `src/types.ts` 的 `CountDownButtonProps`（10 props）与 `CountDownButton.harmony.tsx` / `CountDownButton.js` 实现为 ground truth，对照 README 文档与 demo 使用。

### 3.1 已实现但文档未体现且 demo 未覆盖（🔴 重点缺失）

| 组件/模块 | 属性名 | 类型 | 源码位置 | 文档 | Demo | 说明 |
|-----------|--------|------|---------|------|------|------|
| — | — | — | — | — | — | 无。10 个 props 文档全部记载、demo 全部使用，无"已实现但双缺"项。 |

### 3.2 已实现、文档有但 demo 未覆盖（⚠️ 缺测试）

| 组件/模块 | 属性名 | 类型 | 源码位置 | 文档 | Demo | 说明 |
|-----------|--------|------|---------|------|------|------|
| — | — | — | — | — | — | 无。所有 props 在 demo 均有使用；缺的是"取值/边界"，非"属性是否使用"。 |

> 注：属性维度无缺失，但"取值维度"存在缺口，见第四章 F32 / 第六章边界值。

### 3.3 已实现、demo 有但文档未体现（ℹ️ 文档需补充）

| 组件/模块 | 属性名 | 类型 | 源码位置 | 文档 | Demo | 说明 |
|-----------|--------|------|---------|------|------|------|
| — | — | — | — | — | — | 无。文档与实现逐项对齐。 |

### 3.4 文档有但源码未实现（⚠️ 文档过时或未移植）

| 组件/模块 | 属性名 | 文档描述 | 源码搜索结果 | 说明 |
|-----------|--------|---------|------------|------|
| — | — | — | — | 无。文档"接口说明"表 10 props + 3 回调 + shouldStartCountting 均在源码实现。 |

> 备注（非缺失，属实现差异，README 已声明）：`CountDownButton.harmony.tsx` 为 React 19 函数组件，上游 `_shouldStartCountting` 实例方法无法经 ref 访问；`executeFunc` 用 `typeof` 类型守卫而非上游真值检查。均为已文档化的可接受差异。

### 3.5 全量 API 覆盖总览

| 组件/模块 | 属性总数 | 源码有 | 文档有 | Demo有 | 完全覆盖率 |
|-----------|---------|--------|--------|--------|-----------|
| CountDownButton props | 10 | 10 | 10 | 10 | 100%（属性维度） |
| 事件回调 | 3 | 3 | 3 | 3 | 100% |
| 控制函数 shouldStartCountting | 1 | 1 | 1 | 1（true 多页 / false：004、006） | 100% |
| 静态方法 | 0 | 0 | 0 | 0 | — |
| 常量/枚举 | 0 | 0 | 0 | 0 | — |

> 结论：**属性/回调/函数维度 100% 覆盖**；差距集中在"取值等价类、边界值、特殊字符全量、尺寸边界、深色模式、编译模式"等**深度维度**。

---

## 四、枚举取值展开明细

> 本库不涉及媒体/文件/HTTP，故 F22/F25/F26/F27/F28/F29/F40 全量清单整体"不支持/不适用"。为符合"逐取值列出"要求，仍列出并统一标注。

### 因子22-文件格式（F22 全量）
| 类别 | 取值 | 覆盖 |
|------|------|------|
| 文档格式 | txt/pdf/doc/docx/xml/html/htm/csv/json/md/rtf/xls/xlsx/ppt/pptx/log | ➖ 不支持（无文件读写） |
| 压缩格式 | zip/rar/7z/tar/gz/bz2/xz | ➖ 不支持 |
| 编码格式 | base64/utf-8/utf-16/gbk/gb2312/ascii/binary | ➖ 不支持 |
| 图片/音频/视频格式（作为文件） | png…/mp3…/mp4… | ➖ 不支持 |

### 因子25-图片格式（F25 全量）
| 类别 | 取值 | 覆盖 |
|------|------|------|
| 静态图片 | png/jpg/bmp/webp/gif/tiff/heic/svg/ico/psd/tga | ➖ 不支持（无图片渲染） |
| 动图 | gif动画/apng/webp动画/avif/mng | ➖ 不支持 |
| 编码/传输 | base64 data URI/blob URL/本地路径/网络URL | ➖ 不支持 |
| 特殊 | SVG矢量/多帧序列/HDR | ➖ 不支持 |

### 因子26-视频格式（F26 全量 5 子项）
| 子项 | 覆盖 |
|------|------|
| ①容器格式（mp4/ts/avi/mov/mkv/flv/wmv/m4v/3gp/webm/mpeg/m2ts/f4v/rmvb/vob） | ➖ 不支持 |
| ②编码格式（H.264/H.265/H.263/VP8/VP9/AV1/MPEG-2/MPEG-4/WMV3/Theora/ProRes） | ➖ 不支持 |
| ③流媒体（HLS/DASH/RTSP/RTMP/HTTP-FLV/裸TS/SRT/本地流） | ➖ 不支持 |
| ③字幕（SRT/ASS/SSA/VTT/dvb/PGS/内嵌） | ➖ 不支持 |
| ④清晰度（360P~8K） | ➖ 不支持 |
| ⑤失效视频（404/损坏头/空文件/截断/无音轨/无视频轨） | ➖ 不支持 |

### 因子27-视频编解码（F27 全量）
| 类别 | 取值 | 覆盖 |
|------|------|------|
| 编码/解码 | 硬编/软编/硬解/软解、GPU/DSP/NPU/MediaCodec、四种编解组合 | ➖ 不支持 |

### 因子28-音频格式（F28 全量）
| 类别 | 取值 | 覆盖 |
|------|------|------|
| 有损 | mp3/aac/ogg/opus/amr/amr-wb/wma/m4a | ➖ 不支持 |
| 无损 | flac/ape/alac/wavpack | ➖ 不支持 |
| PCM | wav/pcm/aiff | ➖ 不支持 |
| 流式 | HTTP流/HLS音频/Icecast | ➖ 不支持 |
| 录音 | PCM/AMR/AAC-LC/Opus/WAV | ➖ 不支持 |
| 编码 | base64音频 | ➖ 不支持 |

### 因子29-动画类型（F29 全量）
| 类别 | 取值 | 覆盖 |
|------|------|------|
| 文件型动图 | gif/apng/webp/avif/mng/flif | ➖ 不支持 |
| 矢量动画 | svg(SMIL/CSS)/svga | ➖ 不支持 |
| JSON动画 | Lottie/PAG/Rive | ➖ 不支持 |
| 序列帧 | sprite sheet/PNG序列 | ➖ 不支持 |
| 代码型动画 | CSS Animation/Transition/RN Animated/Reanimated/Skia | ➖ 不支持（组件仅 Pressable 按压 opacity 反馈，非动画资源测试目标） |
| 3D/物理 | 骨骼动画/物理模拟 | ➖ 不支持 |

### 因子34-特殊字符（F34 全量，本因子适用）★
| 类别 | 取值 | 覆盖 | 证据/缺失 |
|------|------|------|-----------|
| 控制字符 | \n 换行 | ❌ | 无 |
| 控制字符 | \t 制表 | ❌ | 无 |
| 控制字符 | \r 回车 | ❌ | 无 |
| 控制字符 | \0 空字符 | ❌ | 无 |
| 控制字符 | \f / \v / \b | ❌ | 无 |
| Unicode | 中文 | ⚠️ 隐式 | timerTitle 默认"获取验证码"、各页中文标题已渲染，但非专项特殊字符用例 |
| Unicode | 日文 日本語 | ❌ | 无 |
| Unicode | 韩文 한국어 | ❌ | 无 |
| Unicode | 阿拉伯文(RTL) | ❌ | 无 |
| Unicode | emoji 😀🎉 | ✅ | `011_special_chars_page.tsx:31`（📧😀🎉） |
| Unicode | 组合 emoji 🏳️‍🌈/👨‍👩‍👧‍👦 | ✅ | `011_special_chars_page.tsx:25,32`（👨‍👩‍👧‍👦 ZWJ 序列） |
| 零宽 | \u200b/\u200c/\u200d/\u200e/\u200f/\ufeff | ❌ | 无 |
| 转义 | \\ / \' / \" / \` | ❌ | 无 |
| SQL注入 | ' " ; -- /* xp_ UNION DROP OR 1=1 | ❌ | 无 |
| 空白 | 半角/全角(　)/不间断(\u00a0)/\t/连续空格 | ❌ | 无 |
| 特殊符号 | #$%&@*^~|{}[]()<>!?:;,.+-=/\\ | ❌ | 无 |

> F34 结论：仅覆盖 emoji / 组合 emoji 两类；控制字符、零宽、RTL、CJK、SQL、空白、特殊符号集全部缺失 → **⚠️ 部分覆盖**。

### 因子40-HTTP报文（F40 全量）
| 类别 | 取值 | 覆盖 |
|------|------|------|
| 请求方法 | GET/POST/PUT/PATCH/DELETE/HEAD/OPTIONS/TRACE/CONNECT | ➖ 不支持（无 HTTP） |
| 状态码 1xx-5xx 全部 | 100~504 | ➖ 不支持 |
| 请求头/响应头/请求体/响应体 | 全部 | ➖ 不支持 |

---

## 五、组合覆盖分析

| 组合维度 | 覆盖 | 说明 |
|---------|------|------|
| timerCount × timerActiveTitle | ✅ | 002(6×双段)、007(10×单段)、009(10/8×A/B)、010(1/-5/3600×各模板) |
| enable × disableColor | ✅ | 003 切 enable false 时 disableColor=#E74C3C 生效 |
| enable × 倒计时态（倒计时中翻转 enable） | ⚠️ 部分 | 006 在请求期置 enable=false（倒计时启动前）；**倒计时进行中动态翻转 enable 的显式用例缺失** |
| textStyle × 倒计时中切换（非测量属性） | ✅ | 009 实例 B 倒计时中切 16↔28 号字，验证不重启/命中实例 |
| style × 倒计时态 | ⚠️ 部分 | 007 仅空闲态自定义 style；倒计时中样式稳定性无显式断言 |
| shouldStartCountting(true) 重复调用幂等 | ❌ | 无显式"倒计时中再次调 true 应 no-op"用例（源码 `CountDownButton.harmony.tsx:131-135` 有守卫） |
| shouldStartCountting(false) × 未启动态 | ✅ | 004 请求失败回退；006 随机成功/失败两分支 |
| timerEnd × 多实例 | ✅ | 009 A/B 各自 timerEnd；CPTF 004 双实例计数 |
| onClick 内异步 × enable 联动 | ✅ | 006 异步 2s 后 enable 变 false 再 startCounting |
| timerTitle 空串 × 默认回退 | ❌ | 源码 `CountDownButton.harmony.tsx:60-62` 有 `||` 回退，demo 未测空串 |

---

## 六、边界值覆盖分析

| 属性 | 测试值 | 边界评估 |
|------|--------|---------|
| timerCount | 60（默认） | ✅ 001/CPTF 007 全周期 |
| timerCount | 6 / 8 / 10 / 5 | ✅ 常规正值多页覆盖 |
| timerCount | 1（最短有效） | ✅ 010/CPTF 014 |
| timerCount | -5（负值非法） | ✅ 010/CPTF 014（首 tick 即结束） |
| timerCount | 3600（超长） | ✅ 010/CPTF 014（首帧 3599 递减） |
| timerCount | 0（falsy→回退60） | ❌ 未测（源码 `:71` `props.timerCount || 60`） |
| timerCount | NaN / Infinity / 浮点(6.5) / 负零 | ❌ 未测（README 遗留问题明列 Infinity 永不结束） |
| enable | true | ✅ 多页 |
| enable | false | ✅ 003/CPTF 005 |
| enable | undefined（未传） | ✅ 008/CPTF 010 |
| enable | 1（数字 truthy） | ✅ 008/CPTF 010 |
| enable | 0（数字 falsy） | ✅ 008/CPTF 010 |
| enable | 其他数字(2,-1)/truthy字符串 | ❌ 未测 |
| timerTitle | 默认 / 自定义 / emoji | ✅ 001/002/011 |
| timerTitle | 空串 "" | ❌ 未测（源码 `||` 回退默认） |
| timerTitle | 超长文本 | ❌ 未测 |
| timerActiveTitle | [a,b] / [a] / [] / undefined | ✅ 002/007/008 |
| timerActiveTitle | [a,b,c] 三段 / 非数组 | ❌ 未测（源码 `length>1` 只取 [0][1]） |
| style | 默认 120×44 / 自定义 200×56 | ✅ 001/007 |
| style | 0×0 / 负值 / 超屏 / 超大 | ❌ 未测（F36 未覆盖） |
| textStyle | color / fontSize / undefined(默认) | ✅ 007/009 |
| textStyle | 空对象 {} / null | ⚠️ 间接（默认分支） |
| disableColor | 自定义 / 默认 gray | ✅ 003 / 001(倒计时中默认灰) |

---

## 七、缺失项汇总（按优先级）

### P0（核心取值正确性，高风险）
1. **timerCount=0 显式回退 60s** 未验证（源码 `||` 语义，易与"0秒立即结束"混淆）。
2. **timerCount=NaN / Infinity / 浮点 / 负零** 未验证（README 明确 Infinity 会永不结束、锁死按钮）。
3. **shouldStartCountting(true) 倒计时中重复调用幂等** 无显式用例（防重复计时器/状态竞争）。
4. **timerTitle="" 空串回退默认** 未验证（源码 `||` 语义）。

### P1（重要边界/组合）
5. **F36 组件边界尺寸**：width/height=0、负值、超屏、超大完全未覆盖。
6. **F18 深色模式**：无深/浅色切换（组件颜色硬编码，主题适配未验证）。
7. **enable 倒计时进行中动态翻转** 未显式覆盖。
8. **timerActiveTitle 三段 [a,b,c] / 非数组** 未覆盖。

### P2（覆盖面完善）
9. **F34 特殊字符**：控制字符、零宽字符、RTL、CJK、SQL 注入、全角/不间断空格、特殊符号集全缺。
10. **F1 空闲态快速连点双击** 防抖/竞争未显式验证。
11. **enable 其他数字(2,-1)/truthy 字符串** 未覆盖。

### P3（工程/文档）
12. **F14/F15 编译模式与编译参数**：debug/release 双模式与 `--OhosTest` 等参数无显式验证说明。
13. **onClick 抛错 / executeFunc 传非函数** 病态输入无容错用例（README 已声明行为）。

---

## 八、需补充测试场景清单（SC 卡片）

> 针对每个 ⚠️/❌ 适用因子各至少一张卡片，涉及属性穷尽、枚举展开、数值标注边界。

### SC-1: timerCount 极端/非法取值边界
- **对应因子**：F32 接口入参取值、F36 组件边界尺寸
- **涉及组件**：CountDownButton
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值（等价类/边界值/非法值） |
  |--------|------|-------------|---------|--------------------------------------|
  | timerCount | number | 正整数，默认60 | 60/6/8/10/5/1/-5/3600 | 0(回退60)、NaN、Infinity、浮点6.5、负零 |
  | timerTitle | string | 任意 | 默认/自定义/emoji | ""空串、超长文本 |
- **前置条件**：进入 demo 页，组件已 mount 且空闲。
- **测试步骤**：
  1. 渲染 timerCount=0 的按钮，点击启动
  2. 渲染 timerCount=NaN，点击启动
  3. 渲染 timerCount=Infinity，点击启动，观察 5s
  4. 渲染 timerCount=6.5，点击启动，记录首帧与结束时刻
  5. 渲染 timerTitle=""，观察空闲标题
- **预期结果**：0→按60s倒计时；NaN→回退60s；Infinity→文档声明永不结束（应记录为已知缺陷，按钮锁死可复现）；6.5→首帧取整合理、无崩溃；""→显示"获取验证码"。
- **优先级**：P0

### SC-2: shouldStartCountting 幂等与竞争
- **对应因子**：F1 连续点击、F33 接口返回值/回调
- **涉及组件**：CountDownButton
- **涉及属性**：
  | 属性名 | 类型 | 合法取值 | 已测取值 | 缺失取值 |
  |--------|------|---------|---------|---------|
  | shouldStartCountting | function | (true\|false)=>void | true/false 各调一次 | 倒计时中重复 true、true 后立即 false、false 后立即 true |
  | onClick | function | 必填 | 常规 | 空闲态快速双击触发两次 |
- **前置条件**：按钮空闲、可点击。
- **测试步骤**：
  1. 空闲态快速双击按钮（<100ms 间隔）
  2. 倒计时进行中，外部经 executeFunc 捕获句柄再调 `shouldStartCountting(true)`
  3. 倒计时进行中调 `shouldStartCountting(false)`
- **预期结果**：双击仅启动一次倒计时（selfEnable 门控，无重复计时器/重复 onClick）；倒计时中调 true 为 no-op（计数不变、不重启）；倒计时中调 false 不打断计时器。
- **优先级**：P0

### SC-3: 组件边界尺寸
- **对应因子**：F36 组件边界尺寸
- **涉及组件**：CountDownButton（style 属性）
- **涉及属性**：
  | 属性名 | 类型 | 合法取值 | 已测取值 | 缺失取值 |
  |--------|------|---------|---------|---------|
  | style | StyleProp<ViewStyle> | 任意 | 200×56、默认120×44 | width/height=0、负值、超出屏幕(如 5000)、超大字号 |
- **前置条件**：进入 demo 页。
- **测试步骤**：
  1. style={{width:0,height:0}} 渲染并点击
  2. style={{width:-10,height:-10}} 渲染并点击
  3. style={{width:5000,height:5000}} 渲染
  4. 点击 0 尺寸按钮（若不可见，用坐标兜底）
- **预期结果**：0/负值不崩溃（内容裁剪或不可见，但点击逻辑不异常）；超屏可滚动无渲染错乱；无崩溃/无警告性红屏。
- **优先级**：P1

### SC-4: 深色/浅色模式
- **对应因子**：F18 深色模式状态
- **涉及组件**：CountDownButton
- **涉及属性**：
  | 属性名 | 类型 | 合法取值 | 已测取值 | 缺失取值 |
  |--------|------|---------|---------|---------|
  | textStyle.color | ColorValue | 任意颜色 | #1A73E8 | 深浅模式下默认 blue 的可读性 |
  | disableColor | string | 任意 | #E74C3C、默认gray | 深浅模式下默认 gray 可读性 |
- **前置条件**：系统可切换深色/浅色（Appearance/useColorScheme 生效）。
- **测试步骤**：
  1. 浅色模式下观察按钮空闲/倒计时/禁用三态颜色
  2. 切换深色模式，重复观察三态
  3. 倒计时进行中切换深浅模式
- **预期结果**：切换后颜色合理（无不可读的低对比）；倒计时不重启；无崩溃。
- **优先级**：P1

### SC-5: 特殊字符全量
- **对应因子**：F34 特殊字符
- **涉及组件**：CountDownButton（timerTitle / timerActiveTitle）
- **涉及属性**：
  | 属性名 | 类型 | 合法取值 | 已测取值 | 缺失取值 |
  |--------|------|---------|---------|---------|
  | timerTitle | string | 任意文本 | emoji/组合emoji/中文 | \n\t\r\0、零宽\u200b、RTL阿拉伯文、日文、韩文、SQL字符、全角空格、特殊符号集 |
  | timerActiveTitle | string[] | 模板数组 | emoji 模板 | 含控制字符/零宽/RTL 的模板 |
- **前置条件**：进入 demo 页。
- **测试步骤**：
  1. timerTitle 依次注入控制字符、零宽字符、RTL、CJK、SQL 注入串、全角空格、特殊符号集
  2. 启动倒计时，观察活动标题与恢复标题渲染
- **预期结果**：各字符正常渲染或安全降级，无崩溃、无布局错乱（RTL 正确方向）、倒计时数字正确嵌入。
- **优先级**：P2

### SC-6: enable 倒计时中动态翻转 + 数字/字符串边界
- **对应因子**：F32 接口入参取值（enable 维度）
- **涉及组件**：CountDownButton
- **涉及属性**：
  | 属性名 | 类型 | 合法取值 | 已测取值 | 缺失取值 |
  |--------|------|---------|---------|---------|
  | enable | boolean\|number | 任意真/假值 | true/false/undefined/1/0 | 倒计时中 false→true、2、-1、truthy字符串"1" |
- **前置条件**：按钮已启动倒计时。
- **测试步骤**：
  1. 倒计时中把 enable 由 true 改 false，再改回 true
  2. 渲染 enable={2}、enable={-1}、enable={"1"} 分别点击
- **预期结果**：倒计时中改 enable 不影响进行中的计时（仍按计时器推进），结束后恢复按 enable 决定可点击性；数字 2/-1 视为 truthy 生效、字符串"1"按 TS 契约属非法但运行时按 truthy 处理，均不崩溃。
- **优先级**：P1

### SC-7: 编译模式与参数
- **对应因子**：F14 编译模式、F15 编译参数
- **涉及组件**：整个 demo 工程（example/harmony）
- **涉及属性**：N/A（构建维度）
- **前置条件**：DevEco Studio + RNOH 0.86 环境。
- **测试步骤**：
  1. debug 模式构建并跑全量 demo 场景
  2. release 模式构建并跑全量 demo 场景
  3. 验证 `--OhosTest`、`--OhosSdk`、`-fPIC` 等参数参与构建
- **预期结果**：两模式均构建成功、功能一致、无 release 专属崩溃（如开发态断言残留）。
- **优先级**：P3

---

## 九、完整场景测试用例清单（端到端 TC）

### TC-1: 验证码获取完整正常流（mount→请求→倒计时→结束→重发）

**场景描述**：模拟真实"点击获取验证码→异步请求成功→60s/自定义倒计时递减→结束恢复→再次获取"的闭环。

**涉及 API 清单**：
| API/组件/Hook | 用途 | 参数取值 |
|--------------|------|---------|
| CountDownButton | 被测组件 | enable, timerCount=6, timerTitle, timerActiveTitle=['重发(','s)'], timerEnd, onClick |
| shouldStartCountting | 控制倒计时 | true（成功）、结束后复位 |
| timerEnd | 结束回调 | 计数+1 |

**前置条件**：
1. 进入 demo 页，组件已 mount 且空闲。
2. 已准备可观测事件流卡片（EventLogCard）。
3. App 处于前台。

**测试步骤**：
1. 观察空闲标题
   - **入参**：timerTitle="发送验证码"
   - **预期中间状态**：显示"发送验证码"，按钮可点击（blue）
2. 点击按钮
   - **入参**：onClick 触发
   - **预期中间状态**：日志出现 S2 onClick；按钮进入锁定、颜色转 gray；活动标题"重发(6s)"
3. 等待逐秒递减
   - **入参**：timerCount=6
   - **预期中间状态**：标题按 6→5→4→3→2→1 单调递减，每秒一帧
4. 倒计时结束
   - **入参**：timerEnd 触发
   - **预期中间状态**：标题恢复"发送验证码"；按钮恢复可点击；timerEnd 恰 1 次
5. 再次点击
   - **入参**：onClick 再触发
   - **预期中间状态**：可再次完整启动 6s 周期（无残留锁）

**预期结果**：
1. 活动标题严格按 `重发(Ns)` 递减且 |实测-理论|≤2s。
2. timerEnd 每轮恰一次，读取最新 props。
3. 结束恢复原标题与可点击态。
4. 二次启动无残留计时器/残留锁。
5. 全程无崩溃、无白屏。

**覆盖因子映射**：
| 因子编号 | 因子名称 | 本场景覆盖情况 |
|---------|---------|--------------|
| F1 | 连续点击 | 步骤5 再次启动（可扩展为快速双击） |
| F5 | 页面生命周期 | 步骤1 mount → 步骤5 持续存活 |
| F32 | 接口入参取值 | timerCount=6、timerActiveTitle 双段 |
| F33 | 接口返回值/回调 | onClick/timerEnd 回调，timerEnd 恰一次 |

**优先级**：P0

### TC-2: 请求失败恢复异常流（shouldStartCountting(false)）

**场景描述**：点击后按钮锁定，异步请求失败，调用 `shouldStartCountting(false)` 恢复可点击且不启动倒计时。

**涉及 API 清单**：
| API/组件/Hook | 用途 | 参数取值 |
|--------------|------|---------|
| CountDownButton | 被测组件 | enable, timerCount=10, onClick |
| shouldStartCountting | 失败恢复 | false |

**前置条件**：
1. 进入 demo 页，按钮空闲。
2. 已模拟异步失败分支。

**测试步骤**：
1. 点击按钮
   - **入参**：onClick 触发
   - **预期中间状态**：按钮锁定（selfEnable=false），日志"模拟请求中"
2. 1.5s 后调用 false
   - **入参**：shouldStartCountting(false)
   - **预期中间状态**：未进入倒计时、无活动标题；按钮恢复可点击
3. 再次点击
   - **入参**：onClick 再触发
   - **预期中间状态**：可重新走请求流程

**预期结果**：
1. false 分支不启动计时器、不产生活动标题。
2. 按钮恢复可点击（颜色回 active）。
3. 无 timerEnd 误触发。
4. 再次点击有效、无崩溃。

**覆盖因子映射**：
| 因子编号 | 因子名称 | 本场景覆盖情况 |
|---------|---------|--------------|
| F32 | 接口入参取值 | shouldStartCountting(false) 分支 |
| F33 | 接口返回值/回调 | onClick 回调、false 控制分支 |
| F1 | 连续点击 | 步骤3 恢复后再次点击 |

**优先级**：P0

### TC-3: 边界入参流（timerCount 0/负/超大/NaN/Infinity）

**场景描述**：对 timerCount 的等价类与非法值做端到端验证，确认回退/立即结束/不崩溃行为。

**涉及 API 清单**：
| API/组件/Hook | 用途 | 参数取值 |
|--------------|------|---------|
| CountDownButton | 被测组件 | timerCount ∈ {0, -5, 3600, NaN, Infinity, 6.5} |
| timerEnd | 结束回调 | 各值计数 |

**前置条件**：
1. 进入 demo 页，可渲染多实例。
2. 已准备各 timerCount 变体按钮。

**测试步骤**：
1. 启动 timerCount=0
   - **入参**：timerCount=0
   - **预期中间状态**：回退按 60s 倒计时（`||` 语义）
2. 启动 timerCount=-5
   - **入参**：timerCount=-5
   - **预期中间状态**：首 tick 立即结束，不进入活动标题，timerEnd 恰 1 次
3. 启动 timerCount=3600
   - **入参**：timerCount=3600
   - **预期中间状态**：首帧 3599 正常递减
4. 启动 timerCount=NaN
   - **入参**：timerCount=NaN
   - **预期中间状态**：回退 60s
5. 启动 timerCount=Infinity，观察 5s
   - **入参**：timerCount=Infinity
   - **预期中间状态**：记录为已知缺陷（永不结束、按钮锁死），验证不崩溃

**预期结果**：
1. 0/NaN 回退 60s；负值立即结束；超大值正常递减。
2. Infinity 行为与 README 遗留问题一致（可复现、可记录）。
3. 全流程无崩溃、无红屏。

**覆盖因子映射**：
| 因子编号 | 因子名称 | 本场景覆盖情况 |
|---------|---------|--------------|
| F32 | 接口入参取值 | timerCount 等价类+边界+非法值全覆盖 |
| F36 | 组件边界尺寸 | 超长倒计时（3600）稳定性 |
| F33 | 接口返回值/回调 | timerEnd 计数 |

**优先级**：P0

### TC-4: 多实例并发 + 非测量属性切换 + 生命周期

**场景描述**：两实例同时倒计时互不干扰，倒计时中切换 B 的 textStyle，并在倒计时中退出页面再重进，验证状态隔离与清理。

**涉及 API 清单**：
| API/组件/Hook | 用途 | 参数取值 |
|--------------|------|---------|
| CountDownButton ×2 | 双实例 | A: timerCount=10, template=['A','s']；B: timerCount=8, textStyle 16↔28 |
| timerEnd | 各自结束 | 计数 |
| textStyle | 非测量属性 | 16号/28号 |

**前置条件**：
1. 进入 demo 页，A、B 均空闲。
2. 已挂载事件流卡片。

**测试步骤**：
1. 同时启动 A(10s) 与 B(8s)
   - **入参**：两实例分别 onClick→true
   - **预期中间状态**：两标题各自递减，互不影响
2. 倒计时中切换 B 的 textStyle
   - **入参**：textStyle 16→28
   - **预期中间状态**：B 字号变化但倒计时不重启、数值不回跳；A 无变化
3. 倒计时中退出页面（unmount）
   - **入参**：返回列表
   - **预期中间状态**：无崩溃、无白屏
4. 重新进入页面
   - **入参**：点击列表行进入
   - **预期中间状态**：无残留倒计时标题、事件流无 timerEnd 泄漏、按钮恢复静止
5. 重进后再次启动并完成整周期
   - **入参**：onClick→true
   - **预期中间状态**：正常完成，timerEnd 恰一次

**预期结果**：
1. 双实例倒计时隔离、互不干扰。
2. 非测量属性切换命中实例且不重启计时。
3. unmount 清理干净（无 timerEnd 泄漏、无残留计时器）。
4. 重进后功能完好、无残留锁。

**覆盖因子映射**：
| 因子编号 | 因子名称 | 本场景覆盖情况 |
|---------|---------|--------------|
| F9 | 多实例切换时触发非测量属性变化 | 步骤2 textStyle 切换 |
| F5 | 页面生命周期 | 步骤3 unmount → 步骤4 remount |
| F32 | 接口入参取值 | timerCount 10/8、双模板 |
| F33 | 接口返回值/回调 | 双实例 timerEnd 计数 |

**优先级**：P1

### TC-5: 特殊字符 + 主题 + 尺寸组合边界流

**场景描述**：将特殊字符标题、深色模式、极端尺寸组合，验证渲染健壮性。

**涉及 API 清单**：
| API/组件/Hook | 用途 | 参数取值 |
|--------------|------|---------|
| CountDownButton | 被测组件 | timerTitle 含控制/零宽/RTL/emoji；style 0/负/超大；textStyle 自定义色 |
| timerActiveTitle | 模板 | 含 emoji 与特殊字符 |

**前置条件**：
1. 进入 demo 页。
2. 系统可切深/浅色。

**测试步骤**：
1. 注入含控制字符、零宽字符、RTL、emoji 的 timerTitle，启动倒计时
   - **入参**：timerTitle="a\u200bب😀\n"
   - **预期中间状态**：安全渲染/降级，倒计时数字正确嵌入
2. 切换深色模式
   - **入参**：深浅切换
   - **预期中间状态**：颜色可读、倒计时不重启
3. 设置 style width/height=0 与负值，再超大值
   - **入参**：style 边界
   - **预期中间状态**：不崩溃、布局不致命错乱

**预期结果**：
1. 特殊字符不导致崩溃/布局错乱。
2. 深色模式颜色可读、计时连续。
3. 极端尺寸无崩溃。

**覆盖因子映射**：
| 因子编号 | 因子名称 | 本场景覆盖情况 |
|---------|---------|--------------|
| F34 | 特殊字符 | 步骤1 全类型注入 |
| F18 | 深色模式状态 | 步骤2 深浅切换 |
| F36 | 组件边界尺寸 | 步骤3 尺寸边界 |

**优先级**：P2

---

## 十、改进建议

1. **补齐 timerCount 边界（P0）**：新增 0 / NaN / Infinity / 浮点 / 负零用例；对 Infinity 永不结束行为，建议在 demo 中以"已知缺陷"标注并可观测（避免消费侧误用），或在组件层加 `Number.isFinite` 运行时兜底（需评估与上游一致性）。
2. **补齐 shouldStartCountting 幂等（P0）**：新增"倒计时中重复调用 true/false"用例，锁定 `countingRef` 守卫行为，防重复计时器/状态竞争。
3. **补齐 timerTitle 空串回退（P0）**：验证 `""`→默认"获取验证码"，防止鸿蒙端出现空按钮标题。
4. **新增尺寸边界场景（P1）**：width/height=0、负值、超屏、超大字号，验证不崩溃。
5. **新增深色模式场景（P1）**：验证组件硬编码 blue/gray 在深色下的可读性，必要时引入主题色覆盖说明。
6. **扩充特殊字符矩阵（P2）**：按 F34 全量清单补控制字符、零宽、RTL、CJK、SQL、全角/不间断空格、特殊符号集。
7. **新增 enable 倒计时中动态翻转 + 其他数字/字符串取值（P1/P2）**。
8. **完善编译维度（P3）**：明确 debug/release 双模式与 `--OhosTest` 等参数验证，纳入 CI。
9. **建议在 demo 增加"快速连点双击"专项（P2）**，显式验证 selfEnable 门控与防抖。

---

## 附录：扫描证据索引

- 库源码：`src/types.ts`（10 props 契约）、`src/CountDownButton.harmony.tsx`（鸿蒙 React19 实现，`||` 回退见 :60-71、守卫见 :131-135、`buildActiveTitle` 见 :27-40）、`src/CountDownButton.js`（上游实现）、`src/index.js`/`index.d.ts`（入口）。
- 文档：`README.md` 第 99-146 行（接口说明表、事件回调、函数、遗留问题）。
- Demo（给定路径 11 页）：`001`~`011` + `shared.tsx`（customContainer 200×56 见 :183-188）。
- 仓库配套 CPTF 用例（16）：`001`~`017`（缺 016）含 `011-page-exit`、`012-repeated-nav`、`013-multi-instance-nonmeasured`、`014-param-boundaries`、`015-special-chars`、`017-background-foreground`，及 `helpers/sms-countdown-base.ts`（S1~S7 常量与 observeCountdownCycle）。
- 构建：`buildEnv.sh`（`BUILD_SAMPLE_DIR=example/harmony`）。
