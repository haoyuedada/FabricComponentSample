/**
 * 复现 reanimated PropsRegistry::removableShadowNodes_ 数据竞争（didi crash1/crash2）：
 *
 *  - JS 线程（RNOH_JS）：Animated 组件卸载 → componentWillUnmount
 *    → markNodeAsRemovable(shadowNodeWrapper) → 无锁写 unordered_map（crash2 崩溃侧）
 *  - 主线程：mount pass 尾部 reportMount → shadowTreeDidMount → handleNodeRemovals
 *    → 持锁遍历 + erase 同一个 map（crash1 崩溃侧）
 *
 * v7 策略（直接驱动 JS 侧写入者）：
 *  - 阶段 1（前 20s）：自然 React churn（key 轮换卸载 24 个 Animated.View/tick）
 *    生成 mount pass，作为主线程侧遍历窗口来源
 *  - 阶段 2：用 reanimated 自己的公开 JSI 入口 markNodeAsRemovable / unmarkNodeAsRemovable
 *    （与生产代码 componentWillUnmount 调用的是同一函数）对 24 个真实存活视图
 *    高频 mark（插入，越过桶阈值触发 rehash）+ unmark（erase，释放 map 节点）。
 *    JS 侧无锁写与主线程持锁遍历的结构性重叠由此保证。
 */
import React, {useEffect, useRef, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Animated from 'react-native-reanimated';
// 直连 native JSI 入口：NativeReanimated 内部就是 global.__reanimatedModuleProxy
// （ReanimatedModuleProxy.cpp 安装），与 core.ts 的 markNodeAsRemovable 落到同一 C++ 函数。
// wrapper/tag 提取内联复刻 fabricUtils 的 Fabric 路径：
// _internalInstanceHandle.stateNode.node / __nativeTag。

const MARK_SIZE = 24;
const CLOG_TEXTS = 150;
const INTERVAL_MS = 1;
const POOL_SIZE = 60;

const CLOG_BASE = Array.from({length: CLOG_TEXTS}, (_, i) =>
  `row ${i} · `.repeat(4),
);

export default function RemovableRaceRepro() {
  console.log("chy sfsdf [RACE-DBG]")
  const [group, setGroup] = useState(0);
  const [ticks, setTicks] = useState(0);
  const [manualCycles, setManualCycles] = useState(0);
  const [startedAt] = useState(() => Date.now());
  const pool = useRef<(any | null)[]>([]);

  // 阶段 1：自然 churn —— 生成 mount pass（主线程 handleNodeRemovals 窗口）
  useEffect(() => {
    const id = setInterval(() => {
      setGroup(g => (g + 1) % 2);
      setTicks(t => t + 1);
    }, INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  // 阶段 2：直接驱动 JS 侧无锁写入（插入越过桶阈值 → rehash；erase 释放 map 节点）。
  // 不做每周期 setState（会引发渲染风暴拖垮 JS 线程），计数走 ref，展示按 1Hz 采样。
  const manualCountRef = useRef(0);
  useEffect(() => {
    const id = setInterval(() => {
      const proxy = (global as any).__reanimatedModuleProxy;
      if (!proxy) {
        return;
      }
      const infos: any[] = [];
      let dbgOnce = (global as any).__raceDbg !== true;
      (global as any).__raceDbg = true;
      for (const host of pool.current) {
        if (host == null) {
          continue;
        }
        if (dbgOnce) {
          console.log(
            `[RACE-DBG] ih=${String(!!host.__internalInstanceHandle)} ` +
              `sn=${String(!!host.__internalInstanceHandle?.stateNode)} ` +
              `node=${String(!!host.__internalInstanceHandle?.stateNode?.node)} ` +
              `nTag=${String(host.__nativeTag)}`,
          );
          dbgOnce = false;
        }
        // ref 拿到的是 host instance（同 findHostInstance 的结果）；
        // wrapper/tag 提取复刻 fabricUtils 的 Fabric 路径（RN 0.77 双下划线字段）
        let info = host.__raceInfo;
        if (!info) {
          const ih =
            host.__internalInstanceHandle ?? host._internalInstanceHandle;
          const wrapper = ih?.stateNode?.node;
          const tag =
            typeof host.__nativeTag === 'number'
              ? host.__nativeTag
              : host._nativeTag;
          if (wrapper && typeof tag === 'number') {
            info = host.__raceInfo = {wrapper, tag};
          }
        }
        if (info) {
          infos.push(info);
        }
      }
      if (infos.length === 0) {
        return;
      }
      for (const info of infos) {
        proxy.markNodeAsRemovable(info.wrapper);
      }
      for (const info of infos) {
        proxy.unmarkNodeAsRemovable(info.tag);
      }
      manualCountRef.current += 1;
    }, 1);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setManualCycles(manualCountRef.current);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const seconds = ((Date.now() - startedAt) / 1000).toFixed(0);
  const phase = manualCycles === 0 ? '1-natural' : '2-manual';

  return (
    <View style={styles.root}>
      <Text style={styles.status}>
        v7 {phase} · {seconds}s · ticks={ticks} · manual={manualCycles}×{POOL_SIZE}
      </Text>
      {/* 静态池：永不卸载的 Animated.View，提供稳定的 shadowNodeWrapper/viewTag */}
      <View style={styles.grid}>
        {Array.from({length: POOL_SIZE}, (_, i) => (
          <Animated.View
            key={`pool${i}`}
            ref={el => {
              pool.current[i] = el;
            }}
            style={styles.poolBox}
          />
        ))}
      </View>
      <View style={styles.grid}>
        {Array.from({length: MARK_SIZE}, (_, i) => (
          <Animated.View
            key={`${group === 0 ? 'a' : 'b'}${i}`}
            style={[
              styles.box,
              {backgroundColor: `hsl(${(i * 30 + group * 180) % 360}, 70%, 60%)`},
            ]}
          />
        ))}
      </View>
      <View style={styles.clog}>
        {CLOG_BASE.map((base, i) => (
          <Text key={i} style={styles.clogText} numberOfLines={1}>
            {base + ticks}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#10151c', paddingTop: 40},
  status: {color: '#e6e6e6', fontSize: 12, textAlign: 'center', marginBottom: 8},
  grid: {flexDirection: 'row', flexWrap: 'wrap', height: 60},
  poolBox: {width: 10, height: 10, margin: 1, borderRadius: 2, backgroundColor: '#2c3e50'},
  box: {width: 24, height: 24, margin: 2, borderRadius: 4},
  clog: {flex: 1},
  clogText: {color: '#8a93a3', fontSize: 11},
});
