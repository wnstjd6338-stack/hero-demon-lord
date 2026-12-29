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
   필요한 부산물은 제작 창에서 용사에게 부탁합니다. 전투력이 되면 잡으러 다녀오고, 모자라면 가지 않습니다.
4. **용사**: 평소에는 야영지에서 수련하고 쉽니다. 용사는 장비로만 강해집니다. 준비가 되면 마왕 토벌을 부탁하세요.
5. **능력**: 신성석으로 나무를 따라 능력을 해금합니다. 앞 능력을 해금해야 다음 능력이 열립니다.

용사는 쓰러지지 않습니다. 저장은 플레이한 브라우저에만 남습니다.

## 구조

- `src/skills.js` 능력 나무(효과와 비용), `src/tree.js` 능력 나무 화면
- `src/data.js` 수치, `src/battle.js` 전투 규칙, `src/main.js` 상태와 화면
- `src/hero.js` 용사, `src/actors.js` 몬스터와 도구, `src/world.js` 맵
- `src/barfx.js` 채굴 막대의 타격 연출(칸이 깨지는 조각, 글자, 흔들림)
- `src/art.js` 받은 그림을 옮긴 도트(허수아비, 야영지, 마왕, 몬스터 10종)
- `src/soft.js` 240x200 도트 전용 렌더러
- `src/ui.js` 창과 버튼, `src/icons.js` 아이콘, `src/sfx.js` 소리
- `engine/` 픽셀코어, `src/px.js` 엔진을 불러오는 유일한 곳
- `node tools/balance.mjs` 밸런스 모의 실행, `tools/build.sh` `play.js` 만들기, `tools/build.sh <폴더>` 게시본 만들기

## 라이선스

- 엔진: [PixelCore](https://github.com/xikhar/pixelcore), MIT (`LICENSE-pixelcore.txt`)
- 글꼴: Galmuri (`fonts/LICENSE.txt`)
