/**
 * 补丁 v3 验证页（2026-12-16）：installTurboModule 返回值契约 + JS 侧行为
 *
 * 验证目标：
 * ① 返回值契约：在 worklets/reanimated JS 初始化【之前】直接调用
 *    ReanimatedModule.installTurboModule()，JS 侧应收到 false（第二层守卫：
 *    WorkletsModule 存在但 proxy 未初始化）——打补丁前此处为 native 崩溃
 *    （fault_addr 0x28）或返回 true。
 * ② 真实 reanimated 使用：随后 require('react-native-reanimated') 走完整
 *    初始化链（worklets install → 成功 → reanimated install → 成功），
 *    动画应正常工作。若 native install 返回 false，JS 侧按设计应安装
 *    DummyReanimatedModuleProxy（动画静默 no-op、不抛错）。
 *
 * 形态二（移除 worklets 注册后重打包）：① 仍应返回 false（第一层守卫），
 * ② 的 require 链预期在 worklets JS init 处抛 WorkletsError——观察 JS 侧
 * 最终表现（进程存活、无 cppcrash）。
 */
import React, { useEffect } from 'react';
import { TurboModuleRegistry, Text, View, StyleSheet } from 'react-native';

// ① worklets JS init 之前的直接调用（第二层形态）
const ReanimatedModule = TurboModuleRegistry.get('ReanimatedModule') as any;
const directInstallResult: boolean | undefined = ReanimatedModule?.installTurboModule();
// 万一后续 JS 初始化异常导致页面不渲染，至少在 hilog/调试器留痕
(globalThis as any).__DIRECT_INSTALL_RESULT = String(directInstallResult);

// ② 真实 reanimated（require 写在 ① 之后：worklets init 现在才跑）
const Animated = require('react-native-reanimated').default;
const { useSharedValue, useAnimatedStyle, withTiming } = require('react-native-reanimated');

export default function DummyVerify1216() {
  const sv = useSharedValue(0);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: sv.value * 250 }],
  }));
  useEffect(() => {
    const t = setInterval(() => {
      sv.value = withTiming(sv.value === 0 ? 1 : 0, { duration: 1000 });
    }, 1300);
    return () => clearInterval(t);
  }, []);
  return (
    <View style={styles.c}>
      <Text style={styles.t}>direct install() → {String(directInstallResult)}</Text>
      <Text style={styles.t2}>
        上行应显示 false（返回值契约）；下方方块应持续左右移动（真实 reanimated 工作）
      </Text>
      <Animated.View style={[styles.box, style]} />
    </View>
  );
}

const styles = StyleSheet.create({
  c: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  t: { fontSize: 18, color: '#000', marginBottom: 12 },
  t2: { fontSize: 12, color: '#666', marginBottom: 40, textAlign: 'center', marginHorizontal: 24 },
  box: { width: 80, height: 80, backgroundColor: '#2b7bd6', borderRadius: 8 },
});
