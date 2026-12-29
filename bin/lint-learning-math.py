#!/usr/bin/env python3
"""
Flag inline math that kramdown will mangle in the Learning lessons.

Kramdown leaves $$...$$ blocks alone but treats inline \\( ... \\) math as
ordinary text, so two things break it:
  * an unescaped `|` inside inline math can turn the line into a table row;
  * two unescaped `_` in one paragraph can pair up into <em> and split the math;
  * a matrix row break `\\\\` loses one backslash and stops being a row break.
Write \\lvert ... \\rvert (or \\vert, \\|) instead of |, and \\_ instead of _,
and four backslashes for a row break.

Usage: python3 bin/lint-learning-math.py   (exit code 1 if anything is found)
"""
import pathlib
import re
import sys

INLINE = re.compile(r"\\\\\((.+?)\\\\\)", re.S)


def paragraphs(text):
    # Drop front matter, fenced code, display math and Liquid tags first.
    text = re.sub(r"\A---\n.*?\n---\n", "", text, flags=re.S)
    text = re.sub(r"```.*?```", "", text, flags=re.S)
    text = re.sub(r"\$\$.*?\$\$", "", text, flags=re.S)
    text = re.sub(r"\{%.*?%\}", "", text, flags=re.S)
    return re.split(r"\n\s*\n", text)


problems = []
for path in sorted(pathlib.Path("_learning").rglob("*.md")):
    for para in paragraphs(path.read_text(encoding="utf-8")):
        is_table = para.lstrip().startswith("|")
        bare_us = 0
        for m in INLINE.finditer(para):
            body = m.group(1)
            if not is_table and re.search(r"(?<!\\)\|", body):
                problems.append(f"{path}: unescaped | in inline math: \\({body}\\)")
            if re.search(r"(?<!\\)\\\\(?![\\{}|])", body):
                problems.append(f"{path}: row break needs four backslashes in inline math: \\({body}\\)")
            bare_us += len(re.findall(r"(?<!\\)_", body))
        if bare_us >= 2:
            snippet = " ".join(para.split())[:90]
            problems.append(f"{path}: {bare_us} unescaped _ in inline math in one paragraph: {snippet}...")

for p in problems:
    print(p)
print(f"{len(problems)} problem(s)")
sys.exit(1 if problems else 0)
