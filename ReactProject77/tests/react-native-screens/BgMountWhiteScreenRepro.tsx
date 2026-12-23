/**
 * 复现滴滴车主问题：首屏挂载期间切换前后台，RNSScreenStack 漏掉首次入栈，行中页持续白屏。
 *
 * 场景还原（对照真机报告，不经过 react-navigation，直接使用 react-native-screens 的
 * ScreenStack/ScreenStackItem，与 @react-navigation/native-stack 内部渲染一致）：
 *  1. 冷启动进入 RN（模拟 DRN 容器加载）。
 *  2. 行中订单恢复：先渲染空的 ScreenStack（无子节点），
 *     订单缓存异步读取完成后才插入首个页面（模拟地图/乘客卡/底部操作区）。
 *  3. 首屏挂载期间快速切到桌面再返回 → 偶发白屏。
 */
import React, {useEffect, useState} from 'react';
import {Text, View, TouchableOpacity, StyleSheet} from 'react-native';
import {ScreenStack, ScreenStackItem} from 'react-native-screens';

// 模拟订单缓存读取耗时（真机为异步 IO + 业务处理）
const ORDER_CACHE_LOAD_MS = 1200;

function OrderScreen({onPush}: {onPush: () => void}) {
  return (
    <View style={styles.page}>
      {/* 顶部状态区 */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>行中订单（首屏 A）</Text>
        <Text style={styles.headerSub}>screenId: order</Text>
      </View>
      {/* 地图占位 */}
      <View style={styles.map}>
        <Text style={styles.mapText}>地图区域</Text>
      </View>
      {/* 乘客卡 */}
      <View style={styles.card}>
        <Text style={styles.cardText}>乘客卡：张师傅 → 机场 T3</Text>
      </View>
      {/* 底部操作区 */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerBtn} onPress={onPush}>
          <Text style={styles.footerBtnText}>push 第二个页面</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function DetailScreen({onPop}: {onPop: () => void}) {
  return (
    <View style={styles.detail}>
      <Text style={styles.headerTitle}>第二个页面（Detail）</Text>
      <TouchableOpacity style={[styles.footerBtn, styles.ghost]} onPress={onPop}>
        <Text style={styles.ghostText}>pop 返回</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function App() {
  const [screens, setScreens] = useState<string[]>([]);

  useEffect(() => {
    console.log(`[OrderSim] start, will mount first screen in ${ORDER_CACHE_LOAD_MS}ms`);
    const timer = setTimeout(() => {
      console.log('[OrderSim] order cache loaded, inserting first screen (order)');
      setScreens(['order']);
    }, ORDER_CACHE_LOAD_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <ScreenStack style={styles.container}>
      {screens.map((name, index) => {
        const isTop = index === screens.length - 1;
        return (
          <ScreenStackItem
            key={name}
            screenId={name}
            activityState={isTop ? 2 : 1}
            style={StyleSheet.absoluteFill}>
            {name === 'order' ? (
              <OrderScreen onPush={() => setScreens(['order', 'detail'])} />
            ) : (
              <DetailScreen onPop={() => setScreens(['order'])} />
            )}
          </ScreenStackItem>
        );
      })}
    </ScreenStack>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  page: {flex: 1, backgroundColor: '#fff'},
  header: {backgroundColor: '#1B365D', padding: 14, paddingTop: 40},
  headerTitle: {color: '#fff', fontSize: 20, fontWeight: '700'},
  headerSub: {color: '#cdd6e4', fontSize: 12, marginTop: 4},
  map: {flex: 1, backgroundColor: '#dfe8d8', alignItems: 'center', justifyContent: 'center'},
  mapText: {color: '#4a6b3a', fontSize: 26, fontWeight: '700'},
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginBottom: 8,
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e3e8ef',
  },
  cardText: {color: '#1B365D', fontSize: 16, fontWeight: '600'},
  footer: {flexDirection: 'row', padding: 12, gap: 10, borderTopWidth: 1, borderColor: '#e3e8ef'},
  footerBtn: {flex: 1, backgroundColor: '#1B365D', borderRadius: 8, paddingVertical: 14, alignItems: 'center'},
  ghost: {backgroundColor: '#eef2f7'},
  ghostText: {color: '#1B365D', fontSize: 15, fontWeight: '600'},
  footerBtnText: {color: '#fff', fontSize: 15, fontWeight: '600'},
  detail: {flex: 1, backgroundColor: '#f7f3e8', alignItems: 'center', paddingTop: 80, gap: 16},
});
