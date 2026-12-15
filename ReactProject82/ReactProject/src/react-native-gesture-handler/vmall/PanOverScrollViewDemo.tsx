import React, { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView, State } from 'react-native-gesture-handler';
import VPanGestureHandler from './VPanGestureHandler';

const stateName = (s: any) => State[s] ?? String(s);

const ROWS = Array.from({ length: 10 });

/**
 * vmall carNewSelect index.tsx:368 结构复刻（hm 分支）：
 *   GestureHandlerRootView
 *     > VPanGestureHandler = PanGestureHandler > Animated.View(style 100%x100%)
 *       > [调试红块 200x200（index.tsx:374 开发自加）, ScrollView]
 *
 * 保留的关键行为：
 *  - activeOffsetY ±20，手势只走 onGestureEvent（index.tsx:287）
 *  - scrollEnabled = isPullUp：未拉起时禁滚"只接收手势"（index.tsx:341）——即反馈的"手势无法响应"场景
 *  - translationY ±40 阈值 + scrollTop/eventStartScrollTop 判断（index.tsx:296）
 *  - bounces=false（hm 分支 bounces={!platform.isHarmony}）
 * 未复刻：TabView 切页容器、overallAnim(useNativeDriver) 位移动画、头图区第二个
 *  VPanGestureHandler（renderTabImageView:882，单 handler 不复现时可再加它做对照）。
 * 复现前提（同目录 App.tsx 的教训）：ScrollView 内容必须超出一屏，否则无滚动竞争、不复现。
 * 抓日志：hdc shell "uitest uiInput swipe 540 700 540 1300 800"，
 *  再 hdc shell "hilog -x" | grep -E "RNGH|chy"，
 *  对照 output.txt 的故障签名：UNDETERMINED -> BEGAN -> CANCELLED(cancelled=1)，js 侧 0->2->3。
 */
export default function PanOverScrollViewDemo() {
  const [isPullUp, setIsPullUp] = useState(false);
  const [status, setStatus] = useState('暂无手势：在红块或列表上竖直拖动');
  const [scrollTopUi, setScrollTopUi] = useState(0);
  const scrollTop = useRef(0);
  const eventStartScrollTop = useRef(0);

  // index.tsx:307 onScroll：记录滚动位置
  const onScroll = (e: any) => {
    scrollTop.current = e?.nativeEvent?.contentOffset?.y || 0;
    setScrollTopUi(Math.round(scrollTop.current));
  };

  // index.tsx:212 animToTab：这里只切换 isPullUp（即 scrollEnabled 开关）
  const animToTab = (shouldUp: boolean) => {
    if (shouldUp === isPullUp) {
      return;
    }
    console.info(`chy animToTab -> ${shouldUp ? 'pull-up' : 'collapse'} scrollTop=${scrollTop.current.toFixed(1)}`);
    setIsPullUp(shouldUp);
    setStatus(`animToTab -> ${shouldUp ? '拉起，scrollEnabled=true' : '收起，scrollEnabled=false'}`);
  };

  // index.tsx:287 onGestureEvent：主页面滑动手势
  const onGestureEvent = (e: any) => {
    const { translationY, state } = e.nativeEvent;
    console.info(`chy onGestureEvent ty=${translationY?.toFixed(1)} state=${state}`);
    setStatus(`onGestureEvent ty=${translationY?.toFixed(1)}`);

    // 手势开始状态（原注释：onGestureEvent 中仅 mp 端会为 2）
    if (state === 2) {
      eventStartScrollTop.current = scrollTop.current;
    }

    if (translationY <= -40) {
      animToTab(true);
    } else if (
      translationY >= 40 &&
      // 若手势拖动，但滚动区域未触发位置更新，则可触发下滑动画
      (scrollTop.current < 10 || eventStartScrollTop.current === scrollTop.current)
    ) {
      animToTab(false);
    }
  };

  const onHandlerStateChange = (e: any) => {
    const { oldState, state } = e.nativeEvent;
    console.info(`chy state ${oldState} -> ${state} (${stateName(state)})`);
    setStatus(`state ${stateName(oldState)} -> ${stateName(state)}`);
  };

  // index.tsx:341：应该拉起的 tab 未拉起时不允许滚动，只接收手势
  const scrollEnabled = isPullUp;

  return (
    <GestureHandlerRootView style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>index.tsx:368 复刻：Pan > Animated.View > ScrollView</Text>
        <Text style={styles.statusText}>
          isPullUp={String(isPullUp)} scrollEnabled={String(scrollEnabled)} scrollTop={scrollTopUi}
        </Text>
        <Text style={styles.statusText}>{status}</Text>
      </View>
      <VPanGestureHandler
        style={styles.gestureContainer}
        activeOffsetY={[-20, 20]}
        onGestureEvent={onGestureEvent}
        onHandlerStateChange={onHandlerStateChange}
      >
        {/* index.tsx:374 开发自加的调试红块：不参与滚动的手势落点 */}
        <View style={styles.debugRed}>
          <Text style={styles.debugText}>调试红块 200x200{'\n'}（纯手势区，无滚动）</Text>
        </View>
        <ScrollView
          bounces={false}
          scrollEnabled={scrollEnabled}
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          onScroll={onScroll}
        >
          {ROWS.map((_, i) => (
            <View key={i} style={[styles.row, i % 2 === 1 && styles.rowAlt]}>
              <Text style={styles.rowText}>配置项 {i + 1}</Text>
            </View>
          ))}
        </ScrollView>
      </VPanGestureHandler>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingTop: 12,
    paddingBottom: 8,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  statusText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  gestureContainer: {
    flex: 1,
    width: '100%',
  },
  debugRed: {
    width: 200,
    height: 200,
    backgroundColor: 'red',
    justifyContent: 'center',
    alignItems: 'center',
  },
  debugText: {
    color: '#fff',
    fontSize: 12,
    textAlign: 'center',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    minHeight: '100%',
  },
  row: {
    width: '100%',
    height: 120,
    marginBottom: 8,
    borderRadius: 8,
    backgroundColor: '#dff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowAlt: {
    backgroundColor: '#ffd',
  },
  rowText: {
    fontSize: 14,
    color: '#333',
  },
});
