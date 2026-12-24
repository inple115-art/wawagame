# 와와게임즈 실행기에 게임 추가하는 방법

이 폴더가 와와게임즈 실행기 사이트의 루트다. 게임 목록은 `index.html` 안의 `GAMES` 배열 한 곳에서만 관리한다.

## 구조

```
wawagames_deploy/
  index.html          실행기(허브). 게임 목록 = 안의 GAMES 배열
  .nojekyll           GitHub Pages가 파일을 가공하지 않게 함
  assets/             허브 아이콘·인트로·스크린샷·파비콘
  games/
    adventure/        와와의 모험
    brick/            와와 벽돌깨기
    <새게임id>/       새로 넣는 게임
  ADDING_GAMES.md     이 메모
```

## 새 게임 하나 넣기

1. 게임 파일을 `games/<id>/` 폴더에 통째로 넣는다.
   - `<id>` 는 영문 소문자·숫자·밑줄로 짧게 (예: `games/newgame/`).
   - 폴더 안에 시작 파일 `index.html` 이 있어야 한다.
   - 게임 안의 이미지·스크립트 경로는 `./` 나 폴더 기준 상대경로여야 한다. `/assets/...` 처럼 `/` 로 시작하는 절대경로가 있으면 하위 폴더에서 깨지니 상대경로로 바꾼다.

2. 허브용 이미지를 `assets/` 에 넣는다.
   - 아이콘: `assets/icon_<id>.png` (정사각형)
   - 인트로: `assets/<id>_intro.jpg`
   - 스크린샷: `assets/<id>_shot_1.jpg`, `assets/<id>_shot_2.jpg` …

3. `index.html` 의 `GAMES` 배열 끝에 항목 하나를 추가한다.

```js
{
  id: "newgame",
  name: "새 게임 이름",
  genre: "장르",
  desc: "한 줄 설명",
  icon: "assets/icon_newgame.png",
  intro: "assets/newgame_intro.jpg",
  introShape: "wide",          // 가로 인트로면 "wide", 세로 인트로면 "portrait"
  orientation: "landscape",    // 실행 시 전체화면 방향: "landscape"(가로) 또는 "portrait"(세로)
  shots: [
    "assets/newgame_shot_1.jpg",
    "assets/newgame_shot_2.jpg"
  ],
  href: "games/newgame/index.html"   // 같은 사이트 안의 상대경로
},
```

4. 로컬에서 확인한다. `file://` 로 열지 말고 서버로 연다.

```bash
cd wawagames_deploy
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000/ 열기 → 새 아이콘 → 미리보기 → 실행
```

아이콘 목록, 미리보기(인트로·스크린샷), 실행·취소 버튼, 게임 개수 표시는 `GAMES` 배열에서 자동으로 만들어진다. 다른 코드는 고칠 필요가 없다.

## 규칙

- 실행 링크(`href`)는 외부 주소가 아니라 `games/<id>/index.html` 같은 상대경로로 쓴다.
- 기존 게임이 들어 있는 `games/<id>/` 폴더와 다른 사람이 바꾼 내용은 요청 없이 지우거나 되돌리지 않는다.
- GitHub Pages에 올릴 때는 이 폴더의 내용물(index.html, assets/, games/, .nojekyll)을 저장소의 사이트 폴더에 넣는다.
