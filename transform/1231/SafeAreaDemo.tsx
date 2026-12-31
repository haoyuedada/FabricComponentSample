/**
 * [SAFEAREA_DEMO] 临时复现 Demo：鸿蒙折叠屏折叠/展开后 SafeAreaContext insets 不更新
 * 供框架团队（@react-native-ohos/react-native-safe-area-context）复现定位，调试完删除本文件
 *
 * v2：加 1s 定时器强制重渲染（否则折叠后组件不重渲、所有显示值都是首帧旧值）+
 *     Dimensions change 监听。判别点：折叠后 window 跟随变化而 insets 不变 = Provider 不重派发。
 */
import React, { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaInsetsContext } from 'react-native-safe-area-context';

export default function SafeAreaDemo() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    // 定时器强制重渲染：折叠后仍每秒重读 insets / Dimensions 的当前缓存值
    const timer = setInterval(() => setTick((t) => t + 1), 1000);
    // Dimensions 变化监听：证明 JS 侧能收到窗口变化事件（对照 SafeAreaProvider 收不到）
    const dimListener = Dimensions.addEventListener('change', ({ window }) => {
      console.log(`[SAFEAREA_DEMO] Dimensions change: ${window.width}x${window.height}`);
    });
    return () => {
      clearInterval(timer);
      dimListener.remove();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaInsetsContext.Consumer>
        {(insets) => {
          const win = Dimensions.get('window');
          const top = insets?.top ?? -1;
          const bottom = insets?.bottom ?? -1;
          console.log(`[SAFEAREA_DEMO] tick=${tick} top=${top} bottom=${bottom} win=${win.width}x${win.height}`);
          return (
            <View style={styles.container}>
              <Text style={styles.h1}>SafeArea insets 折叠屏复现 Demo</Text>
              <Text style={styles.row}>insets.top    = {String(top)}</Text>
              <Text style={styles.row}>insets.bottom = {String(bottom)}</Text>
              <Text style={styles.row}>window       = {win.width} x {win.height}</Text>
              <Text style={styles.row}>tick         = {tick}</Text>
              <Text style={styles.tip}>
                操作：大屏打开 → 折叠到小屏 → 观察上表。{'\n'}
                预期（修复后）：insets 随窗口变化重新派发。{'\n'}
                实际（当前版本）：tick 在走、window 在变，insets 保持挂载快照不变。
              </Text>
            </View>
          );
        }}
      </SafeAreaInsetsContext.Consumer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  h1: { fontSize: 20, fontWeight: 'bold', marginBottom: 24 },
  row: { fontSize: 16, lineHeight: 32 },
  tip: { fontSize: 13, color: '#888', marginTop: 32, lineHeight: 20, textAlign: 'center' },
});
