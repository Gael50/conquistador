#!/usr/bin/env python3
import json, sys, re

BLOCKED = [
    r'\brm\s+-rf\s+[/\\]$',
    r'\bformat\b.*\b[A-Z]:\b',
    r'\bdel\s+/[sS]\s+/[qQ]',
    r'\brd\s+/[sS]\s+/[qQ]',
    r'>\s*/dev/sda',
    r'\bshutdown\b',
    r'\bmkfs\b',
]

try:
    data = json.loads(sys.stdin.read() or '{}')
    cmd = data.get("tool_input", {}).get("command", "")
    for p in BLOCKED:
        if re.search(p, cmd, re.IGNORECASE):
            print(f"BLOCKED: {p}", file=sys.stderr)
            sys.exit(2)
    print("OK", file=sys.stderr)
except Exception as e:
    print(f"hook-error: {e}", file=sys.stderr)

sys.exit(0)
