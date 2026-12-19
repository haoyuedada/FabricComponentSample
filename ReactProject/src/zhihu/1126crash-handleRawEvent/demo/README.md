# 知乎 CppCrash 复现 demo（handleRawEvent × reanimated install 竞态）

## 运行

前置：HAP 已安装、metro 已启动、`hdc rport tcp:8081 tcp:8081`（metro 能加载即已生效）。

1. 打开 app → 点第二个按钮「通过 RNApp 打开 RN 应用」→ 自动进入本 demo。
2. demo 自动运行：图片风暴（12 张图 × 400ms 重挂，uri 含 3072B padding）+
   自动化 swipe 触发 ArkUI 原生动量滚动（install 期间 JS 线程被 eval 阻塞，原生滚动
   事件流不断，持续喂 `handleRawEvent`）→ 600ms 后 JS 线程 require 触发 install。
3. 预期崩溃：SIGSEGV，栈形如
   `libhermes.so+0x…(IdentifierTable::getSymbolID 内联序列)` ← `jsi::valueFromDynamic`
   ← `NativeReanimatedModule::handleRawEvent` ← ReanimatedModule 事件监听(MAIN)，
   FAULTADDR ≈ 0xc0（GCScope::next_ 偏移）。
4. 每轮窗口 ~258ms（hammer eval）；未命中则 `repro-loop3.sh` 每轮 force-stop
   重启拿全新 RNInstance 重试（Back 会被 RNPage.onBackPress 吞掉，不可用作重试）。

## 复现成功（2026-11-26 19:22 首次命中，10/10 稳定复现）

```
19:22:23.359 [repro] install start          ← JS 线程(41068)进入 install
19:22:23.433 DFX_SignalHandler signo(11) tid(40803)   ← MAIN(tid==pid) SEGV
19:22:23.433 DFX_SignalHandler signo(11) tid(41068)   ← JS 线程同窗收信号
19:22:23.791 exit_msg: Signal:SIGSEGV(SEGV_MAPERR)@0x8 probably caused by NULL pointer dereference, reason=2(Cpp Crash)
```

- `repro-loop5.sh` 量化：**10 轮 10 崩（100%）**，每轮都死在 install 窗口内（无 install done 日志）
- processdump `TargetTid` 逐轮核验：**3 轮 MAIN / 7 轮 JS 线程**（两种形态是同一场竞态，见下节）
- 10 次崩溃 fault addr：`0x8 / 0x6fcf / 0x197e7 / 0xd932 / 0x4165 / 0x16193 / 0x40000000000c / 0xff005e006b54 / 0x8000001d69 / 0x5ff46478e7`
  —— NULL+小偏移与野地址混杂，正是 **GCScope 链损坏后解引用槽内残值**的特征（知乎 @0xc0 = NULL topGCScope_->next_ 偏移，同族）
- 强度因果：20k/50k hammer 42 轮真实开窗（`proxy=true`）0 崩；**200000 键第 1 轮即崩、之后 10/10**
- 完整证据：`crash-evidence-round1-200k.log` + `hilog-capture-run3.txt`（后者含 processdump 符号化栈）

## 回归验证（2026-11-27，双门热修后，10/10 存活）

修复（`../fix-reanimated-double-gate.patch`，详见报告「十」）：`handleRawEvent` 在进 uiWorkletRuntime 前加两道门——install 未完成（`installCompleted_` atomic）即丢事件；registry 查无 `(tag, eventType)` 订阅不进 runtime。重打 release HSP 后 `bm install -p` 装机，跑同款 `repro-loop5.sh`：

| 项 | 修复前 | 修复后 |
|---|---|---|
| 存活 | 0/10 | **10/10（CRASH_COUNT=0/10）** |
| install done | 从未出现 | 每轮，dt=2292~2648ms |
| 窗口内事件 | 持续涌入 | `evSinceStart=240` 每轮 |
| faultlog | 10 次 | 0 |

复现条件零弱化（同 200k hammer、同 SLOTS=60 风暴、同脚本），唯一变量 = 带双门的 `.so`。
证据：`repro-loop5.log` + `hilog-capture-run4.txt`。冒烟轮要点：`install done dt=2468ms evSinceStart=240` + pid 存活——240 个事件涌入 2.47 秒开窗，正是昨日必崩条件，双门接住。

装机方法（备忘）：签名产物 `entry-default-signed.hap` + `library-default-signed.hsp` 推到设备 `/data/local/tmp/fixdeploy/`，`hdc shell bm install -p /data/local/tmp/fixdeploy`（`hdc install` 直装 `.app` 报 no signature file 不可用；根 build-profile.json5 需给 library 模块配 `targets` 才能打出含 HSP 的 `.app`）。

## 两种崩溃形态 = 同一场竞态的两端（符号化栈实证）

`handleRawEvent`（MAIN）与 `installValueUnpacker`（JS）不是两种 bug：**同一条被损坏的
GCScope 链，炸死了不同的线程**。雷由两线程共同埋（同窗无锁 push/pop），链坏之后谁先
碰到谁吃 SEGV——MAIN 每来一个事件碰一次，JS 在 eval 里持续碰，10 轮抛出 3:7。

| | MAIN 形态（探测轮 + r1/r2，3 次已核验） | JS 形态（r3–r9 已核验 7 次；r10 崩溃确认但记录未收录，推定 JS） |
|---|---|---|
| fault thread | MAIN（TargetTid==Pid） | JS 线程（TargetTid≠Pid） |
| 崩溃栈 | `EventDispatcher::dispatchEvent` → `NativeReanimatedModule::handleRawEvent` → payloadFactory(librrc_view) → **libhermes** → SEGV | V8 `InterpreterEntryTrampoline` → `HostFunctionProxy::FunctionCallback` → `NativeReanimatedModule::installValueUnpacker` → `WorkletRuntime::installValueUnpacker` → **libhermes**(evaluateJavaScript 中) → SEGV |
| 竞态角色 | 事件侧：每事件进 runtime 压一次 scope | eval 侧：整个窗口持压 scope + 持续分配 |

同一 bug 的判据：

1. 10 次全部死在 install 窗口内（start 有、done 无），时序同源；
2. 每张栈各是竞态的**一方**，另一方同时在另一线程（首崩两 tid 同毫秒收 signo(11)）；
3. 排除 OOM/hammer 自崩：3 次崩在 MAIN 的事件分发里——JS 堆耗尽打不死 MAIN；JS 侧
   受害者也全是 SEGV_MAPERR 野指针解引用（非 TerminationError/LMKD）。唯一能同时
   覆盖两种形态的解释是共享 GCScope 链损坏。

**知乎线上 faultlog 是 MAIN 形态；本复现 r1/r2 是其精确复刻**（libhermes BuildID 同为
3829df74…、同为事件分发→handleRawEvent→NULL+小偏移），r3+ 是同场竞态在 JS 侧的镜像。

> 取证修正：**符号化栈可直接从 hilog 拿到**——processdump 会把 `librnoh_reanimated.so`
> 的符号帧打进 hilog（grep `DfxFaultLogger`）；仅 libhermes.so 是 stripped 裸偏移。
> faultlogger 文件仍非 root 不可读，但不影响取栈。


## 复现配方（当前生效）

- hammer：valueUnpacker.ts 内 **200000** × ~1KB 唯一键两阶段 intern
- demo：SLOTS=60 图片风暴（3072B uri padding）+ 自动 swipe×4（原生动量滚动）
- 每轮 force-stop 重启（Back 会被 RNPage.onBackPress 吞掉）→ click 609,1100 进 RN 页
- `repro-loop5.sh`：10 轮量化命中率

## 已打通的安装链（2026-11-26 实证）


reanimated 在本 app 的安装需要 4 处 JS 侧 patch 才能真正开窗（否则 100+ 轮全空窗）：

1. **版本守卫**：bundle 同时打进 node_modules(盖 3.6.0 章) 与 patch 树(jsVersion
   3.6.3) 两份副本，`assertSingleReanimatedInstance` 在 ctor 开头抛
   "Another instance" → 中和为 `if (false)`（4 份副本文件都改）。
2. **RNOH 取模块方式**：patch 树 ctor 用 `NativeModules.ReanimatedModule`（RNOH 不存在）
   → 改为 `TurboModuleRegistry.get('ReanimatedModule')`（lib/src 版同款 RNOH patch）。
   否则 ctor 抛 "Native part doesn't seem to be initialized"。
3. **懒加载 require**：`require('react-native-reanimated')` 只拿到 lazy getter 包装，
   必须访问导出（touch exports）才真正求值 → new NativeReanimated() → install。
4. entry 的 getter 链有循环依赖死结（withTiming getter TypeError）——无害，
   已被 demo 的 try/catch 兜住；单例与 hammer 在死结**之前**已跑完。

实证日志：`[repro] install done dt=258ms proxy=true`（hammer = valueUnpacker.ts 内
20000×1KB 唯一键 intern 风暴，经 `installValueUnpacker` 在 uiWorkletRuntime 上 eval）。

## 崩溃后取证

```bash
hdc shell ls -t /data/log/faultlog/faultlogger/ | head -3     # 找最新 cppcrash
hdc file recv /data/log/faultlog/faultlogger/<文件> ./        # 拉回本地
```

验证要点：崩溃线程 Tid=Pid（MAIN）；#00 在 libhermes（同 BuildID 3829df74… 的
`getSymbolID` 序列，首次 makeHandle 后 `[runtime+8]` 重读为 NULL）；FAULTADDR=0xc0。

## 还原

`ReactProject/index.js`：恢复 `import App from './src/FabricComponent/SelectBox.tsx';`。

## 机制（与 2026-11-21 知乎线上崩溃一致）

reanimated 3.6.x 的 UI worklet HermesRuntime 为单线程设计，RNOH 移植后：
- MAIN：任意组件事件（无需 reanimated 处理器）→ `ReanimatedModule` 监听器 →
  `handleRawEvent` → `payloadFactory` 在 UI runtime 上建 payload（onLoad 的
  `source.uri` 长 字符串 intern，即崩溃点）。
- JS：首次 require reanimated → `new NativeReanimated()` → install 过程在 JS 线程
  多次进入同一 runtime（创建 runtime、decorate、`installValueUnpacker` 的 eval）。

两线程 GCScope push/pop 交错（JS 线程外层 scope 先 push、后 pop 于 MAIN 调用中途）→
`topGCScope_` 被置 NULL → MAIN 下一次 `makeHandle` 解引用 NULL → SEGV@0xc0。
release 构建带 `-DNDEBUG`（DevEco OHOS 工具链 `ohos.toolchain.cmake:231` 无条件注入），
`ReanimatedReentrancyCheck` 被剔除，竞态静默逃逸——本 app 的 .so 同为 NDEBUG 形态
（断言串 0 命中），复现形态应与线上完全一致。
