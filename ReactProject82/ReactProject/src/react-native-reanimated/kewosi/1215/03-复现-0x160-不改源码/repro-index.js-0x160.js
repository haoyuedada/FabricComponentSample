/**
 * Copyright (c) 2024 Huawei Device Co., Ltd.
 *
 * This source code is governed by a MIT license that can be
 * found in the LICENSE file.
 *
 * @format
 */

import { AppRegistry, TurboModuleRegistry } from 'react-native';
import { name as appName } from './app.json';
// import App from './App';
// import App from './src/AnimatedDemo.tsx';
// import App from './src/react-native-reanimated/ReanimateListDemo.tsx';
// import App from './src/react-native-spring-scrollview/ScrollableTabView.tsx';
// import App from './src/react-native-spring-scrollview/App.tsx';
// import App from './src/react-native-gesture-handler/PinchWithRotationDemo.tsx';
// import App from './src/react-native-gesture-handler/GestureHandlerDemo.tsx';
// import App from './src/react-native-gesture-handler/RNGestureHandlerDemo.tsx';
// import App from './src/react-native-scrollable-tab-view/App.tsx';
// import App from './src/react-native-reanimated/AnimatedSensorExample2.tsx';
// import App from './src/react-native-gesture-handler/App2.tsx';
// import App from './src/flash-list/App.tsx';
// import App from './App.tsx';
// import App from './src/flash-list/FlashListPropsDemo.tsx';
// import App from './src/flash-list/MusicListDemo.tsx';
// import App from './src/flash-list/CommentListDemo.tsx';
// import App from './src/flash-list/demo-huan.tsx';
// import App from './src/flash-list/SongFlashListDemo.tsx';
// import App from './src/flash-list/MusicListDemo.tsx';
// import App from './src/flash-list/CrashReproDemo.tsx';
// runonjs
// import App from './src/react-native-reanimated/runOnJS/RunOnJSError1Example';
// import App from './src/react-native-reanimated/runOnJS/RunOnJSError2Example';
// import App from './src/react-native-reanimated/runOnJS/RunOnJSError3Example';
// import App from './src/react-native-svg/SvgDemo.tsx';
// 滴滴&京东手势库 demo
// import App from './Gesture/demo.tsx';
// import App from './Gesture/GestureHandlerDemo.tsx';
// import App from './src/ViewportOffsetDemo';
// vmall手势问题-嵌套两层 PanGestureHandler，响应区域有问题
// import App from './src/vmall/test.tsx';
// import App from './src/vmall/test.tsx';
// import App from './src/vmall/PanGestureCallbacksDemo.tsx';
// import App from './src/react-native-gesture-handler/blocksExternalGestureDemo.tsx';
// import App from './src/react-native-masked-view/App.tsx';
// import App from './src/react-native-masked-view/Demo';
// WebView 页面跳转白屏复现（导航拦截不支持异步）
// import App from './src/react-native-webview/WhiteScreenDemo';
// WebView 跳转主线程阻塞验证（Harmony vs Android）
// import App from './src/react-native-webview/MainThreadFreezeDemo';
// WebView 混合内容视频黑屏复现（HTTPS 页面内 HTTP 视频被 ArkWeb MixedMode 拦截，无法播放）
// import App from './src/react-native-webview/MixedContentVideoDemo';
// import App from './TapMaxDistPage.tsx';
// import App2 from "./src/react-native-gesture-handler/vmall/App1.tsx";
// import App2 from "./src/react-native-gesture-handler/vmall/PanOverScrollViewDemo.tsx";

// 复现 cppcrash-20261213173926（0x160，根因：destroy 毒化 TurboModule ctx）。
//
// 机制（源码级闭环，与线上堆栈逐帧一致）：
//   TurboModuleFactory 构建模块 ctx 时 `.instance = instance.lock()`
//   （TurboModuleFactory.cpp:66-69）。instance 是 SafeWeak，其 lock() 在
//   markSelfAboutToDestroyed() 的 flag 置位后返回 nullptr（RNInstance.h:82-90）
//   → ctx.instance = 空 weak → 永久 null（实例对象此时仍存活，refcount≥1，
//   不需要僵尸循环/引用环）。
//   时序：bundle eval（本身是 RuntimeScheduler script task，对应线上栈
//   Task::execute←executeTask←runEventLoopTick←runEventLoop←
//   EventLoopTaskRunner::executeTask←uv__async_io）在 JS 线程执行中
//   → 主线程 pop → RNInstance.onDestroy → onDestroyRNInstance（RNOHAppNapiBridge
//   :442）：map 摘除 + flag 置位；ref-drop 任务排进 JS 队列，在 eval 任务后面
//   → eval 继续执行到 require('react-native-reanimated')：此刻工厂才创建
//     ReanimatedModule，ctx.instance 已被毒化为空 weak
//   → reanimated JS init 调 installTurboModule → workletsModule() lambda：
//     instance.lock()=null → 返回 nullptr → ReanimatedModule.cpp:191 未判空
//   → SIGSEGV@0x160（librnoh_worklets.so getWorkletsModuleProxy+0，this=x0=0）。
//
// 忙等 3s：让 eval 任务横跨整个销毁链（NativeLoop pop 在 push 后 500-1300ms，
// ArkTS onDestroy 实测 137-1152ms → flag 必然落在忙等窗口内）。
// 不改注册方式（无 named worklets import，避免 0x28 启动竞态噪音）、不改库源码。
AppRegistry.registerComponent(appName, () => () => null);
let sink = 0;
const t0 = Date.now();
while (Date.now() - t0 < 3000) sink = (sink + 1) | 0; // 同步忙等，eval task 不结束
console.error(`[lazy1217] eval busy done sink=${sink} dt=${Date.now() - t0}ms`);
require('react-native-reanimated'); // 懒 require：flag 置位后才创建模块 → 毒化 ctx
console.error('[lazy1217] reanimated required without crash (flag not set yet?)');
try {
  TurboModuleRegistry.get('ReanimatedModule').installTurboModule();
  console.error('[lazy1217] manual probe ok (no crash)');
} catch (e) {
  console.error(`[lazy1217] probe threw ${e}`);
}
