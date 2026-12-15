# react-native-draggable 测试因子覆盖扫描报告

> 报告日期：2026-12-15
> 库名称：react-native-draggable（版本：3.3.0）
> Demo 路径：`D:\code\RN\CPTF\rntpc_react-native-draggable\example\cptf\demo`
> 文档链接：https://gitcode.com/CPF-RN/rntpc_react-native-draggable/blob/master/README.md
> 扫描方法：以库源码（`Draggable.js` + `index.d.ts`，26 个 `IDraggableProps` 字段）为 ground truth，交叉比对 README 文档与 demo 源码，逐 41 个测试因子判定。

---

## 一、总体结论

| 维度 | 结论 |
| --- | --- |
| 测试因子覆盖数 | **18 / 41 适用**（23 项不适用） |
| 已覆盖（✅） | 4（F1、F5、F9、F36） |
| 部分覆盖（⚠️） | 11（F3、F7、F10、F16、F17、F24、F25、F29、F32、F33、F34） |
| 未覆盖（❌） | 3（F11、F14、F18） |
| 不适用（➖） | 23 |
| 适用因子有效覆盖率 | **15 / 18 = 83.3%**（✅ + ⚠️） |
| 枚举取值展开覆盖 | 图片格式 4 类静态 + 1 类动图；特殊字符约 1/3；动画类型仅 gif 与 RN Animated |
| 组合覆盖 | 内容优先级组合、多实例运行时属性组合覆盖较好；边界×回弹、z×debug 组合缺失 |
| 边界值覆盖 | renderSize / x / y / z 覆盖 0、负值、超大、越界；min/max 仅一组四边同时取值；非法类型值普遍缺失 |
| 接口字段覆盖 | **26 / 26 = 100%**（18 属性 + 8 回调均在 demo 中出现） |
| 总体评价 | 核心拖拽/渲染/回调链路覆盖较完整；缺口集中在编译模式、深色模式、图片/动画格式全量、特殊字符全量、多动画并发与入参非法值 |

**一句话结论**：demo 已覆盖全部 26 个接口字段与主要交互链路，但测试因子层面仅约 83% 适用项达标；需优先补齐 **debug/release 编译模式、深色模式、多动画并发、图片/动画格式全量、特殊字符全量、接口入参非法值/边界值**。

---

## 二、测试因子逐项扫描表（41 项，一行不漏）

| # | 因子名称 | 适用性 | 覆盖度 | 证据 / 缺失说明 |
|---|---------|--------|--------|----------------|
| 1 | 连续点击 | 涉及 | ✅ | `010_StressPage.tsx`：单球连续快速短按计数（onShortPressRelease），用例断言 8 次无丢失；`001` 多点位点击 |
| 2 | 多指操作 | 不适用 | ➖ | 库仅实现单指 PanResponder 拖拽，无捏合缩放/多指手势 API；`gestureState.numberActiveTouches` 仅透传未消费 |
| 3 | 滑动返回手势不抬起手指 | 涉及 | ⚠️ | `011_SystemStatePage.tsx` 图例含"边缘半截手势：按住拖向边缘停住不抬手 2s 再抬手"（人工）；无 PanResponder 终止/取消（onPanResponderTerminate）资源释放自动化验证 |
| 4 | 拖动视频进度条 | 不适用 | ➖ | 无视频/播放器能力 |
| 5 | 页面生命周期阶段 | 涉及 | ✅ | 11 个 demo 页均 `useEffect` 打印 mount/unmount（如 `002:useEffect`）；`011` 覆盖切后台/锁屏/折叠恢复；列表页→详情页→返回构成完整生命周期链 |
| 6 | 页面启动模式 | 不适用 | ➖ | RN 应用，无 OHOS Ability 单实例/多实例/指定实例启动模式 API |
| 7 | 小窗模式页面隐藏恢复 | 涉及 | ⚠️ | `011` 覆盖折叠/展开与切后台，但**未显式覆盖小窗（悬浮窗）/分屏隐藏后恢复** |
| 8 | 反复拉起/关闭弹窗 | 不适用 | ➖ | 库无 Modal/弹窗能力 |
| 9 | 多实例切换时触发非测量属性变化 | 涉及 | ✅ | `006_RuntimePropsPage.tsx`：多实例 X1/X2 运行时切换 `renderText`、`isCircle`、`disabled`（非测量类属性）并验证命中实例 |
| 10 | 多线程架构下反复创建销毁动画 | 涉及 | ⚠️ | 导航切页会挂载/卸载带 spring 动画的 `shouldReverse` 实例（`004`/`011`），但无**反复 N 次创建销毁**的压力用例，无内存/崩溃验证 |
| 11 | 多个动画同时播放 | 涉及 | ❌ | `004` 有两个 `shouldReverse` 实例，但未设计**同时触发回弹动画**的用例；`011` 仅一个回弹球；无并发动画观测 |
| 12 | 多水印重叠 | 不适用 | ➖ | 无水印/叠加层能力 |
| 13 | 音视频播放中断继续播放 | 不适用 | ➖ | 无播放器能力 |
| 14 | 编译模式（debug/release） | 涉及 | ❌ | demo 与 `example/cptf` 构建脚本未区分/验证 debug 与 release 两种编译模式；仅默认 Debug 运行 |
| 15 | 编译参数（--OhosTest 等） | 不适用 | ➖ | 纯 JS 组件库，无 HAR/C++/原生编译，无关键编译参数 |
| 16 | 屏幕解锁状态 | 涉及 | ⚠️ | `011` 图例含"锁屏解锁"人工步骤；无自动化/断言，仅人工核对计数保持 |
| 17 | 屏幕展开状态 | 涉及 | ⚠️ | `011` 覆盖折叠展开（Dimensions change 计数）；**未覆盖悬停（half-fold）**，且为人工 |
| 18 | 深色模式状态 | 涉及 | ❌ | 全部实例使用固定 `renderColor`，无 `useColorScheme`/深浅色切换用例；`renderText` 默认白色在浅色背景下可读性未验证 |
| 19 | 视频通话弱网音画同步 | 不适用 | ➖ | 无音视频通话能力 |
| 20 | 保存文件 | 不适用 | ➖ | 无文件保存 API |
| 21 | 拷贝文件 | 不适用 | ➖ | 无文件拷贝/粘贴 API |
| 22 | 文件格式 | 不适用 | ➖ | 无文件读写 API；图片资源格式在 F25 判定 |
| 23 | 超长路径文件 | 不适用 | ➖ | 无文件路径 API |
| 24 | 资源文件读取路径 | 涉及 | ⚠️ | `imageSource` 仅支持 `require()` 本地打包资源（`009:43-71`）；**未覆盖 rawfile/沙箱路径区分、网络 URL、base64**（源码类型为 `number`，本身不支持远端/沙箱路径——属能力边界） |
| 25 | 媒体资源-图片 | 涉及 | ⚠️ | `009` 覆盖 png/jpg/webp/gif(动图)；缺 bmp/tiff/heic/svg/ico/psd/tga、apng/动画 webp/avif/mng、base64/data URI/blob/网络 URL、SVG 矢量/HDR（详见第四章） |
| 26 | 媒体资源-视频 | 不适用 | ➖ | 无视频能力 |
| 27 | 视频编解码方式 | 不适用 | ➖ | 无视频能力 |
| 28 | 媒体资源-音频 | 不适用 | ➖ | 无音频能力 |
| 29 | 媒体资源-动画&动图 | 涉及 | ⚠️ | `009` gif 动图；`004`/`011` RN Animated(spring) 代码型动画；缺 apng/webp 动画/avif/mng、svg/svga、Lottie/PAG/Rive、序列帧、Reanimated/Skia、3D（详见第四章） |
| 30 | json 动画参数不赋值 | 不适用 | ➖ | 无 Lottie/JSON 动画能力 |
| 31 | 动画资源遮罩链 td 标记 | 不适用 | ➖ | 无 Lottie/遮罩动画能力 |
| 32 | 接口入参取值 | 涉及 | ⚠️ | `007` 覆盖 renderSize 0/600、x/y 负值/越界、z=-5、非法色值、空文本；`003` 覆盖边界四值。**缺 renderSize 负值/NaN、min/max 相等/冲突、isCircle/disabled 非布尔、onReverse 非法返回等非法值** |
| 33 | 接口返回值 | 涉及 | ⚠️ | `onReverse` 返回值 `{0,0}`/`{0,40}` 在 `004` 验证；`onDragRelease` 的 `bounds` 在 `002`/`003` 展示并校验；但 `onDrag` 仅展示 dx/dy，gestureState 其余字段（stateID/moveX/moveY/x0/y0/vx/vy/numberActiveTouches）未验证 |
| 34 | 特殊字符 | 涉及 | ⚠️ | `008` 覆盖 emoji/换行制表/超长文本/零宽(\u200b,\u200d)/引号/中英全角；缺 \r/\0/\f/\v/\b、日韩阿拉伯文、组合 emoji(ZWJ 家庭/彩虹旗)、\u200c/\u200e/\u200f/BOM、反斜杠、SQL 注入关键字、NBSP、连续空格、特殊符号全量（详见第四章） |
| 35 | 字符大小写 | 不适用 | ➖ | 无 SQL/查询能力 |
| 36 | 组件边界尺寸 | 涉及 | ✅ | `007`：renderSize=0、600（超屏）、x/y=-24、x 超右缘(+80)、z=-5；`001` 默认 36 与 80；`children` 尺寸随内容 |
| 37 | 大数据量流式请求消息收发 | 不适用 | ➖ | 无网络/消息 API |
| 38 | Scheme 跳转协议 | 不适用 | ➖ | 无跳转/链接能力 |
| 39 | SSL 自定义证书/双向认证 | 不适用 | ➖ | 无网络请求能力 |
| 40 | HTTP/HTTPS 报文 | 不适用 | ➖ | 无 HTTP 能力 |
| 41 | 消息队列（120 次/秒） | 不适用 | ➖ | 无消息队列 API；高频事件流已由 F1/`010` 覆盖 |

---

## 三、源码-文档-Demo 三方交叉比对

> Ground truth：`Draggable.js` 的 `propTypes`/`defaultProps` 与 `index.d.ts` 的 `IDraggableProps`，共 **26 个字段**（18 属性 + 8 回调）。

### 3.1 已实现但文档未体现且 demo 未覆盖（🔴 重点缺失）

| 组件/模块 | 属性名 | 类型 | 源码位置 | 文档 | Demo | 说明 |
|-----------|--------|------|---------|------|------|------|
| Draggable | — | — | `Draggable.js` | — | — | **无**：源码全部 26 字段文档均已记录、demo 均已使用 |

### 3.2 已实现、文档有但 demo 未覆盖（⚠️ 缺测试）

| 组件/模块 | 属性名 | 类型 | 源码位置 | 文档 | Demo | 说明 |
|-----------|--------|------|---------|------|------|------|
| Draggable | — | — | — | — | — | **无** |

### 3.3 已实现、demo 有但文档未体现（ℹ️ 文档需补充）

| 组件/模块 | 属性名 | 类型 | 源码位置 | 文档 | Demo | 说明 |
|-----------|--------|------|---------|------|------|------|
| Draggable | — | — | — | — | — | **无** |

### 3.4 文档有但源码未实现（⚠️ 文档过时或未移植）

| 组件/模块 | 属性名 | 文档描述 | 源码搜索结果 | 说明 |
|-----------|--------|---------|------------|------|
| Draggable | — | — | — | **无**：README 描述与上游 3.3.0 一致 |

### 3.5 全量 API 覆盖总览

| 组件/模块 | 属性总数 | 源码有 | 文档有 | Demo 有 | 完全覆盖率 |
|-----------|---------|--------|--------|--------|-----------|
| Draggable（属性） | 18 | 18 | 18 | 18 | 100% |
| Draggable（事件回调） | 8 | 8 | 8 | 8 | 100% |
| **合计** | **26** | **26** | **26** | **26** | **100%** |

**结论**：接口字段层无遗漏；但"字段被使用" ≠ "字段全部取值/边界/非法值被测试"，测试因子维度的缺口见第四~七章。

---

## 四、枚举取值展开明细

### 因子 22 - 文件格式（按 F22 全量；本库无文件 I/O，全部不适用）

| 类别 | 取值 | 覆盖 |
|------|------|------|
| 文档格式 | txt、pdf、doc、docx、xml、html、htm、csv、json、md、rtf、xls、xlsx、ppt、pptx、log | ➖ 不支持（无文件读写 API） |
| 压缩格式 | zip、rar、7z、tar、gz、bz2、xz | ➖ 不支持 |
| 编码格式 | base64、utf-8、utf-16、gbk、gb2312、ascii、binary | ➖ 不支持 |
| 图片格式（作为文件） | png、jpg/jpeg、bmp、webp、gif、tiff/tif、heic/heif、svg、ico | ➖ 无文件读写；图片渲染见 F25 |
| 音频格式（作为文件） | mp3、wav、aac、ogg、flac、m4a、amr、opus、wma | ➖ 不支持 |
| 视频格式（作为文件） | mp4、ts、avi、mov、mkv、flv、wmv、m4v、3gp、webm、mpeg/mpg | ➖ 不支持 |

### 因子 25 - 图片格式（按 F25 全量）

| 类别 | 取值 | 覆盖 | 证据/缺失 |
|------|------|------|----------|
| 静态图片 | png | ✅ | `009:43` logo.png |
| 静态图片 | jpg/jpeg | ✅ | `009:52` logo.jpg |
| 静态图片 | webp(静态) | ✅ | `009:61` logo.webp |
| 静态图片 | gif(静态) | ⚠️ | 仅有动图 gif，无静态 gif 单帧用例 |
| 静态图片 | bmp | ❌ | 缺资源与用例 |
| 静态图片 | tiff/tif | ❌ | 缺 |
| 静态图片 | heic/heif | ❌ | 缺 |
| 静态图片 | svg | ❌ | 缺 |
| 静态图片 | ico | ❌ | 缺 |
| 静态图片 | psd | ❌ | 缺 |
| 静态图片 | tga | ❌ | 缺 |
| 动图 | gif(动画) | ✅ | `009:71` logo_anim.gif，含拖动共存 |
| 动图 | apng | ❌ | 缺 |
| 动图 | webp(动画) | ❌ | 缺 |
| 动图 | avif(动画) | ❌ | 缺 |
| 动图 | mng | ❌ | 缺 |
| 编码/传输 | base64 data URI | ❌ | 源码 `imageSource: number`（require），本身不支持字符串 URI |
| 编码/传输 | blob URL | ❌ | 不支持 |
| 编码/传输 | 本地文件路径 | ⚠️ | 仅 `require()` 打包资源，未测 rawfile/沙箱路径 |
| 编码/传输 | 网络 URL(http/https) | ❌ | 不支持（类型为 number） |
| 特殊 | SVG 矢量(可缩放) | ❌ | 缺 |
| 特殊 | 多帧序列 | ⚠️ | 仅 gif 一种多帧 |
| 特殊 | HDR | ❌ | 缺 |

### 因子 26 / 27 / 28 - 视频、编解码、音频（全部不适用）

| 因子 | 子项/格式 | 覆盖 |
|------|----------|------|
| F26 | 容器 mp4/ts/avi/mov/mkv/flv/wmv/m4v/3gp/webm/mpeg/m2ts/f4v/rmvb/vob | ➖ 不支持 |
| F26 | 编码 H.264/H.265/H.263/VP8/VP9/AV1/MPEG-2/MPEG-4/WMV3/Theora/ProRes | ➖ 不支持 |
| F26 | 流媒体 HLS/DASH/RTSP/RTMP/HTTP-FLV/裸TS/SRT/本地流 | ➖ 不支持 |
| F26 | 字幕 SRT/ASS/SSA/VTT/PGS/内嵌 | ➖ 不支持 |
| F26 | 清晰度 360P/480P/720P/1080P/1440P/2160P/4320P | ➖ 不支持 |
| F26 | 失效视频 404/损坏头/空文件/截断/无音轨/无视频轨 | ➖ 不支持 |
| F27 | 硬编/软编/硬解/软解/GPU/DSP/NPU/MediaCodec/4 种组合 | ➖ 不支持 |
| F28 | 有损 mp3/aac/ogg/opus/amr/amr-wb/wma/m4a；无损 flac/ape/alac/wavpack；PCM wav/pcm/aiff；流式；录音；base64 | ➖ 不支持 |

### 因子 29 - 动画类型（按 F29 全量）

| 类别 | 取值 | 覆盖 | 证据/缺失 |
|------|------|------|----------|
| 文件型动图 | gif | ✅ | `009:71` logo_anim.gif |
| 文件型动图 | apng | ❌ | 缺 |
| 文件型动图 | webp(动画) | ❌ | 缺 |
| 文件型动图 | avif(动画) | ❌ | 缺 |
| 文件型动图 | mng | ❌ | 缺 |
| 文件型动图 | flif | ❌ | 缺 |
| 矢量动画 | svg(SMIL/CSS) | ❌ | 缺 |
| 矢量动画 | svga | ❌ | 缺 |
| JSON 动画 | Lottie(json) | ❌ | 不支持 |
| JSON 动画 | PAG | ❌ | 不支持 |
| JSON 动画 | Rive(riv) | ❌ | 不支持 |
| 序列帧 | sprite sheet | ❌ | 缺 |
| 序列帧 | PNG 序列 | ❌ | 缺 |
| 代码型动画 | CSS Animation / Transition | ❌ | RN 无 CSS 动画 |
| 代码型动画 | RN Animated API | ✅ | `004`/`011` `shouldReverse` spring（Animated.spring） |
| 代码型动画 | Reanimated | ❌ | 未使用 |
| 代码型动画 | Skia 动画 | ❌ | 未使用 |
| 3D/物理 | 骨骼动画 | ❌ | 不支持 |
| 3D/物理 | 物理模拟动画 | ❌ | 不支持 |

### 因子 34 - 特殊字符（按 F34 全量）

| 类别 | 取值 | 覆盖 | 证据/缺失 |
|------|------|------|----------|
| 控制字符 | \n | ✅ | `008:59` `'a\nb\tc'` |
| 控制字符 | \t | ✅ | `008:59` |
| 控制字符 | \r | ❌ | 缺 |
| 控制字符 | \0 | ❌ | 缺 |
| 控制字符 | \f | ❌ | 缺 |
| 控制字符 | \v | ❌ | 缺 |
| 控制字符 | \b | ❌ | 缺 |
| Unicode | 中文 | ✅ | `008:109` |
| Unicode | 日文 | ❌ | 缺 |
| Unicode | 韩文 | ❌ | 缺 |
| Unicode | 阿拉伯文(RTL) | ❌ | 缺 |
| Unicode | emoji 😀🎉 | ✅ | `008:48` |
| Unicode | 组合 emoji（家庭/彩虹旗 ZWJ） | ❌ | 缺 |
| 零宽 | \u200b | ✅ | `008:87` |
| 零宽 | \u200c | ❌ | 缺（仅用了 \u200b 与 \u200d） |
| 零宽 | \u200d | ✅ | `008:87` |
| 零宽 | \u200e / \u200f | ❌ | 缺 |
| 零宽 | \ufeff(BOM) | ❌ | 缺 |
| 转义 | `\` 反斜杠 | ❌ | 缺 |
| 转义 | `'` | ✅ | `008:98` |
| 转义 | `"` | ✅ | `008:98` |
| 转义 | `` ` `` | ✅ | `008:98` |
| SQL 注入 | `'` `"` `;` | ✅ | `008:98` 含引号与分号字符（非注入上下文） |
| SQL 注入 | `--`、`/*`、`xp_`、`UNION`、`DROP`、`OR 1=1` | ❌ | 缺 |
| 空白 | 半角空格 | ✅ | `008:109` |
| 空白 | 全角空格 | ✅ | `008:109` |
| 空白 | 不间断空格 \u00a0 | ❌ | 缺 |
| 空白 | 连续多空格 | ❌ | 缺 |
| 特殊符号 | `#$%&@*^~\|{}[]()<>!?:;,.+-=/\` | ⚠️ | 仅个别（引号、分号、点号）；未系统覆盖 |

### 因子 40 - HTTP 报文（按 F40 全量；本库无网络能力，全部不适用）

| 类别 | 覆盖 |
|------|------|
| 请求方法 GET/POST/PUT/PATCH/DELETE/HEAD/OPTIONS/TRACE/CONNECT | ➖ 不支持 |
| 状态码 1xx/2xx/3xx/4xx/5xx 全部 | ➖ 不支持 |
| 请求头/响应头全部 | ➖ 不支持 |
| 请求体/响应体全部格式 | ➖ 不支持 |

---

## 五、组合覆盖分析

| 组合维度 | 覆盖 | 说明 |
|---------|------|------|
| children × imageSource × renderText 优先级 | ✅ | `001` C（image+text）、D（children+image+text）验证三层优先级 |
| renderSize × isCircle | ✅ | `001` B(56 圆)、C(80)、`007` 0/600 |
| 多实例 × 运行时非测量属性切换 | ✅ | `006` X1 renderText、X2 isCircle/disabled |
| minX × minY × maxX × maxY × debug | ⚠️ | `003` 四边同时 + debug；无单边隔离、无 `min==max`/`min>max` |
| min/max × shouldReverse | ❌ | 无"边界约束 + 回弹"组合用例 |
| z × debug | ❌ | 遗留问题 2（debug 边框不参与 zIndex）无复现场景 |
| shouldReverse × onReverse 偏移 | ⚠️ | `004` {0,0} 与 {0,40}；缺负偏移/超大/非法返回 |
| touchableOpacityProps × animatedViewProps 同实例 | ❌ | `005` 分别作用于 P1/P2 两个实例，未在同一实例组合 |
| disabled × 手势回调 | ✅ | `004` 禁用实例 4 类回调计数应保持 0；`006` 运行时禁用/恢复 |
| disabled × shouldReverse | ❌ | 无组合用例 |
| imageSource × renderSize × 动图 | ✅ | `009` 64dp gif 拖动共存 |
| onDrag × onDragRelease × onRelease | ✅ | `002` 拖拽链路一次触发三回调并校验 wasDragging=true |

---

## 六、边界值覆盖分析

| 属性 | 测试值 | 边界评估 |
|------|--------|---------|
| `renderSize` | 0、36(默认)、44、48、56、64、80、600 | ✅ 0/默认/超大；❌ 负值、NaN、小数极值 |
| `x` / `y` | -24、20~300、W+80（越右缘） | ✅ 负值/越界；❌ 超大负值、NaN、默认 0 未单独断言 |
| `z` | -5、1、3、10 | ✅ 负/正/层叠；❌ 0、超大、非数字 |
| `renderText` | ''、'＋'(默认)、'A'、500 字符、特殊字符 | ✅ 空/长/特殊；❌ 纯空格、BOM |
| `renderColor` | 合法色值、'not-a-color' | ✅ 非法字符串不崩溃；❌ rgba/透明/空串 |
| `isCircle` | true、false、运行时切换 | ✅ 布尔两值 |
| `disabled` | true、false、运行时切换 | ✅ 两值 + 动态 |
| `shouldReverse` | true（默认 false 隐含） | ⚠️ 只测 true；未测 true 且无 onReverse 的默认回退 |
| `minX/minY/maxX/maxY` | minX=0、minY=150、maxX=W-20、maxY=H-200 | ⚠️ 仅一组四边；❌ 单边、相等、冲突、负值、初始越界 |
| `animatedViewProps` | testID、accessibilityLabel | ⚠️ 未测 style/pointerEvents |
| `touchableOpacityProps` | activeOpacity=0.2 | ⚠️ 未测 onPress/disabled/style/hitSlop |
| `onReverse` 返回值 | {0,0}、{0,40} | ⚠️ 未测负偏移/超大/undefined |
| `onDragRelease.bounds` | L/T/R/B 四边 | ✅ 数值 + 钳制后值 |

---

## 七、缺失项汇总（按优先级）

### P0（阻塞级，直接影响版本质量判定）
1. **F14 编译模式**：未验证 release 编译；纯 JS 库仍需确认 release 打包（Metro/Hermes）下组件与动画正常。
2. **F3 手势取消/半截手势**：无 PanResponder 终止路径（onPanResponderTerminate）与资源释放验证，仅 011 人工提示。
3. **F32 入参非法值**：`renderSize` 负值/NaN、`isCircle`/`disabled` 非布尔、`min>max` 等非法入参未覆盖。

### P1（高优先级，覆盖明显不全）
4. **F25 图片格式全量**：缺 bmp/tiff/heic/svg/ico、apng/动画 webp/avif/mng、base64/data URI。
5. **F34 特殊字符全量**：缺 \r/\0/\f/\v/\b、日韩阿拉伯文、组合 emoji、\u200c/\u200e/\u200f/BOM、反斜杠、SQL 注入关键字、NBSP。
6. **F29 动画类型全量**：仅 gif + RN Animated，缺 SVG/SVGA/Lottie/序列帧/Reanimated。
7. **F33 回调参数完整性**：gestureState 仅校验 dx/dy，其余 7 个字段未验证。
8. **F24 资源路径**：未区分 rawfile/沙箱，且源码本身不支持网络 URL/base64（需文档明确能力边界）。

### P2（中优先级）
9. **F11 多动画并发**：多个 shouldReverse 同时回弹未测。
10. **F18 深色模式**：无深浅色切换用例。
11. **F7 小窗/分屏恢复**：仅折叠，未测小窗。
12. **F10 反复创建销毁动画**：无 N 次挂载/卸载压力。
13. **F16/F17 锁屏/折叠悬停**：仅人工，无悬停。

### P3（低优先级）
14. 组合缺口：边界×回弹、z×debug、disabled×shouldReverse、透传属性同实例。
15. 默认值显式断言（x/y=0、renderSize=36）缺 testID 锚点。

---

## 八、需补充测试场景清单

> 对每个 ⚠️/❌ 适用因子设计场景卡片，涉及属性穷尽该场景关联项。

### SC-1: 手势取消与半截手势资源释放
- **对应因子**：F3 滑动返回手势不抬起手指
- **涉及组件**：Draggable
- **涉及属性**：

  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | onDrag | func | event,gestureState | 正常拖拽 | 手势被系统打断时是否触发 |
  | onDragRelease | func | event,gs,bounds | 正常松手 | 终止/取消路径 |
  | onPressOut | func | event | 正常抬起 | 未完成手势的 pressOut |
  | disabled | bool | true/false | 两值 | 拖拽中途切换 |

- **前置条件**：已打开 011 页面，球处于初始位置。
- **测试步骤**：
  1. 按住球向左拖到屏幕边缘，停住不抬手 2s。
  2. 在按住状态触发系统返回手势（边缘右滑/返回）。
  3. 松开手指，回到页面。
  4. 再次拖动球，观察计数。
- **预期结果**：页面无白屏/崩溃；再次拖动 `onDragRelease` 正常 +1；无残留悬浮/位移错乱。
- **优先级**：P0

### SC-2: 小窗/分屏隐藏后恢复
- **对应因子**：F7 小窗模式页面隐藏恢复
- **涉及组件**：Draggable、DraggableDemoSuite
- **涉及属性**：

  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | x / y | number | ≥0 或负 | 常规/负值 | 恢复后位置保持 |
  | shouldReverse | bool | true/false | true | 恢复后动画状态 |
  | onDragRelease | func | event,gs,bounds | 正常 | 恢复后是否仍可拖 |

- **前置条件**：011 页面已渲染；系统支持小窗/分屏。
- **测试步骤**：
  1. 拖动左球到 (200,300)，记录位置。
  2. 将应用切到小窗/分屏模式。
  3. 恢复全屏。
  4. 观察页面与球位置、拖动计数。
- **预期结果**：无白屏（僵尸引擎）；球位置保持或按契约复位；拖动仍生效。
- **优先级**：P2

### SC-3: 反复创建销毁带动画实例
- **对应因子**：F10 多线程架构下反复创建销毁动画
- **涉及组件**：Draggable、Demo 导航
- **涉及属性**：

  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | shouldReverse | bool | true/false | true | 反复挂载 |
  | onReverse | func | ()=>{x,y} | 调用 2+ 次 | 高频调用 |
  | debug | bool | true/false | true | 反复挂载 |

- **前置条件**：Demo 列表页可用。
- **测试步骤**：
  1. 进入"回弹与禁用交互"页，返回列表，重复 20 次。
  2. 每次进入后触发一次回弹。
  3. 观察内存与崩溃日志。
- **预期结果**：20 次循环无崩溃、无 OOM、回弹动画每次正常。
- **优先级**：P2

### SC-4: 多个回弹动画同时播放
- **对应因子**：F11 多个动画同时播放
- **涉及组件**：Draggable
- **涉及属性**：

  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | shouldReverse | bool | true | true（单/双实例串行） | 多实例同时 |
  | onReverse | func | ()=>{x,y} | {0,0}/{0,40} | 同时调用 |
  | z | number | 任意 | 3 | 动画期间层叠 |

- **前置条件**：放置 3 个 `shouldReverse` 球。
- **测试步骤**：
  1. 同时按住三个球并拖动。
  2. 同时松手，触发三条 spring 回弹。
  3. 观察三条动画是否同时完整播放、无卡顿/中断。
- **预期结果**：三球均回弹到各自 onReverse 目标；无动画丢帧或停在半途。
- **优先级**：P1

### SC-5: debug / release 双编译模式
- **对应因子**：F14 编译模式
- **涉及组件**：整库 + example 工程
- **涉及属性**：全部 26 字段（回归）
- **前置条件**：可切换 `debug` / `release` 构建。
- **测试步骤**：
  1. release 模式构建并安装 HAP。
  2. 逐页执行 001~010 核心操作。
  3. 记录与 debug 模式的行为差异。
- **预期结果**：release 下渲染/拖拽/回调/回弹与 debug 一致；无白屏/崩溃。
- **优先级**：P0

### SC-6: 锁屏/解锁状态
- **对应因子**：F16 屏幕解锁状态
- **涉及组件**：Draggable
- **涉及属性**：

  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | onDragRelease | func | event,gs,bounds | 前台正常 | 锁屏前后 |
  | shouldReverse | bool | true | 前台 | 锁屏中断回弹 |

- **测试步骤**：拖动球中途锁屏→解锁→观察；解锁后再拖动。
- **预期结果**：无白屏；计数保持；拖动恢复。
- **优先级**：P3

### SC-7: 折叠展开与悬停
- **对应因子**：F17 屏幕展开状态
- **涉及组件**：Draggable、Dimensions
- **涉及属性**：x/y（尺寸变化后的坐标）、shouldReverse、onDragRelease
- **测试步骤**：折叠态拖动→展开→观察窗口变化计数与球位置；再测悬停（half-fold）。
- **预期结果**：Dimensions change 计数增加；无越界/白屏；悬停态可用。
- **优先级**：P2

### SC-8: 深色/浅色模式切换
- **对应因子**：F18 深色模式状态
- **涉及组件**：Draggable
- **涉及属性**：

  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | renderColor | string | 任意 RN 色 | 固定色 | 深浅主题色/透明 |
  | renderText | string | 任意文本 | '＋' 白字 | 浅色背景可读性 |
  | isCircle | bool | true/false | 两值 | — |

- **测试步骤**：系统切换深色→浅色，观察默认球与自定义球的可读性/渲染。
- **预期结果**：无渲染异常；默认白字在浅色背景仍可辨识（或记录已知限制）。
- **优先级**：P2

### SC-9: 资源读取路径与图片格式全量
- **对应因子**：F24 资源文件读取路径、F25 媒体资源-图片
- **涉及组件**：Draggable
- **涉及属性**：

  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | imageSource | number(require) | png/jpg/webp/gif… | png/jpg/webp/gif | bmp/tiff/heic/svg/ico、apng/动画 webp/avif/mng |
  | renderSize | number | ≥0 | 64 | 0 与 formats 组合 |
  | animatedViewProps | object | testID 等 | testID | 与格式组合 |

- **测试步骤**：逐一替换 imageSource 资源为全量格式清单中的每种格式，进入 009 页面观察渲染与点击。
- **预期结果**：支持的格式正常渲染；不支持的格式按 RN Image 行为降级且不崩溃；记录支持矩阵。
- **优先级**：P1

### SC-10: 动画类型全量
- **对应因子**：F29 媒体资源-动画&动图
- **涉及组件**：Draggable、Animated
- **涉及属性**：imageSource（gif/apng/webp 动图）、shouldReverse/onReverse（代码型动画）、x/y/z
- **测试步骤**：分别用 gif/apng/动画 webp/avif 作为 imageSource；再验证 spring 回弹；记录支持情况。
- **预期结果**：支持的动图正常循环且可拖动；不支持类型不崩溃；spring 动画完整。
- **优先级**：P1

### SC-11: 接口入参非法值与边界冲突
- **对应因子**：F32 接口入参取值
- **涉及组件**：Draggable
- **涉及属性**：

  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|---------|
  | renderSize | number | ≥0, 默认36 | 0/600/44… | 负值、NaN、小数 |
  | x / y | number | 任意 | -24/屏外 | 极大负、NaN |
  | z | number | 任意 | -5/1/10 | 0、NaN |
  | minX/minY/maxX/maxY | number | 逻辑有序 | 一组四边 | 相等、min>max、单边、负值 |
  | isCircle | bool | true/false | 两值 | 非布尔 |
  | disabled | bool | true/false | 两值 | 非布尔 |
  | onReverse | func | ()=>{x,y} | {0,0}/{0,40} | 返回 undefined/负值/超大 |

- **测试步骤**：按上表逐一传入缺失取值，进入 007/003/004 观察。
- **预期结果**：非法值不崩溃、按合理默认降级；边界冲突有明确行为。
- **优先级**：P0

### SC-12: 回调参数与返回值完整性
- **对应因子**：F33 接口返回值
- **涉及组件**：Draggable
- **涉及属性**：onDrag（gestureState 全字段）、onDragRelease（bounds）、onRelease（wasDragging）、onReverse（返回值）
- **测试步骤**：拖动时打印 gestureState 的 stateID/moveX/moveY/x0/y0/dx/dy/vx/vy/numberActiveTouches；核对 bounds 四边；核对 wasDragging true/false。
- **预期结果**：字段齐全且数值合理；bounds 与组件实际位置一致；wasDragging 正确区分拖动/轻点。
- **优先级**：P1

### SC-13: 特殊字符全量渲染
- **对应因子**：F34 特殊字符
- **涉及组件**：Draggable
- **涉及属性**：renderText（全量字符）、children、renderSize、isCircle
- **测试步骤**：按第四章 F34 表逐类构造文本，渲染并点击/拖动。
- **预期结果**：不崩溃；文本按预期显示/换行；回调正常。
- **优先级**：P1

### SC-14: 多实例非测量属性组合切换
- **对应因子**：F9（已覆盖，补充组合）
- **涉及组件**：Draggable
- **涉及属性**：renderText、isCircle、disabled、renderColor、renderSize、z
- **测试步骤**：多实例下同时切换文本+形状+颜色+层级，验证命中对应实例。
- **预期结果**：仅目标实例变化，其他实例不受影响。
- **优先级**：P3

---

## 九、完整场景测试用例清单

### TC-1: 渲染与内容优先级（正常流）

**场景描述**：验证默认渲染、自定义渲染、图片、children 的优先级与尺寸行为。

**涉及 API 清单**：
| API/组件 | 用途 | 参数取值 |
|---------|------|---------|
| Draggable | 被测组件 | 多实例 |
| renderText | 文本 | '＋'(默认)/'A'/'IMG'/'D' |
| renderSize | 尺寸 | 36/56/80 |
| renderColor | 背景色 | 默认/black/#4a90d9/#34495e |
| isCircle | 圆形 | true |
| imageSource | 图片 | logo.png |
| children | 自定义内容 | View+Text |
| x / y / z | 定位与层级 | (20,140)…/(1,10) |
| onShortPressRelease | 点击回调 | 更新最近点击文本 |
| animatedViewProps | 透传 | testID |
| touchableOpacityProps | 透传 | activeOpacity=0.2 |

**前置条件**：进入 001/005 页面；资源 logo.png 存在。

**测试步骤**：
1. 点击缺省实例（＋），入参无自定义；预期"最近点击: A 缺省渲染"。
2. 点击圆形实例；预期"B 圆形"。
3. 点击 image+text 实例；预期显示图片（image 优先），"C imageSource"。
4. 点击 children+image+text 实例；预期显示 children，"D children"。
5. 检查 E(z=1)/F(z=10) 重叠区点击命中 F；预期"F z=10"。
6. 进入 005，按住 P1 观察透明度 0.2；查询 P2 控件的 testID。

**预期结果**：
1. 优先级 children > imageSource > renderText 成立。
2. isCircle 半径=renderSize；z 大者在上。
3. 透传属性生效；无崩溃。
4. 默认 renderText='＋'、renderSize=36。

**覆盖因子映射**：
| 因子 | 名称 | 覆盖情况 |
|------|------|---------|
| F1 | 连续点击 | 各实例点击 |
| F9 | 多实例非测量属性 | 多实例并存 |
| F32 | 接口入参取值 | 多取值 |
| F36 | 组件边界尺寸 | 0/80 |

**优先级**：P0

### TC-2: 拖拽手势与事件回调闭合链路（正常流）

**场景描述**：一次拖动/短按/长按分别触发对应回调并校验参数，验证事件互斥。

**涉及 API 清单**：
| API | 用途 | 参数 |
|-----|------|------|
| onDrag | 拖动每帧 | dx/dy |
| onDragRelease | 松手 | bounds |
| onRelease | 交互结束 | wasDragging |
| onShortPressRelease | 轻点 | event |
| onLongPress | 长按 | event |
| onPressIn | 按下 | event |
| onPressOut | 抬起 | event |
| x/y/z | 定位 | 60,280,默认 |

**前置条件**：进入 002；计数器全 0。

**测试步骤**：
1. 拖动球一段距离松手；预期 onDrag≥1、onDragRelease=1、onRelease=1(wasDragging=true)、bounds 更新。
2. 轻点球；预期 onShortPressRelease=1、onPressIn/onPressOut 增加、onRelease(wasDragging=false)。
3. 长按球 1s 后松手；预期 onLongPress=1，onShortPressRelease 不增加。

**预期结果**：7 类回调按语义触发；长按与短按互斥；bounds 四边合理；无重复计数。

**覆盖因子映射**：F1（连续点击）、F3（按压释放）、F5（生命周期）、F33（回调参数）。

**优先级**：P0

### TC-3: 边界约束与 debug 可视化（边界流）

**场景描述**：验证 minX/minY/maxX/maxY 四边钳制与 debug 框。

**涉及 API**：minX=0、minY=150、maxX=W-20、maxY=H-200、debug、onDragRelease、renderSize=44、x/y。
**前置条件**：进入 003。
**测试步骤**：
1. 向左拖越界，预期 left 钳制到 0；记录 bounds。
2. 向上拖越界，预期 top 钳制到 150。
3. 向右/向下拖，预期 right/bottom 不超上限。
4. 观察红色 debug 矩形。
**预期结果**：四边钳制精确（容差 1dp）；宽度保持 44；debug 框可见。
**覆盖因子映射**：F32（入参）、F33（bounds 返回）、F36（尺寸）。
**优先级**：P0

### TC-4: 回弹与禁用（正常流 + 异常流）

**场景描述**：验证 shouldReverse 回弹目标与 disabled 完全禁用。

**涉及 API**：shouldReverse、onReverse、disabled、onDrag、onDragRelease、onPressIn、onShortPressRelease。
**前置条件**：进入 004。
**测试步骤**：
1. 拖"不回弹"球松手，预期停留终点。
2. 拖"回弹"球松手，预期弹回原位，onReverse 计数 +1。
3. 观察"偏移"球挂载即下移 40（onReverse 挂载调用）。
4. 拖/按"禁用"球，预期禁用事件数保持 0、无按压反馈。
**预期结果**：回弹目标=onReverse 返回值；禁用实例零事件；无崩溃。
**覆盖因子映射**：F3（按压）、F5（挂载）、F32、F33。
**优先级**：P0

### TC-5: 多实例运行时属性切换（正常流 + 边界流）

**场景描述**：验证多实例下运行时切换非测量属性命中正确实例。

**涉及 API**：renderText（一代/二代）、isCircle（圆/方）、disabled（开/关）、onShortPressRelease。
**前置条件**：进入 006。
**测试步骤**：
1. 点击 X1 基线=1；切换文本为"二代"，再点 X1 预期=2 且控件树显示"二代"。
2. 禁用 X2 后点击无效；恢复后点击=1。
3. 切换 X2 形状后仍可交互，点击=2。
**预期结果**：属性切换命中目标实例，其他实例不受影响；禁用期间无回调。
**覆盖因子映射**：F9（多实例非测量属性）、F1、F32。
**优先级**：P1

### TC-6: 系统状态与中断恢复（异常流）

**场景描述**：验证切后台/锁屏/折叠后页面与拖动恢复。

**涉及 API**：shouldReverse、onReverse、onDragRelease、onShortPressRelease、Dimensions、x/y。
**前置条件**：进入 011；记录初始计数与窗口尺寸。
**测试步骤**：
1. 拖动左/右球各一次，记录计数。
2. 切后台 ≥30s 回前台；预期无白屏、计数保持。
3. 锁屏→解锁；预期同上。
4. 折叠→展开（及悬停）；预期 Dimensions 变化计数 +1、布局正常。
**预期结果**：各状态切换后页面可交互、计数不丢、无僵尸引擎白屏。
**覆盖因子映射**：F5（生命周期）、F7（小窗/分屏相关）、F16（锁屏）、F17（折叠）。
**优先级**：P1

---

## 十、改进建议

1. **优先补 release 编译验证（F14）**：纯 JS 库在 release/Hermes 下的动画与手势可能与 debug 不同，应纳入发布门禁。
2. **补手势取消路径（F3）**：在 `Draggable` 侧验证 PanResponder 被系统中断时 `onPressOut`/`onDragRelease` 的行为，必要时在库中补 `onPanResponderTerminate`。
3. **建立图片/动画格式支持矩阵（F25/F29）**：以资源目录形式补齐 bmp/tiff/heic/svg/ico、apng/动画 webp/avif；不支持的格式在 README 明确标注。
4. **特殊字符用例模板化（F34）**：按"控制/Unicode/零宽/转义/SQL/空白/符号"7 类各加一组实例，避免零散覆盖。
5. **入参非法值与边界冲突（F32）**：为每个 number/bool 属性补负值/NaN/非布尔/min>max 用例。
6. **回调参数完整性（F33）**：002 页面扩展日志，打印 gestureState 全字段。
7. **深色模式与多实例主题（F18）**：增加系统主题切换验证，默认白字在浅色背景的可读性需明确。
8. **多动画并发与反复挂载（F10/F11）**：增加 3 球同时回弹与 20 次循环挂载压力用例。

---

> 说明：本报告为测试因子维度扫描；接口字段级覆盖率另见同目录《react-native-draggable 接口覆盖检查报告》。扫描过程未克隆外部源码（demo 与库源码均为本地路径），无需清理临时目录。
