#!/bin/zsh
# 知乎 CppCrash 复现循环 round 5（验证命中率）：hammer 200000 + SLOTS 60，
# 10 轮量化 crash 命中率，每轮 force-stop 重启，pid 消失 = CRASH。
D="/Users/chenhaoyue/Documents/code/RNThridParty/FabricComponentSample/ReactProject/src/zhihu/1126crash-handleRawEvent/demo"
LOG="$D/repro-loop5.log"
: > "$LOG"
CRASH=0
for i in $(seq 1 10); do
  echo "$(date +%H:%M:%S) round=$i restart" >> "$LOG"
  hdc shell "aa force-stop com.example.fabric72" >/dev/null 2>&1
  sleep 1
  hdc shell "aa start -b com.example.fabric72 -a EntryAbility" >/dev/null 2>&1
  sleep 5.5
  hdc shell uitest uiInput click 609 1100 >/dev/null 2>&1
  sleep 2
  hdc shell uitest uiInput swipe 620 1900 620 400 >/dev/null 2>&1
  sleep 1.2
  hdc shell uitest uiInput swipe 620 1900 620 400 >/dev/null 2>&1
  sleep 1.2
  hdc shell uitest uiInput swipe 620 1900 620 400 >/dev/null 2>&1
  sleep 1.2
  hdc shell uitest uiInput swipe 620 1900 620 400 >/dev/null 2>&1
  sleep 6
  PID=$(hdc shell pidof com.example.fabric72 | tr -d '\r\n')
  echo "$(date +%H:%M:%S) round=$i pid=[$PID]" >> "$LOG"
  if [ -z "$PID" ]; then
    echo "=== CRASH at round $i ===" >> "$LOG"
    CRASH=$((CRASH+1))
    # 崩溃后多等几秒让 hilog 收录 exit_msg，再进入下一轮
    sleep 4
  fi
done
echo "loop done CRASH_COUNT=$CRASH/10 $(date +%H:%M:%S)" >> "$LOG"
