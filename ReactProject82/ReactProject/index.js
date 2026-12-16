/**
 * Copyright (c) 2024 Huawei Technologies Co., Ltd.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE-MIT file in the root directory of this source tree.
 *
 * @format
 */

import { AppRegistry } from 'react-native';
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
// import App2 from "./src/react-native-gesture-handler/vmall/App.tsx";
// import App2 from "./src/react-native-gesture-handler/vmall/PanOverScrollViewDemo.tsx";
import App1 from "./src/react-native-gesture-handler/vmall/App1.tsx";

AppRegistry.registerComponent(appName, () => App1);
// AppRegistry.registerComponent("CarDetail", () => App);

