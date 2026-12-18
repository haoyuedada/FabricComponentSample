/**
 * cppcrash-20261213173926（0x160）复现页 —— 无 surface 预加载实例的销毁竞态。
 *
 * 机制（源码级闭环，与线上堆栈逐帧一致）：
 *   1. 创建 RNInstance 但【不挂 RNSurface】（bundle 预加载形态，对应线上
 *      25.865 onNewWant 后创建、无 surface 的实例——线上尾部因此没有
 *      "Destroying instance"标记：该标记只在有 running surface 时打印）。
 *   2. runJSBundle：bundle eval 作为一个 RuntimeScheduler script task 在 JS
 *      线程执行（对应线上栈 #18-21 Task::execute←executeTask←
 *      runEventLoopTick←runEventLoop←EventLoopTaskRunner::executeTask）。
 *   3. eval 中 index.js 同步忙等 3s（阻塞该 task），期间本页 800ms 时调用
 *      inst.onDestroy()：RNInstance.onDestroy 的 surface 循环为空 → 无 await
 *      → napi onDestroyRNInstance（RNOHAppNapiBridge.cpp:444）【立即】执行：
 *      map 摘除 + markSelfAboutToDestroyed() flag 置位 + ref-drop 任务投 JS 队列
 *      （排在仍在跑的 eval 任务后面，实例 refcount≥1 仍存活）。
 *      ——对比：带 surface 的实例 stopSurface 要等 JS 线程任务（ArkUISurface::stop
 *      投 JS 线程，排 eval 后面），flag 永远落在 eval 之后，无法复现。
 *   4. eval 继续走到 require('react-native-reanimated')：TurboModuleFactory 此刻
 *      创建 ReanimatedModule，ctx.instance = SafeWeak.lock()（TurboModuleFactory
 *      .cpp:66-69）——flag 已置位 → 返回 nullptr → 空 weak → 永久 null。
 *   5. reanimated JS init 调 installTurboModule → workletsModule() lambda：
 *      instance.lock()=null → nullptr → ReanimatedModule.cpp:191 未判空
 *      → SIGSEGV@0x160（librnoh_worklets.so getWorkletsModuleProxy+0，this=x0=0）。
 */
import {
  RNInstanceOptions,
  RNOHCoreContext,
  AnyJSBundleProvider,
  MetroJSBundleProvider,
  TraceJSBundleProviderDecorator,
} from '@rnoh/react-native-openharmony';
import { createRNPackages } from '../RNPackagesFactory';

@Entry
@Component
struct PreloadCrash {
  @StorageLink('RNOHCoreContext') private rnohCoreContext: RNOHCoreContext | undefined = undefined;
  @State round: number = 0;

  aboutToAppear() {
    this.runOnce();
  }

  private async runOnce(): Promise<void> {
    this.round++;
    const options: RNInstanceOptions = {
      createRNPackages,
      enableNDKTextMeasuring: true,
      enableBackgroundExecutor: false,
      enableCAPIArchitecture: true,
      arkTsComponentNames: [],
    };
    const inst = await this.rnohCoreContext!.createAndRegisterRNInstance(options);
    // 无 surface：只跑 bundle eval，不挂 RNSurface
    inst.runJSBundle(new TraceJSBundleProviderDecorator(
      new AnyJSBundleProvider([new MetroJSBundleProvider()]),
      this.rnohCoreContext!.logger,
    )).catch((e: ESObject) => {
      console.error(`[preload] runJSBundle failed: ${e}`);
    });
    // 800ms 后销毁：无 surface → onDestroy 无 await → flag 立即置位（eval 仍在忙等）
    setTimeout(() => {
      console.error(`[preload] round ${this.round} destroy (no surface)`);
      this.rnohCoreContext!.destroyAndUnregisterRNInstance(inst);
    }, 800);
    // 未崩溃则 7s 后下一轮
    setTimeout(() => this.runOnce(), 7000);
  }

  build() {
    Column({ space: 12 }) {
      Text(`PRELOAD RACE round: ${this.round}`)
        .fontSize(22)
        .fontWeight(FontWeight.Bold)
      Text('无 surface 预加载实例销毁竞态 → 0x160')
        .fontSize(12)
        .fontColor('#666')
    }
    .width('100%')
    .height('100%')
    .justifyContent(FlexAlign.Center)
  }
}
