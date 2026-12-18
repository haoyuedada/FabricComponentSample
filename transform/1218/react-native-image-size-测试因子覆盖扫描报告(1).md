# react-native-image-size 测试因子覆盖扫描报告

> 报告日期：2026-12-15
> 库名称：`@react-native-ohos/react-native-image-size`（版本：`1.1.6-beta.1`）
> Demo 路径：本地 `D:\AI\react-native-image-size\rntpc_react-native-image-size-master\example`；远端 `https://gitcode.com/CPF-RN/rntpc_react-native-image-size/tree/master/example`
> 文档链接：`https://gitcode.com/CPF-RN/rntpc_react-native-image-size/tree/master`
> 扫描方法：以库源码 `harmony/rn_image_size/src/main/ets/RNImageSizeTurboModule.ets` 与 `index.d.ts` 为 ground truth，逐测试因子交叉比对 demo 源码、README「接口说明」与 CPTF 自动化用例。

## 一、总体结论

| 维度 | 结论 |
| --- | --- |
| 测试因子覆盖数 | 15 / 41 涉及（其余 26 项不适用） |
| 已覆盖 | 5（F24、F32、F33、F37、F41） |
| 部分覆盖 | 8（F1、F5、F22、F23、F25、F34、F35、F40） |
| 未覆盖 | 2（F14、F15） |
| 不适用 | 26 |
| 公开 API 入口覆盖 | 1 / 1 方法（`getSize`）+ 3 / 3 返回字段（width/height/rotation），100% |
| 枚举取值展开覆盖 | 图片静态格式 6 类、编码 4 类有覆盖；TIFF/HEIC/ICO/PSD/APNG/AVIF 等未覆盖 |
| 组合覆盖 | 主要「scheme × 图片格式 × 读取路径」组合覆盖良好，长路径/媒体扩展名/裸路径等组合缺失 |
| 边界值覆盖 | `0x0`、`1x1`、`2x2`、`8000x8000`、`>1MB data URI`、`272` 字符长路径、`10` 并发、`600` 次持续压测均有入口，长路径缺少自动断言 |

**结论先行**：该库公开 API 只有 `getSize(uri)`，demo 对正常流、异常流、边界流与并发压力做了非常充分的覆盖，**接口入口覆盖和深度断言都达到较高水平**；主要缺口集中在**构建模式/编译参数**、**长路径断言**、**部分图片格式与特殊字符取值**、**HTTP 状态码矩阵**，以及少数 URI 分发形式（裸本地路径、`resource://media/` 带扩展名）未覆盖。

## 二、测试因子逐项扫描表

> ✅ 已覆盖　⚠️ 部分覆盖　❌ 未覆盖　➖ 不适用

| # | 因子名称 | 适用性 | 覆盖度 | 证据/缺失说明 |
|---|---------|--------|--------|-------------|
| 1 | 连续点击 | 涉及 | ⚠️ | `005_ConcurrencyPage.tsx:63-90` 有 10 并发、`:107-164` 有 12 次/100ms×5s 持续调用，属于 API 级连续请求；但无「同一按钮快速连续点击」的 UI 防抖/状态竞争用例。 |
| 2 | 多指操作 | 不适用 | ➖ | 库只做图片元数据读取，无手势/缩放 UI。 |
| 3 | 滑动返回手势不抬起手指 | 不适用 | ➖ | 无手势/页面转场/资源句柄与手势绑定逻辑。 |
| 4 | 拖动视频进度条 | 不适用 | ➖ | 无视频播放能力。 |
| 5 | 页面生命周期阶段 | 涉及 | ⚠️ | `001_RemoteImagePage.tsx:27-32` 等页面有 mount/unmount 日志；`005_ConcurrencyPage.tsx:92-105` 覆盖「请求中立即返回/卸载」；`src/index.tsx:240-321` 有菜单→CPTF/API 页路由。缺切后台/锁屏/小窗隐藏恢复的自动化断言。 |
| 6 | 页面启动模式 | 不适用 | ➖ | demo 为单 Ability 内 React 路由，不涉及单/多实例启动模式。 |
| 7 | 小窗模式页面隐藏恢复 | 不适用 | ➖ | 库无引擎/渲染 surface 持有逻辑；隐藏恢复不改变 `getSize` 语义。 |
| 8 | 反复拉起/关闭弹窗 | 不适用 | ➖ | demo 无 Modal/弹窗。 |
| 9 | 多实例切换时触发非测量属性变化 | 不适用 | ➖ | 无多实例组件与文本/装饰属性。 |
| 10 | 多线程架构下反复创建销毁动画 | 不适用 | ➖ | 无动画组件。 |
| 11 | 多个动画同时播放 | 不适用 | ➖ | 无动画。 |
| 12 | 多水印重叠 | 不适用 | ➖ | 无水印/叠加层。 |
| 13 | 音视频播放中断继续播放 | 不适用 | ➖ | 无音视频播放。 |
| 14 | 编译模式 | 涉及 | ❌ | `example/scripts/create-build-profile.js` 仅复制 `build-profile.template.json5`，未区分 debug/release 测试矩阵；无 release 构建验证记录。 |
| 15 | 编译参数 | 涉及 | ❌ | demo 无 `--OhosTest`/`--OhosSdk`/`-fPIC` 等参数的覆盖说明或脚本；image-size 也没有 `ohosTest` 模块。 |
| 16 | 屏幕解锁状态 | 不适用 | ➖ | 图片尺寸读取与锁屏状态无交互要求。 |
| 17 | 屏幕展开状态 | 不适用 | ➖ | 无折叠屏相关布局/属性。 |
| 18 | 深色模式状态 | 不适用 | ➖ | 无主题/颜色 API；demo 样式固定。 |
| 19 | 视频通话 | 不适用 | ➖ | 无音视频通话。 |
| 20 | 保存文件 | 不适用 | ➖ | 库只读取图片元数据，不保存文件。 |
| 21 | 拷贝文件 | 不适用 | ➖ | 无拷贝/粘贴 API。 |
| 22 | 文件格式 | 涉及 | ⚠️ | 作为图片文件读取：PNG/JPEG/BMP/WebP/GIF 有覆盖（`003_ResourceUriPage.tsx:19-24`、`001_RemoteImagePage.tsx:7-10`、`002_DataUriPage.tsx:8-18`）；SVG 为边界（`:24`）；TIFF/HEIC/ICO/PSD/TGA 未覆盖；文档/压缩格式不支持。编码仅 base64/percent/UTF-8，无 UTF-16/GBK/GB2312 用例。 |
| 23 | 超长路径文件 | 涉及 | ⚠️ | `003_ResourceUriPage.tsx:38-42` 构造 272 字符 `resource://RAWFILE/` 路径，但 `src/index.tsx:119-150` 的自动断言未包含该项，结果仅手动观察，且未覆盖长 `file://` 沙箱路径。 |
| 24 | 资源文件读取路径 | 涉及 | ✅ | `003_ResourceUriPage.tsx:18-43` 覆盖 `resource://RAWFILE/`、`resource://media/`、`file://` 沙箱、中文百分号路径；`:97-121` 驱动；`TestAssetPreparer.ets:10-23` 准备沙箱文件；格式与路径组合覆盖 PNG/BMP/WebP/GIF/JPEG。 |
| 25 | 媒体资源-图片 | 涉及 | ⚠️ | 静态 PNG/JPEG/BMP/WebP/GIF、动画 GIF（仅取首帧尺寸）、SVG、base64 data URI、percent-encoded、本地路径、http(s) URL 有覆盖；APNG/AVIF/动画 WebP/TIFF/HEIC/ICO/PSD/TGA、blob URL、HDR、多帧语义未覆盖。 |
| 26 | 媒体资源-视频 | 不适用 | ➖ | 无视频解码/播放。 |
| 27 | 视频编解码方式 | 不适用 | ➖ | 无视频编解码。 |
| 28 | 媒体资源-音频 | 不适用 | ➖ | 无音频。 |
| 29 | 媒体资源-动画&动图 | 不适用 | ➖ | 虽以 GIF 作为图片尺寸输入，但不涉及动画播放/帧调度；因子语义不适用。 |
| 30 | 媒体资源-json动画的参数不赋值 | 不适用 | ➖ | 无 JSON/Lottie 动画。 |
| 31 | 动画资源文件遮罩链首图层td标记状态 | 不适用 | ➖ | 无 Lottie/遮罩动画。 |
| 32 | 接口入参取值 | 涉及 | ✅ | 覆盖空串/纯空白/null/undefined/number、非法 scheme、大写 scheme、404/500、60s 超时、缺逗号 data URI、坏 base64、缺失/空 rawfile、`file://` 空路径、嵌入换行/零宽空格/emoji、首尾空白 trim、`0x0` 尺寸（`004_ErrorHandlingPage.tsx:31-69`、`src/index.tsx:152-198`、测试 `001_get_size.test.ts:190-236`）。仅缺 boolean/array/object 类型入参。 |
| 33 | 接口返回值 | 涉及 | ✅ | 断言 `width/height/rotation` 精确值、rotation 90/180/270、Promise resolve/reject、错误信息包含关键字、命名/default 两种导出（`002_DataUriPage.tsx:52`、`src/index.tsx:70-110`、`001_get_size.test.ts:154-236`）。 |
| 34 | 特殊字符 | 涉及 | ⚠️ | 覆盖 URI 内嵌换行、零宽空格、emoji、中文百分号路径、首尾空白；未覆盖 `\t\r\0\f\v\b`、日/韩/阿拉伯文、组合 emoji、`\u200c-\u200f`/BOM、SQL 注入片段、全角空格/NBSP、完整特殊符号矩阵。 |
| 35 | 字符大小写 | 涉及 | ⚠️ | 覆盖 `HTTPS://` 与 `DATA:` 大写 scheme 被拒绝（`004_ErrorHandlingPage.tsx:49-54`、测试 `001_get_size.test.ts:214-223`）；未覆盖混合大小写 scheme、`resource://RAWFILE/` 大写前缀、base64 metadata 的 `;BASE64` 大小写。 |
| 36 | 组件边界尺寸 | 不适用 | ➖ | 无组件宽高属性；图片 `0x0`/超大尺寸已归入 F32/F25。 |
| 37 | 大数据量流式请求消息收发 | 涉及 | ✅ | 单条 `>1MB` data URI（`002_DataUriPage.tsx:100-106`）、`~16KB` 不可压缩 PNG、`8000x8000` PNG（`003_ResourceUriPage.tsx:32-35`）均覆盖 16KB+ 载荷路径。 |
| 38 | Scheme 跳转协议 | 不适用 | ➖ | 只解析图片 URI，不启动其他应用页面。 |
| 39 | SSL 自定义证书/双向认证 | 不适用 | ➖ | 未暴露证书/双向认证配置 API，仅使用系统默认 HTTPS 网络栈。 |
| 40 | Http/Https 报文 | 涉及 | ⚠️ | 覆盖隐式 GET、2xx 成功、404、500、60s 超时（`004_ErrorHandlingPage.tsx:37-60`）；未覆盖 3xx、401/403/405/408/409/413/429、其他 5xx、重定向、非图片 200 响应、响应头/请求头矩阵（库本身不暴露 header/method 配置）。 |
| 41 | 消息队列 | 涉及 | ✅ | `005_ConcurrencyPage.tsx:10-13,107-164`：每 100ms 发 12 次、持续 5s，即 **120 次/秒**，共 600 次混合 URI 调用，等价高频消息压测。 |

## 三、源码-文档-Demo 三方交叉比对

> Ground truth：`index.d.ts`（公开类型）+ `RNImageSizeTurboModule.ets`（已实现行为）。README 只公开 `getSize(uri)` 与 `ImageSizeResult`。

### 3.1 已实现但文档未体现且 demo 未覆盖（🔴 重点缺失）

| 组件/模块 | 属性/能力 | 类型 | 源码位置 | 文档 | Demo | 说明 |
|-----------|--------|------|---------|------|------|------|
| RNImageSizeTurboModule | `resource://media/<name>.<ext>` 扩展名剥离 | string | `RNImageSizeTurboModule.ets:125-127` | ❌ 未说明 | ❌ 仅测无扩展名 `resource://media/icon` | 源码用正则去掉末尾扩展名，demo 未验证带扩展名形式 |

### 3.2 已实现、文档有但 demo 未覆盖（⚠️ 缺测试）

| 组件/模块 | 属性/能力 | 类型 | 源码位置 | 文档 | Demo | 说明 |
|-----------|--------|------|---------|------|------|------|
| getSize | 裸本地路径（无 scheme） | string | `RNImageSizeTurboModule.ets:94,139-149` | ✅ | ❌ | 仅有 `file://` 用例，裸路径分支未触达 |
| getSize | `resource://media/` 带扩展名 | string | `RNImageSizeTurboModule.ets:125-127` | ⚠️ 仅示例 `image_name` | ❌ | 扩展名剥离逻辑未验证 |
| getSize | 3xx/重定向、其它 4xx/5xx | number | `RNImageSizeTurboModule.ets:97-105` | ❌ | ❌ | 仅 404/500 |
| getSize | 长 `file://` 路径 | string | `RNImageSizeTurboModule.ets:139-149` | ❌ | ❌ | 长路径只测 RAWFILE |
| getSize | TIFF/HEIC/ICO 等系统解码格式 | string | 系统 `image.createImageSource` | ⚠️ README 仅「PNG/JPEG/BMP/WebP/GIF 等」 | ❌ | 未验证设备解码器实际支持边界 |

### 3.3 已实现、demo 有但文档未体现（ℹ️ 文档需补充）

| 组件/模块 | 属性/能力 | 源码位置 | 文档 | Demo | 说明 |
|-----------|--------|---------|------|------|------|
| getSize | `0x0` 尺寸拒绝 | `RNImageSizeTurboModule.ets:179-182` | ❌ | ✅ `src/index.tsx:144-146` | 建议写入「协议与格式边界」 |
| getSize | `8000x8000` 超大图片可解析 | 系统解码器 | ❌ | ✅ `003_ResourceUriPage.tsx:32` | 建议说明内存/尺寸上限 |
| getSize | URL trim 后分发 | `RNImageSizeTurboModule.ets:170-173` | ✅ 第 270 行 | ✅ `004_ErrorHandlingPage.tsx:63` | 文档已提及 |
| getSize | scheme 大小写敏感 | `RNImageSizeTurboModule.ets:82-94` | ✅ 第 268 行 | ✅ `004_ErrorHandlingPage.tsx:49-54` | 文档已提及 |
| getSize | 媒体资源扩展名剥离 | `RNImageSizeTurboModule.ets:125-127` | ❌ | ❌ | 文档与 demo 均缺 |

### 3.4 文档有但源码未实现（⚠️ 文档过时或未移植）

| 组件/模块 | 属性/能力 | 文档描述 | 源码搜索结果 | 说明 |
|-----------|--------|---------|------------|------|
| — | — | — | — | 未发现文档有而源码无的 API；README 与 `index.d.ts` 一致。 |

### 3.5 全量 API 覆盖总览

| 组件/模块 | 属性总数 | 源码有 | 文档有 | Demo有 | 完全覆盖率 |
|-----------|---------|--------|--------|--------|-----------|
| `getSize(uri)` | 1 | 1 | 1 | 1 | 100%（入口） |
| `ImageSizeResult.width` | 1 | 1 | 1 | 1 | 100%（含精确值断言） |
| `ImageSizeResult.height` | 1 | 1 | 1 | 1 | 100%（含精确值断言） |
| `ImageSizeResult.rotation` | 1 | 1 | 1 | 1 | 100%（0/90/180/270） |

## 四、枚举取值展开明细

> 按【格式与枚举全量覆盖参考表】逐取值判定。不支持/非本库能力标「不支持」。

### 因子22-文件格式（F22 全量，按图片读取能力判定）

| 类别 | 取值 | 覆盖 | 证据/缺失 |
|------|------|------|----------|
| 文档格式 | txt、pdf、doc、docx、xml、html、htm、csv、json、md、rtf、xls、xlsx、ppt、pptx、log | 不支持 | 解码器只接受图片；无对应用例 |
| 压缩格式 | zip、rar、7z、tar、gz、bz2、xz | 不支持 | 无解压能力 |
| 编码格式 | base64 | ✅ | `002_DataUriPage.tsx:8-9,72-78` |
| 编码格式 | utf-8 | ✅ | percent-encoded SVG + 文件路径 UTF-8（`002:17-18`、`003:14`） |
| 编码格式 | ascii | ✅ | percent-encoded SVG 纯 ASCII 载荷 |
| 编码格式 | binary（二进制流） | ✅ | 图片字节直接交给 `createImageSource` |
| 编码格式 | utf-16、gbk、gb2312 | ❌ | 无用例，且非图片元数据常规路径 |
| 图片格式（文件读取） | png | ✅ | `001:8`、`002:9`、`003:19` |
| 图片格式（文件读取） | jpg/jpeg | ✅ | `001:9`、`003:25-27` |
| 图片格式（文件读取） | bmp | ✅ | `003:20` |
| 图片格式（文件读取） | webp | ✅ | `003:21` |
| 图片格式（文件读取） | gif | ✅ | `002:12`、`003:22` |
| 图片格式（文件读取） | svg | ⚠️ | `002:17-18`、`003:24`，结果依赖设备解码器 |
| 图片格式（文件读取） | tiff/tif、heic/heif、ico | ❌ | 无资源/无用例 |
| 音频/视频格式（文件读取） | — | 不支持 | 非本库能力 |

### 因子25-图片格式（F25 全量）

| 类别 | 取值 | 覆盖 | 证据/缺失 |
|------|------|------|----------|
| 静态图片 | png | ✅ | `TINY_PNG`、`valid.png`、`huge_size.png` |
| 静态图片 | jpg/jpeg | ✅ | 远程 JPEG、EXIF JPEG |
| 静态图片 | bmp | ✅ | `sample.bmp` |
| 静态图片 | webp(静态) | ✅ | `sample.webp` |
| 静态图片 | gif(静态) | ✅ | 1x1 GIF |
| 静态图片 | svg | ⚠️ | percent-encoded / RAWFILE，依赖设备 |
| 静态图片 | tiff/tif、heic/heif、ico、psd、tga | ❌ | 无资源 |
| 动图 | gif(动画) | ⚠️ | `animated.gif` 仅验证尺寸 9x7，未验证多帧语义 |
| 动图 | apng、webp(动画)、avif(动画)、mng | ❌ | 无资源 |
| 编码/传输 | base64 data URI | ✅ | `002:8-9` |
| 编码/传输 | 本地文件路径 | ✅ | `file://`、RAWFILE、media |
| 编码/传输 | 网络 URL(http/https) | ✅ | `001:7-10` |
| 编码/传输 | blob URL | ❌ | 无入口 |
| 特殊 | SVG 矢量(可缩放) | ✅ | `TINY_SVG_PERCENT` 15x10 |
| 特殊 | 多帧序列 | ❌ | 仅首帧尺寸，无序列断言 |
| 特殊 | HDR | ❌ | 无资源 |

### 因子26/27/28/29-视频/音频/动画

| 因子 | 结论 | 理由 |
|------|------|------|
| F26 视频格式 | 不适用 | 无视频播放/解码能力 |
| F27 视频编解码 | 不适用 | 无视频编解码 |
| F28 音频格式 | 不适用 | 无音频能力 |
| F29 动画类型 | 不适用 | 库只读取静态元数据；GIF 仅作为图片尺寸输入 |

### 因子34-特殊字符（F34 全量）

| 类别 | 取值 | 覆盖 | 证据/缺失 |
|------|------|------|----------|
| 控制字符 | `\n` | ✅ | `004_ErrorHandlingPage.tsx:66` |
| 控制字符 | `\t`、`\r`、`\0`、`\f`、`\v`、`\b` | ❌ | 无 URI 内嵌用例 |
| Unicode/多语言 | 中文 | ✅ | `003:14` 中文图百分号路径、`TestAssetPreparer:12` |
| Unicode/多语言 | 日文、韩文、阿拉伯文(RTL) | ❌ | 无 |
| Unicode/多语言 | emoji | ✅ | `004:68` |
| Unicode/多语言 | 组合 emoji | ❌ | 无 |
| 零宽/不可见 | `\u200b` | ✅ | `004:67` |
| 零宽/不可见 | `\u200c`、`\u200d`、`\u200e`、`\u200f`、`\ufeff(BOM)` | ❌ | 无 |
| 转义字符 | `\\`、`'`、`"`、`` ` `` | ❌ | 无显式用例 |
| SQL 注入/危险字符 | `'`、`"`、`;`、`--`、`/*`、`xp_`、`UNION`、`DROP`、`OR 1=1` | ❌ | 无 |
| 空白字符 | 半角空格、连续空格 | ✅ | `004:33,63` trim/纯空白 |
| 空白字符 | 全角空格、NBSP | ❌ | 无 |
| 特殊符号 | `#`、`$`、`%`、`&`、`@`、`*`、`^`、`~`、`|`、`{}`、`[]`、`()`、`<>`、`!`、`?`、`:`、`;`、`,`、`.`、`+`、`-`、`=`、`/`、`\\` | ⚠️ | URI 语法中 `: / . %` 有覆盖，未作为消息内容系统性覆盖 |

### 因子40-HTTP报文（F40 全量）

| 类别 | 取值 | 覆盖 | 证据/缺失 |
|------|------|------|----------|
| 请求方法 | GET | ✅ | `fetchDataFromUrl` 隐式 GET |
| 请求方法 | POST、PUT、PATCH、DELETE、HEAD、OPTIONS、TRACE、CONNECT | 不支持 | 库不暴露 method 配置 |
| 1xx | 100、101 | ❌ | 无 |
| 2xx | 200 OK | ✅ | 远程 PNG/JPEG |
| 2xx | 201、202、204、206 | ❌ | 无 |
| 3xx | 301、302、303、304、307、308 | ❌ | 无；源码对 `>=300` 一律 reject |
| 4xx | 404 | ✅ | `004:39` |
| 4xx | 400、401、403、405、408、409、413、429 | ❌ | 无 |
| 5xx | 500 | ✅ | `004:56` |
| 5xx | 501、502、503、504 | ❌ | 无 |
| 请求头 | 全部（Content-Type、Authorization、Cookie…） | 不支持 | 无 header 入参 |
| 响应头 | 全部 | ❌ | 未断言 |
| 请求体格式 | — | 不适用 | GET 无请求体 |
| 响应体格式 | 图片二进制（PNG/JPEG） | ✅ | 远程图片 |
| 响应体格式 | HTML/XML/JSON/SSE/视频等 | ❌ | 无「200 但非图片」用例 |
| 超时 | 60s 读超时 | ✅ | `004:60` |

## 五、组合覆盖分析

| 组合维度 | 覆盖 | 说明 |
| --- | --- | --- |
| URI scheme × 图片格式 | ✅ | HTTPS×PNG/JPEG、data×PNG/GIF/SVG、RAWFILE×PNG/BMP/WebP/GIF/JPEG、file×PNG、media×PNG |
| `resource://RAWFILE/` × 文件格式 | ⚠️ | 覆盖 PNG/BMP/WebP/GIF/JPEG/PGM/SVG；无 TIFF/HEIC/ICO |
| `file://` × 中文/百分号编码 | ✅ | `003:14` 中文图 |
| EXIF orientation × 宽高不变 | ✅ | 3/6/8 对应 180/90/270，均断言 64x48（`src/index.tsx:135-137`） |
| 长路径 × 文件格式 | ❌ | 仅 272 字符 PNG，无其他格式/长 `file://` |
| 大写 scheme × data/http | ✅ | `HTTPS://` 与 `DATA:` 均拒绝 |
| `resource://media/` × 扩展名 | ❌ | 只测无扩展名 |
| 裸本地路径 × 格式 | ❌ | 完全未测 |
| 16KB+ × URI 类型 | ⚠️ | data URI 与 RAWFILE 有；远程大文件无 |
| 并发 × 混合 URI | ✅ | 远程 + RAWFILE 交错 |
| 请求中卸载 × 结果 settle | ✅ | `005:92-105` |
| `0x0` 尺寸 × 拒绝 | ✅ | `003:31` + 自动断言 |
| 超大尺寸 × 文件大小 | ✅ | `8000x8000` 与 `~16KB` 压缩文件 |

## 六、边界值覆盖分析

| 属性/输入 | 测试值 | 边界评估 |
| --- | --- | --- |
| `uri` 字符串 | `''`、`'   '`、`null`、`undefined`、`123` | ✅ 空/空白/非字符串全覆盖；缺 boolean/array/object |
| `uri` 首尾空白 | `'  resource://...\n'` | ✅ trim 后成功 |
| `uri` 内嵌控制字符 | `\n`、`\u200b`、emoji | ⚠️ 仅 3 类 |
| 图片宽高 | `0x0` | ✅ 拒绝 |
| 图片宽高 | `1x1`、`2x2` | ✅ 精确断言 |
| 图片宽高 | `8000x8000` | ✅ 超大像素 |
| 图片宽高 | 负值/非有限值 | ⚠️ 源码守卫存在，但无法通过解码器构造 |
| EXIF rotation | `0`、`90`、`180`、`270` | ✅ 全覆盖 |
| data URI 大小 | `>1MB` | ✅ |
| 文件大小 | `~16.6KB` | ✅ |
| 路径长度 | `272` 字符 | ⚠️ 有入口，无自动断言 |
| 超时 | `60s` | ✅ 显式断言 reject |
| 并发数 | `10` 同时 | ✅ |
| 持续压力 | `12×100ms×5s=600` | ✅ |
| HTTP 状态码 | `200`、`404`、`500` | ⚠️ 缺 3xx/401/403/204 等 |
| `resource://RAWFILE/` 空路径 | `''` | ✅ 拒绝 |
| `resource://media/` 空名称 | — | ❌ 未测 |
| `data:` 空载荷/多逗号 | — | ❌ 未测 |
| `file://` 非法百分号编码 | — | ❌ 未测 |
| `file://` 空路径 | `file://` | ✅ 拒绝（同步 throw 经 catch 收口） |

## 七、缺失项汇总（按优先级）

### P0（影响核心路径正确性/稳定性）

| 缺口 | 依据 | 建议 |
| --- | --- | --- |
| 裸本地路径未覆盖 | 源码 `RNImageSizeTurboModule.ets:94,139-149` 明确支持；README 第 262 行提及 | 增加 `file://` 之外的裸路径按钮并用 CPtf 断言 |
| 长路径无自动断言 | `003:38-42` 仅手动入口 | 在 `src/index.tsx` 的 resource 断言中加入长路径期望（成功或明确 reject） |
| 构建模式/编译参数无证据 | 无 release 构建记录、无 ohosTest | 增加 release HAP 冒烟与 `--OhosTest`/SDK 参数构建记录 |

### P1（影响边界/格式覆盖完整性）

| 缺口 | 依据 | 建议 |
| --- | --- | --- |
| HTTP 3xx/401/403/204/其他 5xx | 仅 404/500 | 增加 status matrix 按钮/本地 mock server |
| 200 非图片响应 | 无 | 返回 HTML/JSON 的 200 响应验证解码失败 |
| `resource://media/` 带扩展名 | 源码剥离扩展名 | 增加 `resource://media/icon.png` 用例 |
| SVG/TIFF/HEIC/ICO 解码边界 | F22/F25 | 增加「支持则成功、不支持则明确 reject」断言 |
| 特殊字符矩阵不完整 | F34 | 补齐 `\t\r\0\f\v\b`、RTL、组合 emoji、BOM、SQL 注入 |
| 长 `file://` 路径 | F23 | 增加中文/长目录沙箱路径 |
| 大文件远程下载 | F37 | 远程 >16KB/>1MB 图片 |

### P2（体验/健壮性）

| 缺口 | 依据 | 建议 |
| --- | --- | --- |
| 同按钮快速连点 | F1 | 增加连续点击 PNG 按钮 5 次，断言 loading/结果不串 |
| 前后台/锁屏 | F5 | 增加切后台再回来调用 getSize |
| 类型入参 boolean/array/object | F32 | 补充 reject 断言 |
| 非法百分号编码/file:// | F32 | 补充 `%ZZ`/空 data 载荷 |
| 混合大小写 scheme | F35 | `Resource://RAWFILE`、`Http://` |

## 八、需补充测试场景清单

### SC-1: 裸本地路径与长 file:// 路径
- **对应因子**：F32 接口入参取值 / F23 超长路径文件 / F24 资源文件读取路径
- **涉及组件**：`getSize`
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值（等价类/边界值/非法值/枚举遗漏） |
  |--------|------|-------------|---------|--------------------------------------|
  | `uri` | string | 非空字符串，支持裸路径/`file://`/`resource://` | `file://...valid_copy.png`、272 字符 RAWFILE | 裸 `/data/.../valid_copy.png`；长 `file://`（>255 字节）；中文裸路径 |
- **前置条件**：TestAssetPreparer 已把 `valid.png` 复制到 `filesDir`。
- **测试步骤**：
  1. 点击「裸沙箱路径」按钮，传入 `filesDir/valid_copy.png`（无 scheme）。
  2. 点击「长 file:// 路径」按钮，传入 300+ 字符目录 + 文件名。
  3. 点击「中文 file:// 路径」按钮。
- **预期结果**：裸路径返回 64x48；长路径按平台能力成功或明确 reject 且无崩溃；中文路径返回 64x48。
- **优先级**：P0

### SC-2: HTTP 状态码与非图片响应矩阵
- **对应因子**：F40 Http/Https 报文 / F32 接口入参取值
- **涉及组件**：`getSize`
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|----------|
  | `uri` | string | http/https | 200、404、500、超时 | 301/302/304、401/403、204、502/503；200 HTML/JSON |
- **前置条件**：本地 mock server 或可构造状态码的测试端点。
- **测试步骤**：
  1. 依次点击 301/302/304/401/403/204/502/503 按钮。
  2. 点击「200 非图片」按钮（返回 `text/html`）。
  3. 记录每次 resolve/reject 与错误消息。
- **预期结果**：非 2xx 均 reject 并携带 `HTTP <code>`；200 非图片 reject 解码错误；无崩溃。
- **优先级**：P1

### SC-3: 图片格式全量边界
- **对应因子**：F22 文件格式 / F25 媒体资源-图片
- **涉及组件**：`getSize`
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|----------|
  | `uri` | string | png/jpg/bmp/webp/gif/svg/tiff/heic/ico/apng/avif | png/jpg/bmp/webp/gif/svg | TIFF/HEIC/ICO/APNG/AVIF/动画 WebP |
- **前置条件**：rawfile 准备各格式样本（不支持格式也需样本以验证 reject）。
- **测试步骤**：
  1. 依次点击各格式按钮。
  2. 对支持格式断言宽高；不支持格式断言 reject 且错误可读。
- **预期结果**：设备支持的格式返回正确尺寸；不支持格式明确 reject；无崩溃。
- **优先级**：P1

### SC-4: 特殊字符矩阵
- **对应因子**：F34 特殊字符 / F35 字符大小写
- **涉及组件**：`getSize`
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|----------|
  | `uri` | string | 任意字符串 | `\n`、`\u200b`、emoji、中文 | `\t\r\0\f\v\b`、RTL、组合 emoji、BOM、SQL 片段、全角空格/NBSP、混合大小写 scheme |
- **前置条件**：无。
- **测试步骤**：
  1. 对每类字符构造嵌入到合法/非法 URI 的按钮。
  2. 记录 resolve/reject 及错误消息。
- **预期结果**：中间控制字符导致 reject 且不崩溃；首尾空白被 trim；大写 scheme 明确拒绝。
- **优先级**：P2

### SC-5: 并发/生命周期/同按钮连点
- **对应因子**：F1 连续点击 / F5 页面生命周期 / F37 大数据量
- **涉及组件**：`getSize`、`ConcurrencyPage`
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|----------|
  | 调用次数 | number | 1~600+ | 10 并发、600 次/5s | 同一按钮快速 5 连点；切后台期间发请求 |
  | 载荷 | string | 任意 | >1MB data、16KB rawfile | 远程 >16KB |
- **前置条件**：远程网络可用。
- **测试步骤**：
  1. 快速连续点击「Remote PNG」5 次，观察 loading/结果是否串。
  2. 发起请求后立即 Home 切后台，10s 后回前台。
  3. 请求中返回菜单页（卸载）。
- **预期结果**：结果只显示最后一次/全部 settle；切后台/卸载无崩溃；Promise 均 settle。
- **优先级**：P2

### SC-6: 构建模式与编译参数验证
- **对应因子**：F14 编译模式 / F15 编译参数
- **涉及组件**：demo 构建
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|----------|
  | buildMode | enum | debug/release | 未记录 | debug、release |
  | 编译参数 | string | `--OhosTest`、`--OhosSdk`、`-fPIC` | 未记录 | 全部 |
- **前置条件**：DevEco/hvigor 环境。
- **测试步骤**：
  1. 分别以 debug、release 构建并安装。
  2. 运行 CPTF 用例集。
  3. 记录构建命令与产物。
- **预期结果**：两种模式均通过；构建日志可见关键参数。
- **优先级**：P0

### SC-7: `resource://media/` 扩展名与解码器边界
- **对应因子**：F24 资源文件读取路径 / F25 媒体资源-图片
- **涉及组件**：`getSize`
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|----------|
  | `uri` | string | `resource://media/<name>[.ext]` | `resource://media/icon`、`app_icon` | 带 `.png`/`.jpg` 扩展名；空名称 |
- **前置条件**：media 资源存在。
- **测试步骤**：
  1. 点击 `resource://media/icon.png`。
  2. 点击 `resource://media/`。
- **预期结果**：带扩展名与不带扩展名结果一致；空名称 reject。
- **优先级**：P1

### SC-8: 长路径自动断言
- **对应因子**：F23 超长路径文件
- **涉及组件**：`getSize`、`src/index.tsx` 断言
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|----------|
  | 路径长度 | number | 0~4096 | 272 字符（未断言） | 255/256/272/1024；长 `file://` |
- **前置条件**：rawfile 长目录资源存在。
- **测试步骤**：
  1. 在 `src/index.tsx` 的 `requireOk`/`requireRejected` 中加入长路径标签。
  2. 运行 API 测试套件。
- **预期结果**：长路径结果被自动断言，不再只靠肉眼。
- **优先级**：P0

### SC-9: 类型与非字符串入参补全
- **对应因子**：F32 接口入参取值
- **涉及组件**：`getSize`
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|----------|
  | `uri` | unknown | 非空 string | `''`、空白、null、undefined、number | boolean、array、object、symbol、bigint |
- **前置条件**：无。
- **测试步骤**：依次传入每类非字符串值。
- **预期结果**：全部 reject `non-empty string`，无崩溃。
- **优先级**：P2

### SC-10: 大小写与 data URI 编码变体
- **对应因子**：F35 字符大小写 / F22 文件格式
- **涉及组件**：`getSize`
- **涉及属性**：
  | 属性名 | 类型 | 合法取值/范围 | 已测取值 | 缺失取值 |
  |--------|------|-------------|---------|----------|
  | scheme | string | 小写 | `HTTPS://`、`DATA:` | `Http://`、`Resource://RAWFILE/` |
  | data metadata | string | `;base64` | 小写 | `;BASE64`、无 base64 的二进制 data |
- **测试步骤**：逐个点击变体按钮。
- **预期结果**：大写 scheme 按文档拒绝；`;BASE64` 依据源码 `toLowerCase()` 应成功；行为与 README 一致。
- **优先级**：P2

## 九、完整场景测试用例清单

### TC-1: 多来源图片尺寸读取（正常流）

**场景描述**：从远程、data URI、RAWFILE、file 沙箱、media 五种来源依次读取尺寸并校验宽高/旋转角。

**涉及 API 清单**：
| API/组件/Hook | 用途 | 参数取值 |
|--------------|------|---------|
| `getSize(uri)` | 获取尺寸 | https PNG/JPEG、base64 PNG/GIF、percent SVG、RAWFILE PNG/BMP/WebP/GIF、EXIF JPEG、file PNG、media |
| `ImageSizeResult` | 断言返回 | width/height/rotation |

**前置条件**：网络可用；TestAssetPreparer 已复制沙箱文件；rawfile 资源齐全。

**测试步骤**：
1. 点击「Remote PNG」。
   - **入参**：`https://reactnative.dev/img/logo-og.png`
   - **预期中间状态**：loading 结束，结果 1200x630。
2. 点击「Remote JPEG」。
   - **入参**：`https://picsum.photos/id/237/200/300.jpg`
   - **预期中间状态**：200x300。
3. 点击 Data URI 的 PNG/GIF/SVG。
   - **入参**：2x2 PNG、1x1 GIF、15x10 SVG
   - **预期中间状态**：分别 2x2、1x1、15x10 或明确 reject。
4. 点击 RAWFILE 的 PNG/BMP/WebP/GIF。
   - **预期中间状态**：64x48、32x16、48x24、9x7。
5. 点击 EXIF 3/6/8。
   - **预期中间状态**：均 64x48，rotation 180/90/270。
6. 点击 file 沙箱与 media。
   - **预期中间状态**：64x48、512x512。

**预期结果**：
1. 每个来源的 width/height 与期望完全一致。
2. rotation 仅 EXIF 用例非 0，且不交换宽高。
3. 所有 Promise 在 60s 内 settle，无崩溃。
4. 结果文本与最后一次点击标签对应，不串结果。

**覆盖因子映射**：
| 因子编号 | 因子名称 | 本场景覆盖情况 |
|---------|---------|--------------|
| F24 | 资源文件读取路径 | RAWFILE/file/media 三种路径 |
| F25 | 媒体资源-图片 | PNG/JPEG/BMP/WebP/GIF/SVG |
| F32 | 接口入参取值 | 多种合法 URI |
| F33 | 接口返回值 | 精确宽高/rotation |
| F1 | 连续点击 | 多次点击不同按钮 |

**优先级**：P0

### TC-2: 非法输入与网络异常（异常流）

**场景描述**：覆盖空/非字符串、非法 scheme、大写 scheme、坏 data URI、坏 PNG、缺失文件、HTTP 404/500、超时。

**涉及 API 清单**：
| API/组件/Hook | 用途 | 参数取值 |
|--------------|------|---------|
| `getSize(uri)` | 异常路径 | `''`、空白、null、undefined、123、`foo://`、`HTTPS://`、`DATA:`、坏 base64、缺失 rawfile、404/500、sleep 60s |

**前置条件**：网络可用；rawfile 含 `broken.png`。

**测试步骤**：
1. 依次点击空串/空白/null/非字符串按钮。
   - **预期中间状态**：结果 `FAIL`，错误含 `non-empty string`。
2. 点击非法 scheme 与大写 scheme。
   - **预期中间状态**：`FAIL`，错误可读。
3. 点击坏 data URI/坏 PNG/缺失 rawfile。
   - **预期中间状态**：`FAIL`，错误含 `missing data separator`/解码错误。
4. 点击 404/500/超时。
   - **预期中间状态**：`FAIL`，错误含 `HTTP 404`/`HTTP 500`/timeout。

**预期结果**：
1. 所有非法输入均 reject，无 resolve、无崩溃。
2. 错误消息可区分输入类型。
3. 超时在约 60s 内 reject，不永久挂起。
4. `file://` 空路径同步 throw 被 catch 收口。

**覆盖因子映射**：
| 因子编号 | 因子名称 | 本场景覆盖情况 |
|---------|---------|--------------|
| F32 | 接口入参取值 | 空/非法/边界 |
| F33 | 接口返回值 | reject 与错误消息 |
| F34 | 特殊字符 | 换行/零宽/emoji |
| F35 | 字符大小写 | 大写 scheme |
| F40 | Http/Https 报文 | 404/500/超时 |

**优先级**：P0

### TC-3: 并发与生命周期（压力流）

**场景描述**：10 并发、请求中卸载、120 次/秒持续 5s，验证全部 settle、无崩溃、无状态串扰。

**涉及 API 清单**：
| API/组件/Hook | 用途 | 参数取值 |
|--------------|------|---------|
| `getSize(uri)` | 并发调用 | 远程 PNG + RAWFILE PNG 交错 |
| `Promise.all` | 汇聚结果 | 10 并发 |
| React unmount | 生命周期 | 请求中返回菜单 |

**前置条件**：网络可用；RAWFILE PNG 可用。

**测试步骤**：
1. 点击「Concurrent burst x10」。
   - **预期中间状态**：10 个结果全部 settle。
2. 点击「Fire request, then go back immediately」。
   - **预期中间状态**：页面卸载，Promise 仍 settle 且日志打印。
3. 点击「Sustained stress 12×100ms×5s」。
   - **预期中间状态**：600 次调用全部 settle，统计 `settled==total`。

**预期结果**：
1. burst 全部成功，无错误。
2. 卸载后无崩溃、无未捕获异常。
3. 压力统计 succeeded==settled==total。
4. 页面卸载后不再 setState（mountedRef 保护）。

**覆盖因子映射**：
| 因子编号 | 因子名称 | 本场景覆盖情况 |
|---------|---------|--------------|
| F1 | 连续点击 | 高频 API 调用 |
| F5 | 页面生命周期 | 请求中卸载 |
| F37 | 大数据量 | 混合 URI 压力 |
| F41 | 消息队列 | 120 次/秒 |

**优先级**：P0

### TC-4: 格式与尺寸边界（边界流）

**场景描述**：0x0 尺寸、8000x8000、16KB 文件、>1MB data URI、272 字符长路径、媒体扩展名。

**涉及 API 清单**：
| API/组件/Hook | 用途 | 参数取值 |
|--------------|------|---------|
| `getSize(uri)` | 边界读取 | zero_size.png、huge_size.png、large_16k.png、LARGE_DATA_URI、长 RAWFILE、media 扩展名 |

**前置条件**：rawfile 资源齐全；长路径资源存在。

**测试步骤**：
1. 点击 0x0 PNG。
   - **预期中间状态**：reject `Invalid image dimensions: 0x0`。
2. 点击 8000x8000 与 ~16KB PNG。
   - **预期中间状态**：分别 8000x8000、128x128。
3. 点击 >1MB data URI。
   - **预期中间状态**：2x2。
4. 点击 272 字符长路径与 media 扩展名。
   - **预期中间状态**：按平台能力成功或明确 reject，结果被自动断言。

**预期结果**：
1. 0x0 明确拒绝。
2. 超大/16KB/>1MB 均正确解析且无 OOM/崩溃。
3. 长路径行为有明确判定。
4. 媒体扩展名与无扩展名结果一致。

**覆盖因子映射**：
| 因子编号 | 因子名称 | 本场景覆盖情况 |
|---------|---------|--------------|
| F22 | 文件格式 | PNG 编码/大小边界 |
| F23 | 超长路径文件 | 272 字符路径 |
| F25 | 媒体资源-图片 | 超大/16KB 图片 |
| F32 | 接口入参取值 | 尺寸边界 |
| F37 | 大数据量 | >1MB/16KB |

**优先级**：P1

## 十、改进建议

1. **补齐构建矩阵**：为 demo 增加 debug/release 双构建脚本与 CI 记录，明确 `--OhosTest`/SDK 版本/`-fPIC` 参数。
2. **把长路径纳入自动断言**：`src/index.tsx` 的 resource 用例目前只手动展示长路径结果，建议加入 `requireOk` 或 `requireRejected`。
3. **补 URI 分发形式**：增加裸本地路径、`resource://media/<name>.png`、空 media 名称、`data:` 空载荷/非法百分号编码。
4. **补 HTTP 状态码矩阵**：3xx/401/403/204/502/503 与「200 非图片」响应，明确 reject 语义。
5. **补特殊字符全表**：尤其是 `\t\r\0\f\v\b`、RTL、组合 emoji、BOM、SQL 注入片段。
6. **补图片格式边界**：TIFF/HEIC/ICO/APNG/AVIF/动画 WebP，按「设备支持则成功，不支持则明确 reject」双分支断言。
7. **补同按钮连点与前后台切换**：验证 loading 状态与结果不串、切后台期间请求安全 settle。
8. **文档同步**：把 `0x0` 拒绝、`8000x8000` 行为、媒体扩展名剥离、长路径策略写入 README「协议与格式边界」。
