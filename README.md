# 지구 한 바퀴 (BoardGameBlueMarble)

three.js와 React로 만든 3D 세계 도시 보드게임입니다. 한 기기에서 2명, 3명, 4명이 돌아가며 합니다.
땅을 사고 이용료를 받는 방식의 게임으로, 가족끼리 하려고 만들었습니다.
칸 순서, 금액, 열쇠 효과는 부루마불의 규칙을 따릅니다. 게임 제목, 보드와 땅 그림, 열쇠 문장은 이 저장소에서 새로 만들었고 원작의 로고, 그림, 문장은 쓰지 않습니다.

## 온라인으로 바로 하기

**https://soonbum.github.io/BoardGameBlueMarble/**

설치 없이 PC나 폰의 브라우저에서 열면 됩니다. 저장소를 공개해 둔 동안에만 열리며, 비공개로 바꾸면 이 주소는 닫힙니다. 그때는 아래처럼 PC에 설치해서 합니다.

## 안드로이드 앱(APK)으로 설치하기

1. 휴대전화에서 [BoardGameBlueMarble.apk](https://github.com/Soonbum/BoardGameBlueMarble/releases/latest/download/BoardGameBlueMarble.apk)를 받습니다. 항상 최신 버전입니다.
2. 받은 파일을 엽니다. 처음에는 "출처를 알 수 없는 앱" 설치를 허용해야 합니다.

안드로이드 8.0 이상에서 되고, 설치한 뒤에는 인터넷 없이도 할 수 있습니다. 새 버전은 같은 방법으로 받아 덮어 설치하면 되며, 설정과 진행 중인 게임은 그대로 남습니다. 브라우저에서 하던 게임은 앱으로 이어지지 않습니다.

## PC에 설치해서 하기

### 처음 한 번

1. [Node.js](https://nodejs.org) 22 이상(LTS)을 설치합니다.
2. 코드를 받습니다. 둘 중 편한 방법을 쓰세요.
   - Git이 있으면: `git clone https://github.com/Soonbum/BoardGameBlueMarble.git`
   - Git이 없으면: GitHub 저장소 화면에서 **Code → Download ZIP**을 눌러 받은 뒤 압축을 풉니다.
3. 받은 폴더에서 명령 프롬프트(cmd)를 엽니다. Windows에서는 탐색기로 `package.json`이 보이는 폴더를 열고 주소창에 `cmd`를 입력하면 됩니다.
4. 필요한 파일을 설치합니다.

   ```bash
   npm install
   ```

### 할 때마다

1. 받은 폴더에서 실행합니다. 게임을 빌드한 뒤 바로 켭니다.

   ```bash
   npm run play
   ```

2. PC에서는 http://localhost:4173/ 을 엽니다.
3. 폰에서는 PC와 같은 와이파이에 연결하고, 창에 나온 `Network` 주소(예: `http://192.168.0.10:4173/`)를 엽니다.
4. 끝낼 때는 실행한 창에서 Ctrl+C를 누릅니다.

설치한 뒤에는 인터넷이 없어도 PC에서 할 수 있습니다. 폰에서 열리지 않으면 PC와 폰이 같은 와이파이인지, Windows 방화벽에서 Node.js의 개인 네트워크 접속을 허용했는지 확인하세요.

### 새 버전 받기

Git으로 받았으면 `git pull`을, ZIP으로 받았으면 ZIP을 새로 받아 압축을 풉니다. 그다음 `npm install`과 `npm run play`를 다시 실행합니다.

## 개발

```bash
npm run dev      # 개발 서버
npm test         # 규칙·저장 테스트
npm run build    # dist/에 정적 파일 생성
```

`dist/`의 `index.html`은 더블클릭으로는 열리지 않으므로 `npm run play`로 실행하거나 웹 서버에 올려야 합니다.

## 자동 확인

`main`에 올라간 코드는 GitHub Actions가 테스트하고 빌드합니다. 저장소가 공개이고 Settings → Pages → Source가 **GitHub Actions**이면 GitHub Pages에도 배포합니다.

## APK 자동 빌드

`main`에 코드가 올라가면 GitHub Actions(`apk.yml`)가 테스트하고 APK를 빌드해 [Releases](https://github.com/Soonbum/BoardGameBlueMarble/releases)에 올립니다. 버전은 `1.0.커밋수`로 저절로 올라갑니다.

- 서명 키는 저장소 Settings → Secrets and variables → Actions의 `ANDROID_KEYSTORE_BASE64`에 있습니다(키 저장소 파일을 base64로 바꾼 값). 키를 바꾸거나 잃어버리면 이미 설치한 앱에 덮어 설치할 수 없습니다.
- 직접 빌드하려면 Android SDK를 설치하고 `npm run build` 뒤에 `android/gradlew -p android :app:assembleRelease`를 실행합니다. 이렇게 만든 APK는 디버그 키로 서명되므로 Release의 앱 위에는 설치되지 않습니다.

## 규칙

돈은 1천원 단위까지 계산합니다. 2명이면 700만원, 3명이나 4명이면 350만원으로 시작합니다.

### 1회전

- 빈 땅은 자기 말이 그 칸에 섰을 때만 살 수 있습니다. 건물은 짓지 못하고, 열쇠로 옮겨 간 경우를 포함해 남의 땅에서도 이용료가 없습니다.
- 특수 땅(제주도, 콩코드여객기, 부산, 퀸 엘리자베스호, 콜롬비아호, 서울)은 건물을 짓지 못하고 이용료가 정해져 있습니다. 시작 화면에서 고르면 1회전에도 이용료를 받습니다.
- 자기 차례에 누구나 1회전 종료를 선언할 수 있습니다. 그 뒤로 출발지에 들어온 말은 멈추고 차례를 건너뜁니다.
- 선언할 때 한 바퀴 이상 돌고 출발지에 서 있던 말은 이미 들어온 것으로 봅니다.
- 모두 들어오면 차례로 자기 땅에 건물(별장 1개, 별장 2개, 빌딩, 호텔 중 하나)을 삽니다.

### 2회전

- 남의 땅에 서면 이용료를 냅니다. 땅만 있으면 땅 이용료만, 건물이 있으면 건물 이용료만 냅니다. 빈 땅에 서면 2회전에도 살 수 있습니다.
- 자기 차례에는 건물을 몇 번이든 사고팝니다. 건물과 땅은 반값에 팔리며, 팔기 전에 경고가 나옵니다.
- 별장은 한 채씩 더하고 뺄 수 있고, 다른 종류로 바꾸면 있던 건물을 반값에 팔고 새로 짓습니다.
- 한 명만 남으면 끝납니다. 중간에 정산하면 현금 + 땅값 + 건물값 - 빚으로 순위를 가립니다.

### 대출과 파산

- 100만원까지 10만원 단위로 빌리고, 이자는 없습니다.
- 출발지에 닿거나 지날 때마다 월급 20만원에서 10만원을 자동으로 갚습니다. 더 갚고 싶으면 은행에서 갚습니다.
- 이용료를 낼 때 대출하고 땅과 건물을 다 팔아도 모자라면 파산합니다.
- 열쇠나 사회복지기금은 모자라면 가진 돈만 내고, 파산하지 않습니다.
- 파산하면 남은 재산은 돈을 받을 사람에게 가고, 땅은 주인 없는 땅이 됩니다.

### 주사위와 특수 칸

- 더블이면 한 번 더 굴리고, 세 번 이어지면 무인도로 갑니다.
- 무인도: 세 번 쉽니다. 더블이 나오면 한 번 더 굴려 그만큼 움직입니다. 특수 무전기를 쓰면 바로 나오며, 다른 플레이어에게 20만원에 팔 수도 있습니다.
- 사회복지기금: 15만원을 냅니다. 모인 돈은 사회복지기금접수처에 선 사람이 받습니다.
- 우주여행: 다음 차례에 원하는 칸으로 갑니다. 출발지를 지나면 월급도 받습니다. 콜롬비아호에 다른 주인이 있으면 20만원을 냅니다. 요금이 없거나 떠나고 싶지 않으면 주사위를 굴립니다.
- 황금열쇠: 30장입니다. 번호 모드는 1번부터 차례로, 랜덤 모드는 섞어서 뽑습니다. 번호와 효과는 실물 카드에 맞췄습니다.
- 유람선 여행과 항공여행은 배나 여객기 주인에게 이용료를 내고 떠납니다. 도착한 땅의 이용료는 따로 냅니다.
- 파티 초대권은 다른 플레이어들이 없음, 1만원, 5만원, 10만원 가운데 상금을 고르고, 돈은 은행에서 나옵니다.

## 구조

| 경로 | 내용 |
| --- | --- |
| `src/game/board.ts` | 칸, 땅값, 건물값, 이용료 |
| `src/game/cards.ts` | 황금열쇠 |
| `src/game/engine.ts` | 게임 규칙 (화면과 무관한 순수 함수) |
| `src/game/storage.ts` | local storage 저장과 검증 |
| `src/game/useGame.ts` | 규칙과 화면 연결, 움직이는 시간 |
| `src/game/sound.ts` | 주사위와 말 효과음 (파일 없이 코드로 만듦) |
| `src/three/` | 3D 화면 |
| `src/three/art.ts` | 땅마다 있는 그림 (코드로 직접 그림) |
| `src/three/pieceDesigns.tsx` | 말 디자인 목록 |
| `src/ui/` | 설정, 돈 표시, 조작 화면 |

## 말 디자인 추가하기

`src/three/pieceDesigns.tsx`의 `PIECE_DESIGNS`에 항목을 추가하면 설정 화면에 바로 나타납니다.
미니캐릭터와 큐브펫은 [Kenney](https://www.kenney.nl)의 Mini Characters 2.0과 Cube Pets 3.0(모두 CC0)이며, `src/assets/`의 GLB는 [BoardGameYut](https://github.com/Soonbum/BoardGameYut)의 `scripts/bake-figures.mjs`로 만든 것입니다.

국기 그림 `src/assets/flags.png`는 [flag-icons](https://github.com/lipis/flag-icons)(MIT)의 SVG를 모아 만든 것입니다. 순서는 `src/game/board.ts`의 `FLAGS`와 같습니다.
