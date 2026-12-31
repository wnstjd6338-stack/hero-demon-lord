# 용사의 마왕 토벌기

신이 징과 망치로 거대한 신성석 바위를 부수고, 그 조각으로 만든 장비를 두른 용사가 마왕을 토벌하는 픽셀 도트 인크리멘탈 게임입니다.

## 바로 플레이

https://wnstjd6338-stack.github.io/hero-demon-lord/

`main` 브랜치에 올리면 이 링크가 몇 분 안에 갱신됩니다. 소스를 고쳤다면 올리기 전에 `tools/build.sh` 를 실행하세요.

## 내려받아 실행

폴더를 내려받아 `index.html` 을 더블클릭하면 됩니다. 설치할 것은 없습니다. PC와 휴대폰의 최신 브라우저에서 돌아가며, 그래픽 가속이 없어도 됩니다.

소스를 고칠 때는 정적 서버로 여세요(`python3 -m http.server 8000`). 더블클릭 실행은 묶음 파일 `play.js` 를 쓰므로, 고친 뒤 `tools/build.sh` 로 다시 만들어야 반영됩니다(esbuild 필요).

## 하는 법

1. **용사**: 쉬지 않고 싸워 신앙을 모읍니다. 강한 몬스터일수록 신앙을 많이 줍니다. 용사는 장비로만 강해지고, 검이 좋아질수록 베기와 기술이 화려해집니다.
2. **신**: 바위에 박힌 징을 망치로 때려 신성석 조각을 떼어 냅니다. 신앙으로 징(큰 균열)과 망치(공격력, 속도, 치명타, 5초마다 초치명타)를 키웁니다. 바위는 부술 때마다 더 단단하고 알찬 것이 솟습니다.
3. **룰렛**: 바위 아래 상자를 누르면 쌓인 조각이 돌림판에서 1~5배로 불어납니다. 새 장비를 만들거나 탑의 파수꾼을 쓰러뜨리면 주사위를 얻어 칸을 키울 수 있습니다.
4. **능력**: 나무의 위쪽은 신앙으로 사는 징과 망치, 아래쪽은 신성석 조각으로 만드는 용사의 장비입니다.
5. **탑과 마을**: 용사 창에서 마왕의 탑(100층)에 들여보내고, 구한 사람들과 조각으로 마을을 지으면 영구 효과가 붙습니다. 준비가 되면 마왕 토벌을 부탁하세요.

용사는 쓰러지지 않습니다. 저장은 플레이한 브라우저에만 남습니다.

## 구조

- `src/skills.js` 능력 나무(효과와 비용), `src/tree.js` 능력 나무 화면
- `src/data.js` 수치, `src/battle.js` 전투 규칙, `src/main.js` 상태와 화면
- `src/hero.js` 용사, `src/actors.js` 몬스터와 도구, `src/world.js` 맵
- `src/gear-art.js` 받은 그림을 도트로 옮긴 장비 25점, `src/gear.js` 그 그림을 아이콘과 용사가 입은 모습으로 쓰는 곳
- `src/roulette.js` 룰렛의 규칙, `src/wheel.js` 룰렛 창
- `src/quarry.js` 바위 부수기 규칙, `src/god.js` 신과 망치의 그림과 동작, `src/rock-art.js` 바위와 징의 그림
- `src/village.js` 마을 재건 규칙, `src/village-art.js` 마을 그림
- `src/art.js` 받은 그림을 옮긴 도트(허수아비, 마왕, 몬스터 10종), `src/town-art.js` 마을 건물 10채와 야영지
- `src/soft.js` 240x200 도트 전용 렌더러
- `src/ui.js` 창과 버튼, `src/icons.js` 아이콘, `src/sfx.js` 소리
- `engine/` 픽셀코어, `src/px.js` 엔진을 불러오는 유일한 곳
- `node tools/balance.mjs` 밸런스 모의 실행, `tools/build.sh` `play.js` 만들기, `tools/build.sh <폴더>` 게시본 만들기

## 라이선스

- 엔진: [PixelCore](https://github.com/xikhar/pixelcore), MIT (`LICENSE-pixelcore.txt`)
- 글꼴: Galmuri (`fonts/LICENSE.txt`)
