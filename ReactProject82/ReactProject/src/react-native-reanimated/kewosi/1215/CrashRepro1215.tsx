/**
 * 复现线上 cppcrash：com.eco.global.hap 2026-12-13 17:39:26（librnoh_worklets.so）
 *
 * 崩溃链（与 faultlog 一致）：
 *   JS bundle 加载 → ReanimatedModule.installTurboModule() 原生调用
 *   → rnoh::installTurboModule (#02, librnoh_reanimated.so)
 *   → rnoh::ReanimatedModule::installTurboModule (#01)
 *   → getTurboModule<WorkletsModule>("WorkletsModule") 返回 null（worklets 未注册）
 *   → workletsModule()->getWorkletsModuleProxy() 以 this=nullptr 读成员（偏移 0x160）
 *   → SIGSEGV(SEGV_MAPERR)@0x160 (#00, librnoh_worklets.so)
 *
 * 前置条件（本 demo 已改）：PackageProvider.cpp / RNPackagesFactory.ets
 * 均已移除 worklets 注册，reanimated 保留。
 *
 * 注意：本调用发生在模块加载阶段（与故障 app 相同，崩溃于 runJSBundle 期间），
 * 页面渲染前即崩溃，无需任何用户交互。
 */
import { TurboModuleRegistry } from 'react-native';

// 等价于 reanimated JS 侧 NativeReanimatedModule 构造中的原生调用：
//   ReanimatedTurboModule.installTurboModule()
const ReanimatedModule = TurboModuleRegistry.get('ReanimatedModule') as any;
ReanimatedModule?.installTurboModule();

export default function CrashRepro1215() {
  return null;
}
