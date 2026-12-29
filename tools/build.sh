#!/bin/sh
# ESBUILD=esbuild 실행 파일
#   tools/build.sh          GitHub Pages와 더블클릭용 play.js를 다시 만듭니다. 소스를 고친 뒤 실행하세요
#   tools/build.sh <폴더>   게시본 만들기: 게임 소스는 그대로, 엔진만 src/px.js 한 파일로
set -e; cd "$(dirname "$0")/.."; ES="${ESBUILD:-esbuild}"
if [ -z "$1" ]; then "$ES" src/main.js --bundle --format=iife --target=es2022 --charset=utf8 --outfile=play.js
  V=$(cat play.js style.css | cksum | cut -d" " -f1); sed -i.bak -E "s/(play\.js|style\.css)\?v=[0-9]+/\1?v=$V/g" index.html; rm -f index.html.bak; exit; fi   # 새 버전이 캐시에 막히지 않게
mkdir -p "$1/src" "$1/fonts"
cp index.html style.css LICENSE-pixelcore.txt "$1/"; cp fonts/* "$1/fonts/"; cp src/*.js "$1/src/"
"$ES" src/px.js --bundle --format=esm --target=es2022 --charset=utf8 --outfile="$1/src/px.js" --allow-overwrite
