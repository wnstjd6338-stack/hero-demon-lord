#!/bin/sh
# 게시본 만들기: 게임 소스는 그대로, 엔진만 src/px.js 한 파일로. ESBUILD=esbuild 실행 파일, $1=출력 폴더
set -e; cd "$(dirname "$0")/.."; mkdir -p "$1/src" "$1/fonts"
cp index.html style.css LICENSE-pixelcore.txt "$1/"; cp fonts/* "$1/fonts/"; cp src/*.js "$1/src/"
"${ESBUILD:-esbuild}" src/px.js --bundle --format=esm --target=es2022 --charset=utf8 --outfile="$1/src/px.js" --allow-overwrite
