/**
 * 知乎 CppCrash 复现 demo v3 (2026-11-21 com.zhihu.hmos, libhermes SEGV@0xc0)
 *
 * 机制：reanimated 的 UI worklet HermesRuntime 是单线程设计，却会被两线程无互斥并发驱动：
 *   - MAIN 线程：任意组件事件 → ReanimatedModule 事件监听(fallthrough 分支，不限 topOn*)
 *     → handleRawEvent → payloadFactory 在 UI runtime 上做 valueFromDynamic
 *     (RN0.72 分支无条件执行，每事件 ~10 次 createPropNameID/createString = GCScope 压弹)
 *   - JS 线程：首次 require('react-native-reanimated') → installTurboModule(挂 listener)
 *     之后 installValueUnpacker 在 UI runtime 上 evaluateJavaScript(带 20000 次唯一键
 *     intern 的 hammer，每次 intern = allocateDynamicString 内一个 GCScope)
 * 两线程 GCScope push/pop 竞态 → topGCScope_ 链损坏(NULL) → MAIN 下一次 handle 分配
 * 空指针解引用 → SIGSEGV(FAULTADDR 0xc0 = GCScope::next_ 偏移)。
 *
 * v3 关键修正：install 是同步 require，会阻塞 JS 线程 → 由 JS(setInterval 挂图)驱动的
 * 事件风暴在 eval 窗口内必然停摆(窗口内没有新事件)。改用 ArkUI 原生动量滚动：
 * 自动化 swipe 一次，ScrollView 在无 JS 参与下持续发 topScroll → 每个事件都在 MAIN
 * 上触发 payloadFactory，滚动惯性(~1s, 60Hz)完全覆盖 install+eval 窗口。
 */
import React, {useCallback, useEffect, useState} from 'react';
import {Image, ScrollView, Text, TurboModuleRegistry, View} from 'react-native';

const SLOTS = 60;
// 长 query → onLoad 事件 payload 里的 uri 在 UI runtime 上做长字符串 intern，
// 与知乎崩溃点(IdentifierTable::getSymbolID)同款路径，单事件窗口更大。
const PAD = 'p'.repeat(3072);
const BASE =
  'http://localhost:8081/assets/src/zhihu/1126crash-handleRawEvent/demo/tiny.png';

let installAttempted = false;
// install 窗口观测：JS 侧事件到达计数（beat 滞后，仅作风暴活性证据）
let evCount = 0;

export default function ZhihuCrashRepro() {
  const [cycle, setCycle] = useState(0);
  const [phase, setPhase] = useState('① swipe 触发原生滚动 × 600ms 后 install');

  // 风暴辅助（install 前后增加事件密度；eval 窗口内靠原生滚动接力）
  useEffect(() => {
    const t = setInterval(() => setCycle((c) => c + 1), 400);
    return () => clearInterval(t);
  }, []);

  // JS 侧：600ms 后 require reanimated → 与 MAIN 原生滚动事件并发进入同一 runtime。
  useEffect(() => {
    let TM: any;
    try {
      TM = TurboModuleRegistry.get('ReanimatedModule');
    } catch (e) {
      TM = 'THREW:' + String(e).slice(0, 80);
    }
    console.log(
      '[repro] ReanimatedTM=' +
        (TM ? 'obj' : String(TM)) +
        ' install=' +
        (TM && TM.installTurboModule ? typeof TM.installTurboModule : '-') +
        ' proxy=' +
        ((global as any).__reanimatedModuleProxy !== undefined),
    );
    console.log(
      '[repro] mount proxy=' +
        ((global as any).__reanimatedModuleProxy !== undefined) +
        ' ver=' +
        (global as any)._REANIMATED_VERSION_JS,
    );
    const t = setTimeout(() => {
      if (installAttempted) {
        return;
      }
      installAttempted = true;
      const t0 = Date.now();
      setPhase('② JS 线程安装 reanimated(install 窗口)…');
      console.log('[repro] install start');
      let R: any;
      let usedFallback = false;
      try {
        R = require('react-native-reanimated');
      } catch (e1) {
        console.log('[repro] primary threw: ' + String(e1).slice(0, 120));
        try {
          R = require('@react-native-ohos/react-native-reanimated');
          usedFallback = true;
        } catch (e2) {
          console.log('[repro] fallback threw: ' + String(e2).slice(0, 120));
          setPhase('require 失败');
          return;
        }
      }
      // 关键：reanimated 入口是 lazy-export 包装，require 本身不触发模块体求值。
      // 访问导出才真正求值 → new NativeReanimated() → installTurboModule(挂
      // listener) → installValueUnpacker(hammer eval) —— 竞态窗口在此刻打开。
      let touch = '?';
      try {
        console.log('[repro] export keys: ' + Object.keys(R).slice(0, 18).join('|'));
        touch =
          typeof R.useSharedValue + ',' + typeof R.withTiming + ',' + typeof R.runOnUI;
      } catch (e) {
        console.log(
          '[repro] touch threw: ' +
            (e && e.stack ? e.stack.slice(0, 600) : String(e).slice(0, 200)),
        );
      }
      const dt = Date.now() - t0;
      console.log(
        '[repro] install done dt=' +
          dt +
          'ms fallback=' +
          usedFallback +
          ' exports=' +
          touch +
          ' proxy=' +
          ((global as any).__reanimatedModuleProxy !== undefined) +
          ' evSinceStart=' +
          evCount,
      );
      // 走到这里没崩 → 本轮窗口错过；退出重进换新 RNInstance 重试。
      setPhase('③ 本轮未命中(dt=' + dt + 'ms)，退出重进重试');
    }, 600);
    return () => clearTimeout(t);
  }, []);

  const onImg = useCallback(() => {
    evCount += 1;
  }, []);

  return (
    <ScrollView style={{flex: 1, backgroundColor: '#111'}}>
      <View style={{paddingTop: 48, paddingHorizontal: 12}}>
        <Text style={{color: '#fff', fontSize: 12, lineHeight: 18}}>
          知乎 crash 复现 v3: ArkUI 原生滚动事件流 × JS 线程 install eval{'\n'}
          cycle={cycle}{'\n'}{phase}
        </Text>
        <View style={{flexDirection: 'row', flexWrap: 'wrap', marginTop: 12}}>
          {Array.from({length: SLOTS}, (_, i) => (
            <Image
              key={`${i}-${cycle}`}
              source={{uri: `${BASE}?c=${cycle}-${i}&pad=${PAD}`}}
              style={{width: 24, height: 24, margin: 2}}
              onLoad={onImg}
              onLoadEnd={onImg}
              onError={onImg}
            />
          ))}
        </View>
        {Array.from({length: 120}, (_, i) => (
          <Text
            key={'r' + i}
            style={{color: '#999', fontSize: 14, lineHeight: 40, paddingLeft: 12}}>
            row {i} — momentum scroll me
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}
