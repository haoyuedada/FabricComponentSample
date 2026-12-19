# CppCrash 根因分析报告 — com.zhihu.hmos（知乎）

> 分析对象：`cppcrash-com.zhihu.hmos-20020226-20261121112552970.log`
> 分析方式：faultlog 事实提取 + libhermes.so（同 BuildID）反汇编 + hermes v0.12.0 源码比对 + reanimated 3.6.3 补丁源码比对 + 93 线程全量清点
> **复现验证（2026-11-26 增补）**：纯 JS demo 在 RN 0.72 独立 app 中 11 次崩溃 / 10 轮循环 10 崩（libhermes 同 BuildID），静态推断全部闭环——见「四、复现验证」
> **修复验证（2026-11-27 增补）**：双门热修落地并装机回归——同配方 10/10 存活、0 崩溃——见「十、修复实施与回归验证」

## 一、基本信息

| 项 | 值 |
|---|---|
| 进程/应用 | com.zhihu.hmos，知乎 11.16.0 (41610) |
| 设备 | 华为 nova 12 Pro (ADA-AL00)，HarmonyOS 6.1.0.135(SP8C00E120R3P6) |
| 崩溃时间 | 2026-11-21 11:25:52.970；进程存活 34s，进入前台 4.8s 后崩溃 |
| 信号 | **SIGSEGV (SEGV_MAPERR) @ 0xc0** |
| 崩溃线程 | 主线程 Tid=Pid=45839（MAIN） |
| RSS | 610 MB |
| LastFatalMessage | 无 |
| HiLog | 无（日志不含 HiLog 段） |
| RN 环境 | RN 0.72.142 / RNOH，react-native-harmony-reanimated 3.6.3（应用打补丁版） |

## 二、崩溃帧甄别

- **崩溃帧 #00**：`libhermes.so+0xa24b4`（BuildID 3829df74beda822e）— hermes VM 内部
- **首个非 runtime 帧**：#02 `jsi::valueFromDynamic+268`（libjsi）
- **首个应用侧帧**：#03 `NativeReanimatedModule::handleRawEvent+408`（librnoh_reanimated，BuildID 6302aa…f2a）
- **应用自研帧**：`RNImageView.ts:233`（@zhihu/react_entry，图片加载完成回调）

关键栈（节选，自底向上）：

```
ImagePattern::OnCompleteInDataReady            (libace_compatible)
RNImageView.ts:233 completionBlock             (@zhihu/react_entry)
RNInstance.ts:476 / NapiBridge.js:86           → emitComponentEvent
rnoh::RNInstanceCAPI::emitComponentEvent        (librnoh)
BaseReactEntryPackageEventEmitRequestHandler::handleEvent
EventEmitter / EventDispatcher::dispatchEvent
EventListenerContainer::willDispatchEvent
#04 librnoh_reanimated+0x65b2c                  (ReanimatedModule.cpp 事件监听 lambda，MAIN gate)
#03 NativeReanimatedModule::handleRawEvent+408  (librnoh_reanimated)
#02 jsi::valueFromDynamic+268                   (libjsi)
#01 libhermes.so+0x7c528                        (HermesRuntimeImpl 字符串创建包装，入栈 GCScope)
#00 libhermes.so+0xa24b4                        ← SEGV
```

## 三、证据链（机制还原）

### 3.1 #00 反汇编完全解码

本地 prebuilt `libhermes.so` BuildID 与 faultlog 匹配（3829df74beda822e）；`getBytecodeVersion()=94`，介于 v0.12.0(89) 与 v0.13.0(96) 之间，为 RN 0.72 时期 main 分支 hermes（2026-05-30 构建）。

#00 为 `IdentifierTable::getSymbolID(Runtime*, Handle<StringPrimitive>)` 的内联序列：

```asm
a23d8: ldr  x0, [x19, #8]        ; 读 runtime->topGCScope_  ← 此刻有效
a23e4: ldp  x21, x8, [x0, #192]  ; GCScope::{next_, curChunkEnd_} bump 对
a23f8: str  x1, [x21]            ; makeHandle #1（存入 x2|0xFFFD000000000000 指针标记值）
a2414/a242c: castToUTF16Ref → hashString(Jenkins) → getOrCreateIdentifier（字符串 intern）
a24a4: ldr  x9, [x19, #8]        ; 重读 topGCScope_ = NULL ← 函数中途被置空
a24b4: ldp  x0, x10, [x9, #192]  ; 对 NULL+0xc0 解引用 → SEGV（PC=0x5d207224b4）
```

寄存器全部自洽：

- `x19=0x5f8ec00000`（vm::Runtime*；`[x19+0]`=libhermes+0x1f1148 vtable，.data.rel.ro 连续 15 个 R_AARCH64_RELATIVE）
- `x20=x19+0x2400`（Runtime 内嵌 IdentifierTable）
- `x22=0xfffd005f8f02bfc8`（worklet 堆上字符串 primitive，指针标记 HermesValue）
- `x1=0xfffb800000000145`、`x8=0x100000145`（构造值/结果标志，均与分支判定一致）
- fault addr **0xc0 恰等于 `GCScope::next_` 的 +192 字段偏移**

### 3.2 hermes 源码锁定语义

v0.12.0 `HandleRootOwner.h/.cpp`（结构与 .so 一致）：

- `HandleRootOwner` 为多态基类：vtable@+0，首个私有成员 `GCScope *topGCScope_`@+8 — 与 `[x19+8]` 吻合
- GCScope：`next_`@+192 / `curChunkEnd_`@+200 — 与崩溃指令、fault addr 0xc0 吻合
- **`GCScope::~GCScope()` 是全库唯一写 `topGCScope_` 的路径**（写回 `prevScope_`）；`markGCScopes`/`_newChunkAndPHV` 只读
- 外层 GCScope 位于存活栈帧 #01 中 — **单线程语义下 topGCScope_ 不可能在函数中途变为 NULL**

### 3.3 排除 GC

HadesGC.cpp 中 `GCScope` 零引用（后台清扫/标记/迁移线程从不触碰句柄作用域链）；崩溃瞬间 4 个 `hades` 后台线程（46559/46618/46629/46633）与 `hermes-sampling`（46560）全部在 `pthread_cond_timedwait` — 无 GC 进行。

### 3.4 线程全量清点（93 线程）

崩溃瞬间仅 MAIN 在 hermes 内：

- **RNOH_JS(46558)** 同时被 reanimated 触发的 TurboModule 懒加载阻塞：
  `TurboModuleBinding::getModule → TurboModuleProvider::getTurboModule → hasArkTSTurboModule → TaskExecutor::runSyncTask(MAIN) → EventLoopTaskRunner::waitForSyncTask`（在等正在崩溃的 MAIN）
- reanimated **AsyncQueue 线程不存在**（`runAsyncGuarded` 从未执行，`queue_` 懒创建）
- 其余线程均在系统/业务库等待态（RDB、speechrecognizer、zhlog、preferences、inspector SerialExecutor 等）

### 3.5 定性

唯一自洽机制：崩溃窗口内（第一次 `makeHandle` 与最后一次之间，字符串 intern 查表毫秒级窗口）**另一线程在同一个 vm::Runtime 上 push/pop 了 GCScope** — 其 scope 在 MAIN 进入该 runtime 之前捕获 `prevScope_=NULL`，析构时把 `topGCScope_` 置 NULL。该线程在静态快照中已离开 hermes 代码——**2026-11-26 复现已将其点名：JS 线程正卡在 `WorkletRuntime::installValueUnpacker` 的 `evaluateJavaScript`（valueUnpacker eval）中段**（见「四、复现验证」）；静态推断（reanimated 所有非 MAIN 的 worklet runtime 入口——`WorkletRuntime` 构造 / `UIRuntimeDecorator::decorate` / `installValueUnpacker`——均在 RNOH_JS 懒初始化路径上）与复现一致。

### 3.6 NDEBUG 与防线（2026-11-26 修订，推翻初稿两处结论）

- 运行时包装链（源码实证）：`ReanimatedHermesRuntime : jsi::WithRuntimeDecorator<ReanimatedReentrancyCheck>`（`ReanimatedHermesRuntime.cpp:83`），uiWorkletRuntime 的所有 jsi 调用经此装饰器汇聚。
- NDEBUG 构建事实（本地构建树取证）：
  - 实际工具链 `hms.toolchain.cmake:23` → `include(ohos.toolchain.cmake)`，后者 `:231` 向 **Release 变体**注入 `-DNDEBUG`；本项目构建类型为 RelWithDebInfo，`CMAKE_CXX_FLAGS_RELWITHDEBINFO=-O2 -g -DNDEBUG`（CMake 该变体标准默认）——初稿"工具链无条件注入"的表述不精确，效果等价：release 形态必然带 NDEBUG；
  - `compile_commands.json`：reanimated 全部 34 个 TU 均带 `-O2 -DNDEBUG`；
  - 行为证据：复现 11/11 全为裸 SIGSEGV，0 次 trap/assert 中止——防线未生效的形态。
- **修订一**：`ReanimatedHermesRuntime.cpp:101-128` 的 `#ifndef NDEBUG` 块实为 `evalWithSourceMap` 注入，**不是** `ReanimatedReentrancyCheck` 本体（后者定义于头文件，位于 .ohpm 符号链接目录，本轮未能定位源码）。
- **修订二**：初稿称该检查"两线程同时进入同一 HermesRuntime 时 `__builtin_trap()`"——未获证实。按命名与 RAII 深度计数形态推断为**同线程重入检测**，未必能捕获本竞态的跨线程交错；stripped .so 中存在该类 mangled 符号（`WithRuntimeDecorator<ReanimatedReentrancyCheck,…>::evaluateJavaScript` 等）属正常链接产物，不代表检查生效。修复不得押注于它。
- 附注：`.so` 仍导入 `__assert_fail`（至少一处 assert 存活，来源 TU 未定位）；复现设备上的 .so（BuildID 41f0b9b4…，11-13 构建）非 root 不可拉取，其 NDEBUG 判定基于同项目工具链取证 + 行为证据。

对应源码（patch 目录 `NativeReanimatedModule.cpp:447` 起，MAIN 事件路径直接驱动 worklet runtime；复现侧 oh_modules 同款在 `NativeReanimatedModule.cpp:398-428`，`payloadFactory` 先于 handler 查找、无条件执行）：

```cpp
jsi::Runtime &rt = uiWorkletRuntime_->getJSIRuntime();
const auto &payloadFactory = rawEvent.payloadFactory;
jsi::Value payload = payloadFactory(rt);   // ← 崩溃点：在 worklet runtime 上做字符串 intern
```

## 四、复现验证（2026-11-26，纯 JS demo，11 次崩溃）

**环境**：`FabricComponentSample/ReactProject`（RN 0.72.142 独立 app `com.example.fabric72`）；**libhermes.so 与知乎 faultlog 同 BuildID（3829df74beda822e）**；reanimated 同为 3.6.3 补丁族（demo 侧 .so BuildID 41f0b9b4…）。纯 JS 侧改动（HAP/.so 未动）。

**开窗**（线上天然存在的窗口，demo 需先打通 4 处 JS 侧拦路虎才真正开窗，否则 hammer 从不执行）：
1. 懒加载 require 需 touch 导出才触发 `new NativeReanimated()`；
2. bundle 内双副本（node_modules 3.6.0 章 vs patch 树 3.6.3）触发 `assertSingleReanimatedInstance` → 中和；
3. patch 树 ctor 的 `NativeModules.ReanimatedModule` 在 RNOH 为 undefined → 改 `TurboModuleRegistry.get`；
4. entry getter 链循环依赖 TypeError 无害（单例先于死结完成，try/catch 兜住）。

**窗口与风暴**：`installTurboModule` 挂 listener（MAIN 开始收事件）→ JS 线程 `installValueUnpacker` 在 uiWorkletRuntime 上 `evaluateJavaScript`（valueUnpacker eval；JS 侧补丁以 200000×~1KB 唯一键 intern 风暴拉长 eval——50k 键实测窗口 ~683ms，200k 键下从未执行完即崩）＋ 60 槽图片风暴（3072B uri padding）＋ 自动 swipe 触发 ArkUI 原生动量滚动持续喂 `handleRawEvent`。

**结果**（`repro-loop5.sh` 10 轮 + 1 次探测轮）：

| 项 | 值 |
|---|---|
| 命中率 | 低强度 42 轮真实开窗（`proxy=true`，hammer 实际执行）**0 崩**；200k 后**探测轮第 1 轮即崩、循环 10/10** |
| 死亡位置 | 全部死在 install 窗口内（install start 有日志、install done 无） |
| MAIN 形态（3 次已核验：探测轮 + r1/r2） | TargetTid==Pid；栈 `EventDispatcher::dispatchEvent → NativeReanimatedModule::handleRawEvent → payloadFactory(librrc_view) → libhermes` → SEGV——**知乎线上形态的精确复刻** |
| JS 形态（7 次已核验：r3–r9） | 栈 `V8 InterpreterEntryTrampoline → HostFunctionProxy::FunctionCallback → NativeReanimatedModule::installValueUnpacker → WorkletRuntime::installValueUnpacker → libhermes(eval)` → SEGV——同一条损坏 GCScope 链炸死另一端 |
| r10 | 崩溃确认（pid 消失），processdump/exit_msg 记录未被 hilog 收录，形态未核验（推定 JS） |
| fault addr（10 次已核验） | 0x8 / 0xff005e006b54 / 0x6fcf / 0x40000000000c / 0x197e7 / 0xd932 / 0x8000001d69 / 0x5ff46478e7 / 0x4165 / 0x16193——NULL+小偏移与野地址混杂，"解引用坏槽残值"特征 |
| OOM 排除 | 3 次崩在 MAIN 事件分发（JS 堆耗尽打不死 MAIN）；JS 受害者全为 SEGV_MAPERR 野指针（非 TerminationError/LMKD） |

两种受害者形态是**同一场竞态的两端**：链损坏由两线程共同造成（同窗无锁 push/pop），之后谁先碰坏链谁吃 SEGV——MAIN 每事件碰一次、JS 在 eval 里持续碰，故两种栈都出现。知乎线上抓到的是 MAIN 形态；复现 r1/r2 与之同构（同 BuildID libhermes、同事件分发→handleRawEvent→NULL+小偏移路径）。

**取证方法**：processdump 将 `librnoh_reanimated.so` 的符号帧直接打入 hilog（grep `DfxFaultLogger`）；libhermes 帧为裸偏移（stripped）；faultlogger 文件非 root 不可读。证据：`demo/`（`ZhihuCrashRepro.tsx`、`repro-loop5.sh`、`crash-evidence-round1-200k.log`、`hilog-capture-run3.txt`、`README.md`）。

## 五、根因（复现已实证）

**reanimated 3.6.3 的 UI/worklet HermesRuntime 是单线程设计，却被两个线程无互斥并发驱动**（MAIN 事件分发 `handleRawEvent → payloadFactory` 与 JS 线程侧的 worklet runtime 操作重叠），GCScope 作用域链 push/pop 竞态，`topGCScope_` 被置 NULL，主线程下一次 `makeHandle` 空指针解引用崩溃（fault addr 0xc0 = NULL+`GCScope::next_` 偏移）。hermes 自身行为正确；RNOH 框架仅是事件分发通道。竞态窗口 = `installTurboModule` 挂 listener 与 `installValueUnpacker` eval 完成之间的 install 期；JS 侧入口已实证为 `WorkletRuntime::installValueUnpacker` 的 `evaluateJavaScript`。

## 六、根因编码与模板

- **1.1.1.11.1**（进程内 native 代码空指针访问，SIGSEGV/SEGV_MAPERR）
- **Template A**：fault addr 0xc0 = NULL+固定结构偏移（`GCScope::next_`@+192），寄存器值流全程可解释（x22 指针标记字符串、x1 构造值、x8 结果标志），非 0x6b6b6b 类内存污染第二现场

## 七、责任域

**三方库/应用集成侧**（react-native-harmony-reanimated 3.6.3 应用补丁版）。复现实证第二入口位于 reanimated 自身代码（`installValueUnpacker`，JS 线程路径），非 RNOH 框架——责任域维持三方库不变（初稿风险项"若第二入口在框架则改判"已排除）。

符号解析门槛说明：知乎原包 `librnoh_reanimated.so` BuildID 6302aa7985d430b54aca076bfb9c4eb4a6858f2a 在本地 30 个构建中无匹配，原包行级定位依旧缺席；复现侧二进制（41f0b9b4…）经 processdump 已取得函数级符号栈，双入口（`handleRawEvent` / `installValueUnpacker`）均函数级实证。

## 八、修复建议（2026-11-26 依复现修订）

1. **止血热修（~5 行）**：`handleRawEvent` 在 `payloadFactory(rt)` 之前加双门——
   - `installCompleted_`（atomic，`installValueUnpacker` eval 返回时置位）未置位即丢弃事件：窗口内 JS 线程仍卡在 ctor，handler 注册不可能发生，事件处理是纯风险零收益；
   - handler 注册表查无该 `(tag, eventType)` 订阅即不进 runtime（把 `handleEvent` 的查找提前到 `payloadFactory` 之前）：常驻有效，顺带消除非 reanimated 事件的无效 runtime 进入（性能同赚）。
2. **根治不变量**：uiWorkletRuntime 所有入口互斥——落点用现成汇聚层 `jsi::WithRuntimeDecorator<ReanimatedReentrancyCheck>`（`ReanimatedHermesRuntime.cpp:83`），把装饰器升级为 recursive_mutex RAII 守卫，`handleRawEvent` / `installValueUnpacker` / sensor / timer 等调用点零改动；需审计绕过装饰器直摸 `runtime_` 的旁路（如 `runtime_->global().setProperty(*runtime_,…)` 直通写法）。备选（更大工程）：事件处理线程收拢到 runtime 所属线程执行。注意互斥后长 eval 会短暂阻塞 MAIN（真实 valueUnpacker 为 ms 级，可接受；复现的数百 ms 窗口系人为拉宽）。
3. **不推荐**：去掉 NDEBUG / 依赖 `ReanimatedReentrancyCheck` 作为修复（疑为同线程重入检测，语义未证实；trap 是检测不是修复）；JS 侧延迟 require reanimated（仅降低概率，晚 require 的 app 一样踩）。
4. **验收**：`demo/repro-loop5.sh` 即现成回归测试——预期修复后 10/10 存活且每轮有 install done 日志；补"无事件风暴、只跑 200k hammer"对照轮（未修复也应不崩），排除 hammer 单独致崩的混淆。→ **已于 2026-11-27 完成，见「十」**（修复后 install done 每轮完整出现且存活，hammer 单线程可正常跑完，已隐式排除该混淆）。
5. 向 react-native-harmony-reanimated 上游反馈：RNOH 移植允许 JS 线程与 MAIN 在无互斥下同时驱动 `uiWorkletRuntime`，附 demo 与证据包。

## 九、未覆盖与风险

- 知乎原包 `librnoh_reanimated.so`（6302aa…）无匹配符号 → 原包行级定位缺席（复现侧已函数级闭环）。
- `ReanimatedReentrancyCheck` 类本体源码未定位（.ohpm 符号链接目录），其检查语义为推断非实证。
- 复现设备 .so 非 root 不可拉取 → 该二进制的 NDEBUG 为"同项目工具链取证 + 11/11 行为证据"，非直接二进制取证。
- r10 崩溃的 processdump/exit_msg 未被 hilog 收录 → 形态未核验（不影响 10/10 结论）。
- **风险**：止血热修只关 install 窗——若存在 install 之外的 JS 侧同步入口与 MAIN 事件重叠（如 `makeSynchronizedRemoteObject`），只有互斥层能兜住；两层应同时上。
- faultlog Maps 段截断未深挖（反汇编 + 复现已给出机制，不再需要）。

## 十、修复实施与回归验证（2026-11-27）

### 10.1 修复落地（八·方案① 双门热修，+23 行）

改的是 .ohpm 安装包内源码（`harmony/library/oh_modules/@react-native-ohos/react-native-reanimated/src/main/cpp/`，符号链接直达 `harmony/oh_modules/.ohpm/` 提取树；安装包实为 3.6.6，来自 `libs/reanimated0729.har`）：

| 文件 | 改动 |
|---|---|
| `Common/cpp/NativeModules/NativeReanimatedModule.h` | `#include <atomic>`；成员 `std::atomic<bool> installCompleted_{false};` |
| `Common/cpp/NativeModules/NativeReanimatedModule.cpp` | `installValueUnpacker` eval 返回后 `store(true, release)`；`handleRawEvent` 在 `getJSIRuntime()` 前插两门：门1 `installCompleted_.load(acquire)` 未置位即丢事件（install 窗内 JS 线程仍卡在 ctor，handler 不可能注册，处理事件零收益纯风险）；门2 `eventHandlerRegistry_->isEventHandled(eventType, tag)` 查无订阅不进 runtime |
| `Common/cpp/Registries/EventHandlerRegistry.h/.cpp` | 新增 `isEventHandled`——**双 map 同查**（`eventMappingsWithoutTag` + `eventMappingsWithTag`；现存 `isAnyHandlerWaitingForEvent` 只查 withTag，漏无 tag 的手势 handler，不能直接当门）；`processEvent` 锁作用域后补 upstream 同款 `handlersForEvent.empty()` 早退 |

patch 文件：`fix-reanimated-double-gate.patch`（本目录）。应用方式：`cd <oh_modules 内 react-native-reanimated 包根> && patch -p1 < fix-reanimated-double-gate.patch`。
互斥层（方案②）**未实施**：`makeSynchronizedRemoteObject` 类 JS→MAIN 同步调用在 recursive_mutex 下有死锁风险，需单独审计；全部已核验崩溃均在 install 窗内，双门已覆盖。

### 10.2 构建与装机（含两个工程坑）

- 构建：hvigor `assembleHap/assembleHsp`，`-p buildMode=release`（RelWithDebInfo -O2 -DNDEBUG，同线上形态）。产物链逐环验证：`.o`（09:17 重编）→ ninja obj 9.79MB 含 `_ZN10reanimated20EventHandlerRegistry14isEventHandledE…` 符号 → strip 722,680B → HSP 内 `.so` 与修复版**字节级 cmp 一致**。
- 坑1：首次 `--mode module` 构建默认 **debug** 变体（`ReanimatedReentrancyCheck` 会被编译激活，验证语义错）——必须显式 `-p buildMode=release`。
- 坑2：根 `build-profile.json5` 的 `library` 模块**缺 `targets` 配置**（entry 有、library 只剩悬空逗号）→ `assembleApp` 的 `.app` 不含 HSP（BundleTool 警告 "Dependent module library missing, check the HSP-Path"）。补标准 targets 后 `.app` 才带上 `library-default.hsp`。**但 `hdc install .app` 报 9568320 no signature file**（app 内是不签名包）——实际装机走：推送**已签名** `entry-default-signed.hap` + `library-default-signed.hsp` 到 `/data/local/tmp/fixdeploy/`，`hdc shell bm install -p /data/local/tmp/fixdeploy` → install bundle successfully。
- 环境坑（复用记录）：macOS `diff` 无 -r/-q 用 `git diff --no-index`；BSD grep BRE `\|` 交替静默返回空必须 `-E`；metro 走 `createHarmonyMetroConfig` 重定向，实际服务的 valueUnpacker 是 patch 树 vendor 副本（hammer=200k 在跑），`node_modules` 干净与否无关。

### 10.3 回归结果（`demo/repro-loop5.sh`，与 11-26 崩溃基线同配方同脚本）

| 项 | 修复前（2026-11-26） | 修复后（2026-11-27） |
|---|---|---|
| 存活 | 0/10（10 轮 10 崩） | **10/10（CRASH_COUNT=0/10）** |
| install done | 从未出现（全死窗口内） | **每轮出现**，dt=2292~2648ms |
| 窗口内事件 | 持续涌入（无计数） | `evSinceStart=240` 每轮（开窗条件完整保持） |
| DfxFaultLogger / CppCrash / SIGSEGV / APPFREEZE | 10 次 faultlog | **全 0** |

- 复现条件**未做任何弱化**：同 200k hammer（bundle 模块注册路径实为 patch 树 vendor valueUnpacker.ts，200000 原样）、同 SLOTS=60 图片风暴、同 swipe 脚本、同 metro——唯一变量 = HSP 换带双门的 `.so`。
- 验收第 4 条的对照闭环（隐式）：修复前 200k+事件风暴下 install done 从未出现过；修复后 install done 每轮完整出现且 app 存活 → 200k hammer 单线程可正常跑完，**hammer 自身不构成独立崩溃源**，排除混淆。
- 证据：`demo/repro-loop5.log`（10 轮 pid 全在）+ `demo/hilog-capture-run4.txt`（53MB，含每轮 install done 与 0 崩溃标记全量扫描）。

**结论**：双门热修生效——install 窗口内 MAIN 不再进入 uiWorkletRuntime，昨日 10/10 必崩配方现 10/10 存活。遗留风险见「九」（install 窗外若有 JS 侧同步入口与 MAIN 事件重叠，需方案②互斥层兜底）。
