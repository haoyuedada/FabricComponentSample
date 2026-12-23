# 滴滴车主一期｜行中冷启动切换前后台后持续白屏

**验证版本** `@didi-drn/react-native-screens@4.8.1-rc.7.7`。Release HAR 已构建，4 项组件逻辑回归通过。车主端真机验收待完成。

## 现象与定位

行中订单冷启动恢复期间，快速切到桌面再返回，偶发地图、乘客卡和底部操作区全部不可见，司机无法通过页面操作订单。再次切换前后台无效，重启应用后恢复。

复现时 DRN 已回调加载成功，订单缓存读取、导航和地图绘帧仍在运行。真机节点树显示外层 DRN 容器和 `Base_RN_Surface` 均为 1260 × 2720，内层 `NavigationContent` 为 0 × 0，`NavDestination` 数量为 0。排查重点由此落在首个导航页面是否实际入栈。

## 为什么补发通知也无法恢复

1. `RNSScreenStack.aboutToAppear()` 取得 descriptor、注册变更监听，然后异步获取安全区。
2. 应用切到后台。RNOH 可以原地更新 `childrenTags`，并将变更通知延迟到前台。假设此时插入首个页面 A。
3. 初始化继续执行，已能读到 `[A]`。旧逻辑先把 `[A]` 写入本地快照 `stack`，再调用 `updateStack([A])`。
4. 此时快照非空且与新列表相等，`updateStack` 直接返回。实际 `NavPathStack` 仍为空。回前台补发同一列表时，相等判断再次命中。

如果变更通知先于初始化收尾执行，正常回调会先压栈，因此只有部分时序触发白屏。

## 最小修复

[RNSScreenStack.ets](../../react_native_screens/src/main/ets/components/RNSScreenStack.ets#L173) 在初始子节点非空时复用 [onDescriptorChange()](../../react_native_screens/src/main/ets/components/RNSScreenStack.ets#L136)。

```diff
 if (initialChildren && initialChildren.length > 0) {
-  this.stack = [...initialChildren];
-  this.updateStack(initialChildren);
+  this.onDescriptorChange();
 }
```

先依据旧快照执行导航操作，再保存新快照。首次到达的页面按顺序入栈，后续相同通知由已有的相等判断去重。保留现有日志，未新增前后台监听或强制重建逻辑。DRN、RNOH 和业务 JS Bundle 均未改动。

## 车主端接入

[本地验证 HAR](../../react_native_screens/build/driver-verification/react-native-screens-4.8.1-rc.7.7.har) 位于构建目录，清理工程前请单独保存。分发本文时需一并提供 HAR。

| 项目 | 要求 |
| --- | --- |
| 构建类型 | Release，未签名，供宿主工程集成 |
| 兼容版本 | HarmonyOS API 12 及以上 |
| 宿主提供的 RNOH | `@didi-wyc/react-native-openharmony >=0.77.0`，组件构建使用 `0.7736.1` |
| 日志依赖 | `@didi-wyc/logger 1.0.9`，需确保工程可解析该包 |
| HAR SHA-256 | `08c827352accd429ba0d85b4205a629951a890f1a085180ae4d33f1fdf92c239` |

将 HAR 放入车主工程根目录的 `libs/`，在根 `oh-package.json5` 中合并以下覆盖项，保留其他已有配置。

```json5
{
  "overrides": {
    "@didi-drn/react-native-screens": "file:./libs/react-native-screens-4.8.1-rc.7.7.har"
  }
}
```

执行 `ohpm install`，核对锁文件指向本地 HAR，确认安装后的 screens 包版本为 `4.8.1-rc.7.7`，再重新构建、签名并安装车主 HAP。回退时恢复原有依赖配置，重新解析依赖并构建安装。

## 回归证据

使用 Node.js 22.13+，从 harmony-components 根目录运行[回归脚本](../../react_native_screens/tests/screen-stack.test.mjs)。

```sh
node --test react_native_screens/tests/screen-stack.test.mjs
```

| 通知时序 | 修复前 | 修复后 |
| --- | --- | --- |
| 初始化已有两个页面，随后重复通知 | 漏压栈 | 按顺序各压入一次 |
| 等待安全区时后台插入页面，初始化完成后前台补发 | 漏压栈 | 首次压入一次，补发不重复 |
| 前台补发早于初始化完成 | 通过 | 通过 |
| 空栈初始化完成后后台插入，前台补发 | 通过 | 通过 |

脚本执行组件源码中的初始化与栈更新方法，模拟安全区等待、descriptor 通知和导航栈。最终 HAR 解包源码也通过以上 4 项测试。测试未覆盖 ArkUI 真实渲染和系统前后台调度。

## 真机复现与修复验证（本仓库 ReactProject77）

以下为在本仓库完成的真机 A/B 验证记录（2026-12-23，设备 1260×2720，RN 0.77.1，`@react-native-ohos/react-native-screens@4.8.1-rc.7`）。

### 复现方法

- demo：`tests/react-native-screens/BgMountWhiteScreenRepro.tsx`（绕过 react-navigation 的"空 navigator"限制，直接用 `ScreenStack`/`ScreenStackItem` 模拟行中冷启动：先挂空栈，1200ms 后插入首个页面）。
- 驱动脚本：`run_repro.sh`（冷启动 → 点击 RNApp 按钮 → 检测 `aboutToAppear start` 后 0.15s 按 HOME → 后台 5s → 返回前台 → 采集 hilog/截图/节点树）。
- 插桩：复现构建在安装目录 `RNSScreenStack.ets` 增加 `[ScreensRepro]` 日志，并在订阅与首读之间加宽等待窗口（3s，模拟真实冷启动较慢的首屏提交；真实竞态窗口只有安全区异步等待的几十毫秒，人工难以命中）。注意真机时延：HOME 键注入到 onBackground 约 700ms，后台 commit 应用约 1.2s，进程约在后台 2.9s 后被系统冻结，复现时序需三者同时满足。
- RNOH 侧机制（已在 `DescriptorRegistry.ts` 源码确认）：后台时 `applyMutations()` 原地 splice `childrenTags`，`shouldUIBeUpdated()==false` 使监听回调被推迟到 `FOREGROUND` 才补发。

### 复现证据（未修复版本）

时序命中（`aboutToAppear resume` 读到后台原地更新的 `[46]`，此前无任何通知）：

```text
aboutToAppear resume initialChildren=[46] stack=[] navPaths=[]
updateStack enter newChildren=[46] stack=[46] navPaths=[]     <- 旧实现先写快照
updateStack return: EQUAL snapshot -> SKIP PUSH              <- 首次入栈被去重跳过
aboutToAppear done stack=[46] navPaths=[]                     <- NavPathStack 恒为空
[回前台补发] descriptor-change notification childrenTags=[46]
updateStack return: EQUAL snapshot -> SKIP PUSH               <- 补发仍被去重，白屏无法恢复
```

- 截图：RN 区域整屏白，地图/乘客卡/底部操作区均不可见。
- 节点树（uitest dumpLayout）：`Navigation` 存在但 `NavDestination 数量 0`（与真机报告一致）。

### 修复验证（同一时序）

```text
aboutToAppear resume initialChildren=[46] stack=[] navPaths=[]
onDescriptorChange childrenTags=[46] stack=[] navPaths=[]
updateStack branch stack-empty -> initPush x1                <- 首次入栈正常执行
updateStack initPush done navPaths=["46"]
[回前台补发] updateStack return: EQUAL snapshot -> SKIP PUSH  <- 补发去重，不重复入栈
```

- 截图：行中订单页（头部/地图/乘客卡/底部按钮）全部可见。
- 节点树：`NavigationContent` 满尺寸，`NavDestination 数量 1`。
- 回归：正常前台启动仅入栈一次（通知入栈 + resume 去重）；push/pop 正常；连续多次切前后台后无重复页面、栈无活动。

### 修改点

`RNSScreenStack.ets` `aboutToAppear()` 末尾（安装目录 `harmony/oh_modules/.ohpm/.../react-native-screens/src/main/ets/components/`）：

```diff
  const initialChildren = this.descriptor.childrenTags;
  if (initialChildren && initialChildren.length > 0) {
-   this.stack = [...initialChildren];
-   this.updateStack(initialChildren);
+   this.onDescriptorChange();
  }
```

备份与产物（已归档至 `tests/react-native-screens/patches/`，oh_modules 内同目录亦有副本）：`RNSScreenStack.ets.orig`（原始未修复）、`RNSScreenStack.ets.instrumented-buggy`（未修复+插桩+3s 加宽窗口，用于复现）、`RNSScreenStack.ets.instrumented`（已修复+插桩，用于对照）、`RNSScreenStack.ets.fixed`（干净修复版）。重新复现时用 instrumented-buggy 版本替换当前文件并重装，demo 的 `ORDER_CACHE_LOAD_MS`（当前 1200ms）需小于加宽窗口（3000ms）且大于 HOME→onBackground 时延（约 700ms）。证据文件存于 `tests/react-native-screens/repro_out/`（white_screen_bug_* 为复现态，fixed_recovery_* 为修复态）。

## 真机验收清单

使用测试订单，按同一订单恢复流程对比原包和验证包。记录设备、系统版本、实际依赖版本、尝试次数和白屏次数。

- [ ] 正常冷启动恢复行中订单，地图、乘客卡和底栏均可见，底栏可响应操作。
- [ ] 冷启动恢复期间快速切到桌面再返回，分别覆盖立即返回和后台停留后返回。无需再次切换或重启即可显示订单页面。
- [ ] 检查节点树，确认 `NavigationContent` 宽高均大于 0，首个目标页对应的 `NavDestination` 已创建。
- [ ] 按同一栈实例的 tag 过滤 `[DRN-Screens]` 日志，确认首次 `updateStack initPush` 仅一次，`navPaths` 顺序正确。连续切换前后台后无重复页面，返回操作无需额外退栈。
- [ ] 若仍出现白屏，保留脱敏后的节点树、对应 tag 的栈日志和切换时间点，核对实际导航路径与子节点列表是否一致。
