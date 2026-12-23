# react-native-screens 首屏挂载期间切前后台白屏 — 结论

> 一页结论 + 真机 A/B 验证 + 复现步骤（自动/手动）。完整根因分析见 [screens-initial-stack-white-screen.md](./screens-initial-stack-white-screen.md)。

## 环境

| 项 | 值 |
|---|---|
| 测试工程 | ReactProject77（RN 0.77.1） |
| 受测版本 | `@react-native-ohos/react-native-screens@4.8.1-rc.7`（oh_modules 安装副本） |
| 设备 | HarmonyOS 真机（USB，1260×2720），Metro + `hdc rport tcp:8081 tcp:8081` |
| 验证日期 | 2026-12-23 |

## 结论

`RNSScreenStack.aboutToAppear()` 读取初始子节点后**先写快照、后执行导航操作**；与 RNOH 后台"原地更新 + 推迟通知"机制相遇时，首次入栈被 `updateStack` 的"与快照相等"去重分支吞掉，NavPathStack 恒为空 → 行中页白屏。回前台后补发通知再次命中同一去重 → **无法自愈**。

根因链：

1. RNOH `DescriptorRegistry.applyMutations()`（`DescriptorRegistry.ts` L282-292）：`shouldUIBeUpdated()==false`（后台）时原地 splice `childrenTags`，监听回调被推迟，FOREGROUND 才补发（L115-118）。
2. `RNSScreenStack.aboutToAppear()` 在安全区 await 之间已完成 descriptor 订阅；恢复执行时 `childrenTags` 可能已被后台 INSERT 原地更新（含首屏 tag）。
3. 旧实现先 `this.stack = [...initialChildren]` 再 `this.updateStack(initialChildren)` → updateStack 命中 JSON 相等去重 → **首次 push 被跳过**。
4. FOREGROUND 补发通知时 `stack` 已等于 `[首屏]` → 再次去重 → 永久白屏（Navigation 内无任何 NavDestination）。

## 修复

`RNSScreenStack.ets` `aboutToAppear()` 末尾：先执行导航操作再落快照（复用 `onDescriptorChange`，行为与常规变更路径一致）：

```diff
  const initialChildren = this.descriptor.childrenTags;
  if (initialChildren && initialChildren.length > 0) {
-   this.stack = [...initialChildren];
-   this.updateStack(initialChildren);
+   this.onDescriptorChange();
  }
```

## 真机 A/B 验证（同一时序命中）

判定时序特征：`aboutToAppear resume initialChildren=[46]` 且此前无任何 `descriptor-change notification`——证明首屏 INSERT 在后台被原地应用、通知被推迟。

| 项 | 未修复 | 修复后 |
|---|---|---|
| 首次入栈 | `updateStack return: EQUAL snapshot -> SKIP PUSH` | `updateStack branch stack-empty -> initPush x1`，`navPaths=["46"]` |
| aboutToAppear 完成时 | `stack=[46] navPaths=[]`（NavPathStack 空 = 白屏） | `navPaths=["46"]` |
| 回前台补发通知 | 再次 `EQUAL snapshot -> SKIP PUSH`（白屏卡死） | `EQUAL snapshot`（正常去重，不重复入栈） |
| 节点树 NavDestination | 0（NavigationContent 无内容） | 1（NavigationContent 满尺寸） |
| 截图 | RN 区域整屏白，地图/乘客卡/底栏全无 | 行中订单页完整可见 |

| 未修复（白屏） | 修复后（恢复） |
|---|---|
| ![未修复白屏](repro_out/white_screen_bug.jpeg) | ![修复后恢复](repro_out/fixed_recovery.jpeg) |

证据文件（`repro_out/`）：

- `white_screen_bug_hilog.txt` / `hilog_fixed_instrumented.txt`：ScreensRepro 全量日志（含时间戳）
- `white_screen_bug_layout.json` / `fixed_recovery_layout.json`：dumpLayout 节点树，用 `python3 analyze_layout.py <json>` 校验 NavDestination 数量

回归检查（修复版）：正常前台启动仅入栈一次（通知入栈 + resume 去重，无双推）；push/pop 正常；连续 5+ 次切前后台栈无活动、无重复页面。

## 复现步骤

真实竞态窗口只有几十毫秒（安全区异步等待期间），人工无法稳定命中。复现使用**插桩包**：订阅与首读之间加 3s 等待加宽窗口，demo 侧首屏延迟 1200ms 插入，"快速切后台"即可稳定命中。

### 0. 前置

- Metro 运行（`npx react-native start`）+ `hdc rport tcp:8081 tcp:8081`
- `ReactProject77/index.js` 已注册 `tests/react-native-screens/BgMountWhiteScreenRepro`

### 1. 安装插桩复现包

```bash
cd ReactProject77/harmony
# 目录名带 ohpm 哈希，重装依赖后以实际目录为准
P='oh_modules/.ohpm/@react-native-ohos+react-native-screens@gaocswpfge9dtye4lorrynusev++zz3zzplakchlkqi=/oh_modules/@react-native-ohos/react-native-screens/src/main/ets/components'
cp ../tests/react-native-screens/patches/RNSScreenStack.ets.instrumented-buggy "$P/RNSScreenStack.ets"
/Applications/DevEco-Studio.app/Contents/tools/hvigor/bin/hvigorw --mode project -p product=default assembleApp
hdc shell "rm -f /data/local/tmp/e.hap /data/local/tmp/l.hsp"
hdc file send entry/build/default/outputs/default/entry-default-signed.hap /data/local/tmp/e.hap
hdc file send library/build/default/outputs/default/library-default-signed.hsp /data/local/tmp/l.hsp
hdc shell "bm install -r -p /data/local/tmp/e.hap /data/local/tmp/l.hsp"
```

### 2a. 自动复现

```bash
bash ReactProject77/tests/react-native-screens/run_repro.sh
```

脚本自适应时序：冷启动 → 点击 RNApp 按钮 → 轮询 hilog 等 `aboutToAppear start` → +0.15s 按 HOME → 后台 5s → 回前台 → 采集 hilog/截图/节点树到 `repro_out/`。

### 2b. 手动复现（3 步）

1. 点开 app → 点「通过 RNApp 打开 RN 应用」
2. **点完按钮立刻按 HOME（半秒内）**——首屏约 1.2s 后才提交，按慢了会错过窗口
3. 后台停 5s 以上 → 点桌面图标回到 app

预期（bug）：RN 区域整屏白且不自愈。若回前台看到订单页说明第 2 步慢了，`hdc shell aa force-stop com.example.fabric77` 后重试。

验证日志：

```bash
hdc shell "hilog -z 8000" | grep -a ScreensRepro | sed 's/^.*JSAPP: //'
```

命中特征（按序）：

```text
aboutToAppear resume initialChildren=[46] stack=[] navPaths=[]
updateStack return: EQUAL snapshot -> SKIP PUSH        ← 出现两次（初始化 + 回前台补发）
aboutToAppear done stack=[46] navPaths=[]
```

### 3. 换修复版对照

```bash
cp ../tests/react-native-screens/patches/RNSScreenStack.ets.fixed "$P/RNSScreenStack.ets"
# 重复步骤 1 的 assembleApp + bm install，再跑 run_repro.sh / 手动复现
```

### 4. 时序参数（需调整时注意）

- demo `ORDER_CACHE_LOAD_MS`（当前 1200ms）需小于插桩窗口（3000ms），且大于 HOME→onBackground 时延（真机约 700ms）
- 真机后台 commit 应用约 1.2s、进程后台约 2.9s 后冻结：复现需在冻结前完成原地更新、在窗口结束前读到

## 注意

- `oh_modules` 被 gitignore，修复当前只存在于安装副本与 `patches/` 归档；**需把上述 diff 同步到 react-native-screens HAR 源仓库**才能随版本发布
- 插桩（日志 + 3s 窗口）仅为复现工具；`patches/RNSScreenStack.ets.fixed` 是不含插桩的干净修复版，变体对照见 `patches/`（`.orig` 原始 / `.instrumented-buggy` 复现用 / `.instrumented` 修复+插桩 / `.fixed` 修复）
