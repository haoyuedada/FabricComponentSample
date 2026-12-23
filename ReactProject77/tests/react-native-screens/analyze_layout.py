#!/usr/bin/env python3
"""分析 uitest dumpLayout 输出：Navigation/NavDestination 节点与尺寸"""
import json, sys, re

path = sys.argv[1] if len(sys.argv) > 1 else '/private/var/folders/xg/713nw82d0s5g1814zl7zsgp40000gn/T/opencode/repro_out/repro_layout.json'
d = json.load(open(path))

nav_dests = []
navigations = []
counts = {}

def nodes(n, depth=0):
    a = n.get('attributes', {})
    t = a.get('type', '') or ''
    counts[t] = counts.get(t, 0) + 1
    if 'NavDestination' in t or 'NavigationContent' in t or t == 'Navigation' or 'Navigation' == t:
        (nav_dests if 'NavDestination' in t else navigations).append((t, a.get('bounds'), depth))
    for c in n.get('children', []) or []:
        nodes(c, depth + 1)

nodes(d)
print('NavDestination 节点数:', sum(1 for t in counts if 'NavDestination' in t and counts[t]) or 0)
for t in counts:
    if 'Nav' in t:
        print(f'  type={t!r} count={counts[t]}')
print('Navigation 类节点:', navigations[:5])
print('NavDestination 类节点:', nav_dests[:5])
# 统计所有含 Navigation 字样的类型
navish = {t: c for t, c in counts.items() if 'avigation' in (t or '')}
print('含 Navigation 的类型统计:', navish)
