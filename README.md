# 용사의 마왕 토벌기

신이 되어 광석을 캐고 녹여 장비를 만들고, 용사에게 하사해 마왕을 토벌하는 픽셀 도트 인크리멘탈 게임입니다.

## 바로 플레이

https://wnstjd6338-stack.github.io/hero-demon-lord/

`main` 브랜치에 올리면 이 링크가 몇 분 안에 갱신됩니다. 소스를 고쳤다면 올리기 전에 `tools/build.sh` 를 실행하세요.

## 내려받아 실행

폴더를 내려받아 `index.html` 을 더블클릭하면 됩니다. 설치할 것은 없습니다. PC와 휴대폰의 최신 브라우저에서 돌아가며, 그래픽 가속이 없어도 됩니다.

소스를 고칠 때는 정적 서버로 여세요(`python3 -m http.server 8000`). 더블클릭 실행은 묶음 파일 `play.js` 를 쓰므로, 고친 뒤 `tools/build.sh` 로 다시 만들어야 반영됩니다(esbuild 필요).

## 하는 법

1. **채광**: 세로줄이 붉은 구간에 있을 때 누릅니다. 광석은 체력이 있어 여러 번 때려야 부서지고, 연속으로 맞힐수록 데미지가 오릅니다.
2. **재련**: 광석을 녹여 주괴로 만듭니다.
3. **제작**: 망치질로 장비를 만들어 용사에게 하사합니다.
4. **용사**: 자동으로 싸워 부산물을 바칩니다. 전투력이 되면 원하는 몬스터를 요청할 수 있습니다.
5. **능력**: 나무를 따라 능력을 해금합니다. 앞 능력을 해금해야 다음 능력이 열립니다.

용사는 쓰러지지 않습니다. 저장은 플레이한 브라우저에만 남습니다.

## 구조

- `src/skills.js` 능력 나무(효과와 비용), `src/tree.js` 능력 나무 화면
- `src/data.js` 수치, `src/battle.js` 전투 규칙, `src/main.js` 상태와 화면
- `src/hero.js` 용사, `src/actors.js` 몬스터와 도구, `src/world.js` 맵
- `src/soft.js` 240x200 도트 전용 렌더러
- `src/ui.js` 창과 버튼, `src/icons.js` 아이콘, `src/sfx.js` 소리
- `engine/` 픽셀코어, `src/px.js` 엔진을 불러오는 유일한 곳
- `node tools/balance.mjs` 밸런스 모의 실행, `tools/build.sh` `play.js` 만들기, `tools/build.sh <폴더>` 게시본 만들기

## 라이선스

- 엔진: [PixelCore](https://github.com/xikhar/pixelcore), MIT (`LICENSE-pixelcore.txt`)
- 글꼴: Galmuri (`fonts/LICENSE.txt`)
