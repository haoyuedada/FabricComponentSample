import { ScrollView, View } from 'react-native';
import { PanGestureHandler, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';

// vmall 根因复现：pan(activeOffsetY ±20) 在普通 RN ScrollView 内。
// 注意：ScrollView 内容必须超过一屏，否则无滚动 → 系统 pan 不发起接管询问 → 不复现
// （这就是最初 demo"能滑动"的原因：当时内容只有一张卡）。
// 抓日志：hdc shell "uitest uiInput swipe 560 1000 560 500 800" 后 hdc shell "hilog -x" | grep RNGH
// 对照组改法见 gesture-handler 仓库 docs/vmall 手势无法滑动-无法复现/根因分析.md：
//  A 去掉 activeOffsetY*（默认 minDist=5）→ judge REJECT，pan 正常激活
//  B 外层换 RNGH ScrollView（不设 waitFor）→ 仍被取消：judge 会激活 wrapper，激活即取消竞争者
//  C RNGH ScrollView + waitFor={panRef} → judge "frames held"，pan 正常激活（伙伴可用规避）
export default function Repro() {
  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <ScrollView style={{flex: 1}}>
        <PanGestureHandler
          activeOffsetYStart={-20}
          activeOffsetYEnd={20}
          onGestureEvent={e => console.info(`chy event ty=${e.nativeEvent.translationY}`)}
          onHandlerStateChange={e => console.info(`chy state ${e.nativeEvent.oldState} -> ${e.nativeEvent.state}`)}>
          <Animated.View style={{width: 346, height: 564, backgroundColor: '#eee'}}>
            {/* vmall 同款：345.92x564.16 的卡片 */}
          </Animated.View>
        </PanGestureHandler>
        {Array.from({length: 8}).map((_, i) => (
          <View key={i} style={{width: 346, height: 564, backgroundColor: i % 2 ? '#ffd' : '#dff', marginBottom: 8}} />
        ))}
      </ScrollView>
    </GestureHandlerRootView>
  );
}
