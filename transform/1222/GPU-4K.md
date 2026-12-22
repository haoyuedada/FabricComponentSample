# 4K 图片 GPU 负载排查与修复记录

**客户反馈的场景是「列表压力 RN」。** 该入口使用 RNOH Image。只修改 FastImage 时，RN Image 仍默认使用 HIGH。此次在 RN 图片属性更新时为符合条件的大图选择 NONE，真机已读回 interpolation=0。短时采样中长帧减少，但平均帧间隔和最大间隔都未改善，尚未证明 597 万 GPU Cycles 已下降。

## 一、交付范围与基线

- 工程根目录为 `D:\rn72\docs\Samples\Sample\SampleApp`。补丁以此目录为根，包含 6 个已修改文件和 1 个新增脚本。共 14 个差异块。
- FastImage 8.6.5-beta.3 的基线来自 `D:\rn72\docs\Samples\Sample\SampleApp\libs\fast_image.har` 中的 package/src。RNOH 0.72.146 使用本次编辑前保存的两个原始 C++ 文件。新增脚本的基线为空。
- 使用实际安装目录的全路径，避免把 entry/oh_modules 的链接和真实文件重复打包。补丁包含最终净变化，涵盖两次修复和诊断。没有改动 FourKRepro.tsx、图片、列表数量或滚动速度。安装包、构建缓存、日志和旧补丁均不作为源码差异提交。
- **优先阅读第 7 个文件**，它控制 RN 列表的插值。第 6 个文件用于验证。第 2 至 5 个文件对应独立的 FastImage 实现。

## 二、逐文件代码对照

下列代码直接从统一补丁生成，包含每处改动前后的完整差异块和相邻上下文。行号分别对应原始文件和当前文件。未变化的其余代码省略。

### 1. Read-FastImageSize.ps1

全路径为 `D:\rn72\docs\Samples\Sample\SampleApp\Read-FastImageSize.ps1`

#### 1.1 新增日志抓取脚本

按 SampleApp 进程号筛选 FastImage 和系统解码日志。脚本中的 HDC 路径可通过 -Hdc 覆盖。原脚本没有匹配 RNImageSize，查看 RN 节点时请使用文末的联合过滤命令。

**修复前**　工程中没有该文件。

**修复后 · 第 1–5 行**

```powershell
param([string]$Hdc = 'D:\download\devstdio\DevEco Studio\sdk\default\openharmony\toolchains\hdc.exe')
$processId = (& $Hdc shell pidof com.example.sampleApp | Select-Object -First 1)
if (!$processId -or $processId.Trim() -notmatch '^\d+$') { throw 'Start SampleApp first.' }
# Capture only size diagnostics for this app, including the platform decoder.
& $Hdc shell hilog -x -P $processId.Trim() | Select-String 'FastImageSize:|ImageSource: CreatePixelMap success' | ForEach-Object { $_.Line }
```

### 2. CMakeLists.txt

全路径为 `D:\rn72\docs\Samples\Sample\SampleApp\oh_modules\.ohpm\@react-native-ohos+react-native-fast-image@7fvxbgwuo4cz4al7d9tjgcrtbfciqetjazueoj12upy=\oh_modules\@react-native-ohos\react-native-fast-image\src\main\cpp\CMakeLists.txt`

#### 2.1 链接原生诊断接口

补充 PixelMap 信息读取、ArkUI DrawableDescriptor 和 HiLog 的链接依赖。该改动配合 FastImageNode.cpp 使用，本身不会改变渲染。

**修复前 · 第 5–11 行**

```cmake
file(GLOB rnoh_fast_image_SRC CONFIGURE_DEPENDS *.cpp colorUtils/*.cpp)
add_library(rnoh_fast_image SHARED ${rnoh_fast_image_SRC})
target_include_directories(rnoh_fast_image PUBLIC ${CMAKE_CURRENT_SOURCE_DIR})
target_link_libraries(rnoh_fast_image PUBLIC rnoh)
if(PARALLELIZATION_ENABLE)
    message("[FastImage]: rnoh_fast_image PARALLELIZATION OPTIMIZATION is enabled!")
    target_compile_definitions(rnoh_fast_image PUBLIC PARALLELIZATION_ENABLE)
```

**修复后 · 第 5–11 行**

```cmake
file(GLOB rnoh_fast_image_SRC CONFIGURE_DEPENDS *.cpp colorUtils/*.cpp)
add_library(rnoh_fast_image SHARED ${rnoh_fast_image_SRC})
target_include_directories(rnoh_fast_image PUBLIC ${CMAKE_CURRENT_SOURCE_DIR})
target_link_libraries(rnoh_fast_image PUBLIC rnoh libpixelmap.so libace_ndk.z.so libhilog_ndk.z.so)
if(PARALLELIZATION_ENABLE)
    message("[FastImage]: rnoh_fast_image PARALLELIZATION OPTIMIZATION is enabled!")
    target_compile_definitions(rnoh_fast_image PUBLIC PARALLELIZATION_ENABLE)
```

### 3. FastImageNode.cpp

全路径为 `D:\rn72\docs\Samples\Sample\SampleApp\oh_modules\.ohpm\@react-native-ohos+react-native-fast-image@7fvxbgwuo4cz4al7d9tjgcrtbfciqetjazueoj12upy=\oh_modules\@react-native-ohos\react-native-fast-image\src\main\cpp\FastImageNode.cpp`

#### 3.1 引入诊断头文件

声明下面读取静态 PixelMap、查询宽高和写入系统日志所需的接口。

**修复前 · 第 23–29 行**

```cpp
 */

#include "FastImageNode.h"
#include <string_view>
#include <glog/logging.h>
#include "RNOH/arkui/NativeNodeApi.h"

```

**修复后 · 第 23–32 行**

```cpp
 */

#include "FastImageNode.h"
#include <string_view>
#include <arkui/drawable_descriptor.h>
#include <multimedia/image_framework/image/pixelmap_native.h>
#include <hilog/log.h>
#include <glog/logging.h>
#include "RNOH/arkui/NativeNodeApi.h"

```

#### 3.2 复用 NODE_IMAGE_ON_COMPLETE

原有事件已注册。新增逻辑在两个阶段读取 autoResize 和 interpolation，读取失败记录 -1。仅在解码完成且存在 DrawableDescriptor 时尝试读取静态 PixelMap，并释放临时信息对象。URI 路径可能只返回字符串，此时记录 unavailable，避免二次解码。原有业务回调仍只在状态 1 触发。

**修复前 · 第 120–125 行**

```cpp
        return;
    }
    if (eventType == ArkUI_NodeEventType::NODE_IMAGE_ON_COMPLETE) {
        if (m_fastImageNodeDelegate != nullptr && eventArgs[0].i32 == 1) {
            m_fastImageNodeDelegate->onComplete(eventArgs[1].f32, eventArgs[IMAGE_FASTIMAGENODE_TWO].f32);
        }
```

**修复后 · 第 123–155 行**

```cpp
        return;
    }
    if (eventType == ArkUI_NodeEventType::NODE_IMAGE_ON_COMPLETE) {
        auto* api = NativeNodeApi::getInstance();
        const auto* resize = api->getAttribute(m_nodeHandle, NODE_IMAGE_AUTO_RESIZE);
        const int autoResize = resize && resize->value && resize->size ? resize->value[0].i32 : -1;
        const auto* filter = api->getAttribute(m_nodeHandle, NODE_IMAGE_INTERPOLATION);
        const int interpolation = filter && filter->value && filter->size ? filter->value[0].i32 : -1;
        // URI sources may expose no descriptor. Never decode a second copy for diagnostics.
        std::string dimensions = "unavailable";
        const auto* src = api->getAttribute(m_nodeHandle, NODE_IMAGE_SRC);
        if (eventArgs[0].i32 == 1 && src && src->object) {
            auto* map = OH_ArkUI_DrawableDescriptor_GetStaticPixelMap(
                static_cast<ArkUI_DrawableDescriptor*>(src->object));
            OH_Pixelmap_ImageInfo* info = nullptr;
            if (map && OH_PixelmapImageInfo_Create(&info) == IMAGE_SUCCESS) {
                uint32_t w = 0, h = 0;
                if (OH_PixelmapNative_GetImageInfo(map, info) == IMAGE_SUCCESS &&
                    OH_PixelmapImageInfo_GetWidth(info, &w) == IMAGE_SUCCESS &&
                    OH_PixelmapImageInfo_GetHeight(info, &h) == IMAGE_SUCCESS) {
                    dimensions = std::to_string(w) + "x" + std::to_string(h);
                }
                OH_PixelmapImageInfo_Release(info);
            }
        }
        OH_LOG_Print(LOG_APP, LOG_INFO, 0x0000, "FastImageSize",
            "status=%{public}d autoResize=%{public}d interpolation=%{public}d image=%{public}.1fx%{public}.1f "
            "component=%{public}.1fx%{public}.1f rendered=%{public}.1fx%{public}.1f pixelMap=%{public}s",
            eventArgs[0].i32, autoResize, interpolation, eventArgs[1].f32, eventArgs[2].f32,
            eventArgs[3].f32, eventArgs[4].f32, eventArgs[7].f32, eventArgs[8].f32, dimensions.c_str());
        if (m_fastImageNodeDelegate != nullptr && eventArgs[0].i32 == 1) {
            m_fastImageNodeDelegate->onComplete(eventArgs[1].f32, eventArgs[IMAGE_FASTIMAGENODE_TWO].f32);
        }
```

#### 3.3 设置主图之前开启自动缩放

把属性设置放到 NODE_IMAGE_SRC 之前。普通 URI、本地资源、带请求头的加载结果、缓存回调和失败重试最终走 setSources 时都会执行。不会强制已经存在的 PixelMap 重新解码。

**修复前 · 第 175–180 行**

```cpp
        m_cachedSourceUri = uri;
    }
    ArkUI_AttributeItem item = {.string = m_cachedSourceUri.c_str()};
    FAST_IMAGE_SET_ATTR(NODE_IMAGE_SRC, &item);
    return *this;
}
```

**修复后 · 第 205–211 行**

```cpp
        m_cachedSourceUri = uri;
    }
    ArkUI_AttributeItem item = {.string = m_cachedSourceUri.c_str()};
    setAutoResize(true);
    FAST_IMAGE_SET_ATTR(NODE_IMAGE_SRC, &item);
    return *this;
}
```

#### 3.4 占位图使用相同策略

非空 defaultSource 走 setAlt，在写入 NODE_IMAGE_ALT 前同样启用自动缩放。此处设置的是 Image 节点的属性。

**修复前 · 第 292–297 行**

```cpp
            m_cachedAltUri = uri;
        }
        ArkUI_AttributeItem item = {.string = m_cachedAltUri.c_str()};
        FAST_IMAGE_SET_ATTR(NODE_IMAGE_ALT, &item);
    }
    return *this;
```

**修复后 · 第 323–329 行**

```cpp
            m_cachedAltUri = uri;
        }
        ArkUI_AttributeItem item = {.string = m_cachedAltUri.c_str()};
        setAutoResize(true);
        FAST_IMAGE_SET_ATTR(NODE_IMAGE_ALT, &item);
    }
    return *this;
```

### 4. FastImageViewComponentInstance.cpp

全路径为 `D:\rn72\docs\Samples\Sample\SampleApp\oh_modules\.ohpm\@react-native-ohos+react-native-fast-image@7fvxbgwuo4cz4al7d9tjgcrtbfciqetjazueoj12upy=\oh_modules\@react-native-ohos\react-native-fast-image\src\main\cpp\FastImageViewComponentInstance.cpp`

#### 4.1 构造时关闭高质量插值

FastImage 的 C++ 节点从 HIGH 改为 NONE，不区分图片尺寸。保留构造时已有的调用位置。

**修复前 · 第 48–54 行**

```cpp
    }
    std::lock_guard<std::mutex> lock(m_mutex);
    getLocalRootArkUINode().setNodeDelegate(this);
    getLocalRootArkUINode().setInterpolation(ARKUI_IMAGE_INTERPOLATION_HIGH);
    getLocalRootArkUINode().setDraggable(false);
}

```

**修复后 · 第 48–54 行**

```cpp
    }
    std::lock_guard<std::mutex> lock(m_mutex);
    getLocalRootArkUINode().setNodeDelegate(this);
    getLocalRootArkUINode().setInterpolation(ARKUI_IMAGE_INTERPOLATION_NONE);
    getLocalRootArkUINode().setDraggable(false);
}

```

#### 4.2 移除 URI 变化分支中的单次设置

原来仅在 source.uri 改变时设一次。现在由 setSources 和 setAlt 在实际写入图片源前设置，覆盖异步回调和重试。

**修复前 · 第 137–143 行**

```cpp
        m_source = props->source;
        m_uri = props->source.uri;
        std::string uri = FindLocalCacheByUri(m_uri);
        getLocalRootArkUINode().setAutoResize(true);

        if (!props->source.headers.empty()) {
            GetHeaderUri(props->source.uri, props->source.headers);
```

**修复后 · 第 137–143 行**

```cpp
        m_source = props->source;
        m_uri = props->source.uri;
        std::string uri = FindLocalCacheByUri(m_uri);


        if (!props->source.headers.empty()) {
            GetHeaderUri(props->source.uri, props->source.headers);
```

#### 4.3 首次属性更新保持 NONE

该分支受 m_interpolationApplied 保护。同步修改可以防止初始化后的属性更新重新写入 HIGH。两处设置沿用原有生命周期，不代表每帧绘制两次。

**修复前 · 第 166–172 行**

```cpp
    // some ROMs (SIGSEGV in ImageRenderProperty).  By the time
    // onPropsChanged runs the node is already mounted, so the call is safe.
    if (!m_interpolationApplied) {
        this->getLocalRootArkUINode().setInterpolation(ARKUI_IMAGE_INTERPOLATION_HIGH);
        m_interpolationApplied = true;
    }

```

**修复后 · 第 166–172 行**

```cpp
    // some ROMs (SIGSEGV in ImageRenderProperty).  By the time
    // onPropsChanged runs the node is already mounted, so the call is safe.
    if (!m_interpolationApplied) {
        this->getLocalRootArkUINode().setInterpolation(ARKUI_IMAGE_INTERPOLATION_NONE);
        m_interpolationApplied = true;
    }

```

### 5. RNFastImage.ets

全路径为 `D:\rn72\docs\Samples\Sample\SampleApp\oh_modules\.ohpm\@react-native-ohos+react-native-fast-image@7fvxbgwuo4cz4al7d9tjgcrtbfciqetjazueoj12upy=\oh_modules\@react-native-ohos\react-native-fast-image\src\main\ets\RNFastImage.ets`

#### 5.1 ArkTS 显示路径

为备用 ArkTS Image 显式开启 autoResize，并关闭插值。此处与 C++ 入口分别生效，SampleApp 真机验证采用 C-API。

**修复前 · 第 224–230 行**

```typescript
      // ArkUI keeps displaying the last "good" image when the passed source parameter changes
      if (this.imageSource?.source) {
        Image(this.imageSource.source)
          .interpolation(ImageInterpolation.High)
          .draggable(false)
          .alt(this.getDefaultSource())
          .width(this.descriptorWrapper?.width)
```

**修复后 · 第 224–231 行**

```typescript
      // ArkUI keeps displaying the last "good" image when the passed source parameter changes
      if (this.imageSource?.source) {
        Image(this.imageSource.source)
          .autoResize(true)
          .interpolation(ImageInterpolation.None)
          .draggable(false)
          .alt(this.getDefaultSource())
          .width(this.descriptorWrapper?.width)
```

#### 5.2 补充 ArkTS 完成日志

从已有的 currentPixelMap 读取尺寸。没有该对象时保留 unavailable。该值仅代表组件手中的 PixelMap，未查询系统内部 GPU 纹理。原有加载事件逻辑保持不变。

**修复前 · 第 238–244 行**

```typescript
          .focusable(this.descriptorWrapper?.focusable ?? false)
          .hitTestBehavior(HitTestMode.None)
          .onComplete((event) => {
            console.info(`on complete`)
            if (event) {
              if (event.loadingStatus) {
                this.onLoadEnd();
```

**修复后 · 第 239–249 行**

```typescript
          .focusable(this.descriptorWrapper?.focusable ?? false)
          .hitTestBehavior(HitTestMode.None)
          .onComplete((event) => {
            if (event) {
              const map = this.currentPixelMap
              const size = map?.getImageInfoSync().size
              console.info(`FastImageSize status=${event.loadingStatus} image=${event.width}x${event.height} component=${event.componentWidth}x${event.componentHeight} pixelMap=${size ? size.width + 'x' + size.height : 'unavailable'}`)
            }
            if (event) {
              if (event.loadingStatus) {
                this.onLoadEnd();
```

### 6. ImageNode.cpp

全路径为 `D:\rn72\docs\Samples\Sample\SampleApp\oh_modules\.ohpm\@rnoh+react-native-openharmony@0.72.146\oh_modules\@rnoh\react-native-openharmony\src\main\cpp\RNOH\arkui\ImageNode.cpp`

#### 6.1 引入 HiLog

提供原生调试日志接口。

**修复前 · 第 12–17 行**

```cpp
#include "RNOH/ImageCache/include/ImageCacheData.h"
#endif

#include <climits>
#include <native_drawing/drawing_color_filter.h>
#include <string_view>
```

**修复后 · 第 12–18 行**

```cpp
#include "RNOH/ImageCache/include/ImageCacheData.h"
#endif

#include <hilog/log.h>
#include <climits>
#include <native_drawing/drawing_color_filter.h>
#include <string_view>
```

#### 6.2 读取 RN Image 节点实际属性

仅在未定义 NDEBUG、存在委托、状态为 1 且至少一边达到 3840 px 时打印。该筛选依据回调边长，与插值决策使用的总像素条件不同。日志不会改变原有 onComplete 的参数或触发次数。

**修复前 · 第 80–85 行**

```cpp
#endif
  if (eventType == ArkUI_NodeEventType::NODE_IMAGE_ON_COMPLETE) {
    if (m_imageNodeDelegate != nullptr && eventArgs[0].i32 == 1) {
      m_imageNodeDelegate->onComplete(eventArgs[1].f32, eventArgs[2].f32);
    }
  }
```

**修复后 · 第 81–98 行**

```cpp
#endif
  if (eventType == ArkUI_NodeEventType::NODE_IMAGE_ON_COMPLETE) {
    if (m_imageNodeDelegate != nullptr && eventArgs[0].i32 == 1) {
#ifndef NDEBUG
      if (eventArgs[1].f32 >= 3840 || eventArgs[2].f32 >= 3840) {
        auto readInt = [this](ArkUI_NodeAttributeType key) {
          const auto* attr = m_nodeApi->getAttribute(m_nodeHandle, key);
          return attr && attr->value && attr->size ? attr->value[0].i32 : -1;
        };
        OH_LOG_Print(LOG_APP, LOG_INFO, 0, "RNImageSize",
            "autoResize=%{public}d interpolation=%{public}d image=%{public}.0fx%{public}.0f component=%{public}.0fx%{public}.0f",
            readInt(NODE_IMAGE_AUTO_RESIZE), readInt(NODE_IMAGE_INTERPOLATION),
            eventArgs[1].f32, eventArgs[2].f32, eventArgs[3].f32, eventArgs[4].f32);
      }
#endif
      m_imageNodeDelegate->onComplete(eventArgs[1].f32, eventArgs[2].f32);
    }
  }
```

### 7. ImageComponentInstance.cpp

全路径为 `D:\rn72\docs\Samples\Sample\SampleApp\oh_modules\.ohpm\@rnoh+react-native-openharmony@0.72.146\oh_modules\@rnoh\react-native-openharmony\src\main\cpp\RNOHCorePackage\ComponentInstances\ImageComponentInstance.cpp`

#### 7.1 按单张图片的预计像素数选择插值

原构造函数默认设置 HIGH。新增分支在首次接收属性、图源集合改变、适配模式改变或 resizeMethod 改变时重新选择插值。仅对单图、Cover、非 scale 且预计像素数达到 8,294,400 的情况设置 NONE。计算为宽 × 高 × scale²，非正 scale 按 1 处理。条件不成立时恢复 HIGH，避免节点复用时沿用旧值。此处没有改写 RN 的 autoResize 或解码器。

**修复前 · 第 167–172 行**

```cpp

  auto rawProps = ImageRawProps::getFromDynamic(props->rawProps);

#ifdef IMAGE_CACHE_ENABLED
  const bool cacheEnabled = IsImageCacheEnabled();
#endif
```

**修复后 · 第 167–189 行**

```cpp

  auto rawProps = ImageRawProps::getFromDynamic(props->rawProps);

  // Avoid high-quality filtering for large cover photos. Restore the normal
  // filter if the same node is recycled for a different source or fit.
  if (!m_props || m_props->sources != props->sources ||
      m_props->resizeMode != props->resizeMode ||
      m_rawProps.resizeMethod != rawProps.resizeMethod) {
    bool largeCover = false;
    if (props->sources.size() == 1 &&
        props->resizeMode == facebook::react::ImageResizeMode::Cover &&
        rawProps.resizeMethod != "scale") {
      const auto& source = props->sources.front();
      const auto scale = source.scale > 0 ? source.scale : 1.0f;
      largeCover = source.size.width * source.size.height * scale * scale >= 3840 * 2160;
    }
    m_imageNode.setInterpolation(largeCover ? ARKUI_IMAGE_INTERPOLATION_NONE
                                            : ARKUI_IMAGE_INTERPOLATION_HIGH);
  }

#ifdef IMAGE_CACHE_ENABLED
  const bool cacheEnabled = IsImageCacheEnabled();
#endif
```

## 三、怎样判断解码和渲染尺寸

[ArkUI Image 的 onComplete 文档](https://github.com/openharmony/docs/blob/master/zh-cn/application-dev/reference/apis-arkui/arkui-ts/ts-basic-components-image.md#oncomplete)区分数据加载成功和解码成功。OpenHarmony 公开实现中，[第一次回调](https://github.com/openharmony/arkui_ace_engine/blob/master/frameworks/core/components_ng/pattern/image/image_pattern.cpp#L279)和[第二次回调](https://github.com/openharmony/arkui_ace_engine/blob/master/frameworks/core/components_ng/pattern/image/image_pattern.cpp#L566)均使用 loadingCtx_->GetImageSize()。真机日志也显示两次 image 宽高相同。公开源码用于解释行为，设备实测以下表为准。

| C-API 字段 | 含义 | 诊断用途 |
| --- | --- | --- |
| data[0] | 0 表示加载成功，1 表示解码成功 | 按状态区分阶段 |
| data[1..2] | 图片宽高 | 不能据此推断解码后的内部 PixelMap 大小 |
| data[3..4] | 组件宽高，px | 对照布局和屏幕密度 |
| data[5..6] | 绘制偏移，px | 解码完成后有效，当前日志未打印 |
| data[7..8] | 实际绘制宽高，px | 仅解读状态 1 的值 |
| ImageSource 系统日志 | sSize 为源尺寸，dSize 为解码输出尺寸 | 同一进程按时间关联，缓存命中时可能不产生新记录 |

| 场景 | 原图 px | 组件 px | 解码 dSize px |
| --- | --- | --- | --- |
| FastImage 小窗 | 3840×2160 | 506×506 | 960×540 |
| FastImage 小窗 | 4096×4096 | 506×506 | 512×512 |
| RN 列表修改前及修改后 | 3840×2160 | 1215×810 | 1920×1080 |
| RN 列表修改后 | 4096×4096 | 1215×810 | 2048×2048 |
| FastImage 原尺寸布局 | 3840×2160 | 12960×7290 | 3840×2160 |

冷启动进入复现页首先会加载小窗，再进入 RN 列表。原尺寸布局直接将源像素数作为逻辑宽高，在此设备上放大 3.375 倍。之前出现的全尺寸解码日志对应这个布局，不能作为 RN 列表未降采样的证据。两次 RN 列表实测解码尺寸一致，变化集中在采样策略。

## 四、真机复测与限制

调试包编译、签名和安装通过。进入 FastImage → 4K 大图 GPU 负载复现 → 列表压力 RN，使用 3840×2160，开启自动滚动。12 个列表项复用同一张图。修改后两种图源的 RNImageSize 均回读 autoResize=1、interpolation=0。以下为单次约 8 秒的 RenderService 屏幕合成时间戳统计，保留所有间隔，P95 按升序第 ceil(0.95 × 样本数) 项计算。

| RN 列表指标 | 修复前 | 修复后 |
| --- | ---: | ---: |
| 采样时长 | 8.66 s | 8.20 s |
| 帧间隔样本 | 445 | 408 |
| P95 | 33.28 ms | 24.99 ms |
| 超过 30 ms | 28 次（6.29%） | 3 次（0.74%） |
| 平均间隔 | 19.46 ms | 20.10 ms |
| 最大间隔 | 815.99 ms | 832.64 ms |

- 帧间隔统计覆盖屏幕合成，无法直接归因到单个 Image。两组都有约 0.8 秒的间隔，仍需区分列表触底停留、系统调度与真实掉帧。SmartPerf 未提供有效 GPU 计数器。验收时需复用客户原始采集工具、计数器口径、设备、刷新率和滚动条件，对照多轮 GPU Cycles 与长帧。
- NONE 会使缩放边缘更容易出现锯齿或闪烁。FastImage 全局生效，RN 采用估算阈值。缺失尺寸、多个候选源或 scale 模式可能沿用 HIGH。相同 URI 只改变尺寸元数据时，当前 RN 的图源比较可能不触发重新判断。
- FastImage 的原生日志没有 NDEBUG 保护，ArkTS 也会输出日志。正式发布前应评估日志开销和画质。测试未覆盖所有网络、占位、重试和 ArkTS 分支。

## 五、应用、复测和回滚

当前工作区已包含全部修改，**无需重复应用**。补丁使用 SampleApp 相对路径，依赖目录版本或哈希不同应先比对基线。重新安装 ohpm 依赖可能覆盖已修改的源码。保留原文件换行格式，以 Git 的 cr-at-eol 设置处理 Windows 行尾。

在相同版本的干净工程中，用 PowerShell 执行以下命令。请先确保新增的 Read-FastImageSize.ps1 不存在。检查失败时停止，避免覆盖其他改动。

```powershell
Set-Location 'D:\rn72\docs\Samples\Sample\SampleApp'
$opts = @('-c','core.autocrlf=false','-c','core.longpaths=true','-c','core.whitespace=cr-at-eol')
git @opts apply --check .\GPU-4K.patch
if ($LASTEXITCODE -ne 0) { throw 'Baseline mismatch' }
git @opts apply .\GPU-4K.patch
if ($LASTEXITCODE -ne 0) { throw 'Patch failed' }
.\build-cli.cmd
```

安装并启动调试包后，切换两种图源。按进程联合查看两类组件和系统解码日志。

```powershell
$hdc = 'D:\download\devstdio\DevEco Studio\sdk\default\openharmony\toolchains\hdc.exe'
$appPid = (& $hdc shell pidof com.example.sampleApp).Trim()
if ($appPid -notmatch '^\d+$') { throw 'Start SampleApp first' }
& $hdc shell hilog -x -P $appPid | Select-String 'FastImageSize:|RNImageSize:|CreatePixelMap success'
```

需要回滚时，在同一工程根目录执行以下命令。回滚会移除补丁新增的日志脚本，再次编译和安装后手机才会使用回滚版本。

```powershell
$opts = @('-c','core.autocrlf=false','-c','core.longpaths=true','-c','core.whitespace=cr-at-eol')
git @opts apply -R --check .\GPU-4K.patch
if ($LASTEXITCODE -ne 0) { throw 'Rollback check failed' }
git @opts apply -R .\GPU-4K.patch
```

已在隔离副本完成正向应用和反向回滚。正向结果与当前 7 个文件逐字节一致，回滚后 6 个原文件与基线一致且新增脚本已移除。当前工程的反向检查也已通过。
