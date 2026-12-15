# react-native-file-logger 测试因子覆盖扫描报告

> 报告日期：2026-12-15
> 库名称：`@react-native-ohos/react-native-file-logger`（版本：`0.7.3-beta.1`）
> Demo 路径：本地 `D:\AI\react-native-file-logger\rntpc_react-native-file-logger-master\example`；远端 `https://gitcode.com/CPF-RN/rntpc_react-native-file-logger/tree/master/example`
> 文档链接：`https://gitcode.com/CPF-RN/rntpc_react-native-file-logger/tree/master`
> 扫描方法：以 `src/index.ts`（JS 公开 API）、`src/NativeFileLogger.ts`（TurboModule Spec）、`harmony/rn_file_logger/src/main/ets/`（原生实现）为 ground truth，逐测试因子交叉比对 demo、README 与 CPTF 用例。

## 一、总体结论

| 维度 | 结论 |
| --- | --- |
| 测试因子覆盖数 | 12 / 41 涉及（其余 29 项不适用） |
| 已覆盖 | 2（F34、F37） |
| 部分覆盖 | 7（F1、F5、F20、F22、F32、F33、F41） |
| 未覆盖 | 3（F14、F15、F23） |
| 不适用 | 29 |
| 公开 API 入口覆盖 | 13 / 13 方法、4 / 4 导出、8 / 8 ConfigureOptions、4 / 4 SendByEmailOptions、4 / 4 LogLevel，100% |
| 枚举取值展开覆盖 | 日志级别 4/4、特殊字符 9 类矩阵、滚动选项 0/默认/自定义均有覆盖；文件编码/超长路径/负数边界未覆盖 |
| 组合覆盖 | `logLevel × write`、`dailyRolling × maximumFileSize`、`logsDirectory × logPrefix`、分享参数组合覆盖良好；`captureConsole × logLevel`、`dailyRolling=true × maximumFileSize=0`、跨天归档未覆盖 |
| 边界值覆盖 | `maximumFileSize=0`、`maximumNumberOfFiles=0`、`16KB` 单条、`3×16KB`、空消息、`500` 条压测有覆盖；默认 `1MB`/`5`、负数、超长路径、跨天边界未覆盖 |

**结论先行**：该库公开 API 入口覆盖完整，`ConfigureOptions`/`SendByEmailOptions` 每个属性都有 demo 入口，`logLevel` 门控、`formatter`、`captureConsole`、`logsDirectory/logPrefix`、滚动 0 值、16KB 大消息、特殊字符矩阵均有**文件内容级自动断言**，测试深度在同类库中较高。主要缺口为：**构建模式/编译参数无记录**、**超长路径未覆盖**、**未配置状态与 `CannotSendMail` 精确错误语义未验证**、**默认滚动值（1MB/5）被刻意绕开**、**120 次/秒消息队列压测未覆盖**。

## 二、测试因子逐项扫描表

> ✅ 已覆盖　⚠️ 部分覆盖　❌ 未覆盖　➖ 不适用

| # | 因子名称 | 适用性 | 覆盖度 | 证据/缺失说明 |
|---|---------|--------|--------|-------------|
| 1 | 连续点击 | 涉及 | ⚠️ | `002_file_manage_page.tsx:12-20` 一次点击写 500 条、`005_configure_options_page.tsx:316-318/342-344` 连续写 60/120 条，属于 API 级连续调用；但无同一按钮快速连点/防抖/重复 configure 竞争用例。 |
| 2 | 多指操作 | 不适用 | ➖ | 纯文件日志 API，无手势/缩放。 |
| 3 | 滑动返回手势不抬起手指 | 不适用 | ➖ | 无手势/页面转场资源绑定。 |
| 4 | 拖动视频进度条 | 不适用 | ➖ | 无视频。 |
| 5 | 页面生命周期阶段 | 涉及 | ⚠️ | `008_lifecycle_manual_page.tsx:19-115` 以人工步骤覆盖切后台、杀进程重启、重启后追加日志；无自动化断言；demo 页面切换（`example/cptf/index.tsx:16-43`）未验证配置在页面卸载/重建后的状态。 |
| 6 | 页面启动模式 | 不适用 | ➖ | 单 Ability 内 testerino 面板，不涉及启动模式。 |
| 7 | 小窗模式页面隐藏恢复 | 不适用 | ➖ | 日志写入不依赖渲染 surface/引擎；隐藏恢复不影响文件句柄语义。 |
| 8 | 反复拉起/关闭弹窗 | 不适用 | ➖ | demo 无 Modal；分享面板为系统半模态，非本库弹窗。 |
| 9 | 多实例切换时触发非测量属性变化 | 不适用 | ➖ | 无多实例 UI 组件。 |
| 10 | 多线程架构下反复创建销毁动画 | 不适用 | ➖ | 无动画。 |
| 11 | 多个动画同时播放 | 不适用 | ➖ | 无动画。 |
| 12 | 多水印重叠 | 不适用 | ➖ | 无水印。 |
| 13 | 音视频播放中断继续播放 | 不适用 | ➖ | 无音视频。 |
| 14 | 编译模式 | 涉及 | ❌ | `buildEnv.sh` 仅定义构建目录；无 debug/release 双模式运行记录；`example/scripts/create-build-profile.js` 仅复制模板。 |
| 15 | 编译参数 | 涉及 | ❌ | 存在 `ohosTest` 模块（`example/harmony/entry/src/ohosTest`），但无 `--OhosTest`/`--OhosSdk`/`-fPIC` 参数覆盖说明或构建记录。 |
| 16 | 屏幕解锁状态 | 不适用 | ➖ | 文件日志不依赖屏幕交互；切后台连续性由 F5 覆盖。 |
| 17 | 屏幕展开状态 | 不适用 | ➖ | 无折叠屏布局/属性。 |
| 18 | 深色模式状态 | 不适用 | ➖ | 无主题/颜色 API。 |
| 19 | 视频通话 | 不适用 | ➖ | 无音视频通话。 |
| 20 | 保存文件 | 涉及 | ⚠️ | 日志默认写入沙箱 `cacheDir/logs`（`FileLoggerModule.ts:37-41`、`LogRollingEngine.ts:55-78`），`006_configure_options.test.ts:202-216` 断言 `cache/logs`；`:273-283` 断言自定义 `cptf-logs/cptf-latest.log`；无文件选择器、无 iOS 路径行为对比、无超长/只读目录。 |
| 21 | 拷贝文件 | 不适用 | ➖ | 无用户可见的拷贝/粘贴 API；`LogShareHelper.ts:102-121` 的 zip staging 拷贝属分享内部实现。 |
| 22 | 文件格式 | 涉及 | ⚠️ | 只写 `.log` 文本（UTF-8）与分享 `logs.zip`；覆盖 `.log`、zip 压缩路径（`004_share_api_page.tsx:14-27`）；未验证 zip 内容/文件名、UTF-16/GBK/GB2312/BOM、二进制消息；文档/图片/音视频格式非本库能力。 |
| 23 | 超长路径文件 | 涉及 | ❌ | `logsDirectory` 自定义路径仅约 50 字符（`005:8-11`），无 >255 字节目录+文件名用例。 |
| 24 | 资源文件读取路径 | 不适用 | ➖ | 库只写日志，不读取 rawfile/资源文件；沙箱路径已归入 F20。 |
| 25 | 媒体资源-图片 | 不适用 | ➖ | 无图片能力。 |
| 26 | 媒体资源-视频 | 不适用 | ➖ | 无视频能力。 |
| 27 | 视频编解码方式 | 不适用 | ➖ | 无编解码。 |
| 28 | 媒体资源-音频 | 不适用 | ➖ | 无音频能力。 |
| 29 | 媒体资源-动画&动图 | 不适用 | ➖ | 无动画能力。 |
| 30 | 媒体资源-json动画的参数不赋值 | 不适用 | ➖ | 无 JSON/Lottie。 |
| 31 | 动画资源文件遮罩链首图层td标记状态 | 不适用 | ➖ | 无 Lottie/遮罩。 |
| 32 | 接口入参取值 | 涉及 | ⚠️ | 覆盖 `configure` 默认/自定义、`logLevel 0-3`、`captureConsole true/false`、`formatter` 自定义、`dailyRolling true/false`、`maximumFileSize 0/1024`、`maximumNumberOfFiles 0/3`、`logsDirectory/logPrefix`、`write 0-3`、`send` 的 string/array/无参/compress true/false（`001:36-132`、`003:18-106`、`004:14-55`、`005:91-466`）。缺负数、非法 level（-1/4）、空/超长 prefix、非字符串/NaN/Infinity、1 字节阈值等边界。 |
| 33 | 接口返回值 | 涉及 | ⚠️ | 断言 `configure` resolve、`getLogFilePaths` 数组长度/路径、`deleteLogFiles` 后重建 1 个空文件、`sendLogFilesByEmail` resolve/reject 容错（`001:108-227`、`002:108-137`、`004:108-137`、`005:120-216`）。未验证未配置时 `write` 静默丢弃、`getLogFilePaths` 返回空数组（README 第 304 行）、`CannotSendMail` 精确错误。 |
| 34 | 特殊字符 | 涉及 | ✅ | `005:41-51` 构造 9 组矩阵（日韩阿 RTL、`\t\f\v\b\0`、`\r\n`、组合 emoji、零宽/BOM、转义、SQL 注入、全角/NBSP、特殊符号）+ 1 条空消息；`:436-466` 原文精确比对；`010_special_chars.test.ts:146-168` 自动断言 9/9 通过。分享 subject/body 的特殊字符未覆盖（测试 010 注释已说明）。 |
| 35 | 字符大小写 | 不适用 | ➖ | 无 SQL/查询能力；SQL 注入字面量已作为 F34 文本覆盖。 |
| 36 | 组件边界尺寸 | 不适用 | ➖ | 无组件宽高属性。 |
| 37 | 大数据量流式请求消息收发 | 涉及 | ✅ | `005:35-36` 单条 16KB（头尾标记 + `A×16KB`）；`:354-404` 写 1 条/3 条并校验完整落盘；`009_big_message.test.ts:165-193` 断言 ≥16KB、3 条 ≥49KB，尾标记计数防截断。 |
| 38 | Scheme 跳转协议 | 不适用 | ➖ | 无 Scheme 跳转。 |
| 39 | SSL 自定义证书/双向认证 | 不适用 | ➖ | 无网络请求。 |
| 40 | Http/Https 报文 | 不适用 | ➖ | 无 HTTP 能力。 |
| 41 | 消息队列 | 涉及 | ⚠️ | `002:12-20` 一次点击同步写 500 条，未按 120 次/秒持续发送测量；无 16KB 消息高频混合压测。 |

## 三、源码-文档-Demo 三方交叉比对

> Ground truth：`src/index.ts` + `src/NativeFileLogger.ts` + `harmony/rn_file_logger/src/main/ets/*`。

### 3.1 已实现但文档未体现且 demo 未覆盖（🔴 重点缺失）

| 组件/模块 | 属性/能力 | 类型 | 源码位置 | 文档 | Demo | 说明 |
|-----------|--------|------|---------|------|------|------|
| LogRollingEngine | 按天滚动时的总大小上限 `maximumNumberOfFiles × maximumFileSize` | number | `LogRollingEngine.ts:161-173` | ⚠️ README 第 303 行笼统提「总大小上限」 | ❌ 无专项断言 | 已实现但无精确测试，文档也未给公式 |
| LogRollingEngine | 归档清理为异步 fire-and-forget | void | `LogRollingEngine.ts:98,137-185` | ❌ | ❌ | demo 只轮询文件数，未验证清理完成时序 |
| FileLoggerModule | `write` 对 level 越界（<0 或 >3）静默丢弃 | number | `FileLoggerModule.ts:68-70` | ❌ | ❌ | 无 -1/4 用例 |
| FileLoggerModule | `__onDestroy__` 关闭活动文件句柄 | void | `FileLoggerModule.ts:153-155` | ❌ | ❌ | 无模块销毁/重载测试 |
| LogShareHelper | 上次分享残留 `logs.zip` 在下次分享前删除 | void | `LogShareHelper.ts:110-111` | ❌ | ❌ | 未验证重复分享 |
| LogShareHelper | staging 目录 `.rn_file_logger_stage` 清理 | void | `LogShareHelper.ts:102-121,134-151` | ❌ | ❌ | 未验证异常中断后的残留 |

### 3.2 已实现、文档有但 demo 未覆盖（⚠️ 缺测试）

| 组件/模块 | 属性/能力 | 类型 | 源码位置 | 文档 | Demo | 说明 |
|-----------|--------|------|---------|------|------|------|
| FileLogger | 未 configure 时 `write` 静默丢弃 | — | `FileLoggerModule.ts:62-67` | ✅ 第 304 行 | ❌ | 无「未配置直接写」用例 |
| FileLogger | 未 configure 时 `getLogFilePaths()` 返回 `[]` | string[] | `FileLoggerModule.ts:91-95` | ✅ 第 304 行 | ❌ | 002 仅在 delete 后判断空数组，未验证未配置态 |
| FileLogger | `sendLogFilesByEmail` 未配置/失败时 reject `CannotSendMail` | Error | `FileLoggerModule.ts:130-150` | ✅ 第 299 行 | ⚠️ 容错断言，不区分成功/失败 | `005_share.test.ts:151-153` 把「错误信息」也判为通过 |
| FileLogger | 归档命名：按天 `{prefix}-yyyy-MM-dd.{i}.log`、按大小 `{prefix}-{i}.log` | string | `LogRollingEngine.ts:120-135` | ✅ 第 303 行 | ⚠️ demo 只断言 `-latest.log` 与数量 | 命名规则仅 `ohosTest` 引擎级覆盖 |
| FileLogger | `getLogFilePaths` 仅返回 `.log` | string[] | `LogRollingEngine.ts:101-110` | ✅ 第 265 行 | ❌ | `ohosTest` 已覆盖 `.txt` 排除，但 demo/CPTF 未覆盖 |
| FileLogger | 默认 `maximumFileSize=1MB`、`maximumNumberOfFiles=5` | number | `src/index.ts:54-55` | ✅ 第 277-278 行 | ❌ 为避免上游 bug 全部显式传 1024/3 | 默认值仅 Jest 断言透传，未做文件级验证 |
| FileLogger | `logsDirectory` 缺省 `cacheDir/logs`、`logPrefix` 缺省应用名 | string | `FileLoggerModule.ts:37-41` | ✅ 第 279-280 行 | ✅ `006:202-210` | 已覆盖 |

### 3.3 已实现、demo 有但文档未体现（ℹ️ 文档需补充）

| 组件/模块 | 属性/能力 | 源码位置 | 文档 | Demo | 说明 |
|-----------|--------|---------|------|------|------|
| 导出 | `logLevelNames = ['DEBUG','INFO','WARN','ERROR']` | `src/index.ts:179` | ❌ 未列入接口表 | ✅ `001:122-125`、`001_core.test.ts:199-211` | 建议补充到「枚举/常量」 |
| 导出 | `defaultFormatter(level,msg)` | `src/index.ts:181-185` | ❌ 仅示例中间接体现 | ✅ `001:127-132`、`001_core.test.ts:213-227` | 建议补充到接口表 |
| 类型 | `LogFormatter` | `src/index.ts:17` | ❌ | ✅ `005:3,249` | 建议补充类型说明 |
| 行为 | 空消息 `msg=''` 的落盘语义未定义 | `FileLoggerModule.ts:85` | ❌ | ✅ `005:426` 记录实际行为 | 建议明确是否写空行 |
| 行为 | 滚动 0 值语义：`maximumFileSize:0`/`maximumNumberOfFiles:0` 禁用 | `LogRollingEngine.ts:84,138` | ✅ 第 277-278 行 | ✅ `007:157-187` | 文档已提及 |

### 3.4 文档有但源码未实现（⚠️ 文档过时或未移植）

| 组件/模块 | 属性/能力 | 文档描述 | 源码搜索结果 | 说明 |
|-----------|--------|---------|------------|------|
| — | — | — | — | 未发现文档有而源码无的公开 API；`sendLogFilesByEmail` 的 `to/subject/body` 以分享文本实现，属文档声明的 partially。 |

### 3.5 全量 API 覆盖总览

| 组件/模块 | 属性总数 | 源码有 | 文档有 | Demo有 | 完全覆盖率 |
|-----------|---------|--------|--------|--------|-----------|
| `FileLogger` 方法 | 13 | 13 | 13 | 13 | 100% |
| 模块导出（FileLogger/LogLevel/logLevelNames/defaultFormatter） | 4 | 4 | 2（logLevelNames/defaultFormatter 未文档） | 4 | 入口 100% |
| `ConfigureOptions` | 8 | 8 | 8 | 8 | 100% |
| `SendByEmailOptions` | 4 | 4 | 4 | 4 | 100% |
| `LogLevel` 枚举值 | 4 | 4 | 4 | 4 | 100% |
| TurboModule Spec 方法 | 5 | 5 | 5（间接） | 5 | 100% |

## 四、枚举取值展开明细

### 因子22-文件格式（F22 全量，按本库「写文本日志 + zip 分享」能力判定）

| 类别 | 取值 | 覆盖 | 证据/缺失 |
|------|------|------|----------|
| 文档格式 | `.log`（文本日志） | ✅ | `LogRollingEngine.ts:17,55-57`；001/002/005 全部写入 |
| 文档格式 | txt、pdf、doc、docx、xml、html、htm、csv、json、md、rtf、xls、xlsx、ppt、pptx | 不支持 | API 只追加字符串到 `.log` |
| 压缩格式 | zip（`logs.zip`） | ⚠️ | `LogShareHelper.ts:48-57,102-121`；`004:14-27` 仅验证分享完成，未验证 zip 内容/条目名 |
| 压缩格式 | rar、7z、tar、gz、bz2、xz | 不支持 | 无 |
| 编码格式 | utf-8 | ✅ | `.log` 文本写入；特殊字符原文透传（`010`） |
| 编码格式 | ascii | ✅ | ASCII 子集随 UTF-8 写入 |
| 编码格式 | base64 | ❌ | 无 base64 编码日志用例 |
| 编码格式 | utf-16、gbk、gb2312 | ❌ | 无编码选项，无对应用例 |
| 编码格式 | binary（二进制流） | ❌ | `write` 只接受 string |
| 图片/音频/视频格式（作为文件写入） | — | 不支持 | 非本库能力 |

### 因子25/26/27/28/29-图片/视频/音频/动画

| 因子 | 结论 | 理由 |
|------|------|------|
| F25 媒体资源-图片 | 不适用 | 无图片解码/渲染 |
| F26 媒体资源-视频 | 不适用 | 无视频 |
| F27 视频编解码方式 | 不适用 | 无编解码 |
| F28 媒体资源-音频 | 不适用 | 无音频 |
| F29 媒体资源-动画&动图 | 不适用 | 无动画 |

### 因子34-特殊字符（F34 全量，证据均来自 `005:41-51` 与 `010`）

| 类别 | 取值 | 覆盖 | 证据/缺失 |
|------|------|------|----------|
| 控制字符 | `\n` | ✅ | SP3 `X\r\nY\nZ` |
| 控制字符 | `\t` | ✅ | SP2 `A\tB` |
| 控制字符 | `\r` | ✅ | SP3 换行回车 |
| 控制字符 | `\0` | ✅ | SP2 `E\x00F` |
| 控制字符 | `\f` | ✅ | SP2 `B\fC` |
| 控制字符 | `\v` | ✅ | SP2 `C\vD` |
| 控制字符 | `\b` | ✅ | SP2 `D\bE` |
| Unicode/多语言 | 中文 | ✅ | 消息矩阵 + 日志路径中文（`003:14` 图片路径同工程） |
| Unicode/多语言 | 日文 | ✅ | SP1 `日本語` |
| Unicode/多语言 | 韩文 | ✅ | SP1 `ハングル`（韩文字符串） |
| Unicode/多语言 | 阿拉伯文(RTL) | ✅ | SP1 `العربية` |
| Unicode/多语言 | emoji | ✅ | SP4 `😀🎉` |
| Unicode/多语言 | 组合 emoji | ✅ | SP4 `👨‍👩‍👧‍👦🏳️‍🌈` |
| 零宽/不可见 | `\u200b` | ✅ | SP5 |
| 零宽/不可见 | `\u200c` | ✅ | SP5 |
| 零宽/不可见 | `\u200d` | ✅ | SP5 |
| 零宽/不可见 | `\u200e` | ✅ | SP5 |
| 零宽/不可见 | `\u200f` | ✅ | SP5 |
| 零宽/不可见 | `\ufeff(BOM)` | ✅ | SP5 |
| 转义字符 | `\\`、`'`、`"`、`` ` `` | ✅ | SP6 |
| SQL 注入/危险字符 | `'`、`"`、`;`、`--`、`/*`、`xp_`、`UNION`、`DROP`、`OR 1=1` | ✅ | SP7 |
| 空白字符 | 半角空格 | ✅ | SP8 |
| 空白字符 | 全角空格 | ✅ | SP8 `　` |
| 空白字符 | NBSP(`\u00a0`) | ✅ | SP8 `\u00A0` |
| 空白字符 | 制表 | ✅ | SP2 |
| 空白字符 | 连续多空格 | ✅ | SP8 |
| 特殊符号 | `# $ % & @ * ^ ~ \| {} [] () <> ! ? : ; , . + - = / \\` | ✅ | SP9 |
| 补充 | 空消息 `''` | ⚠️ | 写入但语义未定义，仅记录不硬断言（`005:426,455-457`） |
| 补充 | 分享 subject/body 中的特殊字符 | ❌ | 测试 010 注释明确未做 |

### 因子40-HTTP报文

不适用：本库无 HTTP/HTTPS 网络请求能力。

## 五、组合覆盖分析

| 组合维度 | 覆盖 | 说明 |
| --- | --- | --- |
| `logLevel` × `write` 级别 | ✅ | Error 门控 debug/error（`006:219-236`）；Info 门控四级别（`006:298-316`）；Warning 门控四级别（`006:318-336`）；Debug 全落盘（001） |
| `setLogLevel` × 文件门控 | ⚠️ | 003 仅回读级别；文件级门控用 `configure({logLevel})` 验证，未直接验证 `setLogLevel` 后的文件内容 |
| `captureConsole` × `logLevel` | ⚠️ | 只测 captureOn+Debug（info 落盘）、captureOff+Debug；未测 captureOn+Error（console.log 应被级别过滤） |
| `formatter` × 默认/自定义 | ✅ | 默认格式（`006:212-216`）、自定义 `<3>MSG`（`006:338-364`）、恢复默认 |
| `dailyRolling` × `maximumFileSize` | ⚠️ | false×1024 ✅、true×1024 ✅、false×0 ✅；true×0、true×1MB 未覆盖 |
| `maximumNumberOfFiles` × `dailyRolling` | ⚠️ | 3×false ✅（002 计数 2-4）、0×false ✅（007）；3×true 的数量/总大小上限未精确覆盖 |
| `logsDirectory` × `logPrefix` | ✅ | 缺省 `cache/logs` + 应用名前缀（`006:202-210`）；自定义 `cptf-logs` + `cptf`（`:266-283`） |
| `sendLogFilesByEmail` 参数组合 | ✅ | to string + compress true（004）；to array + compress false（004）；无参（004）；Jest 覆盖 string→array 包装（`jest:327-358`） |
| `send` × 失败语义 | ⚠️ | 仅容错断言，不区分 CannotSendMail/成功 |
| `deleteLogFiles` × 配置状态 | ⚠️ | 已配置 ✅（002、004 测试）；未配置、写入中删除未覆盖 |
| `write` × 消息大小 | ✅ | 小消息、500 条、16KB、3×16KB、空消息均有 |
| `write` × 特殊字符 | ✅ | 9 类矩阵原文比对 |
| `getLogFilePaths` × 非 `.log` 文件 | ⚠️ | 引擎级 ohosTest 覆盖 `.txt` 排除；CPTF/demo 未覆盖 |
| 按天归档命名 × 序号 | ⚠️ | 仅 `FileLoggerRollingTest.test.ets:160-175` 引擎级覆盖；跨天端到端未覆盖 |
| 按大小归档命名 × 序号 | ⚠️ | 引擎级 `:180-194` 覆盖；demo 只查前缀/数量 |
| 总大小上限 × 按天滚动 | ❌ | 源码 `LogRollingEngine:161-173` 实现，无测试 |
| 默认值（1MB/5） × 文件写入 | ❌ | demo 为绕开上游 bug 全部显式传 1024/3 |
| `logsDirectory` × 超长路径 | ❌ | 无 |
| `logsDirectory` × 不存在/只读/尾斜杠 | ⚠️ | 不存在会自动创建（引擎测试嵌套目录）；只读/尾斜杠未覆盖 |
| `logPrefix` × 特殊字符/空值 | ❌ | 无 |

## 六、边界值覆盖分析

| 属性/输入 | 测试值 | 边界评估 |
| --- | --- | --- |
| `maximumFileSize` | `0`（禁用） | ✅ `007:157-171` 60 条约 3.6KB 仅 1 文件 |
| `maximumFileSize` | `1024` | ✅ 002 压测、005 各场景 |
| `maximumFileSize` | 默认 `1MB` | ❌ 未做文件级验证（Jest 仅透传） |
| `maximumFileSize` | 负数、`1`、极大值 | ❌ 未覆盖 |
| `maximumNumberOfFiles` | `0`（禁用清理） | ✅ `007:173-187` 120 条保留 >4 文件 |
| `maximumNumberOfFiles` | `3` | ✅ 002 断言 2-4 个文件（非精确 4） |
| `maximumNumberOfFiles` | 默认 `5`、`1`、负数 | ❌ 未覆盖 |
| `logLevel` | `0`、`1`、`2`、`3` | ✅ set/get + configure 门控 |
| `logLevel` | `-1`、`4`、非数字 | ❌ 未覆盖（原生静默丢弃） |
| `dailyRolling` | `true`、`false` | ✅ 007/001 |
| `captureConsole` | `true`、`false`、默认 true | ✅ 005 + Jest |
| `formatter` | 默认、自定义、恢复默认 | ✅ 006 |
| `formatter` | 抛异常、返回非字符串 | ❌ 未覆盖 |
| `logsDirectory` | 缺省、自定义、不存在嵌套目录 | ✅ 006 + ohosTest |
| `logsDirectory` | `''`、尾斜杠、只读、超长 | ❌ 未覆盖 |
| `logPrefix` | 缺省应用名、`cptf` | ✅ 006 |
| `logPrefix` | `''`、`../`、特殊字符、超长 | ❌ 未覆盖 |
| `msg` | 空串 | ⚠️ 写入但语义未定义，仅记录 |
| `msg` | 小文本、16KB、3×16KB、500 条 | ✅ 001/002/005/009 |
| `msg` | >1MB、含 `\0` 后截断 | ❌ 未覆盖 |
| `to` | string、string[]、undefined | ✅ 004 + Jest |
| `to` | 空数组、超长数组、非法邮箱 | ❌ 未覆盖 |
| `compressFiles` | true、false、默认 false | ✅ 004 |
| 分享文件数 | 有日志、无日志 | ⚠️ 有日志 ✅；无日志+无文本 reject 未覆盖 |
| 删除时机 | 已配置 | ✅ 002/004 |
| 删除时机 | 未配置、写入中 | ❌ 未覆盖 |
| 文件数 | 1 个活动文件、2-4 个、>4 个 | ✅ 002/004/007 |
| 时间边界 | 同一天 | ✅ 全部 |
| 时间边界 | 跨天滚动 | ⚠️ 引擎级 `shouldRoll` 覆盖；端到端未覆盖 |

## 七、缺失项汇总（按优先级）

### P0（影响核心正确性/可发布性）

| 缺口 | 依据 | 建议 |
| --- | --- | --- |
| 构建模式/编译参数无记录 | 无 debug/release 矩阵、无 `--OhosTest` 记录 | 增加双模式构建与 ohosTest 运行记录 |
| 未配置状态语义未验证 | README 304 明确 write 丢弃、paths 空 | 增加未 configure 直接 write/getPaths/delete/send 用例 |
| `CannotSendMail` 精确错误未验证 | README 299；测试 005 容错 | 增加未配置/失败场景断言错误前缀 |
| 默认值 1MB/5 未做文件级验证 | README 277-278 | 增加单独目录的默认配置写入/滚动用例（可跳过上游 Android bug，仅 harmony） |

### P1（影响边界/格式完整性）

| 缺口 | 依据 | 建议 |
| --- | --- | --- |
| 超长路径未覆盖 | F23 | `logsDirectory` + `logPrefix` 构造 >255 字节路径 |
| 按天总大小上限未覆盖 | `LogRollingEngine:161-173` | 构造 dailyRolling=true + 小上限，断言归档总大小 |
| 跨天滚动端到端未覆盖 | 引擎 `shouldRoll` 仅单测 | 注入日期/mock 时间或引擎级端到端 |
| zip 内容未验证 | `logs.zip` 仅分享完成 | 校验 zip 存在、条目数、文件名 |
| 非 `.log` 文件排除未在 CPTF 覆盖 | `listLogFilePaths` filter | 目录放 `.txt` 后断言 paths 不含 |
| 负数/1 字节/超大滚动参数 | F32 | 补边界矩阵 |
| 分享无文件/无文本 | `LogShareHelper:68-70` reject | 补空日志目录分享用例 |

### P2（体验/健壮性）

| 缺口 | 依据 | 建议 |
| --- | --- | --- |
| 同按钮快速连点/重复 configure | F1 | 连点 configure/delete/write，断言无句柄泄漏/状态错乱 |
| 切后台/锁屏自动化 | F5/008 人工 | 将 008 步骤转为自动化或至少半自动 |
| 120 次/秒持续压测 | F41 | 以 8ms 间隔写 120 次/秒×持续 5s，断言无丢失 |
| `captureConsole` × `logLevel` 组合 | 005/006 | captureOn + Error，断言 console.log 被过滤 |
| `setLogLevel` 文件级门控 | 003 仅回读 | 设置级别后写四级，读文件断言 |
| `formatter` 抛异常 | F32 | 断言异常不导致进程崩溃/日志丢失 |
| 分享 subject/body 特殊字符 | 010 注释 | 补特殊字符分享文本用例 |

## 八、需补充测试场景清单

### SC-1: 未配置状态与错误语义
- **对应因子**：F33 接口返回值 / F22 文件格式
- **涉及组件**：`FileLogger`、`FileLoggerModule`
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值（等价类/边界值/非法值） |
  |--------|------|-------------|---------|--------------------------------|
  | 配置状态 | boolean | configured/unconfigured | configured | unconfigured |
  | `write` 返回 | void | 静默丢弃 | 已配置写入 | 未配置写入 |
  | `getLogFilePaths` 返回 | string[] | `[]` | 有文件数组 | 未配置 `[]` |
  | `sendLogFilesByEmail` 错误 | Error | `CannotSendMail: ...` | 容错「错误信息」 | 精确前缀 |
- **前置条件**：应用冷启动，未调用 `configure`。
- **测试步骤**：
  1. 直接调用 `FileLogger.debug('x')`。
  2. 调用 `getLogFilePaths()`。
  3. 调用 `deleteLogFiles()`。
  4. 调用 `sendLogFilesByEmail({subject:'x'})`。
- **预期结果**：write 不抛错且无文件；getPaths 返回 `[]`；delete resolve；send reject 且消息以 `CannotSendMail` 开头。
- **优先级**：P0

### SC-2: 默认滚动配置（1MB/5）
- **对应因子**：F32 接口入参取值 / F33 接口返回值
- **涉及组件**：`FileLogger.configure`
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|----------|
  | `maximumFileSize` | number | 0~N，默认 1048576 | 0、1024 | 1048576、1、-1 |
  | `maximumNumberOfFiles` | number | 0~N，默认 5 | 0、3 | 5、1、-1 |
- **前置条件**：独立日志目录。
- **测试步骤**：
  1. 调用 `configure()` 无参。
  2. 写入 ~1.2MB 日志。
  3. 读取 paths 与文件大小。
- **预期结果**：活动文件滚动、归档数 ≤5、默认值生效。
- **优先级**：P0

### SC-3: 超长路径与非法目录
- **对应因子**：F23 超长路径文件 / F20 保存文件
- **涉及组件**：`configure`、`getLogFilePaths`
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|----------|
  | `logsDirectory` | string | 可写绝对路径 | ~50 字符 | 255/256/1024 字节；只读目录；尾斜杠；`..` |
  | `logPrefix` | string | 文件名安全 | `cptf`、应用名 | `''`、超长、特殊字符 |
- **前置条件**：可构造长目录/只读目录。
- **测试步骤**：
  1. 用 300 字节目录 configure 并写入。
  2. 用只读目录 configure。
  3. 用空 `logPrefix` configure。
- **预期结果**：长路径成功或明确 reject；只读目录 reject 且错误可读；空前缀行为明确且不崩溃。
- **优先级**：P1

### SC-4: 按天滚动总大小上限与跨天
- **对应因子**：F32 接口入参取值
- **涉及组件**：`LogRollingEngine`、`configure`
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|----------|
  | `dailyRolling` | boolean | true/false | 两者 | true + 小 size 上限 |
  | `maximumFileSize` | number | 0~N | 1024 | 16/64 |
  | `maximumNumberOfFiles` | number | 0~N | 3/0 | 1/2 |
  | 跨天 | date | 任意日期 | 同日 | 跨天 |
- **前置条件**：可注入日期或直接调用引擎。
- **测试步骤**：
  1. 构造 dailyRolling=true、size=16、maxFiles=2，写多批。
  2. 断言归档总大小 ≤ 32。
  3. 模拟 activeDay 变化，调用 shouldRoll/archive。
- **预期结果**：总大小上限生效；跨天归档命名 `{prefix}-yyyy-MM-dd.{i}.log`；序号递增。
- **优先级**：P1

### SC-5: 分享参数边界与 zip 验证
- **对应因子**：F22 文件格式 / F32 接口入参取值 / F33 接口返回值
- **涉及组件**：`sendLogFilesByEmail`
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|----------|
  | `to` | string\|string[] | 邮箱 | string、array | 空数组、超长数组、非法邮箱 |
  | `subject` | string | 任意 | 普通中文 | 空串、特殊字符、超长 |
  | `body` | string | 任意 | 普通中文 | 空串、特殊字符 |
  | `compressFiles` | boolean | true/false | 两者 | true 且无日志；false 且多文件 |
  | 日志文件 | string[] | `.log` | 有文件 | 空目录 |
- **前置条件**：准备空/非空日志目录。
- **测试步骤**：
  1. 有日志 + compress true，检查分享面板与 `logs.zip`。
  2. 空目录 + compress true，仅文本分享。
  3. 空目录 + 无文本，期望 reject。
  4. to 空数组/非法邮箱。
- **预期结果**：zip 条目与会话文件一致；空目录+文本可分享；完全空内容 reject；非法邮箱不崩溃。
- **优先级**：P1

### SC-6: 120 次/秒持续写入
- **对应因子**：F41 消息队列 / F1 连续点击
- **涉及组件**：`FileLogger.write`
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|----------|
  | 发送频率 | number | 1~1000/s | 500 条一次性 | 120/s × 5s |
  | 消息大小 | number | 0~16KB+ | 小文本、16KB | 16KB 高频混合 |
- **前置条件**：`maximumFileSize:0` 禁轮转避免计数不确定。
- **测试步骤**：
  1. 每 8ms 写 1 条，持续 5s（600 条）。
  2. 读文件统计行数/尾标记。
- **预期结果**：600 条全部落盘、无乱序/丢失、无崩溃。
- **优先级**：P2

### SC-7: 生命周期自动化
- **对应因子**：F5 页面生命周期阶段 / F20 保存文件
- **涉及组件**：`FileLogger`、应用生命周期
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|----------|
  | 前后台 | enum | foreground/background | 人工 008 | 自动化 |
  | 进程重启 | enum | alive/killed | 人工 008 | 自动化 |
  | 锁屏 | enum | locked/unlocked | 无 | locked 期间写入 |
- **前置条件**：可自动触发 Home/锁屏/杀进程。
- **测试步骤**：
  1. 写基线 → Home 10s → 回前台写 error → 读文件。
  2. 杀进程重启 → 读文件 → 追加写 → 读文件。
  3. 锁屏期间写一条 → 解锁读文件。
- **预期结果**：各阶段日志均保留且顺序正确；无丢失/重复。
- **优先级**：P1

### SC-8: 同按钮连点与并发 configure/delete
- **对应因子**：F1 连续点击
- **涉及组件**：`configure`、`deleteLogFiles`、`sendLogFilesByEmail`
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|----------|
  | 点击次数 | number | 1~N | 1 | 5 连点 |
  | 并发操作 | Promise | 串行 | 串行 | configure/delete/write 并发 |
- **前置条件**：已配置。
- **测试步骤**：
  1. 快速连点 configure 5 次。
  2. 快速连点 delete 5 次。
  3. configure 未完成时立即 write/delete。
- **预期结果**：无句柄泄漏/崩溃；最终状态一致；write 不写错文件。
- **优先级**：P2

### SC-9: 特殊字符扩展（分享文本/空消息）
- **对应因子**：F34 特殊字符
- **涉及组件**：`sendLogFilesByEmail`、`write`
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|----------|
  | `msg` | string | 任意 | 9 类矩阵 | 空串语义 |
  | `subject/body` | string | 任意 | 普通中文 | 控制字符/emoji/RTL/SQL |
- **前置条件**：已配置。
- **测试步骤**：
  1. 写入空消息并读文件确认行数。
  2. 分享时 subject/body 填入特殊字符矩阵。
- **预期结果**：空消息行为与文档一致；分享文本原样保留。
- **优先级**：P2

### SC-10: 构建模式/编译参数
- **对应因子**：F14 编译模式 / F15 编译参数
- **涉及组件**：demo 构建
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|----------|
  | buildMode | enum | debug/release | 未记录 | 两者 |
  | 编译参数 | string | `--OhosTest`/`--OhosSdk`/`-fPIC` | 未记录 | 全部 |
- **前置条件**：hvigor 环境。
- **测试步骤**：分别 debug/release 构建、安装、运行 CPTF 与 ohosTest。
- **预期结果**：两种模式通过；参数在构建日志可见。
- **优先级**：P0

## 九、完整场景测试用例清单

### TC-1: 配置→写入→读取→删除→重建（正常流）

**场景描述**：从默认配置开始，写四级日志，读取路径与内容，删除后验证自动重建空活动文件。

**涉及 API 清单**：
| API/组件/Hook | 用途 | 参数取值 |
|--------------|------|---------|
| `configure` | 初始化 | `{maximumFileSize:1024, maximumNumberOfFiles:3, dailyRolling:false}` |
| `debug/info/warn/error` | 写四级 | 固定消息 |
| `getLogFilePaths` | 读路径 | — |
| `deleteLogFiles` | 删除重建 | — |
| `setLogLevel/getLogLevel` | 级别 | 0/3 |

**前置条件**：应用冷启动；默认目录可写。

**测试步骤**：
1. 点击 configure(自定义)。
   - **入参**：`maximumFileSize:1024, maximumNumberOfFiles:3, dailyRolling:false, captureConsole:false`
   - **预期中间状态**：返回 success，生成 `{prefix}-latest.log`。
2. 依次点击 debug/info/warn/error。
   - **预期中间状态**：四条消息落盘，格式 `ISO [LEVEL]  msg`。
3. 点击 getLogFilePaths。
   - **预期中间状态**：返回 1 个路径，以 `-latest.log` 结尾。
4. 点击 deleteLogFiles。
   - **预期中间状态**：删除旧文件，重建 1 个空活动文件。
5. 再次 getLogFilePaths。
   - **预期中间状态**：仅 1 个文件且空。

**预期结果**：
1. configure Promise resolve。
2. 四级日志均可在文件中读到，级别名正确。
3. 删除前文件数 ≥1，删除后恰为 1 且内容为空。
4. 无句柄泄漏/崩溃。

**覆盖因子映射**：
| 因子编号 | 因子名称 | 本场景覆盖情况 |
|---------|---------|--------------|
| F20 | 保存文件 | 沙箱写入 |
| F22 | 文件格式 | `.log` 文本 |
| F32 | 接口入参取值 | configure 参数 |
| F33 | 接口返回值 | Promise/数组 |
| F1 | 连续点击 | 连续写四级 |

**优先级**：P0

### TC-2: 滚动与边界（边界流）

**场景描述**：按大小滚动、0 值禁用、按天滚动、默认值滚动。

**涉及 API 清单**：
| API/组件/Hook | 用途 | 参数取值 |
|--------------|------|---------|
| `configure` | 滚动策略 | size 1024/0/16；files 3/0；daily true/false |
| `debug` | 压测写入 | 500/120/60 条 |
| `getLogFilePaths` | 计数 | — |

**前置条件**：独立目录，避免历史归档干扰。

**测试步骤**：
1. 配置 size=1024/files=3/daily=false，写 500 条。
   - **预期中间状态**：归档 ≤3 + 1 活动文件。
2. 配置 size=0，写 60 条。
   - **预期中间状态**：仅 1 个活动文件。
3. 配置 files=0，写 120 条。
   - **预期中间状态**：文件数 >4，不清理。
4. 配置 daily=true，写 1 条。
   - **预期中间状态**：消息落盘，不因 daily 丢失。
5. 配置默认值（1MB/5），写 1.2MB。
   - **预期中间状态**：滚动且归档 ≤5。

**预期结果**：
1. size 阈值触发归档，数量受 files 限制。
2. 0 值按文档禁用对应行为。
3. daily=true 在 HarmonyOS 正常落盘。
4. 默认值行为与文档一致。

**覆盖因子映射**：
| 因子编号 | 因子名称 | 本场景覆盖情况 |
|---------|---------|--------------|
| F32 | 接口入参取值 | 0/默认/自定义 |
| F41 | 消息队列 | 500 条连续写 |
| F33 | 接口返回值 | 文件计数 |

**优先级**：P0

### TC-3: 分享全链路（正常/异常流）

**场景描述**：压缩分享、数组收件人不压缩、无参分享、空日志分享、未配置分享。

**涉及 API 清单**：
| API/组件/Hook | 用途 | 参数取值 |
|--------------|------|---------|
| `sendLogFilesByEmail` | 分享 | `{to,subject,body,compressFiles}` |
| `getLogFilePaths` | 前置准备 | — |

**前置条件**：已配置并写入日志；系统分享面板可用。

**测试步骤**：
1. 有日志 + compress true。
   - **入参**：`to:'cptf@example.com', subject:'日志', body:'正文', compressFiles:true`
   - **预期中间状态**：面板弹出，附带 `logs.zip`。
2. 有日志 + to 数组 + compress false。
   - **预期中间状态**：面板附带多个 `.log` 文件。
3. 无参调用。
   - **预期中间状态**：面板弹出或明确 reject。
4. 空目录 + 无文本。
   - **预期中间状态**：reject。
5. 未配置直接分享。
   - **预期中间状态**：reject `CannotSendMail`。

**预期结果**：
1. 分享 Promise 在面板弹出后 resolve。
2. zip 存在且条目与会话文件一致。
3. 空内容/未配置有明确错误，不崩溃。
4. 面板关闭后应用状态正常。

**覆盖因子映射**：
| 因子编号 | 因子名称 | 本场景覆盖情况 |
|---------|---------|--------------|
| F22 | 文件格式 | zip |
| F32 | 接口入参取值 | to/subject/body/compress |
| F33 | 接口返回值 | resolve/reject |
| F20 | 保存文件 | 文件路径 |

**优先级**：P1

### TC-4: 特殊字符与大消息（压力/边界流）

**场景描述**：9 类特殊字符 + 空消息 + 单条/多条 16KB + 120 次/秒高频写。

**涉及 API 清单**：
| API/组件/Hook | 用途 | 参数取值 |
|--------------|------|---------|
| `write/debug` | 写入 | 特殊字符矩阵、16KB、高频 |
| `getLogFilePaths` | 读取 | — |
| 文件读取 | 校验 | 原文/尾标记 |

**前置条件**：独立目录；`maximumFileSize:0`。

**测试步骤**：
1. 写入 9 组矩阵 + 空消息。
   - **预期中间状态**：10 组均写入。
2. 逐组原文比对。
   - **预期中间状态**：9/9 通过，空消息行为记录。
3. 写 1 条 16KB，再写 2 条。
   - **预期中间状态**：尾标记计数 1→3。
4. 每 8ms 写 1 条，持续 5s。
   - **预期中间状态**：600 条全部落盘。

**预期结果**：
1. 特殊字符原文无损（换行归一化后比对）。
2. 16KB 消息无截断，总字节 ≥49KB。
3. 600 条无丢失/乱序。
4. 无崩溃/内存异常。

**覆盖因子映射**：
| 因子编号 | 因子名称 | 本场景覆盖情况 |
|---------|---------|--------------|
| F34 | 特殊字符 | 9 类矩阵+空消息 |
| F37 | 大数据量 | 16KB×3 |
| F41 | 消息队列 | 120 次/秒 |
| F1 | 连续点击 | 高频写入 |

**优先级**：P1

### TC-5: 生命周期与进程重启（异常/生命周期流）

**场景描述**：切后台、杀进程重启、页面卸载/重进后日志连续性与配置状态。

**涉及 API 清单**：
| API/组件/Hook | 用途 | 参数取值 |
|--------------|------|---------|
| `configure` | 重启后重配 | 默认/自定义 |
| `debug/error` | 标记写入 | 基线/错误/特殊标记 |
| `getLogFilePaths` | 读路径 | — |
| 页面路由 | 卸载/重进 | 菜单↔API 页 |

**前置条件**：可操作 Home/多任务杀进程。

**测试步骤**：
1. 写基线 debug → 读尾部。
2. Home 10s → 回前台 → 写 error → 读尾部。
3. 杀进程重启 → 读尾部。
4. 重新 configure → 写自定义 formatter 标记 → 读尾部。
5. 在 API 页与菜单页之间来回切换后继续写。

**预期结果**：
1. 切后台前后日志均保留且顺序正确。
2. 杀进程重启后历史日志仍在。
3. 重启后追加写入不丢日志。
4. 页面卸载/重进不改变已配置的日志目录/前缀（或明确重置语义）。

**覆盖因子映射**：
| 因子编号 | 因子名称 | 本场景覆盖情况 |
|---------|---------|--------------|
| F5 | 页面生命周期 | 前后台/重启/页面卸载 |
| F20 | 保存文件 | 持久化路径 |
| F33 | 接口返回值 | getPaths |
| F32 | 接口入参取值 | 重配参数 |

**优先级**：P1

## 十、改进建议

1. **补构建矩阵**：在 CI/脚本中显式记录 debug 与 release 构建、`ohosTest` 运行及关键编译参数。
2. **补未配置态与错误语义**：新增「未 configure → write/getPaths/delete/send」用例，精确断言 `CannotSendMail`。
3. **默认值独立验证**：为默认 `1MB/5` 建专用目录，避开上游 Android bug，仅 harmony 断言。
4. **超长路径与非法目录**：覆盖 >255 字节 `logsDirectory`、只读目录、空/特殊 `logPrefix`。
5. **滚动完整性**：补 dailyRolling=true 的总大小上限、跨天归档命名端到端断言；002 的 2-4 个文件改为精确期望。
6. **zip 内容验证**：分享后校验 `logs.zip` 存在、条目名与日志文件一致。
7. **120 次/秒压测**：将 500 条一次性写扩展为 8ms×600 次的持续写入，统计行数与尾标记。
8. **组合补测**：`captureConsole=true × logLevel=Error`、`dailyRolling=true × maximumFileSize=0`、`setLogLevel` 后文件级门控。
9. **分享文本特殊字符**：为 `to/subject/body` 增加与消息矩阵同等级的特殊字符用例。
10. **文档同步**：把 `logLevelNames`、`defaultFormatter`、`LogFormatter`、空消息语义、总大小上限公式补入 README。
