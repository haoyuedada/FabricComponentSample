#!/bin/zsh
# 知乎 CppCrash 复现循环 round 4（放大版）：hammer 50000（窗口 ~683ms）+ SLOTS 30，
# swipe×4 覆盖 install 窗口 + 后窗引爆期，每轮 force-stop 重启，pid 消失 = CRASH。
D="/Users/chenhaoyue/Documents/code/RNThridParty/FabricComponentSample/ReactProject/src/zhihu/1126crash-handleRawEvent/demo"
LOG="$D/repro-loop4.log"
: > "$LOG"
CRASH=0
for i in $(seq 1 60); do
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
    CRASH=1
    break
  fi
done
echo "loop done CRASH=$CRASH $(date +%H:%M:%S)" >> "$LOG"
