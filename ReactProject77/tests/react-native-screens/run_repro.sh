#!/bin/bash
# 滴滴 RNSScreenStack 白屏问题复现脚本（自适应时序版）
# 1. 冷启动 app → Index 页
# 2. 点击"通过RNApp打开RN应用"
# 3. 轮询 hilog 等 "[ScreensRepro] aboutToAppear start"（RNSScreenStack 初始化开始，进入 3s 窗口）
# 4. +0.15s 按 HOME（后台中：订阅已注册、首屏 INSERT 尚未提交）
# 5. 等待窗口结束（后台中完成 INSERT 与 aboutToAppear 继续执行）
# 6. 返回前台，采集 hilog / 截图 / 节点树

APP=com.example.fabric77
OUT=$(dirname "$0")/repro_out
mkdir -p "$OUT"

echo "== 1. 冷启动 app"
hdc shell "aa force-stop $APP" >/dev/null 2>&1 || true
sleep 1
hdc shell aa start -a EntryAbility -b $APP >/dev/null
sleep 2.5

echo "== 2. 清空日志并点击 RNApp 按钮"
hdc shell hilog -r >/dev/null 2>&1 || true
hdc shell uitest uiInput click 608 1100

echo "== 3. 等待 RNSScreenStack.aboutToAppear 启动（进入插桩窗口）"
FOUND=""
for i in $(seq 1 300); do
  if hdc shell "hilog -z 400" 2>/dev/null | grep -aq "aboutToAppear start"; then
    FOUND=yes
    break
  fi
  sleep 0.05
done
if [ -z "$FOUND" ]; then
  echo "!! 未等到 aboutToAppear start，中止"
  exit 1
fi
echo "   aboutToAppear 已启动"

echo "== 4. +0.15s 按 HOME 切后台（首屏 INSERT 提交前）"
sleep 0.15
hdc shell uitest uiInput keyEvent Home

echo "== 5. 后台停留 5s（覆盖：2.5s 首屏 INSERT + 3s 窗口结束）"
sleep 5

echo "== 6. 返回前台"
hdc shell aa start -a EntryAbility -b $APP >/dev/null
sleep 3

echo "== 7. 采集证据"
hdc shell "hilog -z 9000" > "$OUT/hilog.txt" 2>/dev/null
hdc shell snapshot_display -f /data/local/tmp/repro.jpeg >/dev/null 2>&1
hdc file recv /data/local/tmp/repro.jpeg "$OUT/repro.jpeg" >/dev/null 2>&1
hdc shell uitest dumpLayout -p /data/local/tmp/repro_layout.json >/dev/null 2>&1
hdc file recv /data/local/tmp/repro_layout.json "$OUT/repro_layout.json" >/dev/null 2>&1

echo "== 8. 关键日志"
grep -a "ScreensRepro" "$OUT/hilog.txt" | sed 's/^.*JSAPP: //'
echo "== 输出目录: $OUT"
