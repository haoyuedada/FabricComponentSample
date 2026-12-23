# RNOH 与上游包差异分析

> 比较时间：2026-11-03。本文描述本机两个目录当时的文件差异，不等同于完整的上游演进历史，也不证明所有差异均为滴滴原创。

## 比较范围

- 当前版本：本仓库 `rnoh/`，Git HEAD `9953d6ca8`，包名 `@didi-wyc/react-native-openharmony`，版本 `0.7748.1-24`。
- 对照版本：`/Users/didi/project/github/harmony/ohos_react_native/docs/Samples/Sample/SampleApp/entry/oh_modules/@rnoh/react-native-openharmony`，包名 `@rnoh/react-native-openharmony`，版本 `0.77.50`。
- 方向：对照版本 → 当前版本。对比的是工作区文件，而不是基于共同祖先的 Git 历史；两个版本并不相同，差异也包含版本演进、格式及构建配置变化。
- 排除 `.DS_Store`、符号链接、`oh_modules`、`.gradle`、`.cxx`、`build` 和编辑器等本地目录。依赖内的源码和预编译 Hermes 库仍在比较范围内。

此前只统计 `src/main` 时，两个目录共有 71,018 个文件，其中 71 个内容不同；当前目录独有 22 个，对照目录独有 2 个。排除 `cpp/third-party` 后，分别为 47 个共有文件不同、当前独有 7 个、对照独有 1 个。数字是文件级差异，不等于功能改动数量。

## 主要差异

### 1. DRN 全链路追踪

当前版本在 ArkTS、NAPI、RNOH、React Native 和 Hermes 之间建立 trace 路由，覆盖引擎创建、Bundle 加载、Fabric 初始化、Surface、commit 和 mount 等阶段；通过显式 trace ID、load ID、surface ID 等关联事件。

- ArkTS 新增 `rnoh/src/main/ets/drn/trace/` 下的路由注册、Bundle 加载包装和 Hermes 桥接文件。
- `RNInstanceRegistry.ets`、`RNInstance.ts`、`RNSurface.ets`、`SurfaceHandle.ts` 等增加生命周期或渲染 marker。
- 内置 RN 的 `react/debug/DRNMarker.*`、`DRNTraceRoute.*`、`DRNBundleExec.*` 负责记录和关联事件；`ShadowTree`、`TelemetryController`、`SurfaceRegistryBinding` 等渲染路径增加埋点。
- Hermes 新增 `HermesHook.*`，在字节码加载、执行及 `require` 等路径记录结果；增加 RN/Hermes 适配层、构建脚本，并替换三个架构的预编译 `libhermes.so`。

入口：[RNInstanceRegistry.ets](../../rnoh/src/main/ets/RNOH/RNInstanceRegistry.ets)、[HermesHook.h](../../rnoh/src/main/cpp/third-party/hermes/include/hermes/VM/HermesHook.h)、[DRNTraceRoute.cpp](../../rnoh/src/main/cpp/third-party/rn/ReactCommon/react/debug/DRNTraceRoute.cpp)。

### 2. Bundle 加载回调与错误感知

`runJSBundle` 增加 `drnLoadId`、`bundleLoadResultAware` 和 `onExecutionResult`。变化贯穿 ArkTS、NAPI、RNOH C++ 和内置 RN 的 `ReactInstance`：

- 默认单回调模式等待 Bundle 真正执行完成，并可报告 Prepare/Execute 等失败阶段。
- `bundleLoadResultAware=false` 且无独立执行结果回调时，恢复在任务入 JS 队列后完成的旧语义，不通过该 Promise 感知后续执行失败。
- 传入 `onExecutionResult` 时，返回的 Promise 在入队阶段完成，独立回调接收实际执行结果。入队完成不保证 JS 已执行，也不保证 Surface 的 UIContext 已绑定。

相关提交：`c8504a683`、`150ec2e71`、`b6d9c25b7`。入口：[RNInstance.ts](../../rnoh/src/main/ets/RNOH/RNInstance.ts)、[RNInstanceInternal.cpp](../../rnoh/src/main/cpp/RNOH/RNInstanceInternal.cpp)、[ReactInstance.cpp](../../rnoh/src/main/cpp/third-party/rn/ReactCommon/react/runtime/ReactInstance.cpp)。

### 3. 组件行为

- **事件穿透**：`ViewComponentInstance` 接收 `DRNThroughResponseRegionWrapper_MESSAGE`，根据指定组件和矩形区域调整触摸命中。见 [ViewComponentInstance.cpp](../../rnoh/src/main/cpp/RNOHCorePackage/ComponentInstances/ViewComponentInstance.cpp)。
- **Box Shadow**：查找第一个非 inset 的 `boxShadow` 并转换为 ArkUI 阴影；这不代表完整支持多层和 inset 阴影。见 [CppComponentInstance.h](../../rnoh/src/main/cpp/RNOH/CppComponentInstance.h)。
- **组件 ID**：优先 `testId`，其次 `nativeId`，均无值时使用 `RNInstanceId_tag`，而对照版本使用包含组件名、tag 和对象地址的默认值。可能影响依赖默认 ID 的自动化或节点查找。
- **输入法**：增加 API 15 的预编辑文本事件、预编辑文本合成，以及组合输入期间的文本回写控制；单行输入实现存在下文所述的不可达分支，不能据此认定该能力已正常工作。
- **自适应尺寸**：Surface 测量值为 0 时保留 0，避免首帧使用父容器尺寸再缩小造成闪烁。见 [RNSurface.ets](../../rnoh/src/main/ets/RNSurface.ets)。

### 4. 稳定性、生命周期和异常

- `enableBackgroundGC` 控制应用进入后台时是否发送内存压力信号；默认关闭。内存等级处理新增越界保护。[RNInstanceInternal.cpp](../../rnoh/src/main/cpp/RNOH/RNInstanceInternal.cpp)
- EventLoopTaskRunner 增加存活标志和执行中计数；内置 RN 的 EventEmitter 在访问事件目标时增加同步。提交记录分别关联 uv 崩溃和 use-after-free/data race 修复。[EventLoopTaskRunner.cpp](../../rnoh/src/main/cpp/RNOH/TaskExecutor/EventLoopTaskRunner.cpp)、[EventEmitter.cpp](../../rnoh/src/main/cpp/third-party/rn/ReactCommon/react/renderer/core/EventEmitter.cpp)
- ExceptionsManager 增加 fatal/soft 异常事件，并携带 `rootViewTag`、`bundleUrl`、`extraData`，供宿主处理。[ExceptionsManagerTurboModule.ts](../../rnoh/src/main/ets/RNOHCorePackage/turboModules/ExceptionsManagerTurboModule.ts)
- 关闭摇一摇打开开发菜单；部分针对已销毁 Surface 的操作由抛异常改为记录日志并继续执行。后者不意味着后续 native 调用安全。[DevMenu.ts](../../rnoh/src/main/ets/RNOH/DevMenu.ts)、[SurfaceHandle.ts](../../rnoh/src/main/ets/RNOH/SurfaceHandle.ts)

### 5. 包和构建

包名、版本和发布配置不同；当前包额外导出 `HttpClient`、`DefaultHttpClient`。Hermes 的源码、CMake、构建脚本和三个架构的预编译库均有变化。升级或移植不能只替换 ArkTS 文件，需要同时检查 native 接口和二进制兼容性。

## 优先核查项

1. **单行 TextInput 的预编辑事件分支不可达**：[TextInputNode.cpp](../../rnoh/src/main/cpp/RNOH/arkui/TextInputNode.cpp) 的 `ON_CHANGE_WITH_PREVIEW_TEXT` 判断嵌套在 `ON_WILL_DELETE` 条件中，同一个事件类型不能同时满足两者。多行 TextArea 的对应判断位于外层。这是静态控制流结论；实际设备和输入法影响尚未测试。
2. **Surface 初始化异常被吞掉**：[RNSurface.ets](../../rnoh/src/main/ets/RNSurface.ets) 的初始化 `catch` 发送失败 marker，但没有重新抛出或记录原异常，可能增加排查难度。
3. **上游行为差异**：当前版本没有对照版本的 `minimumFontScale` 属性转换和非 HTTP 图片 URI 的提前返回；CAPI/ArkTS 混合节点 Insert 判断也不同。需要结合版本历史和具体业务场景判断，不应直接认定为故障。
4. **接口和时序兼容**：Bundle 的默认完成时点、异常事件签名、Surface 销毁后的行为、默认组件 ID 均发生变化，升级时应检查宿主调用方。

## 差异包

归档文件位于 `/Users/didi/project/work/didi/harmony/rnoh-harmony-diff-20261103.tar.gz`：

- `changes.patch`：文本统一 diff，方向为对照版本 → 当前版本。
- `files/`：新增或修改后的完整文件，含二进制；路径相对于包根目录。
- `file-list.txt`：按新增、修改、删除列出的文件清单。
- `manifest.json`：两侧路径、文件状态和 SHA-256。

二进制文件不在文本补丁中，需按清单单独处理；删除也应先根据清单审查。应用文本补丁前，在对照目录执行 `git apply --check /path/to/changes.patch`。补丁检查不代表编译通过或业务兼容。

## 验证边界

本文依据两目录文件内容及当前仓库提交记录整理；本次没有编译、运行自动化测试或在设备上验证。需在目标 SDK、设备和宿主业务中分别验证输入法、事件穿透、Bundle 成功与失败时序、追踪关联及 Hermes 构建。
