#!/usr/bin/env bash
# Build site diagrams: _diagrams/NAME.tex -> assets/img/diagrams/NAME-{light,dark}.svg
#
# Usage:
#   ./bin/build-diagrams.sh          # build every diagram
#   ./bin/build-diagrams.sh NAME     # build _diagrams/NAME.tex only
#
# Requires: pdflatex (TeX Live with pgf/tikz + tgheros), dvisvgm >= 3 (with
# Ghostscript for --pdf). SVGs are committed to git because the deploy CI has
# no LaTeX toolchain.
set -euo pipefail

cd "$(dirname "$0")/.."
SRC=_diagrams
OUT=assets/img/diagrams
BUILD=$SRC/.build
mkdir -p "$OUT" "$BUILD"

build_one() {
  local name=$1
  local tex=$SRC/$name.tex
  [[ -f $tex ]] || { echo "error: $tex not found" >&2; exit 1; }
  for mode in light dark; do
    local pre=""
    [[ $mode == dark ]] && pre='\def\DARKMODE{1}'
    if ! (cd "$SRC" && pdflatex -interaction=nonstopmode -halt-on-error \
      -output-directory .build -jobname "$name-$mode" \
      "$pre\input{$name.tex}" > /dev/null); then
      echo "error: LaTeX failed on $name ($mode):" >&2
      grep -E -A3 '^!' "$BUILD/$name-$mode.log" >&2 || tail -20 "$BUILD/$name-$mode.log" >&2
      exit 1
    fi
    dvisvgm --pdf --no-fonts --exact-bbox --optimize --precision=2 \
      -o "$OUT/$name-$mode.svg" "$BUILD/$name-$mode.pdf" 2> /dev/null
    echo "built $OUT/$name-$mode.svg ($(du -h "$OUT/$name-$mode.svg" | cut -f1))"
  done
  # dark variant must contain no light-mode ink or raw black
  if grep -q -e '212529' -e '#000' "$OUT/$name-dark.svg"; then
    echo "error: $name-dark.svg contains light-mode ink or raw black" >&2
    exit 1
  fi
}

if [[ $# -ge 1 ]]; then
  build_one "$1"
else
  shopt -s nullglob
  for tex in "$SRC"/*.tex; do
    base=$(basename "$tex" .tex)
    [[ $base == preamble || $base == _* ]] && continue
    build_one "$base"
  done
fi
