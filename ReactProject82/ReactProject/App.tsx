/**
 * Copyright (c) 2024 Huawei Technologies Co., Ltd.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE-MIT file in the root directory of this source tree.
 */


import React from 'react';
import { StyleSheet } from 'react-native';
// import FlashListCrashRepro from './src/flash-list/CrashReproDemo'
// import ViewportOffsetDemo from './src/ViewportOffsetDemo'
// import PanGestureCallbacksDemo from './src/vmall/PanGestureCallbacksDemo'
// import MaskedViewDemo from './src/react-native-masked-view/Demo'
// import PanOverScrollViewDemo from './src/react-native-gesture-handler/vmall/PanOverScrollViewDemo'
// 复现 cppcrash-20261213173926（librnoh_worklets.so getWorkletsModuleProxy 空指针）
import CrashRepro1215 from './src/react-native-reanimated/kewosi/1215/CrashRepro1215'

// 测试用例
const App = () => {
  return (
    // <FlashListCrashRepro />
    // <ViewportOffsetDemo />
    // <PanGestureCallbacksDemo />
    // <MaskedViewDemo />
    // <PanOverScrollViewDemo />
    <CrashRepro1215 />
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    backgroundColor: 'green',
    color: 'white',
    fontSize: 20,
    padding: 8,
    textAlign: 'center'
  }
});

export default App;
