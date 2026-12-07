# CppCrash 问题综合分析报告

## 故障基本信息

- **故障时间**：日志未含时间戳（精简 faultlog）；进程存活 2846s（约 47 分钟）后崩溃，符合低概率竞争窗口特征
- **故障进程**：com.sdu.didi.hmos.psnger（滴滴出行乘客端，PID 未在精简日志中给出）；故障线程 Tid:62774 = **主线程**（MainThread::Start → EventRunner::Run）
- **故障类型**：CPP_CRASH (NativeCrash)
- **信号类型**：signo=SIGSEGV, code=SEGV_MAPERR
- **崩溃地址**：0x0000000000000000
- **崩溃函数**：`std::__hash_table::remove(...)`（libc++ 内联，实际归属 `reanimated::PropsRegistry::handleNodeRemovals`）
- **崩溃模块**：react-native-reanimated C++ 代码（faultlog 路径 `oh_modules/@didi-wyc/react-native-reanimated`；宿主 `librnoh_core.so` 仅承载调用，非责任方）
- **故障原因描述**：`Signal:SIGSEGV(SEGV_MAPERR)@000000000000000000  probably caused by NULL pointer dereference`
- **LastFatalMessage**：无

## 根因分析

- **诊断结果**：数据竞争——`PropsRegistry::removableShadowNodes_`（`std::unordered_map`）被 **JS 线程无锁写入**（markNodeAsRemovable / unmarkNodeAsRemovable）与**主线程持锁迭代+删除**（handleNodeRemovals）并发访问，桶结构/迭代器损坏后 `erase(it)` 解引用空桶首指针。
- **故障类别**：数据竞争（并发修改 unordered_map 导致的表结构损坏 → 空指针解引用）
- **可信度**：HIGH（故障地址 0x0 与崩溃行"桶首指针为 NULL"的语义精确吻合 + 源码存在明确无锁写路径 + 双线程调用链证据交叉验证）

## 三级根因定位（依据 CPP_CRASH 故障模式库）

> 模板判定：本故障**未命中** `memory_corruption_second_scene.md`（fault_addr=0x0，不以 `0x006b`/`0x6b6b` 开头；`#00` 为编译进应用侧代码的 libc++ 内联帧，非 `/system` 系统库帧；调用栈不含 `edata_heap_remove`、`emap_update_edata_state`），使用**模板 A**。

> 根因编码规则：`1.1.1.<信号编号>.<si_code编号>`，信号编号按 POSIX 常量值（SIGSEGV=11），si_code 编号按 `si_code` 枚举值（SEGV_MAPERR=1）。

| 层级 | 根因 | 匹配依据 |
|------|------|----------|
| 一级根因 | CPP_CRASH | `Reason:Signal:SIGSEGV(SEGV_MAPERR)@... probably caused by NULL pointer dereference` |
| 二级根因 | SIGSEGV (1.1.1.11.0) | `signo=SIGSEGV` |
| 三级根因 | SEGV_MAPERR (1.1.1.11.1) | `code=SEGV_MAPERR`，fault addr = 0x0 |

## 证据链

### 1. 信号与子码语义分析

- 原始日志：
  `Reason:Signal:SIGSEGV(SEGV_MAPERR)@000000000000000000 probably caused by NULL pointer dereference`
  `Fault thread info: Tid:62774, Name:idi.hmos.psnger`
- 解读：SEGV_MAPERR@0x0 为空指针解引用。但结合崩溃行源码（见下），空指针不是"对象为 NULL"的业务空指针，而是**哈希表内部结构被并发写坏后读出的空桶首指针**——空指针是竞争的果，不是因。

### 2. 崩溃指令语义（libc++ 对照本机 OHOS SDK 头文件）

faultlog 帧链 `__hash_table:2468 ← __hash_table:2403 ← unordered_map:1358 ← PropsRegistry.cpp:58` 与 SDK 中 `libcxx-ohos/include/c++/v1` 逐行对上：

- `unordered_map:1358` = `iterator erase(iterator __p)` → **迭代器版 erase**，即 PropsRegistry.cpp:58 的 `it = removableShadowNodes_.erase(it);`（排除 57 行的 `map_.erase(tag)`，那是 key 版重载，走 `__erase_unique` 链路）。
- `__hash_table:2403` = `remove(__p);`
- `__hash_table:2468` = `for (; __pn->__next_ != __cn; __pn = __pn->__next_)`，其中 `__pn = __bucket_list_[__chash]`。

**`__pn` 为 NULL 才会在 0x0 崩溃**：节点 `__cn` 还在链表里（迭代器持有），但它对应的桶却是空的——"桶数组与节点链表不一致"，这是 `std::unordered_map` 被**另一个线程并发修改**（rehash 换桶数组 / 并发 erase 把 `__bucket_list_[__chash]` 置 NULL，见 `__hash_table:2478` / 迭代器悬垂）的标准崩溃签名。

### 3. 调用栈关键帧

- 原始日志：

  ```
  #00 std::__hash_table<...>::remove(...)                    (libc++ __hash_table:2468)
  #01 erase / erase                                          (__hash_table:2403 / unordered_map:1358)
      reanimated::PropsRegistry::handleNodeRemovals          (PropsRegistry.cpp:58)
  #02 reanimated::ReanimatedMountHook::shadowTreeDidMount     (ReanimatedMountHook.cpp:38)
  #03 facebook::react::UIManager::reportMount                (UIManager.cpp:713)
  #04 folly::function::call_ rnoh::SchedulerDelegate::reportMount
  #05 rnoh::EventLoopTaskRunner::executeTask()               /data/.../librnoh_core.so
  #06 rnoh::NapiTaskRunner::executeTask()                    /data/.../librnoh_core.so
  #07-#09 libuv（uv__async_io / uv__io_poll / uv_run）
  #10-#14 系统主线程事件循环（OHOSLoopHandler → EventRunner::Run → MainThread::Start）
  ```

- 解读：
  - **崩溃帧**：libc++ `__hash_table::remove`（编译进 reanimated，应用侧）
  - **首个非运行时调用方**：`reanimated::PropsRegistry::handleNodeRemovals`（PropsRegistry.cpp:58）
  - **首个应用侧帧**：同上（reanimated 三方库代码）
  - **调用链语义**：主线程事件循环执行 RN commit 后的 mount 上报 → `UIManager::reportMount` → reanimated 的 mount 钩子在**持锁状态**下遍历删除 `removableShadowNodes_` → 崩溃。`librnoh_core.so`、libuv、系统栈均为主线程任务循环的**正常承载**，无缺陷证据。

### 4. 数据竞争的源码证据（核心）

`PropsRegistry`（`src/main/cpp/Common/cpp/reanimated/Fabric/`）：

| 访问点 | 线程 | 是否持 `mutex_` | 操作 |
|---|---|---|---|
| `handleNodeRemovals`（PropsRegistry.cpp:43-60，崩溃点） | **主线程**（mount 钩子，栈中实证） | ✅ ReanimatedMountHook.cpp:37 持锁 | 迭代 + `erase` `removableShadowNodes_` |
| `markNodeAsRemovable`（PropsRegistry.cpp:35-37） | **JS 线程**（JSI 入口） | ❌ 无锁（ReanimatedModuleProxy.cpp:600-605） | `removableShadowNodes_[tag] = node`（插入，可触发 **rehash 换桶**） |
| `unmarkNodeAsRemovable`（PropsRegistry.cpp:39-41） | **JS 线程**（JSI 入口） | ❌ 无锁（ReanimatedModuleProxy.cpp:607-611） | `removableShadowNodes_.erase(tag)`（并发删除） |

- 头文件自证设计缺口：`PropsRegistry.h:65` —— `mutable std::mutex mutex_; // Protects 'map_'`，锁只按设计覆盖 `map_`，`removableShadowNodes_` 从未被纳入。
- JS 侧触发路径（node_modules/react-native-reanimated/src）：`createAnimatedComponent.tsx:297` `componentWillUnmount()` → `markNodeAsRemovable(wrapper)`（组件卸载）；`:238` 重挂载 → `unmarkNodeAsRemovable(viewTag)`。React 渲染卸载/重挂动画组件（JS 线程）与主线程 mount 回调在同一瞬间交叠即触发。
- `map_` 的其余访问（`update`/`remove`/`for_each`，ReanimatedModuleProxy.cpp:716-738、ReanimatedCommitHook.cpp:76）均在锁内——**全库唯一无锁写路径恰好就是崩溃的这个成员**。
- 上游同构：npm 版 `Common/cpp/Reanimated/Fabric/PropsRegistry.h:60` 注释与结构完全一致，属上游 reanimated 继承缺陷，RNOH 环境同样暴露。
- 备注：faultlog 来自 `@didi-wyc/react-native-reanimated`（滴滴 fork 分发包），本次对照源码为 `@react-native-ohos/react-native-reanimated`（ReactProject77/harmony/library/oh_modules）；两处关键行号（PropsRegistry.cpp:58、ReanimatedMountHook.cpp:38）均与本地源码逐行吻合。

### 5. 寄存器与 BuildID

- 寄存器：精简版 faultlog 无寄存器段（缺失，非必需——崩溃行语义已由 libc++ 源码对照确定）。
- 关键责任帧（#00-#02）为 processdump 已符号化的内联帧（含函数名+文件+行号），无独立 BuildID；宿主 `librnoh_core.so` BuildID=`6b29b10f5c016a1b1921192866680a7fb32de2c9`（非责任模块，仅供版本参照）。符号反解门禁已满足，无需应用再反解任何系统栈。

## 根本原因

- **直接原因**：主线程在 `handleNodeRemovals` 中迭代删除 `removableShadowNodes_` 时，JS 线程并发无锁执行 `markNodeAsRemovable`（插入/rehash）或 `unmarkNodeAsRemovable`（erase 将 `__bucket_list_[__chash]` 置 NULL / 释放主线程迭代器所指节点），导致 `remove()` 在 `__hash_table:2468` 解引用空桶首指针，SEGV@0x0。
- **深层原因**：`PropsRegistry` 的锁契约不完整——`mutex_` 设计上只保护 `map_`，`removableShadowNodes_` 的两个 JS 线程写入入口未纳入同一把锁，`std::unordered_map` 在并发读写下的结构不变量（桶数组 ↔ 节点链表一致）被破坏。上游 reanimated 同样存在，RNOH 适配未修正。
- **触发路径**：React 渲染（JS 线程）卸载/重挂使用动画的组件（如带 `exiting` 的 `Animated.View`，列表滚动翻页高频场景）→ `componentWillUnmount → markNodeAsRemovable` / 重挂 `unmarkNodeAsRemovable`，与主线程 shadow tree commit 完成后的 `shadowTreeDidMount → handleNodeRemovals` 时间窗重叠 → 崩溃。进程存活 47 分钟才崩，符合该竞争的低概率特征。

## 根因模块

- **责任领域**：**应用侧**（react-native-reanimated 三方库 C++ 实现；librnoh_core/libuv/系统栈仅为主线程事件循环正常承载）
- **责任模块**：`react-native-reanimated` → `ReanimatedModuleProxy::markNodeAsRemovable / unmarkNodeAsRemovable`（无锁写入口，`NativeModules/ReanimatedModuleProxy.cpp:600-611`）+ `PropsRegistry::handleNodeRemovals`（崩溃点，`Fabric/PropsRegistry.cpp:58`）
- **定界依据**：
  1. 根因为应用三方库的锁契约缺口（非系统 API 缺陷、非入参错误）。
  2. 崩溃帧为编译进 reanimated 的 libc++ 内联代码；`/system` 栈帧全部位于主线程事件循环的合法承载路径。
  3. 非死锁（无持锁阻塞特征，为 SIGSEGV）。

## 修复建议（源码级）

`markNodeAsRemovable` / `unmarkNodeAsRemovable` 是 JS 线程 JSI 直入口，调用链上不存在已持有 `propsRegistry_` 锁的上下文，按库自身 `createLock()` 契约补锁即可，无嵌套、无死锁风险。

**修改 1** — `src/main/cpp/Common/cpp/reanimated/NativeModules/ReanimatedModuleProxy.cpp:600`（`markNodeAsRemovable` 持锁，堵住插入/rehash 竞争）

```diff
 void ReanimatedModuleProxy::markNodeAsRemovable(
     jsi::Runtime &rt,
     const jsi::Value &shadowNodeWrapper) {
+  auto lock = propsRegistry_->createLock();
   auto shadowNode = shadowNodeFromValue(rt, shadowNodeWrapper);
   propsRegistry_->markNodeAsRemovable(shadowNode);
 }
```

**修改 2** — `src/main/cpp/Common/cpp/reanimated/NativeModules/ReanimatedModuleProxy.cpp:607`（`unmarkNodeAsRemovable` 持锁，堵住并发 erase 竞争）

```diff
 void ReanimatedModuleProxy::unmarkNodeAsRemovable(
     jsi::Runtime &rt,
     const jsi::Value &viewTag) {
+  auto lock = propsRegistry_->createLock();
   propsRegistry_->unmarkNodeAsRemovable(viewTag.asNumber());
 }
```

补充说明：

3. `src/main/cpp/patches/NativeModules/ReanimatedModuleProxy.cpp:677-687` 存在两个同名无锁方法，若该补丁变体参与编译需同步修复（修改同上）。
4. 建议向 reanimated 上游（RN iOS/Android 同构代码）同步反馈该竞争；滴滴侧 `@didi-wyc/react-native-reanimated` 分发包需携带同样修复。
5. 回归验证：构造高频"挂载/卸载动画组件"场景（列表快速滚动 + `exiting` 动画 + 组件重挂载）连续压测修复前后各 30 分钟以上，修复前应能复现 `handleNodeRemovals` 崩溃，修复后消失。

## 是否需要进一步分析

- [ ] 反汇编分析（pc 附近指令）——不需要，关键帧已符号化到行号且已与 libc++ 源码逐行对照
- [x] 多次复现对比以排除随机性——数据竞争类问题，建议按修复建议第 5 条压测验证
- [ ] 符号文件 BuildID 核对——责任帧为已符号化内联帧；如需确认滴滴 fork 与本地源码差异，可在其工程内 diff `@didi-wyc` 包对应文件
- [ ] HWASan / ASan 检测——非越界写场景，无需
