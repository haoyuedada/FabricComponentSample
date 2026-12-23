# CppCrash 问题综合分析报告

> **输入说明**：本报告的输入 `crash2.log` 不是标准 CppCrash FaultLog——它是**已符号化的单线程调用栈摘录**（23 行），不含 `Reason:`、寄存器、fault addr、BuildID、Maps 及其他线程栈，技能提取脚本因此无法识别该文件。以下分析基于该符号化调用栈 + reanimated 源码（行号与崩溃构建逐行吻合）展开。凡日志缺失的字段均如实标注"未提供"。

## 故障基本信息

- **故障时间**：未提供（日志摘录无时间戳）
- **故障进程**：com.sdu.didi.hmos.psnger（滴滴出行乘客端，从栈内源码路径推断）；故障线程 Tid:9902 = **RNOH_JS**（RN JS 线程）
- **故障类型**：CPP_CRASH (NativeCrash)
- **信号类型**：未提供（日志无 `Reason:` 字段；按崩溃形态及同族崩溃 crash1 推测为 SIGSEGV）
- **崩溃地址**：未提供
- **崩溃函数**：`reanimated::PropsRegistry::markNodeAsRemovable(...) at PropsRegistry.cpp:36`（栈内展开至 libc++ `__hash_table:89` / `unordered_map:1813`）
- **崩溃模块**：react-native-reanimated C++ 代码（faultlog 路径 `oh_modules/@didi-wyc/react-native-reanimated`，对应本仓 `@react-native-ohos/react-native-reanimated`）
- **故障原因描述**：未提供（无 Reason 字段）
- **LastFatalMessage**：无

## 根因分析

- **诊断结果**：`PropsRegistry::removableShadowNodes_`（`std::unordered_map`）被 **JS 线程无锁写入**（`markNodeAsRemovable` / `unmarkNodeAsRemovable`）与 **mount 线程持锁遍历+删除**（`handleNodeRemovals`）并发访问——数据竞争导致哈希表内部结构（桶数组指针/节点链）损坏，JS 线程随后在 `operator[]` 访问桶时崩溃。
- **故障类别**：数据竞争（并发修改 `std::unordered_map`，未定义行为 → 容器损坏）
- **可信度**：HIGH（崩溃点语义 + 源码无锁写路径 + 持锁并发写路径 + 上游同签名崩溃与官方修复 + crash1 同族崩溃共五条独立证据交叉验证，见证据链）

## 三级根因定位（依据 CPP_CRASH 故障模式库）

> 模板判定：本故障**未命中** `memory_corruption_second_scene.md`（`#00` 位于应用侧 reanimated 库的 `unordered_map` 操作，栈中无 `edata_heap_remove`/jemalloc 等系统分配器帧，也无 fault_addr 可判 `0x006b`/`0x6b6b` 前缀），使用**模板 A**。

> 根因编码规则：`1.1.1.<信号编号>.<si_code编号>`。本日志缺失信号字段，编码无法填写；同族崩溃 crash1 已确认为 SIGSEGV (11) / SEGV_MAPERR (1)。

| 层级 | 根因 | 匹配依据 |
|------|------|----------|
| 一级根因 | CPP_CRASH | 用户提供的 Native 崩溃调用栈（`#00`–`#19` 帧） |
| 二级根因 | 未知（推测 SIGSEGV，1.1.1.11.0） | 日志缺失 `Reason:`/`signo=` 字段；同族 crash1 确认为 SIGSEGV |
| 三级根因 | 未知（推测 SEGV_MAPERR，1.1.1.11.1） | 日志缺失 `code=` 字段；同族 crash1 确认为 SEGV_MAPERR@0x0 |

## 证据链

### 1. 信号与子码语义分析

- 原始日志：仅 `Tid:9902, Name:RNOH_JS`，无 Reason/signal 行。
- 解读：信号信息缺失。但崩溃点位于 `hash<int>`（恒等函数，本身不可能访存失败）之后的桶访问路径，符合访问已损坏/已释放的桶结构导致的 SIGSEGV 形态；同族崩溃 crash1（同一数据竞争的 mount 线程侧）已确认 `SIGSEGV(SEGV_MAPERR)@0x0`。

### 2. 寄存器与故障地址分析

- 原始日志：未提供（无寄存器、无 fault addr）。
- 解读：无法执行。此为本次分析的信息缺口，但不影响调用链定界（见下）。

### 3. 调用栈关键帧（原始日志摘录）

```
#00 __hash / __emplace_unique_key_args<int,...> / operator[]
      → reanimated::PropsRegistry::markNodeAsRemovable(...) (PropsRegistry.cpp:36)
#01 reanimated::ReanimatedModuleProxy::markNodeAsRemovable(...) (patches/.../ReanimatedModuleProxy.cpp:681)
#02 reanimated::__hostFunction_ReanimatedModuleProxySpec_markNodeAsRemovable(...) (ReanimatedModuleProxySpec.cpp:171)
#03–#10 hermes NativeFunction / Runtime::drainJobs / drainMicrotasks
#11–#13 facebook::react::RuntimeScheduler_Modern::performMicrotaskCheckpoint / runEventLoopTick / runEventLoop (libreactnative.so)
#15 rnoh::EventLoopTaskRunner::executeTask (librnoh_core.so)
#16–#18 /system/lib64/platformsdk/libuv.so uv__async_io / uv__io_poll / uv_run
```

- **崩溃帧**：`#00` reanimated 应用侧库（`removableShadowNodes_[tag] = shadowNode` 的 unordered_map 插入）
- **首个非运行时调用方**：`#01` reanimated `ReanimatedModuleProxy::markNodeAsRemovable`
- **首个应用侧帧**：`#01`（reanimated 属三方应用侧产物）
- **调用链语义**：JS 线程事件循环 tick → 微任务检查点（`drainMicrotasks`）→ React 提交阶段在微任务中运行 → 动画组件卸载触发 `componentWillUnmount`（JS 侧 `createAnimatedComponent.js:158` 调 `markNodeAsRemovable(wrapper)`）→ Hermes host function → **无锁写** `removableShadowNodes_` → 命中损坏的哈希桶。
- `#16-#18` 系统库（libuv）仅为线程调度路径证据，非责任方。

### 4. 源码行号（已符号化，与本地源码逐行吻合）

- `PropsRegistry.cpp:36` = `removableShadowNodes_[shadowNode->getTag()] = shadowNode;` ✅（本仓 `src/main/cpp/Common/cpp/reanimated/Fabric/PropsRegistry.cpp:36`）
- `ReanimatedModuleProxy.cpp:681` = `propsRegistry_->markNodeAsRemovable(shadowNode);` ✅（本仓 `src/main/cpp/patches/NativeModules/ReanimatedModuleProxy.cpp:681`；CMakeLists 确认编译的是 patches 版本）
- `ReanimatedModuleProxySpec.cpp:171` = `->markNodeAsRemovable(rt, std::move(args[0]));` ✅
- BuildID：未提供，无法核对；但帧符号与行号完全吻合，判定源码版本一致。

### 5. 并发写路径（竞态对方，源码证据）

- **JS 线程（无锁）**：`ReanimatedModuleProxy::markNodeAsRemovable` / `unmarkNodeAsRemovable`（`patches/.../ReanimatedModuleProxy.cpp:677-688`）直接调用 `propsRegistry_->markNodeAsRemovable` / `unmarkNodeAsRemovable`，**不持有 `mutex_`**。
- **mount 线程（持锁）**：`ReanimatedMountHook::shadowTreeDidMount`（`ReanimatedMountHook.cpp:37-38`）在 `createLock()` 下调用 `handleNodeRemovals`，对**同一个** `removableShadowNodes_` 边遍历边 `erase`，并 `map_.erase(tag)`。
- 关键点：`PropsRegistry.h:65` 的注释只声明 `mutex_` 保护 `map_`；而互斥锁只被 mount/commit 线程一侧持有，JS 线程写者从不加锁 → **互斥完全不成立**。
- 对比：`map_` 的所有写路径（`performOperations`、`handleNodeRemovals`、`clear`）均持锁，唯独 `removableShadowNodes_` 的 JS 线程写路径裸奔——与崩溃点精确吻合。

### 6. 上游同源崩溃佐证（独立证据）

- 上游 reanimated issue **#8001**（2025-08）："Crash on Android in `reanimated::PropsRegistry::handleNodeRemovals`"——同一 map 另一侧的竞态崩溃，同签名家族。
- 上游修复 commit **`dba66ed`**（PR #8014，"Attempt to fix markNodeAsRemovable crashes"）原文：*"I added locks to make sure that `removableShadowNodes_` is not modified during iteration"*——即给 `markNodeAsRemovable`/`unmarkNodeAsRemovable` 加 `createLock()`，并把 `handleNodeRemovals` 改写为拷贝-交换。该修复晚于本 port 基线（3.18.2-rc.2.11 / JS 侧 3.18.0），port 未合入。

### 7. 同族崩溃交叉验证（crash1）

- 同目录 `../crash1/cppcrash-analysis-report.md`：主线程在 `PropsRegistry::handleNodeRemovals` 的 `erase` 中崩溃，`SIGSEGV(SEGV_MAPERR)@0x0`，定位为同一数据竞争的 mount 线程侧。
- crash1（mount 侧 erase）+ crash2（JS 侧 operator[]）= **同一竞争的两个崩溃面**，两个独立日志分别命中竞争双方，根因判定可信度升为 HIGH。

## 根本原因

- **直接原因**：JS 线程在 `PropsRegistry::markNodeAsRemovable`（PropsRegistry.cpp:36）对 `removableShadowNodes_` 执行 `unordered_map::operator[]` 插入时未持锁，与 mount 线程 `handleNodeRemovals` 的持锁遍历/删除交错，哈希表内部结构（桶链/节点指针）被并发破坏，本次 `operator[]` 访问损坏桶时崩溃。
- **深层原因**：`PropsRegistry` 的互斥锁契约不完整——注释仅声称保护 `map_`，`removableShadowNodes_` 的两个 JS 线程写入口（mark/unmark）无锁；上游 reanimated 已确认为缺陷并修复（#8001 / dba66ed），本 port 基线早于该修复未合入。次要同族竞态：teardown 补丁中 `propsRegistry_->clear()`（patches/.../ReanimatedModuleProxy.cpp:269-271，持锁）与 JS 线程无锁 mark 并发（重载/销毁实例时）。
- **触发路径**：动画组件卸载（列表回收/页面退出/条件渲染）→ `componentWillUnmount` → JS `markNodeAsRemovable(wrapper)` → JS 线程无锁写 `removableShadowNodes_` ↔ 同时 mount 线程 `shadowTreeDidMount` 持锁 `handleNodeRemovals` 遍历/删除同一 map → 容器结构损坏 → JS 线程下一次 `operator[]` 崩溃（crash2）或 mount 线程 `erase` 崩溃（crash1）。

## 根因模块

- **责任领域**：应用侧（三方库 reanimated 鸿蒙化 fork，非系统侧）
- **责任模块**：`@didi-wyc/react-native-reanimated`（同源：`@react-native-ohos/react-native-reanimated`）
  - 无锁写入口：`patches/NativeModules/ReanimatedModuleProxy.cpp:677-688`
  - 崩溃现场：`Common/cpp/reanimated/Fabric/PropsRegistry.cpp:36`
- **定界依据**：
  1. 根因是三方库自身加锁契约缺失（数据竞争），非系统 API 缺陷、非应用业务调用错误；
  2. 崩溃帧与无锁写路径全部位于应用侧 reanimated 产物（构建路径 `/data/.../oh_modules/@didi-wyc/react-native-reanimated`）；`#16-#18` 系统库（libuv）仅为线程调度路径证据；
  3. 非死锁。

## 修复建议（源码可达，行号已定位；按上游 `dba66ed` 移植）

**修改 1** — `patches/NativeModules/ReanimatedModuleProxy.cpp:677-688`（补齐 `removableShadowNodes_` 的互斥：JS 线程写入口持锁，与 mount 线程 `handleNodeRemovals` 的锁配对。这是根因修复，必须落）

```diff
 void ReanimatedModuleProxy::markNodeAsRemovable(
     jsi::Runtime &rt,
     const jsi::Value &shadowNodeWrapper) {
+  auto lock = propsRegistry_->createLock();
   auto shadowNode = shadowNodeFromValue(rt, shadowNodeWrapper);
   propsRegistry_->markNodeAsRemovable(shadowNode);
 }
 
 void ReanimatedModuleProxy::unmarkNodeAsRemovable(
     jsi::Runtime &rt,
     const jsi::Value &viewTag) {
+  auto lock = propsRegistry_->createLock();
   propsRegistry_->unmarkNodeAsRemovable(viewTag.asNumber());
 }
```

> 无死锁风险：这两个函数仅被 JS host function 调用，`mutex_` 的其余持有者（performOperations / mount hook / commit hook / teardown）均在其他线程且不回调二者。注意本仓 CMakeLists 只编译 patches 版 `ReanimatedModuleProxy.cpp`，Common 目录同名文件不参与编译。

**修改 2** — `Common/cpp/reanimated/Fabric/PropsRegistry.cpp:43-60`（`handleNodeRemovals` 改为拷贝-交换，消除遍历中就地 erase 的迭代器失效面，并与上游保持一致便于后续同步；与修改 1 配合为完整上游修复）

```diff
 void PropsRegistry::handleNodeRemovals(const RootShadowNode &rootShadowNode) {
-  for (auto it = removableShadowNodes_.begin();
-       it != removableShadowNodes_.end();) {
-    const auto &shadowNode = it->second;
-    const auto &family = shadowNode->getFamily();
-    const auto &ancestors = family.getAncestors(rootShadowNode);
+  RemovableShadowNodes remainingShadowNodes;
 
-    // Skip if the node hasn't been removed
-    if (!ancestors.empty()) {
-      ++it;
+  for (const auto &[tag, shadowNode] : removableShadowNodes_) {
+    if (!shadowNode) {
       continue;
     }
 
-    const auto tag = shadowNode->getTag();
-    map_.erase(tag);
-    it = removableShadowNodes_.erase(it);
+    if (shadowNode->getFamily().getAncestors(rootShadowNode).empty()) {
+      map_.erase(tag);
+    } else {
+      remainingShadowNodes.emplace(tag, shadowNode);
+    }
   }
+
+  removableShadowNodes_ = std::move(remainingShadowNodes);
 }
```

对应 `Common/cpp/reanimated/Fabric/PropsRegistry.h:61-63` 的类型别名同步（与修改 2 配套）：

```diff
  private:
+  using RemovableShadowNodes =
+      std::unordered_map<Tag, std::shared_ptr<const ShadowNode>>;
+
   std::unordered_map<
       Tag,
       std::pair<std::shared_ptr<const ShadowNode>, folly::dynamic>>
       map_;
-  std::unordered_map<Tag, std::shared_ptr<const ShadowNode>>
-      removableShadowNodes_;
+  RemovableShadowNodes removableShadowNodes_;
```

3. 修复应打入实际交付的 `@didi-wyc/react-native-reanimated` fork（崩溃构建 `20261126-105058` 即来自该 fork；本仓源码行号与之一致，可直接套用）。本仓 `ReactProject77` 的 oh_modules 副本如需同步，可直接套用上述 diff。
4. 回归建议：高频卸载动画组件的场景（页面往返、FlatList 快速滚动回收）压测，并在可控构建开 TSAN 验证 `PropsRegistry` 无剩余竞争报告。

## 复现验证（ReactProject77 真机，2026-12-07）

复现环境：`ReactProject77`（RNOH 0.77 + `@react-native-ohos/react-native-reanimated` 同源 oh_modules 构建），真机 `025EYG238F174576`，bundle `com.example.fabric77`，metro 热加载。

### 复现方法

1. **诊断构建**（仅复现用，勿交付）：`PropsRegistry.cpp` 加入 `[RACE-REPRO]` 插桩——两侧计数、实时重叠检测（JS 无锁插入落入主线程持锁遍历窗口即打日志）、遍历窗口放宽（2–8ms/entry 可调，纯时序放大，容器损坏本身为真实竞争所致）。
2. **压测页** `ReactProject77/crash-test/RemovableRaceRepro.tsx`：
   - 自然 React churn（key 轮换，每 tick 卸载 24 个 `Animated.View`）驱动 mount pass，作为主线程 `handleNodeRemovals` 遍历窗口来源；
   - JS 线程经 `global.__reanimatedModuleProxy`（与生产 `componentWillUnmount` → `markNodeAsRemovable` 落到同一 C++ JSI 入口）对 60 个存活视图高频 `markNodeAsRemovable`（无锁 `operator[]` 插入，越过桶阈值触发 rehash）+ `unmarkNodeAsRemovable`（无锁 erase，释放 map 节点）。

### 复现结果

- 竞争被实测点亮：hilog 记录 **65+ 次 `[RACE-REPRO] OVERLAP: unlocked JS insert while main thread iterates removableShadowNodes_`**（map size 39→47 增长发生在遍历进行中）。
- **CppCrash 稳定复现**（16 轮压测 10 崩，进入 RN 页面后 4–15 秒内）：故障线程均为主线程（`Name:xample.fabric77`），`SIGSEGV(SEGV_MAPERR)@0x006b…`（迭代器被并发写损坏后的野指针，与 crash1 的 `@0x0` 同类），崩溃栈与滴滴线上 **crash1 完全一致**：

```text
#00 librnoh_reanimated.so（unordered_map 迭代）
#01 reanimated::PropsRegistry::handleNodeRemovals(RootShadowNode const&)+612
#02 reanimated::ReanimatedMountHook::shadowTreeDidMount(...)
#03 facebook::react::UIManager::reportMount(int) const
#04 facebook::react::Scheduler::reportMount(int) const
#05 rnoh::SchedulerDelegate::reportMount(...)
…主线程 EventLoopTaskRunner/NapiTaskRunner
```

- 复现日志（存于本目录）：`cppcrash-repro-race.log`、`cppcrash-repro-race-run2/3/6/8/9/10/11/12/13.log`。
- crash2（JS 线程侧 `markNodeAsRemovable` 内 `operator[]` 崩溃）与本复现的主线程侧崩溃为**同一竞争的两侧命中**：竞争点亮时插入方（JS）与遍历方（主线程）都暴露于同一损坏的桶链/节点链，谁先踩到谁崩——滴滴线上两侧都出现过（crash1=遍历侧、crash2=插入侧）。本复现中主线程侧 100% 先命中属结构性结果：容器损坏必然发生在主线程 erase 进行中（JS 侧 unmark/插入只能与主线程的修改竞争产生链损伤），其迭代器当场暴露于损伤区；滴滴线上无窗口放大、两侧对称暴露时，插入侧得以先踩中（即 crash2 日志）。修复（`dba66ed`）同时消除两侧风险，无需分别处理。

### 复现结论

`removableShadowNodes_` 无锁并发写已被真机实测证明为可触发、可崩溃的活跃数据竞争；上游补丁 `dba66ed`（`markNodeAsRemovable`/`unmarkNodeAsRemovable` 加锁 + `handleNodeRemovals` 拷贝-交换）是该竞争的完整修复。

## 修复验证（ReactProject77 真机，2026-12-07）

按上游 `dba66ed`（PR [#8005](https://github.com/software-mansion/react-native-reanimated/pull/8005)，修复 issue [#8001](https://github.com/software-mansion/react-native-reanimated/issues/8001)）在 ReactProject77 的 oh_modules 副本落地完整修复（代理层 `markNodeAsRemovable`/`unmarkNodeAsRemovable` 加 `createLock` + `handleNodeRemovals` 拷贝-交换），**保留同一份 `[RACE-REPRO]` 插桩构建**——sleep 在锁内继续加宽主线程持锁窗口，即与复现时同等强度的压力条件——以完全相同的压测流程回归。

### 结果：14 轮压测 0 崩溃（基线同流程 16 轮 10 崩，均 4–15s 内崩）

| 指标 | 修复前（基线） | 修复后 |
|---|---|---|
| CppCrash | 16 轮 10 崩 | **14/14 轮存活满 150s，0 崩** |
| `[RACE-REPRO] OVERLAP`（JS 无锁写入落入主线程遍历窗口） | 65+ 次实测 | **0 次** |
| 压测写入量 | marks ~10.9万/轮 | marks ~10.9万/轮（强度同级） |

- faultlog 计数全程保持 18 无新增（崩溃即会产生新 faultlog 文件）。
- `overlaps x0` 与崩溃归零互为印证：JS 写入全部经锁串行化后，再无任何写入能落入主线程遍历窗口。
- `handleNodeRemovals` x2600/轮、`maxEntries` 最高 84——主线程持锁遍历强度与基线同级，排除「压测未跑起来假通过」。
- 原计划对齐基线跑满 16 轮，14 轮全存活后按需停止。
- 补充：`RemovableShadowNodes` 别名对齐上游拼写（`std::shared_ptr<const ShadowNode>`，与 `ShadowNode::Shared` 为同一类型别名）后重建重测 2 轮，全部存活、overlaps x0——累计 **16 轮 0 崩溃**，两种拼写的产物行为无差异。

### 结论

上游 `dba66ed` 三件套（代理加锁 + `handleNodeRemovals` 拷贝-交换 + `RemovableShadowNodes` 别名）在同强度真机压测下将 **10/16 崩溃降为 0/14**，`removableShadowNodes_` 数据竞争被完整消除，crash1/crash2 双侧风险同时关闭，**修复成功**。

> 注意：验证所用 `[RACE-REPRO]` 插桩（`PropsRegistry.cpp` 计数/sleep、`core.ts` 计数日志、`crash-test/RemovableRaceRepro.tsx` 压测页、`index.js` 指向）均为诊断产物，交付前必须移除。正式修复不含任何插桩，位于 `rntpc_react-native-reanimated` 仓库 `77-1207-didicrash` 分支：代理加锁部分为已有提交 `e0dd9ea1`（[3.18.4-beta.1]），拷贝-交换补全为 `ea9c2eb3`（随版本 `3.18.4-rc.4` 发版），合计等价于上游 `dba66ed`。

## 是否需要进一步分析

- [ ] 反汇编分析（pc 附近指令）——需 fault addr/寄存器，本次日志未提供
- [ ] HWASan / ASan 地址越界检测——本例为竞态型容器损坏，优先 TSAN
- [x] 符号文件 BuildID 核对——栈已符号化且行号与源码吻合，无需反解
- [ ] Core Dump / Tombstone 深度解析——如需 100% 确认（排除其他损坏源），提供含寄存器与 fault addr 的完整 FaultLog
- [x] 多次复现对比以排除随机性——已真机复现（见"复现验证"），crash1 侧连续命中，随机性彻底排除
