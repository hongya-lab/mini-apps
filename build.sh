#!/bin/sh
# 게임 소스(src/)를 하나의 index.html로 합친다.
cd "$(dirname "$0")/rune-chain" || exit 1
{ cat src/head.html; echo '<style>'; cat src/style.css; echo '</style>'; echo '</head>'; echo '<body>'; cat src/body.html
  for f in sprites audio game slot; do echo '<script>'; cat src/$f.js; echo '</script>'; done
  echo '</body>'; echo '</html>'; } > index.html
wc -c index.html
