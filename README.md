# 용사의 마왕 토벌기

신이 되어 광석을 캐고 녹여 장비를 만들고, 용사에게 하사해 마왕을 토벌하는 픽셀 도트 인크리멘탈 게임입니다.

## 실행

빌드 없이 정적 서버로 폴더를 열면 됩니다.

```sh
python3 -m http.server 8000
```

그다음 브라우저에서 `http://localhost:8000` 을 엽니다. `index.html` 을 파일로 직접 열면 모듈이 차단되어 실행되지 않습니다. WebGL2를 지원하는 브라우저가 필요합니다.

## 하는 법

1. **채광**: 세로줄이 붉은 구간에 있을 때 누릅니다. 가운데 노란 부분은 더 정확한 타격입니다.
2. **재련**: 광석을 녹여 주괴로 만듭니다.
3. **제작**: 망치질로 장비를 만들어 용사에게 하사합니다.
4. **용사**: 자동으로 싸워 부산물을 바칩니다. 전투력이 되면 원하는 몬스터를 요청할 수 있습니다.
5. **축복**: 채광과 재련을 강화하거나 자동화합니다.

용사가 죽으면 신전에서 1분 뒤 부활합니다. 저장은 플레이한 브라우저에만 남습니다.

## 구조

- `src/data.js` 수치, `src/battle.js` 전투 규칙, `src/main.js` 상태와 화면
- `src/hero.js` 용사, `src/actors.js` 몬스터와 도구, `src/world.js` 맵
- `src/ui.js` 창과 버튼, `src/icons.js` 아이콘, `src/sfx.js` 소리
- `engine/` 픽셀코어, `src/px.js` 엔진을 불러오는 유일한 곳
- `node tools/balance.mjs` 밸런스 모의 실행, `tools/build.sh <폴더>` 게시본 만들기(esbuild 필요)

## 라이선스

- 엔진: [PixelCore](https://github.com/xikhar/pixelcore), MIT (`LICENSE-pixelcore.txt`)
- 글꼴: Galmuri (`fonts/LICENSE.txt`)
